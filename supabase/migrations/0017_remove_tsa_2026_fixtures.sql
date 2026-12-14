delete from public.league_divisions
where season = 2026 and club_id = (select id from public.clubs where slug = 'tsa' and sport_id = (select id from public.sports where slug = 'softball'));
update public.league_seasons set notes = null
where season = 2026 and club_id = (select id from public.clubs where slug = 'tsa' and sport_id = (select id from public.sports where slug = 'softball'));
