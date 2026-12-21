// Het krachtschema uit het fitplan. Fase 1 (week 1–4): 2–3 sets, 10–12 herhalingen, 3 herhalingen over.

export type Exercise = {
  slug: string;
  name: string;
  sets: string;
  muscles: string;
  cues: string[];
  shoulder?: string; // extra let-op voor de schouder
  animated?: boolean; // er is een animatie voor deze oefening
  start: string; // startgewicht voor een beginner, ±93 kg
  video: string; // zoekterm voor YouTube Shorts
};

export const EXERCISES: Record<string, Exercise> = {
  "leg-press": {
    slug: "leg-press",
    name: "Leg press",
    sets: "3 × 10–12",
    start: "40–60 kg extra op de slede",
    video: "leg press machine form",
    muscles: "Bovenbenen · billen",
    cues: [
      "Voeten op heupbreedte, midden op het platform.",
      "Onderrug blijft tegen het kussen.",
      "Niet dieper zakken dan je bekken stil blijft.",
    ],
  },
  "roemeense-deadlift": {
    slug: "roemeense-deadlift",
    name: "Roemeense deadlift",
    sets: "3 × 10",
    start: "2 × 12 kg dumbbells",
    video: "dumbbell romanian deadlift form",
    muscles: "Hamstrings · billen · onderrug",
    cues: [
      "Dumbbells langs je benen, knieën licht gebogen.",
      "Billen naar achteren, rug recht.",
      "Stop waar je hamstrings gaan rekken, dan terug omhoog.",
    ],
  },
  "dumbbell-bench-press": {
    slug: "dumbbell-bench-press",
    name: "Dumbbell bench press",
    sets: "3 × 10–12",
    start: "2 × 12 kg dumbbells",
    video: "neutral grip dumbbell bench press form",
    muscles: "Borst · triceps",
    cues: [
      "Neutrale greep: handpalmen naar elkaar.",
      "Ellebogen ongeveer 45° van je lichaam.",
      "Rustig zakken tot naast je borst.",
    ],
    shoulder: "Neutrale greep is vriendelijker voor je schouder.",
  },
  "seated-cable-row": {
    slug: "seated-cable-row",
    name: "Seated cable row",
    sets: "3 × 10–12",
    start: "30–35 kg",
    video: "seated cable row form",
    muscles: "Rug · biceps",
    cues: ["Rechtop zitten, borst omhoog.", "Eerst schouderbladen naar achteren en omlaag.", "Dan pas trekken naar je buik."],
  },
  "face-pull": {
    slug: "face-pull",
    name: "Face pull",
    sets: "2 × 15",
    start: "10–15 kg",
    video: "cable face pull form",
    muscles: "Achterkant schouder · bovenrug",
    cues: ["Licht gewicht, touw op ooghoogte.", "Trek richting je voorhoofd, ellebogen hoog.", "Even vasthouden, rustig terug."],
    shoulder: "Goed voor je schouderstabiliteit.",
  },
  plank: {
    slug: "plank",
    name: "Plank",
    sets: "3 × 20–40 s",
    start: "Eigen lichaamsgewicht",
    video: "plank proper form",
    muscles: "Core",
    cues: ["Ellebogen onder je schouders.", "Billen aanspannen.", "Onderrug niet laten hangen."],
  },
  "goblet-squat": {
    slug: "goblet-squat",
    name: "Goblet squat",
    sets: "3 × 10",
    start: "14–16 kg dumbbell",
    video: "goblet squat form",
    muscles: "Bovenbenen · billen · core",
    cues: [
      "Dumbbell tegen je borst, ellebogen omlaag.",
      "Knieën volgen je tenen, hielen blijven aan de grond.",
      "Borst omhoog. Rug bolt? Minder diep.",
    ],
    animated: true,
  },
  "hip-thrust": {
    slug: "hip-thrust",
    name: "Hip thrust",
    sets: "3 × 12",
    start: "20–30 kg (stang of machine)",
    video: "hip thrust form beginner",
    muscles: "Billen · hamstrings",
    cues: ["Bovenrug tegen de bank, voeten plat.", "Kin naar je borst.", "Bovenin 1 seconde billen aanspannen."],
  },
  "lat-pulldown": {
    slug: "lat-pulldown",
    name: "Lat pulldown, smal",
    sets: "3 × 10–12",
    start: "35–40 kg",
    video: "close grip lat pulldown form",
    muscles: "Rug · biceps",
    cues: ["Smalle of neutrale greep.", "Trek naar de bovenkant van je borst.", "Nooit achter je nek."],
    shoulder: "Smalle greep ontziet je schouder.",
  },
  "chest-press": {
    slug: "chest-press",
    name: "Chest press machine",
    sets: "3 × 10–12",
    start: "25–30 kg",
    video: "chest press machine form",
    muscles: "Borst · triceps",
    cues: ["Handgrepen op borsthoogte.", "Schouderbladen tegen de rugleuning.", "Gecontroleerd duwen en terug."],
    shoulder: "De machine geeft stabiliteit: fijn voor je schouder.",
  },
  "dead-bug": {
    slug: "dead-bug",
    name: "Dead bug",
    sets: "3 × 8 per kant",
    start: "Eigen lichaamsgewicht",
    video: "dead bug exercise form",
    muscles: "Core",
    cues: ["Op je rug, armen en knieën omhoog.", "Onderrug blijft tegen de grond.", "Langzaam tegenovergestelde arm en been strekken."],
  },
  "farmers-walk": {
    slug: "farmers-walk",
    name: "Farmer's walk",
    sets: "3 × 30–40 m",
    start: "2 × 16–20 kg dumbbells",
    video: "farmers walk form",
    muscles: "Grip · core · schouders",
    cues: ["Zware dumbbells naast je lichaam.", "Rechtop, schouders laag.", "Rustige, korte passen."],
  },
  "lateral-raise": {
    slug: "lateral-raise",
    name: "Lateral raise aan de kabel",
    sets: "3 × 12–15",
    start: "2,5–5 kg",
    video: "cable lateral raise form",
    muscles: "Zijkant schouder · breedte",
    cues: [
      "Kabel laag, handvat in de hand aan de kant van de machine weg.",
      "Arm licht gebogen, tot schouderhoogte, niet hoger.",
      "Licht gewicht, langzaam omlaag in 2 tellen.",
    ],
    shoulder: "Alleen zonder pijn. Begin met 2 sets en het lichtste gewicht; knijpt het, dan stoppen en volgende keer lager heffen.",
  },
};

