import type { Metadata } from "next";
import { t, type Lang } from "@/lib/i18n";
import { Crumbs } from "@/components/views/HubView";
import NewsletterForm from "@/components/NewsletterForm";
import NewsletterStatus from "@/components/NewsletterStatus";

export function newsletterMetadata(lang: Lang): Metadata {
  const alt = { canonical: lang === "en" ? "/en/newsletter" : "/newsletter", languages: { de: "/newsletter", en: "/en/newsletter", "x-default": "/newsletter" } };
  return lang === "en"
    ? { title: "Newsletter", description: "New entries and a kitchen experiment once a month.", alternates: alt }
    : { title: "Newsletter", description: "Einmal im Monat neue Einträge und ein Experiment für die Küche.", alternates: alt };
}

export default function NewsletterView({ lang }: { lang: Lang }) {
  const N = t(lang).news;
  return (
    <main className="wrap" id="inhalt" lang={lang}>
      <Crumbs lang={lang} trail={[[N.title]]} />
      <NewsletterStatus lang={lang} />
      <NewsletterForm lang={lang} />
      <p className="nl-more">{N.more}</p>
    </main>
  );
}
