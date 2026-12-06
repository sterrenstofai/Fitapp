import "server-only";
import { getDatabase } from "@netlify/database";

type Db = ReturnType<typeof getDatabase>;
let db: Db | null = null;

/** Netlify Database (Postgres). Geeft null als er geen database is gekoppeld, bijv. lokaal zonder netlify dev. */
export function getDb(): Db | null {
  if (!process.env.NETLIFY_DB_URL) return null;
  if (!db) db = getDatabase();
  return db;
}
