import { drizzle } from 'drizzle-orm/neon-http';

const databaseUrl = process.env.DATABASE_URL?.trim();

// Render builds the Next.js route modules before production secrets are entered.
// Delay database configuration failure until a database operation is attempted.
export const db = databaseUrl
    ? drizzle(databaseUrl)
    : new Proxy({}, {
        get() {
            throw new Error('DATABASE_URL is required to use the database.');
        },
    }) as ReturnType<typeof drizzle>;