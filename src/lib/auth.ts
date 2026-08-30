import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { polar , checkout , portal , usage , webhooks } from "@polar-sh/better-auth";
import { polarClient } from "./polar";
import { use } from "react";

export const auth = betterAuth({
    plugins: [
        polar({
            client:polarClient,
            createCustomerOnSignUp:true,
            use:[
                checkout({
                    authenticatedUsersOnly:true,
                    successUrl:'/upgrade',
                }),
                portal()
            ]
        })
     ],
    emailAndPassword: {
        enabled: true,
    },
    database: drizzleAdapter(db, {
        provider: "pg",
        schema: {
            ...schema
        }
    }),
    socialProviders: {
        github: {
            clientId: process.env.GITHUB_CLIENT_ID as string,
            clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
        },
        google: {
            clientId: process.env.GOOGLE_CLIENT_ID as string,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
        }
    },
    trustedOrigins: [
        process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    ],
});