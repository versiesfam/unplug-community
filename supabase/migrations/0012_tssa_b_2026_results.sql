-- TSSA B-League 2026: final results from the season log sheet (Final Results.pdf).
-- 8 schools, round robin, ages U14, U15, U16 and U19. Match dates are not on the sheet, so these
-- fixtures have no date and show under "Final results". Home side is simply the first school in the sheet order.
-- Run after 0011. Safe to run more than once.

alter table public.fixtures alter column play_date drop not null;

insert into public.league_seasons (club_id, season)
select c.id, 2026 from public.clubs c join public.sports s on s.id = c.sport_id
where s.slug = 'softball' and c.slug = 'tssa'
on conflict do nothing;

insert into public.league_divisions (club_id, season, slug, name, gender, notes, sort_order)
select c.id, 2026, 'b', 'B-League', 'girls',
  'Final results 2026 (from the TSSA log sheet). Match dates were not recorded on the sheet. U15: Garsfontein v Overkruin was not played.', 2
from public.clubs c join public.sports s on s.id = c.sport_id
where s.slug = 'softball' and c.slug = 'tssa'
on conflict (club_id, season, slug) do nothing;

insert into public.division_teams (division_id, number, school_id, age_groups)
select d.id, x.number, sc.id, array['U14','U15','U16','U19']::text[]
from (values
  (1, 'wagpos'),
  (2, 'garsfontein'),
  (3, 'hartbeespoort'),
  (4, 'overkruin'),
  (5, 'centurion'),
  (6, 'rietondale'),
  (7, 'eldoraigne'),
  (8, 'midstream')
) as x(number, school)
join public.schools sc on sc.slug = x.school
join public.league_divisions d on d.slug = 'b' and d.season = 2026
join public.clubs c on c.id = d.club_id and c.slug = 'tssa'
on conflict (division_id, number) do nothing;

-- One fixture per pair of schools (28), only if this division has none yet.
insert into public.fixtures (division_id, play_date, home_team_id, away_team_id)
select d.id, null, h.id, a.id
from public.league_divisions d
join public.clubs c on c.id = d.club_id and c.slug = 'tssa'
join public.division_teams h on h.division_id = d.id
join public.division_teams a on a.division_id = d.id and a.number > h.number
where d.slug = 'b' and d.season = 2026
  and not exists (select 1 from public.fixtures f where f.division_id = d.id);

