import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, sessionToken } from "@/lib/auth";

// Alles achter een wachtwoord, behalve de login zelf, de koppeling met Health Auto Export en statische bestanden.
export async function proxy(request: NextRequest) {
  const password = process.env.APP_PASSWORD;
  const cookie = request.cookies.get(SESSION_COOKIE)?.value;
  if (password && cookie && cookie === (await sessionToken(password))) {
    return NextResponse.next();
  }
  const url = new URL("/login", request.url);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    "/((?!login|api/ingest|api/login|_next/static|_next/image|manifest.webmanifest|icon|apple-icon|.*\\.(?:png|jpg|svg|ico|webp)$).*)",
  ],
};
