import { MinistryLogo } from "@/components/MinistryLogo";
import Link from "next/link";
import { getDict, loc } from "@/lib/i18n";
import { requireSport } from "@/lib/sport";

export default async function SportLayout({ children, params }: LayoutProps<"/[sport]">) {
  const { sport: slug } = await params;
  const { sport } = await requireSport(slug);
  const { locale, t } = await getDict();
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-x-6 gap-y-2 border-b-2 border-line pb-3">
        <h1 className="text-3xl">{loc(sport, "name", locale)}</h1>
        <nav className="flex flex-wrap gap-x-4 gap-y-1 font-semibold">
          <Link href={`/${slug}`}>{t.community}</Link>
          <Link href={`/${slug}/classroom`}>{t.classroom}</Link>
          <Link href={`/${slug}/clubs`}>{locale === "af" ? "Klubs" : "Clubs"}</Link>
          <Link href={`/${slug}/academies`}>{locale === "af" ? "Akademies" : "Academies"}</Link>
          <Link href={`/${slug}/leagues`}>{locale === "af" ? "Ligas" : "Leagues"}</Link>
          <Link href={`/${slug}/calendar`}>{t.calendar}</Link>
          <Link href="/ministry" className="inline-flex items-center gap-1"><MinistryLogo size={20} /> Unplug {locale === "af" ? "Bediening" : "Ministry"}</Link>
        </nav>
      </div>
      {children}
    </div>
  );
}
