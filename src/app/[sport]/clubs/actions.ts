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

const s = (f: FormData, k: string) => String(f.get(k) ?? "");

export async function joinClub(f: FormData) {
  const { supabase, user } = await me();
  // Role and status are set by the database: open clubs approve at once, others wait for a leader.
  await supabase.from("club_members").insert({ club_id: s(f, "club_id"), profile_id: user.id });
  revalidatePath(s(f, "path"));
}

export async function leaveClub(f: FormData) {
  const { supabase, user } = await me();
  await supabase.from("club_members").delete().eq("club_id", s(f, "club_id")).eq("profile_id", user.id);
  revalidatePath(s(f, "path"));
}

/** Leaders and staff: approve, make leader, make member, or remove. RLS enforces who may. */
export async function manageMember(f: FormData) {
  const { supabase } = await me();
  const match = { club_id: s(f, "club_id"), profile_id: s(f, "profile_id") };
  const op = s(f, "op");
  if (op === "remove") await supabase.from("club_members").delete().match(match);
  else if (op === "approve") await supabase.from("club_members").update({ status: "approved" }).match(match);
  else if (op === "leader") await supabase.from("club_members").update({ role: "leader", status: "approved" }).match(match);
  else if (op === "member") await supabase.from("club_members").update({ role: "member" }).match(match);
  revalidatePath(s(f, "path"));
}

/** Staff and organisers: save scores for one fixture, per age group. Blank both scores to clear. RLS enforces who may. */
export async function saveResults(f: FormData) {
  const { supabase, user } = await me();
  const fixtureId = s(f, "fixture_id");
  const ages = s(f, "ages").split(",").filter(Boolean);
  const num = (v: string) => (v.trim() === "" ? null : Math.max(0, Math.min(99, Math.trunc(Number(v)))));
  for (const age of ages) {
    const home = num(s(f, `h_${age}`));
    const away = num(s(f, `a_${age}`));
    const note = s(f, `n_${age}`).trim() || null;
    if (home === null && away === null && !note) {
      await supabase.from("fixture_results").delete().eq("fixture_id", fixtureId).eq("age_group", age);
    } else {
      await supabase.from("fixture_results").upsert({
        fixture_id: fixtureId, age_group: age, home_score: home, away_score: away, note,
        updated_by: user.id, updated_at: new Date().toISOString(),
      });
    }
  }
  revalidatePath(s(f, "path"));
}
