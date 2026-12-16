-- 0038: League fixtures, results and log tables are public, so visitors who are not logged in
-- (and Google / AI assistants) can read them on /leagues. Only leagues are opened; clubs and
-- academies stay members-only. Editing rules do not change.

drop policy if exists "leagues public read" on public.clubs;
create policy "leagues public read" on public.clubs for select to anon using (kind = 'league');
grant select (id, sport_id, slug, name_en, name_af, description_en, description_af, logo_url, kind, sort_order) on public.clubs to anon;

drop policy if exists "schools public read" on public.schools;
create policy "schools public read" on public.schools for select to anon using (true);
drop policy if exists "divisions public read" on public.league_divisions;
create policy "divisions public read" on public.league_divisions for select to anon using (true);
drop policy if exists "seasons public read" on public.league_seasons;
create policy "seasons public read" on public.league_seasons for select to anon using (true);
drop policy if exists "teams public read" on public.division_teams;
create policy "teams public read" on public.division_teams for select to anon using (true);
drop policy if exists "fixtures public read" on public.fixtures;
create policy "fixtures public read" on public.fixtures for select to anon using (true);
drop policy if exists "results public read" on public.fixture_results;
create policy "results public read" on public.fixture_results for select to anon using (true);

grant select on public.schools, public.league_divisions, public.league_seasons,
  public.division_teams, public.fixtures, public.fixture_results to anon;
