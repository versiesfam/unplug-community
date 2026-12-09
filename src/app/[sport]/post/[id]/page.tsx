import { notFound } from "next/navigation";
import { getDict } from "@/lib/i18n";
import { requireSport } from "@/lib/sport";
import { addComment } from "../../actions";
import { PostCard, POST_SELECT, type PostRow } from "@/components/PostCard";
import { Avatar } from "@/components/Avatar";

export default async function PostPage({ params }: PageProps<"/[sport]/post/[id]">) {
  const { sport: slug, id } = await params;
  const { session } = await requireSport(slug);
  const { supabase, user, roles } = session;
  const { locale, t } = await getDict();
  const { data: post } = await supabase.from("posts").select(POST_SELECT).eq("id", id).maybeSingle();
  if (!post) notFound();
  const { data: comments } = await supabase.from("comments")
    .select("id,body,created_at,author:profiles!comments_author_id_fkey(full_name,avatar_url)")
    .eq("post_id", id).order("created_at");
  const path = `/${slug}/post/${id}`;
  const staff = roles.includes("admin") || roles.includes("moderator");
  return (
    <div className="max-w-2xl space-y-4">
      <PostCard post={post as unknown as PostRow} t={t} sport={slug} me={user!.id} path={path} staff={staff} full locale={locale} />
      {(comments ?? []).map((c) => {
        const a = c.author as unknown as { full_name: string; avatar_url: string | null } | null;
        return (
          <div key={c.id} className="flex gap-2 ml-6">
            <Avatar name={a?.full_name ?? ""} url={a?.avatar_url} size={28} />
            <div className="card !py-2 flex-1">
              <span className="font-semibold text-sm">{a?.full_name}</span>
              <p className="whitespace-pre-wrap">{c.body}</p>
            </div>
          </div>
        );
      })}
      <form action={addComment} className="ml-6 flex gap-2">
        <input type="hidden" name="post_id" value={id} />
        <input type="hidden" name="path" value={path} />
        <input name="body" className="input" placeholder={t.comment} required />
        <button className="btn">{t.comment}</button>
      </form>
    </div>
  );
}
