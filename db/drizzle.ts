import { config } from "dotenv";
import { drizzle } from 'drizzle-orm/neon-http';

config({ path: ".env.local" });

// For development without a real database, we'll create a mock connection
const databaseUrl = process.env.DATABASE_URL || "postgresql://dummy:dummy@localhost:5432/esm_intel";

export const db = drizzle(databaseUrl);
