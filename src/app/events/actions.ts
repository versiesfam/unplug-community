"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/** Staff and organisers add a public event from the /events page. */
export async function addPublicEvent(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const get = (k: string) => String(formData.get(k) ?? "").trim();
  const day = get("date");
  const title = get("title");
  if (!day || !title) return;
  const time = get("time");
  const allDay = !time;
  const end = get("end_date");
  // South Africa is UTC+02:00 all year (no DST).
  await supabase.from("events").insert({
    sport_id: get("sport_id") || null,
    title,
    description: get("description") || null,
    location: get("location") || null,
    starts_at: new Date(`${day}T${allDay ? "00:00" : time}:00+02:00`).toISOString(),
    ends_at: end ? new Date(`${end}T00:00:00+02:00`).toISOString() : null,
    all_day: allDay,
    members_only: false,
    created_by: user.id,
  });
  revalidatePath("/events");
}
