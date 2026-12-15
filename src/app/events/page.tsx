import Link from "next/link";
import type { Metadata } from "next";
import { getDict } from "@/lib/i18n";
import { getSession } from "@/lib/session";
import { SITE_URL } from "@/lib/site";
import { addPublicEvent } from "./actions";
import { EventManage } from "@/components/EventManage";

export const metadata: Metadata = {
  title: "Softball events in South Africa: tournaments, trials, clinics and league dates",
  description:
    "Upcoming softball and flag football events in South Africa by Unplug Sports: TSSA school league dates, tournaments, trials, scorers' and umpires' clinics, meetings and community events.",
  alternates: { canonical: "/events" },
  openGraph: { url: "/events", title: "Softball events in South Africa" },
};

type Sport = { id: string; slug: string; name_en: string; name_af: string };
type Ev = {
  id: string; sport_id: string | null; title: string; description: string | null; location: string | null;
  starts_at: string; ends_at: string | null; all_day: boolean; created_by?: string | null; meeting_url?: string | null;
};

const TZ = "Africa/Johannesburg";
const ONLINE = /^(online|virtual|zoom|teams|google meet)/i;

/** Date only (YYYY-MM-DD) in South African time, for all-day schema.org dates. */
const saDate = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date(iso));

function organizer(title: string) {
  if (/^TSSA\b/.test(title)) return { "@type": "SportsOrganization", name: "Tshwane Schools Softball Association (TSSA)" };
  if (/^TSA\b/.test(title)) return { "@type": "SportsOrganization", name: "Tshwane Softball Association (TSA)" };
  return { "@type": "Organization", name: "Unplug Sports", url: SITE_URL };
}

function place(location: string | null) {
  if (location && ONLINE.test(location)) return { "@type": "VirtualLocation", url: `${SITE_URL}/events` };
  const named = location && !/^tba$/i.test(location) ? location : null;
  return {
    "@type": "Place",
    name: named ?? "To be announced, South Africa",
    address: { "@type": "PostalAddress", ...(named ? { streetAddress: named } : {}), addressCountry: "ZA" },
  };
}

