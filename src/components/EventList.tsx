import type { Dict } from "@/lib/i18n";
import { rsvp } from "@/app/[sport]/actions";
import { EventManage } from "@/components/EventManage";

export type EventRow = {
  id: string; title: string; description: string | null; location: string | null; meeting_url: string | null;
  starts_at: string; ends_at?: string | null; all_day?: boolean; members_only: boolean; created_by?: string | null; event_rsvps: { profile_id: string; status: string }[];
};

export function EventList({ events, me, path, t, locale, isStaff = false }: {
  events: EventRow[]; me: string; path: string; t: Dict; locale: "en" | "af"; isStaff?: boolean;
}) {
  if (!events.length) return <p className="text-muted">{t.noEvents}</p>;
  const lang = locale === "af" ? "af-ZA" : "en-ZA";
  const fmt = new Intl.DateTimeFormat(lang, {
    weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Johannesburg",
  });
  const fmtDay = new Intl.DateTimeFormat(lang, {
    weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Johannesburg",
  });
  const when = (e: EventRow) => {
    if (!e.all_day) return fmt.format(new Date(e.starts_at));
    const start = fmtDay.format(new Date(e.starts_at));
    return e.ends_at ? `${start} – ${fmtDay.format(new Date(e.ends_at))}` : start;
  };
  return (
    <ul className="space-y-3">
      {events.map((e) => {
        const going = e.event_rsvps.filter((r) => r.status === "going");
        const mine = e.event_rsvps.some((r) => r.profile_id === me);
        return (
          <li key={e.id} className="card flex flex-wrap gap-4 items-center">
            <div className="flex-1 min-w-60">
              <p className="text-sm text-maroon font-semibold">{when(e)}</p>
              <h3 className="text-lg">{e.title} {e.members_only && "🔒"}</h3>
              {e.location && <p className="text-sm text-muted">📍 {e.location}</p>}
              {e.description && <p className="text-sm whitespace-pre-wrap">{e.description}</p>}
              {e.meeting_url && mine && (
                <a href={e.meeting_url} target="_blank" rel="noreferrer" className="text-sm font-semibold">🔗 Join call</a>
              )}
            </div>
            <form action={rsvp} className="text-sm text-right">
              <input type="hidden" name="event_id" value={e.id} />
              <input type="hidden" name="path" value={path} />
              <input type="hidden" name="status" value={mine ? "remove" : "going"} />
              <button className={mine ? "btn" : "btn btn-ghost"}>{mine ? `✓ ${t.going}` : t.rsvp}</button>
              <p className="text-muted mt-1">{going.length} {t.going.toLowerCase()}</p>
            </form>
            {(isStaff || (e.created_by && e.created_by === me)) && <EventManage e={e} path={path} locale={locale} />}
          </li>
        );
      })}
    </ul>
  );
}
