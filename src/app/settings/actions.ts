"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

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
