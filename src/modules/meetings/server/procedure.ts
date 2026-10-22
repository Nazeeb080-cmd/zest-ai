import { createTRPCRouter, protectedProcedure } from "@/trpc/init";
import { db } from "@/db";
import JSONL from "jsonl-parse-stringify";
import { z } from "zod";
import { streamTranscriptionItem } from "./type";
import { and, eq, getTableColumns, ilike, inArray } from "drizzle-orm";
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE, MIN_PAGE_SIZE } from "@/constants";
import { desc } from "drizzle-orm";
import { count } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { meetings } from "@/db/schema";
import { meetingsInputSchema } from "./schema";
import { meetingUpdateSchema } from "./schema";
import { sql } from "drizzle-orm";
import { user } from "@/db/schema";
import { agents } from "@/db/schema";
import { MeetingStatus } from "./type";
import { StreamVideoClient, UserRequest } from "@stream-io/node-sdk";
import { streamVideo } from "@/lib/stream-video";
import { GenerateAvatarUri } from "@/lib/avatar";
import { getDomainOfItemsWithSameAxis } from "recharts/types/util/ChartUtils";
import { streamChat } from "@/lib/stream-chat";



export const meetingsRouter = createTRPCRouter({
    generateToken: protectedProcedure.mutation(async ({ ctx }) => {
        const token = streamChat.createToken(ctx.auth.user.id);
        await streamChat.upsertUser({
            id: ctx.auth.user.id,
            role: "admin",
        })
        return token;

    }),
    getTranscript: protectedProcedure.input(z.object({ id: z.string() })).query(async ({ input, ctx }) => {
        const [exisingMeeting] = await db.select().from(meetings).where(and(eq(meetings.id, input.id), eq(meetings.userId, ctx.auth.user.id)))
        if (!exisingMeeting) {
            throw new TRPCError({ code: "NOT_FOUND", message: "Meeting not found" })
        }
        if (!exisingMeeting.transcriptUrl) {
            return [];
        }
        let transcript: streamTranscriptionItem[];
        try {
            const response = await fetch(exisingMeeting.transcriptUrl);
            if (!response.ok) {
                throw new Error(`Transcript fetch failed with status ${response.status}`);
            }
            transcript = JSONL.parse<streamTranscriptionItem>(await response.text());
        } catch (error) {
            console.error("Failed to load meeting transcript:", error);
            throw new TRPCError({
                code: "INTERNAL_SERVER_ERROR",
                message: "Could not load the meeting transcript. Please try again later.",
            });
        }
        const speakersId = [...new Set(transcript.map((item) => item.speaker_id))].filter((id): id is string => typeof id === "string");
        const userSpeakers = await db
            .select()
            .from(user)
            .where(inArray(user.id, speakersId))
            .then((users) =>
                users.map((user) => ({
                    ...user,
                    image: user.image ?? GenerateAvatarUri({ seed: user.name, variant: "initials" }).toString(),
                }))
            );
        const agentSpeakers = await db
            .select()
            .from(agents)
            .where(inArray(agents.id, speakersId))
            .then((agents) => agents.map((agent) => ({ ...agent, image: GenerateAvatarUri({ seed: agent.name, variant: "botttsNeutral" }).toString() })));

        const speakers = [...userSpeakers, ...agentSpeakers];
        const transcriptWithSpeakers = transcript.map((item) => {
            const speaker = speakers.find((speaker) => speaker.id === item.speaker_id)
            return {
                ...item,
                user: {
                    name: speaker?.name ?? "unknown",
                    image: speaker?.image ?? GenerateAvatarUri({ seed: "unknown", variant: "initials" }).toString(),
                },
            };
        })
        return transcriptWithSpeakers;
    }),

    generatedToken: protectedProcedure.mutation(async ({ ctx }) => {
        try {
            const newUser: UserRequest = {
                id: ctx.auth.user.id,
                name: ctx.auth.user.name,
                role: "user",
                image: ctx.auth.user.image ?? GenerateAvatarUri({ seed: ctx.auth.user.name, variant: "initials" }).toString()
            }
            await streamVideo.upsertUsers([newUser]);
            const expirationTime = Math.floor(Date.now() / 1000) + 3000;
            const issuedAt = Math.floor(Date.now() / 1000) - 60;
            const token = streamVideo.generateUserToken({
                user_id: ctx.auth.user.id,
                exp: expirationTime,
                validity: issuedAt
            })
            return token
        } catch (error) {
            console.error("Stream Video Token Generation Error:", error);
            throw new TRPCError({
                code: "INTERNAL_SERVER_ERROR",
                message: "Failed to generate video token"
            });
        }
    }),
    getOne: protectedProcedure.input(z.object({ id: z.string() })).query(async ({ input, ctx }) => {
        const [existingMeeting] = await db.select({
            ...getTableColumns(meetings),
            duration: sql<number>`EXTRACT(EPOCH FROM (end_at - start_at))`.as("duration")
        }).from(meetings).where(and(eq(meetings.id, input.id),
            eq(meetings.userId, ctx.auth.user.id)))
        if (!existingMeeting) {
            throw new TRPCError({ code: "NOT_FOUND", message: "Meeting not found" })
        }
        return existingMeeting;
    }),


    getMany: protectedProcedure.input(z.object({
        page: z.number().default(DEFAULT_PAGE),
        pageSize: z.number().min(MIN_PAGE_SIZE).max(MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE),
        search: z.string().nullish(),
        agentId: z.string().nullish(),
        status: z.enum([MeetingStatus.Upcoming,
        MeetingStatus.Active,
        MeetingStatus.Completed,
        MeetingStatus.Cancelled,
        MeetingStatus.Processing,
        ]).nullish()
    })).query(async ({ ctx, input }) => {
        const { search, page, pageSize, agentId, status } = input;
        const data = await db.select({
            ...getTableColumns(meetings),
            agent: agents,
            duration: sql<number>`EXTRACT(EPOCH FROM (end_at - start_at))`.as("duration")
        }).from(meetings).innerJoin(agents, eq(meetings.agentId, agents.id)).where(and(
            eq(meetings.userId, ctx.auth.user.id),
            input?.search ? ilike(meetings.name, `%${search}%`) : undefined,
            status ? eq(meetings.status, status) : undefined,
            agentId ? eq(meetings.agentId, agentId) : undefined,

        ))
            .orderBy(desc(meetings.createdAt), desc(meetings.id))
            .limit(pageSize).offset((page - 1) * pageSize)
        const [totalCount] = await db.select({ count: count() }).from(meetings).where(and(
            eq(meetings.userId, ctx.auth.user.id),
            input?.search ? ilike(meetings.name, `%${search}%`) : undefined,
            status ? eq(meetings.status, status) : undefined,
            agentId ? eq(meetings.agentId, agentId) : undefined,
        ))
        const totalPages = Math.ceil(totalCount.count / pageSize)
        return {
            items: data,
            total: totalCount.count,
            totalPages,
            pageSize,
        }
    }),


    create: protectedProcedure.input(meetingsInputSchema).mutation(async ({ input, ctx }) => {
        console.log("📝 Creating meeting with input:", input);
        const [createdMeeting] = await db.insert(meetings).values({
            ...input,
            userId: ctx.auth.user.id
        }).returning();
        console.log("✅ Meeting created in DB:", createdMeeting.id);

        const [existingAgent] = await db.select().from(agents).where(eq(agents.id, createdMeeting.agentId))
        if (!existingAgent) {
            throw new TRPCError({ code: "NOT_FOUND", message: "Agent not found" })
        }

        try {
            // Create agent user first
            const agentUserId = `agent-${createdMeeting.id}`;
            console.log("📝 Creating agent user:", agentUserId);

            try {
                await streamVideo.upsertUsers([
                    {
                        id: agentUserId,
                        name: existingAgent.name,
                        role: "user",
                        image: GenerateAvatarUri({
                            seed: existingAgent.name,
                            variant: "botttsNeutral",
                        }).toString()
                    }
                ])
                console.log("✅ Agent user created successfully");
            } catch (userError) {
                console.error("❌ Failed to create agent user:", userError);
                throw userError;
            }

            const call = streamVideo.video.call("default", createdMeeting.id)
            console.log("📞 Creating call");

            await call.create({
                data: {
                    created_by_id: ctx.auth.user.id,
                    custom: {
                        meetingId: createdMeeting.id,
                        meetingName: createdMeeting.name,
                        agentId: agentUserId,
                        agentName: existingAgent.name,
                        agentInstructions: existingAgent.instructions
                    },
                    settings_override: {
                        transcription: {
                            language: "en",
                            mode: "auto-on",
                            closed_caption_mode: "auto-on"
                        },
                        recording: {
                            mode: "auto-on",
                            quality: "1080p",
                        }
                    }
                }
            })

            console.log("✅ Call created successfully");

        } catch (error) {
            console.error("❌ Stream Video Error:", error);
            throw new TRPCError({
                code: "INTERNAL_SERVER_ERROR",
                message: `Failed to create call with agent: ${error instanceof Error ? error.message : 'Unknown error'}`
            });
        }
        return createdMeeting;
    }),

    update: protectedProcedure.input(meetingUpdateSchema).mutation(
        async ({ input, ctx }) => {
            const [updateMeeting] = await db.update(meetings).set(input).
                where(and(eq(meetings.id, input.id), eq(meetings.userId, ctx.auth.user.id))).
                returning();
            if (!updateMeeting) {
                throw new TRPCError({ code: "NOT_FOUND", message: "meetings not found" })
            }
            return updateMeeting;
        }
    ),
    remove: protectedProcedure.input(z.object({ id: z.string() })).mutation(
        async ({ input, ctx }) => {
            const [removeMeeting] = await db.delete(meetings).
                where(and(eq(meetings.id, input.id), eq(meetings.userId, ctx.auth.user.id))).
                returning();
            if (!removeMeeting) {
                throw new TRPCError({ code: "NOT_FOUND", message: "meetings not found" })
            }
            return removeMeeting;
        }
    ),

})

