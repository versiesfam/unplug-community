"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";
import { createAvatarUpload, setAvatar } from "@/app/settings/actions";

const TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Shrinks a photo to at most 512px square-ish before upload, so phone photos stay small. */
async function shrink(file: File): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 512 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    return await new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("resize"))), "image/jpeg", 0.85));
  } catch {
    return file;
  }
}

export function PhotoUpload({ label }: { label: string }) {
  const router = useRouter();
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!TYPES.includes(file.type)) return setStatus("JPG, PNG or WebP only.");
    setBusy(true);
    setStatus("…");
    try {
      const blob = await shrink(file);
      const { path, token } = await createAvatarUpload(blob.type === "image/jpeg" ? "photo.jpg" : file.name);
      const supabase = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
      const { error } = await supabase.storage.from("avatars").uploadToSignedUrl(path, token, blob, { contentType: blob.type || file.type });
      if (error) throw error;
      await setAvatar(path);
      setStatus("✅");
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
      <label className={`btn btn-ghost cursor-pointer ${busy ? "opacity-60" : ""}`}>
        📷 {label}
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={onChange} disabled={busy} className="sr-only" />
      </label>
      {status && <p className="text-sm">{status}</p>}
    </div>
  );
}
