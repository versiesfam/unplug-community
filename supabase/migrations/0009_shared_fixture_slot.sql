-- Teams can share a fixture slot: a team with slot = N plays team N's fixtures in its own age groups.
alter table public.division_teams add column if not exists slot int;

-- E-League 2027: slot 8 is Wonderboom B (U14, U15) and Garsfontein B (U19).
update public.division_teams t set slot = 8, note = 'Plays U19 in the team 8 fixtures (with Wonderboom B)'
from public.league_divisions d, public.clubs c
where d.id = t.division_id and d.slug = 'e' and d.season = 2027 and c.id = d.club_id and c.slug = 'tssa'
  and t.number = 11 and t.label = 'Garsfontein B';

update public.division_teams t set note = 'Plays U14 and U15 in the team 8 fixtures (Garsfontein B plays U19)'
from public.league_divisions d, public.clubs c
where d.id = t.division_id and d.slug = 'e' and d.season = 2027 and c.id = d.club_id and c.slug = 'tssa'
  and t.number = 8;
