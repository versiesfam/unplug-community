-- Bulls Club (softball): Bullpen tab (Minions profiles) and Coaches & Managers tab, after Roster/Diamond/Leaderboard.
insert into public.spaces (sport_id, club_id, slug, name_en, name_af, sort_order)
select c.sport_id, c.id, x.slug, x.name_en, x.name_af, x.sort_order
from public.clubs c cross join (values ('bullpen', 'Bullpen', 'Bullpen', 8), ('coaches', 'Coaches & Managers', 'Afrigters & Bestuurders', 9)) as x(slug, name_en, name_af, sort_order)
where c.slug = 'bulls-club' and c.sport_id = (select id from public.sports where slug = 'softball')
on conflict do nothing;
