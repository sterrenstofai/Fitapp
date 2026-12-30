import { hasStarted, sessionForDay } from "@/lib/plan";

// Het dagritme: vaste tijden en regels. De standaardtijden zijn aannames; Thijs past ze aan in het dashboard.

export const DEFAULT_TIMES = {
  wake: "06:00",
  train: "06:30",
  breakfast: "07:45",
  work1: "08:30",
  work1End: "10:30",
  work2: "10:45",
  work2End: "12:15",
  lunch: "12:30",
  admin: "13:00",
  close: "16:45",
  workEnd: "17:00",
  family: "17:30",
  dinner: "18:30",
  familyEnd: "20:00",
  check: "20:30",
  screens: "21:45",
  lights: "22:15",
  weekendWake: "07:00",
  weekendRun: "08:00",
  weekendPrep: "10:30",
};

export type TimeKey = keyof typeof DEFAULT_TIMES;
export type Rhythm = { times: Record<TimeKey, string>; workdays: number[] }; // workdays: 0 = zondag
export const DEFAULT_RHYTHM: Rhythm = { times: DEFAULT_TIMES, workdays: [1, 2, 3, 4, 5] };

export const TIME_LABELS: Record<TimeKey, string> = {
  wake: "Opstaan",
  train: "Trainen of hardlopen",
  breakfast: "Ontbijt",
  work1: "Werkblok 1 begint",
  work1End: "Werkblok 1 klaar",
  work2: "Werkblok 2 begint",
  work2End: "Werkblok 2 klaar",
  lunch: "Lunch",
  admin: "Overleg en mail",
  close: "Werk afsluiten",
  workEnd: "Werk klaar",
  family: "Gezin, telefoon weg",
  dinner: "Avondeten",
  familyEnd: "Telefoon mag weer",
  check: "Avondcheck",
  screens: "Schermen weg",
  lights: "Licht uit",
  weekendWake: "Weekend: opstaan",
  weekendRun: "Zondag: lange run",
  weekendPrep: "Zondag: boodschappen",
};

/** Moet oplopen. De training staat er bewust niet in: die mag ook na het werk. */
const ORDER: TimeKey[] = [
  "wake", "breakfast", "work1", "work1End", "work2", "work2End", "lunch", "admin", "close",
  "workEnd", "family", "dinner", "familyEnd", "check", "screens", "lights",
];

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Minuten sinds middernacht. Tot 04:00 hoort nog bij de avond ervoor. */
export function minutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return (h < 4 ? h + 24 : h) * 60 + m;
}

/** Controleert het ritme. Geeft het ritme terug, of een uitleg wat er niet klopt. */
export function parseRhythm(body: unknown): { rhythm: Rhythm } | { error: string } {
  const b = body as { times?: Record<string, unknown>; workdays?: unknown } | null;
  if (!b || typeof b !== "object" || !b.times || typeof b.times !== "object") return { error: "Ongeldige invoer" };
  const times = { ...DEFAULT_TIMES };
  for (const k of Object.keys(DEFAULT_TIMES) as TimeKey[]) {
    const v = b.times[k] ?? DEFAULT_TIMES[k];
    if (typeof v !== "string" || !TIME.test(v)) return { error: `Vul een tijd in bij "${TIME_LABELS[k]}".` };
    times[k] = v;
  }
  for (let i = 1; i < ORDER.length; i++) {
    if (minutes(times[ORDER[i]]) < minutes(times[ORDER[i - 1]])) {
      return { error: `"${TIME_LABELS[ORDER[i]]}" (${times[ORDER[i]]}) ligt vóór "${TIME_LABELS[ORDER[i - 1]]}" (${times[ORDER[i - 1]]}).` };
    }
  }
  const days = b.workdays;
  if (!Array.isArray(days) || !days.every((d) => Number.isInteger(d) && d >= 0 && d <= 6)) return { error: "Ongeldige werkdagen" };
  return { rhythm: { times, workdays: [...new Set(days as number[])].sort() } };
}

export type Block = { id: string; start: string; end?: string; title: string; rule: string };

const dow = (day: string) => new Date(`${day}T12:00:00Z`).getUTCDay();

export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export const isWorkday = (day: string, r: Rhythm) => r.workdays.includes(dow(day));

