import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { DISTRICTS, KINDS, PROVINCES, SCHOOL_LEVELS, districtLabel, kindLabel, schoolLevelLabel, type DirectoryEntry } from "@/lib/directory";
import { deleteEntry, saveEntry } from "./actions";

type Sport = { id: string; name_en: string };

function EntryForm({ e, sports }: { e?: DirectoryEntry; sports: Sport[] }) {
  const v = (k: keyof DirectoryEntry) => (e?.[k] as string | null) ?? "";
  const input = (name: keyof DirectoryEntry, label: string, wide = false) => (
    <label className={`text-sm ${wide ? "sm:col-span-2" : ""}`}>
      {label}
      <input name={name} defaultValue={v(name)} className="input" />
    </label>
  );
  return (
    <form action={saveEntry} className="grid sm:grid-cols-2 gap-2">
      {e && <input type="hidden" name="id" value={e.id} />}
      <label className="text-sm">Type
        <select name="kind" defaultValue={e?.kind ?? "club"} className="input">
          {KINDS.map((k) => <option key={k} value={k}>{kindLabel.en[k]}</option>)}
        </select>
      </label>
      <label className="text-sm">School level (schools only)
        <select name="school_level" defaultValue={e?.school_level ?? ""} className="input">
          <option value="">(not a school / not set)</option>
          {SCHOOL_LEVELS.map((l) => <option key={l} value={l}>{schoolLevelLabel.en[l]}</option>)}
        </select>
      </label>
      <label className="text-sm">Sport
        <select name="sport_id" defaultValue={e?.sport_id ?? sports[0]?.id ?? ""} className="input">
          <option value="">(none)</option>
          {sports.map((s) => <option key={s.id} value={s.id}>{s.name_en}</option>)}
        </select>
      </label>
      {input("name", "Name")}
      {input("short_name", "Short name (e.g. TSA)")}
      <label className="text-sm sm:col-span-2">Description (English)
        <textarea name="description_en" defaultValue={v("description_en")} className="input" rows={2} />
      </label>
      <label className="text-sm sm:col-span-2">Beskrywing (Afrikaans)
        <textarea name="description_af" defaultValue={v("description_af")} className="input" rows={2} />
      </label>
      <label className="text-sm">Province
        <input name="province" defaultValue={v("province")} className="input" list="provinces" />
      </label>
      <label className="text-sm">District
        <select name="district" defaultValue={e?.district ?? ""} className="input">
          <option value="">(none)</option>
          {Object.entries(DISTRICTS).map(([prov, ds]) => (
            <optgroup key={prov} label={prov}>
              {ds.map((d) => <option key={d} value={d}>{districtLabel(d)}</option>)}
            </optgroup>
          ))}
        </select>
      </label>
      {input("region", "Region (e.g. Tshwane)")}
      {input("city", "Town or suburb")}
      {input("venue", "Training venue or address")}
      {input("leagues", "Leagues", true)}
      {input("website", "Website")}
      {input("facebook", "Facebook link")}
      {input("instagram", "Instagram link")}
      {input("email", "Email")}
      {input("phone", "Phone")}
      {input("logo_url", "Logo (path or link)")}
      <label className="text-sm sm:col-span-2">Google Maps embed (in Google Maps: Share, Embed a map, Copy HTML, then paste here)
        <textarea name="map_embed_url" defaultValue={v("map_embed_url")} className="input" rows={2} />
      </label>
      <label className="text-sm">Order (lower shows first)
        <input name="sort_order" type="number" defaultValue={e?.sort_order ?? 50} className="input" />
      </label>
      <label className="text-sm flex items-center gap-2 pt-5">
        <input type="checkbox" name="published" defaultChecked={e ? e.published : true} /> Show on the public Directory
      </label>
      <div className="sm:col-span-2 flex gap-2">
        <button className="btn">{e ? "Save" : "Add to Directory"}</button>
      </div>
    </form>
  );
}

export default async function AdminDirectoryPage({ searchParams }: PageProps<"/admin/directory">) {
  const session = await getSession();
  if (!session?.user || !session.roles.includes("admin")) redirect("/");
  const sp = await searchParams;
  const [{ data: entries }, { data: sports }] = await Promise.all([
    session.supabase.from("directory_entries").select("*").order("kind").order("sort_order").order("name"),
    session.supabase.from("sports").select("id, name_en").order("sort_order"),
  ]);
  const list = (entries ?? []) as DirectoryEntry[];
  return (
    <div className="space-y-6">
      <datalist id="provinces">
        {["National", "International", ...PROVINCES].map((p) => <option key={p} value={p} />)}
      </datalist>
      <div className="flex flex-wrap items-end gap-4">
        <h1 className="text-3xl">Directory</h1>
        <Link href="/directory">Open the public Directory</Link>
        <Link href="/admin">Back to Admin</Link>
      </div>
      {sp.saved && <p className="card text-grass">Saved.</p>}
      <section id="add" className="card space-y-3">
        <h2 className="text-xl">Add an entry</h2>
        <EntryForm sports={sports ?? []} />
      </section>
      {KINDS.map((k) => {
        const rows = list.filter((e) => e.kind === k);
        if (!rows.length) return null;
        return (
          <section key={k} className="space-y-2">
            <h2 className="text-2xl">{kindLabel.en[k]} ({rows.length})</h2>
            {rows.map((e) => (
              <details key={e.id} id={e.id} className="card scroll-mt-6">
                <summary className="cursor-pointer font-semibold">
                  {e.name} <span className="text-sm text-muted font-normal">{[e.city || e.region, e.district && districtLabel(e.district), e.province].filter(Boolean).join(", ")}{e.kind === "school" && ` · ${schoolLevelLabel.en[e.school_level ?? "other"]}`}{!e.published && " · hidden"}</span>
                </summary>
                <div className="mt-3 space-y-2">
                  <EntryForm e={e} sports={sports ?? []} />
                  <form action={deleteEntry}>
                    <input type="hidden" name="id" value={e.id} />
                    <button className="text-sm underline text-maroon">Delete this entry</button>
                  </form>
                </div>
              </details>
            ))}
          </section>
        );
      })}
    </div>
  );
}
