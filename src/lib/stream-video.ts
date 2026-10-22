import "server-only";
import { StreamClient } from "@stream-io/node-sdk";

function getStreamVideoClient(): StreamClient {
    const apiKey = process.env.NEXT_PUBLIC_STREAM_VIDEO_API_KEY?.trim();
    const secret = process.env.STREAM_VIDEO_SECRET_KEY?.trim();
    if (!apiKey || !secret) {
        throw new Error("NEXT_PUBLIC_STREAM_VIDEO_API_KEY and STREAM_VIDEO_SECRET_KEY are required.");
    }
    return new StreamClient(apiKey, secret, { timeout: 3000 });
}

// Avoid constructing the SDK during Next.js build-time route discovery.
export const streamVideo = new Proxy({} as StreamClient, {
    get(_target, property) {
        const client = getStreamVideoClient();
        const value = Reflect.get(client, property, client);
        return typeof value === "function" ? value.bind(client) : value;
    },
});