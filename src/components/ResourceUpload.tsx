"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";
import { addResource, createResourceUpload } from "@/app/admin/resources/actions";

const BUCKET = "resources";
const MAX = 50 * 1024 * 1024;

/** Admin form: upload a file (PDF, video, Word, Excel, PowerPoint, image, ...) or add a link. */
export function ResourceUpload({ categories }: { categories: string[] }) {
  const router = useRouter();
  const [mode, setMode] = useState<"file" | "link">("file");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const base = {
      audience: String(f.get("audience")),
      title: String(f.get("title") ?? ""),
      description: String(f.get("description") ?? ""),
      category: String(f.get("category") ?? ""),
    };
    setBusy(true);
    try {
      if (mode === "file") {
        const file = f.get("file") as File | null;
        if (!file || !file.size) throw new Error("Please choose a file.");
        if (file.size > MAX) throw new Error("That file is over 50 MB. For big videos, upload to YouTube (can be Unlisted) and use “Add a link” instead.");
        setStatus("Uploading…");
        const { path, token } = await createResourceUpload(file.name);
        const supabase = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
        const { error } = await supabase.storage.from(BUCKET).uploadToSignedUrl(path, token, file, {
          contentType: file.type || "application/octet-stream",
        });
        if (error) throw error;
        await addResource({ ...base, file_path: path, file_name: file.name, mime_type: file.type, size_bytes: file.size });
      } else {
        await addResource({ ...base, url: String(f.get("url") ?? "") });
      }
      setStatus("Added ✅");
      form.reset();
      router.refresh();
    } catch (err) {
      setStatus(`Not added: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div className="flex flex-wrap gap-4 text-sm">
        <label className="flex items-center gap-1"><input type="radio" checked={mode === "file"} onChange={() => setMode("file")} /> Upload a file</label>
        <label className="flex items-center gap-1"><input type="radio" checked={mode === "link"} onChange={() => setMode("link")} /> Add a link (YouTube, Vimeo, Google Drive, website)</label>
      </div>
      <div className="flex flex-wrap gap-2">
        <select name="audience" className="input !w-auto" defaultValue="free">
          <option value="free">Free Resources (anyone)</option>
          <option value="members">Member Resources (logged-in members)</option>
        </select>
        <input name="title" className="input !w-auto flex-1" placeholder="Title" required />
        <input name="category" className="input !w-auto" placeholder="Category, e.g. Coaching" list="resource-categories" />
        <datalist id="resource-categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
      </div>
      <textarea name="description" className="input" rows={2} placeholder="Short description (optional)" />
      {mode === "file" ? (
        <div className="space-y-1">
          <input type="file" name="file" required
            accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.ppt,.pptx,.txt,.rtf,.odt,.ods,.odp,.zip,image/*,video/*,audio/*" />
          <p className="text-xs text-muted">PDF, Word, Excel, PowerPoint, images, video, audio. Up to 50 MB per file. Bigger videos: put them on YouTube and add a link.</p>
        </div>
      ) : (
        <input name="url" type="url" className="input" placeholder="https://www.youtube.com/watch?v=…" required />
      )}
      <div className="flex items-center gap-3">
        <button className="btn" disabled={busy}>{busy ? "Working…" : "Add resource"}</button>
        {status && <span className="text-sm">{status}</span>}
      </div>
    </form>
  );
}
