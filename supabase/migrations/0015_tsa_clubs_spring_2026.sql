-- TSA Clubs Spring 2026: pool phase of the TSA 2026 season, from "TSA Clubs Spring 2026 · League Dashboard.html"
-- (results as at 24 Oct 2026). Three divisions with two pools each: Ladies Reserve, Ladies Major and Men's Major.
-- Each pool is loaded as its own division (e.g. "Ladies Reserve Pool A") with 6 club teams in the "Open" age group,
-- one fixture per pairing (15 per pool) and the 78 recorded results. The 9 pairings without a result stay open so
-- scores can be added on the Fixtures page. Match dates are not in the file, so fixtures have no date.
-- Names: "Pitbulls" and "Braves" from the dashboard are loaded as "Mamelodi Pitbulls" and "Braves Men", as on the TSA fixture sheets.
-- Run after 0011 and 0012. Safe to run more than once.

insert into public.league_seasons (club_id, season, notes)
select c.id, 2026, 'Clubs Spring 2026. Pool phase: top 3 of each pool go to the Upper 6, bottom 3 to the Bottom 6.'
from public.clubs c join public.sports s on s.id = c.sport_id
where s.slug = 'softball' and c.slug = 'tsa'
on conflict (club_id, season) do update set notes = coalesce(public.league_seasons.notes, excluded.notes);

insert into public.league_divisions (club_id, season, slug, name, gender, notes, sort_order)
select c.id, 2026, x.slug, x.name, x.gender, x.notes, x.sort_order
from (values
  ('lr-a', 'Ladies Reserve Pool A', 'women', 'Clubs Spring 2026, pool phase. Results as at 24 Oct 2026 (TSA Clubs Spring 2026 league dashboard). Match dates were not on the dashboard.', 1),
  ('lr-b', 'Ladies Reserve Pool B', 'women', 'Clubs Spring 2026, pool phase. Results as at 24 Oct 2026 (TSA Clubs Spring 2026 league dashboard). Match dates were not on the dashboard.', 2),
  ('lm-a', 'Ladies Major Pool A', 'women', 'Clubs Spring 2026, pool phase. Results as at 24 Oct 2026 (TSA Clubs Spring 2026 league dashboard). Match dates were not on the dashboard. Not yet recorded: Valhalla Viqueens v Hurricanes, Red Sox v TUT Ladies, Emeris Rangers v Acadeo Ladies.', 3),
  ('lm-b', 'Ladies Major Pool B', 'women', 'Clubs Spring 2026, pool phase. Results as at 24 Oct 2026 (TSA Clubs Spring 2026 league dashboard). Match dates were not on the dashboard. Not yet recorded: Phoenix v Emeris Raiders, Veritas Eagles v Valhalla Apaches, Titans Gryphons v Valhalla Vixens.', 4),
  ('mm-a', 'Men''s Major Pool A', 'men', 'Clubs Spring 2026, pool phase. Results as at 24 Oct 2026 (TSA Clubs Spring 2026 league dashboard). Match dates were not on the dashboard. Not yet recorded: Hawks v Emeris Marines, Mamelodi Pitbulls v Braves Men, Jets Men v Titans Trojans.', 5),
  ('mm-b', 'Men''s Major Pool B', 'men', 'Clubs Spring 2026, pool phase. Results as at 24 Oct 2026 (TSA Clubs Spring 2026 league dashboard). Match dates were not on the dashboard. Not yet recorded: Acadeo Men v Cardinals, Titans Spartans v Magalies Giants, TUT Men v Acadeo Rookies.', 6)
) as x(slug, name, gender, notes, sort_order)
cross join public.clubs c join public.sports s on s.id = c.sport_id
where s.slug = 'softball' and c.slug = 'tsa'
on conflict (club_id, season, slug) do nothing;

