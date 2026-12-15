-- 0027: Directory districts under the province. Gauteng: Tshwane, JSA (Johannesburg), Ekurhuleni.
-- Entries are placed by their region. Admins can change a district on Admin > Directory. Safe to run more than once.

alter table public.directory_entries add column if not exists district text;

update public.directory_entries
set district = case region when 'Tshwane' then 'Tshwane' when 'Johannesburg' then 'JSA' when 'Ekurhuleni' then 'Ekurhuleni' end,
    updated_at = now()
where province = 'Gauteng' and district is null and region in ('Tshwane', 'Johannesburg', 'Ekurhuleni');

-- Check: counts per district, and Gauteng entries without a district (GASA is province-wide; VUT is in Sedibeng).
select district, count(*) from public.directory_entries where province = 'Gauteng' group by district order by district nulls last;
select kind, name, region from public.directory_entries where province = 'Gauteng' and district is null order by kind, name;
