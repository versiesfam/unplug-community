import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getDict } from "@/lib/i18n";
import { getSession } from "@/lib/session";
import { askParent, resendParentEmail } from "@/app/parent/actions";

export const metadata: Metadata = { title: "Waiting for parent approval", robots: { index: false, follow: false } };

export default async function PendingPage({ searchParams }: PageProps<"/pending">) {
  const session = await getSession();
  if (!session?.user) redirect("/login?next=/pending");
  const p = session.profile;
  if (!p?.is_minor || p.consent_status === "approved") redirect("/");
  const { locale } = await getDict();
  const af = locale === "af";
  const sp = await searchParams;
  const { data: req } = await session.supabase.from("guardian_requests")
    .select("parent_name, parent_email, status, created_at").eq("child_id", session.user.id)
    .neq("status", "cancelled").order("created_at", { ascending: false }).limit(1).maybeSingle();
  const declined = p.consent_status === "declined";

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <div className="card space-y-3">
        <h1 className="text-3xl">{af ? "Wag vir jou ouer se goedkeuring" : "Waiting for your parent's approval"}</h1>
        {declined ? (
          <p className="text-maroon">
            {af
              ? "Jou ouer of voog het nie die versoek goedgekeur nie, of het hul toestemming teruggetrek. Praat met hulle, of vra 'n ander ouer of voog hieronder."
              : "Your parent or guardian did not approve the request, or withdrew their permission. Talk to them, or ask another parent or guardian below."}
          </p>
        ) : req ? (
          <p>
            {af
              ? <>Ons het <b>{req.parent_name}</b> ({req.parent_email}) gevra om jou rekening goed te keur. Sodra hulle dit doen, kan jy die gemeenskap gebruik.</>
              : <>We asked <b>{req.parent_name}</b> ({req.parent_email}) to approve your account. As soon as they do, you can use the community.</>}
          </p>
        ) : (
          <p>{af ? "Ons het jou ouer of voog se besonderhede nodig." : "We need your parent or guardian's details."}</p>
        )}
        {sp.sent === "1" && <p className="text-grass">{af ? "E-pos gestuur." : "Email sent."}</p>}
        {sp.sent === "0" && (
          <p className="text-muted text-sm">
            {af
              ? "Ons kon nie nou 'n e-pos stuur nie. As jou ouer reeds 'n rekening het, sien hulle die versoek wanneer hulle aanmeld. Of vra hulle om by community.unplugsports.co.za/parent aan te meld."
              : "We couldn't send an email right now. If your parent already has an account, they'll see the request when they log in. Or ask them to log in at community.unplugsports.co.za/parent."}
          </p>
        )}
        {sp.error && <p className="text-maroon">{String(sp.error)}</p>}
        {req?.status === "pending" && !declined && (
          <form action={resendParentEmail}><button className="btn btn-ghost">{af ? "Stuur die e-pos weer" : "Send the email again"}</button></form>
        )}
      </div>

      <form action={askParent} className="card space-y-3">
        <h2 className="text-xl">{af ? "Vra 'n (ander) ouer of voog" : "Ask a (different) parent or guardian"}</h2>
        <label className="label">{af ? "Ouer of voog se volle naam" : "Parent or guardian's full name"}<input className="input" name="parent_name" required /></label>
        <label className="label">{af ? "Ouer of voog se e-pos" : "Parent or guardian's email"}<input className="input" name="parent_email" type="email" required /></label>
        <button className="btn">{af ? "Stuur versoek" : "Send request"}</button>
      </form>
      <p className="text-sm text-muted">
        {af ? "Waarom? Die wet (POPIA) vereis 'n ouer of voog se toestemming vir kinders onder 18." : "Why? South African law (POPIA) needs a parent or guardian's permission for children under 18."}{" "}
        <Link href="/about">{af ? "Oor ons" : "About us"}</Link>
      </p>
    </div>
  );
}
