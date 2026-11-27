import { NextResponse } from "next/server";
import { readToken, resend } from "@/lib/newsletter";

export const dynamic = "force-dynamic";

/** Bestätigungslink: legt den Kontakt bei Resend an (oder meldet ihn wieder an) und leitet zur Dankesseite. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const d = readToken(url.searchParams.get("t") ?? "");
  const page = (lang: string, s: string) => NextResponse.redirect(new URL(`${lang === "en" ? "/en" : ""}/newsletter?status=${s}`, url.origin));
  if (!d) return page("de", "abgelaufen");
  const segment = process.env.RESEND_SEGMENT_ID;
  const body: Record<string, unknown> = { email: d.email, unsubscribed: false };
  if (segment) body.segments = [{ id: segment }];
  let r = await resend("/contacts", "POST", body);
  if (!r.ok) {
    // Gibt es den Kontakt schon (z. B. früher abgemeldet), wieder anmelden.
    r = await resend(`/contacts/${encodeURIComponent(d.email)}`, "PATCH", { unsubscribed: false });
  }
  if (!r.ok) { console.error("newsletter: Kontakt fehlgeschlagen", r.status, await r.text()); return page(d.lang, "fehler"); }
  return page(d.lang, "ok");
}
