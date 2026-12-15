// Builds src/lib/bulls-roster.data.json from Coach's Bulls stats files (public/clubs/bulls-club/stats).
// Runs before every build, so swapping in a new season.js / replay.js updates the Roster tab too.
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const dir = "public/clubs/bulls-club/stats";
const season = readFileSync(`${dir}/season.js`, "utf8");
const start = season.indexOf("{", season.indexOf("const clubs="));
const end = season.indexOf("};", start) + 1;
const clubs = JSON.parse(season.slice(start, end));

// Player artwork: replay.js maps Bulls 1 jersey numbers to image names, e.g. {33:'abygale-33',...}
const replay = existsSync(`${dir}/replay.js`) ? readFileSync(`${dir}/replay.js`, "utf8") : "";
const art = {};
const map = replay.match(/\{(\s*\d+\s*:\s*'[a-z0-9-]+'\s*,?)+\}/i);
if (map) for (const [, n, name] of map[0].matchAll(/(\d+)\s*:\s*'([a-z0-9-]+)'/gi)) {
  if (existsSync(`${dir}/${name}.png`)) art[n] = name;
}

const num = (v) => (v === "" || v == null ? 0 : Number(v));
const teams = Object.entries(clubs).map(([id, c]) => ({
  id: Number(id),
  players: c.names.map((raw, i) => {
    const r = c.season[i] ?? [];
    const number = c.numbers[i] ?? null;
    const p = c.pitch?.[String(i)];
    return {
      name: raw.replace(/\s*\*\s*$/, "").trim(),
      guest: /\*\s*$/.test(raw),
      number,
      image: id === "1" && number != null && art[number] ? art[number] : null,
      innings: r.slice(0, 9).map(num),
      games: num(r[16]), pa: num(r[17]), ab: num(r[18]), h: num(r[19]), hr: num(r[23]),
      bb: num(r[27]), sb: num(r[29]), k: num(r[31]), rbi: num(r[32]), r: num(r[33]),
      avg: r[34] || "", obp: r[36] || "",
      pitching: p ? { ip: p[0], k: p[3], er: p[4], era: p[5] } : null,
    };
  }),
}));

writeFileSync("src/lib/bulls-roster.data.json", JSON.stringify({ teams }, null, 1) + "\n");
console.log(`Bulls roster: ${teams.map((t) => `Bulls ${t.id} ${t.players.length}`).join(", ")}; ${Object.keys(art).length} player images`);
