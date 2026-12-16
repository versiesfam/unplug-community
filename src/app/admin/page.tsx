import Link from "next/link";
import { kindOf } from "@/lib/groups";
import { redirect } from "next/navigation";
import { getDict, rand } from "@/lib/i18n";
import { getSession } from "@/lib/session";
import { confirmEft, addSport, setRole, addClub, resendConsentEmail } from "./actions";

const ROLES = ["player", "parent", "coach", "umpire", "scorer", "organiser", "moderator", "admin"];

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  const session = await getSession();
  if (!session?.user || !session.roles.includes("admin")) redirect("/");
  const { t } = await getDict();
  const sp = await searchParams;
  const q = String(sp.q ?? "").replace(/[%,()]/g, "").trim();
  const mailResult = typeof sp.mail === "string" ? sp.mail : "";
  const db = session.supabase;
  const [{ data: pending }, { data: sports }, { data: people }, { data: clubs }, { data: consents }] = await Promise.all([
    db.from("payments").select("id, reference, amount_cents, created_at, profile:profiles(full_name), product:products(name_en)")
      .eq("method", "eft").eq("status", "pending").order("created_at"),
    db.from("sports").select("*").order("sort_order"),
    q ? db.from("profiles").select("id, full_name, profile_roles(role)").ilike("full_name", `%${q}%`).limit(20)
      : Promise.resolve({ data: [] as { id: string; full_name: string; profile_roles: { role: string }[] }[] }),
    db.from("clubs").select("slug, name_en, kind, sport:sports(slug, name_en), club_members(status)").order("sort_order"),
    db.from("guardian_requests").select("id, child_name, parent_name, parent_email, parent_id, created_at")
      .eq("status", "pending").order("created_at"),
  ]);

  return (
    <div className="space-y-8">
      <h1 className="text-3xl">{t.admin}</h1>

      <Link href="/admin/courses" className="card block no-underline hover:border-maroon">
        <b className="text-xl">📚 Courses and lessons</b>
        <p className="text-muted">Add modules, lessons, videos and PDFs for 3D Coaching, the Umpire course and more.</p>
      </Link>

      <Link href="/admin/directory" className="card block no-underline hover:border-maroon">
        <b className="text-xl">📒 Directory</b>
        <p className="text-muted">Add and edit the public softball directory: clubs, leagues, schools, venues and associations.</p>
      </Link>

      <Link href="/admin/resources" className="card block no-underline hover:border-maroon">
        <b className="text-xl">📥 Resources</b>
        <p className="text-muted">Upload PDFs, videos, Word, Excel and PowerPoint files and images for Free Resources and Member Resources.</p>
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
        <h2 className="text-xl mb-2">Under-18 members waiting for a parent</h2>
        {mailResult === "ok" && <p className="text-grass mb-2">Email sent.</p>}
        {mailResult && mailResult !== "ok" && <p className="text-maroon mb-2">Email not sent: {mailResult}</p>}
        {!consents?.length && <p className="text-muted">—</p>}
        <ul className="divide-y divide-line">
          {(consents ?? []).map((c) => (
            <li key={c.id} className="py-2 flex flex-wrap gap-3 items-center">
              <b className="w-48">{c.child_name}</b>
              <span className="flex-1 text-sm">{c.parent_name} · {c.parent_email} {c.parent_id ? "(has an account)" : "(no account yet)"} · {String(c.created_at).slice(0, 10)}</span>
              <form action={resendConsentEmail}>
                <input type="hidden" name="request_id" value={c.id} />
                <button className="btn btn-ghost !py-1">Resend email</button>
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

      <section className="card space-y-3">
        <h2 className="text-xl">Clubs, academies and leagues</h2>
        <ul className="space-y-1">
          {(clubs ?? []).map((c) => {
            const sp = c.sport as unknown as { slug: string; name_en: string };
            const waiting = (c.club_members as { status: string }[]).filter((m) => m.status === "pending").length;
            return (
              <li key={`${sp.slug}-${c.slug}`}>
                <Link href={`/${sp.slug}/clubs/${c.slug}`}>{kindOf(c.kind).icon} {c.name_en}</Link>{" "}
                <span className="text-sm text-muted">({sp.name_en}){waiting > 0 && ` · ${waiting} waiting for approval`}</span>
              </li>
            );
          })}
        </ul>
        <p className="text-sm text-muted">To make someone a leader: they ask to join, then open the club and click Approve, then Make leader.</p>
        <form action={addClub} className="flex flex-wrap gap-2">
          <select name="sport_id" className="input !w-auto" required>
            {(sports ?? []).map((s) => <option key={s.id} value={s.id}>{s.name_en}</option>)}
          </select>
          <select name="kind" className="input !w-auto" defaultValue="club">
            <option value="club">Club</option>
            <option value="academy">Academy</option>
            <option value="league">League</option>
          </select>
          <input name="name_en" className="input !w-auto" placeholder="Name (English)" required />
          <input name="name_af" className="input !w-auto" placeholder="Naam (Afrikaans)" />
          <input name="description_en" className="input !w-auto flex-1" placeholder="Short description" />
          <select name="join_policy" className="input !w-auto" defaultValue="approval">
            <option value="approval">Leader approves new members</option>
            <option value="open">Anyone can join</option>
          </select>
          <button className="btn">Add</button>
        </form>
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
