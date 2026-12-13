-- Unplug Academy logo (Unplug Sports main logo). Logo file is in public/clubs. Safe to run more than once.
update public.clubs c set logo_url = '/clubs/unplug-academy.png'
from public.sports s where s.id = c.sport_id and s.slug = 'softball' and c.slug = 'unplug-academy';
