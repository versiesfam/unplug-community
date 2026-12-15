import { getDict } from "@/lib/i18n";
import { requireSport } from "@/lib/sport";
import { createEvent } from "../actions";
import { EventList, type EventRow } from "@/components/EventList";

export default async function CalendarPage({ params }: PageProps<"/[sport]/calendar">) {
  const { sport: slug } = await params;
  const { session, sport } = await requireSport(slug);
  const { supabase, user, roles } = session;
  const { locale, t } = await getDict();
  const canCreate = roles.some((r) => ["admin", "moderator", "organiser"].includes(r));
  const { data: events } = await supabase.from("events")
    .select("id,title,description,location,meeting_url,starts_at,ends_at,all_day,members_only,created_by,event_rsvps(profile_id,status)")
    .or(`sport_id.eq.${sport.id},sport_id.is.null`).is("huddle_id", null)
    .gte("starts_at", new Date().toISOString()).order("starts_at").limit(200);
  const path = `/${slug}/calendar`;

  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-6">
      <section>
        <h2 className="text-2xl mb-3">{t.upcoming}</h2>
        <EventList events={(events ?? []) as EventRow[]} me={user!.id} path={path} t={t} locale={locale} isStaff={roles.some((r) => ["admin", "moderator"].includes(r))} />
      </section>
      {canCreate && (
        <form action={createEvent} className="card space-y-2 h-fit">
          <h3 className="text-lg">{t.addEvent}</h3>
          <input type="hidden" name="sport_id" value={sport.id} />
          <input type="hidden" name="path" value={path} />
          <input name="title" className="input" placeholder="Title" required />
          <input name="starts_at" type="datetime-local" className="input" required />
          <input name="location" className="input" placeholder="Location" />
          <input name="meeting_url" className="input" placeholder="Video call link (optional)" />
          <textarea name="description" className="input" placeholder="Details" />
          <label className="flex gap-2 items-center text-sm"><input type="checkbox" name="members_only" /> {t.locked}</label>
          <button className="btn w-full">{t.addEvent}</button>
        </form>
      )}
    </div>
  );
}
