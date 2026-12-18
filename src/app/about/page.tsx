import Link from "next/link";
import { getDict } from "@/lib/i18n";
import SiteField from "@/components/SiteField";
import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Unplug Sports",
  description:
    "The Softball Hive of South Africa. Since 2021 Unplug Sports has documented, developed and connected South African softball from Crafford Stadium, Pretoria, coaching through the 3D model: Heart, Mind and Body.",
  alternates: { canonical: "/about" },
  openGraph: { url: "/about", title: "About Unplug Sports" },
};

const copy = {
  en: {
    title: "About Unplug Sports",
    lead: "The Softball Hive of South Africa. Since 2021 we have documented, developed and connected South African softball from Crafford Stadium, Rietondale, Pretoria.",
    ideaTitle: "Unplug from win-at-all-costs",
    idea: "Most teams chase outcome goals and most players chase individual goals. We coach process goals through the 3D model instead: train the Body, train the Mind and care for the Heart. Trust the process, and the outcomes follow naturally. That is the \"unplug\" in our name.",
    pillars: [
      ["Heart", "Faith, character and identity. Worth beyond the scoreboard."],
      ["Mind", "The mental game: nerves, focus, pressure and confidence."],
      ["Body", "Fundamentals and skills, coached plainly and well."],
    ],
    whoTitle: "Who this community is for",
    who: "Players from age 10 to adults, parents, coaches, umpires, scorers, club admins and schools. Softball and flag football today, with more sports to come.",
    whatTitle: "What you'll find here",
    what: [
      "A community feed for each sport, with spaces for coaching, umpiring, scoring and parents",
      "The Classroom: 3D Coaching (Heart • Mind • Body) and the Softball Umpire course",
      "Events, clinics and live calls on the calendar",
      "Huddles: weekly small groups on faith and Level 3 (Heart) of the 3D model",
    ],
    teamTitle: "Who leads it",
    team: "Coach Riaan and Coach Aby lead the Academy, the courses and the Huddles.",
    verse: "\"I can do all this through him who gives me strength.\" Philippians 4:13",
    contact: "Questions? Email",
  },
  af: {
    title: "Oor Unplug Sports",
    lead: "Die Sagtebal-korf van Suid-Afrika. Sedert 2021 dokumenteer, ontwikkel en verbind ons Suid-Afrikaanse sagtebal vanaf Crafford-stadion, Rietondale, Pretoria.",
    ideaTitle: "Ontkoppel van wen-ten-alle-koste",
    idea: "Die meeste spanne jaag uitkomsdoelwitte en die meeste spelers jaag individuele doelwitte. Ons rig eerder prosesdoelwitte af deur die 3D-model: oefen die Liggaam, oefen die Gees en sorg vir die Hart. Vertrou die proses, en die uitkomste volg vanself. Dit is die \"unplug\" in ons naam.",
    pillars: [
      ["Hart", "Geloof, karakter en identiteit. Waarde buite die telbord."],
      ["Gees", "Die geestelike spel: senuwees, fokus, druk en selfvertroue."],
      ["Liggaam", "Grondbeginsels en vaardighede, eenvoudig en goed afgerig."],
    ],
    whoTitle: "Vir wie is hierdie gemeenskap",
    who: "Spelers van 10 jaar tot volwassenes, ouers, afrigters, skeidsregters, tellers, klubadministrateurs en skole. Sagtebal en vlagvoetbal vandag, met meer sportsoorte op pad.",
    whatTitle: "Wat jy hier sal vind",
    what: [
      "'n Gemeenskapsvoer vir elke sport, met ruimtes vir afrigting, skeidsregters, telling en ouers",
      "Die Klaskamer: 3D Afrigting (Hart • Gees • Liggaam) en die Sagtebal Skeidsregterskursus",
      "Geleenthede, klinieke en regstreekse oproepe op die kalender",
      "Huddles: weeklikse klein groepe oor geloof en Vlak 3 (Hart) van die 3D-model",
    ],
    teamTitle: "Wie lei dit",
    team: "Coach Riaan en Coach Aby lei die Akademie, die kursusse en die Huddles.",
    verse: "\"Ek is tot alles in staat deur Christus wat my krag gee.\" Filippense 4:13",
    contact: "Vrae? E-pos",
  },
};

// Base labels on the animated field link to these cards.
const pillarIds: Record<string, string> = {
  Heart: "heart", Mind: "mind", Body: "body", Hart: "heart", Gees: "mind", Liggaam: "body",
};

export default async function AboutPage() {
  const { locale, t } = await getDict();
  const c = copy[locale];
  return (
    <article className="max-w-3xl space-y-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org", "@type": "AboutPage", url: `${SITE_URL}/about`, name: "About Unplug Sports",
        inLanguage: "en-ZA", about: { "@id": `${SITE_URL}/#org` }, isPartOf: { "@id": `${SITE_URL}/#website` },
      }) }} />
      <header className="flex flex-col sm:flex-row gap-6 items-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="Unplug Sports" className="w-40" />
        <div>
          <h1 className="text-4xl">{c.title}</h1>
          <p className="text-lg text-muted mt-2">{c.lead}</p>
          <p className="display text-maroon mt-2">{t.tagline}</p>
        </div>
      </header>

      <SiteField />

      <section className="space-y-2">
        <h2 className="text-2xl">{c.ideaTitle}</h2>
        <p>{c.idea}</p>
        <div className="grid sm:grid-cols-3 gap-3 pt-2">
          {c.pillars.map(([name, text]) => (
            <div key={name} id={pillarIds[name] ?? undefined} className="card scroll-mt-6">
              <h3 className="text-xl text-maroon">{name}</h3>
              <p className="text-sm text-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-2xl">{c.whoTitle}</h2>
        <p>{c.who}</p>
      </section>

      <section className="space-y-2">
        <h2 className="text-2xl">{c.whatTitle}</h2>
        <ul className="list-disc pl-5 space-y-1">{c.what.map((w) => <li key={w}>{w}</li>)}</ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-2xl">{c.teamTitle}</h2>
        <p>{c.team}</p>
        <blockquote className="border-l-4 border-maroon pl-4 italic text-muted">{c.verse}</blockquote>
      </section>

      <p>
        {c.contact} <a href="mailto:admin@unplugsports.co.za">admin@unplugsports.co.za</a> ·{" "}
        <Link href="/signup">{t.join}</Link>
      </p>
    </article>
  );
}
