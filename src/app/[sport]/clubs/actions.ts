"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { notifyAdmin } from "@/lib/notify";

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
  const { data: row, error } = await supabase.from("club_members")
    .insert({ club_id: s(f, "club_id"), profile_id: user.id }).select("status").maybeSingle();
  if (!error) {
    const [{ data: club }, { data: me }] = await Promise.all([
      supabase.from("clubs").select("slug, name_en, kind, sport:sports(slug, name_en)").eq("id", s(f, "club_id")).maybeSingle(),
      supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
    ]);
    const sport = (Array.isArray(club?.sport) ? club?.sport[0] : club?.sport) as { slug: string; name_en: string } | null | undefined;
    const kind = club?.kind === "academy" ? "academy" : club?.kind === "league" ? "league" : "club";
    const pending = row?.status !== "approved";
    const who = me?.full_name || user.email || "A member";
    const origin = (await headers()).get("origin") ?? process.env.NEXT_PUBLIC_SITE_URL ?? "";
    await notifyAdmin(
      pending ? `Access request: ${who} wants to join ${club?.name_en ?? "a group"}` : `${who} joined ${club?.name_en ?? "a group"}`,
      [
        ["Member", who],
        ["Email", user.email ?? ""],
        [kind[0].toUpperCase() + kind.slice(1), `${club?.name_en ?? "?"}${sport ? ` (${sport.name_en})` : ""}`],
        ["Status", pending ? "Waiting for approval by a leader or admin" : "Joined (open group, no approval needed)"],
      ],
      sport && club ? { label: pending ? "Approve or decline" : "Open the group", url: `${origin}/${sport.slug}/clubs/${club.slug}` } : undefined,
    );
  }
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

const slugify = (v: string) => v.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "league";
const ageList = (v: string) => [...new Set(v.split(/[,;]/).map((x) => x.trim()).filter(Boolean))];

/** Staff: add a league division (e.g. "Ladies A") to a season. RLS enforces who may. */
export async function addDivision(f: FormData) {
  const { supabase } = await me();
  const clubId = s(f, "club_id");
  const season = Math.trunc(Number(s(f, "season")));
  const name = s(f, "name").trim();
  if (!name || !season) return;
  const { data: existing } = await supabase.from("league_divisions").select("slug,sort_order").eq("club_id", clubId).eq("season", season);
  const taken = new Set((existing ?? []).map((d) => d.slug));
  let slug = slugify(name);
  for (let i = 2; taken.has(slug); i++) slug = `${slugify(name)}-${i}`;
  const sort = Math.max(0, ...(existing ?? []).map((d) => d.sort_order ?? 0)) + 1;
  await supabase.from("league_divisions").insert({
    club_id: clubId, season, slug, name, gender: s(f, "gender") || "mixed", notes: s(f, "notes").trim() || null, sort_order: sort,
  });
  revalidatePath(s(f, "path"));
}

/** Staff: add a team to a division. Age groups are typed with commas, e.g. "U19, Open". */
export async function addTeam(f: FormData) {
  const { supabase } = await me();
  const divisionId = s(f, "division_id");
  const label = s(f, "label").trim() || null;
  const schoolId = s(f, "school_id") || null;
  if (!label && !schoolId) return;
  const ages = ageList(s(f, "age_groups"));
  const { data: last } = await supabase.from("division_teams").select("number").eq("division_id", divisionId)
    .order("number", { ascending: false }).limit(1).maybeSingle();
  await supabase.from("division_teams").insert({
    division_id: divisionId, number: (last?.number ?? 0) + 1, label, school_id: schoolId, age_groups: ages.length ? ages : ["Open"],
  });
  revalidatePath(s(f, "path"));
}

/** Staff: remove a team (its fixtures go with it). */
export async function deleteTeam(f: FormData) {
  const { supabase } = await me();
  await supabase.from("division_teams").delete().eq("id", s(f, "team_id"));
  revalidatePath(s(f, "path"));
}

/** Staff and organisers: add a fixture. Leave one side empty for a bye. */
export async function addFixture(f: FormData) {
  const { supabase } = await me();
  const home = s(f, "home_team_id") || null;
  const away = s(f, "away_team_id") || null;
  const date = s(f, "play_date");
  if (!date || (!home && !away) || home === away) return;
  await supabase.from("fixtures").insert({
    division_id: s(f, "division_id"), play_date: date, home_team_id: home, away_team_id: away, note: s(f, "note").trim() || null,
  });
  revalidatePath(s(f, "path"));
}

/** Staff and organisers: remove a fixture and its results. */
export async function deleteFixture(f: FormData) {
  const { supabase } = await me();
  await supabase.from("fixtures").delete().eq("id", s(f, "fixture_id"));
  revalidatePath(s(f, "path"));
}
