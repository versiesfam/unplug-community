import Link from "next/link";
import type { Metadata } from "next";
import { getDict } from "@/lib/i18n";
import { getSession } from "@/lib/session";
import { DISTRICTS, KINDS, SCHOOL_LEVELS, districtLabel, kindLabel, schemaType, schoolLevelLabel, type DirectoryEntry, type Kind } from "@/lib/directory";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "South African Softball Directory: clubs, leagues, universities, schools and associations",
  description:
    "The national directory of softball in South Africa by Unplug Sports: clubs, leagues, academies, universities, schools, venues and associations by province, with contact details and social links.",
  alternates: { canonical: "/directory" },
  openGraph: { url: "/directory", title: "South African Softball Directory" },
};

const where = (e: DirectoryEntry) => [e.city, e.region, e.province].filter((x, i, a) => x && a.indexOf(x) === i).join(", ");

export default async function DirectoryPage({ searchParams }: PageProps<"/directory">) {
  const { locale } = await getDict();
  const sp = await searchParams;
  const province = typeof sp.province === "string" ? sp.province : "";
  const districts = DISTRICTS[province] ?? [];
  const district = typeof sp.district === "string" && districts.includes(sp.district) ? sp.district : "";
  const kind = (KINDS as readonly string[]).includes(String(sp.kind)) ? (sp.kind as Kind) : "";
  const session = await getSession();
  let rows: DirectoryEntry[] = [];
  if (session) {
    let query = session.supabase.from("directory_entries").select("*").eq("published", true);
    if (province) query = query.eq("province", province);
    if (district) query = query.eq("district", district);
    if (kind) query = query.eq("kind", kind);
    const { data } = await query.order("sort_order").order("name");
    rows = (data ?? []) as DirectoryEntry[];
  }
  const { data: all } = session
    ? await session.supabase.from("directory_entries").select("province").eq("published", true)
    : { data: [] as { province: string | null }[] };
  const provinces = [...new Set((all ?? []).map((r) => r.province).filter(Boolean) as string[])].sort();
  const L = kindLabel[locale];
  const af = locale === "af";
  const filterHref = (p: string, k: string, d = "") => {
    const q = new URLSearchParams();
    if (p) q.set("province", p);
    if (d) q.set("district", d);
    if (k) q.set("kind", k);
    const s = q.toString();
    return s ? `/directory?${s}` : "/directory";
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "South African Softball Directory",
    url: `${SITE_URL}/directory`,
    numberOfItems: rows.length,
    itemListElement: rows.map((e, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": schemaType[e.kind],
        name: e.name,
        ...(e.short_name ? { alternateName: e.short_name } : {}),
        ...(e.description_en ? { description: e.description_en } : {}),
        ...(e.kind === "club" || e.kind === "university" ? { sport: "Softball" } : {}),
        ...(e.website ? { url: e.website } : {}),
        ...(e.email ? { email: e.email } : {}),
        ...(e.phone ? { telephone: e.phone } : {}),
        ...(e.logo_url ? { logo: new URL(e.logo_url, SITE_URL).toString() } : {}),
        ...(e.map_embed_url ? { hasMap: e.map_embed_url } : {}),
        sameAs: [e.website, e.facebook, e.instagram].filter(Boolean),
        address: {
          "@type": "PostalAddress",
          ...(e.venue ? { streetAddress: e.venue } : {}),
          ...(e.city || e.region ? { addressLocality: e.city || e.region } : {}),
          ...(e.province ? { addressRegion: e.province } : {}),
          addressCountry: e.province === "International" ? undefined : "ZA",
        },
      },
    })),
  };

  return (
    <div className="space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="max-w-3xl">
        <h1 className="text-4xl">{af ? "Suid-Afrikaanse Sagtebalgids" : "South African Softball Directory"}</h1>
        <p className="text-muted mt-2">
          {af
            ? "Klubs, ligas, akademies, universiteite, skole, velde en verenigings regoor Suid-Afrika, saamgestel deur Unplug Sports."
            : "Clubs, leagues, academies, universities, schools, venues and associations across South Africa, compiled by Unplug Sports."}{" "}
          {af ? "Iets ontbreek of verkeerd? E-pos" : "Something missing or wrong? Email"}{" "}
          <a href="mailto:admin@unplugsports.co.za">admin@unplugsports.co.za</a>.
        </p>
      </header>

      <nav className="flex flex-wrap gap-2 text-sm" aria-label={af ? "Filter" : "Filter"}>
        <Link href={filterHref("", kind)} className={`btn btn-ghost !py-1 ${!province ? "!border-maroon" : ""}`}>{af ? "Alle provinsies" : "All provinces"}</Link>
        {provinces.map((p) => (
          <Link key={p} href={filterHref(p, kind)} className={`btn btn-ghost !py-1 ${province === p ? "!border-maroon" : ""}`}>{p}</Link>
        ))}
      </nav>
      {districts.length > 0 && (
        <nav className="flex flex-wrap gap-2 text-sm pl-4 border-l-2 border-maroon/30" aria-label={af ? "Distrik" : "District"}>
          <span className="self-center text-muted">{af ? "Distrik:" : "District:"}</span>
          <Link href={filterHref(province, kind)} className={`btn btn-ghost !py-1 ${!district ? "!border-maroon" : ""}`}>{af ? `Hele ${province}` : `All of ${province}`}</Link>
          {districts.map((d) => (
            <Link key={d} href={filterHref(province, kind, d)} className={`btn btn-ghost !py-1 ${district === d ? "!border-maroon" : ""}`}>{districtLabel(d)}</Link>
          ))}
        </nav>
      )}
      <nav className="flex flex-wrap gap-2 text-sm">
        <Link href={filterHref(province, "", district)} className={`btn btn-ghost !py-1 ${!kind ? "!border-maroon" : ""}`}>{af ? "Alles" : "Everything"}</Link>
        {KINDS.map((k) => (
          <Link key={k} href={filterHref(province, k, district)} className={`btn btn-ghost !py-1 ${kind === k ? "!border-maroon" : ""}`}>{L[k]}</Link>
        ))}
      </nav>

      {KINDS.filter((k) => !kind || k === kind).map((k) => {
        const list = rows.filter((e) => e.kind === k);
        if (!list.length) return null;
        return (
          <section key={k} className="space-y-3">
            <h2 className="text-2xl">{L[k]} <span className="text-muted text-base">({list.length})</span></h2>
            {(k === "school"
              ? [...SCHOOL_LEVELS, "other" as const].map((l) => ({ label: schoolLevelLabel[locale][l], group: list.filter((e) => (e.school_level ?? "other") === l) }))
              : [{ label: "", group: list }]
            ).filter((g) => g.group.length).map(({ label, group }) => (
              <div key={label || k} className="space-y-2">
                {label && <h3 className="text-xl">{label} <span className="text-muted text-base">({group.length})</span></h3>}
                <div className={`grid gap-3 ${k === "school" ? "sm:grid-cols-2 lg:grid-cols-3" : "md:grid-cols-2"}`}>
              {group.map((e) => {
                const desc = (af ? e.description_af : e.description_en) || e.description_en;
                return (
                  <div key={e.id} className="card space-y-1">
                    <div className="flex items-center gap-3">
                      {e.logo_url && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={e.logo_url} alt="" className="w-10 h-10 object-contain" />
                      )}
                      <h3 className="text-lg">
                        {e.name}{e.short_name && <span className="text-muted"> ({e.short_name})</span>}
                      </h3>
                    </div>
                    {where(e) && <p className="text-sm text-muted">{where(e)}</p>}
                    {desc && <p className="text-sm">{desc}</p>}
                    {e.leagues && <p className="text-sm"><b>{af ? "Ligas" : "Leagues"}:</b> {e.leagues}</p>}
                    {e.venue && <p className="text-sm"><b>{k === "venue" ? (af ? "Adres" : "Address") : (af ? "Veld" : "Venue")}:</b> {e.venue}</p>}
                    {(e.email || e.phone) && (
                      <p className="text-sm">
                        {e.email && <a href={`mailto:${e.email}`}>{e.email}</a>}
                        {e.email && e.phone && " · "}
                        {e.phone}
                      </p>
                    )}
                    {e.map_embed_url && (
                      <iframe
                        src={e.map_embed_url}
                        title={`${af ? "Kaart" : "Map"}: ${e.name}`}
                        className="w-full aspect-[4/3] rounded border-0 mt-2"
                        loading="lazy"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                      />
                    )}
                    {(e.website || e.facebook || e.instagram) && (
                      <p className="text-sm flex flex-wrap gap-3">
                        {e.website && <a href={e.website} rel="noopener">{af ? "Webwerf" : "Website"}</a>}
                        {e.facebook && <a href={e.facebook} rel="noopener">Facebook</a>}
                        {e.instagram && <a href={e.instagram} rel="noopener">Instagram</a>}
                      </p>
                    )}
                  </div>
                );
              })}
                </div>
              </div>
            ))}
          </section>
        );
      })}
      {!rows.length && <p className="text-muted">{af ? "Niks gevind nie." : "Nothing found."}</p>}
      <p className="text-sm text-muted">
        {af ? "Sien ook die " : "See also the "}<Link href="/faq">{af ? "algemene vrae oor sagtebal" : "softball FAQ"}</Link>.
      </p>
    </div>
  );
}
