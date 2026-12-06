import "server-only";
import { getDb } from "./db";
import { ALL_METRIC_NAMES } from "./plan";
import { summarize, type Sample, type Summary, type Workout } from "./summary";

export type Dashboard =
  | { status: "not-configured" }
  | { status: "error"; message: string }
  | { status: "ok"; summary: Summary; lastSync: string | null };

// Voorbeelddata om de app te bekijken voordat de koppeling er is (DEMO_MODE=true).
const DEMO: Summary = {
  hasData: true,
  weekNumber: 1,
  proteinToday: 101,
  kcalToday: 1205,
  stepsToday: 6840,
  weightAvg7: 91.4,
  weightDelta: -0.6,
  hrv: 48,
  hrvBaseline: 45,
  restingHr: 58,
  sleepHours: 7.2,
  recovery: 78,
  strengthThisWeek: 2,
  runsThisWeek: 0,
};

export async function getDashboard(now: Date = new Date()): Promise<Dashboard> {
  if (process.env.DEMO_MODE === "true") {
    return { status: "ok", summary: DEMO, lastSync: now.toISOString() };
  }
  const db = getDb();
  if (!db) return { status: "not-configured" };

  const since = new Date(now.getTime() - 35 * 86_400_000).toISOString();
  const weekAgo = new Date(now.getTime() - 8 * 86_400_000).toISOString();

  let samples: Sample[];
  let workouts: Workout[];
  let lastSync: string | null;
  try {
    const [s, w, sync] = await Promise.all([
      db.sql<{ name: string; units: string | null; recorded_at: Date | string; qty: number | null }>`
        select name, units, recorded_at, qty from metric_samples
        where name = any(${ALL_METRIC_NAMES}) and recorded_at >= ${since}
        order by recorded_at desc limit 5000`,
      db.sql<{ name: string; start_at: Date | string; duration_s: number | null }>`
        select name, start_at, duration_s from workouts where start_at >= ${weekAgo}`,
      db.sql<{ received_at: Date | string }>`select received_at from sync_log order by received_at desc limit 1`,
    ]);
    const iso = (v: Date | string) => (v instanceof Date ? v.toISOString() : new Date(v).toISOString());
    samples = s.map((r) => ({ ...r, recorded_at: iso(r.recorded_at), qty: r.qty === null ? null : Number(r.qty) }));
    workouts = w.map((r) => ({ ...r, start_at: iso(r.start_at) }));
    lastSync = sync[0] ? iso(sync[0].received_at) : null;
  } catch (error) {
    return { status: "error", message: error instanceof Error ? error.message : "onbekende fout" };
  }

  return {
    status: "ok",
    summary: summarize(samples, workouts, now),
    lastSync,
  };
}
