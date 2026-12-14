import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getDict } from "@/lib/i18n";
import { getSession } from "@/lib/session";
import { Avatar } from "@/components/Avatar";
import { consentText } from "@/lib/consent";
import { respondToRequest, withdrawConsent } from "./actions";

export const metadata: Metadata = { title: "My children", robots: { index: false, follow: false } };

export default async function ParentPage({ searchParams }: PageProps<"/parent">) {
  const session = await getSession();
  if (!session?.user) redirect("/login?next=/parent");
  const { locale } = await getDict();
  const af = locale === "af";
  const sp = await searchParams;
  const db = session.supabase;
  const email = (session.user.email ?? "").toLowerCase();
  const [{ data: requests }, { data: links }] = await Promise.all([
    db.from("guardian_requests").select("id, child_name, child_dob, created_at")
      .eq("status", "pending").eq("parent_email", email).order("created_at"),
    db.from("guardian_links").select("child_id, child:profiles!guardian_links_child_id_fkey(id, full_name, avatar_url, club, date_of_birth)")
      .eq("parent_id", session.user.id).eq("approved", true),
  ]);
  const children = (links ?? []).map((l) => l.child as unknown as
    { id: string; full_name: string; avatar_url: string | null; club: string | null; date_of_birth: string | null }).filter(Boolean);
  const done = { approved: af ? "Goedgekeur. Die rekening is nou aktief." : "Approved. The account is now active.",
    declined: af ? "Afgekeur. Die rekening bly gesluit." : "Declined. The account stays locked.",
    withdrawn: af ? "Toestemming teruggetrek. Die rekening is gesluit." : "Permission withdrawn. The account is locked." };

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-3xl">{af ? "My kinders" : "My children"}</h1>
      {typeof sp.done === "string" && sp.done in done && <p className="text-grass">{done[sp.done as keyof typeof done]}</p>}
      {sp.error === "consent" && <p className="text-maroon">{af ? "Merk asseblief die toestemmingsblokkie om goed te keur." : "Please tick the consent box to approve."}</p>}
      {sp.error && sp.error !== "consent" && <p className="text-maroon">{String(sp.error)}</p>}

      <section className="space-y-3">
        <h2 className="text-xl">{af ? "Versoeke wat op jou wag" : "Requests waiting for you"}</h2>
        {!requests?.length && <p className="text-muted">{af ? "Geen versoeke nie." : "No requests."}</p>}
        {(requests ?? []).map((r) => (
          <div key={r.id} className="card space-y-3">
            <p>
              <b>{r.child_name}</b>
              {r.child_dob && <> · {af ? "gebore" : "born"} {r.child_dob}</>}
              {" "}{af ? "wil by die Unplug Sports Community aansluit en het jou toestemming nodig." : "wants to join the Unplug Sports Community and needs your permission."}
            </p>
            <form action={respondToRequest} className="space-y-3">
              <input type="hidden" name="request_id" value={r.id} />
              <label className="flex gap-2 items-start text-sm">
                <input type="checkbox" name="consent" className="mt-1" />
                <span>{consentText(r.child_name, af)}</span>
              </label>
              <div className="flex gap-3">
                <button name="decision" value="approve" className="btn">{af ? "Keur goed" : "Approve"}</button>
                <button name="decision" value="decline" className="btn btn-ghost">{af ? "Keur af" : "Decline"}</button>
              </div>
            </form>
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-xl">{af ? "Gekoppelde kinders" : "Linked children"}</h2>
        {!children.length && <p className="text-muted">{af ? "Nog geen kinders gekoppel nie." : "No children linked yet."}</p>}
        {children.map((c) => (
          <div key={c.id} className="card flex flex-wrap items-center gap-3">
            <Avatar name={c.full_name} url={c.avatar_url} size={48} />
            <div className="flex-1">
              <b>{c.full_name}</b>
              <div className="text-sm text-muted">{[c.club, c.date_of_birth].filter(Boolean).join(" · ")}</div>
            </div>
            <form action={withdrawConsent}>
              <input type="hidden" name="child_id" value={c.id} />
              <button className="text-sm text-maroon underline">{af ? "Trek toestemming terug" : "Withdraw permission"}</button>
            </form>
          </div>
        ))}
      </section>
    </div>
  );
}
