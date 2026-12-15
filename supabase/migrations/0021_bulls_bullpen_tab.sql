-- Bulls Club (softball): Bullpen tab with the Minions profiles, after Roster/Diamond/Leaderboard.
insert into public.spaces (sport_id, club_id, slug, name_en, name_af, sort_order)
select c.sport_id, c.id, 'bullpen', 'Bullpen', 'Bullpen', 8
from public.clubs c
where c.slug = 'bulls-club' and c.sport_id = (select id from public.sports where slug = 'softball')
on conflict do nothing;
