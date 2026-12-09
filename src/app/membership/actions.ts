"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function startPayment(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/membership");
  const method = formData.get("method") === "eft" ? "eft" : "payfast";
  const { data: product } = await supabase.from("products").select("id, price_cents")
    .eq("code", String(formData.get("product"))).eq("is_active", true).single();
  if (!product) redirect("/membership");
  const { data: payment, error } = await supabase.from("payments").insert({
    profile_id: user.id, product_id: product.id, method, amount_cents: product.price_cents,
  }).select("id").single();
  if (error || !payment) redirect("/membership?error=1");
  redirect(`/membership/pay/${payment.id}`);
}
