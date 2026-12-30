import "server-only";
import { getDb } from "@/lib/db";
import { weekOf } from "@/lib/plan";
import { DEFAULT_RHYTHM, parseRhythm, type Rhythm } from "@/lib/rhythm";

export type DayCheck = {
  sleep: number | null; // 1–5
  focus: string | null; // taak voor werkblok 1
  family: string | null; // iets met het gezin
  bodyDone: boolean | null;
  workDone: boolean | null;
  familyDone: boolean | null;
  minimal: boolean | null; // noodversie van de dag
  energy: number | null; // 1–5
  mood: number | null; // 1–5
};

export type DayPatch = Partial<DayCheck>;

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const SCORES = ["sleep", "energy", "mood"];
const TEXTS = ["focus", "family"];
const FLAGS = ["bodyDone", "workDone", "familyDone", "minimal"];

export const validDay = (v: unknown): v is string => typeof v === "string" && DAY.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`));

/** Controleert wat de browser stuurt. Onbekende velden of waarden maken alles ongeldig. */
export function parseDayInput(body: unknown): { day: string; patch: DayPatch } | null {
  if (!body || typeof body !== "object") return null;
  const { day, patch } = body as { day?: unknown; patch?: unknown };
  if (!validDay(day) || !patch || typeof patch !== "object" || Array.isArray(patch)) return null;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(patch)) {
    if (v === null && [...SCORES, ...TEXTS, ...FLAGS].includes(k)) out[k] = null;
    else if (SCORES.includes(k) && Number.isInteger(v) && (v as number) >= 1 && (v as number) <= 5) out[k] = v;
    else if (TEXTS.includes(k) && typeof v === "string" && v.length <= 140) out[k] = v.trim() || null;
    else if (FLAGS.includes(k) && typeof v === "boolean") out[k] = v;
    else return null;
  }
  return Object.keys(out).length ? { day, patch: out as DayPatch } : null;
}

/** De dag zelf, plus de dagen van deze week waarop de avondcheck is ingevuld. */
export async function readDay(day: string): Promise<{ check: DayPatch; week: string[] } | null> {
  const db = getDb();
  if (!db) return null;
  const days = weekOf(day);
  const [rows, week] = await Promise.all([
    db.sql<{ data: DayPatch }>`select data from day_check where day = ${day}`,
    db.sql<{ day: string }>`
      select day::text as day from day_check
      where day between ${days[0]} and ${days[6]} and data->>'energy' is not null and data->>'mood' is not null
      order by day`,
  ]);
  return { check: rows[0]?.data ?? {}, week: week.map((r) => r.day) };
}

export async function writeDay(day: string, patch: DayPatch): Promise<boolean> {
  const db = getDb();
  if (!db) return false;
  await db.sql`insert into day_check (day, data) values (${day}, ${JSON.stringify(patch)}::jsonb)
    on conflict (day) do update set data = day_check.data || excluded.data, updated_at = now()`;
  return true;
}

/** Het bewaarde ritme. Valt terug op de standaardtijden, zodat het dashboard altijd opent. */
export async function readRhythm(): Promise<Rhythm> {
  const db = getDb();
  if (!db) return DEFAULT_RHYTHM;
  try {
    const rows = await db.sql<{ data: unknown }>`select data from rhythm where id = 1`;
    const parsed = rows[0] ? parseRhythm(rows[0].data) : null;
    return parsed && "rhythm" in parsed ? parsed.rhythm : DEFAULT_RHYTHM;
  } catch (error) {
    console.error("Ritme lezen mislukt", error);
    return DEFAULT_RHYTHM;
  }
}

export async function writeRhythm(r: Rhythm): Promise<boolean> {
  const db = getDb();
  if (!db) return false;
  await db.sql`insert into rhythm (id, data) values (1, ${JSON.stringify(r)}::jsonb)
    on conflict (id) do update set data = excluded.data, updated_at = now()`;
  return true;
}
