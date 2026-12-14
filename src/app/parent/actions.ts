"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { emailParent } from "@/lib/consent";
import { getLocale } from "@/lib/i18n";

async function origin() {
  const h = await headers();
  return h.get("origin") ?? process.env.NEXT_PUBLIC_SITE_URL ?? `https://${h.get("host")}`;
}

/** Parent approves or declines a child's request. */
export async function respondToRequest(formData: FormData) {
  const supabase = await createClient();
  const approve = formData.get("decision") === "approve";
  if (approve && formData.get("consent") !== "on") redirect("/parent?error=consent");
  const { error } = await supabase.rpc("respond_guardian_request", {
    req: String(formData.get("request_id")),
    approve,
  });
  if (error) redirect(`/parent?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/", "layout");
  redirect(`/parent?done=${approve ? "approved" : "declined"}`);
}

/** Parent withdraws consent for a linked child. */
export async function withdrawConsent(formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("withdraw_guardian_consent", { child: String(formData.get("child_id")) });
  if (error) redirect(`/parent?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/", "layout");
  redirect("/parent?done=withdrawn");
}

/** A pending under-18 member sends (or re-sends) the request to a parent. */
export async function askParent(formData: FormData) {
  const supabase = await createClient();
  const { data: id, error } = await supabase.rpc("request_guardian", {
    p_name: String(formData.get("parent_name") ?? ""),
    p_email: String(formData.get("parent_email") ?? ""),
  });
  if (error) redirect(`/pending?error=${encodeURIComponent(error.message)}`);
  const mailError = await emailParent(String(id), await origin(), await getLocale());
  if (mailError) console.error("askParent: parent email not sent:", mailError);
  redirect(`/pending?sent=${mailError ? 0 : 1}`);
}

/** Resends the email for the member's current pending request. */
export async function resendParentEmail() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: req } = await supabase.from("guardian_requests").select("id")
    .eq("child_id", user.id).eq("status", "pending").maybeSingle();
  const mailError = req ? await emailParent(req.id, await origin(), await getLocale()) : "no pending request";
  if (mailError) console.error("resendParentEmail: parent email not sent:", mailError);
  redirect(`/pending?sent=${mailError ? 0 : 1}`);
}
