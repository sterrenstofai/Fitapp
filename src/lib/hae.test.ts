import { describe, expect, it } from "vitest";
import { parseHaeDate, parsePayload } from "./hae";

describe("parseHaeDate", () => {
  it("leest het Health Auto Export-formaat met tijdzone", () => {
    expect(parseHaeDate("2024-02-06 14:30:00 -0800")).toBe("2024-02-06T22:30:00.000Z");
    expect(parseHaeDate("2026-12-06 07:12:00 +0100")).toBe("2026-12-06T06:12:00.000Z");
  });

  it("accepteert ISO en weigert onzin", () => {
    expect(parseHaeDate("2026-12-06T07:12:00Z")).toBe("2026-12-06T07:12:00.000Z");
    expect(parseHaeDate("gisteren")).toBeNull();
    expect(parseHaeDate(12)).toBeNull();
  });
});

describe("parsePayload", () => {
  const payload = {
    data: {
      metrics: [
        {
          name: "weight_body_mass",
          units: "kg",
          data: [{ date: "2026-12-06 07:12:00 +0100", qty: 91.4, source: "Withings" }],
        },
        {
          name: "heart_rate",
          units: "count/min",
          data: [{ date: "2026-12-06 00:00:00 +0100", Min: 52, Avg: 68, Max: 141, source: "Apple Watch" }],
        },
        {
          name: "sleep_analysis",
          units: "hr",
          data: [{ date: "2026-12-06 00:00:00 +0100", totalSleep: 7.2, deep: 1.1, sleepStart: "2026-12-05 23:10:00 +0100" }],
        },
        {
          name: "protein",
          units: "g",
          data: [
            { date: "2026-12-06 07:30:00 +0100", qty: 33, source: "MyFitnessPal" },
            { date: "2026-12-06 07:30:00 +0100", qty: 33, source: "MyFitnessPal" },
            { date: "kapot", qty: 10 },
          ],
        },
      ],
      workouts: [
        {
          id: "ABC-123",
          name: "Traditional Strength Training",
          start: "2026-12-07 07:00:00 +0100",
          end: "2026-12-07 07:55:00 +0100",
          duration: 3300,
          activeEnergyBurned: { qty: 1381, units: "kJ" },
          heartRate: { avg: { qty: 118, units: "count/min" } },
        },
        {
          name: "Outdoor Run",
          start: "2026-12-12 07:30:00 +0100",
          distance: { qty: 5.1, units: "km" },
          activeEnergyBurned: { qty: 420, units: "kcal" },
        },
      ],
    },
  };

  const parsed = parsePayload(payload);

  it("zet metingen om naar rijen", () => {
    expect(parsed.metricNames).toEqual(["heart_rate", "protein", "sleep_analysis", "weight_body_mass"]);
    const weight = parsed.metrics.find((m) => m.name === "weight_body_mass");
    expect(weight).toMatchObject({ qty: 91.4, units: "kg", source: "Withings", recorded_at: "2026-12-06T06:12:00.000Z" });
  });

  it("neemt bij hartslag het gemiddelde en bij slaap de totale slaap", () => {
    expect(parsed.metrics.find((m) => m.name === "heart_rate")?.qty).toBe(68);
    expect(parsed.metrics.find((m) => m.name === "sleep_analysis")?.qty).toBe(7.2);
  });

  it("haalt dubbele metingen weg en slaat kapotte datums over", () => {
    expect(parsed.metrics.filter((m) => m.name === "protein")).toHaveLength(1);
    expect(parsed.skipped).toBe(1);
  });

  it("zet workouts om, met kJ naar kcal en een id als die ontbreekt", () => {
    const [strength, run] = parsed.workouts;
    expect(strength.id).toBe("ABC-123");
    expect(strength.active_energy_kcal).toBeCloseTo(330, 0);
    expect(strength.avg_heart_rate).toBe(118);
    expect(run.id).toBe("Outdoor Run-2026-12-12T06:30:00.000Z");
    expect(run.distance_km).toBe(5.1);
  });

  it("overleeft een lege of rare body", () => {
    expect(parsePayload(null)).toEqual({ metrics: [], workouts: [], metricNames: [], skipped: 0 });
    expect(parsePayload({ data: { metrics: "nee" } }).metrics).toEqual([]);
  });
});
