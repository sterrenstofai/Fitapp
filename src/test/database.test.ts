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
