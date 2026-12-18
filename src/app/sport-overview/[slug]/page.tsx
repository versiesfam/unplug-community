import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { cache } from "react";
import { getDict, loc } from "@/lib/i18n";
import { createPublicClient } from "@/lib/supabase/public";
import { KINDS, entrySlugs, kindLabel, type Kind } from "@/lib/directory";
import { LEAGUE_INFO, listLeagues } from "@/lib/leagues";
import { faq } from "@/lib/faq";
import { SITE_URL } from "@/lib/site";

/**
 * Public overview of a sport, shown at /<sport> (e.g. /softball) to visitors who are not logged in.
 * The proxy rewrites to this page; members see the community feed at the same address.
 */

const INTRO: Record<string, { en: string; af: string }> = {
  softball: {
    en: "Unplug Sports is the Softball Hive of South Africa: one place for South African softball players, parents, coaches, umpires, scorers and organisers. Find a club or school near you, follow TSSA and TSA fixtures and results, see upcoming tournaments and clinics, and learn the game with free resources, the 3D Coaching course and the Softball Umpire course.",
    af: "Unplug Sports is die Sagtebal-korf van Suid-Afrika: een plek vir Suid-Afrikaanse sagtebalspelers, ouers, afrigters, skeidsregters, tellers en organiseerders. Kry 'n klub of skool naby jou, volg TSSA- en TSA-wedstryde en uitslae, sien komende toernooie en klinieke, en leer die spel met gratis hulpbronne, die 3D Afrigtingskursus en die Sagtebal Skeidsregterskursus.",
  },
  "flag-football": {
    en: "Flag football in South Africa on the Unplug Sports Community: clubs such as Bulls Flag Football, events, and a community for players, parents and coaches.",
    af: "Vlagvoetbal in Suid-Afrika op die Unplug Sports Gemeenskap: klubs soos Bulls Vlagvoetbal, geleenthede, en 'n gemeenskap vir spelers, ouers en afrigters.",
  },
};

const load = cache(async (slug: string) => {
  const db = createPublicClient();
  if (!db) return null;
  const { data: sport } = await db.from("sports").select("id, slug, name_en, name_af").eq("slug", slug).eq("is_active", true).maybeSingle();
  if (!sport) return null;
  const today = new Date().toISOString().slice(0, 10);
  const [{ data: entries }, { data: events }, leagues] = await Promise.all([
    db.from("directory_entries").select("id, name, kind, sport_id").eq("published", true),
    db.from("events").select("id, title, location, starts_at, all_day, sport_id")
      .eq("members_only", false).is("huddle_id", null).gte("starts_at", today)
      .or(`sport_id.eq.${sport.id},sport_id.is.null`).order("starts_at").limit(6),
    listLeagues(),
  ]);
  const all = (entries ?? []) as { id: string; name: string; kind: Kind; sport_id: string | null }[];
  const slugs = entrySlugs(all);
  const mine = all.filter((e) => e.sport_id === sport.id);
  return {
    sport,
    counts: KINDS.map((k) => ({ kind: k, n: mine.filter((e) => e.kind === k).length })).filter((c) => c.n > 0),
    clubs: mine.filter((e) => e.kind === "club").map((e) => ({ name: e.name, slug: slugs.get(e.id)! })),
    events: (events ?? []) as { id: string; title: string; location: string | null; starts_at: string; all_day: boolean }[],
    leagues: leagues.filter((l) => l.sport?.slug === slug),
  };
});

export async function generateMetadata({ params }: PageProps<"/sport-overview/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const d = await load(slug);
  if (!d) return { title: "Not found", robots: { index: false } };
  const name = d.sport.name_en;
  const title = `${name} in South Africa: clubs, leagues, fixtures, events and courses`;
  return {
    title,
    description: (INTRO[slug]?.en ?? `${name} in South Africa on the Unplug Sports Community.`).slice(0, 300),
    alternates: { canonical: `/${slug}` },
    openGraph: { url: `/${slug}`, title },
  };
}

