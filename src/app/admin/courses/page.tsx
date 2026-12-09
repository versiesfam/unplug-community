import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { createCourse } from "./actions";

export default async function AdminCourses() {
  const session = await getSession();
  if (!session?.user || !session.roles.includes("admin")) redirect("/");
  const db = session.supabase;
  const [{ data: courses }, { data: sports }] = await Promise.all([
    db.from("courses").select("id, title_en, is_published, sport:sports(name_en), product:products(name_en), modules(lessons:lesson_outline(id))").order("sort_order"),
    db.from("sports").select("id, name_en").order("sort_order"),
  ]);

  return (
    <div className="space-y-6">
      <Link href="/admin">← Admin</Link>
      <h1 className="text-3xl">Courses</h1>
      <p className="text-muted">Pick a course to add modules, lessons, videos and PDFs.</p>

      <ul className="grid sm:grid-cols-2 gap-4">
        {(courses ?? []).map((c) => {
          const lessons = (c.modules as { lessons: unknown[] }[]).reduce((n, m) => n + m.lessons.length, 0);
          const sport = (c.sport as unknown as { name_en: string } | null)?.name_en ?? "All sports";
          const product = (c.product as unknown as { name_en: string } | null)?.name_en ?? "Included with membership";
          return (
            <li key={c.id}>
              <Link href={`/admin/courses/${c.id}`} className="card block no-underline hover:border-maroon space-y-1">
                <b className="text-lg">{c.title_en}</b>
                <p className="text-sm text-muted">{sport} · {product}</p>
                <p className="text-sm">
                  {c.modules.length} modules · {lessons} lessons ·{" "}
                  {c.is_published ? <span className="text-grass font-semibold">Published</span> : <span className="text-maroon font-semibold">Draft (hidden)</span>}
                </p>
              </Link>
            </li>
          );
        })}
      </ul>

      <section className="card">
        <h2 className="text-xl mb-2">New course</h2>
        <form action={createCourse} className="grid sm:grid-cols-3 gap-2">
          <input name="title_en" className="input" placeholder="Title (English)" required />
          <input name="title_af" className="input" placeholder="Titel (Afrikaans)" />
          <select name="sport_id" className="input" defaultValue="">
            <option value="">All sports</option>
            {(sports ?? []).map((s) => <option key={s.id} value={s.id}>{s.name_en}</option>)}
          </select>
          <button className="btn sm:col-span-3 justify-self-start">Create course</button>
        </form>
      </section>
    </div>
  );
}
