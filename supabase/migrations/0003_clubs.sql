-- Clubs: private communities inside a sport (e.g. Bulls Club, Unplug Academy under Softball).
-- Each club gets its own spaces; only approved club members (and staff) can see them.

create table public.clubs (
  id uuid primary key default gen_random_uuid(),
  sport_id uuid not null references public.sports on delete cascade,
  slug text not null,
  name_en text not null,
  name_af text not null,
  description_en text,
  description_af text,
  logo_url text,
  join_policy text not null default 'approval' check (join_policy in ('open','approval')),
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  unique (sport_id, slug)
);

create table public.club_members (
  club_id uuid references public.clubs on delete cascade,
  profile_id uuid references public.profiles on delete cascade,
  role text not null default 'member' check (role in ('member','leader')),
  status text not null default 'pending' check (status in ('pending','approved')),
  created_at timestamptz not null default now(),
  primary key (club_id, profile_id)
);

alter table public.spaces add column club_id uuid references public.clubs on delete cascade;
alter table public.spaces drop constraint if exists spaces_sport_id_slug_key;
alter table public.spaces add constraint spaces_sport_club_slug_key unique nulls not distinct (sport_id, club_id, slug);

create or replace function public.is_club_member(c uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from club_members where club_id = c and profile_id = auth.uid() and status = 'approved');
$$;

create or replace function public.is_club_leader(c uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from club_members where club_id = c and profile_id = auth.uid()
                 and status = 'approved' and role = 'leader');
$$;

create or replace function public.can_view_space(sp uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from spaces s where s.id = sp
      and (not s.members_only or public.is_paid_member() or public.is_staff())
      and (s.roles is null or public.is_staff() or exists (
            select 1 from profile_roles r where r.profile_id = auth.uid() and r.role = any(s.roles)))
      and (s.club_id is null or public.is_staff() or public.is_club_member(s.club_id))
  );
$$;

-- Club leaders may post in their club's Announcements space.
drop policy if exists "posts write" on public.posts;
create policy "posts write" on public.posts for insert with check (
  author_id = auth.uid() and public.can_view_space(space_id)
  and (public.is_staff()
       or (select slug from spaces where id = space_id) <> 'announcements'
       or public.is_club_leader((select club_id from spaces where id = space_id))));

-- Joining: members ask to join; an open club approves at once. Only staff or club leaders
-- can approve people or make someone a leader.
create or replace function public.guard_club_member() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if public.is_staff() or public.is_club_leader(new.club_id) or auth.uid() is null then
    return new;
  end if;
  if tg_op = 'UPDATE' then
    raise exception 'Only club leaders can change membership';
  end if;
  new.role := 'member';
  new.status := case when (select join_policy from clubs where id = new.club_id) = 'open'
                     then 'approved' else 'pending' end;
  return new;
end $$;
create trigger club_members_guard before insert or update on public.club_members
for each row execute function public.guard_club_member();

alter table public.clubs enable row level security;
alter table public.club_members enable row level security;

create policy "clubs readable" on public.clubs for select using (auth.uid() is not null);
create policy "clubs admin" on public.clubs for all using (public.has_role('admin')) with check (public.has_role('admin'));
create policy "clubs leader edit" on public.clubs for update using (public.is_club_leader(id));

create policy "club members read" on public.club_members for select using (
  profile_id = auth.uid() or public.is_staff() or public.is_club_member(club_id));
create policy "club members join" on public.club_members for insert with check (
  profile_id = auth.uid() or public.is_staff() or public.is_club_leader(club_id));
create policy "club members manage" on public.club_members for update using (
  public.is_staff() or public.is_club_leader(club_id));
create policy "club members leave" on public.club_members for delete using (
  profile_id = auth.uid() or public.is_staff() or public.is_club_leader(club_id));

grant select, insert, update, delete on public.clubs, public.club_members to authenticated, service_role;
grant execute on function public.is_club_member(uuid), public.is_club_leader(uuid) to authenticated, service_role;

-- Seed: Bulls Club and Unplug Academy under Softball, each with its own spaces.
insert into public.clubs (sport_id, slug, name_en, name_af, description_en, description_af, sort_order)
select s.id, x.slug, x.name_en, x.name_af, x.d_en, x.d_af, x.sort_order
from public.sports s cross join (values
  ('bulls-club', 'Bulls Club', 'Bulls Klub',
   'Players, parents and coaches of the Bulls softball club.',
   'Spelers, ouers en afrigters van die Bulls sagtebalklub.', 1),
  ('unplug-academy', 'Unplug Academy', 'Unplug Akademie',
   'The Unplug Sports Academy at Crafford Stadium, Pretoria.',
   'Die Unplug Sports Akademie by Crafford-stadion, Pretoria.', 2)
) as x(slug, name_en, name_af, d_en, d_af, sort_order)
where s.slug = 'softball'
on conflict do nothing;

insert into public.spaces (sport_id, club_id, slug, name_en, name_af, sort_order)
select c.sport_id, c.id, x.slug, x.name_en, x.name_af, x.sort_order
from public.clubs c cross join (values
  ('announcements', 'Announcements', 'Aankondigings', 1),
  ('general', 'General', 'Algemeen', 2),
  ('training', 'Training and fixtures', 'Oefening en wedstryde', 3),
  ('parents', 'Parents', 'Ouers', 4)
) as x(slug, name_en, name_af, sort_order)
on conflict do nothing;
