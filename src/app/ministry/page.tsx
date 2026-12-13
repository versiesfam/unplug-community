import Link from "next/link";
import { redirect } from "next/navigation";
import { getDict } from "@/lib/i18n";
import { getSession } from "@/lib/session";
import { createPost } from "@/app/[sport]/actions";
import { MinistryLogo } from "@/components/MinistryLogo";
import { PostCard, POST_SELECT, type PostRow } from "@/components/PostCard";

export default async function MinistryPage() {
  const session = await getSession();
  if (!session?.user) redirect("/login");
  const { supabase, user, roles } = session;
  const { locale, t } = await getDict();
  const af = locale === "af";
  const staff = roles.includes("admin") || roles.includes("moderator");

  const [{ data: space }, { data: sport }, { count: huddleCount }] = await Promise.all([
    supabase.from("spaces").select("id").is("sport_id", null).eq("slug", "ministry").maybeSingle(),
    supabase.from("sports").select("slug").eq("is_active", true).order("sort_order").limit(1).maybeSingle(),
    supabase.from("huddles").select("id", { count: "exact", head: true }),
  ]);
  const { data } = space
    ? await supabase.from("posts").select(POST_SELECT).eq("space_id", space.id)
        .order("is_pinned", { ascending: false }).order("created_at", { ascending: false }).limit(50)
    : { data: [] };
  const posts = (data ?? []) as unknown as PostRow[];
  const path = "/ministry";

  return (
    <div className="space-y-6">
      <div className="border-b-2 border-line pb-3">
        <h1 className="text-3xl flex items-center gap-2"><MinistryLogo size={44} /> Unplug {af ? "Bediening" : "Ministry"}</h1>
        <p className="text-muted max-w-prose mt-2">
          {af
            ? "Die Hart van die 3D-model: geloof, karakter en identiteit buite die telbord."
            : "The Heart of the 3D model: faith, character and identity beyond the scoreboard."}
        </p>
      </div>

      <div className="grid md:grid-cols-[1fr_280px] gap-6">
        <section className="space-y-4">
          {space && (
            <form action={createPost} className="card space-y-2">
              <input type="hidden" name="path" value={path} />
              <input type="hidden" name="space_id" value={space.id} />
              <input name="title" className="input" placeholder={t.title} />
              <textarea name="body" className="input min-h-24"
                placeholder={af ? "Deel 'n gebed, getuienis of vers…" : "Share a prayer, testimony or verse…"} required />
              <div className="flex flex-wrap gap-2">
                <input name="video_url" className="input !w-auto flex-1" placeholder="https://youtube.com/..." />
                <button className="btn">{t.post}</button>
              </div>
            </form>
          )}
          {posts.length === 0 && <p className="text-muted">{t.noPosts}</p>}
          {posts.map((p) => (
            <PostCard key={p.id} post={p} t={t} sport={sport?.slug ?? "softball"} me={user!.id} path={path} staff={staff} locale={locale} />
          ))}
        </section>

        <aside className="space-y-4">
          <Link href="/huddles" className="card block no-underline hover:border-maroon space-y-1">
            <b className="text-xl">🤝 {t.huddles}</b>
            <p className="text-sm text-muted">{t.huddleIntro}</p>
            <p className="text-sm font-semibold">{huddleCount ?? 0} {af ? "groepe" : "groups"} →</p>
          </Link>
          <p className="text-sm italic text-muted px-1">
            {af ? "\"Ek is tot alles in staat deur Hom wat my krag gee.\" Filippense 4:13"
                : "\"I can do all this through him who gives me strength.\" Philippians 4:13"}
          </p>
        </aside>
      </div>
    </div>
  );
}
