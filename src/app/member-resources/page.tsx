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
  const { data } = await session.supabase.from("resources").select("*").eq("audience", "members").eq("published", true)
    .order("sort_order").order("created_at", { ascending: false });
  const isAdmin = session.roles.includes("admin");

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl">{af ? "Lid-hulpbronne" : "Member Resources"}</h1>
        <p className="text-muted">
          {af ? "Materiaal net vir lede van die gemeenskap." : "Material for community members only."}{" "}
          <Link href="/resources">{af ? "Sien ook Gratis hulpbronne." : "See also Free Resources."}</Link>
        </p>
        {isAdmin && <Link href="/admin/resources" className="btn btn-ghost !py-1 inline-block">{af ? "Bestuur hulpbronne" : "Manage resources"}</Link>}
      </header>
      <ResourceList rows={(data ?? []) as Resource[]} af={af} />
    </div>
  );
}
