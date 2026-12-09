import Link from "next/link";
import { getDict, loc } from "@/lib/i18n";
import { requireSport } from "@/lib/sport";
import { joinClub } from "./actions";

export default async function Clubs({ params }: PageProps<"/[sport]/clubs">) {
  const { sport: slug } = await params;
  const { session, sport } = await requireSport(slug);
  const { supabase, user } = session;
  const { locale } = await getDict();
  const af = locale === "af";
  const [{ data: clubs }, { data: mine }] = await Promise.all([
    supabase.from("clubs").select("*").eq("sport_id", sport.id).order("sort_order"),
    supabase.from("club_members").select("club_id, status").eq("profile_id", user!.id),
  ]);
  const status = new Map((mine ?? []).map((m) => [m.club_id, m.status as string]));
  const path = `/${slug}/clubs`;

  return (
    <div className="space-y-4">
      <p className="text-muted">
        {af ? "Klubs en akademies het hul eie private ruimte. Sluit aan om hul plasings te sien."
            : "Clubs and academies have their own private space. Join to see their posts."}
      </p>
      {!clubs?.length && <p className="text-muted">{af ? "Nog geen klubs nie." : "No clubs yet."}</p>}
      <ul className="grid sm:grid-cols-2 gap-4">
        {(clubs ?? []).map((c) => {
          const st = status.get(c.id);
          return (
            <li key={c.id} className="card space-y-2">
              <Link href={`/${slug}/clubs/${c.slug}`} className="display text-xl no-underline">🛡 {loc(c, "name", locale)}</Link>
              <p className="text-sm text-muted">{loc(c, "description", locale)}</p>
              {st === "approved" && <Link href={`/${slug}/clubs/${c.slug}`} className="btn">{af ? "Maak oop" : "Open"}</Link>}
              {st === "pending" && <p className="text-sm font-semibold">⏳ {af ? "Wag vir goedkeuring" : "Waiting for approval"}</p>}
              {!st && (
                <form action={joinClub}>
                  <input type="hidden" name="club_id" value={c.id} />
                  <input type="hidden" name="path" value={path} />
                  <button className="btn">{c.join_policy === "open" ? (af ? "Sluit aan" : "Join") : (af ? "Vra om aan te sluit" : "Ask to join")}</button>
                </form>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
