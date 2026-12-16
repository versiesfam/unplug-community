import Link from "next/link";
import type { Metadata } from "next";
import { getDict } from "@/lib/i18n";
import { getSession } from "@/lib/session";
import { ResourceList } from "@/components/ResourceList";
import type { Resource } from "@/lib/resources";

export const metadata: Metadata = {
  title: "Free softball resources: coaching guides, rules, drills and videos",
  description:
    "Free softball and flag football resources from Unplug Sports: coaching guides, rules, drills, worksheets and videos to view and download.",
  alternates: { canonical: "/resources" },
  openGraph: { url: "/resources", title: "Free softball resources" },
};

export default async function FreeResourcesPage() {
  const { locale } = await getDict();
  const af = locale === "af";
  const session = await getSession();
  const { data } = session
    ? await session.supabase.from("resources").select("*").eq("audience", "free").eq("published", true)
        .order("sort_order").order("created_at", { ascending: false })
    : { data: [] };
  const isAdmin = session?.roles.includes("admin");

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl">{af ? "Gratis hulpbronne" : "Free Resources"}</h1>
        <p className="text-muted">
          {af
            ? "Gidse, reëls, oefeninge en video's wat enigiemand kan bekyk en aflaai."
            : "Guides, rules, drills and videos that anyone can view and download."}{" "}
          {session?.user
            ? <Link href="/member-resources">{af ? "Sien ook Lid-hulpbronne." : "See also Member Resources."}</Link>
            : <Link href="/signup">{af ? "Sluit aan vir meer in Lid-hulpbronne." : "Join to get more in Member Resources."}</Link>}
        </p>
        {isAdmin && <Link href="/admin/resources" className="btn btn-ghost !py-1 inline-block">{af ? "Bestuur hulpbronne" : "Manage resources"}</Link>}
      </header>
      <ResourceList rows={(data ?? []) as Resource[]} af={af} />
    </div>
  );
}
