import { NextResponse, type NextRequest } from "next/server";
import { verifyItn } from "@/lib/payfast";
import { createServiceClient } from "@/lib/supabase/server";
import { fulfilPayment } from "@/lib/entitlements";

// PayFast Instant Transaction Notification. Always answer 200 so PayFast stops retrying.
export async function POST(request: NextRequest) {
  const raw = await request.text();
  const result = await verifyItn(raw);
  if (!result.ok) {
    console.warn("PayFast ITN rejected:", result.reason);
    return new NextResponse("ok");
  }
  const d = result.data;
  const db = createServiceClient();
  const { data: payment } = await db.from("payments").select("id, amount_cents, profile_id, product_id")
    .eq("id", d.m_payment_id).maybeSingle();
  if (!payment) return new NextResponse("ok");

  const grossCents = Math.round(parseFloat(d.amount_gross ?? "0") * 100);
  if (Math.abs(grossCents - payment.amount_cents) > 1) {
    console.warn("PayFast ITN amount mismatch", d.m_payment_id);
    return new NextResponse("ok");
  }

  if (d.payment_status === "COMPLETE") {
    // Recurring debits reuse m_payment_id; fulfilPayment extends the membership each time.
    await fulfilPayment(db, payment.id, { providerPaymentId: d.pf_payment_id, token: d.token });
  } else if (d.payment_status === "CANCELLED") {
    await db.from("payments").update({ status: "cancelled" }).eq("id", payment.id);
  }
  return new NextResponse("ok");
}
