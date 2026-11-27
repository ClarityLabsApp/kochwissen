"use client";
import { useEffect, useState } from "react";
import { t, type Lang } from "@/lib/i18n";

/** Zeigt nach dem Klick auf den Bestätigungslink das Ergebnis (?status=ok|abgelaufen|fehler). */
export default function NewsletterStatus({ lang }: { lang: Lang }) {
  const N = t(lang).news;
  const [s, setS] = useState<string | null>(null);
  useEffect(() => { setS(new URL(window.location.href).searchParams.get("status")); }, []);
  if (!s) return null;
  const msg = s === "ok" ? N.confirmed : s === "abgelaufen" ? N.expired : N.failed;
  return <p className={`nl-status ${s === "ok" ? "ok" : "bad"}`} role="status">{msg}</p>;
}
