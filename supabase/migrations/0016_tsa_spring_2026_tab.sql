-- TSA: new "Clubs Spring 2026" tab that shows the TSA Clubs Spring 2026 dashboard page exactly as supplied
-- (public/leagues/tsa-clubs-spring-2026.html). Sits after "Fixtures and results". Safe to run more than once.

insert into public.spaces (sport_id, club_id, slug, name_en, name_af, sort_order)
select c.sport_id, c.id, 'spring-2026', 'Clubs Spring 2026', 'Klubs Lente 2026', 3
from public.clubs c join public.sports s on s.id = c.sport_id
where s.slug = 'softball' and c.slug = 'tsa'
on conflict do nothing;

update public.spaces sp set sort_order = 4
from public.clubs c join public.sports s on s.id = c.sport_id
where sp.club_id = c.id and s.slug = 'softball' and c.slug = 'tsa' and sp.slug = 'general' and sp.sort_order = 3;
