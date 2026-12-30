import { writeRhythm } from "@/lib/day";
import { parseRhythm } from "@/lib/rhythm";

// Tijden en werkdagen aanpassen. Achter het wachtwoord (zie src/proxy.ts).

export async function POST(request: Request) {
  const parsed = parseRhythm(await request.json().catch(() => null));
  if ("error" in parsed) return Response.json({ ok: false, error: parsed.error }, { status: 400 });
  if (!(await writeRhythm(parsed.rhythm))) {
    return Response.json({ ok: false, error: "De database is niet bereikbaar. Je tijden zijn niet bewaard." }, { status: 503 });
  }
  return Response.json({ ok: true });
}