insert into public.division_teams (division_id, number, label, age_groups)
select d.id, x.number, x.label, array['Open']::text[]
from (values
  ('lr-a', 1, 'Titans Ravens'),
  ('lr-a', 2, 'Bulls Ladies 1'),
  ('lr-a', 3, 'Valhalla Warriors'),
  ('lr-a', 4, 'Jets Ladies'),
  ('lr-a', 5, 'Titans Dragons'),
  ('lr-a', 6, 'Veritas Hawks'),
  ('lr-b', 1, 'Valhalla Chiefs'),
  ('lr-b', 2, 'Bulls Ladies 2'),
  ('lr-b', 3, 'Titans Stingers'),
  ('lr-b', 4, 'Bulls Ladies 3'),
  ('lr-b', 5, 'Veritas Falcons'),
  ('lr-b', 6, 'Braves Ladies'),
  ('lm-a', 1, 'Valhalla Viqueens'),
  ('lm-a', 2, 'Hurricanes'),
  ('lm-a', 3, 'Red Sox'),
  ('lm-a', 4, 'Emeris Rangers'),
  ('lm-a', 5, 'Acadeo Ladies'),
  ('lm-a', 6, 'TUT Ladies'),
  ('lm-b', 1, 'Phoenix'),
  ('lm-b', 2, 'Emeris Raiders'),
  ('lm-b', 3, 'Veritas Eagles'),
  ('lm-b', 4, 'Valhalla Apaches'),
  ('lm-b', 5, 'Titans Gryphons'),
  ('lm-b', 6, 'Valhalla Vixens'),
  ('mm-a', 1, 'Hawks'),
  ('mm-a', 2, 'Emeris Marines'),
  ('mm-a', 3, 'Mamelodi Pitbulls'),
  ('mm-a', 4, 'Jets Men'),
  ('mm-a', 5, 'Titans Trojans'),
  ('mm-a', 6, 'Braves Men'),
  ('mm-b', 1, 'Acadeo Men'),
  ('mm-b', 2, 'Cardinals'),
  ('mm-b', 3, 'Titans Spartans'),
  ('mm-b', 4, 'TUT Men'),
  ('mm-b', 5, 'Acadeo Rookies'),
  ('mm-b', 6, 'Magalies Giants')
) as x(div, number, label)
join public.clubs c on c.slug = 'tsa' join public.sports s on s.id = c.sport_id and s.slug = 'softball'
join public.league_divisions d on d.club_id = c.id and d.season = 2026 and d.slug = x.div
on conflict (division_id, number) do nothing;

