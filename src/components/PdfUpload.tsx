"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";
import { createPdfUpload, attachPdf } from "@/app/admin/courses/actions";

const BUCKET = "course-files";

export function PdfUpload({ lessonId }: { lessonId: string }) {
  const router = useRouter();
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf") return setStatus("Please choose a PDF file.");
    if (file.size > 50 * 1024 * 1024) return setStatus("That file is over 50 MB. Please compress it first.");
    setBusy(true);
    setStatus("Uploading…");
    try {
      const { path, token } = await createPdfUpload(lessonId, file.name);
      const supabase = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
      const { error } = await supabase.storage.from(BUCKET).uploadToSignedUrl(path, token, file, { contentType: "application/pdf" });
      if (error) throw error;
      await attachPdf(lessonId, path);
      setStatus("Uploaded and attached to the lesson ✅");
      router.refresh();
    } catch (err) {
      setStatus(`Upload failed: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  }

  return (
    <div className="space-y-1">
      <input type="file" accept="application/pdf" onChange={onChange} disabled={busy} />
      {status && <p className="text-sm">{status}</p>}
    </div>
  );
}
