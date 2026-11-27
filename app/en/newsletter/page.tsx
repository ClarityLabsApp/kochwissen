import NewsletterView, { newsletterMetadata } from "@/components/views/NewsletterView";

export const metadata = newsletterMetadata("en");
export default function Page() { return <NewsletterView lang="en" />; }
