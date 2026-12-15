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
  published: boolean;
  sort_order: number;
};

export const KINDS = ["association", "league", "club", "academy", "university", "school", "venue"] as const;
export type Kind = (typeof KINDS)[number];

export const kindLabel: Record<"en" | "af", Record<Kind, string>> = {
  en: { association: "Associations and governing bodies", league: "Leagues", club: "Clubs", academy: "Academies", university: "Universities", school: "Schools", venue: "Venues" },
  af: { association: "Verenigings en beheerliggame", league: "Ligas", club: "Klubs", academy: "Akademies", university: "Universiteite", school: "Skole", venue: "Velde" },
};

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
