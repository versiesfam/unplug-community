import { createServiceClient } from "@/lib/supabase/server";

/** Private Supabase Storage bucket for Free and Member Resources. */
export const RESOURCE_BUCKET = "resources";
/** Supabase free plan: 50 MB per file. Larger videos should be added as a YouTube/Vimeo/Drive link. */
export const MAX_RESOURCE_BYTES = 50 * 1024 * 1024;

export type Audience = "free" | "members";

export type Resource = {
  id: string;
  audience: Audience;
  title: string;
  description: string | null;
  category: string | null;
  file_path: string | null;
  file_name: string | null;
  mime_type: string | null;
  size_bytes: number | null;
  url: string | null;
  published: boolean;
  sort_order: number;
  created_at: string;
};

export type ResourceType = "pdf" | "video" | "image" | "audio" | "doc" | "sheet" | "slides" | "link" | "file";

export function resourceType(r: Pick<Resource, "mime_type" | "file_name" | "url">): ResourceType {
  if (!r.file_name && r.url) return /youtu|vimeo/.test(r.url) ? "video" : "link";
  const m = r.mime_type ?? "";
  const ext = (r.file_name ?? "").split(".").pop()?.toLowerCase() ?? "";
  if (m === "application/pdf" || ext === "pdf") return "pdf";
  if (m.startsWith("video/")) return "video";
  if (m.startsWith("image/")) return "image";
  if (m.startsWith("audio/")) return "audio";
  if (/^(xlsx?|csv|ods)$/.test(ext)) return "sheet";
  if (/^(pptx?|odp|key)$/.test(ext)) return "slides";
  if (/^(docx?|odt|rtf|txt)$/.test(ext)) return "doc";
  return "file";
}

export const TYPE_ICON: Record<ResourceType, string> = {
  pdf: "📄", video: "🎬", image: "🖼️", audio: "🎧", doc: "📝", sheet: "📊", slides: "📽️", link: "🔗", file: "📁",
};

export function fileSize(bytes: number | null) {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/**
 * Short-lived signed link to a stored file. Call only after checking the reader may see the resource
 * (read the row with the reader's own Supabase client, so the database rules decide).
 */
export async function signedResourceUrl(path: string, opts: { download?: string } = {}) {
  const { data } = await createServiceClient().storage
    .from(RESOURCE_BUCKET)
    .createSignedUrl(path, 60 * 60, opts.download ? { download: opts.download } : undefined);
  return data?.signedUrl ?? null;
}
