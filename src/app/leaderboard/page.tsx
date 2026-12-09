import { redirect } from "next/navigation";
import { getDict } from "@/lib/i18n";
import { getSession, levelFor } from "@/lib/session";
import { Avatar } from "@/components/Avatar";

export default async function Leaderboard() {
  const session = await getSession();
  if (!session?.user) redirect("/login");
  const { t } = await getDict();
  const { data: top } = await session.supabase.from("profiles")
    .select("id,full_name,avatar_url,points").order("points", { ascending: false }).limit(25);
  const mine = session.profile?.points ?? 0;

  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-3xl">{t.leaderboard}</h1>
      <p className="card">
        {t.level} <b>{levelFor(mine)}</b> · {mine} {t.points}
      </p>
      <ol className="card divide-y divide-line">
        {(top ?? []).map((p, i) => (
          <li key={p.id} className="flex items-center gap-3 py-2">
            <span className="w-6 text-right font-semibold">{i + 1}</span>
            <Avatar name={p.full_name} url={p.avatar_url} size={32} />
            <span className="flex-1">{p.full_name}</span>
            <span className="text-xs bg-ink text-white rounded px-1">{t.level} {levelFor(p.points)}</span>
            <span className="w-20 text-right text-sm">{p.points} {t.points}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
