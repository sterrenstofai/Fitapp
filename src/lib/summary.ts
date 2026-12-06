import { METRICS, PLAN, planWeek } from "./plan";

export type Sample = { name: string; units: string | null; recorded_at: string; qty: number | null };
export type Workout = { name: string; start_at: string; duration_s: number | null };

export type Summary = {
  hasData: boolean;
  weekNumber: number;
  proteinToday: number | null;
  kcalToday: number | null;
  stepsToday: number | null;
  weightAvg7: number | null;
  weightDelta: number | null; // t.o.v. de 7 dagen daarvoor
  hrv: number | null;
  hrvBaseline: number | null;
  restingHr: number | null;
  sleepHours: number | null;
  recovery: number | null; // 0–100, eigen schatting
  strengthThisWeek: number;
  runsThisWeek: number;
};

const dayFmt = new Intl.DateTimeFormat("en-CA", {
  timeZone: PLAN.timeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Kalenderdag in Nederlandse tijd, als "2026-12-06". */
export const dayKey = (d: Date | string) => dayFmt.format(typeof d === "string" ? new Date(d) : d);

const daysBetween = (a: string, b: string) =>
  Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);

/** Maandag van de week waarin deze dag valt. */
function mondayOf(key: string): string {
  const d = new Date(`${key}T00:00:00Z`);
  const shift = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - shift);
  return d.toISOString().slice(0, 10);
}

function normalize(s: Sample): number | null {
  if (s.qty === null) return null;
  const u = (s.units ?? "").toLowerCase();
  if (u === "lb" || u === "lbs") return s.qty * 0.45359237;
  if (u === "kj") return s.qty / 4.184;
  return s.qty;
}

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const sum = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) : null);
const round1 = (x: number | null) => (x === null ? null : Math.round(x * 10) / 10);

export function summarize(samples: Sample[], workouts: Workout[], now: Date = new Date()): Summary {
  const today = dayKey(now);
  const pick = (names: readonly string[]) => samples.filter((s) => names.includes(s.name));

  // Waarden per dag, per metric.
  const perDay = (names: readonly string[], combine: "sum" | "avg") => {
    const buckets = new Map<string, number[]>();
    for (const s of pick(names)) {
      const v = normalize(s);
      if (v === null) continue;
      const k = dayKey(s.recorded_at);
      buckets.set(k, [...(buckets.get(k) ?? []), v]);
    }
    const out = new Map<string, number>();
    for (const [k, vs] of buckets) out.set(k, (combine === "sum" ? sum(vs) : avg(vs)) as number);
    return out;
  };

  const latest = (names: readonly string[]) => {
    const xs = pick(names)
      .filter((s) => s.qty !== null)
      .sort((a, b) => b.recorded_at.localeCompare(a.recorded_at));
    return xs.length ? { value: normalize(xs[0]) as number, day: dayKey(xs[0].recorded_at) } : null;
  };

  const protein = perDay(METRICS.protein, "sum");
  const energy = perDay(METRICS.energy, "sum");
  const steps = perDay(METRICS.steps, "sum");
  const weight = perDay(METRICS.weight, "avg");
  const hrvDaily = perDay(METRICS.hrv, "avg");

  const weightIn = (from: number, to: number) =>
    avg([...weight].filter(([k]) => {
      const age = daysBetween(k, today);
      return age >= from && age <= to;
    }).map(([, v]) => v));
  const weightAvg7 = weightIn(0, 6);
  const weightPrev7 = weightIn(7, 13);

  const hrvLatest = latest(METRICS.hrv);
  const hrvBaseline = avg(
    [...hrvDaily].filter(([k]) => {
      const age = daysBetween(k, today);
      return age >= 1 && age <= 30;
    }).map(([, v]) => v),
  );
  const sleep = latest(METRICS.sleep);
  const sleepHours = sleep && daysBetween(sleep.day, today) <= 1 ? sleep.value : null;

  // Herstelscore: HRV t.o.v. je eigen 30-daagse gemiddelde, bijgestuurd met slaap. Een schatting, geen medische maat.
  let recovery: number | null = null;
  if (hrvLatest && hrvBaseline) {
    const hrvPart = (hrvLatest.value / hrvBaseline - 1) * 150;
    const sleepPart = sleepHours === null ? 0 : (sleepHours - 7) * 5;
    recovery = Math.max(0, Math.min(100, Math.round(70 + hrvPart + sleepPart)));
  }

  const monday = mondayOf(today);
  const thisWeek = workouts.filter((w) => dayKey(w.start_at) >= monday);
  const strengthThisWeek = thisWeek.filter((w) => /strength|kracht|functional|core/i.test(w.name)).length;
  const runsThisWeek = thisWeek.filter((w) => /run|hardlo/i.test(w.name)).length;

  const weekNumber = planWeek(today);

  return {
    hasData: samples.length > 0 || workouts.length > 0,
    weekNumber,
    proteinToday: round1(protein.get(today) ?? null),
    kcalToday: energy.has(today) ? Math.round(energy.get(today) as number) : null,
    stepsToday: steps.has(today) ? Math.round(steps.get(today) as number) : null,
    weightAvg7: round1(weightAvg7),
    weightDelta: weightAvg7 !== null && weightPrev7 !== null ? round1(weightAvg7 - weightPrev7) : null,
    hrv: hrvLatest ? Math.round(hrvLatest.value) : null,
    hrvBaseline: hrvBaseline === null ? null : Math.round(hrvBaseline),
    restingHr: latest(METRICS.resting) ? Math.round(latest(METRICS.resting)!.value) : null,
    sleepHours: round1(sleepHours),
    recovery,
    strengthThisWeek,
    runsThisWeek,
  };
}
