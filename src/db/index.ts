import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

export type Database = PostgresJsDatabase<typeof schema>;

// One client per process. In development, Next.js reloads modules on every
// change, so the client is kept on globalThis to avoid leaking connections.
const globalForDb = globalThis as unknown as { db?: Database };

/**
 * The Drizzle client. Created on first use, so importing this module never
 * needs DATABASE_URL (a `next build` without a database still works).
 */
export function getDb(): Database {
  if (globalForDb.db) return globalForDb.db;

  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env.local and fill it in.");
  }

  const client = postgres(url, { max: 5, connect_timeout: 5 });
  globalForDb.db = drizzle(client, { schema });
  return globalForDb.db;
}

export { schema };