/** Aantal sets uit "3 × 10–12". */
export function setCount(sets: string): number {
  const n = parseInt(sets, 10);
  return Number.isFinite(n) && n > 0 ? n : 3;
}

/** YouTube-zoeklink naar Shorts van de oefening. */
export function videoUrl(ex: Exercise): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(`${ex.video} #shorts`)}`;
}

/** Vanaf deze planweek komen de extra oefeningen voor breedte erbij. */
export const WIDTH_FROM_WEEK = 5;

export const SESSIONS: Record<"A" | "B", string[]> = {
  A: ["leg-press", "roemeense-deadlift", "dumbbell-bench-press", "seated-cable-row", "face-pull", "plank"],
  B: ["goblet-squat", "hip-thrust", "lat-pulldown", "chest-press", "dead-bug", "farmers-walk"],
};

/** De oefeningen van een sessie in een bepaalde planweek, met sets. Vanaf week 5: lateral raises en een extra set lat pulldown. */
export function sessionExercises(session: "A" | "B", week: number): (Exercise & { added?: boolean })[] {
  const list: (Exercise & { added?: boolean })[] = SESSIONS[session].map((slug) => ({ ...EXERCISES[slug] }));
  if (week < WIDTH_FROM_WEEK) return list;
  const lat = list.find((e) => e.slug === "lat-pulldown");
  if (lat) lat.sets = "4 × 10–12";
  const at = list.findIndex((e) => e.muscles === "Core");
  list.splice(at < 0 ? list.length : at, 0, { ...EXERCISES["lateral-raise"], added: true });
  return list;
}

export const WARMUP = [
  "5 minuten fiets of roeier, rustig",
  "2 × 15 band pull-aparts of external rotation, licht",
  "10 wall slides",
  "Eerste oefening: 1–2 opwarmsets op half gewicht",
];

export const SHOULDER_RULES = [
  "Fase 1: geen overhead press, dips of upright rows.",
  "Pijn tot 3/10 die binnen 24 uur weg is: oké.",
  "Scherpe pijn of erger de volgende dag: oefening vervangen of lichter.",
  "Langer dan 2 weken klachten: laat het checken door een fysio.",
];

/** De sessie (A of B) uit een label als "Kracht A". */
export function sessionFromLabel(label: string): "A" | "B" | null {
  const m = label.match(/Kracht ([AB])/);
  return m ? (m[1] as "A" | "B") : null;
}
