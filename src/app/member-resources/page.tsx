import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getDict } from "@/lib/i18n";
import { getSession } from "@/lib/session";
import { ResourceList } from "@/components/ResourceList";
import type { Resource } from "@/lib/resources";

export const metadata: Metadata = { title: "Member Resources", robots: { index: false } };

export default async function MemberResourcesPage() {
  const { locale } = await getDict();
  const af = locale === "af";
  const session = await getSession();
  if (!session?.user) redirect("/login?next=/member-resources");
  const { data: allowed } = await session.supabase.rpc("can_view_member_resources");
  if (!allowed) {
    return (
      <div className="space-y-4 max-w-2xl">
        <h1 className="text-3xl">{af ? "Lid-hulpbronne" : "Member Resources"}</h1>
        <div className="card space-y-3">
          <p>
            {af
              ? "Lid-hulpbronne is vir betalende lede en vir lede van 'n akademie (soos Unplug Academy) of van Bulls Club."
              : "Member Resources are for paying members and for members of an academy (such as Unplug Academy) or of Bulls Club."}
          </p>
          <div className="flex flex-wrap gap-2">
            <Link href="/membership" className="btn">{af ? "Word 'n lid" : "Become a member"}</Link>
            <Link href="/softball/academies" className="btn btn-ghost">{af ? "Akademies" : "Academies"}</Link>
            <Link href="/softball/clubs/bulls-club" className="btn btn-ghost">Bulls Club</Link>
          </div>
          <p className="text-sm text-muted">
            {af ? "Intussen is " : "In the meantime, "}<Link href="/resources">{af ? "Gratis hulpbronne" : "Free Resources"}</Link>{af ? " vir almal oop." : " are open to everyone."}
          </p>
        </div>
      </div>
    );
  }
  const { data } = await session.supabase.from("resources").select("*").eq("audience", "members").eq("published", true)
    .order("sort_order").order("created_at", { ascending: false });
  const isAdmin = session.roles.includes("admin");

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl">{af ? "Lid-hulpbronne" : "Member Resources"}</h1>
        <p className="text-muted">
          {af ? "Vir betalende lede en lede van 'n akademie of Bulls Club." : "For paying members and members of an academy or Bulls Club."}{" "}
          <Link href="/resources">{af ? "Sien ook Gratis hulpbronne." : "See also Free Resources."}</Link>
        </p>
        {isAdmin && <Link href="/admin/resources" className="btn btn-ghost !py-1 inline-block">{af ? "Bestuur hulpbronne" : "Manage resources"}</Link>}
      </header>
      <ResourceList rows={(data ?? []) as Resource[]} af={af} />
    </div>
  );
}
