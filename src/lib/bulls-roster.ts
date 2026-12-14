/**
 * Bulls softball rosters, from the TSA Cross Over 2026 final stats sheets (Bulls Ladies 1, 2 and 3).
 * innings = innings played per fielding position (1 P, 2 C, 3 1B, 4 2B, 5 3B, 6 SS, 7 LF, 8 CF, 9 RF).
 * guest = marked * on the score sheet; from = the player's own Bulls team when she filled in for another.
 */
export type RosterTeam = "bulls-1" | "bulls-2" | "bulls-3";
export type RosterRow = { team: RosterTeam; name: string; games: number; innings: Partial<Record<number, number>>; guest?: boolean; from?: RosterTeam };

export const ROSTER_TEAMS: { slug: RosterTeam; name: string }[] = [
  { slug: "bulls-1", name: "Bulls 1" },
  { slug: "bulls-2", name: "Bulls 2" },
  { slug: "bulls-3", name: "Bulls 3" },
];

export const POSITIONS: Record<number, { short: string; en: string; af: string }> = {
  1: { short: "P", en: "Pitcher", af: "Werper" },
  2: { short: "C", en: "Catcher", af: "Vanger" },
  3: { short: "1B", en: "First base", af: "Eerste bof" },
  4: { short: "2B", en: "Second base", af: "Tweede bof" },
  5: { short: "3B", en: "Third base", af: "Derde bof" },
  6: { short: "SS", en: "Shortstop", af: "Kortstop" },
  7: { short: "LF", en: "Left field", af: "Linkerveld" },
  8: { short: "CF", en: "Centre field", af: "Middelveld" },
  9: { short: "RF", en: "Right field", af: "Regterveld" },
};

export const ROSTER_SOURCE = "TSA Cross Over 2026, Reserve Ladies: final stats sheets for Bulls Ladies 1, 2 and 3";

