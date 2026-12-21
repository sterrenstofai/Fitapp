import { parseLogInput, readDayLog, writeLog } from "@/lib/log";

// Logboek voor sets, kilo's en calorieën. Achter het wachtwoord (zie src/proxy.ts).

export async function GET(request: Request) {
  const day = new URL(request.url).searchParams.get("day") ?? "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return Response.json({ ok: false, error: "Ongeldige dag" }, { status: 400 });
  const log = await readDayLog(day);
  if (!log) return Response.json({ ok: false, error: "Database is niet gekoppeld" }, { status: 503 });
  return Response.json({ ok: true, log }, { headers: { "cache-control": "no-store" } });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Geen geldige JSON" }, { status: 400 });
  }
  const input = parseLogInput(body);
  if (!input) return Response.json({ ok: false, error: "Ongeldige invoer" }, { status: 400 });
  const saved = await writeLog(input);
  if (!saved) return Response.json({ ok: false, error: "Database is niet gekoppeld" }, { status: 503 });
  return Response.json({ ok: true });
}
