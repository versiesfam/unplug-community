import Link from "next/link";
import { redirect } from "next/navigation";
import { getDict } from "@/lib/i18n";
import { getSession } from "@/lib/session";
import { requestJoin, createHuddle } from "./actions";

const DAYS = {
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  af: ["Sondag", "Maandag", "Dinsdag", "Woensdag", "Donderdag", "Vrydag", "Saterdag"],
};

export default async function HuddlesPage() {
  const session = await getSession();
  if (!session?.user) redirect("/login");
  const { supabase, user, roles } = session;
  const { locale, t } = await getDict();
  const staff = roles.includes("admin") || roles.includes("moderator");
  const { data: huddles } = await supabase.from("huddles")
    .select("*, leader:profiles!huddles_leader_id_fkey(full_name), huddle_members(profile_id,status)")
    .order("weekday");

  return (
    <div className="space-y-6">
      <div>
        <Link href="/ministry">← Unplug {locale === "af" ? "Bediening" : "Ministry"}</Link>
        <h1 className="text-3xl">✝ {t.huddles}</h1>
        <p className="text-muted max-w-prose mt-2">{t.huddleIntro}</p>
        <p className="text-sm mt-1 italic">Philippians 4:12–13</p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {(huddles ?? []).map((h) => {
          const members = (h.huddle_members as { profile_id: string; status: string }[]);
          const mine = members.find((m) => m.profile_id === user!.id);
          const count = members.filter((m) => m.status === "member").length;
          const isLeader = h.leader_id === user!.id;
          return (
            <div key={h.id} className="card space-y-2">
              <h2 className="text-xl">{h.name}</h2>
              <p className="text-sm text-muted">{h.focus}</p>
              <p className="text-sm">
                {t.weekly}: {h.weekday != null ? DAYS[locale][h.weekday] : "—"} {h.meet_time?.slice(0, 5)} ·{" "}
                {(h.leader as { full_name: string } | null)?.full_name}
              </p>
              <p className="text-sm">{Math.max(h.max_members - count, 0)} {t.spots}</p>
              {mine?.status === "member" || isLeader || staff ? (
                <Link href={`/huddles/${h.id}`} className="btn">{t.continue}</Link>
              ) : mine ? (
                <span className="btn btn-ghost">{t.requested}</span>
              ) : (
                <form action={requestJoin}>
                  <input type="hidden" name="huddle_id" value={h.id} />
                  <button className="btn" disabled={!h.is_open || count >= h.max_members}>{t.joinHuddle}</button>
                </form>
              )}
            </div>
          );
        })}
      </div>

      {staff && (
        <form action={createHuddle} className="card max-w-xl grid sm:grid-cols-2 gap-2">
          <h3 className="text-lg sm:col-span-2">New huddle</h3>
          <input name="name" className="input sm:col-span-2" placeholder="Name" required />
          <input name="focus" className="input sm:col-span-2" placeholder="Focus" />
          <select name="weekday" className="input" defaultValue="2">
            {DAYS[locale].map((d, i) => <option key={d} value={i}>{d}</option>)}
          </select>
          <input name="meet_time" type="time" className="input" defaultValue="19:00" />
          <input name="meeting_url" className="input sm:col-span-2" placeholder="Video call link" />
          <input name="study_guide_url" className="input sm:col-span-2" placeholder="Study guide link" />
          <input name="max_members" type="number" className="input" defaultValue={10} min={2} max={50} />
          <button className="btn">Create</button>
        </form>
      )}
    </div>
  );
}
