import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import {
  updateCourse, deleteCourse, addModule, updateModule, deleteModule, addLesson, move,
} from "../actions";

type Lesson = { id: string; title_en: string; sort_order: number; is_free_preview: boolean; video_url: string | null; pdf_url: string | null };
type Mod = { id: string; title_en: string; title_af: string; sort_order: number; lessons: Lesson[] };

function MoveButtons({ table, id, courseId }: { table: string; id: string; courseId: string }) {
  return (
    <span className="inline-flex gap-1">
      {(["up", "down"] as const).map((dir) => (
        <form key={dir} action={move}>
          <input type="hidden" name="table" value={table} />
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="dir" value={dir} />
          <input type="hidden" name="course_id" value={courseId} />
          <button className="text-xs border rounded px-2 py-1" aria-label={`Move ${dir}`}>{dir === "up" ? "↑" : "↓"}</button>
        </form>
      ))}
    </span>
  );
}

export default async function AdminCourse({ params }: PageProps<"/admin/courses/[id]">) {
  const { id } = await params;
  const session = await getSession();
  if (!session?.user || !session.roles.includes("admin")) redirect("/");
  const db = session.supabase;
  const [{ data: course }, { data: sports }, { data: products }] = await Promise.all([
    db.from("courses").select("*, modules(id, title_en, title_af, sort_order, lessons(id, title_en, sort_order, is_free_preview, video_url, pdf_url))")
      .eq("id", id).maybeSingle(),
    db.from("sports").select("id, slug, name_en").order("sort_order"),
    db.from("products").select("id, name_en, price_cents").eq("kind", "course"),
  ]);
  if (!course) notFound();
  const modules = ((course.modules ?? []) as Mod[]).sort((a, b) => a.sort_order - b.sort_order);
  modules.forEach((m) => m.lessons.sort((a, b) => a.sort_order - b.sort_order));
  const previewSport = sports?.find((s) => s.id === course.sport_id)?.slug ?? sports?.[0]?.slug;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-4 justify-between">
        <Link href="/admin/courses">← Courses</Link>
        {previewSport && <Link href={`/${previewSport}/classroom/${course.slug}`}>View as member →</Link>}
      </div>
      <h1 className="text-3xl">{course.title_en}</h1>

      <details className="card" open={!course.is_published}>
        <summary className="text-xl font-semibold cursor-pointer">Course details</summary>
        <form action={updateCourse} className="grid sm:grid-cols-2 gap-3 mt-3">
          <input type="hidden" name="id" value={course.id} />
          <label className="space-y-1"><span className="text-sm">Title (English)</span>
            <input name="title_en" className="input" defaultValue={course.title_en} required /></label>
          <label className="space-y-1"><span className="text-sm">Titel (Afrikaans)</span>
            <input name="title_af" className="input" defaultValue={course.title_af} /></label>
          <label className="space-y-1"><span className="text-sm">Summary (English)</span>
            <textarea name="summary_en" rows={3} className="input" defaultValue={course.summary_en ?? ""} /></label>
          <label className="space-y-1"><span className="text-sm">Opsomming (Afrikaans)</span>
            <textarea name="summary_af" rows={3} className="input" defaultValue={course.summary_af ?? ""} /></label>
          <label className="space-y-1"><span className="text-sm">Sport</span>
            <select name="sport_id" className="input" defaultValue={course.sport_id ?? ""}>
              <option value="">All sports</option>
              {(sports ?? []).map((s) => <option key={s.id} value={s.id}>{s.name_en}</option>)}
            </select></label>
          <label className="space-y-1"><span className="text-sm">Who can open it</span>
            <select name="product_id" className="input" defaultValue={course.product_id ?? ""}>
              <option value="">Included with membership</option>
              {(products ?? []).map((p) => <option key={p.id} value={p.id}>Sold separately: {p.name_en} (R{p.price_cents / 100})</option>)}
            </select></label>
          <label className="space-y-1"><span className="text-sm">Web address (slug)</span>
            <input name="slug" className="input" defaultValue={course.slug} /></label>
          <label className="flex items-center gap-2 self-end pb-2">
            <input type="checkbox" name="is_published" defaultChecked={course.is_published} />
            Published (visible in the Classroom)
          </label>
          <button className="btn justify-self-start">Save course</button>
        </form>
      </details>

      <section className="space-y-4">
        <h2 className="text-2xl">Modules and lessons</h2>
        {!modules.length && <p className="text-muted">No modules yet. Add the first one below.</p>}
        {modules.map((m, mi) => (
          <div key={m.id} className="card space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <b className="text-lg flex-1">{mi + 1}. {m.title_en}</b>
              <MoveButtons table="modules" id={m.id} courseId={course.id} />
            </div>
            <ol className="divide-y divide-line">
              {m.lessons.map((l, li) => (
                <li key={l.id} className="py-2 flex flex-wrap items-center gap-2">
                  <Link href={`/admin/courses/${course.id}/lesson/${l.id}`} className="flex-1">
                    {mi + 1}.{li + 1} {l.title_en}
                  </Link>
                  <span className="text-sm text-muted">
                    {l.video_url ? "🎬" : ""}{l.pdf_url ? " 📄" : ""}{l.is_free_preview ? " · free preview" : ""}
                  </span>
                  <MoveButtons table="lessons" id={l.id} courseId={course.id} />
                </li>
              ))}
            </ol>
            <form action={addLesson} className="flex flex-wrap gap-2">
              <input type="hidden" name="module_id" value={m.id} />
              <input type="hidden" name="course_id" value={course.id} />
              <input name="title_en" className="input !w-auto flex-1" placeholder="New lesson title" required />
              <button className="btn">Add lesson</button>
            </form>
            <details>
              <summary className="text-sm cursor-pointer text-muted">Rename or delete module</summary>
              <form action={updateModule} className="flex flex-wrap gap-2 mt-2">
                <input type="hidden" name="id" value={m.id} />
                <input type="hidden" name="course_id" value={course.id} />
                <input name="title_en" className="input !w-auto" defaultValue={m.title_en} required />
                <input name="title_af" className="input !w-auto" defaultValue={m.title_af} />
                <button className="btn btn-ghost">Save</button>
              </form>
              <form action={deleteModule} className="mt-2">
                <input type="hidden" name="id" value={m.id} />
                <input type="hidden" name="course_id" value={course.id} />
                <button className="text-sm text-maroon underline">Delete this module and its {m.lessons.length} lessons</button>
              </form>
            </details>
          </div>
        ))}

        <form action={addModule} className="card flex flex-wrap gap-2">
          <input type="hidden" name="course_id" value={course.id} />
          <input name="title_en" className="input !w-auto flex-1" placeholder="New module title (English)" required />
          <input name="title_af" className="input !w-auto flex-1" placeholder="Moduletitel (Afrikaans)" />
          <button className="btn">Add module</button>
        </form>
      </section>

      <details className="card">
        <summary className="cursor-pointer text-maroon font-semibold">Delete course</summary>
        <form action={deleteCourse} className="flex flex-wrap gap-2 mt-2">
          <input type="hidden" name="id" value={course.id} />
          <input name="confirm" className="input !w-auto" placeholder="Type DELETE" required />
          <button className="btn">Delete course permanently</button>
        </form>
      </details>
    </div>
  );
}
