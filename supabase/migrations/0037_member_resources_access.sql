-- 0037: Member Resources only for paying members, approved members of any Academy (e.g. Unplug Academy)
-- or of Bulls Club (softball "bulls-club" or flag football "bulls"), and admins/moderators.
-- Free Resources stay open to everyone. Safe to run again.

create or replace function public.can_view_member_resources(uid uuid default auth.uid())
returns boolean language sql stable security definer set search_path = public as $$
  select uid is not null and (
    public.is_paid_member(uid)
    or exists (select 1 from profile_roles r where r.profile_id = uid and r.role in ('admin','moderator'))
    or exists (
      select 1 from club_members m join clubs c on c.id = m.club_id
      where m.profile_id = uid and m.status = 'approved'
        and (c.kind = 'academy' or c.slug in ('bulls-club','bulls'))
    )
  );
$$;
grant execute on function public.can_view_member_resources(uuid) to anon, authenticated;

drop policy if exists "resources read" on public.resources;
create policy "resources read" on public.resources for select using (
  (published and (audience = 'free' or public.can_view_member_resources())) or public.is_staff()
);
