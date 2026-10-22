import { and, eq, not } from "drizzle-orm";
import { MessageNewEvent, CallSessionEndedEvent, CallTranscriptionReadyEvent, CallRecordingReadyEvent, CallSessionStartedEvent } from "@stream-io/node-sdk";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { agents, meetings } from "@/db/schema";
import { streamVideo } from "@/lib/stream-video"
import { inngest } from "@/inngest/client";
import OpenAI from "openai";
import type { ChatCompletionMessageParam } from "openai/resources/index.mjs";
import { GenerateAvatarUri } from "@/lib/avatar";
import { streamChat } from "@/lib/stream-chat";


const openAiApiKey = process.env.OPENAI_API_KEY?.trim();
const openai = openAiApiKey ? new OpenAI({ apiKey: openAiApiKey }) : null;
function verifySignatureWithSDK(body: string, signature: string): boolean {
    return streamVideo.verifyWebhook(body, signature)
}

export async function POST(req: NextRequest) {
    const signature = req.headers.get("x-signature");
    const apiKey = req.headers.get("x-api-key")

    if (!signature || !apiKey) {
        return NextResponse.json({
            error: "Missing signature or API key"
        }, { status: 400 })
    }

    const body = await req.text();

    if (!verifySignatureWithSDK(body, signature)) { return NextResponse.json({ error: "Invalid signature" }, { status: 400 }) }
    let payload: unknown;
    try {
        payload = JSON.parse(body) as Record<string, unknown>;
    } catch {
        return NextResponse.json({ error: "Invalid JSON" }, {
            status: 400
        })
    }

    const eventType = (payload as Record<string, unknown>)?.type;

    if (eventType === "call.session_started") {
        console.log("🔔 Webhook received: call.session_started");
        const event = payload as CallSessionStartedEvent;
        const meetingId = event.call.custom?.meetingId;
        console.log("📋 Meeting ID from event:", meetingId);
        console.log("📋 Custom fields:", JSON.stringify(event.call.custom));

        if (!meetingId) { return NextResponse.json({ error: "Missing meeting id" }, { status: 400 }) }
        const [existingMeeting] = await db.select().from(meetings).where(
            and(
                eq(meetings.id, meetingId),
                not(eq(meetings.status, "completed")),
                not(eq(meetings.status, "cancelled")),
                not(eq(meetings.status, "processing"))
            )
        )
        if (!existingMeeting) {
            console.log("❌ Meeting not found or already active/completed for ID:", meetingId);
            return NextResponse.json({ error: "Meeting not found" }, {
                status: 400
            })
        }
        console.log("✅ Meeting found:", existingMeeting.id, "status:", existingMeeting.status);


        const [existingAgent] = await db.select().from(agents)
            .where(eq(agents.id, existingMeeting.agentId));


        if (!existingAgent) {
            console.log("❌ Agent not found for ID:", existingMeeting.agentId);
            return NextResponse.json({ error: "Agent not found" }, {
                status: 404
            })
        }
        console.log("✅ Agent found:", existingAgent.id, existingAgent.name);

        // Reflect the live call even if the AI connection fails. Stream retries
        // this webhook after a 502, and active meetings remain eligible so the
        // agent connection can recover without ending the user's call.
        await db.update(meetings).set({
            status: "active",
            startAt: event.call.session?.started_at ? new Date(event.call.session.started_at) : new Date()
        }).where(eq(meetings.id, existingMeeting.id));

        if (!openAiApiKey) {
            return NextResponse.json({ error: "OpenAI is not configured" }, { status: 503 });
        }

        const call = streamVideo.video.call("default", meetingId);
        const agentUserId = event.call.custom?.agentId;
        console.log("🤖 Agent user ID from custom:", agentUserId);
        if (!agentUserId) {
            console.log("❌ Missing agent user ID in call custom fields");
            return NextResponse.json({ error: "Missing agent user id" }, { status: 400 })
        }
        try {
            console.log("🔗 Connecting OpenAI with agentUserId:", agentUserId);
            const realtimeClient = await streamVideo.video.connectOpenAi({
                call,
                openAiApiKey,
                agentUserId,
                model: "gpt-realtime",
            });
            await realtimeClient.waitForSessionCreated();
            console.log("✅ OpenAI Realtime GA session connected");

            realtimeClient.on("realtime.event", (envelope) => {
                const event = (envelope as {
                    event?: { type?: string; error?: { code?: string; message?: string } };
                }).event;
                if (!event?.type) return;
                if (event.type === "error") {
                    console.error("OpenAI Realtime event error:", {
                        code: event.error?.code,
                        message: event.error?.message,
                    });
                } else if (["session.updated", "response.created", "response.done", "response.output_audio.done"].includes(event.type)) {
                    console.log("OpenAI Realtime event:", event.type);
                }
            });

            const assistantInstructions = [
                existingAgent.instructions.trim(),
                "Speak aloud. Begin this call with a short greeting, introduce yourself, and invite the participants to speak. Then listen and respond aloud to what they say.",
            ].filter(Boolean).join("\n\n");
            realtimeClient.updateSession({
                instructions: assistantInstructions,
                output_modalities: ["audio"],
                voice: "verse",
                turn_detection: { type: "server_vad" },
                input_audio_transcription: { model: "gpt-4o-mini-transcribe", language: "en" },
            });
            realtimeClient.sendUserMessageContent([
                { type: "input_text", text: "The participants have just joined. Introduce yourself briefly and ask how you can help." },
            ]);
            console.log("✅ Spoken greeting requested; voice activity detection enabled");

        } catch (error) {
            console.error("❌ Error connecting OpenAI agent:", error);
            return NextResponse.json({ error: "Failed to connect OpenAI assistant" }, { status: 502 });
        }
    }
    else if (eventType === "call.session_ended") {
        const event = payload as CallSessionEndedEvent;
        const meetingId = event.call.custom?.meetingId;
        if (!meetingId) {
            return NextResponse.json({ error: "Missing meetingId" }, { status: 400 })
        }
        const endedAt = event.call.session?.ended_at || event.call.ended_at || new Date();
        const startedAt = event.call.session?.started_at;
        await db.update(meetings).set({
            status: "processing",
            endAt: new Date(endedAt),
            ...(startedAt ? { startAt: new Date(startedAt) } : {}),
        }).
            where(and(eq(meetings.id, meetingId), eq(meetings.status, "active")))
    }

    else if (eventType === "call.transcription_ready") {

        const event = payload as CallTranscriptionReadyEvent;
        if (!event.call_transcription?.url) {
            return NextResponse.json({ error: "Missing transcription url" }, { status: 400 })
        }
        const meetingId = event.call_cid.split(":")[1];

        const [updateMeeting] = await db.update(meetings).set({
            transcriptUrl: event.call_transcription.url,
        }).where(eq(meetings.id, meetingId)).returning();

        if (!updateMeeting) {
            return NextResponse.json({ error: "Meeting not found" }, { status: 404 })
        }

        await inngest.send({
            name: "meeting.processing",
            data: {
                meetingId: updateMeeting.id,
                transcriptionUrl: updateMeeting.transcriptUrl
            }
        })
    }
    else if (eventType === "call.recording_ready") {
        const event = payload as CallRecordingReadyEvent;
        if (!event.call_recording?.url) {
            return NextResponse.json({ error: "Missing recording url" }, { status: 400 })
        }
        const meetingId = event.call_cid.split(":")[1];

        await db.update(meetings).set({
            recordingUrl: event.call_recording.url,
        }).where(eq(meetings.id, meetingId));
    }
    else if (eventType === "message.new") {
        const event = payload as MessageNewEvent;
        const userId = event.user?.id ?? event.message?.user?.id;
        const channelId = event.channel_id;
        const text = event.message?.text?.trim();
        const incomingMessageId = event.message?.id;
        if (!userId || !channelId || !text) {
            return NextResponse.json({ error: "Missing userId, channelId or text" }, { status: 400 });
        }

        const [existingMeeting] = await db.select().from(meetings).where(
            and(eq(meetings.id, channelId), eq(meetings.status, "completed"))
        );
        if (!existingMeeting) {
            return NextResponse.json({ error: "Meeting not found" }, { status: 404 });
        }

        // Stream Video uses this stable ID for the meeting's AI participant.
        const streamAgentUserId = `agent-${existingMeeting.id}`;
        if (userId === streamAgentUserId) {
            return NextResponse.json({ status: "ok" });
        }
        if (!openai) {
            return NextResponse.json({ error: "OpenAI is not configured" }, { status: 503 });
        }

        const instructions = `
      You are an AI assistant helping the user revisit a recently completed meeting.
      Below is a summary of the meeting, generated from the transcript:

      ${existingMeeting.summary}

      The following are your original instructions from the live meeting assistant. Please continue to follow these behavioral guidelines as you assist the user:

      ${existingMeeting.instructions}

      The user may ask questions about the meeting, request clarifications, or ask for follow-up actions.
      Always base your responses on the meeting summary above.

      You also have access to the recent conversation history between you and the user. Use the context of previous messages to provide relevant, coherent, and helpful responses. If the user's question refers to something discussed earlier, make sure to take that into account and maintain continuity in your conversation.

      If the summary does not contain enough information to answer a question, politely let the user know.

      Be concise, helpful, and focus on providing accurate information from the meeting and the ongoing conversation.
      `;

        const channel = streamChat.channel("messaging", channelId);
        const channelState = await channel.watch();
        const [meetingAgent] = await db.select({ name: agents.name }).from(agents)
            .where(eq(agents.id, existingMeeting.agentId));
        const avatarUri = GenerateAvatarUri({
            seed: meetingAgent?.name ?? "Zest AI Assistant",
            variant: "botttsNeutral"
        }).toString();
        await streamChat.upsertUser({
            id: streamAgentUserId,
            name: meetingAgent?.name ?? "Zest AI Assistant",
            image: avatarUri
        });

        if (!channelState.members.some((member) => member.user_id === streamAgentUserId)) {
            await channel.addMembers([streamAgentUserId]);
        }

        // The webhook's incoming message is already in channel history; don't send it twice to GPT.
        const previousMessages = channel.state.messages
            .filter((message) => message.id !== incomingMessageId && message.text?.trim())
            .slice(-5)
            .map<ChatCompletionMessageParam>((message) => ({
                role: message.user?.id === streamAgentUserId || message.user_id === streamAgentUserId
                    ? "assistant"
                    : "user",
                content: message.text ?? ""
            }));

        const gptResponse = await openai.chat.completions.create({
            messages: [
                { role: "system", content: instructions },
                ...previousMessages,
                { role: "user", content: text },
            ],
            model: "gpt-4o",
        });
        const gptResponseText = gptResponse.choices[0]?.message.content?.trim();
        if (!gptResponseText) {
            return NextResponse.json({ error: "OpenAI returned an empty response" }, { status: 502 });
        }

        // Post the answer as the AI member so the active chat UI receives it in real time.
        await channel.sendMessage({ text: gptResponseText, user_id: streamAgentUserId });
    }
    return NextResponse.json({ status: "ok" })

}

