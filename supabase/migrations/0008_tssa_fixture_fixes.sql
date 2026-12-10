-- Corrections from Coach (TSSA 2027 high school leagues).

-- F-League has 11 teams: "team 6" was a mistake in the PDF. Its opponents have a bye
-- in those rounds, so keep the fixtures and turn team 6 into a bye before removing it.
with t6 as (
  select t.id from public.division_teams t
  join public.league_divisions d on d.id = t.division_id and d.slug = 'f' and d.season = 2027
  join public.clubs c on c.id = d.club_id and c.slug = 'tssa'
  where t.number = 6 and t.school_id is null
)
update public.fixtures f set
  home_team_id = case when f.home_team_id in (select id from t6) then null else f.home_team_id end,
  away_team_id = case when f.away_team_id in (select id from t6) then null else f.away_team_id end
where f.home_team_id in (select id from t6) or f.away_team_id in (select id from t6);

delete from public.division_teams t
using public.league_divisions d, public.clubs c
where d.id = t.division_id and d.slug = 'f' and d.season = 2027 and c.id = d.club_id and c.slug = 'tssa'
  and t.number = 6 and t.school_id is null;

update public.league_divisions d set notes =
  'Tshwane Championship semi-finals: Plate 8 Oct, Cup 9 Oct, Crafford. Finals (Div A, B, C & F Cup & Plate): 16 Oct, Crafford. Gauteng Championship (U15 & U19 district teams): 23 Oct, TBC.'
from public.clubs c where c.id = d.club_id and c.slug = 'tssa' and d.slug = 'f' and d.season = 2027;

-- E-League: Garsfontein B plays U19 only (no fixtures for it in the PDF yet).
insert into public.division_teams (division_id, number, school_id, label, age_groups, note)
select d.id, 11, s.id, 'Garsfontein B', array['U19']::text[], 'U19 fixtures not in the 2027 fixture list yet'
from public.league_divisions d
join public.clubs c on c.id = d.club_id and c.slug = 'tssa'
join public.schools s on s.slug = 'garsfontein'
where d.slug = 'e' and d.season = 2027
on conflict (division_id, number) do nothing;

-- Centurion B: U14, U15, U19. Wonderboom B: U14, U15.
update public.division_teams t set age_groups = x.ages
from public.league_divisions d, public.clubs c, (values
  (1, array['U14','U15','U19']::text[]),
  (8, array['U14','U15']::text[])
) as x(number, ages)
where d.id = t.division_id and d.slug = 'e' and d.season = 2027 and c.id = d.club_id and c.slug = 'tssa' and t.number = x.number;

update public.league_divisions d set notes =
  'D & E league winners must be at the Tshwane finals prize-giving, 16 Oct, Crafford.'
from public.clubs c where c.id = d.club_id and c.slug = 'tssa' and d.slug = 'e' and d.season = 2027;
