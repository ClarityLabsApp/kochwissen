import NewsletterView, { newsletterMetadata } from "@/components/views/NewsletterView";

export const metadata = newsletterMetadata("de");
export default function Page() { return <NewsletterView lang="de" />; }
