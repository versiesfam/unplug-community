-- League seasons: a league can have several seasons (e.g. TSA 2026 and 2027), each with its own
-- divisions, teams, fixtures and results. Adds seasons 2026 and 2027 for TSA (empty, ready to fill),
-- and lists the existing TSSA 2027 season. Also allows men / women / mixed divisions for club leagues.
-- Safe to run more than once.

create table if not exists public.league_seasons (
  club_id uuid not null references public.clubs on delete cascade,
  season int not null,
  notes text,
  primary key (club_id, season)
);

alter table public.league_seasons enable row level security;
drop policy if exists "seasons read" on public.league_seasons;
create policy "seasons read" on public.league_seasons for select using (auth.uid() is not null);
drop policy if exists "seasons manage" on public.league_seasons;
create policy "seasons manage" on public.league_seasons for all using (public.is_staff()) with check (public.is_staff());
grant select, insert, update, delete on public.league_seasons to authenticated, service_role;

-- Club leagues have men's, women's and mixed divisions, not only girls and boys.
alter table public.league_divisions drop constraint if exists league_divisions_gender_check;
alter table public.league_divisions add constraint league_divisions_gender_check
  check (gender in ('girls','boys','women','men','mixed'));

insert into public.league_seasons (club_id, season)
select c.id, x.season
from public.clubs c join public.sports s on s.id = c.sport_id
cross join (values (2026), (2027)) as x(season)
where s.slug = 'softball' and c.slug = 'tsa'
on conflict do nothing;

insert into public.league_seasons (club_id, season)
select distinct d.club_id, d.season from public.league_divisions d
on conflict do nothing;
