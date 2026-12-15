"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ALL_DISTRICTS, DIRECTORY_FIELDS, KINDS, SCHOOL_LEVELS, parseMapEmbed } from "@/lib/directory";

async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: ok } = await supabase.rpc("has_role", { r: "admin" });
  if (!ok) redirect("/");
  return supabase;
}

function fields(formData: FormData) {
  const row: Record<string, unknown> = {};
  for (const f of DIRECTORY_FIELDS) row[f] = String(formData.get(f) ?? "").trim() || null;
  const kind = String(formData.get("kind"));
  row.kind = (KINDS as readonly string[]).includes(kind) ? kind : "club";
  const level = String(formData.get("school_level") || "");
  row.school_level = row.kind === "school" && (SCHOOL_LEVELS as readonly string[]).includes(level) ? level : null;
  const district = String(formData.get("district") || "");
  row.district = ALL_DISTRICTS.includes(district) ? district : null;
  const map = String(formData.get("map_embed_url") || "");
  row.map_embed_url = parseMapEmbed(map);
  if (map.trim() && !row.map_embed_url) throw new Error("Map: paste the embed code from Google Maps (Share > Embed a map).");
  row.sport_id = String(formData.get("sport_id") || "") || null;
  row.sort_order = Number(formData.get("sort_order") || 50) || 50;
  row.published = formData.get("published") === "on";
  row.updated_at = new Date().toISOString();
  return row;
}

export async function saveEntry(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") || "");
  const row = fields(formData);
  if (!row.name) throw new Error("Name is required");
  const { error } = id
    ? await supabase.from("directory_entries").update(row).eq("id", id)
    : await supabase.from("directory_entries").insert(row);
  if (error) throw new Error(error.message);
  revalidatePath("/directory");
  revalidatePath("/admin/directory");
  redirect(`/admin/directory?saved=1#${id || "add"}`);
}

export async function deleteEntry(formData: FormData) {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("directory_entries").delete().eq("id", String(formData.get("id")));
  if (error) throw new Error(error.message);
  revalidatePath("/directory");
  revalidatePath("/admin/directory");
}
