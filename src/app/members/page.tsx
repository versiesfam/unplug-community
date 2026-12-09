import { redirect } from "next/navigation";
import { getDict } from "@/lib/i18n";
import { getSession, levelFor } from "@/lib/session";
import { Avatar } from "@/components/Avatar";

export default async function MembersPage({ searchParams }: PageProps<"/members">) {
  const session = await getSession();
  if (!session?.user) redirect("/login");
  const { t } = await getDict();
  const q = String((await searchParams).q ?? "").trim();
  let query = session.supabase.from("profiles")
    .select("id,full_name,avatar_url,club,province,position,points,profile_roles(role)")
    .order("full_name").limit(100);
  if (q) query = query.or(`full_name.ilike.%${q.replace(/[%,()]/g, "")}%,club.ilike.%${q.replace(/[%,()]/g, "")}%`);
  const { data: members } = await query;

  return (
    <div className="space-y-4">
      <h1 className="text-3xl">{t.members}</h1>
      <form className="max-w-md"><input name="q" defaultValue={q} className="input" placeholder={t.search} /></form>
      <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {(members ?? []).map((m) => (
          <li key={m.id} className="card flex gap-3 items-center">
            <Avatar name={m.full_name} url={m.avatar_url} size={44} />
            <div className="text-sm">
              <p className="font-semibold">{m.full_name || "—"}</p>
              <p className="text-muted capitalize">{(m.profile_roles as { role: string }[]).map((r) => r.role).join(", ")}</p>
              <p className="text-muted">{[m.club, m.province].filter(Boolean).join(" · ")}</p>
              <p className="text-xs">{t.level} {levelFor(m.points)}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
