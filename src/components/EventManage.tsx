import { updateEvent, deleteEvent } from "@/app/events/actions";

export type ManagedEvent = {
  id: string; title: string; description: string | null; location: string | null; meeting_url?: string | null;
  starts_at: string; ends_at?: string | null; all_day?: boolean; members_only?: boolean;
};

const TZ = "Africa/Johannesburg";
const day = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date(iso));
const time = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(iso));

/** Edit and delete controls for one event, for staff or the event's creator. */
export function EventManage({ e, path, locale }: { e: ManagedEvent; path: string; locale: "en" | "af" }) {
  const af = locale === "af";
  return (
    <div className="w-full flex flex-wrap gap-3 text-sm">
      <details className="flex-1 min-w-60">
        <summary className="cursor-pointer font-semibold">✏️ {af ? "Wysig" : "Edit"}</summary>
        <form action={updateEvent} className="space-y-2 mt-2">
          <input type="hidden" name="id" value={e.id} />
          <input type="hidden" name="path" value={path} />
          <input name="title" className="input" defaultValue={e.title} required />
          <div className="grid sm:grid-cols-3 gap-2">
            <label className="block">{af ? "Datum" : "Date"}
              <input name="date" type="date" className="input" defaultValue={day(e.starts_at)} required />
            </label>
            <label className="block">{af ? "Tyd (leeg = heeldag)" : "Time (empty = all day)"}
              <input name="time" type="time" className="input" defaultValue={e.all_day ? "" : time(e.starts_at)} />
            </label>
            <label className="block">{af ? "Einddatum" : "End date"}
              <input name="end_date" type="date" className="input" defaultValue={e.ends_at ? day(e.ends_at) : ""} />
            </label>
          </div>
          <input name="location" className="input" defaultValue={e.location ?? ""} placeholder={af ? "Plek" : "Location"} />
          <input name="meeting_url" className="input" defaultValue={e.meeting_url ?? ""} placeholder={af ? "Video-oproep skakel (opsioneel)" : "Video call link (optional)"} />
          <textarea name="description" className="input" defaultValue={e.description ?? ""} placeholder={af ? "Besonderhede" : "Details"} />
          <label className="flex gap-2 items-center">
            <input type="checkbox" name="members_only" defaultChecked={Boolean(e.members_only)} />
            {af ? "Slegs lede (versteek van die openbare Geleenthede-blad)" : "Members only (hidden from the public Events page)"}
          </label>
          <button className="btn">{af ? "Stoor" : "Save"}</button>
        </form>
      </details>
      <details>
        <summary className="cursor-pointer font-semibold text-maroon">🗑️ {af ? "Skrap" : "Delete"}</summary>
        <form action={deleteEvent} className="mt-2">
          <input type="hidden" name="id" value={e.id} />
          <input type="hidden" name="path" value={path} />
          <button className="btn">{af ? "Ja, skrap hierdie geleentheid" : "Yes, delete this event"}</button>
        </form>
      </details>
    </div>
  );
}
