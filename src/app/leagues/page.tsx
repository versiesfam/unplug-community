import Link from "next/link";
import type { Metadata } from "next";
import { getDict, loc } from "@/lib/i18n";
import { LEAGUE_INFO, listLeagues } from "@/lib/leagues";
import { ClubBadge } from "@/components/ClubBadge";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Softball leagues in South Africa: fixtures, results and log tables",
  description: "Fixtures, results and log tables for South African softball leagues: TSSA school softball and TSA club softball in Tshwane (Pretoria), and the Unplug League.",
  alternates: { canonical: "/leagues" },
  openGraph: { url: "/leagues", title: "Softball leagues in South Africa" },
};

export default async function LeaguesPage() {
  const { locale } = await getDict();
  const af = locale === "af";
  const leagues = await listLeagues();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Softball leagues in South Africa",
    url: `${SITE_URL}/leagues`,
    itemListElement: leagues.map((l, i) => ({
      "@type": "ListItem", position: i + 1, url: `${SITE_URL}/leagues/${l.slug}`,
      name: LEAGUE_INFO[l.slug]?.full ?? l.name_en,
    })),
  };
  return (
    <div className="max-w-3xl space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header>
        <h1 className="text-4xl">{af ? "Sagteballigas: wedstryde en uitslae" : "Softball leagues: fixtures and results"}</h1>
        <p className="text-muted mt-2">
          {af ? "Wedstryde, uitslae en punteleers vir Suid-Afrikaanse sagteballigas. Sien ook die " : "Fixtures, results and log tables for South African softball leagues. See also the "}
          <Link href="/directory?kind=league">{af ? "ligas in die Sagtebalgids" : "leagues in the Softball Directory"}</Link>.
        </p>
      </header>
      <ul className="space-y-3">
        {leagues.map((l) => {
          const info = LEAGUE_INFO[l.slug];
          return (
            <li key={l.id}>
              <Link href={`/leagues/${l.slug}`} className="card flex gap-4 items-start no-underline hover:border-maroon">
                <ClubBadge club={{ kind: "league", logo_url: l.logo_url }} size={48} />
                <span>
                  <span className="display text-xl block">{loc(l, "name", locale)}{info && info.full !== l.name_en && <span className="text-muted text-base"> · {info.full}</span>}</span>
                  <span className="text-sm text-muted">{info ? (af ? info.af : info.en) : loc(l, "description", locale)}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      {!leagues.length && <p className="text-muted">{af ? "Nog geen ligas nie." : "No leagues yet."}</p>}
    </div>
  );
}
