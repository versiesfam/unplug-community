-- Table privileges for the Supabase API roles.
-- Newer Supabase projects don't grant these automatically on tables created in SQL.
-- Row level security policies in 0001 still decide which rows each member can see.

grant usage on schema public to anon, authenticated, service_role;

grant select, insert, update, delete on all tables in schema public to authenticated, service_role;
grant usage, select on all sequences in schema public to authenticated, service_role;
grant execute on all functions in schema public to authenticated, service_role;

-- Logged-out visitors can see the sport list and prices only.
grant select on public.sports, public.products to anon;

alter default privileges in schema public grant select, insert, update, delete on tables to authenticated, service_role;
alter default privileges in schema public grant usage, select on sequences to authenticated, service_role;
alter default privileges in schema public grant execute on functions to authenticated, service_role;
