import { and, eq, not } from "drizzle-orm";
import { MessageNewEvent, CallSessionEndedEvent, CallTranscriptionReadyEvent, CallSessionParticipantLeftEvent, CallRecordingReadyEvent, CallSessionStartedEvent } from "@stream-io/node-sdk";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { agents, meetings } from "@/db/schema";
import { streamVideo } from "@/lib/stream-video"
import { inngest } from "@/inngest/client";
import OpenAI from "openai";
import { ChatCompletion, ChatCompletionMessageParam } from "openai/resources/index.mjs";
import { GenerateAvatarUri } from "@/lib/avatar";
import { streamChat } from "@/lib/stream-chat";


const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
})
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
                not(eq(meetings.status, "active")),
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


        await db.update(meetings).set({
            status: "active",
            startAt: event.call.session?.started_at ? new Date(event.call.session.started_at) : new Date()
        })
            .where(eq(meetings.id, existingMeeting.id))
        console.log("✅ Meeting status updated to active");


        const [existingAgent] = await db.select().from(agents)
            .where(eq(agents.id, existingMeeting.agentId));


        if (!existingAgent) {
            console.log("❌ Agent not found for ID:", existingMeeting.agentId);
            return NextResponse.json({ error: "Agent not found" }, {
                status: 404
            })
        }
        console.log("✅ Agent found:", existingAgent.id, existingAgent.name);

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
                openAiApiKey: process.env.OPENAI_API_KEY!,
                agentUserId: agentUserId
            })
            console.log("✅ OpenAI connected successfully");

            realtimeClient.updateSession({
                instructions: existingAgent.instructions
            })
            console.log("✅ Session instructions updated");
        } catch (error) {
            console.error("❌ Error connecting OpenAI agent:", error);
        }
    }
    else if (eventType === "call.session_participant_left") {
        const event = payload as CallSessionParticipantLeftEvent;
        const meetingId = event.call_cid.split(":")[1];

        if (!meetingId) {
            return NextResponse.json({ error: "Missing meeting id" }, { status: 400 })
        }

        const call = streamVideo.video.call("default", meetingId)
        await call.end();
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

        const event = payload as any;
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
        const event = payload as any;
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
        const userId = event.user?.id;
        const channelId = event.channel_id;
        const text = event.message?.text;
        if (!userId || !channelId || !text) {
            return NextResponse.json({ error: "Missing userId, channelId or text" }, { status: 400 })
        }
        const [existingMeeting] = await db.select().from(meetings).where(and(eq(meetings.id, channelId), eq(meetings.status, "completed")))
        if (!existingMeeting) {
            return NextResponse.json({ error: "Meeting not found" }, { status: 404 })
        }
        if (userId !== existingMeeting.agentId) {
            const instructions = `
      You are an AI assistant helping the user revisit a recently completed meeting.
      Below is a summary of the meeting, generated from the transcript:
      
      ${existingMeeting.summary}
      
      The following are your original instructions from the live meeting assistant. Please continue to follow these behavioral guidelines as you assist the user:
      
      ${existingMeeting.instructions}
      
      The user may ask questions about the meeting, request clarifications, or ask for follow-up actions.
      Always base your responses on the meeting summary above.
      
      You also have access to the recent conversation history between you and the user. Use the context of previous messages to provide relevant, coherent, and helpful responses. If the user's question refers to something discussed earlier, make sure to take that into account and maintain continuity in the conversation.
      
      If the summary does not contain enough information to answer a question, politely let the user know.
      
      Be concise, helpful, and focus on providing accurate information from the meeting and the ongoing conversation.
      `;
            const channel = streamChat.channel("messaging", channelId)
            await channel.watch();
            const previousMessages = channel.state.messages.slice(-5).filter((msg) =>
                msg.text?.trim() !== "").map<ChatCompletionMessageParam>((message) => ({
                    role: message.user?.id === existingMeeting.agentId ? "assistant" : "user",
                    content: message.text || ""
                }))
            const gptResponse = await openai.chat.completions.create({
                messages: [
                    { role: "system", content: instructions },
                    ...previousMessages,
                    { role: "user", content: text },
                ],
                model: 'gpt-4o',
            })
            const gptResponseText = gptResponse.choices[0].message.content
            if (!gptResponseText) {
                return NextResponse.json(
                    { error: "No response from GPT" },
                    { status: 400 }
                )
            }
            const avatarUri = GenerateAvatarUri({
                seed: existingMeeting.name,
                variant: "botttsNeutral"
            }).toString();

            await streamChat.upsertUser({
                id: existingMeeting.agentId,
                name: existingMeeting.name,
                image: avatarUri
            })
        }
    }
    return NextResponse.json({ status: "ok" })

}