export default async function EventsPage({ searchParams }: PageProps<"/events">) {
  const { locale } = await getDict();
  const af = locale === "af";
  const sp = await searchParams;
  const sportSlug = typeof sp.sport === "string" ? sp.sport : "";
  const session = await getSession();

  let sports: Sport[] = [];
  let events: Ev[] = [];
  if (session) {
    const { data: s } = await session.supabase.from("sports").select("id,slug,name_en,name_af").eq("is_active", true).order("sort_order");
    sports = (s ?? []) as Sport[];
    const chosen = sports.find((x) => x.slug === sportSlug);
    // Starts from today (midnight SA time) so all-day events of today still show.
    const today = new Date(`${saDate(new Date().toISOString())}T00:00:00+02:00`).toISOString();
    let q = session.supabase.from("events")
      .select(session.user
        ? "id,sport_id,title,description,location,starts_at,ends_at,all_day,created_by,meeting_url"
        : "id,sport_id,title,description,location,starts_at,ends_at,all_day")
      .eq("members_only", false).is("huddle_id", null)
      .gte("starts_at", today);
    if (chosen) q = q.or(`sport_id.eq.${chosen.id},sport_id.is.null`);
    const { data } = await q.order("starts_at").limit(300);
    events = (data ?? []) as unknown as Ev[];
  }
  const sportOf = (id: string | null) => sports.find((x) => x.id === id);
  const canAdd = Boolean(session?.roles.some((r) => ["admin", "moderator", "organiser"].includes(r)));
  const isStaff = Boolean(session?.roles.some((r) => ["admin", "moderator"].includes(r)));
  const myId = session?.user?.id;
  const canManage = (e: Ev) => isStaff || Boolean(myId && e.created_by === myId);

  const lang = af ? "af-ZA" : "en-ZA";
  const fmtDay = new Intl.DateTimeFormat(lang, { weekday: "short", day: "numeric", month: "short", timeZone: TZ });
  const fmtTime = new Intl.DateTimeFormat(lang, { hour: "2-digit", minute: "2-digit", timeZone: TZ });
  const fmtMonth = new Intl.DateTimeFormat(lang, { month: "long", year: "numeric", timeZone: TZ });
  const when = (e: Ev) => {
    const start = fmtDay.format(new Date(e.starts_at));
    if (!e.all_day) return `${start}, ${fmtTime.format(new Date(e.starts_at))}`;
    return e.ends_at ? `${start} – ${fmtDay.format(new Date(e.ends_at))}` : start;
  };

  const months: { label: string; list: Ev[] }[] = [];
  for (const e of events) {
    const label = fmtMonth.format(new Date(e.starts_at));
    const last = months[months.length - 1];
    if (last?.label === label) last.list.push(e);
    else months.push({ label, list: [e] });
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Softball events in South Africa",
    url: `${SITE_URL}/events`,
    numberOfItems: events.length,
    itemListElement: events.map((e, i) => {
      const online = Boolean(e.location && ONLINE.test(e.location));
      const sport = sportOf(e.sport_id);
      return {
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "Event",
          name: e.title,
          ...(e.description ? { description: e.description } : {}),
          startDate: e.all_day ? saDate(e.starts_at) : e.starts_at,
          ...(e.ends_at ? { endDate: e.all_day ? saDate(e.ends_at) : e.ends_at } : {}),
          eventStatus: "https://schema.org/EventScheduled",
          eventAttendanceMode: online ? "https://schema.org/OnlineEventAttendanceMode" : "https://schema.org/OfflineEventAttendanceMode",
          location: place(e.location),
          organizer: organizer(e.title),
          ...(sport ? { sport: sport.name_en } : {}),
          url: `${SITE_URL}/events#e-${e.id}`,
        },
      };
    }),
  };

  return (
    <div className="space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="max-w-3xl">
        <h1 className="text-4xl">{af ? "Sagtebalgeleenthede in Suid-Afrika" : "Softball events in South Africa"}</h1>
        <p className="text-muted mt-2">
          {af
            ? "Toernooie, proewe, klinieke vir tellers en skeidsregters, ligadatums en gemeenskapsgeleenthede, saamgestel deur Unplug Sports."
            : "Tournaments, trials, scorers' and umpires' clinics, league dates and community events, compiled by Unplug Sports."}{" "}
          {af ? "Het jy 'n geleentheid om by te voeg? E-pos" : "Have an event to add? Email"}{" "}
          <a href="mailto:admin@unplugsports.co.za">admin@unplugsports.co.za</a>.
        </p>
      </header>

      {sports.length > 1 && (
        <nav className="flex flex-wrap gap-2 text-sm" aria-label={af ? "Sport" : "Sport"}>
          <Link href="/events" className={`btn btn-ghost !py-1 ${!sportSlug ? "!border-maroon" : ""}`}>{af ? "Alle sporte" : "All sports"}</Link>
          {sports.map((s) => (
            <Link key={s.id} href={`/events?sport=${s.slug}`} className={`btn btn-ghost !py-1 ${sportSlug === s.slug ? "!border-maroon" : ""}`}>
              {af ? s.name_af : s.name_en}
            </Link>
          ))}
        </nav>
      )}

      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        <div className="space-y-6">
          {months.map((m) => (
            <section key={m.label} className="space-y-3">
              <h2 className="text-2xl capitalize">{m.label}</h2>
              <ul className="space-y-3">
                {m.list.map((e) => {
                  const sport = sportOf(e.sport_id);
                  return (
                    <li key={e.id} id={`e-${e.id}`} className="card space-y-1">
                      <p className="text-sm text-maroon font-semibold">
                        <time dateTime={e.all_day ? saDate(e.starts_at) : e.starts_at}>{when(e)}</time>
                        {sport && sports.length > 1 && <span className="text-muted font-normal"> · {af ? sport.name_af : sport.name_en}</span>}
                      </p>
                      <h3 className="text-lg">{e.title}</h3>
                      {e.location && <p className="text-sm text-muted">📍 {e.location}</p>}
                      {e.description && <p className="text-sm whitespace-pre-wrap">{e.description}</p>}
                      {canManage(e) && <div className="pt-2"><EventManage e={e} path="/events" locale={locale} /></div>}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
          {!events.length && <p className="text-muted">{af ? "Geen komende geleenthede nie." : "No upcoming events."}</p>}
        </div>

        <aside className="space-y-4">
          {canAdd ? (
            <form action={addPublicEvent} className="card space-y-2 h-fit">
              <h3 className="text-lg">{af ? "Voeg 'n openbare geleentheid by" : "Add a public event"}</h3>
              <input name="title" className="input" placeholder={af ? "Titel" : "Title"} required />
              <label className="block text-sm">{af ? "Datum" : "Date"}
                <input name="date" type="date" className="input" required />
              </label>
              <label className="block text-sm">{af ? "Tyd (los oop vir heeldag)" : "Time (leave empty for all day)"}
                <input name="time" type="time" className="input" />
              </label>
              <label className="block text-sm">{af ? "Einddatum (opsioneel)" : "End date (optional)"}
                <input name="end_date" type="date" className="input" />
              </label>
              <select name="sport_id" className="input" defaultValue={sports[0]?.id}>
                {sports.map((s) => <option key={s.id} value={s.id}>{af ? s.name_af : s.name_en}</option>)}
                <option value="">{af ? "Alle sporte" : "All sports"}</option>
              </select>
              <input name="location" className="input" placeholder={af ? "Plek" : "Location"} />
              <textarea name="description" className="input" placeholder={af ? "Besonderhede" : "Details"} />
              <p className="text-xs text-muted">{af ? "Almal kan dit sien, ook sonder om aan te meld." : "Everyone can see this, also without logging in."}</p>
              <button className="btn w-full">{af ? "Voeg by" : "Add event"}</button>
            </form>
          ) : (
            <div className="card space-y-2 text-sm">
              <p>
                {session?.user
                  ? (af ? "RSVP en sien lede-geleenthede en lewendige oproepe op jou sport se kalender." : "RSVP and see members' events and live calls on your sport's calendar.")
                  : (af ? "Sluit gratis aan om te RSVP en lede-geleenthede en lewendige oproepe te sien." : "Join free to RSVP and see members' events and live calls.")}
              </p>
              {session?.user
                ? <Link href={`/${sportSlug || "softball"}/calendar`} className="btn w-full text-center">{af ? "Na die kalender" : "Open the calendar"}</Link>
                : <Link href="/signup" className="btn w-full text-center">{af ? "Sluit aan" : "Join"}</Link>}
            </div>
          )}
        </aside>
      </div>

      <p className="text-sm text-muted">
        {af ? "Sien ook die " : "See also the "}<Link href="/directory">{af ? "Sagtebalgids" : "Softball Directory"}</Link>
        {af ? " en die " : " and the "}<Link href="/faq">{af ? "algemene vrae oor sagtebal" : "softball FAQ"}</Link>.
      </p>
    </div>
  );
}
