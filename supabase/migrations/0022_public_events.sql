drop policy if exists "events public read" on public.events;
create policy "events public read" on public.events for select to anon using (not members_only and huddle_id is null);
grant select (id, sport_id, title, description, location, starts_at, ends_at, all_day, members_only, huddle_id) on public.events to anon;
