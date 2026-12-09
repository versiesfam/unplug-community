import { createServiceClient } from "@/lib/supabase/server";

/** Private Supabase Storage bucket for lesson PDFs. */
export const PDF_BUCKET = "course-files";

/**
 * Turns a lesson's pdf_url into a link the reader can open.
 * Uploaded files are stored as "storage:<path>" and served through a short-lived
 * signed URL, so call this only after checking the reader may see the lesson.
 */
export async function pdfHref(pdfUrl: string | null): Promise<string | null> {
  if (!pdfUrl) return null;
  if (!pdfUrl.startsWith("storage:")) return pdfUrl;
  const { data } = await createServiceClient().storage
    .from(PDF_BUCKET).createSignedUrl(pdfUrl.slice("storage:".length), 60 * 60);
  return data?.signedUrl ?? null;
}

/** Embeddable player URL for YouTube, Vimeo and Google Drive links. */
export function embedUrl(url: string) {
  const yt = url.match(/(?:youtu\.be\/|v=|youtube\.com\/(?:embed|shorts|live)\/)([\w-]{11})/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  const drive = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([\w-]+)/);
  if (drive) return `https://drive.google.com/file/d/${drive[1]}/preview`;
  return url;
}
