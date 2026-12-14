insert into public.spaces (sport_id, club_id, slug, name_en, name_af, sort_order)
select c.sport_id, c.id, x.slug, x.name_en, x.name_af, x.sort_order
from public.clubs c cross join (values ('roster', 'Roster', 'Spanlys', 5), ('diamond', 'Diamond', 'Diamant', 6), ('leaderboard', 'Leaderboard', 'Ranglys', 7)) as x(slug, name_en, name_af, sort_order)
where c.slug = 'bulls-club' and c.sport_id = (select id from public.sports where slug = 'softball')
on conflict do nothing;
