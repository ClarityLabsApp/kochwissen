import { NextResponse } from "next/server";
import { SITE_URL, CONTACT_EMAIL } from "@/lib/site";
import { FROM, confirmMail, makeToken, resend, validEmail } from "@/lib/newsletter";

export const dynamic = "force-dynamic";

/** Anmeldung: prüft die Adresse und schickt die Bestätigungsmail. Gespeichert wird noch nichts. */
export async function POST(req: Request) {
  let body: { email?: string; lang?: string; website?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false, error: "bad" }, { status: 400 }); }
  if (body.website) return NextResponse.json({ ok: true }); // Falle für Bots: still ignorieren
  const email = String(body.email ?? "").trim().toLowerCase();
  const lang = body.lang === "en" ? "en" : "de";
  if (!validEmail(email)) return NextResponse.json({ ok: false, error: "email" }, { status: 400 });
  if (!process.env.RESEND_API_KEY) return NextResponse.json({ ok: false, error: "config" }, { status: 500 });
  const base = SITE_URL.replace(/\/$/, "");
  const link = `${base}/api/newsletter/bestaetigen?t=${encodeURIComponent(makeToken(email, lang))}`;
  const m = confirmMail(lang, link);
  const r = await resend("/emails", "POST", { from: FROM, to: [email], reply_to: CONTACT_EMAIL, subject: m.subject, text: m.text, html: m.html });
  if (!r.ok) { console.error("newsletter: Versand fehlgeschlagen", r.status, await r.text()); return NextResponse.json({ ok: false, error: "send" }, { status: 502 }); }
  return NextResponse.json({ ok: true });
}
