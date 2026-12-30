import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { NetlifyDB } from "@netlify/database-dev";

// Integratietest tegen een lokale Netlify Database: migraties, ingest en dashboard samen.
let db: NetlifyDB;

beforeAll(async () => {
  db = new NetlifyDB();
  process.env.NETLIFY_DB_URL = await db.start();
  await db.applyMigrations("./netlify/database/migrations");
  process.env.INGEST_TOKEN = "test-token";
});

afterAll(async () => {
  const { getDb } = await import("@/lib/db");
  await getDb()?.pool.end();
  await db?.stop();
});

const now = new Date();
const stamp = (d: Date) => {
  // Health Auto Export-formaat in UTC: "yyyy-MM-dd HH:mm:ss +0000"
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:00 +0000`;
};

const payload = {
  data: {
    metrics: [
      { name: "protein", units: "g", data: [{ date: stamp(now), qty: 42, source: "MyFitnessPal" }] },
      { name: "weight_body_mass", units: "kg", data: [{ date: stamp(now), qty: 91.4, source: "Withings" }] },
    ],
    workouts: [
      { id: "w1", name: "Traditional Strength Training", start: stamp(now), duration: 3300, activeEnergyBurned: { qty: 300, units: "kcal" } },
    ],
  },
};

describe("ingest + dashboard", () => {
  it("weigert zonder token", async () => {
    const { POST } = await import("@/app/api/ingest/route");
    const res = await POST(new Request("http://x/api/ingest", { method: "POST", body: JSON.stringify(payload) }));
    expect(res.status).toBe(401);
  });

  it("slaat data op en is idempotent", async () => {
    const { POST } = await import("@/app/api/ingest/route");
    const send = () =>
      POST(
        new Request("http://x/api/ingest", {
          method: "POST",
          headers: { authorization: "Bearer test-token" },
          body: JSON.stringify(payload),
        }),
      );
    const first = await send();
    expect(first.status).toBe(200);
    expect(await first.json()).toMatchObject({ ok: true, samples: 2, workouts: 1 });
    expect((await send()).status).toBe(200);
  });

  it("geeft de samenvatting uit de database", async () => {
    const { getDashboard } = await import("@/lib/data");
    const result = await getDashboard(now);
    expect(result.status).toBe("ok");
    if (result.status !== "ok") return;
    expect(result.summary.proteinToday).toBe(42);
    expect(result.summary.weightAvg7).toBe(91.4);
    expect(result.summary.strengthThisWeek).toBe(1);
    expect(result.lastSync).not.toBeNull();
  });
});

describe("logboek", () => {
  const post = async (body: object) => {
    const { POST } = await import("@/app/api/log/route");
    return POST(new Request("http://x/api/log", { method: "POST", body: JSON.stringify(body) }));
  };
  const get = async (day: string) => {
    const { GET } = await import("@/app/api/log/route");
    return (await GET(new Request(`http://x/api/log?day=${day}`))).json();
  };

  it("weigert ongeldige invoer", async () => {
    expect((await post({ kind: "set", day: "2027-01-12", exercise: "bestaat-niet", set: 1, done: true })).status).toBe(400);
    expect((await post({ kind: "weight", day: "12-01-2027", exercise: "leg-press", kg: 50 })).status).toBe(400);
    expect((await post({ kind: "food", day: "2027-01-12", kcal: -5, protein: 100 })).status).toBe(400);
  });

  it("bewaart sets, kilo's en eten en geeft de vorige keer terug", async () => {
    expect((await post({ kind: "weight", day: "2027-01-12", exercise: "leg-press", kg: 50 })).status).toBe(200);
    await post({ kind: "set", day: "2027-01-15", exercise: "leg-press", set: 1, done: true });
    await post({ kind: "set", day: "2027-01-15", exercise: "leg-press", set: 2, done: true });
    await post({ kind: "set", day: "2027-01-15", exercise: "leg-press", set: 2, done: false });
    await post({ kind: "weight", day: "2027-01-15", exercise: "leg-press", kg: 52.5 });
    await post({ kind: "food", day: "2027-01-15", kcal: 2240, protein: 158 });

    const d = await get("2027-01-15");
    expect(d.ok).toBe(true);
    expect(d.log.sets).toEqual({ "leg-press": [1] });
    expect(d.log.weights).toEqual({ "leg-press": 52.5 });
    expect(d.log.last).toEqual({ "leg-press": { kg: 50, day: "2027-01-12" } });
    expect(d.log.food).toEqual({ kcal: 2240, protein: 158 });

    await post({ kind: "weight", day: "2027-01-15", exercise: "leg-press", kg: null });
    expect((await get("2027-01-15")).log.weights).toEqual({});
  });
});

describe("dagkaart en ritme", () => {
  const post = async (body: unknown) => {
    const { POST } = await import("@/app/api/day/route");
    return POST(new Request("http://x/api/day", { method: "POST", body: JSON.stringify(body) }));
  };
  const get = async (day: string) => {
    const { GET } = await import("@/app/api/day/route");
    return (await GET(new Request(`http://x/api/day?day=${day}`))).json();
  };

  it("weigert ongeldige invoer", async () => {
    expect((await post({ day: "2027-01-12", patch: { energy: 6 } })).status).toBe(400);
    expect((await post({ day: "2027-01-12", patch: { onbekend: 1 } })).status).toBe(400);
    expect((await post({ day: "2027-13-40", patch: { energy: 3 } })).status).toBe(400);
    expect((await post(null)).status).toBe(400);
  });

  it("voegt losse velden samen en telt volledige avondchecks per week", async () => {
    await Promise.all([
      post({ day: "2027-01-12", patch: { energy: 4 } }),
      post({ day: "2027-01-12", patch: { mood: 3 } }),
      post({ day: "2027-01-12", patch: { focus: " Offerte " } }),
    ]);
    await post({ day: "2027-01-13", patch: { energy: 2 } }); // stemming ontbreekt: telt niet
    await post({ day: "2027-01-19", patch: { energy: 2, mood: 2 } }); // andere week
    const d = await get("2027-01-12");
    expect(d.check).toEqual({ energy: 4, mood: 3, focus: "Offerte" });
    expect(d.week).toEqual(["2027-01-12"]);
    await post({ day: "2027-01-12", patch: { mood: null } });
    expect((await get("2027-01-12")).week).toEqual([]);
  });

  it("bewaart aangepaste tijden en weigert een verkeerde volgorde", async () => {
    const { POST } = await import("@/app/api/rhythm/route");
    const { readRhythm } = await import("@/lib/day");
    const { DEFAULT_RHYTHM } = await import("@/lib/rhythm");
    expect(await readRhythm()).toEqual(DEFAULT_RHYTHM);
    const send = (times: object) =>
      POST(new Request("http://x/api/rhythm", { method: "POST", body: JSON.stringify({ times: { ...DEFAULT_RHYTHM.times, ...times }, workdays: [1, 2, 4] }) }));
    expect((await send({ wake: "05:30" })).status).toBe(200);
    expect((await send({ lunch: "09:00" })).status).toBe(400);
    const r = await readRhythm();
    expect(r.times.wake).toBe("05:30");
    expect(r.workdays).toEqual([1, 2, 4]);
  });
});
