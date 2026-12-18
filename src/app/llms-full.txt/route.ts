import { readFile } from "node:fs/promises";
import path from "node:path";
import { SITE_URL } from "@/lib/site";
import { createPublicClient } from "@/lib/supabase/public";
import { KINDS, entrySlugs, entryWhere, kindLabel, type DirectoryEntry } from "@/lib/directory";
import { faq } from "@/lib/faq";
import { LEAGUE_INFO, listLeagues } from "@/lib/leagues";

export const revalidate = 3600;

/** Everything public in one plain-text file for AI assistants: the summary, the FAQ, leagues and the full directory. */
export async function GET() {
  const intro = await readFile(path.join(process.cwd(), "public", "llms.txt"), "utf8").catch(() => "# Unplug Sports Community\n");
  const out: string[] = [intro.trim(), "", "# Softball in South Africa: frequently asked questions", ""];
  for (const g of faq.en) {
    out.push(`## ${g.title}`, "");
    for (const f of g.items) out.push(`### ${f.q}`, "", f.a, "");
  }
  const leagues = await listLeagues();
  if (leagues.length) {
    out.push("# Softball leagues (fixtures and results)", "");
    for (const l of leagues) {
      const info = LEAGUE_INFO[l.slug];
      out.push(`- [${info?.full ?? l.name_en}${info && info.full !== l.name_en ? ` (${l.name_en})` : ""}](${SITE_URL}/leagues/${l.slug}): ${info?.en ?? l.description_en ?? ""}`);
    }
    out.push("");
  }
  const db = createPublicClient();
  if (db) {
    const { data: res } = await db.from("resources").select("id, title, description, category, file_path, url")
      .eq("audience", "free").eq("published", true).order("sort_order");
    if (res?.length) {
      out.push("# Free softball resources", "", `All free to view and download at ${SITE_URL}/resources`, "");
      for (const r of res) {
        const link = r.file_path ? `${SITE_URL}/resources/file/${r.id}` : r.url;
        out.push(`- [${r.title}](${link})${r.category ? ` (${r.category})` : ""}${r.description ? `: ${r.description}` : ""}`);
      }
      out.push("");
    }
    const { data } = await db.from("directory_entries").select("*").eq("published", true).order("sort_order").order("name");
    const rows = (data ?? []) as DirectoryEntry[];
    const slugs = entrySlugs(rows);
    out.push("# South African Softball Directory", "", `Compiled by Unplug Sports. Browse it at ${SITE_URL}/directory`, "");
    for (const k of KINDS) {
      const list = rows.filter((r) => r.kind === k);
      if (!list.length) continue;
      out.push(`## ${kindLabel.en[k]}`, "");
      for (const e of list) {
        const bits = [
          entryWhere(e), e.description_en, e.leagues && `Leagues: ${e.leagues}`, e.venue && `Venue: ${e.venue}`,
          e.website && `Website: ${e.website}`, e.facebook && `Facebook: ${e.facebook}`, e.instagram && `Instagram: ${e.instagram}`,
          e.email && `Email: ${e.email}`, e.phone && `Phone: ${e.phone}`,
        ].filter(Boolean);
        out.push(`- [${e.name}${e.short_name ? ` (${e.short_name})` : ""}](${SITE_URL}/directory/${slugs.get(e.id)}): ${bits.join(". ")}`);
      }
      out.push("");
    }
  }
  return new Response(out.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
