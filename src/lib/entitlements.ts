import type { SupabaseClient } from "@supabase/supabase-js";

/** Mark a payment paid and grant access. Runs with the service-role client. */
export async function fulfilPayment(
  db: SupabaseClient,
  paymentId: string,
  opts: { providerPaymentId?: string; token?: string; confirmedBy?: string } = {},
) {
  const { data: payment } = await db.from("payments")
    .select("id, profile_id, status, product:products(id, billing)")
    .eq("id", paymentId).single();
  if (!payment) return false;
  const product = payment.product as unknown as { id: string; billing: string | null };

  await db.from("payments").update({
    status: "paid",
    paid_at: new Date().toISOString(),
    provider_payment_id: opts.providerPaymentId ?? null,
    provider_token: opts.token ?? null,
    confirmed_by: opts.confirmedBy ?? null,
  }).eq("id", paymentId);

  let validUntil: string | null = null;
  if (product.billing === "monthly" || product.billing === "yearly") {
    const { data: existing } = await db.from("entitlements").select("valid_until")
      .eq("profile_id", payment.profile_id).eq("product_id", product.id).maybeSingle();
    const from = existing?.valid_until && new Date(existing.valid_until) > new Date()
      ? new Date(existing.valid_until) : new Date();
    if (product.billing === "monthly") from.setMonth(from.getMonth() + 1);
    else from.setFullYear(from.getFullYear() + 1);
    from.setDate(from.getDate() + 3); // grace period for the next debit
    validUntil = from.toISOString();
  }
  await db.from("entitlements").upsert({
    profile_id: payment.profile_id, product_id: product.id, valid_until: validUntil, source_payment_id: paymentId,
  });
  return true;
}
