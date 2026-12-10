/** Kinds of private groups inside a sport. Stored in clubs.kind. */
export type GroupKind = "club" | "academy" | "league";

export const GROUP_KINDS: Record<GroupKind, {
  path: string; icon: string; en: string; af: string; one: { en: string; af: string };
}> = {
  club: { path: "clubs", icon: "🛡", en: "Clubs", af: "Klubs", one: { en: "club", af: "klub" } },
  academy: { path: "academies", icon: "🎓", en: "Academies", af: "Akademies", one: { en: "academy", af: "akademie" } },
  league: { path: "leagues", icon: "🏆", en: "Leagues", af: "Ligas", one: { en: "league", af: "liga" } },
};

export const kindOf = (k: string | null | undefined) => GROUP_KINDS[(k as GroupKind) in GROUP_KINDS ? (k as GroupKind) : "club"];
