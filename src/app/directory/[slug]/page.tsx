import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { cache } from "react";
import { getDict } from "@/lib/i18n";
import { createPublicClient } from "@/lib/supabase/public";
import { entrySchema, entrySlugs, entryWhere, kindLabel, type DirectoryEntry } from "@/lib/directory";
import { SITE_URL } from "@/lib/site";

const singular: Record<"en" | "af", Record<string, string>> = {
  en: { association: "Softball association", league: "Softball league", club: "Softball club", academy: "Softball academy", university: "University softball", school: "School softball", venue: "Softball venue" },
  af: { association: "Sagtebalvereniging", league: "Sagteballiga", club: "Sagtebalklub", academy: "Sagtebalakademie", university: "Universiteitsagtebal", school: "Skoolsagtebal", venue: "Sagtebalveld" },
};

/** All published entries, once per request; finds the one whose web address matches. */
const load = cache(async (slug: string) => {
  const db = createPublicClient();
  if (!db) return null;
  const { data } = await db.from("directory_entries").select("*").eq("published", true);
  const rows = (data ?? []) as DirectoryEntry[];
  const slugs = entrySlugs(rows);
  const entry = rows.find((r) => slugs.get(r.id) === slug);
  if (!entry) return null;
  const nearby = rows
    .filter((r) => r.id !== entry.id && r.kind === entry.kind && r.province === entry.province && (r.district ?? null) === (entry.district ?? null))
    .slice(0, 12)
    .map((r) => ({ name: r.name, slug: slugs.get(r.id)! }));
  return { entry, nearby };
});

export async function generateMetadata({ params }: PageProps<"/directory/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const found = await load(slug);
  if (!found) return { title: "Not found", robots: { index: false } };
  const e = found.entry;
  const where = entryWhere(e);
  const what = singular.en[e.kind] ?? "Softball";
  const title = `${e.name}${e.short_name ? ` (${e.short_name})` : ""}: ${what}${where ? ` in ${where}` : " in South Africa"}`;
  const description = (e.description_en ? `${e.description_en} ` : "") +
    [e.leagues && `Leagues: ${e.leagues}.`, e.venue && `Venue: ${e.venue}.`, "Contact details and links in the South African Softball Directory by Unplug Sports."]
      .filter(Boolean).join(" ");
  return {
    title,
    description: description.slice(0, 300),
    alternates: { canonical: `/directory/${slug}` },
    openGraph: { url: `/directory/${slug}`, title, ...(e.logo_url ? { images: [{ url: e.logo_url }] } : {}) },
  };
}

export default async function DirectoryEntryPage({ params }: PageProps<"/directory/[slug]">) {
  const { slug } = await params;
  const found = await load(slug);
  if (!found) notFound();
  const { entry: e, nearby } = found;
  const { locale } = await getDict();
  const af = locale === "af";
  const pageUrl = `${SITE_URL}/directory/${slug}`;
  const desc = (af ? e.description_af : e.description_en) || e.description_en;
  const where = entryWhere(e);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      entrySchema(e, SITE_URL, pageUrl),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "South African Softball Directory", item: `${SITE_URL}/directory` },
          { "@type": "ListItem", position: 2, name: kindLabel.en[e.kind], item: `${SITE_URL}/directory?kind=${e.kind}` },
          { "@type": "ListItem", position: 3, name: e.name, item: pageUrl },
        ],
      },
    ],
  };
  const row = (label: string, value: React.ReactNode) => value ? <p><b>{label}:</b> {value}</p> : null;

  return (
    <article className="max-w-3xl space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="text-sm text-muted">
        <Link href="/directory">{af ? "Sagtebalgids" : "Softball Directory"}</Link> ›{" "}
        <Link href={`/directory?kind=${e.kind}`}>{kindLabel[locale][e.kind]}</Link>
      </nav>
      <header className="flex items-center gap-4">
        {e.logo_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={e.logo_url} alt={`${e.name} logo`} className="w-20 h-20 object-contain" />
        )}
        <div>
          <h1 className="text-3xl">{e.name}{e.short_name && <span className="text-muted"> ({e.short_name})</span>}</h1>
          <p className="text-muted">{singular[locale][e.kind]}{where && ` · ${where}`}</p>
        </div>
      </header>
      {desc && <p className="text-lg">{desc}</p>}
      <section className="card space-y-1">
        {row(af ? "Provinsie" : "Province", e.province)}
        {row(af ? "Streek" : "Region", e.district || e.region)}
        {row(af ? "Dorp" : "Town", e.city)}
        {row(e.kind === "venue" ? (af ? "Adres" : "Address") : (af ? "Veld" : "Venue"), e.venue)}
        {row(af ? "Ligas" : "Leagues", e.leagues)}
        {row(af ? "E-pos" : "Email", e.email && <a href={`mailto:${e.email}`}>{e.email}</a>)}
        {row(af ? "Telefoon" : "Phone", e.phone)}
        {(e.website || e.facebook || e.instagram) && (
          <p className="flex flex-wrap gap-3 pt-1">
            {e.website && <a href={e.website} rel="noopener">{af ? "Webwerf" : "Website"}</a>}
            {e.facebook && <a href={e.facebook} rel="noopener">Facebook</a>}
            {e.instagram && <a href={e.instagram} rel="noopener">Instagram</a>}
          </p>
        )}
      </section>
      {e.map_embed_url && (
        <iframe src={e.map_embed_url} title={`${af ? "Kaart" : "Map"}: ${e.name}`} className="w-full aspect-[4/3] rounded border-0"
          loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
      )}
      {nearby.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-xl">{af ? `Meer ${kindLabel.af[e.kind].toLowerCase()} in die omgewing` : `More ${kindLabel.en[e.kind].toLowerCase()} nearby`}</h2>
          <ul className="flex flex-wrap gap-x-4 gap-y-1">
            {nearby.map((n) => <li key={n.slug}><Link href={`/directory/${n.slug}`}>{n.name}</Link></li>)}
          </ul>
        </section>
      )}
      <p className="text-sm text-muted">
        {af ? "Iets verkeerd of ontbreek? E-pos" : "Something wrong or missing? Email"}{" "}
        <a href="mailto:admin@unplugsports.co.za">admin@unplugsports.co.za</a>.{" "}
        {af ? "Nuut met sagtebal? Lees die " : "New to softball? Read the "}<Link href="/faq">{af ? "algemene vrae" : "softball FAQ"}</Link>.
      </p>
    </article>
  );
}
