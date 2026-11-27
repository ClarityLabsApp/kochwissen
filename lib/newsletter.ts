// Newsletter mit Resend: Anmeldung → Bestätigungsmail mit signiertem Link → Kontakt bei Resend.
// Keine Datenbank: Der Link enthält Adresse, Sprache und Zeit, gesichert mit HMAC.
import { createHmac, timingSafeEqual } from "node:crypto";
import type { Lang } from "@/lib/i18n";

const SECRET = () => process.env.NEWSLETTER_SECRET || process.env.RESEND_API_KEY || "";
export const FROM = "Garum <newsletter@garum.guide>";
export const MAX_AGE_MS = 7 * 24 * 3600 * 1000;

const b64 = (s: string) => Buffer.from(s).toString("base64url");
const sign = (p: string) => createHmac("sha256", SECRET()).update(p).digest("base64url");

export function makeToken(email: string, lang: Lang) {
  const p = b64(JSON.stringify({ e: email, l: lang, t: Date.now() }));
  return `${p}.${sign(p)}`;
}

export function readToken(tok: string): { email: string; lang: Lang } | null {
  const [p, s] = tok.split(".");
  if (!p || !s || !SECRET()) return null;
  const a = Buffer.from(sign(p)), b = Buffer.from(s);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const d = JSON.parse(Buffer.from(p, "base64url").toString());
    if (typeof d.e !== "string" || Date.now() - d.t > MAX_AGE_MS) return null;
    return { email: d.e, lang: d.l === "en" ? "en" : "de" };
  } catch { return null; }
}

export const validEmail = (e: string) => e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);

/** Aufruf der Resend-API. Netzfehler werden zu einer Antwort mit Status 503, damit die Routen sauber reagieren. */
export async function resend(path: string, method: string, body?: unknown): Promise<Response> {
  try {
    return await fetch(`https://api.resend.com${path}`, {
      method,
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
  } catch (e) {
    return new Response(String(e), { status: 503 });
  }
}

export function confirmMail(lang: Lang, link: string) {
  const de = lang === "de";
  const subject = de ? "Bitte bestätige deine Anmeldung bei Garum" : "Please confirm your Garum subscription";
  const lines = de
    ? ["Hallo", "Du hast dich für den Newsletter von Garum angemeldet: einmal im Monat neue Einträge und ein Experiment für die Küche.", "Bitte bestätige deine Adresse mit diesem Link:", link, "Wenn du dich nicht angemeldet hast, ignoriere diese Mail einfach. Ohne Bestätigung schicken wir dir nichts.", "Philipp Sidler, garum.guide"]
    : ["Hello", "You signed up for the Garum newsletter: new entries and a kitchen experiment once a month.", "Please confirm your address with this link:", link, "If you didn't sign up, just ignore this email. Without confirmation we won't send you anything.", "Philipp Sidler, garum.guide"];
  const text = lines.join("\n\n");
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const html = `<div style="font-family:Georgia,serif;font-size:17px;line-height:1.5;color:#2b2118;max-width:520px">
<p>${esc(lines[0])}</p><p>${esc(lines[1])}</p><p>${esc(lines[2])}</p>
<p><a href="${link}" style="display:inline-block;background:#2b2118;color:#f5eee1;padding:10px 18px;text-decoration:none;font-family:monospace;letter-spacing:.06em">${de ? "ANMELDUNG BESTÄTIGEN" : "CONFIRM SUBSCRIPTION"}</a></p>
<p style="color:#7a5a3a;font-size:15px">${esc(lines[4])}</p><p style="color:#7a5a3a;font-size:15px">${esc(lines[5])}</p></div>`;
  return { subject, text, html };
}
