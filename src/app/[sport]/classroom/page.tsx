import Link from "next/link";
import { getDict, loc, rand } from "@/lib/i18n";
import { requireSport } from "@/lib/sport";

export default async function Classroom({ params }: PageProps<"/[sport]/classroom">) {
  const { sport: slug } = await params;
  const { session, sport } = await requireSport(slug);
  const { supabase, user } = session;
  const { locale, t } = await getDict();

  const { data: courses } = await supabase.from("courses")
    .select("*, product:products(price_cents), modules(lessons:lesson_outline(id))")
    .or(`sport_id.eq.${sport.id},sport_id.is.null`).eq("is_published", true).order("sort_order");
  const { data: done } = await supabase.from("lesson_progress").select("lesson_id").eq("profile_id", user!.id);
  const doneSet = new Set((done ?? []).map((d) => d.lesson_id));

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {(courses ?? []).map((c) => {
        const ids = (c.modules as { lessons: { id: string }[] }[]).flatMap((m) => m.lessons.map((l) => l.id));
        const pct = ids.length ? Math.round((ids.filter((i) => doneSet.has(i)).length / ids.length) * 100) : 0;
        const price = (c.product as { price_cents: number } | null)?.price_cents;
        return (
          <Link key={c.id} href={`/${slug}/classroom/${c.slug}`} className="card no-underline hover:border-maroon space-y-2">
            <div className="h-28 rounded-lg bg-gradient-to-br from-ink to-maroon flex items-end p-3">
              <span className="display text-white text-lg">{loc(c, "title", locale)}</span>
            </div>
            <p className="text-sm text-muted">{loc(c, "summary", locale)}</p>
            <div className="h-2 rounded bg-line overflow-hidden" aria-label={`${pct}%`}>
              <div className="h-full bg-grass" style={{ width: `${pct}%` }} />
            </div>
            <p className="text-sm font-semibold">
              {ids.length} {t.lessons} · {price ? rand(price) : t.membership}
            </p>
          </Link>
        );
      })}
    </div>
  );
}
