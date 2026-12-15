-- 0028: Sedibeng district in Gauteng; Vaal University of Technology goes under it. Safe to run more than once.
update public.directory_entries set district = 'Sedibeng', updated_at = now()
where province = 'Gauteng' and region = 'Sedibeng' and district is null;

-- Check: Vaal University of Technology | Sedibeng
select name, district from public.directory_entries where district = 'Sedibeng';