-- One fixture per pairing in each pool (home = first team in the dashboard order), only if that pair has none yet.
insert into public.fixtures (division_id, play_date, home_team_id, away_team_id)
select d.id, null, h.id, a.id
from (values
  ('lr-a', 1, 2),
  ('lr-a', 1, 3),
  ('lr-a', 1, 4),
  ('lr-a', 1, 5),
  ('lr-a', 1, 6),
  ('lr-a', 2, 3),
  ('lr-a', 2, 4),
  ('lr-a', 2, 5),
  ('lr-a', 2, 6),
  ('lr-a', 3, 4),
  ('lr-a', 3, 5),
  ('lr-a', 3, 6),
  ('lr-a', 4, 5),
  ('lr-a', 4, 6),
  ('lr-a', 5, 6),
  ('lr-b', 1, 2),
  ('lr-b', 1, 3),
  ('lr-b', 1, 4),
  ('lr-b', 1, 5),
  ('lr-b', 1, 6),
  ('lr-b', 2, 3),
  ('lr-b', 2, 4),
  ('lr-b', 2, 5),
  ('lr-b', 2, 6),
  ('lr-b', 3, 4),
  ('lr-b', 3, 5),
  ('lr-b', 3, 6),
  ('lr-b', 4, 5),
  ('lr-b', 4, 6),
  ('lr-b', 5, 6),
  ('lm-a', 1, 2),
  ('lm-a', 1, 3),
  ('lm-a', 1, 4),
  ('lm-a', 1, 5),
  ('lm-a', 1, 6),
  ('lm-a', 2, 3),
  ('lm-a', 2, 4),
  ('lm-a', 2, 5),
  ('lm-a', 2, 6),
  ('lm-a', 3, 4),
  ('lm-a', 3, 5),
  ('lm-a', 3, 6),
  ('lm-a', 4, 5),
  ('lm-a', 4, 6),
  ('lm-a', 5, 6),
  ('lm-b', 1, 2),
  ('lm-b', 1, 3),
  ('lm-b', 1, 4),
  ('lm-b', 1, 5),
  ('lm-b', 1, 6),
  ('lm-b', 2, 3),
  ('lm-b', 2, 4),
  ('lm-b', 2, 5),
  ('lm-b', 2, 6),
  ('lm-b', 3, 4),
  ('lm-b', 3, 5),
  ('lm-b', 3, 6),
  ('lm-b', 4, 5),
  ('lm-b', 4, 6),
  ('lm-b', 5, 6),
  ('mm-a', 1, 2),
  ('mm-a', 1, 3),
  ('mm-a', 1, 4),
  ('mm-a', 1, 5),
  ('mm-a', 1, 6),
  ('mm-a', 2, 3),
  ('mm-a', 2, 4),
  ('mm-a', 2, 5),
  ('mm-a', 2, 6),
  ('mm-a', 3, 4),
  ('mm-a', 3, 5),
  ('mm-a', 3, 6),
  ('mm-a', 4, 5),
  ('mm-a', 4, 6),
  ('mm-a', 5, 6),
  ('mm-b', 1, 2),
  ('mm-b', 1, 3),
  ('mm-b', 1, 4),
  ('mm-b', 1, 5),
  ('mm-b', 1, 6),
  ('mm-b', 2, 3),
  ('mm-b', 2, 4),
  ('mm-b', 2, 5),
  ('mm-b', 2, 6),
  ('mm-b', 3, 4),
  ('mm-b', 3, 5),
  ('mm-b', 3, 6),
  ('mm-b', 4, 5),
  ('mm-b', 4, 6),
  ('mm-b', 5, 6)
) as x(div, hn, an)
join public.clubs c on c.slug = 'tsa' join public.sports s on s.id = c.sport_id and s.slug = 'softball'
join public.league_divisions d on d.club_id = c.id and d.season = 2026 and d.slug = x.div
join public.division_teams h on h.division_id = d.id and h.number = x.hn
join public.division_teams a on a.division_id = d.id and a.number = x.an
where not exists (
  select 1 from public.fixtures f where f.division_id = d.id
    and ((f.home_team_id = h.id and f.away_team_id = a.id) or (f.home_team_id = a.id and f.away_team_id = h.id))
);

