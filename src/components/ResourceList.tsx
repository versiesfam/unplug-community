import { embedUrl } from "@/lib/course-files";
import { TYPE_ICON, fileSize, resourceType, signedResourceUrl, type Resource } from "@/lib/resources";

/** Resources grouped by category, with inline preview for images and videos, and View / Download buttons. */
export async function ResourceList({ rows, af }: { rows: Resource[]; af: boolean }) {
  if (!rows.length) {
    return <p className="card text-muted">{af ? "Nog geen hulpbronne nie. Kom kyk binnekort weer." : "No resources yet. Check back soon."}</p>;
  }
  const other = af ? "Ander" : "Other";
  const groups = new Map<string, Resource[]>();
  for (const r of rows) {
    const key = r.category?.trim() || other;
    groups.set(key, [...(groups.get(key) ?? []), r]);
  }
  const ordered = [...groups.entries()].sort(([a], [b]) => (a === other ? 1 : b === other ? -1 : a.localeCompare(b)));

  // Signed links for inline previews (images and uploaded videos).
  const previews = new Map<string, string>();
  await Promise.all(rows.map(async (r) => {
    const type = resourceType(r);
    if (r.file_path && (type === "image" || type === "video")) {
      const url = await signedResourceUrl(r.file_path);
      if (url) previews.set(r.id, url);
    }
  }));

  return (
    <div className="space-y-8">
      {ordered.map(([cat, items]) => (
        <section key={cat} className="space-y-3">
          <h2 className="text-xl">{cat}</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((r) => {
              const type = resourceType(r);
              const preview = previews.get(r.id);
              const href = `/resources/file/${r.id}`;
              return (
                <li key={r.id} className="card flex flex-col gap-2">
                  {type === "image" && preview && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={preview} alt={r.title} className="w-full max-h-48 object-cover rounded" />
                  )}
                  {type === "video" && preview && (
                    <video src={preview} controls preload="metadata" className="w-full rounded bg-black" />
                  )}
                  {type === "video" && !r.file_path && r.url && (
                    <iframe src={embedUrl(r.url)} title={r.title} className="w-full aspect-video rounded" allow="fullscreen; picture-in-picture" allowFullScreen />
                  )}
                  <b className="text-lg">{TYPE_ICON[type]} {r.title}</b>
                  {r.description && <p className="text-sm text-muted whitespace-pre-line">{r.description}</p>}
                  {r.file_name && <p className="text-xs text-muted">{r.file_name}{r.size_bytes ? ` · ${fileSize(r.size_bytes)}` : ""}</p>}
                  <div className="mt-auto flex flex-wrap gap-2 pt-1">
                    {r.file_path ? (
                      <>
                        <a href={href} target="_blank" rel="noopener" className="btn btn-ghost !py-1">{af ? "Bekyk" : "View"}</a>
                        <a href={`${href}?download=1`} className="btn !py-1">{af ? "Laai af" : "Download"}</a>
                      </>
                    ) : (
                      <a href={r.url!} target="_blank" rel="noopener" className="btn !py-1">{af ? "Maak oop" : "Open"}</a>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
