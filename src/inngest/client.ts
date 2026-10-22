import { Inngest } from "inngest";

export const inngest = new Inngest({
    id: "zest-ai",
    isDev: process.env.NODE_ENV !== "production",
});
