import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/public";

export type PublicLeague = {
  id: string; slug: string; name_en: string; name_af: string; description_en: string | null; description_af: string | null;
  logo_url: string | null; sport: { slug: string; name_en: string } | null;
};

/** Full names and extra facts for the public league pages (the community stores the short names). */
export const LEAGUE_INFO: Record<string, { full: string; en: string; af: string; embed?: { src: string; title: string } }> = {
  tssa: {
    full: "Tshwane Schools Softball Association",
    en: "School softball in Tshwane (Pretoria), played in the 3rd term. High school girls leagues A to E and a boys F league in age groups U14, U15 and U19, with the Tshwane finals at Crafford Stadium, Rietondale.",
    af: "Skolesagtebal in Tshwane (Pretoria), gespeel in die 3de kwartaal. Hoërskool meisiesligas A tot E en 'n seuns F-liga in ouderdomsgroepe O14, O15 en O19, met die Tshwane-eindstryde by Crafford-stadion, Rietondale.",
  },
  tsa: {
    full: "Tshwane Softball Association",
    en: "Club softball in Tshwane (Pretoria): Men's and Women's Major League and Reserve League. Below are the Clubs Spring 2026 standings and results.",
    af: "Klubsagtebal in Tshwane (Pretoria): Mans- en Vroue- Hoofliga en Reserweliga. Hieronder is die Klubs Lente 2026 punteleer en uitslae.",
    embed: { src: "/leagues/tsa-clubs-spring-2026.html", title: "TSA Clubs Spring 2026" },
  },
  "unplug-league": {
    full: "Unplug League",
    en: "Leagues and competitions by Unplug Sports, designed for participation and growth, including Double Ball for new players.",
    af: "Ligas en kompetisies deur Unplug Sports, ontwerp vir deelname en groei, insluitend Double Ball vir nuwe spelers.",
  },
};

export const listLeagues = cache(async () => {
  const db = createPublicClient();
  if (!db) return [] as PublicLeague[];
  const { data } = await db.from("clubs")
    .select("id, slug, name_en, name_af, description_en, description_af, logo_url, sport:sports(slug, name_en)")
    .eq("kind", "league").order("sort_order");
  return (data ?? []) as unknown as PublicLeague[];
});
