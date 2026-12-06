// Doelen uit het fitplan. Pas hier aan als het plan verandert.
export const PLAN = {
  timeZone: "Europe/Amsterdam",
  startDate: "2026-12-07", // maandag week 1
  proteinGoalG: 160,
  kcalGoal: 2300,
  strengthPerWeek: 3,
  stepsGoal: 10000,
};

// Namen zoals Health Auto Export ze stuurt, met alternatieven voor de zekerheid.
export const METRICS = {
  weight: ["weight_body_mass", "body_mass"],
  protein: ["protein", "dietary_protein"],
  energy: ["dietary_energy", "dietary_energy_consumed"],
  steps: ["step_count"],
  hrv: ["heart_rate_variability", "heart_rate_variability_sdnn"],
  resting: ["resting_heart_rate"],
  sleep: ["sleep_analysis"],
} as const;

export const ALL_METRIC_NAMES: string[] = Object.values(METRICS).flat();

const DAYS = ["zondag", "maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag"];

/** Weeknummer van het plan voor een kalenderdag ("2026-12-16"); week 1 begint op PLAN.startDate. */
export function planWeek(day: string): number {
  const diff = Math.round((Date.parse(`${day}T00:00:00Z`) - Date.parse(`${PLAN.startDate}T00:00:00Z`)) / 86_400_000);
  return Math.max(1, Math.floor(diff / 7) + 1);
}

export type DayPlan = { kind: "A" | "B" | "run" | "rest"; label: string };

/** Wat er op een kalenderdag op het schema staat: oneven weken A-B-A (ma, wo, vr), even weken B-A-B, zaterdag hardlopen. */
export function sessionForDay(day: string): DayPlan {
  const dow = new Date(`${day}T12:00:00Z`).getUTCDay();
  const odd = planWeek(day) % 2 === 1;
  const strength: Record<number, "A" | "B"> = odd ? { 1: "A", 3: "B", 5: "A" } : { 1: "B", 3: "A", 5: "B" };
  if (strength[dow]) return { kind: strength[dow], label: `Kracht ${strength[dow]}` };
  if (dow === 6) return { kind: "run", label: "Hardlopen, rustig" };
  return { kind: "rest", label: "Rust" };
}

/** De zeven kalenderdagen (ma t/m zo) van de week waarin `day` valt. */
export function weekOf(day: string): string[] {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => {
    const x = new Date(d);
    x.setUTCDate(d.getUTCDate() + i);
    return x.toISOString().slice(0, 10);
  });
}

/** Volgende sessie (kracht of hardlopen) vanaf vandaag. */
export function nextSession(today: string): { label: string; day: string } {
  for (let i = 0; i < 8; i++) {
    const d = new Date(`${today}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + i);
    const key = d.toISOString().slice(0, 10);
    const plan = sessionForDay(key);
    if (plan.kind === "rest") continue;
    const day = i === 0 ? "vandaag" : i === 1 ? "morgen" : DAYS[d.getUTCDay()];
    return { label: plan.label, day };
  }
  return { label: "Rust", day: "vandaag" };
}
