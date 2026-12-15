-- 0024: SA Softball Directory: logos (files in public/directory/), new Universities category,
-- Varsity College renamed to Emeris, Western Province Softball Federation renamed to Western Cape Softball Association (WCSA),
-- new entries for TUT and VUT. Safe to run more than once.

-- New kind 'university'.
alter table public.directory_entries drop constraint if exists directory_entries_kind_check;
alter table public.directory_entries add constraint directory_entries_kind_check
  check (kind in ('association','league','club','academy','university','school','venue'));

-- Varsity College is now Emeris.
update public.directory_entries set name = 'Emeris', kind = 'university', logo_url = '/directory/emeris.png',
  description_en = coalesce(description_en, 'Softball at Emeris (formerly Varsity College).'),
  description_af = coalesce(description_af, 'Sagtebal by Emeris (voorheen Varsity College).'),
  updated_at = now()
where name = 'Varsity College Softball';

-- Western Province Softball Federation is now Western Cape Softball Association.
update public.directory_entries set name = 'Western Cape Softball Association', short_name = 'WCSA', logo_url = '/directory/wcsa.png',
  description_en = replace(description_en, 'Provincial softball federation', 'Provincial softball association'),
  description_af = replace(description_af, 'Provinsiale sagtebalfederasie', 'Provinsiale sagtebalvereniging'),
  updated_at = now()
where name = 'Western Province Softball Federation';

-- Other entries that mention the old name (Falcons).
update public.directory_entries set
  description_en = replace(description_en, 'Western Province Softball Federation', 'Western Cape Softball Association'),
  description_af = replace(description_af, 'Westelike Provinsie Sagtebalfederasie', 'Wes-Kaapse Sagtebalvereniging'),
  updated_at = now()
where description_en like '%Western Province Softball Federation%' or description_af like '%Westelike Provinsie Sagtebalfederasie%';

-- TUT and VUT.
insert into public.directory_entries (sport_id, kind, name, short_name, description_en, description_af, province, region, city, logo_url, sort_order, source_url)
select (select id from public.sports where slug='softball'), 'university', v.name, v.short_name, v.en, v.af, 'Gauteng', v.region, v.city, v.logo, v.sort, 'https://unplugsports.co.za/'
from (values
  ('Tshwane University of Technology', 'TUT', 'Softball at Tshwane University of Technology.', 'Sagtebal by die Tshwane Universiteit van Tegnologie.', 'Tshwane', 'Pretoria', '/directory/tut.png', 10),
  ('Vaal University of Technology', 'VUT', 'Softball at Vaal University of Technology.', 'Sagtebal by die Vaal Universiteit van Tegnologie.', 'Sedibeng', 'Vanderbijlpark', '/directory/vut.png', 11)
) as v(name, short_name, en, af, region, city, logo, sort)
where not exists (select 1 from public.directory_entries d where d.name = v.name);

-- Logos for existing entries.
update public.directory_entries d set logo_url = v.logo, updated_at = now()
from (values
  ('World Baseball Softball Confederation', '/directory/wbsc.png'),
  ('Softball South Africa', '/directory/ssa.png'),
  ('Gauteng Softball Association', '/directory/gasa.png'),
  ('Limpopo Softball Association', '/directory/lsa.png'),
  ('Free State Softball Association', '/directory/fssa.png'),
  ('North West Softball Association', '/directory/nwsa.png'),
  ('Mandela Bay Softball Association', '/directory/mbsa.png'),
  ('Mpumalanga Softball Association', '/directory/msa.png'),
  ('Johannesburg Schools Softball Association', '/directory/jsa.png'),
  ('KZN Schools Softball', '/directory/kzn-schools.png'),
  ('Unplug League', '/clubs/unplug-academy.png'),
  ('Moot Titans Softball Club', '/directory/moot-titans.png'),
  ('Veritas Softball Club', '/directory/veritas.png'),
  ('Valhalla Baseball Softball Club', '/directory/valhalla.png'),
  ('Hurricanes Softball Club', '/directory/hurricanes.png'),
  ('Braves Softball Club', '/directory/braves.png'),
  ('Mamelodi Pitbulls Softball Club', '/directory/mamelodi-pitbulls.png'),
  ('Acadeo Baseball and Softball Club', '/directory/acadeo.png'),
  ('Mets Randburg Softball Club', '/directory/mets-randburg.png')
) as v(name, logo)
where d.name = v.name and (d.logo_url is null or d.logo_url = '');  -- only entries without a logo

-- Check: 23 rows with a logo (Universities: Emeris, TUT, VUT).
select kind, name, short_name, logo_url from public.directory_entries
where logo_url like '/directory/%' or name = 'Unplug League' order by kind, sort_order, name;
