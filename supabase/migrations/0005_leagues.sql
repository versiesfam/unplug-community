-- Leagues: a third kind of group in a sport, next to clubs and academies.
alter table public.clubs drop constraint if exists clubs_kind_check;
alter table public.clubs add constraint clubs_kind_check check (kind in ('club','academy','league'));

insert into public.clubs (sport_id, slug, name_en, name_af, description_en, description_af, kind, join_policy, sort_order)
select s.id, x.slug, x.name_en, x.name_af, x.d_en, x.d_af, 'league', 'open', x.sort_order
from public.sports s cross join (values
  ('tsa', 'TSA', 'TSA', 'TSA league fixtures, results and news.', 'TSA-liga se wedstryde, uitslae en nuus.', 1),
  ('tssa', 'TSSA', 'TSSA', 'TSSA league fixtures, results and news.', 'TSSA-liga se wedstryde, uitslae en nuus.', 2),
  ('unplug-league', 'Unplug League', 'Unplug Liga', 'The Unplug league: fixtures, results and news.', 'Die Unplug-liga: wedstryde, uitslae en nuus.', 3)
) as x(slug, name_en, name_af, d_en, d_af, sort_order)
where s.slug = 'softball'
on conflict do nothing;

insert into public.spaces (sport_id, club_id, slug, name_en, name_af, sort_order)
select c.sport_id, c.id, x.slug, x.name_en, x.name_af, x.sort_order
from public.clubs c cross join (values
  ('announcements', 'Announcements', 'Aankondigings', 1),
  ('fixtures', 'Fixtures and results', 'Wedstryde en uitslae', 2),
  ('general', 'General', 'Algemeen', 3)
) as x(slug, name_en, name_af, sort_order)
where c.kind = 'league'
on conflict do nothing;
