"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { notifyAdmin } from "@/lib/notify";

export async function startPayment(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/membership");
  const method = formData.get("method") === "eft" ? "eft" : "payfast";
  const { data: product } = await supabase.from("products").select("id, price_cents, name_en")
    .eq("code", String(formData.get("product"))).eq("is_active", true).single();
  if (!product) redirect("/membership");
  const { data: payment, error } = await supabase.from("payments").insert({
    profile_id: user.id, product_id: product.id, method, amount_cents: product.price_cents,
  }).select("id").single();
  if (error || !payment) redirect("/membership?error=1");
  if (method === "eft") {
    const { data: me } = await supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle();
    const origin = (await headers()).get("origin") ?? process.env.NEXT_PUBLIC_SITE_URL ?? "";
    await notifyAdmin(`EFT order: ${me?.full_name || user.email} for ${product.name_en}`, [
      ["Member", me?.full_name || "(no name)"],
      ["Email", user.email ?? ""],
      ["Product", product.name_en],
      ["Amount", `R${(product.price_cents / 100).toFixed(2)}`],
      ["Next step", "Check the bank for their payment, then confirm it in Admin to give access."],
    ], { label: "Open Admin", url: `${origin}/admin` });
  }
  redirect(`/membership/pay/${payment.id}`);
}
