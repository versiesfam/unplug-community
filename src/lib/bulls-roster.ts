/**
 * Bulls softball rosters per team (Bulls 1, 2, 3), read from Coach's stats page data
 * (public/clubs/bulls-club/stats/season.js). bulls-roster.data.json is rebuilt from that file
 * by scripts/gen-bulls-roster.mjs before every build, so a new season.js updates the Roster tab.
 * innings = innings per fielding position, in order 1 P, 2 C, 3 1B, 4 2B, 5 3B, 6 SS, 7 LF, 8 CF, 9 RF.
 * guest = marked * on the score sheet.
 */
import data from "./bulls-roster.data.json";

export type RosterPlayer = {
  name: string; guest: boolean; number: number | null; image: string | null; innings: number[];
  games: number; pa: number; ab: number; h: number; hr: number; bb: number; sb: number; k: number; rbi: number; r: number;
  avg: string; obp: string; pitching: { ip: number; k: number; er: number; era: string } | null;
};
export type RosterTeam = { id: number; players: RosterPlayer[] };

export const ROSTER_TEAMS = (data.teams as RosterTeam[]).map((t) => ({ ...t, slug: `bulls-${t.id}`, name: `Bulls ${t.id}` }));

/** Folder of Coach's stats pages and player artwork. */
export const STATS_DIR = "/clubs/bulls-club/stats";

export const POSITIONS = [
  { short: "P", en: "Pitcher", af: "Werper" },
  { short: "C", en: "Catcher", af: "Vanger" },
  { short: "1B", en: "First base", af: "Eerste bof" },
  { short: "2B", en: "Second base", af: "Tweede bof" },
  { short: "3B", en: "Third base", af: "Derde bof" },
  { short: "SS", en: "Shortstop", af: "Kortstop" },
  { short: "LF", en: "Left field", af: "Linkerveld" },
  { short: "CF", en: "Centre field", af: "Middelveld" },
  { short: "RF", en: "Right field", af: "Regterveld" },
];

export const ROSTER_SOURCE = "TSA Cross Over 2026, Reserve Ladies: Bulls Ladies 1, 2 and 3 final stats";

/** The two positions with the most innings (ties go to the lower position number). */
export function topPositions(innings: number[]): { pos: number; innings: number }[] {
  return innings
    .map((n, i) => ({ pos: i, innings: n }))
    .filter((x) => x.innings > 0)
    .sort((a, b) => b.innings - a.innings || a.pos - b.pos)
    .slice(0, 2);
}

/** ".400" style batting average; "-" when the player had no at-bats. */
export function avgText(p: Pick<RosterPlayer, "ab" | "h">): string {
  if (!p.ab) return "-";
  return (p.h / p.ab).toFixed(3).replace(/^0/, "");
}
