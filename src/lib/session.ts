import { createClient } from "@/lib/supabase/server";

export const isConfigured = () =>
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export type Profile = {
  id: string;
  full_name: string;
  avatar_url: string | null;
  bio: string | null;
  club: string | null;
  province: string | null;
  position: string | null;
  locale: "en" | "af";
  is_minor: boolean;
  consent_status?: "not_needed" | "pending" | "approved" | "declined";
  points: number;
};

/** Current user, profile, roles and whether they are a paid member. */
export async function getSession() {
  if (!isConfigured()) return null;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, profile: null, roles: [] as string[], isMember: false };
  const [{ data: profile }, { data: roles }, { data: isMember }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single<Profile>(),
    supabase.from("profile_roles").select("role").eq("profile_id", user.id),
    supabase.rpc("is_paid_member"),
  ]);
  return {
    supabase,
    user,
    profile,
    roles: (roles ?? []).map((r) => r.role as string),
    isMember: Boolean(isMember),
  };
}

export function levelFor(points: number) {
  const steps = [0, 10, 60, 200, 500, 1000, 2000, 4000, 8000];
  let lvl = 1;
  steps.forEach((s, i) => { if (points >= s) lvl = i + 1; });
  return lvl;
}
