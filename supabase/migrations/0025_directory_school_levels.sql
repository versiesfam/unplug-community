-- 0025: Directory Schools split into High schools and Primary schools (directory_entries.school_level).
-- Admins can change a school's level on Admin > Directory. Safe to run more than once.

alter table public.directory_entries add column if not exists school_level text;
alter table public.directory_entries drop constraint if exists directory_entries_school_level_check;
alter table public.directory_entries add constraint directory_entries_school_level_check
  check (school_level is null or school_level in ('high','primary'));

-- Primary: TSSA primary schools ("(primary)" in the name) and KZN "... Primary".
update public.directory_entries set school_level = 'primary', updated_at = now()
where kind = 'school' and school_level is null
  and (name ilike '%(primary)%' or name ilike '% primary' or leagues ilike 'TSSA primary%');

-- High: TSSA high schools (linked to the community's schools), KZN high schools and colleges, JSA schools.
update public.directory_entries set school_level = 'high', updated_at = now()
where kind = 'school' and school_level is null
  and (school_id is not null
       or leagues ilike 'TSSA high school%'
       or name in ('Hillcrest High School','Durban Girls High School','Durban Girls College','Westville Girls High School',
                   'Westville Boys High School','Glenwood High School','Northwood School','Kloof High School','Amanzimtoti High School')
       or leagues = 'JSA');

-- Check: every school should have a level (no rows with null).
select school_level, count(*) from public.directory_entries where kind = 'school' group by school_level order by 1;