export default async function SportOverview({ params }: PageProps<"/sport-overview/[slug]">) {
  const { slug } = await params;
  const d = await load(slug);
  if (!d) notFound();
  const { locale } = await getDict();
  const af = locale === "af";
  const name = loc(d.sport, "name", locale);
  const intro = INTRO[slug];
  const isSoftball = slug === "softball";
  const fmt = (iso: string) => new Date(iso).toLocaleDateString(af ? "af-ZA" : "en-ZA", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Johannesburg" });
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    url: `${SITE_URL}/${slug}`,
    name: `${d.sport.name_en} in South Africa`,
    about: { "@type": "Thing", name: d.sport.name_en },
    inLanguage: "en-ZA",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    hasPart: [
      ...d.leagues.map((l) => ({ "@type": "WebPage", name: `${LEAGUE_INFO[l.slug]?.full ?? l.name_en} fixtures and results`, url: `${SITE_URL}/leagues/${l.slug}` })),
      { "@type": "WebPage", name: "South African Softball Directory", url: `${SITE_URL}/directory` },
      { "@type": "WebPage", name: "Softball events in South Africa", url: `${SITE_URL}/events` },
    ],
  };
  return (
    <div className="max-w-4xl space-y-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="space-y-3">
        <h1 className="text-4xl">{af ? `${name} in Suid-Afrika` : `${name} in South Africa`}</h1>
        {intro && <p className="text-lg text-muted">{af ? intro.af : intro.en}</p>}
        <div className="flex flex-wrap gap-3">
          <Link href="/signup" className="btn">{af ? "Sluit gratis aan" : "Join free"}</Link>
          <Link href="/login" className="btn btn-ghost">{af ? "Teken in" : "Log in"}</Link>
        </div>
      </header>

      {d.leagues.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-2xl">{af ? "Ligas, wedstryde en uitslae" : "Leagues, fixtures and results"}</h2>
          <ul className="grid sm:grid-cols-2 gap-3">
            {d.leagues.map((l) => (
              <li key={l.id}>
                <Link href={`/leagues/${l.slug}`} className="card block no-underline hover:border-maroon">
                  <b>{loc(l, "name", locale)}</b>{LEAGUE_INFO[l.slug] && LEAGUE_INFO[l.slug].full !== l.name_en && <span className="text-muted"> · {LEAGUE_INFO[l.slug].full}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="space-y-2">
        <h2 className="text-2xl">{af ? "Gids" : "Directory"}</h2>
        <p>
          {d.counts.map((c, i) => (
            <span key={c.kind}>{i > 0 && " · "}<Link href={`/directory?kind=${c.kind}`}>{c.n} {kindLabel[locale][c.kind].toLowerCase()}</Link></span>
          ))}
        </p>
        {d.clubs.length > 0 && (
          <p className="text-sm">
            <b>{af ? "Klubs" : "Clubs"}:</b>{" "}
            {d.clubs.map((c, i) => <span key={c.slug}>{i > 0 && ", "}<Link href={`/directory/${c.slug}`}>{c.name}</Link></span>)}
          </p>
        )}
      </section>

      <section className="space-y-2">
        <h2 className="text-2xl">{af ? "Komende geleenthede" : "Upcoming events"}</h2>
        {d.events.length ? (
          <ul className="space-y-1">
            {d.events.map((e) => <li key={e.id}><b>{fmt(e.starts_at)}</b> · {e.title}{e.location && <span className="text-muted"> · {e.location}</span>}</li>)}
          </ul>
        ) : <p className="text-muted">{af ? "Geen komende geleenthede nie." : "No upcoming events listed yet."}</p>}
        <p><Link href={`/events?sport=${slug}`}>{af ? "Alle geleenthede" : "All events"}</Link></p>
      </section>

      {isSoftball && (
        <section className="space-y-3">
          <h2 className="text-2xl">{af ? "Algemene vrae" : "Common questions"}</h2>
          {faq[locale].flatMap((g) => g.items).slice(4, 9).map((f) => (
            <div key={f.q} className="card">
              <h3 className="text-lg">{f.q}</h3>
              <p className="mt-1">{f.a}</p>
            </div>
          ))}
          <p><Link href="/faq">{af ? "Alle vrae oor sagtebal" : "All softball questions"}</Link> · <Link href="/resources">{af ? "Gratis hulpbronne" : "Free resources"}</Link></p>
        </section>
      )}
    </div>
  );
}
