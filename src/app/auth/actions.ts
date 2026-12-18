"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { ageOn, emailParent } from "@/lib/consent";
import { getLocale } from "@/lib/i18n";
import { notifyAdmin } from "@/lib/notify";

export async function login(formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: String(formData.get("email")),
    password: String(formData.get("password")),
  });
  const next = String(formData.get("next") || "/");
  if (error) redirect(`/login?error=${encodeURIComponent(error.message)}&next=${encodeURIComponent(next)}`);
  redirect(next.startsWith("/") ? next : "/");
}

const SELF_ROLES = ["player", "parent", "coach", "umpire", "scorer"];

export async function signup(formData: FormData) {
  const supabase = await createClient();
  const origin = (await headers()).get("origin") ?? process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const role = String(formData.get("role"));
  const email = String(formData.get("email") ?? "").trim();
  const dob = String(formData.get("date_of_birth") ?? "");
  const next = String(formData.get("next") ?? "");
  const back = (error: string) =>
    redirect(`/signup?error=${encodeURIComponent(error)}${next ? `&next=${encodeURIComponent(next)}` : ""}`);

  const age = ageOn(dob);
  if (age === null || age < 0 || age > 120) back("dob");
  const minor = (age ?? 0) < 18;
  const parentName = String(formData.get("parent_name") ?? "").trim();
  const parentEmail = String(formData.get("parent_email") ?? "").trim().toLowerCase();
  if (minor && (!parentName || !parentEmail.includes("@"))) back("parent");
  if (minor && parentEmail === email.toLowerCase()) back("sameEmail");

  const locale = await getLocale();
  const { data, error } = await supabase.auth.signUp({
    email,
    password: String(formData.get("password")),
    options: {
      emailRedirectTo: `${origin}/auth/callback${next.startsWith("/") ? `?next=${encodeURIComponent(next)}` : ""}`,
      data: {
        full_name: String(formData.get("full_name") ?? ""),
        date_of_birth: dob,
        role: SELF_ROLES.includes(role) ? role : "player",
        locale,
        ...(minor ? { parent_name: parentName, parent_email: parentEmail } : {}),
      },
    },
  });
  if (error) back(error.message);
  // Supabase answers "success" for an email that already has an account, but creates nothing.
  if (data.user && (data.user.identities ?? []).length === 0) back("exists");

  // The database made a parent request for this under-18 sign-up: email the parent.
  if (minor && data.user && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const { data: req, error: reqError } = await createServiceClient().from("guardian_requests")
      .select("id").eq("child_id", data.user.id).eq("status", "pending").maybeSingle();
    if (reqError) console.error("signup: guardian request lookup failed", reqError);
    if (req) {
      const mailError = await emailParent(req.id, origin, locale);
      if (mailError) console.error("signup: parent email not sent:", mailError);
    } else console.error("signup: no pending guardian request for", data.user.id);
  } else if (minor) console.error("signup: parent email skipped, SUPABASE_SERVICE_ROLE_KEY missing");

  // Tell the admin mailbox about the new member.
  if (data.user) {
    await notifyAdmin(`New member: ${String(formData.get("full_name") ?? "").trim() || email}`, [
      ["Name", String(formData.get("full_name") ?? "").trim() || "(not given)"],
      ["Email", email],
      ["Role", SELF_ROLES.includes(role) ? role : "player"],
      ["Age", String(age)],
      ...(minor ? ([["Parent / guardian", `${parentName} <${parentEmail}> (approval needed)`]] as [string, string][]) : []),
      ["Note", "They still need to confirm their email address before they can log in."],
    ], { label: "Open Admin", url: `${origin}/admin` });
  }
  redirect(minor ? "/login?checkEmail=1&minor=1" : "/login?checkEmail=1");
}

export async function requestReset(formData: FormData) {
  const supabase = await createClient();
  const origin = (await headers()).get("origin") ?? process.env.NEXT_PUBLIC_SITE_URL ?? "";
  await supabase.auth.resetPasswordForEmail(String(formData.get("email")), {
    redirectTo: `${origin}/auth/callback?next=/reset`,
  });
  // Same answer whether or not the email exists, so accounts can't be discovered.
  redirect("/forgot?sent=1");
}

export async function updatePassword(formData: FormData) {
  const supabase = await createClient();
  const password = String(formData.get("password"));
  if (password.length < 8) redirect("/reset?error=short");
  const { error } = await supabase.auth.updateUser({ password });
  if (error) redirect(`/reset?error=${encodeURIComponent(error.message)}`);
  redirect("/");
}
