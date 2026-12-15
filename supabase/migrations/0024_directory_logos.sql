-- 0024: Logos for SA Softball Directory entries (files in public/directory/).
-- Only fills entries that have no logo yet, so logos set by hand in Admin > Directory stay as they are.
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
where d.name = v.name and (d.logo_url is null or d.logo_url = '');

-- Check: should list 19 rows with a logo.
select name, logo_url from public.directory_entries
where logo_url like '/directory/%' or name = 'Unplug League' order by sort_order, name;
