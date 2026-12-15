import Link from "next/link";
import { notFound } from "next/navigation";
import { getDict, loc } from "@/lib/i18n";
import { requireSport } from "@/lib/sport";
import { createPost } from "../../actions";
import { joinClub, leaveClub, manageMember } from "../actions";
import { PostCard, POST_SELECT, type PostRow } from "@/components/PostCard";
import { Avatar } from "@/components/Avatar";
import { kindOf } from "@/lib/groups";
import { FixturesBoard } from "@/components/FixturesBoard";
import { ClubBadge } from "@/components/ClubBadge";
import { EmbeddedPage } from "@/components/EmbeddedPage";
import { BullsRoster } from "@/components/BullsRoster";
import { BullsBullpen, BullsCoaches } from "@/components/BullsBullpen";

/** Tabs that show a stand-alone page from /public exactly as supplied, keyed by "club/space". */
const EMBEDS: Record<string, { src: string; title: string }> = {
  "tsa/spring-2026": { src: "/leagues/tsa-clubs-spring-2026.html", title: "TSA Clubs Spring 2026" },
  "bulls-club/diamond": { src: "/clubs/bulls-club/stats/diamond.html", title: "Bulls 1 Diamond" },
  "bulls-club/leaderboard": { src: "/clubs/bulls-club/stats/diamond.html#leaders", title: "Bulls 1 Leaderboards" },
};

type Member = { profile_id: string; role: string; status: string; profile: { full_name: string; avatar_url: string | null } | null };

