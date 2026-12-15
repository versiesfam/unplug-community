-- 0026: Google Maps embed on Directory entries (shown on /directory; set in Admin > Directory).
-- Sets the map for Crafford Stadium. Safe to run more than once.

alter table public.directory_entries add column if not exists map_embed_url text;
alter table public.directory_entries drop constraint if exists directory_entries_map_embed_url_check;
alter table public.directory_entries add constraint directory_entries_map_embed_url_check
  check (map_embed_url is null or map_embed_url like 'https://www.google.com/maps/embed?%');

update public.directory_entries
set map_embed_url = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3416.3474319443712!2d28.22040517518254!3d-25.731405077370724!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1e9561e3c7f44f0f%3A0xef346ef4c9a4c2c6!2sCrafford%20Stadium!5e1!3m2!1sen!2sza!4v1797350628773!5m2!1sen!2sza',
    updated_at = now()
where kind = 'venue' and name = 'Crafford Stadium';

-- Check: one row.
select name, left(map_embed_url, 60) as map from public.directory_entries where map_embed_url is not null;
