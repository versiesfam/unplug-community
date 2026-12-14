"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { fulfilPayment } from "@/lib/entitlements";
import { headers } from "next/headers";
import { emailParent } from "@/lib/consent";
import { getLocale } from "@/lib/i18n";

async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: ok } = await supabase.rpc("has_role", { r: "admin" });
  if (!ok) redirect("/");
  return { supabase, user };
}

export async function confirmEft(formData: FormData) {
  const { user } = await requireAdmin();
  await fulfilPayment(createServiceClient(), String(formData.get("payment_id")), { confirmedBy: user.id });
  revalidatePath("/admin");
}

export async function addSport(formData: FormData) {
  const { supabase } = await requireAdmin();
  const name = String(formData.get("name_en")).trim();
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const { data: sport } = await supabase.from("sports").insert({
    slug, name_en: name, name_af: String(formData.get("name_af") || name), sort_order: 50,
  }).select("id").single();
  if (sport) {
    await supabase.from("spaces").insert([
      { sport_id: sport.id, slug: "announcements", name_en: "Announcements", name_af: "Aankondigings", sort_order: 1 },
      { sport_id: sport.id, slug: "general", name_en: "General", name_af: "Algemeen", sort_order: 2 },
      { sport_id: sport.id, slug: "coaching", name_en: "Coaching", name_af: "Afrigting", sort_order: 3 },
      { sport_id: sport.id, slug: "parents", name_en: "Parents", name_af: "Ouers", roles: ["parent", "admin"], sort_order: 6 },
      { sport_id: sport.id, slug: "members-lounge", name_en: "Members Lounge", name_af: "Ledesitkamer", members_only: true, sort_order: 7 },
    ]);
  }
  revalidatePath("/", "layout");
}

export async function setRole(formData: FormData) {
  const { supabase } = await requireAdmin();
  const profileId = String(formData.get("profile_id"));
  const role = String(formData.get("role"));
  if (formData.get("op") === "remove") {
    await supabase.from("profile_roles").delete().eq("profile_id", profileId).eq("role", role);
  } else {
    await supabase.from("profile_roles").upsert({ profile_id: profileId, role });
  }
  revalidatePath("/admin");
}

export async function approveGuardian(formData: FormData) {
  await requireAdmin();
  const db = createServiceClient();
  await db.from("guardian_links").update({ approved: true })
    .eq("parent_id", String(formData.get("parent_id"))).eq("child_id", String(formData.get("child_id")));
  revalidatePath("/admin");
}

export async function resendConsentEmail(formData: FormData) {
  await requireAdmin();
  const h = await headers();
  const origin = h.get("origin") ?? process.env.NEXT_PUBLIC_SITE_URL ?? `https://${h.get("host")}`;
  const mailError = await emailParent(String(formData.get("request_id")), origin, await getLocale());
  redirect(`/admin?mail=${encodeURIComponent(mailError ?? "ok")}`);
}

export async function addClub(formData: FormData) {
  const { supabase } = await requireAdmin();
  const name = String(formData.get("name_en")).trim();
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const sportId = String(formData.get("sport_id"));
  const { data: club, error } = await supabase.from("clubs").insert({
    sport_id: sportId, slug, name_en: name,
    name_af: String(formData.get("name_af") || name),
    description_en: String(formData.get("description_en") || "") || null,
    join_policy: formData.get("join_policy") === "open" ? "open" : "approval",
    kind: ["academy", "league"].includes(String(formData.get("kind"))) ? String(formData.get("kind")) : "club",
    sort_order: 50,
  }).select("id").single();
  if (error) throw new Error(error.message);
  await supabase.from("spaces").insert([
    { sport_id: sportId, club_id: club.id, slug: "announcements", name_en: "Announcements", name_af: "Aankondigings", sort_order: 1 },
    { sport_id: sportId, club_id: club.id, slug: "general", name_en: "General", name_af: "Algemeen", sort_order: 2 },
    { sport_id: sportId, club_id: club.id, slug: "training", name_en: "Training and fixtures", name_af: "Oefening en wedstryde", sort_order: 3 },
    { sport_id: sportId, club_id: club.id, slug: "parents", name_en: "Parents", name_af: "Ouers", sort_order: 4 },
  ]);
  revalidatePath("/", "layout");
}
