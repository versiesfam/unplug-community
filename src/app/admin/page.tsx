import Link from "next/link";
import { redirect } from "next/navigation";
import { getDict, rand } from "@/lib/i18n";
import { getSession } from "@/lib/session";
import { confirmEft, addSport, setRole } from "./actions";

const ROLES = ["player", "parent", "coach", "umpire", "scorer", "organiser", "moderator", "admin"];

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  const session = await getSession();
  if (!session?.user || !session.roles.includes("admin")) redirect("/");
  const { t } = await getDict();
  const q = String((await searchParams).q ?? "").replace(/[%,()]/g, "").trim();
  const db = session.supabase;
  const [{ data: pending }, { data: sports }, { data: people }] = await Promise.all([
    db.from("payments").select("id, reference, amount_cents, created_at, profile:profiles(full_name), product:products(name_en)")
      .eq("method", "eft").eq("status", "pending").order("created_at"),
    db.from("sports").select("*").order("sort_order"),
    q ? db.from("profiles").select("id, full_name, profile_roles(role)").ilike("full_name", `%${q}%`).limit(20)
      : Promise.resolve({ data: [] as { id: string; full_name: string; profile_roles: { role: string }[] }[] }),
  ]);

  return (
    <div className="space-y-8">
      <h1 className="text-3xl">{t.admin}</h1>

      <Link href="/admin/courses" className="card block no-underline hover:border-maroon">
        <b className="text-xl">📚 Courses and lessons</b>
        <p className="text-muted">Add modules, lessons, videos and PDFs for 3D Coaching, the Umpire course and more.</p>
      </Link>

      <section className="card">
        <h2 className="text-xl mb-2">{t.approveEft}</h2>
        {!pending?.length && <p className="text-muted">—</p>}
        <ul className="divide-y divide-line">
          {(pending ?? []).map((p) => (
            <li key={p.id} className="py-2 flex flex-wrap gap-3 items-center">
              <b className="w-28">{p.reference}</b>
              <span className="flex-1">{(p.profile as unknown as { full_name: string })?.full_name} · {(p.product as unknown as { name_en: string })?.name_en}</span>
              <span>{rand(p.amount_cents)}</span>
              <form action={confirmEft}>
                <input type="hidden" name="payment_id" value={p.id} />
                <button className="btn">{t.confirm}</button>
              </form>
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h2 className="text-xl mb-2">{t.members} · roles</h2>
        <form className="mb-3"><input name="q" defaultValue={q} className="input max-w-sm" placeholder={t.search} /></form>
        <ul className="space-y-2">
          {(people ?? []).map((p) => {
            const has = new Set((p.profile_roles as { role: string }[]).map((r) => r.role));
            return (
              <li key={p.id} className="flex flex-wrap gap-2 items-center">
                <b className="w-48">{p.full_name}</b>
                {ROLES.map((r) => (
                  <form key={r} action={setRole}>
                    <input type="hidden" name="profile_id" value={p.id} />
                    <input type="hidden" name="role" value={r} />
                    <input type="hidden" name="op" value={has.has(r) ? "remove" : "add"} />
                    <button className={`text-xs rounded px-2 py-1 border ${has.has(r) ? "bg-ink text-white" : ""}`}>{r}</button>
                  </form>
                ))}
              </li>
            );
          })}
        </ul>
      </section>

      <section className="card">
        <h2 className="text-xl mb-2">{t.addSport}</h2>
        <p className="text-sm text-muted mb-2">{(sports ?? []).map((s) => s.name_en).join(" · ")}</p>
        <form action={addSport} className="flex flex-wrap gap-2">
          <input name="name_en" className="input !w-auto" placeholder="Name (English)" required />
          <input name="name_af" className="input !w-auto" placeholder="Naam (Afrikaans)" />
          <button className="btn">{t.addSport}</button>
        </form>
      </section>
    </div>
  );
}
