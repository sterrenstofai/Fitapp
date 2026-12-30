import { parseDayInput, readDay, validDay, writeDay } from "@/lib/day";

// Dagkaart, ochtendcheck en avondcheck. Achter het wachtwoord (zie src/proxy.ts).

const noDb = () => Response.json({ ok: false, error: "Database is niet gekoppeld" }, { status: 503 });

export async function GET(request: Request) {
  const day = new URL(request.url).searchParams.get("day");
  if (!validDay(day)) return Response.json({ ok: false, error: "Ongeldige dag" }, { status: 400 });
  const result = await readDay(day);
  if (!result) return noDb();
  return Response.json({ ok: true, ...result }, { headers: { "cache-control": "no-store" } });
}

export async function POST(request: Request) {
  const input = parseDayInput(await request.json().catch(() => null));
  if (!input) return Response.json({ ok: false, error: "Ongeldige invoer" }, { status: 400 });
  return (await writeDay(input.day, input.patch)) ? Response.json({ ok: true }) : noDb();
}
