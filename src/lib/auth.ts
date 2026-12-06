// Eenvoudige toegangscontrole: één wachtwoord (APP_PASSWORD), opgeslagen als hash in een cookie.
export const SESSION_COOKIE = "tf_session";

export async function sessionToken(password: string): Promise<string> {
  const data = new TextEncoder().encode(`thijs-fit:${password}`);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
}
