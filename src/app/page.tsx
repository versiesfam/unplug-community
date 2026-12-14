import Link from "next/link";
import { getDict, loc } from "@/lib/i18n";
import { getSession } from "@/lib/session";
import { StructuredData } from "@/components/StructuredData";

// Plain text that visitors and search engines see without logging in.
const intro = {
  en: {
    title: "What you'll find in the community",
    items: [
      ["Softball and flag football", "A community feed for each sport, with spaces for coaching, umpiring, scoring and parents."],
      ["The Classroom", "The 3D Coaching course (Heart • Mind • Body) and the Softball Umpire course, plus free intro lessons."],
      ["Leagues, clubs and academies", "TSSA school league fixtures and results, TSA club league results, the Unplug League, Bulls Club and Unplug Academy."],
      ["Events and calendar", "Tournaments, clinics, trials and live calls in one calendar."],
      ["Unplug Ministry", "Weekly small-group Huddles on Christian faith and the Heart level of the 3D model."],
    ],
    from: "Run by Unplug Sports from Crafford Stadium, Rietondale, Pretoria. Led by Coach Riaan and Coach Aby. In English and Afrikaans.",
  },
  af: {
    title: "Wat jy in die gemeenskap sal vind",
    items: [
      ["Sagtebal en vlagvoetbal", "'n Gemeenskapsvoer vir elke sport, met ruimtes vir afrigting, skeidsregters, telling en ouers."],
      ["Die Klaskamer", "Die 3D Afrigtingskursus (Hart • Gees • Liggaam) en die Sagtebal Skeidsregterskursus, plus gratis inleidende lesse."],
      ["Ligas, klubs en akademies", "TSSA skoleliga se wedstryde en uitslae, TSA klubliga se uitslae, die Unplug Liga, Bulls Klub en Unplug Akademie."],
      ["Geleenthede en kalender", "Toernooie, klinieke, proewe en regstreekse oproepe in een kalender."],
      ["Unplug Bediening", "Weeklikse klein groepe (Huddles) oor Christelike geloof en die Hart-vlak van die 3D-model."],
    ],
    from: "Bestuur deur Unplug Sports vanaf Crafford-stadion, Rietondale, Pretoria. Gelei deur Coach Riaan en Coach Aby. In Engels en Afrikaans.",
  },
};

export default async function Home() {
  const { locale, t } = await getDict();
  const session = await getSession();
  const { data: sports } = session
    ? await session.supabase.from("sports").select("*").eq("is_active", true).order("sort_order")
    : { data: [] };

  return (
    <div className="space-y-10">
      <StructuredData />
      <section className="grid md:grid-cols-2 gap-8 items-center py-6">
        <div>
          <h1 className="text-4xl md:text-6xl">{t.welcome}</h1>
          <p className="text-lg text-muted mt-4 max-w-prose">{t.welcomeBody}</p>
          <p className="display text-maroon mt-4 text-xl">{t.pillars}</p>
          {!session?.user && (
            <div className="mt-6 flex gap-3">
              <Link href="/signup" className="btn">{t.join}</Link>
              <Link href="/login" className="btn btn-ghost">{t.login}</Link>
            </div>
          )}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="Unplug Sports" className="mx-auto max-h-72" />
      </section>

      <section>
        <h2 className="text-2xl mb-4">{t.chooseSport}</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(sports ?? []).map((s) => (
            <Link key={s.id} href={`/${s.slug}`} className="card hover:border-maroon no-underline">
              <span className="display text-2xl">{loc(s, "name", locale)}</span>
              <span className="block text-muted mt-1">
                {t.community} · {t.classroom} · {t.calendar}
              </span>
            </Link>
          ))}
          <Link href="/huddles" className="card hover:border-maroon no-underline">
            <span className="display text-2xl">{t.huddles}</span>
            <span className="block text-muted mt-1">{t.huddleIntro}</span>
          </Link>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl">{intro[locale].title}</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {intro[locale].items.map(([name, text]) => (
            <div key={name} className="card">
              <h3 className="text-xl text-maroon">{name}</h3>
              <p className="text-sm text-muted mt-1">{text}</p>
            </div>
          ))}
        </div>
        <p className="text-muted">
          {intro[locale].from} <Link href="/about">{locale === "af" ? "Lees meer oor ons" : "Read more about us"}</Link>
        </p>
      </section>
    </div>
  );
}
