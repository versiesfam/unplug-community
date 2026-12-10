-- Bulls Club logo (softball), and a Bulls club under Flag Football with its own logo and spaces.
-- Logo files are in public/clubs. Safe to run more than once.
update public.clubs c set logo_url = '/clubs/bulls-club.png'
from public.sports s where s.id = c.sport_id and s.slug = 'softball' and c.slug = 'bulls-club';

insert into public.clubs (sport_id, slug, name_en, name_af, description_en, description_af, logo_url, sort_order)
select s.id, 'bulls', 'Bulls', 'Bulls',
  'Players, parents and coaches of the Bulls flag football club.',
  'Spelers, ouers en afrigters van die Bulls vlagvoetbalklub.',
  '/clubs/bulls-flag-football.png', 1
from public.sports s where s.slug = 'flag-football'
on conflict do nothing;

insert into public.spaces (sport_id, club_id, slug, name_en, name_af, sort_order)
select c.sport_id, c.id, x.slug, x.name_en, x.name_af, x.sort_order
from public.clubs c join public.sports s on s.id = c.sport_id and s.slug = 'flag-football'
cross join (values
  ('announcements', 'Announcements', 'Aankondigings', 1),
  ('general', 'General', 'Algemeen', 2),
  ('training', 'Training and fixtures', 'Oefening en wedstryde', 3),
  ('parents', 'Parents', 'Ouers', 4)
) as x(slug, name_en, name_af, sort_order)
where c.slug = 'bulls'
on conflict do nothing;
