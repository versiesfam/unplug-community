drop policy if exists "events delete" on public.events;
create policy "events delete" on public.events for delete using (created_by = auth.uid() or public.is_staff());
