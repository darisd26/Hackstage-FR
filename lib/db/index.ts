import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

let pool: Pool | null = null;

/** Pool-ul PostgreSQL, creat la prima folosire. null dacă DATABASE_URL lipsește. */
export function getPool(): Pool | null {
  if (!process.env.DATABASE_URL) return null;
  pool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 10 });
  return pool;
}

export function getDb() {
  const p = getPool();
  return p ? drizzle(p, { schema }) : null;
}
