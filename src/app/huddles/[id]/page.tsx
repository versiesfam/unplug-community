import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getDict } from "@/lib/i18n";
import { getSession } from "@/lib/session";
import { Avatar } from "@/components/Avatar";
import { EventList, type EventRow } from "@/components/EventList";
import { createEvent } from "@/app/[sport]/actions";
import { approveMember, leaveHuddle, postHuddleMessage, markAttendance } from "../actions";

export default async function HuddlePage({ params }: PageProps<"/huddles/[id]">) {
  const { id } = await params;
  const session = await getSession();
  if (!session?.user) redirect("/login");
  const { supabase, user } = session;
  const { locale, t } = await getDict();
  const { data: allowed } = await supabase.rpc("is_huddle_member", { h: id });
  if (!allowed) redirect("/huddles");
  const { data: h } = await supabase.from("huddles").select("*").eq("id", id).maybeSingle();
  if (!h) notFound();
  const isLeader = h.leader_id === user!.id || session.roles.includes("admin");

  const [{ data: members }, { data: messages }, { data: events }, { data: past }] = await Promise.all([
    supabase.from("huddle_members").select("status, profile:profiles(id,full_name,avatar_url)").eq("huddle_id", id),
    supabase.from("huddle_messages").select("id,body,created_at,author:profiles(full_name,avatar_url)")
      .eq("huddle_id", id).order("created_at", { ascending: false }).limit(50),
    supabase.from("events").select("id,title,description,location,meeting_url,starts_at,members_only,event_rsvps(profile_id,status)")
      .eq("huddle_id", id).gte("starts_at", new Date().toISOString()).order("starts_at").limit(4),
    supabase.from("events").select("id,title,starts_at,huddle_attendance(profile_id)")
      .eq("huddle_id", id).lt("starts_at", new Date().toISOString()).order("starts_at", { ascending: false }).limit(1),
  ]);
  type P = { id: string; full_name: string; avatar_url: string | null };
  const list = (members ?? []).map((m) => ({ status: m.status, p: m.profile as unknown as P }));
  const path = `/huddles/${id}`;
  const lastEvent = past?.[0];
  const present = new Set(((lastEvent?.huddle_attendance ?? []) as { profile_id: string }[]).map((a) => a.profile_id));

  return (
    <div className="grid lg:grid-cols-[1fr_300px] gap-6">
      <section className="space-y-4">
        <Link href="/huddles">← {t.huddles}</Link>
        <h1 className="text-3xl">{h.name}</h1>
        <p className="text-muted">{h.focus}</p>
        <div className="flex gap-2">
          {h.meeting_url && <a href={h.meeting_url} className="btn" target="_blank" rel="noreferrer">🔗 Join call</a>}
          {h.study_guide_url && <a href={h.study_guide_url} className="btn btn-ghost" target="_blank" rel="noreferrer">📖 Study guide</a>}
        </div>
        <h2 className="text-xl">{t.upcoming}</h2>
        <EventList events={(events ?? []) as EventRow[]} me={user!.id} path={path} t={t} locale={locale} />
        <form action={postHuddleMessage} className="flex gap-2">
          <input type="hidden" name="huddle_id" value={id} />
          <input name="body" className="input" placeholder={t.newPost} required />
          <button className="btn">{t.post}</button>
        </form>
        <ul className="space-y-2">
          {(messages ?? []).map((m) => {
            const a = m.author as unknown as P;
            return (
              <li key={m.id} className="card !py-2 flex gap-2">
                <Avatar name={a?.full_name ?? ""} url={a?.avatar_url} size={28} />
                <div><b className="text-sm">{a?.full_name}</b><p className="whitespace-pre-wrap">{m.body}</p></div>
              </li>
            );
          })}
        </ul>
      </section>

      <aside className="space-y-4">
        <div className="card">
          <h3 className="text-lg mb-2">{t.members}</h3>
          <ul className="space-y-2">
            {list.map(({ status, p }) => (
              <li key={p.id} className="flex items-center gap-2 text-sm">
                <Avatar name={p.full_name} url={p.avatar_url} size={24} />
                <span className="flex-1">{p.full_name}</span>
                {status === "requested" && isLeader && (
                  <form action={approveMember}>
                    <input type="hidden" name="huddle_id" value={id} />
                    <input type="hidden" name="profile_id" value={p.id} />
                    <button className="text-grass font-semibold">✓</button>
                  </form>
                )}
                {status === "requested" && !isLeader && <span className="text-muted">…</span>}
              </li>
            ))}
          </ul>
          {!isLeader && (
            <form action={leaveHuddle} className="mt-3">
              <input type="hidden" name="huddle_id" value={id} />
              <button className="text-sm underline">{t.leave}</button>
            </form>
          )}
        </div>

        {isLeader && lastEvent && (
          <form action={markAttendance} className="card space-y-1 text-sm">
            <h3 className="text-lg">Attendance: {new Date(lastEvent.starts_at).toLocaleDateString("en-ZA")}</h3>
            <input type="hidden" name="event_id" value={lastEvent.id} />
            <input type="hidden" name="huddle_id" value={id} />
            {list.filter((m) => m.status === "member").map(({ p }) => (
              <label key={p.id} className="flex gap-2">
                <input type="checkbox" name="present" value={p.id} defaultChecked={present.has(p.id)} /> {p.full_name}
              </label>
            ))}
            <button className="btn mt-2">{t.save}</button>
          </form>
        )}

        {isLeader && (
          <form action={createEvent} className="card space-y-2">
            <h3 className="text-lg">{t.addEvent}</h3>
            <input type="hidden" name="huddle_id" value={id} />
            <input type="hidden" name="path" value={path} />
            <input type="hidden" name="meeting_url" value={h.meeting_url ?? ""} />
            <input name="title" className="input" defaultValue={h.name} required />
            <input name="starts_at" type="datetime-local" className="input" required />
            <button className="btn w-full">{t.addEvent}</button>
          </form>
        )}
      </aside>
    </div>
  );
}
