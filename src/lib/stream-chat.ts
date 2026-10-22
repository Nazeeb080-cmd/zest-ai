import "server-only";
import { StreamChat } from "stream-chat";

function getStreamChatClient(): StreamChat {
    const apiKey = process.env.NEXT_PUBLIC_STREAM_CHAT_API_KEY?.trim();
    const secret = process.env.STREAM_CHAT_SECRET_KEY?.trim();
    if (!apiKey || !secret) {
        throw new Error("NEXT_PUBLIC_STREAM_CHAT_API_KEY and STREAM_CHAT_SECRET_KEY are required.");
    }
    return StreamChat.getInstance(apiKey, secret);
}

// Avoid constructing the SDK during Next.js build-time route discovery.
export const streamChat = new Proxy({} as StreamChat, {
    get(_target, property) {
        const client = getStreamChatClient();
        const value = Reflect.get(client, property, client);
        return typeof value === "function" ? value.bind(client) : value;
    },
});