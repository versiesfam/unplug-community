"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function me() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, user };
}

export async function requestJoin(formData: FormData) {
  const { supabase, user } = await me();
  await supabase.from("huddle_members").insert({ huddle_id: String(formData.get("huddle_id")), profile_id: user.id });
  revalidatePath("/huddles");
}

export async function leaveHuddle(formData: FormData) {
  const { supabase, user } = await me();
  await supabase.from("huddle_members").delete()
    .eq("huddle_id", String(formData.get("huddle_id"))).eq("profile_id", user.id);
  revalidatePath("/huddles");
}

export async function approveMember(formData: FormData) {
  const { supabase } = await me();
  const huddleId = String(formData.get("huddle_id"));
  await supabase.from("huddle_members").update({ status: "member" })
    .eq("huddle_id", huddleId).eq("profile_id", String(formData.get("profile_id")));
  revalidatePath(`/huddles/${huddleId}`);
}

export async function postHuddleMessage(formData: FormData) {
  const { supabase, user } = await me();
  const huddleId = String(formData.get("huddle_id"));
  const body = String(formData.get("body") ?? "").trim();
  if (body) await supabase.from("huddle_messages").insert({ huddle_id: huddleId, author_id: user.id, body });
  revalidatePath(`/huddles/${huddleId}`);
}

export async function createHuddle(formData: FormData) {
  const { supabase, user } = await me();
  const { data } = await supabase.from("huddles").insert({
    name: String(formData.get("name")),
    focus: String(formData.get("focus") || "Faith and Level 3 (Heart) of the 3D model"),
    leader_id: String(formData.get("leader_id") || user.id),
    weekday: Number(formData.get("weekday")),
    meet_time: String(formData.get("meet_time") || "") || null,
    meeting_url: String(formData.get("meeting_url") || "") || null,
    max_members: Number(formData.get("max_members") || 10),
    study_guide_url: String(formData.get("study_guide_url") || "") || null,
  }).select("id").single();
  revalidatePath("/huddles");
  if (data) redirect(`/huddles/${data.id}`);
}

export async function markAttendance(formData: FormData) {
  const { supabase } = await me();
  const eventId = String(formData.get("event_id"));
  const present = formData.getAll("present").map(String);
  await supabase.from("huddle_attendance").delete().eq("event_id", eventId);
  if (present.length) {
    await supabase.from("huddle_attendance").insert(present.map((p) => ({ event_id: eventId, profile_id: p })));
  }
  revalidatePath(`/huddles/${String(formData.get("huddle_id"))}`);
}
