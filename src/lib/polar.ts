import { Polar } from "@polar-sh/sdk"; 
import { polar, checkout, portal, usage, webhooks } from "@polar-sh/better-auth";

export const polarClient = new Polar({ 
    accessToken: process.env.POLAR_ACCESS_TOKEN, 
    server: 'sandbox'
}); 

