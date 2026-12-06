import { timingSafeEqual } from "node:crypto";
import { SESSION_COOKIE, sessionToken } from "@/lib/auth";

export async function POST(request: Request) {
  const password = process.env.APP_PASSWORD;
  const form = await request.formData();
  const given = Buffer.from(String(form.get("password") ?? ""));
  const expected = Buffer.from(password ?? "");
  const ok = !!password && given.length === expected.length && timingSafeEqual(given, expected);

  if (!ok || !password) {
    return Response.redirect(new URL("/login?fout=1", request.url), 303);
  }

  const headers = new Headers({ Location: new URL("/", request.url).toString() });
  headers.append(
    "Set-Cookie",
    `${SESSION_COOKIE}=${await sessionToken(password)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${60 * 60 * 24 * 180}`,
  );
  return new Response(null, { status: 303, headers });
}
