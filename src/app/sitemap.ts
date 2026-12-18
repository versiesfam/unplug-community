import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { createPublicClient } from "@/lib/supabase/public";
import { entrySlugs, type Kind } from "@/lib/directory";
import { listLeagues } from "@/lib/leagues";

// Rebuilt at most once an hour, so new directory entries and leagues show up without a deploy.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const fixed: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/faq`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/directory`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/leagues`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/events`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/resources`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/membership`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/signup`, lastModified: now, changeFrequency: "yearly", priority: 0.6 },
  ];
  const db = createPublicClient();
  if (!db) return fixed;
  const [{ data: entries }, leagues, { data: sports }, { data: files }] = await Promise.all([
    db.from("directory_entries").select("id, name, kind, updated_at").eq("published", true),
    listLeagues(),
    db.from("sports").select("slug").eq("is_active", true),
    db.from("resources").select("id, created_at").eq("audience", "free").eq("published", true).not("file_path", "is", null),
  ]);
  const rows = (entries ?? []) as { id: string; name: string; kind: Kind; updated_at: string | null }[];
  const slugs = entrySlugs(rows);
  return [
    ...fixed,
    ...(sports ?? []).map((s) => ({ url: `${SITE_URL}/${s.slug}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.9 })),
    ...(files ?? []).map((f) => ({ url: `${SITE_URL}/resources/file/${f.id}`, lastModified: new Date(f.created_at), changeFrequency: "monthly" as const, priority: 0.6 })),
    ...leagues.map((l) => ({ url: `${SITE_URL}/leagues/${l.slug}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...rows.map((r) => ({
      url: `${SITE_URL}/directory/${slugs.get(r.id)}`,
      lastModified: r.updated_at ? new Date(r.updated_at) : now,
      changeFrequency: "monthly" as const,
      priority: r.kind === "school" ? 0.5 : 0.7,
    })),
  ];
}