/** De eerstvolgende werkdag na `day`; zonder werkdagen gewoon morgen. */
export function nextWorkday(day: string, r: Rhythm): string {
  for (let i = 1; i <= 7; i++) if (isWorkday(addDays(day, i), r)) return addDays(day, i);
  return addDays(day, 1);
}

/** Alle vaste momenten van één dag, op volgorde. */
export function blocksFor(day: string, r: Rhythm): Block[] {
  const t = r.times;
  const d = dow(day);
  const weekend = d === 0 || d === 6;
  const work = isWorkday(day, r);
  const session = sessionForDay(day);
  const training = hasStarted(day) && session.kind !== "rest";
  const blocks: Block[] = [
    { id: "wake", start: weekend && !work ? t.weekendWake : t.wake, title: "Opstaan", rule: "Telefoon blijft liggen" },
  ];
  if (training) {
    blocks.push({ id: "train", start: d === 0 ? t.weekendRun : t.train, title: session.label, rule: "Tas en kleren liggen klaar" });
  }
  if (!weekend || work) blocks.push({ id: "breakfast", start: t.breakfast, title: "Ontbijt", rule: "Volgens het weekmenu" });
  if (work) {
    blocks.push(
      { id: "work1", start: t.work1, end: t.work1End, title: "Werkblok 1", rule: "Je belangrijkste taak. Mail en chat dicht, telefoon uit zicht" },
      { id: "work2", start: t.work2, end: t.work2End, title: "Werkblok 2", rule: "Zelfde regels als blok 1" },
      { id: "lunch", start: t.lunch, title: "Lunch en korte wandeling", rule: "Niet achter je scherm" },
      { id: "admin", start: t.admin, end: t.close, title: "Overleg, mail en klein werk", rule: "Afspraken het liefst alleen hier" },
      { id: "close", start: t.close, end: t.workEnd, title: "Werk afsluiten", rule: "Schrijf op wat hierna in werkblok 1 komt" },
    );
  }
  if (d === 0) blocks.push({ id: "prep", start: t.weekendPrep, title: "Boodschappen en lunches voorbereiden", rule: "Bespreek thuis ook de week" });
  if (work || !weekend) {
    blocks.push({ id: "family", start: t.family, end: t.familyEnd, title: `Gezin, eten om ${t.dinner}`, rule: "Telefoon op een vaste plek, niet in je zak" });
  } else {
    blocks.push({ id: "family", start: t.dinner, end: t.familyEnd, title: "Samen eten", rule: "Telefoon weg aan tafel" });
  }
  blocks.push(
    { id: "check", start: t.check, title: "Avondcheck en spullen klaarleggen", rule: "Twee minuten, daarna klaar" },
    { id: "screens", start: t.screens, title: "Schermen weg", rule: "Telefoon laadt buiten de slaapkamer" },
    { id: "lights", start: t.lights, title: "Licht uit", rule: "Morgen begint nu" },
  );
  return blocks.sort((a, b) => minutes(a.start) - minutes(b.start));
}

/** Wat loopt er nu, en wat komt erna? `now` is "HH:MM". */
export function nowAndNext(blocks: Block[], now: string): { current: Block | null; next: Block | null } {
  const n = minutes(now);
  const started = blocks.filter((b) => minutes(b.start) <= n);
  const last = started[started.length - 1] ?? null;
  const current = last && (!last.end || n < minutes(last.end)) ? last : null;
  return { current, next: blocks.find((b) => minutes(b.start) > n) ?? null };
}

/** Het ritme gaat in stappen in, zie het concept. */
export function phaseNote(day: string): string {
  if (day < "2027-01-04") return "Proefdraaien. Vanaf 4 januari gelden de vaste slaaptijden en ligt je telefoon weg bij je gezin.";
  if (day < "2027-01-11") return "Deze week alleen: vaste slaaptijden en je telefoon weg bij je gezin. Op 11 januari komen trainen, het menu en werkblok 1 erbij.";
  if (day < "2027-01-25") return "Nu ook trainen, eten volgens het menu en werkblok 1. Werkblok 2 komt erbij op 25 januari.";
  return "Het hele ritme geldt.";
}
