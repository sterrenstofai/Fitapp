// Doelen uit het fitplan. Pas hier aan als het plan verandert.
export const PLAN = {
  timeZone: "Europe/Amsterdam",
  startDate: "2027-01-11", // maandag van week 1 (maandag is rustdag; eerste training dinsdag 12 januari)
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

/** Krachtdagen (0 = zondag): dinsdag, donderdag, zaterdag. Hardlopen op zondag. Maandag, woensdag en vrijdag rust. */
const STRENGTH_DAYS = [2, 4, 6];
const RUN_DAY = 0;

/** Wat er op een kalenderdag op het schema staat: oneven weken A-B-A, even weken B-A-B. */
export function sessionForDay(day: string): DayPlan {
  const dow = new Date(`${day}T12:00:00Z`).getUTCDay();
  const odd = planWeek(day) % 2 === 1;
  const order: ("A" | "B")[] = odd ? ["A", "B", "A"] : ["B", "A", "B"];
  const slot = STRENGTH_DAYS.indexOf(dow);
  if (slot >= 0) return { kind: order[slot], label: `Kracht ${order[slot]}` };
  if (dow === RUN_DAY) return { kind: "run", label: "Hardlopen, rustig" };
  return { kind: "rest", label: "Rust" };
}

/** Is het plan al begonnen op deze dag? */
export const hasStarted = (day: string) => day >= PLAN.startDate;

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

const dateFmt = new Intl.DateTimeFormat("nl-NL", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

/** Volgende sessie (kracht of hardlopen) vanaf vandaag, of vanaf de start van het plan. */
export function nextSession(today: string): { label: string; day: string } {
  const from = hasStarted(today) ? today : PLAN.startDate;
  for (let i = 0; i < 8; i++) {
    const d = new Date(`${from}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + i);
    const key = d.toISOString().slice(0, 10);
    const plan = sessionForDay(key);
    if (plan.kind === "rest") continue;
    const day =
      key === today ? "vandaag" : daysBetween(today, key) === 1 ? "morgen" : daysBetween(today, key) < 7 ? DAYS[d.getUTCDay()] : dateFmt.format(d);
    return { label: plan.label, day };
  }
  return { label: "Rust", day: "vandaag" };
}

function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);
}
