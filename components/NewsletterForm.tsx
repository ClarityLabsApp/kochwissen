"use client";
import { useState } from "react";
import { t, type Lang } from "@/lib/i18n";

/** Anmeldefeld für den Newsletter. Kein Skript von Dritten: Die Adresse geht an /api/newsletter. */
export default function NewsletterForm({ lang, compact = false }: { lang: Lang; compact?: boolean }) {
  const N = t(lang).news;
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "sent" | "error">("idle");
  const [err, setErr] = useState("");
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const hp = (e.currentTarget.elements.namedItem("website") as HTMLInputElement | null)?.value ?? "";
    setState("busy"); setErr("");
    try {
      const r = await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, lang, website: hp }) });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.ok) setState("sent");
      else { setState("error"); setErr(j.error === "email" ? N.badEmail : N.failed); }
    } catch { setState("error"); setErr(N.failed); }
  };
  return (
    <section className={`nl${compact ? " nl-compact" : ""}`} aria-label={N.title}>
      <div className="nl-txt">
        <span className="mono">{N.kicker}</span>
        <h2>{N.title}</h2>
        {!compact && <p>{N.lede}</p>}
      </div>
      {state === "sent" ? (
        <p className="nl-ok" role="status">{N.sent}</p>
      ) : (
        <form onSubmit={submit} className="nl-form" noValidate>
          <label htmlFor={`nl-${compact ? "c" : "f"}`} className="sr-only">{N.label}</label>
          <input id={`nl-${compact ? "c" : "f"}`} type="email" required autoComplete="email" placeholder={N.placeholder} value={email} onChange={(e) => setEmail(e.target.value)} />
          <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="nl-hp" />
          <button type="submit" disabled={state === "busy"}>{state === "busy" ? N.busy : N.button}</button>
          {state === "error" && <p className="nl-err" role="alert">{err}</p>}
          <small>{N.fine}</small>
        </form>
      )}
    </section>
  );
}
