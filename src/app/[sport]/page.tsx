import { MinistryLogo } from "@/components/MinistryLogo";
import Link from "next/link";
import { getDict, loc } from "@/lib/i18n";
import { requireSport } from "@/lib/sport";
import { createPost } from "./actions";
import { PostCard, POST_SELECT, type PostRow } from "@/components/PostCard";
import { Locked } from "@/components/Locked";
import { ClubBadge } from "@/components/ClubBadge";

export default async function SportFeed({ params, searchParams }: PageProps<"/[sport]">) {
  const { sport: slug } = await params;
  const sp = await searchParams;
  const { session, sport } = await requireSport(slug);
  const { supabase, user, roles, isMember } = session;
  const { locale, t } = await getDict();
  const staff = roles.includes("admin") || roles.includes("moderator");

  const [{ data: spaces }, { data: clubs }] = await Promise.all([
    supabase.from("spaces").select("*").is("club_id", null)
      .or(`sport_id.eq.${sport.id},sport_id.is.null`).order("sort_order"),
    supabase.from("clubs").select("slug, name_en, name_af, kind, logo_url").eq("sport_id", sport.id).order("sort_order"),
  ]);
  const visible = (spaces ?? []).filter((s) =>
    staff || !s.roles || (s.roles as string[]).some((r) => roles.includes(r)));
  const active = visible.find((s) => s.slug === sp.space) ?? null;
  const path = `/${slug}${active ? `?space=${active.slug}` : ""}`;
  const lockedSpace = active?.members_only && !isMember && !staff;

  let posts: PostRow[] = [];
  if (!lockedSpace) {
    const ids = active ? [active.id] : visible.filter((s) => s.sport_id && (!s.members_only || isMember || staff)).map((s) => s.id);
    const { data } = await supabase.from("posts").select(POST_SELECT)
      .in("space_id", ids.length ? ids : ["00000000-0000-0000-0000-000000000000"])
      .order("is_pinned", { ascending: false }).order("created_at", { ascending: false }).limit(50);
    posts = (data ?? []) as unknown as PostRow[];
  }
  const postable = active
    ? [active]
    : visible.filter((s) => s.sport_id && s.slug !== "announcements" && (!s.members_only || isMember));

  return (
    <div className="grid md:grid-cols-[220px_1fr] gap-6">
      <aside className="space-y-1">
        <Link href={`/${slug}`} className={`block rounded px-2 py-1 ${!active ? "bg-ink text-white" : ""}`}>
          {locale === "af" ? "Alles" : "All"}
        </Link>
        {visible.filter((s) => s.sport_id).map((s) => (
          <Link key={s.id} href={`/${slug}?space=${s.slug}`}
            className={`block rounded px-2 py-1 ${active?.id === s.id ? "bg-ink text-white" : ""}`}>
            {loc(s, "name", locale)} {s.members_only && "🔒"}
          </Link>
        ))}
        <Link href="/ministry" className="flex items-center gap-1 rounded px-2 py-1"><MinistryLogo size={20} /> Unplug {locale === "af" ? "Bediening" : "Ministry"}</Link>
        {([["club", "Clubs", "Klubs"], ["academy", "Academies", "Akademies"], ["league", "Leagues", "Ligas"]] as const).map(([kind, en, afName]) => {
          const list = (clubs ?? []).filter((c) => c.kind === kind);
          if (!list.length) return null;
          return (
            <div key={kind}>
              <p className="pt-3 px-2 text-xs uppercase tracking-wide text-muted">{locale === "af" ? afName : en}</p>
              {list.map((c) => (
                <Link key={c.slug} href={`/${slug}/clubs/${c.slug}`} className="flex items-center gap-1 rounded px-2 py-1"><ClubBadge club={c} size={20} /> {loc(c, "name", locale)}</Link>
              ))}
            </div>
          );
        })}
      </aside>

      <section className="space-y-4">
        {lockedSpace ? <Locked t={t} /> : (
          <>
            {(active?.slug !== "announcements" || staff) && postable.length > 0 && (
              <form action={createPost} className="card space-y-2">
                <input type="hidden" name="path" value={path} />
                <input name="title" className="input" placeholder={t.title} />
                <textarea name="body" className="input min-h-24" placeholder={t.newPost} required />
                <div className="flex flex-wrap gap-2 items-center">
                  <select name="space_id" className="input !w-auto" defaultValue={active?.id}>
                    {(staff ? visible.filter((s) => s.sport_id) : postable).map((s) => (
                      <option key={s.id} value={s.id}>{loc(s, "name", locale)}</option>
                    ))}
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
          </>
        )}
      </section>
    </div>
  );
}
