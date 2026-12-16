import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getDict, loc } from "@/lib/i18n";
import { LEAGUE_INFO, listLeagues } from "@/lib/leagues";
import { createPublicClient } from "@/lib/supabase/public";
import { FixturesBoard } from "@/components/FixturesBoard";
import { EmbeddedPage } from "@/components/EmbeddedPage";
import { ClubBadge } from "@/components/ClubBadge";
import { SITE_URL } from "@/lib/site";

async function find(slug: string) {
  return (await listLeagues()).find((l) => l.slug === slug) ?? null;
}

export async function generateMetadata({ params }: PageProps<"/leagues/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const l = await find(slug);
  if (!l) return { title: "Not found", robots: { index: false } };
  const info = LEAGUE_INFO[slug];
  const name = info?.full && info.full !== l.name_en ? `${l.name_en} (${info.full})` : l.name_en;
  const title = `${name} softball: fixtures, results and log tables`;
  return {
    title,
    description: (info?.en ?? l.description_en ?? `${l.name_en} softball fixtures and results.`).slice(0, 300),
    alternates: { canonical: `/leagues/${slug}` },
    openGraph: { url: `/leagues/${slug}`, title, ...(l.logo_url ? { images: [{ url: l.logo_url }] } : {}) },
  };
}

export default async function LeaguePage({ params, searchParams }: PageProps<"/leagues/[slug]">) {
  const { slug } = await params;
  const sp = await searchParams;
  const l = await find(slug);
  const db = createPublicClient();
  if (!l || !db) notFound();
  const { locale } = await getDict();
  const af = locale === "af";
  const info = LEAGUE_INFO[slug];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SportsOrganization",
    "@id": `${SITE_URL}/leagues/${slug}#league`,
    name: info?.full ?? l.name_en,
    alternateName: l.name_en,
    sport: "Softball",
    url: `${SITE_URL}/leagues/${slug}`,
    description: info?.en ?? l.description_en ?? undefined,
    ...(l.logo_url ? { logo: new URL(l.logo_url, SITE_URL).toString() } : {}),
    areaServed: { "@type": "AdministrativeArea", name: "Tshwane, Gauteng, South Africa" },
  };
  const str = (v: unknown) => (typeof v === "string" ? v : undefined);
  return (
    <div className="space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="text-sm text-muted"><Link href="/leagues">{af ? "Ligas" : "Leagues"}</Link></nav>
      <header className="flex items-start gap-4 max-w-3xl">
        <ClubBadge club={{ kind: "league", logo_url: l.logo_url }} size={64} />
        <div>
          <h1 className="text-3xl">{loc(l, "name", locale)}{info && info.full !== l.name_en && <span className="text-muted text-xl"> · {info.full}</span>}</h1>
          <p className="text-muted mt-1">{info ? (af ? info.af : info.en) : loc(l, "description", locale)}</p>
        </div>
      </header>
      {info?.embed && <EmbeddedPage src={info.embed.src} title={info.embed.title} />}
      <FixturesBoard
        supabase={db as unknown as Parameters<typeof FixturesBoard>[0]["supabase"]}
        clubId={l.id} base={`/leagues/${slug}`} season={str(sp.season)} div={str(sp.div)} age={str(sp.age)}
        canEdit={false} canManage={false} locale={locale} />
      <p className="text-sm text-muted">
        {af ? "Lede kan nuus en plasings oor hierdie liga in die " : "Members can follow news and posts about this league in the "}
        <Link href={l.sport ? `/${l.sport.slug}/leagues` : "/"}>{af ? "gemeenskap" : "community"}</Link>.{" "}
        {af ? "Soek klubs en skole in die " : "Find clubs and schools in the "}<Link href="/directory">{af ? "Sagtebalgids" : "Softball Directory"}</Link>.
      </p>
    </div>
  );
}
