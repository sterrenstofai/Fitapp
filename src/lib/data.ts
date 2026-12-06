import "server-only";
import { getSupabase } from "./supabase";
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
  const supabase = getSupabase();
  if (!supabase) return { status: "not-configured" };

  const since = new Date(now.getTime() - 35 * 86_400_000).toISOString();
  const weekAgo = new Date(now.getTime() - 8 * 86_400_000).toISOString();

  const [samples, workouts, sync] = await Promise.all([
    supabase
      .from("metric_samples")
      .select("name, units, recorded_at, qty")
      .in("name", ALL_METRIC_NAMES)
      .gte("recorded_at", since)
      .order("recorded_at", { ascending: false })
      .limit(5000),
    supabase.from("workouts").select("name, start_at, duration_s").gte("start_at", weekAgo),
    supabase.from("sync_log").select("received_at").order("received_at", { ascending: false }).limit(1),
  ]);

  const error = samples.error ?? workouts.error ?? sync.error;
  if (error) return { status: "error", message: error.message };

  return {
    status: "ok",
    summary: summarize((samples.data ?? []) as Sample[], (workouts.data ?? []) as Workout[], now),
    lastSync: sync.data?.[0]?.received_at ?? null,
  };
}
