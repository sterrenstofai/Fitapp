import { timingSafeEqual } from "node:crypto";
import { parsePayload } from "@/lib/hae";
import { getSupabase } from "@/lib/supabase";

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

  const supabase = getSupabase();
  if (!supabase) {
    return Response.json({ ok: false, error: "Supabase is niet ingesteld" }, { status: 500 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Geen geldige JSON" }, { status: 400 });
  }

  const parsed = parsePayload(body);

  for (let i = 0; i < parsed.metrics.length; i += CHUNK) {
    const { error } = await supabase
      .from("metric_samples")
      .upsert(parsed.metrics.slice(i, i + CHUNK), { onConflict: "name,recorded_at,source" });
    if (error) return Response.json({ ok: false, error: error.message }, { status: 500 });
  }

  if (parsed.workouts.length > 0) {
    const { error } = await supabase.from("workouts").upsert(parsed.workouts, { onConflict: "id" });
    if (error) return Response.json({ ok: false, error: error.message }, { status: 500 });
  }

  await supabase.from("sync_log").insert({
    metric_names: parsed.metricNames,
    samples: parsed.metrics.length,
    workouts: parsed.workouts.length,
    skipped: parsed.skipped,
  });

  return Response.json({
    ok: true,
    samples: parsed.metrics.length,
    workouts: parsed.workouts.length,
    metrics: parsed.metricNames,
    skipped: parsed.skipped,
  });
}
