import "server-only";
import { getDb } from "@/lib/db";
import { EXERCISES } from "@/lib/workouts";

export type DayLog = {
  sets: Record<string, number[]>; // oefening → afgevinkte setnummers
  weights: Record<string, number>; // oefening → kg vandaag
  last: Record<string, { kg: number; day: string }>; // oefening → laatst gebruikte kg vóór deze dag
  food: { kcal: number | null; protein: number | null };
};

export type LogInput =
  | { kind: "set"; day: string; exercise: string; set: number; done: boolean }
  | { kind: "weight"; day: string; exercise: string; kg: number | null }
  | { kind: "food"; day: string; kcal: number | null; protein: number | null };

const DAY = /^\d{4}-\d{2}-\d{2}$/;

const num = (v: unknown, min: number, max: number): number | null | undefined => {
  if (v === null || v === "") return null;
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) && n >= min && n <= max ? n : undefined;
};

/** Controleert wat de browser stuurt. Geeft null bij ongeldige invoer. */
export function parseLogInput(body: unknown): LogInput | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  if (typeof b.day !== "string" || !DAY.test(b.day)) return null;
  if (b.kind === "set") {
    if (typeof b.exercise !== "string" || !EXERCISES[b.exercise]) return null;
    const set = num(b.set, 1, 8);
    if (!set || !Number.isInteger(set) || typeof b.done !== "boolean") return null;
    return { kind: "set", day: b.day, exercise: b.exercise, set, done: b.done };
  }
  if (b.kind === "weight") {
    if (typeof b.exercise !== "string" || !EXERCISES[b.exercise]) return null;
    const kg = num(b.kg, 0, 500);
    if (kg === undefined) return null;
    return { kind: "weight", day: b.day, exercise: b.exercise, kg: kg === null ? null : Math.round(kg * 100) / 100 };
  }
  if (b.kind === "food") {
    const kcal = num(b.kcal, 0, 10000);
    const protein = num(b.protein, 0, 1000);
    if (kcal === undefined || protein === undefined) return null;
    return { kind: "food", day: b.day, kcal: kcal === null ? null : Math.round(kcal), protein: protein === null ? null : Math.round(protein) };
  }
  return null;
}

const isoDay = (d: Date | string) => (typeof d === "string" ? d.slice(0, 10) : d.toISOString().slice(0, 10));

export async function readDayLog(day: string): Promise<DayLog | null> {
  const db = getDb();
  if (!db) return null;
  const [sets, weights, last, food] = await Promise.all([
    db.sql<{ exercise: string; set_no: number }>`select exercise, set_no from set_log where day = ${day} order by set_no`,
    db.sql<{ exercise: string; kg: string | number }>`select exercise, kg from weight_log where day = ${day}`,
    db.sql<{ exercise: string; kg: string | number; day: Date | string }>`
      select distinct on (exercise) exercise, kg, day::text as day from weight_log
      where day < ${day} order by exercise, day desc`,
    db.sql<{ kcal: number | null; protein_g: number | null }>`select kcal, protein_g from food_log where day = ${day}`,
  ]);
  const log: DayLog = { sets: {}, weights: {}, last: {}, food: { kcal: null, protein: null } };
  for (const r of sets) (log.sets[r.exercise] ??= []).push(Number(r.set_no));
  for (const r of weights) log.weights[r.exercise] = Number(r.kg);
  for (const r of last) log.last[r.exercise] = { kg: Number(r.kg), day: isoDay(r.day) };
  if (food[0]) log.food = { kcal: food[0].kcal, protein: food[0].protein_g };
  return log;
}

export async function writeLog(input: LogInput): Promise<boolean> {
  const db = getDb();
  if (!db) return false;
  if (input.kind === "set") {
    if (input.done) {
      await db.sql`insert into set_log (day, exercise, set_no) values (${input.day}, ${input.exercise}, ${input.set})
        on conflict do nothing`;
    } else {
      await db.sql`delete from set_log where day = ${input.day} and exercise = ${input.exercise} and set_no = ${input.set}`;
    }
  } else if (input.kind === "weight") {
    if (input.kg === null) {
      await db.sql`delete from weight_log where day = ${input.day} and exercise = ${input.exercise}`;
    } else {
      await db.sql`insert into weight_log (day, exercise, kg) values (${input.day}, ${input.exercise}, ${input.kg})
        on conflict (day, exercise) do update set kg = excluded.kg, updated_at = now()`;
    }
  } else {
    await db.sql`insert into food_log (day, kcal, protein_g) values (${input.day}, ${input.kcal}, ${input.protein})
      on conflict (day) do update set kcal = excluded.kcal, protein_g = excluded.protein_g, updated_at = now()`;
  }
  return true;
}
