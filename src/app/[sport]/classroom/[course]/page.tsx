import Link from "next/link";
import { notFound } from "next/navigation";
import { getDict, loc, rand } from "@/lib/i18n";
import { requireSport } from "@/lib/sport";

export default async function CoursePage({ params }: PageProps<"/[sport]/classroom/[course]">) {
  const { sport: slug, course: courseSlug } = await params;
  const { session } = await requireSport(slug);
  const { supabase, user } = session;
  const { locale, t } = await getDict();
  const { data: course } = await supabase.from("courses")
    .select("*, product:products(id,code,price_cents), modules(id,title_en,title_af,sort_order,lessons:lesson_outline(id,title_en,title_af,is_free_preview,sort_order))")
    .eq("slug", courseSlug).maybeSingle();
  if (!course) notFound();
  const { data: canAccess } = await supabase.rpc("can_access_course", { c: course.id });
  const { data: done } = await supabase.from("lesson_progress").select("lesson_id").eq("profile_id", user!.id);
  const doneSet = new Set((done ?? []).map((d) => d.lesson_id));
  type L = { id: string; title_en: string; title_af: string; is_free_preview: boolean; sort_order: number };
  type M = { id: string; title_en: string; title_af: string; sort_order: number; lessons: L[] };
  const modules = (course.modules as M[]).sort((a, b) => a.sort_order - b.sort_order);
  const product = course.product as { code: string; price_cents: number } | null;

  return (
    <div className="max-w-3xl space-y-4">
      <h2 className="text-3xl">{loc(course, "title", locale)}</h2>
      <p className="text-muted">{loc(course, "summary", locale)}</p>
      {!canAccess && (
        <div className="card flex flex-wrap items-center gap-3">
          <span className="flex-1">{t.lockedBody}</span>
          {product ? (
            <Link href={`/membership?product=${product.code}`} className="btn">{t.buy} · {rand(product.price_cents)}</Link>
          ) : (
            <Link href="/membership" className="btn">{t.upgrade}</Link>
          )}
        </div>
      )}
      {modules.length === 0 && (
        <p className="text-muted">{locale === "af" ? "Lesse word binnekort bygevoeg." : "Lessons are being added soon."}</p>
      )}
      {modules.map((m) => (
        <section key={m.id} className="card">
          <h3 className="text-lg mb-2">{loc(m, "title", locale)}</h3>
          <ol className="space-y-1">
            {m.lessons.sort((a, b) => a.sort_order - b.sort_order).map((l) => {
              const open = canAccess || l.is_free_preview;
              return (
                <li key={l.id} className="flex items-center gap-2">
                  <span aria-hidden>{doneSet.has(l.id) ? "✅" : open ? "▶" : "🔒"}</span>
                  {open ? (
                    <Link href={`/${slug}/classroom/${courseSlug}/${l.id}`}>{loc(l, "title", locale)}</Link>
                  ) : (
                    <span className="text-muted">{loc(l, "title", locale)}</span>
                  )}
                  {l.is_free_preview && !canAccess && (
                    <span className="text-xs bg-grass text-white rounded px-1">{t.freePreview}</span>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
