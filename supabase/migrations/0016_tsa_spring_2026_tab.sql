insert into public.spaces (sport_id, club_id, slug, name_en, name_af, sort_order)
select c.sport_id, c.id, 'spring-2026', 'Clubs Spring 2026', 'Klubs Lente 2026', 3
from public.clubs c
where c.slug = 'tsa' and c.sport_id = (select id from public.sports where slug = 'softball')
on conflict do nothing;
update public.spaces set sort_order = 4
where slug = 'general' and sort_order = 3
and club_id = (select id from public.clubs where slug = 'tsa' and sport_id = (select id from public.sports where slug = 'softball'));
