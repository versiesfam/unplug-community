import Link from "next/link";
import type { Metadata } from "next";
import { getDict } from "@/lib/i18n";
import { faq, faqUpdated } from "@/lib/faq";

export const metadata: Metadata = {
  title: "Softball in South Africa: frequently asked questions",
  description:
    "Answers about softball in South Africa: how to start playing, age groups, seasons, TSA and TSSA leagues, Softball South Africa, umpiring, scoring and 3D Coaching. By Unplug Sports.",
  alternates: { canonical: "/faq" },
  openGraph: { url: "/faq", title: "Softball in South Africa: FAQ" },
};

export default async function FaqPage() {
  const { locale } = await getDict();
  const groups = faq[locale];
  // Google reads the English questions; both languages are on the page for visitors.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: "en-ZA",
    dateModified: faqUpdated,
    mainEntity: faq.en.flatMap((g) => g.items).map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
  return (
    <article className="max-w-3xl space-y-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header>
        <h1 className="text-4xl">{locale === "af" ? "Sagtebal in Suid-Afrika: algemene vrae" : "Softball in South Africa: frequently asked questions"}</h1>
        <p className="text-muted mt-2">
          {locale === "af"
            ? "Deur Unplug Sports, die Sagtebal-korf van Suid-Afrika. Opgedateer "
            : "By Unplug Sports, the Softball Hive of South Africa. Updated "}
          {new Date(faqUpdated).toLocaleDateString(locale === "af" ? "af-ZA" : "en-ZA", { day: "numeric", month: "long", year: "numeric" })}.
        </p>
      </header>
      {groups.map((g) => (
        <section key={g.title} className="space-y-3">
          <h2 className="text-2xl">{g.title}</h2>
          {g.items.map((f) => (
            <details key={f.q} className="card" open>
              <summary className="font-semibold cursor-pointer">
                <h3 className="inline text-lg">{f.q}</h3>
              </summary>
              <p className="mt-2">{f.a}</p>
            </details>
          ))}
        </section>
      ))}
      <p>
        {locale === "af" ? "Soek 'n klub, skool of liga in die " : "Find a club, school or league in the "}
        <Link href="/directory">{locale === "af" ? "Sagtebalgids" : "Softball Directory"}</Link>.{" "}
        {locale === "af" ? "Ander vrae? E-pos" : "Other questions? Email"}{" "}
        <a href="mailto:admin@unplugsports.co.za">admin@unplugsports.co.za</a>
      </p>
    </article>
  );
}
