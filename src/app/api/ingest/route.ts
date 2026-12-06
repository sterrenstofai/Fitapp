import { timingSafeEqual } from "node:crypto";
import { parsePayload } from "@/lib/hae";
import { getDb } from "@/lib/db";

// Ontvangt data van Health Auto Export (REST API-automatisering).
// Beveiligd met een token: header "Authorization: Bearer <INGEST_TOKEN>" of "x-api-key: <INGEST_TOKEN>".

const CHUNK = 500;

function authorized(request: Request): boolean {
  const expected = process.env.INGEST_TOKEN;
  if (!expected) return false;
  const auth = request.headers.get("authorization") ?? "";
  const given = auth.toLowerCase().startsWith("bearer ")
    ? auth.slice(7).trim()
    : (request.headers.get("x-api-key") ?? "").trim();
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  if (!authorized(request)) {
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const db = getDb();
  if (!db) {
    return Response.json({ ok: false, error: "Database is niet gekoppeld" }, { status: 500 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Geen geldige JSON" }, { status: 400 });
  }

  const parsed = parsePayload(body);

  try {
    for (let i = 0; i < parsed.metrics.length; i += CHUNK) {
      const batch = JSON.stringify(parsed.metrics.slice(i, i + CHUNK));
      await db.sql`
        insert into metric_samples (name, units, recorded_at, qty, source, data)
        select name, units, recorded_at, qty, source, data
        from jsonb_to_recordset(${batch}::jsonb)
          as x(name text, units text, recorded_at timestamptz, qty double precision, source text, data jsonb)
        on conflict (name, recorded_at, source) do update
          set qty = excluded.qty, units = excluded.units, data = excluded.data, received_at = now()`;
    }

    if (parsed.workouts.length > 0) {
      const batch = JSON.stringify(parsed.workouts);
      await db.sql`
        insert into workouts (id, name, start_at, end_at, duration_s, active_energy_kcal, distance_km, avg_heart_rate, data)
        select id, name, start_at, end_at, duration_s, active_energy_kcal, distance_km, avg_heart_rate, data
        from jsonb_to_recordset(${batch}::jsonb)
          as x(id text, name text, start_at timestamptz, end_at timestamptz, duration_s double precision,
               active_energy_kcal double precision, distance_km double precision, avg_heart_rate double precision, data jsonb)
        on conflict (id) do update
          set name = excluded.name, end_at = excluded.end_at, duration_s = excluded.duration_s,
              active_energy_kcal = excluded.active_energy_kcal, distance_km = excluded.distance_km,
              avg_heart_rate = excluded.avg_heart_rate, data = excluded.data, received_at = now()`;
    }

    await db.sql`
      insert into sync_log (metric_names, samples, workouts, skipped)
      values (${parsed.metricNames}, ${parsed.metrics.length}, ${parsed.workouts.length}, ${parsed.skipped})`;
  } catch (error) {
    const message = error instanceof Error ? error.message : "onbekende fout";
    return Response.json({ ok: false, error: message }, { status: 500 });
  }

  return Response.json({
    ok: true,
    samples: parsed.metrics.length,
    workouts: parsed.workouts.length,
    metrics: parsed.metricNames,
    skipped: parsed.skipped,
  });
}
