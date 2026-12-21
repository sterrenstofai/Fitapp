import { describe, expect, it } from "vitest";
import { dayKey, summarize, type Sample, type Workout } from "./summary";

const now = new Date("2026-12-16T09:00:00Z"); // een woensdag, vóór de start van het plan

const s = (name: string, recorded_at: string, qty: number, units: string | null = null): Sample => ({
  name,
  recorded_at,
  qty,
  units,
});

describe("dayKey", () => {
  it("rekent in Nederlandse tijd", () => {
    expect(dayKey("2026-12-15T23:30:00Z")).toBe("2026-12-16");
  });
});

describe("summarize", () => {
  it("geeft lege waarden zonder data", () => {
    const r = summarize([], [], now);
    expect(r.hasData).toBe(false);
    expect(r.proteinToday).toBeNull();
    expect(r.recovery).toBeNull();
    expect(r.weekNumber).toBe(1);
  });

  it("telt voeding van vandaag op en zet kJ om", () => {
    const r = summarize(
      [
        s("protein", "2026-12-16T06:30:00Z", 33, "g"),
        s("protein", "2026-12-16T11:30:00Z", 43, "g"),
        s("protein", "2026-12-15T11:30:00Z", 99, "g"),
        s("dietary_energy", "2026-12-16T06:30:00Z", 4184, "kJ"),
      ],
      [],
      now,
    );
    expect(r.proteinToday).toBe(76);
    expect(r.kcalToday).toBe(1000);
  });

  it("vergelijkt het gewichtsgemiddelde met de week ervoor", () => {
    const samples: Sample[] = [];
    for (let i = 0; i < 14; i++) {
      const d = new Date(now.getTime() - i * 86_400_000).toISOString();
      samples.push(s("weight_body_mass", d, i < 7 ? 91 : 92, "kg"));
    }
    const r = summarize(samples, [], now);
    expect(r.weightAvg7).toBe(91);
    expect(r.weightDelta).toBe(-1);
  });

  it("berekent herstel uit HRV t.o.v. de basislijn en slaap", () => {
    const samples: Sample[] = [s("heart_rate_variability", "2026-12-16T05:00:00Z", 55)];
    for (let i = 1; i <= 10; i++) {
      samples.push(s("heart_rate_variability", new Date(now.getTime() - i * 86_400_000).toISOString(), 50));
    }
    samples.push(s("sleep_analysis", "2026-12-16T05:00:00Z", 8));
    const r = summarize(samples, [], now);
    expect(r.hrv).toBe(55);
    expect(r.hrvBaseline).toBe(50);
    expect(r.recovery).toBe(90); // 70 + 15 + 5
  });

  it("telt trainingen van deze week vanaf maandag", () => {
    const workouts: Workout[] = [
      { name: "Traditional Strength Training", start_at: "2026-12-14T06:00:00Z", duration_s: 3300 },
      { name: "Outdoor Run", start_at: "2026-12-12T06:30:00Z", duration_s: 1900 },
      { name: "Traditional Strength Training", start_at: "2026-12-16T06:00:00Z", duration_s: 3200 },
    ];
    const r = summarize([], workouts, now);
    expect(r.strengthThisWeek).toBe(2);
    expect(r.runsThisWeek).toBe(0);
  });
});

import { nextSession, planWeek } from "./plan";

describe("schema", () => {
  it("telt weken vanaf de startdatum", () => {
    expect(planWeek("2026-12-21")).toBe(1);
    expect(planWeek("2027-01-11")).toBe(1);
    expect(planWeek("2027-01-17")).toBe(1);
    expect(planWeek("2027-01-18")).toBe(2);
  });

  it("weet welke training de volgende is", () => {
    expect(nextSession("2026-12-21")).toEqual({ label: "Kracht A", day: "dinsdag 12 januari" });
    expect(nextSession("2027-01-11")).toEqual({ label: "Kracht A", day: "morgen" });
    expect(nextSession("2027-01-12")).toEqual({ label: "Kracht A", day: "vandaag" });
    expect(nextSession("2027-01-13")).toEqual({ label: "Korte run", day: "vandaag" });
    expect(nextSession("2027-01-14")).toEqual({ label: "Kracht B", day: "vandaag" });
    expect(nextSession("2027-01-15")).toEqual({ label: "Kracht A", day: "vandaag" });
    expect(nextSession("2027-01-16")).toEqual({ label: "Lange run", day: "morgen" });
    expect(nextSession("2027-01-18")).toEqual({ label: "Kracht B", day: "morgen" });
  });
});

import { sessionForDay, weekOf } from "./plan";

describe("weekoverzicht", () => {
  it("geeft de dagen van maandag t/m zondag", () => {
    expect(weekOf("2027-01-14")).toEqual(["2027-01-11", "2027-01-12", "2027-01-13", "2027-01-14", "2027-01-15", "2027-01-16", "2027-01-17"]);
  });
  it("zet de juiste sessie op elke dag", () => {
    expect(weekOf("2027-01-14").map((d) => sessionForDay(d).kind)).toEqual(["rest", "A", "run", "B", "A", "rest", "run"]);
    expect(weekOf("2027-01-21").map((d) => sessionForDay(d).kind)).toEqual(["rest", "B", "run", "A", "B", "rest", "run"]);
  });
});

import { sessionExercises } from "./workouts";

describe("breedte vanaf week 5", () => {
  it("voegt lateral raises en een extra set lat pulldown toe", () => {
    expect(sessionExercises("B", 4).map((e) => e.slug)).not.toContain("lateral-raise");
    const b5 = sessionExercises("B", 5);
    expect(b5.find((e) => e.slug === "lat-pulldown")?.sets).toBe("4 × 10–12");
    expect(b5.map((e) => e.slug)).toEqual(["goblet-squat", "hip-thrust", "lat-pulldown", "chest-press", "lateral-raise", "dead-bug", "farmers-walk"]);
    expect(sessionExercises("A", 5).map((e) => e.slug)).toEqual(["leg-press", "roemeense-deadlift", "dumbbell-bench-press", "seated-cable-row", "face-pull", "lateral-raise", "plank"]);
    expect(sessionExercises("B", 4).find((e) => e.slug === "lat-pulldown")?.sets).toBe("3 × 10–12");
  });
});

import { runKm } from "./plan";

describe("hardloopopbouw", () => {
  it("geeft km voor woensdag en zondag", () => {
    expect(runKm("2027-01-13")).toBe(3);
    expect(runKm("2027-01-17")).toBe(4);
    expect(runKm("2027-01-12")).toBeNull();
    expect(runKm("2027-04-04")).toBe(6); // week 12, lichte week
    expect(runKm("2027-04-11")).toBe(9); // na week 12
  });
});