-- Scores: (pool, home team number, away team number, home runs, away runs).
insert into public.fixture_results (fixture_id, age_group, home_score, away_score)
select f.id, 'Open', x.hs, x.aws
from (values
  ('lr-a', 1, 2, 0, 7),
  ('lr-a', 1, 3, 2, 18),
  ('lr-a', 1, 4, 7, 0),
  ('lr-a', 1, 5, 11, 14),
  ('lr-a', 1, 6, 0, 13),
  ('lr-a', 2, 3, 18, 9),
  ('lr-a', 2, 4, 15, 2),
  ('lr-a', 2, 5, 14, 6),
  ('lr-a', 2, 6, 16, 6),
  ('lr-a', 3, 4, 11, 12),
  ('lr-a', 3, 5, 11, 12),
  ('lr-a', 3, 6, 12, 13),
  ('lr-a', 4, 5, 0, 7),
  ('lr-a', 4, 6, 6, 14),
  ('lr-a', 5, 6, 7, 9),
  ('lr-b', 1, 2, 7, 0),
  ('lr-b', 1, 3, 12, 1),
  ('lr-b', 1, 4, 18, 4),
  ('lr-b', 1, 5, 10, 8),
  ('lr-b', 1, 6, 12, 2),
  ('lr-b', 2, 3, 4, 5),
  ('lr-b', 2, 4, 18, 6),
  ('lr-b', 2, 5, 5, 17),
  ('lr-b', 2, 6, 10, 11),
  ('lr-b', 3, 4, 14, 2),
  ('lr-b', 3, 5, 2, 19),
  ('lr-b', 3, 6, 7, 7),
  ('lr-b', 4, 5, 0, 15),
  ('lr-b', 4, 6, 3, 16),
  ('lr-b', 5, 6, 18, 5),
  ('lm-a', 1, 3, 3, 11),
  ('lm-a', 1, 4, 10, 0),
  ('lm-a', 1, 5, 15, 1),
  ('lm-a', 1, 6, 14, 3),
  ('lm-a', 2, 3, 8, 7),
  ('lm-a', 2, 4, 5, 15),
  ('lm-a', 2, 5, 19, 4),
  ('lm-a', 2, 6, 14, 0),
  ('lm-a', 3, 4, 15, 2),
  ('lm-a', 3, 5, 9, 2),
  ('lm-a', 4, 6, 23, 3),
  ('lm-a', 5, 6, 10, 13),
  ('lm-b', 1, 3, 9, 3),
  ('lm-b', 1, 4, 13, 0),
  ('lm-b', 1, 5, 16, 0),
  ('lm-b', 1, 6, 10, 0),
  ('lm-b', 2, 3, 11, 0),
  ('lm-b', 2, 4, 14, 1),
  ('lm-b', 2, 5, 19, 0),
  ('lm-b', 2, 6, 7, 0),
  ('lm-b', 3, 5, 20, 3),
  ('lm-b', 3, 6, 11, 0),
  ('lm-b', 4, 5, 16, 6),
  ('lm-b', 4, 6, 8, 9),
  ('mm-a', 1, 3, 7, 0),
  ('mm-a', 1, 4, 15, 0),
  ('mm-a', 1, 5, 17, 0),
  ('mm-a', 1, 6, 14, 3),
  ('mm-a', 2, 3, 10, 0),
  ('mm-a', 2, 4, 10, 2),
  ('mm-a', 2, 5, 19, 0),
  ('mm-a', 2, 6, 21, 2),
  ('mm-a', 3, 4, 10, 3),
  ('mm-a', 3, 5, 24, 12),
  ('mm-a', 4, 6, 22, 0),
  ('mm-a', 5, 6, 13, 2),
  ('mm-b', 1, 3, 2, 3),
  ('mm-b', 1, 4, 16, 7),
  ('mm-b', 1, 5, 16, 9),
  ('mm-b', 1, 6, 7, 1),
  ('mm-b', 2, 3, 13, 6),
  ('mm-b', 2, 4, 10, 0),
  ('mm-b', 2, 5, 26, 0),
  ('mm-b', 2, 6, 5, 5),
  ('mm-b', 3, 4, 10, 0),
  ('mm-b', 3, 5, 16, 1),
  ('mm-b', 4, 6, 3, 11),
  ('mm-b', 5, 6, 3, 18)
) as x(div, hn, an, hs, aws)
join public.clubs c on c.slug = 'tsa' join public.sports s on s.id = c.sport_id and s.slug = 'softball'
join public.league_divisions d on d.club_id = c.id and d.season = 2026 and d.slug = x.div
join public.division_teams h on h.division_id = d.id and h.number = x.hn
join public.division_teams a on a.division_id = d.id and a.number = x.an
join public.fixtures f on f.division_id = d.id and f.home_team_id = h.id and f.away_team_id = a.id
on conflict (fixture_id, age_group) do update set home_score = excluded.home_score, away_score = excluded.away_score;
