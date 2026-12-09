import Link from "next/link";
import { getDict, loc } from "@/lib/i18n";
import { getSession } from "@/lib/session";

export default async function Home() {
  const { locale, t } = await getDict();
  const session = await getSession();
  const { data: sports } = session
    ? await session.supabase.from("sports").select("*").eq("is_active", true).order("sort_order")
    : { data: [] };

  return (
    <div className="space-y-10">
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
    </div>
  );
}
