-- TSA and TSSA league logos. Logo files are in public/clubs. Safe to run more than once.
update public.clubs c set logo_url = '/clubs/' || c.slug || '.png'
from public.sports s where s.id = c.sport_id and s.slug = 'softball' and c.slug in ('tsa', 'tssa');
