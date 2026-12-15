-- 0035: Logos for 13 more Directory schools (files from Coach, in public/directory/schools/). Only fills schools without a logo. Safe to run more than once.
update public.directory_entries d set logo_url = v.logo, updated_at = now()
from (values
  ('Thornview (primary)', '/directory/schools/thornview-primary.png'),
  ('Booysens (primary)', '/directory/schools/booysens-primary.png'),
  ('Derdepoort (primary)', '/directory/schools/derdepoort-primary.png'),
  ('Genl Hendrik Schoeman (primary)', '/directory/schools/genl-hendrik-schoeman-primary.png'),
  ('Genl Nic Smit (primary)', '/directory/schools/genl-nic-smit-primary.png'),
  ('Hennopsrivier (primary)', '/directory/schools/hennopsrivier-primary.png'),
  ('Pepps Motheong (primary)', '/directory/schools/pepps-motheong-primary.png'),
  ('Rietfontein-Noord (primary)', '/directory/schools/rietfontein-noord-primary.png'),
  ('Simon Bekker (primary)', '/directory/schools/simon-bekker-primary.png'),
  ('Tuine (primary)', '/directory/schools/tuine-primary.png'),
  ('Tuinrand (primary)', '/directory/schools/tuinrand-primary.png'),
  ('Uniefees (primary)', '/directory/schools/uniefees-primary.png'),
  ('Voortrekker Eeufees (primary)', '/directory/schools/voortrekker-eeufees-primary.png')
) as v(name, logo)
where d.kind = 'school' and d.name = v.name and (d.logo_url is null or d.logo_url = '');

-- Check: schools still without a logo (expect only Atteridgeville (primary)).
select name, region from public.directory_entries where kind = 'school' and (logo_url is null or logo_url = '') order by region, name;
