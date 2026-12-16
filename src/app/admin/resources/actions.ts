"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { RESOURCE_BUCKET } from "@/lib/resources";

async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: ok } = await supabase.rpc("has_role", { r: "admin" });
  if (!ok) redirect("/");
  return { supabase, user };
}

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const opt = (f: FormData, k: string) => str(f, k) || null;
const audienceOf = (f: FormData) => (str(f, "audience") === "members" ? "members" : "free");

function refresh() {
  revalidatePath("/resources");
  revalidatePath("/member-resources");
  revalidatePath("/admin/resources");
}

/** Signed upload link so the browser sends the file straight to Supabase Storage (no Vercel size limit). */
export async function createResourceUpload(fileName: string) {
  await requireAdmin();
  const storage = createServiceClient().storage;
  const { data: bucket } = await storage.getBucket(RESOURCE_BUCKET);
  if (!bucket) {
    const { error } = await storage.createBucket(RESOURCE_BUCKET, { public: false, fileSizeLimit: 50 * 1024 * 1024 });
    if (error && !/exists/i.test(error.message)) throw new Error(error.message);
  }
  const safe = fileName.replace(/[^\w.-]+/g, "_").slice(-80);
  const path = `${new Date().toISOString().slice(0, 7)}/${crypto.randomUUID()}-${safe}`;
  const { data, error } = await storage.from(RESOURCE_BUCKET).createSignedUploadUrl(path);
  if (error) throw new Error(error.message);
  return { path, token: data.token };
}

/** Adds a resource: either an uploaded file (file_path) or a link (url). */
export async function addResource(input: {
  audience: string; title: string; description: string; category: string;
  file_path?: string; file_name?: string; mime_type?: string; size_bytes?: number; url?: string;
}) {
  const { supabase, user } = await requireAdmin();
  if (!input.title.trim()) throw new Error("Title is required");
  if (!input.file_path && !input.url?.trim()) throw new Error("Choose a file or paste a link");
  const { error } = await supabase.from("resources").insert({
    audience: input.audience === "members" ? "members" : "free",
    title: input.title.trim(),
    description: input.description.trim() || null,
    category: input.category.trim() || null,
    file_path: input.file_path ?? null,
    file_name: input.file_name ?? null,
    mime_type: input.mime_type || null,
    size_bytes: input.size_bytes ?? null,
    url: input.file_path ? null : input.url!.trim(),
    created_by: user.id,
  });
  if (error) throw new Error(error.message);
  refresh();
}

export async function updateResource(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, "id");
  const { error } = await supabase.from("resources").update({
    audience: audienceOf(formData),
    title: str(formData, "title"),
    description: opt(formData, "description"),
    category: opt(formData, "category"),
    sort_order: Number(str(formData, "sort_order")) || 50,
    published: formData.get("published") === "on",
  }).eq("id", id);
  if (error) throw new Error(error.message);
  refresh();
}

export async function deleteResource(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, "id");
  const { data } = await supabase.from("resources").select("file_path").eq("id", id).maybeSingle();
  const { error } = await supabase.from("resources").delete().eq("id", id);
  if (error) throw new Error(error.message);
  if (data?.file_path) await createServiceClient().storage.from(RESOURCE_BUCKET).remove([data.file_path]);
  refresh();
}