-- Scores per age group: (home team number, away team number, age, home runs, away runs).
insert into public.fixture_results (fixture_id, age_group, home_score, away_score)
select f.id, x.age, x.hs, x.aws
from (values
  (1, 2, 'U14', 17, 4),
  (1, 3, 'U14', 13, 5),
  (1, 4, 'U14', 4, 5),
  (1, 5, 'U14', 1, 13),
  (1, 6, 'U14', 9, 8),
  (1, 7, 'U14', 13, 15),
  (1, 8, 'U14', 9, 9),
  (2, 3, 'U14', 11, 9),
  (2, 4, 'U14', 0, 17),
  (2, 5, 'U14', 3, 18),
  (2, 6, 'U14', 3, 10),
  (2, 7, 'U14', 12, 5),
  (2, 8, 'U14', 3, 6),
  (3, 4, 'U14', 2, 12),
  (3, 5, 'U14', 4, 9),
  (3, 6, 'U14', 12, 7),
  (3, 7, 'U14', 9, 9),
  (3, 8, 'U14', 11, 9),
  (4, 5, 'U14', 6, 1),
  (4, 6, 'U14', 10, 1),
  (4, 7, 'U14', 18, 0),
  (4, 8, 'U14', 9, 8),
  (5, 6, 'U14', 7, 0),
  (5, 7, 'U14', 11, 1),
  (5, 8, 'U14', 13, 9),
  (6, 7, 'U14', 6, 10),
  (6, 8, 'U14', 6, 11),
  (7, 8, 'U14', 8, 17),
  (1, 2, 'U15', 1, 8),
  (1, 3, 'U15', 1, 18),
  (1, 4, 'U15', 2, 9),
  (1, 5, 'U15', 6, 3),
  (1, 6, 'U15', 6, 7),
  (1, 7, 'U15', 8, 15),
  (1, 8, 'U15', 1, 11),
  (2, 3, 'U15', 0, 19),
  (2, 5, 'U15', 5, 1),
  (2, 6, 'U15', 12, 5),
  (2, 7, 'U15', 6, 3),
  (2, 8, 'U15', 4, 4),
  (3, 4, 'U15', 19, 2),
  (3, 5, 'U15', 14, 5),
  (3, 6, 'U15', 19, 0),
  (3, 7, 'U15', 18, 11),
  (3, 8, 'U15', 15, 6),
  (4, 5, 'U15', 3, 16),
  (4, 6, 'U15', 9, 0),
  (4, 7, 'U15', 13, 13),
  (4, 8, 'U15', 8, 7),
  (5, 6, 'U15', 16, 6),
  (5, 7, 'U15', 6, 4),
  (5, 8, 'U15', 1, 6),
  (6, 7, 'U15', 2, 14),
  (6, 8, 'U15', 7, 9),
  (7, 8, 'U15', 1, 16),
  (1, 2, 'U16', 5, 18),
  (1, 3, 'U16', 1, 13),
  (1, 4, 'U16', 11, 13),
  (1, 5, 'U16', 1, 11),
  (1, 6, 'U16', 6, 12),
  (1, 7, 'U16', 15, 11),
  (1, 8, 'U16', 0, 17),
  (2, 3, 'U16', 10, 4),
  (2, 4, 'U16', 7, 0),
  (2, 5, 'U16', 11, 7),
  (2, 6, 'U16', 9, 6),
  (2, 7, 'U16', 16, 15),
  (2, 8, 'U16', 14, 6),
  (3, 4, 'U16', 11, 4),
  (3, 5, 'U16', 9, 2),
  (3, 6, 'U16', 17, 4),
  (3, 7, 'U16', 8, 9),
  (3, 8, 'U16', 13, 12),
  (4, 5, 'U16', 8, 12),
  (4, 6, 'U16', 7, 16),
  (4, 7, 'U16', 2, 17),
  (4, 8, 'U16', 3, 18),
  (5, 6, 'U16', 12, 10),
  (5, 7, 'U16', 10, 11),
  (5, 8, 'U16', 7, 10),
  (6, 7, 'U16', 10, 11),
  (6, 8, 'U16', 4, 16),
  (7, 8, 'U16', 14, 17),
  (1, 2, 'U19', 7, 0),
  (1, 3, 'U19', 10, 1),
  (1, 4, 'U19', 13, 2),
  (1, 5, 'U19', 1, 2),
  (1, 6, 'U19', 4, 1),
  (1, 7, 'U19', 7, 5),
  (1, 8, 'U19', 10, 1),
  (2, 3, 'U19', 6, 8),
  (2, 4, 'U19', 4, 6),
  (2, 5, 'U19', 4, 8),
  (2, 6, 'U19', 7, 7),
  (2, 7, 'U19', 11, 11),
  (2, 8, 'U19', 3, 8),
  (3, 4, 'U19', 7, 8),
  (3, 5, 'U19', 4, 7),
  (3, 6, 'U19', 5, 7),
  (3, 7, 'U19', 15, 15),
  (3, 8, 'U19', 2, 9),
  (4, 5, 'U19', 1, 14),
  (4, 6, 'U19', 11, 0),
  (4, 7, 'U19', 7, 10),
  (4, 8, 'U19', 9, 9),
  (5, 6, 'U19', 13, 0),
  (5, 7, 'U19', 11, 2),
  (5, 8, 'U19', 14, 1),
  (6, 7, 'U19', 9, 12),
  (6, 8, 'U19', 1, 13),
  (7, 8, 'U19', 10, 2)
) as x(hn, an, age, hs, aws)
join public.league_divisions d on d.slug = 'b' and d.season = 2026
join public.clubs c on c.id = d.club_id and c.slug = 'tssa'
join public.division_teams h on h.division_id = d.id and h.number = x.hn
join public.division_teams a on a.division_id = d.id and a.number = x.an
join public.fixtures f on f.division_id = d.id and f.home_team_id = h.id and f.away_team_id = a.id
on conflict (fixture_id, age_group) do update set home_score = excluded.home_score, away_score = excluded.away_score;
