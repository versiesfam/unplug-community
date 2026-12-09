import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { levelFor } from "@/lib/session";
import type { Dict } from "@/lib/i18n";
import { toggleLike, moderatePost } from "@/app/[sport]/actions";

export type PostRow = {
  id: string; title: string | null; body: string; video_url: string | null; is_pinned: boolean; created_at: string;
  author: { full_name: string; avatar_url: string | null; points: number } | null;
  space: { name_en: string; name_af: string } | null;
  post_likes: { profile_id: string }[]; comments: { count: number }[];
};

export function PostCard({ post, t, sport, me, path, staff, full = false, locale }: {
  post: PostRow; t: Dict; sport: string; me: string; path: string; staff: boolean; full?: boolean; locale: "en" | "af";
}) {
  const liked = post.post_likes.some((l) => l.profile_id === me);
  const when = new Date(post.created_at).toLocaleDateString(locale === "af" ? "af-ZA" : "en-ZA", { day: "numeric", month: "short" });
  return (
    <article className="card space-y-2">
      <div className="flex items-center gap-2 text-sm">
        <Avatar name={post.author?.full_name ?? ""} url={post.author?.avatar_url} />
        <div>
          <span className="font-semibold">{post.author?.full_name}</span>{" "}
          <span className="text-xs bg-ink text-white rounded px-1">{t.level} {levelFor(post.author?.points ?? 0)}</span>
          <div className="text-muted text-xs">
            {when} · {locale === "af" ? post.space?.name_af : post.space?.name_en}
            {post.is_pinned && <> · 📌 {t.pinned}</>}
          </div>
        </div>
      </div>
      {post.title && <h3 className="text-xl">{post.title}</h3>}
      <p className={full ? "whitespace-pre-wrap" : "whitespace-pre-wrap line-clamp-4"}>{post.body}</p>
      {post.video_url && (
        <a href={post.video_url} target="_blank" rel="noreferrer" className="text-maroon font-semibold">▶ Video</a>
      )}
      <div className="flex items-center gap-4 text-sm pt-1">
        <form action={toggleLike}>
          <input type="hidden" name="post_id" value={post.id} />
          <input type="hidden" name="path" value={path} />
          <button className={liked ? "text-maroon font-semibold" : ""}>👍 {post.post_likes.length}</button>
        </form>
        <Link href={`/${sport}/post/${post.id}`}>💬 {post.comments[0]?.count ?? 0}</Link>
        {staff && (
          <form action={moderatePost} className="ml-auto flex gap-2 text-xs">
            <input type="hidden" name="post_id" value={post.id} />
            <input type="hidden" name="path" value={path} />
            <button name="action" value={post.is_pinned ? "unpin" : "pin"}>{post.is_pinned ? "Unpin" : "Pin"}</button>
            <button name="action" value="hide">Hide</button>
          </form>
        )}
      </div>
    </article>
  );
}

export const POST_SELECT =
  "id,title,body,video_url,is_pinned,created_at,author:profiles!posts_author_id_fkey(full_name,avatar_url,points),space:spaces(name_en,name_af),post_likes(profile_id),comments(count)";
