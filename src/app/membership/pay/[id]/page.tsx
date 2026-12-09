import { notFound, redirect } from "next/navigation";
import { headers } from "next/headers";
import { getDict, loc, rand } from "@/lib/i18n";
import { getSession } from "@/lib/session";
import { buildCheckout } from "@/lib/payfast";

export default async function PayPage({ params }: PageProps<"/membership/pay/[id]">) {
  const { id } = await params;
  const session = await getSession();
  if (!session?.user) redirect("/login?next=/membership");
  const { locale, t } = await getDict();
  const { data: payment } = await session.supabase.from("payments")
    .select("id, method, status, amount_cents, reference, product:products(name_en, name_af, billing)")
    .eq("id", id).maybeSingle();
  if (!payment) notFound();
  const product = payment.product as unknown as { name_en: string; name_af: string; billing: string };

  if (payment.method === "eft") {
    return (
      <div className="max-w-lg card space-y-3">
        <h1 className="text-2xl">{t.payEft}</h1>
        <p>{loc(product, "name", locale)}: <b>{rand(payment.amount_cents)}</b></p>
        <p className="text-muted">{t.eftInstructions}</p>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
          <dt>Bank</dt><dd>{process.env.EFT_BANK_NAME}</dd>
          <dt>Account name</dt><dd>{process.env.EFT_ACCOUNT_NAME}</dd>
          <dt>Account number</dt><dd>{process.env.EFT_ACCOUNT_NUMBER}</dd>
          <dt>Branch code</dt><dd>{process.env.EFT_BRANCH_CODE}</dd>
          <dt className="font-semibold">{t.reference}</dt><dd className="display text-xl">{payment.reference}</dd>
        </dl>
        <p className="text-sm text-muted">
          {locale === "af" ? "Stuur bewys van betaling na" : "Send proof of payment to"} admin@unplugsports.co.za
        </p>
      </div>
    );
  }

  const h = await headers();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? `https://${h.get("host")}`;
  const recurring = product.billing === "monthly" || product.billing === "yearly" ? product.billing : undefined;
  const checkout = buildCheckout({
    paymentId: payment.id,
    amountCents: payment.amount_cents,
    itemName: product.name_en,
    email: session.user.email ?? "",
    firstName: session.profile?.full_name?.split(" ")[0],
    recurring: recurring as "monthly" | "yearly" | undefined,
    siteUrl,
  });

  return (
    <form action={checkout.action} method="post" className="max-w-lg card space-y-3">
      <h1 className="text-2xl">{loc(product, "name", locale)}</h1>
      <p className="display text-3xl">{rand(payment.amount_cents)}</p>
      {checkout.fields.map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <button className="btn w-full">{t.payCard}</button>
    </form>
  );
}
