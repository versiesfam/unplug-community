-- 0019: Parent consent for under-18 members (POPIA).
-- Under-18 sign-ups stay "pending" until a parent or guardian approves them.

alter table public.profiles add column if not exists consent_status text not null default 'not_needed';
alter table public.profiles drop constraint if exists profiles_consent_status_check;
alter table public.profiles add constraint profiles_consent_status_check
  check (consent_status in ('not_needed', 'pending', 'approved', 'declined'));

-- Existing under-18 members: approved if a parent link is already approved, otherwise pending.
update public.profiles p set consent_status = 'approved'
where p.is_minor and exists (select 1 from public.guardian_links g where g.child_id = p.id and g.approved);
update public.profiles set consent_status = 'pending' where is_minor and consent_status = 'not_needed';

create table if not exists public.guardian_requests (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.profiles on delete cascade,
  child_name text not null default '',
  child_dob date,
  parent_name text not null,
  parent_email text not null,
  parent_id uuid references public.profiles on delete set null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'declined', 'cancelled')),
  responded_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists guardian_requests_email on public.guardian_requests (lower(parent_email));
alter table public.guardian_requests enable row level security;
drop policy if exists "guardian requests read" on public.guardian_requests;
create policy "guardian requests read" on public.guardian_requests for select using (
  child_id = auth.uid() or parent_id = auth.uid() or public.is_staff()
  or lower(parent_email) = lower(auth.jwt() ->> 'email'));

-- Creates a request for a child and links it to the parent's account if one exists.
create or replace function public.create_guardian_request(child uuid, p_name text, p_email text)
returns uuid language plpgsql security definer set search_path = public as $$
declare rid uuid; pid uuid; pr profiles;
begin
  select * into pr from profiles where id = child;
  select id into pid from auth.users where lower(email) = lower(trim(p_email)) limit 1;
  update guardian_requests set status = 'cancelled' where child_id = child and status = 'pending';
  insert into guardian_requests (child_id, child_name, child_dob, parent_name, parent_email, parent_id)
  values (child, coalesce(pr.full_name, ''), pr.date_of_birth, trim(p_name), lower(trim(p_email)), pid)
  returning id into rid;
  return rid;
end $$;
revoke execute on function public.create_guardian_request(uuid, text, text) from public, anon, authenticated;

-- A pending child asks again (e.g. after a decline or a typo in the email).
create or replace function public.request_guardian(p_name text, p_email text)
returns uuid language plpgsql security definer set search_path = public as $$
declare rid uuid;
begin
  if not exists (select 1 from profiles where id = auth.uid() and is_minor and consent_status <> 'approved') then
    raise exception 'Not needed';
  end if;
  if lower(trim(p_email)) = lower(auth.jwt() ->> 'email') then
    raise exception 'Use your parent''s email address, not your own';
  end if;
  rid := create_guardian_request(auth.uid(), p_name, p_email);
  perform set_config('app.consent', 'on', true);
  update profiles set consent_status = 'pending' where id = auth.uid();
  return rid;
end $$;

-- The parent approves or declines. Matches on the parent's signed-in email.
create or replace function public.respond_guardian_request(req uuid, approve boolean)
returns void language plpgsql security definer set search_path = public as $$
declare r guardian_requests;
begin
  select * into r from guardian_requests
  where id = req and status = 'pending' and lower(parent_email) = lower(auth.jwt() ->> 'email');
  if not found then raise exception 'Request not found'; end if;
  if public.is_minor(auth.uid()) then raise exception 'A parent or guardian must be 18 or older'; end if;
  perform set_config('app.consent', 'on', true);
  update guardian_requests set status = case when approve then 'approved' else 'declined' end,
    parent_id = auth.uid(), responded_at = now() where id = req;
  if approve then
    insert into guardian_links (parent_id, child_id, approved) values (auth.uid(), r.child_id, true)
    on conflict (parent_id, child_id) do update set approved = true;
    insert into profile_roles (profile_id, role) values (auth.uid(), 'parent') on conflict do nothing;
    update profiles set consent_status = 'approved' where id = r.child_id;
  else
    update profiles set consent_status = 'declined' where id = r.child_id and consent_status <> 'approved';
  end if;
end $$;

-- The parent withdraws consent. The child is locked again until a parent approves.
create or replace function public.withdraw_guardian_consent(child uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  delete from guardian_links where parent_id = auth.uid() and child_id = child;
  if not found then raise exception 'Not linked'; end if;
  perform set_config('app.consent', 'on', true);
  update profiles set consent_status = 'declined' where id = child and is_minor
    and not exists (select 1 from guardian_links g where g.child_id = child and g.approved);
end $$;

-- Sign-up: work out age, and create the parent request for under-18s.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare dob date; minor boolean;
begin
  dob := nullif(new.raw_user_meta_data ->> 'date_of_birth', '')::date;
  minor := coalesce(dob > (current_date - interval '18 years'), false);
  insert into profiles (id, full_name, locale, date_of_birth, is_minor, consent_status)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'locale', 'en'), dob, minor,
    case when minor then 'pending' else 'not_needed' end);
  insert into profile_roles (profile_id, role)
  values (new.id, case when new.raw_user_meta_data ->> 'role' in ('player','parent','coach','umpire','scorer')
    then (new.raw_user_meta_data ->> 'role')::member_role else 'player' end)
  on conflict do nothing;
  if minor and coalesce(new.raw_user_meta_data ->> 'parent_email', '') <> '' then
    perform create_guardian_request(new.id, coalesce(new.raw_user_meta_data ->> 'parent_name', ''),
      new.raw_user_meta_data ->> 'parent_email');
  end if;
  return new;
end $$;

-- Members can't change their own consent status, age, points or vetting.
create or replace function public.protect_profile_fields() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.has_role('admin')
     and coalesce(current_setting('app.consent', true), '') <> 'on' then
    new.points := old.points;
    new.is_vetted := old.is_vetted;
    new.is_minor := old.is_minor;
    new.date_of_birth := old.date_of_birth;
    new.consent_status := old.consent_status;
  end if;
  return new;
end $$;

-- Tighten old guardian rules: only approved parents see a child's profile,
-- and links are made by the functions above (or staff), not directly.
drop policy if exists "profiles visible" on public.profiles;
create policy "profiles visible" on public.profiles for select using (
  auth.uid() is not null and (
    not is_minor or id = auth.uid() or public.is_staff()
    or exists (select 1 from guardian_links g where g.child_id = profiles.id and g.parent_id = auth.uid() and g.approved)
  ));
drop policy if exists "guardian request" on public.guardian_links;
drop policy if exists "guardian approve" on public.guardian_links;
create policy "guardian approve" on public.guardian_links for update using (public.is_staff());
