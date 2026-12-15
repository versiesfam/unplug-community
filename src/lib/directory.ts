export type DirectoryEntry = {
  id: string;
  sport_id: string | null;
  kind: Kind;
  name: string;
  short_name: string | null;
  description_en: string | null;
  description_af: string | null;
  province: string | null;
  region: string | null;
  city: string | null;
  venue: string | null;
  leagues: string | null;
  website: string | null;
  facebook: string | null;
  instagram: string | null;
  email: string | null;
  phone: string | null;
  logo_url: string | null;
  school_level: SchoolLevel | null;
  map_embed_url: string | null;
  district: string | null;
  published: boolean;
  sort_order: number;
};

export const KINDS = ["association", "league", "club", "academy", "university", "school", "venue"] as const;
export type Kind = (typeof KINDS)[number];

export const kindLabel: Record<"en" | "af", Record<Kind, string>> = {
  en: { association: "Associations and governing bodies", league: "Leagues", club: "Clubs", academy: "Academies", university: "Universities", school: "Schools", venue: "Venues" },
  af: { association: "Verenigings en beheerliggame", league: "Ligas", club: "Klubs", academy: "Akademies", university: "Universiteite", school: "Skole", venue: "Velde" },
};

/** Schools are split into High and Primary on the Directory. */
export const SCHOOL_LEVELS = ["high", "primary"] as const;
export type SchoolLevel = (typeof SCHOOL_LEVELS)[number];
export const schoolLevelLabel: Record<"en" | "af", Record<SchoolLevel | "other", string>> = {
  en: { high: "High schools", primary: "Primary schools", other: "Other schools" },
  af: { high: "Hoërskole", primary: "Laerskole", other: "Ander skole" },
};

/** Districts per province, shown as a second row of tabs under the province on the Directory. */
export const DISTRICTS: Record<string, readonly string[]> = {
  Gauteng: ["Tshwane", "JSA", "Ekurhuleni", "Sedibeng"],
};
export const ALL_DISTRICTS = Object.values(DISTRICTS).flat();
/** Longer name where the short one needs it. */
export const districtLabel = (d: string) => (d === "JSA" ? "JSA (Johannesburg)" : d);

export const PROVINCES = [
  "Eastern Cape", "Free State", "Gauteng", "KwaZulu-Natal", "Limpopo", "Mpumalanga", "North West", "Northern Cape", "Western Cape",
];

/** schema.org type per kind, for Google and AI assistants. */
export const schemaType: Record<Kind, string> = {
  association: "SportsOrganization", league: "SportsOrganization", club: "SportsTeam",
  academy: "EducationalOrganization", university: "CollegeOrUniversity", school: "School", venue: "StadiumOrArena",
};

export const DIRECTORY_FIELDS = [
  "name", "short_name", "description_en", "description_af", "province", "region", "city", "venue",
  "leagues", "website", "facebook", "instagram", "email", "phone", "logo_url",
] as const;

/**
 * Google Maps embed for an entry. Accepts the whole <iframe> code from Google Maps (Share > Embed a map)
 * or just its src link. Returns the https://www.google.com/maps/embed?... link, or null if it is not one.
 */
export function parseMapEmbed(input: string): string | null {
  const raw = input.trim();
  if (!raw) return null;
  const src = raw.match(/src\s*=\s*["']([^"']+)["']/i)?.[1] ?? raw;
  try {
    const url = new URL(src.replace(/&amp;/g, "&"));
    if (url.protocol === "https:" && url.hostname === "www.google.com" && url.pathname === "/maps/embed") return url.toString();
  } catch {}
  return null;
}
