"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient, createServiceClient } from "@/lib/supabase/server";

const AVATARS = "avatars";

export async function saveProfile(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const locale = formData.get("locale") === "af" ? "af" : "en";
  await supabase.from("profiles").update({
    full_name: String(formData.get("full_name") ?? ""),
    club: String(formData.get("club") ?? "") || null,
    province: String(formData.get("province") ?? "") || null,
    position: String(formData.get("position") ?? "") || null,
    bio: String(formData.get("bio") ?? "") || null,
    locale,
  }).eq("id", user.id);
  const sports = formData.getAll("sports").map(String);
  await supabase.from("profile_sports").delete().eq("profile_id", user.id);
  if (sports.length) await supabase.from("profile_sports").insert(sports.map((s) => ({ profile_id: user.id, sport_id: s })));
  revalidatePath("/", "layout");
}

/** Signed upload URL for a profile photo in the public "avatars" bucket (created on first use). */
export async function createAvatarUpload(fileName: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const storage = createServiceClient().storage;
  const { data: bucket } = await storage.getBucket(AVATARS);
  if (!bucket) {
    const { error } = await storage.createBucket(AVATARS, {
      public: true, fileSizeLimit: "5MB", allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
    });
    if (error && !/exists/i.test(error.message)) throw new Error(error.message);
  }
  const ext = (fileName.split(".").pop() ?? "jpg").toLowerCase().replace(/[^a-z]/g, "").slice(0, 4) || "jpg";
  const path = `${user.id}/${Date.now()}.${ext}`;
  const { data, error } = await storage.from(AVATARS).createSignedUploadUrl(path);
  if (error) throw new Error(error.message);
  return { path, token: data.token };
}

export async function setAvatar(path: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  if (!path.startsWith(`${user.id}/`)) throw new Error("Not your photo");
  const db = createServiceClient();
  const { data: { publicUrl } } = db.storage.from(AVATARS).getPublicUrl(path);
  const { data: old } = await supabase.from("profiles").select("avatar_url").eq("id", user.id).single();
  await supabase.from("profiles").update({ avatar_url: publicUrl }).eq("id", user.id);
  // Tidy up the previous photo.
  const marker = `/object/public/${AVATARS}/`;
  if (old?.avatar_url?.includes(marker)) {
    const oldPath = old.avatar_url.split(marker)[1];
    if (oldPath.startsWith(`${user.id}/`) && oldPath !== path) await db.storage.from(AVATARS).remove([oldPath]);
  }
  revalidatePath("/", "layout");
}

export async function removeAvatar() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  await supabase.from("profiles").update({ avatar_url: null }).eq("id", user.id);
  revalidatePath("/", "layout");
}