export default async function ClubPage({ params, searchParams }: PageProps<"/[sport]/clubs/[club]">) {
  const { sport: slug, club: clubSlug } = await params;
  const sp = await searchParams;
  const { session, sport } = await requireSport(slug);
  const { supabase, user, roles } = session;
  const { locale, t } = await getDict();
  const af = locale === "af";
  const staff = roles.includes("admin") || roles.includes("moderator");

  const { data: club } = await supabase.from("clubs").select("*").eq("sport_id", sport.id).eq("slug", clubSlug).maybeSingle();
  if (!club) notFound();
  const base = `/${slug}/clubs/${clubSlug}`;

  const [{ data: membersRaw }, { data: spaces }] = await Promise.all([
    supabase.from("club_members").select("profile_id, role, status, profile:profiles(full_name, avatar_url)")
      .eq("club_id", club.id).order("created_at"),
    supabase.from("spaces").select("*").eq("club_id", club.id).order("sort_order"),
  ]);
  const members = (membersRaw ?? []) as unknown as Member[];
  const mine = members.find((m) => m.profile_id === user!.id);
  const isIn = staff || mine?.status === "approved";
  const isLeader = staff || (mine?.status === "approved" && mine.role === "leader");

  if (!isIn) {
    return (
      <div className="card max-w-xl space-y-3">
        <h2 className="text-2xl flex items-center gap-2"><ClubBadge club={club} size={44} /> {loc(club, "name", locale)}</h2>
        <p className="text-muted">{loc(club, "description", locale)}</p>
        {mine?.status === "pending" ? (
          <p className="font-semibold">⏳ {af ? "Jou versoek wag vir 'n klubleier se goedkeuring." : "Your request is waiting for a club leader to approve it."}</p>
        ) : (
          <form action={joinClub}>
            <input type="hidden" name="club_id" value={club.id} />
            <input type="hidden" name="path" value={base} />
            <button className="btn">{club.join_policy === "open" ? (af ? "Sluit aan" : "Join") : (af ? "Vra om aan te sluit" : "Ask to join")}</button>
          </form>
        )}
      </div>
    );
  }

  const active = (spaces ?? []).find((s) => s.slug === sp.space) ?? null;
  const path = `${base}${active ? `?space=${active.slug}` : ""}`;
  const ids = active ? [active.id] : (spaces ?? []).map((s) => s.id);
  const { data } = await supabase.from("posts").select(POST_SELECT)
    .in("space_id", ids.length ? ids : ["00000000-0000-0000-0000-000000000000"])
    .order("is_pinned", { ascending: false }).order("created_at", { ascending: false }).limit(50);
  const posts = (data ?? []) as unknown as PostRow[];
  const postable = (spaces ?? []).filter((s) => isLeader || s.slug !== "announcements");
  const approved = members.filter((m) => m.status === "approved");
  const pending = members.filter((m) => m.status === "pending");

  const MemberBtn = ({ m, op, label }: { m: Member; op: string; label: string }) => (
    <form action={manageMember}>
      <input type="hidden" name="club_id" value={club.id} />
      <input type="hidden" name="profile_id" value={m.profile_id} />
      <input type="hidden" name="op" value={op} />
      <input type="hidden" name="path" value={base} />
      <button className="text-xs border rounded px-2 py-1">{label}</button>
    </form>
  );

  const embed = active ? EMBEDS[`${clubSlug}/${active.slug}`] : undefined;
  const bullsRoster = slug === "softball" && clubSlug === "bulls-club" && active?.slug === "roster";
  const bullsBullpen = slug === "softball" && clubSlug === "bulls-club" && active?.slug === "bullpen";
  const bullsCoaches = slug === "softball" && clubSlug === "bulls-club" && active?.slug === "coaches";
  const fixturesView = (club.kind === "league" && active?.slug === "fixtures") || !!embed || bullsRoster || bullsBullpen || bullsCoaches;
  const canEditResults = staff || roles.includes("organiser");

  return (
    <div className={`grid gap-6 ${fixturesView ? "md:grid-cols-[220px_1fr]" : "md:grid-cols-[220px_1fr_240px]"}`}>
      <aside className="space-y-1">
        <p className="display text-lg px-2 flex items-center gap-2"><ClubBadge club={club} size={36} /> {loc(club, "name", locale)}</p>
        <Link href={base} className={`block rounded px-2 py-1 ${!active ? "bg-ink text-white" : ""}`}>{af ? "Alles" : "All"}</Link>
        {(spaces ?? []).map((s) => (
          <Link key={s.id} href={`${base}?space=${s.slug}`}
            className={`block rounded px-2 py-1 ${active?.id === s.id ? "bg-ink text-white" : ""}`}>{loc(s, "name", locale)}</Link>
        ))}
        <Link href={`/${slug}`} className="block rounded px-2 py-1 pt-3 text-sm">← {loc(sport, "name", locale)}</Link>
      </aside>

      <section className="space-y-4 min-w-0">
        {embed && <EmbeddedPage src={embed.src} title={embed.title} />}
        {bullsRoster && <BullsRoster base={base} team={typeof sp.team === "string" ? sp.team : undefined} af={af} />}
        {bullsBullpen && <BullsBullpen af={af} />}
        {bullsCoaches && <BullsCoaches af={af} />}
        {fixturesView && !embed && !bullsRoster && !bullsBullpen && !bullsCoaches && (
          <FixturesBoard supabase={supabase} clubId={club.id} base={base}
            season={typeof sp.season === "string" ? sp.season : undefined} canManage={staff} div={typeof sp.div === "string" ? sp.div : undefined}
            age={typeof sp.age === "string" ? sp.age : undefined} canEdit={canEditResults} locale={locale} />
        )}
        {fixturesView && <h3 className="text-lg pt-2">{af ? "Plasings" : "Posts"}</h3>}
        {postable.length > 0 && (active?.slug !== "announcements" || isLeader) && (
          <form action={createPost} className="card space-y-2">
            <input type="hidden" name="path" value={path} />
            <input name="title" className="input" placeholder={t.title} />
            <textarea name="body" className="input min-h-24" placeholder={t.newPost} required />
            <div className="flex flex-wrap gap-2 items-center">
              <select name="space_id" className="input !w-auto" defaultValue={active?.id ?? postable.find((s) => s.slug === "general")?.id}>
                {postable.map((s) => <option key={s.id} value={s.id}>{loc(s, "name", locale)}</option>)}
              </select>
              <input name="video_url" className="input !w-auto flex-1" placeholder="https://youtube.com/..." />
              <button className="btn">{t.post}</button>
            </div>
          </form>
        )}
        {posts.length === 0 && <p className="text-muted">{t.noPosts}</p>}
        {posts.map((p) => (
          <PostCard key={p.id} post={p} t={t} sport={slug} me={user!.id} path={path} staff={staff} locale={locale} />
        ))}
      </section>

      <aside className={`space-y-4 ${fixturesView ? "md:col-start-2" : ""}`}>
        {isLeader && pending.length > 0 && (
          <div className="card space-y-2">
            <h3 className="font-semibold">{af ? "Wag vir goedkeuring" : "Waiting for approval"} ({pending.length})</h3>
            {pending.map((m) => (
              <div key={m.profile_id} className="flex flex-wrap items-center gap-2">
                <Avatar name={m.profile?.full_name ?? ""} url={m.profile?.avatar_url} size={24} />
                <span className="flex-1 text-sm">{m.profile?.full_name}</span>
                <MemberBtn m={m} op="approve" label={af ? "Keur goed" : "Approve"} />
                <MemberBtn m={m} op="remove" label={af ? "Weier" : "Decline"} />
              </div>
            ))}
          </div>
        )}
        <div className="card space-y-2">
          <h3 className="font-semibold">{t.members} ({approved.length})</h3>
          {approved.map((m) => (
            <div key={m.profile_id} className="flex flex-wrap items-center gap-2">
              <Avatar name={m.profile?.full_name ?? ""} url={m.profile?.avatar_url} size={24} />
              <span className="flex-1 text-sm">{m.profile?.full_name}{m.role === "leader" && " ⭐"}</span>
              {isLeader && m.profile_id !== user!.id && (
                m.role === "leader"
                  ? <MemberBtn m={m} op="member" label={af ? "Lid" : "Make member"} />
                  : <MemberBtn m={m} op="leader" label={af ? "Leier" : "Make leader"} />
              )}
            </div>
          ))}
          {mine && (
            <form action={leaveClub} className="pt-2">
              <input type="hidden" name="club_id" value={club.id} />
              <input type="hidden" name="path" value={`/${slug}/${kindOf(club.kind).path}`} />
              <button className="text-xs text-maroon underline">{af ? `Verlaat ${kindOf(club.kind).one.af}` : `Leave ${kindOf(club.kind).one.en}`}</button>
            </form>
          )}
        </div>
      </aside>
    </div>
  );
}
