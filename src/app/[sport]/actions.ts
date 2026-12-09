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

export async function createPost(formData: FormData) {
  const { supabase, user } = await me();
  const body = String(formData.get("body") ?? "").trim();
  if (!body) return;
  const videoUrl = String(formData.get("video_url") ?? "").trim();
  await supabase.from("posts").insert({
    space_id: String(formData.get("space_id")),
    author_id: user.id,
    title: String(formData.get("title") ?? "").trim() || null,
    body,
    video_url: videoUrl.startsWith("https://") ? videoUrl : null,
  });
  revalidatePath(String(formData.get("path") ?? "/"));
}

export async function toggleLike(formData: FormData) {
  const { supabase, user } = await me();
  const postId = String(formData.get("post_id"));
  const { data } = await supabase.from("post_likes").select("post_id")
    .eq("post_id", postId).eq("profile_id", user.id).maybeSingle();
  if (data) await supabase.from("post_likes").delete().eq("post_id", postId).eq("profile_id", user.id);
  else await supabase.from("post_likes").insert({ post_id: postId, profile_id: user.id });
  revalidatePath(String(formData.get("path") ?? "/"));
}

export async function addComment(formData: FormData) {
  const { supabase, user } = await me();
  const body = String(formData.get("body") ?? "").trim();
  if (!body) return;
  await supabase.from("comments").insert({ post_id: String(formData.get("post_id")), author_id: user.id, body });
  revalidatePath(String(formData.get("path") ?? "/"));
}

export async function moderatePost(formData: FormData) {
  const { supabase } = await me();
  const id = String(formData.get("post_id"));
  const action = String(formData.get("action"));
  if (action === "pin") await supabase.from("posts").update({ is_pinned: true }).eq("id", id);
  if (action === "unpin") await supabase.from("posts").update({ is_pinned: false }).eq("id", id);
  if (action === "hide") await supabase.from("posts").update({ is_hidden: true }).eq("id", id);
  revalidatePath(String(formData.get("path") ?? "/"));
}

export async function completeLesson(formData: FormData) {
  const { supabase, user } = await me();
  await supabase.from("lesson_progress").upsert({ profile_id: user.id, lesson_id: String(formData.get("lesson_id")) });
  revalidatePath(String(formData.get("path") ?? "/"));
}

export async function rsvp(formData: FormData) {
  const { supabase, user } = await me();
  const eventId = String(formData.get("event_id"));
  const status = String(formData.get("status") ?? "going");
  if (status === "remove") await supabase.from("event_rsvps").delete().eq("event_id", eventId).eq("profile_id", user.id);
  else await supabase.from("event_rsvps").upsert({ event_id: eventId, profile_id: user.id, status });
  revalidatePath(String(formData.get("path") ?? "/"));
}

export async function createEvent(formData: FormData) {
  const { supabase, user } = await me();
  const starts = String(formData.get("starts_at"));
  if (!starts) return;
  await supabase.from("events").insert({
    sport_id: String(formData.get("sport_id") || "") || null,
    title: String(formData.get("title")),
    description: String(formData.get("description") ?? "") || null,
    location: String(formData.get("location") ?? "") || null,
    meeting_url: String(formData.get("meeting_url") ?? "") || null,
    // datetime-local has no zone; South Africa is UTC+02:00 all year (no DST).
    starts_at: new Date(`${starts}:00+02:00`).toISOString(),
    members_only: formData.get("members_only") === "on",
    huddle_id: String(formData.get("huddle_id") || "") || null,
    created_by: user.id,
  });
  revalidatePath(String(formData.get("path") ?? "/"));
}
