import Link from "next/link";
import { getDict, loc, rand } from "@/lib/i18n";
import { getSession } from "@/lib/session";
import { startPayment } from "./actions";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Membership and courses",
  description: "Free community access, paid membership, the 3D Coaching course and the Softball Umpire course from Unplug Sports. Pay with PayFast or EFT.",
  alternates: { canonical: "/membership" },
};

export default async function MembershipPage({ searchParams }: PageProps<"/membership">) {
  const { locale, t } = await getDict();
  const sp = await searchParams;
  const session = await getSession();
  const { data: products } = session
    ? await session.supabase.from("products").select("*").eq("is_active", true).order("price_cents")
    : { data: [] };
  const { data: mine } = session?.user
    ? await session.supabase.from("entitlements").select("product_id, valid_until").eq("profile_id", session.user.id)
    : { data: [] };
  const active = new Set((mine ?? []).filter((e) => !e.valid_until || new Date(e.valid_until) > new Date()).map((e) => e.product_id));
  const billing = (b: string) => (b === "monthly" ? t.perMonth : b === "yearly" ? t.perYear : t.once);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl">{t.membership}</h1>
      {sp.paid && (
        <p className="card text-grass">
          {locale === "af" ? "Dankie! Jou toegang word oopgemaak sodra PayFast die betaling bevestig." : "Thank you! Your access unlocks as soon as PayFast confirms the payment."}
        </p>
      )}
      <div className="card">
        <h2 className="text-xl">{t.free}</h2>
        <p className="text-muted">{locale === "af" ? "Gemeenskap, geleenthede en inleidende lesse." : "Community feed, events and intro lessons."}</p>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {(products ?? []).filter((p) => p.kind !== "licence").map((p) => (
          <div key={p.id} id={p.code} className={`card space-y-3 ${sp.product === p.code ? "border-maroon" : ""}`}>
            <h2 className="text-xl">{loc(p, "name", locale)}</h2>
            <p><span className="display text-3xl">{rand(p.price_cents)}</span> <span className="text-muted">{billing(p.billing)}</span></p>
            {active.has(p.id) ? (
              <p className="btn btn-ghost">✓ {t.youHave}</p>
            ) : session?.user ? (
              <form action={startPayment} className="flex flex-col gap-2">
                <input type="hidden" name="product" value={p.code} />
                <button name="method" value="payfast" className="btn">{t.payCard}</button>
                <button name="method" value="eft" className="btn btn-ghost">{t.payEft}</button>
              </form>
            ) : (
              <Link href="/signup" className="btn">{t.join}</Link>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
