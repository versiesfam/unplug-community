import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { ResourceUpload } from "@/components/ResourceUpload";
import { TYPE_ICON, fileSize, resourceType, type Resource } from "@/lib/resources";
import { deleteResource, updateResource } from "./actions";

export default async function AdminResourcesPage() {
  const session = await getSession();
  if (!session?.user || !session.roles.includes("admin")) redirect("/");
  const { data } = await session.supabase.from("resources").select("*")
    .order("audience").order("sort_order").order("created_at", { ascending: false });
  const rows = (data ?? []) as Resource[];
  const categories = [...new Set(rows.map((r) => r.category).filter(Boolean) as string[])].sort();

  return (
    <div className="space-y-8">
      <p><Link href="/admin">← Admin</Link></p>
      <h1 className="text-3xl">Resources</h1>
      <p className="text-muted">
        Files for <Link href="/resources">Free Resources</Link> (anyone can see) and{" "}
        <Link href="/member-resources">Member Resources</Link> (only logged-in members).
      </p>

      <section className="card space-y-2">
        <h2 className="text-xl">Add a resource</h2>
        <ResourceUpload categories={categories} />
      </section>

      {(["free", "members"] as const).map((aud) => (
        <section key={aud} className="card space-y-3">
          <h2 className="text-xl">{aud === "free" ? "Free Resources" : "Member Resources"}</h2>
          {!rows.some((r) => r.audience === aud) && <p className="text-muted">—</p>}
          <ul className="divide-y divide-line">
            {rows.filter((r) => r.audience === aud).map((r) => (
              <li key={r.id} className="py-3 space-y-2">
                <div className="text-sm">
                  {TYPE_ICON[resourceType(r)]}{" "}
                  {r.file_path
                    ? <a href={`/resources/file/${r.id}`} target="_blank" rel="noopener">{r.file_name}</a>
                    : <a href={r.url!} target="_blank" rel="noopener">{r.url}</a>}
                  {r.size_bytes ? <span className="text-muted"> · {fileSize(r.size_bytes)}</span> : null}
                  {!r.published && <span className="text-maroon"> · hidden</span>}
                </div>
                <form action={updateResource} className="flex flex-wrap gap-2 items-center">
                  <input type="hidden" name="id" value={r.id} />
                  <input name="title" defaultValue={r.title} className="input !w-auto flex-1" required />
                  <input name="category" defaultValue={r.category ?? ""} className="input !w-auto" placeholder="Category" list="resource-categories" />
                  <select name="audience" defaultValue={r.audience} className="input !w-auto">
                    <option value="free">Free</option>
                    <option value="members">Members</option>
                  </select>
                  <input name="sort_order" type="number" defaultValue={r.sort_order} className="input !w-20" title="Order (lower shows first)" />
                  <label className="text-sm flex items-center gap-1"><input type="checkbox" name="published" defaultChecked={r.published} /> Visible</label>
                  <input name="description" defaultValue={r.description ?? ""} className="input w-full" placeholder="Short description" />
                  <button className="btn !py-1">Save</button>
                </form>
                <form action={deleteResource}>
                  <input type="hidden" name="id" value={r.id} />
                  <button className="text-sm text-maroon underline">Delete</button>
                </form>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