export const ROSTER: RosterRow[] = [
  { team: "bulls-1", name: "Abygale Versfeld", games: 6, innings: { 1: 2, 3: 20 } },
  { team: "bulls-1", name: "Caitlyn Vermaak", games: 6, innings: { 4: 14, 7: 3 } },
  { team: "bulls-1", name: "Chante Prollius", games: 4, innings: { 8: 13 } },
  { team: "bulls-1", name: "Christine Lombaard", games: 6, innings: { 2: 8, 3: 1, 5: 4, 9: 3 } },
  { team: "bulls-1", name: "Ella-Mae Henning", games: 2, innings: { 2: 9 } },
  { team: "bulls-1", name: "Elrike Jacobs", games: 6, innings: { 1: 5, 3: 1, 6: 16, 7: 1 } },
  { team: "bulls-1", name: "Erika Venter", games: 7, innings: { 4: 4, 6: 5, 7: 4, 8: 1, 9: 6 } },
  { team: "bulls-1", name: "Giselle du Plessis", games: 6, innings: { 1: 2, 2: 8, 3: 2, 8: 5, 9: 1 } },
  { team: "bulls-1", name: "Lirine vd Westhuizen", games: 0, innings: {} },
  { team: "bulls-1", name: "Micayla Bezuidenhout", games: 4, innings: { 8: 5, 9: 3 } },
  { team: "bulls-1", name: "Nia-Ne Koch", games: 4, innings: { 7: 3, 9: 8 } },
  { team: "bulls-1", name: "Nicola van Zyl", games: 6, innings: { 3: 1, 4: 3, 5: 6, 7: 9 } },
  { team: "bulls-1", name: "Omphile Sebei", games: 5, innings: { 1: 15, 6: 4, 7: 1 } },
  { team: "bulls-1", name: "Zelmarie vd Walt", games: 5, innings: { 4: 1, 5: 12 } },
  { team: "bulls-1", name: "Karla Claassen", games: 2, innings: { 5: 3, 9: 1 }, from: "bulls-2" },
  { team: "bulls-1", name: "Mieke Nel", games: 3, innings: { 1: 1, 7: 4, 9: 3 }, guest: true },
  { team: "bulls-1", name: "Yiandza Smit", games: 2, innings: { 4: 3, 8: 1 }, guest: true },
  { team: "bulls-2", name: "Lizzy Matseke", games: 2, innings: { 1: 3, 6: 4, 8: 1 } },
  { team: "bulls-2", name: "Aristelle Henning", games: 7, innings: { 1: 7, 2: 1, 3: 2, 5: 8, 8: 7 } },
  { team: "bulls-2", name: "Zoe Eysele", games: 6, innings: { 1: 17, 5: 2, 6: 2, 8: 3 } },
  { team: "bulls-2", name: "Zara Westerman", games: 6, innings: { 2: 20, 3: 1, 5: 3 } },
  { team: "bulls-2", name: "Surika Vermeulen", games: 3, innings: { 2: 4, 5: 7 } },
  { team: "bulls-2", name: "Sophia Westerman", games: 6, innings: { 3: 5, 4: 16, 6: 1, 7: 2 } },
  { team: "bulls-2", name: "Chloe Barkhuizen", games: 5, innings: { 4: 3, 7: 10, 8: 2, 9: 1 } },
  { team: "bulls-2", name: "Elle McKenna", games: 4, innings: { 3: 3, 5: 1, 6: 8 } },
  { team: "bulls-2", name: "Elzane Eloff", games: 3, innings: { 5: 3, 7: 7 } },
  { team: "bulls-2", name: "Olivia du Pisanie", games: 3, innings: { 7: 4, 8: 8 } },
  { team: "bulls-2", name: "Kylie Ford", games: 3, innings: { 3: 7, 8: 1 } },
  { team: "bulls-2", name: "Ansune Meyer", games: 5, innings: { 6: 12, 7: 1, 9: 5 } },
  { team: "bulls-2", name: "Kiana Viljoen", games: 5, innings: { 4: 8, 5: 3, 7: 2, 8: 1, 9: 7 } },
  { team: "bulls-2", name: "Tone Esterhuizen", games: 3, innings: { 2: 2, 8: 3, 9: 4 } },
  { team: "bulls-2", name: "Jessica Krause", games: 4, innings: { 7: 1, 9: 9 } },
  { team: "bulls-2", name: "Karla Claassen", games: 0, innings: {} },
  { team: "bulls-2", name: "Anke Vermeulen", games: 1, innings: { 9: 1 }, guest: true },
  { team: "bulls-2", name: "Riley Pietersen", games: 3, innings: { 3: 9, 8: 1 }, guest: true },
  { team: "bulls-3", name: "Gabby Evans", games: 7, innings: { 3: 13, 8: 3, 9: 4 } },
  { team: "bulls-3", name: "Chloe du Preez", games: 1, innings: { 2: 3, 5: 1 } },
  { team: "bulls-3", name: "Amy Maritz", games: 6, innings: { 2: 11, 5: 5, 7: 1 } },
  { team: "bulls-3", name: "Venachy Lee", games: 7, innings: { 4: 11, 6: 9 } },
  { team: "bulls-3", name: "Melieke Ohlsen", games: 7, innings: { 5: 1, 7: 18, 9: 2 } },
  { team: "bulls-3", name: "Genevieve du Plessis", games: 6, innings: { 1: 11, 2: 1, 3: 2, 4: 4 } },
  { team: "bulls-3", name: "Mine Breedt", games: 8, innings: { 1: 13, 3: 2, 4: 6, 5: 2 } },
  { team: "bulls-3", name: "Natalie Stadler", games: 4, innings: { 5: 5, 6: 3, 7: 1 } },
  { team: "bulls-3", name: "Mikah Grobler", games: 4, innings: { 2: 7, 5: 4 } },
  { team: "bulls-3", name: "Chantonique Moraba", games: 3, innings: { 5: 2, 6: 1 } },
  { team: "bulls-3", name: "Keitumetse Sethosa", games: 3, innings: { 6: 1, 8: 2, 9: 2 } },
  { team: "bulls-3", name: "Dimpho Sepogwane", games: 4, innings: { 2: 2, 5: 1, 6: 7 } },
  { team: "bulls-3", name: "Amantle Kgomo", games: 3, innings: { 6: 3, 8: 2, 9: 2 } },
  { team: "bulls-3", name: "Kirsty Pieterse", games: 6, innings: { 3: 7, 7: 1, 9: 6 } },
  { team: "bulls-3", name: "Katekile Mashau", games: 3, innings: { 9: 5 } },
  { team: "bulls-3", name: "Jessica Combrink", games: 3, innings: { 8: 10 }, guest: true },
  { team: "bulls-3", name: "Kiana Viljoen", games: 1, innings: { 4: 3 }, guest: true },
  { team: "bulls-3", name: "Aristelle Henning", games: 1, innings: { 5: 3 }, guest: true },
  { team: "bulls-3", name: "Jessica Krause", games: 1, innings: { 7: 2 }, guest: true },
  { team: "bulls-3", name: "Noko Manamela", games: 4, innings: { 7: 1, 8: 7 }, guest: true },
  { team: "bulls-3", name: "Miane Ohlsen", games: 1, innings: { 9: 3 }, guest: true },];

/** The two positions with the most innings (ties go to the lower position number). */
export function topPositions(innings: RosterRow["innings"]): { pos: number; innings: number }[] {
  return Object.entries(innings)
    .map(([p, n]) => ({ pos: Number(p), innings: n ?? 0 }))
    .filter((x) => x.innings > 0)
    .sort((a, b) => b.innings - a.innings || a.pos - b.pos)
    .slice(0, 2);
}
