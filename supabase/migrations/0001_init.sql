-- Unplug Sports Community: initial schema
-- Run in the Supabase SQL editor or with `supabase db push`.

create extension if not exists "pgcrypto";

-- ---------- Sports (sub-communities) ----------
create table public.sports (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_en text not null,
  name_af text not null,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

insert into public.sports (slug, name_en, name_af, sort_order) values
  ('softball', 'Softball', 'Sagtebal', 1),
  ('flag-football', 'Flag Football', 'Vlagvoetbal', 2);

-- ---------- Profiles and roles ----------
create type public.member_role as enum
  ('player','parent','coach','umpire','scorer','organiser','moderator','admin');

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text not null default '',
  avatar_url text,
  bio text,
  club text,
  province text,
  position text,
  locale text not null default 'en' check (locale in ('en','af')),
  date_of_birth date,
  is_minor boolean not null default false,
  is_vetted boolean not null default false,
  points int not null default 0,
  created_at timestamptz not null default now()
);

create table public.profile_roles (
  profile_id uuid references public.profiles on delete cascade,
  role public.member_role not null,
  primary key (profile_id, role)
);

create table public.profile_sports (
  profile_id uuid references public.profiles on delete cascade,
  sport_id uuid references public.sports on delete cascade,
  primary key (profile_id, sport_id)
);

-- Parent <-> child links. A child account is active only once approved.
create table public.guardian_links (
  parent_id uuid references public.profiles on delete cascade,
  child_id uuid references public.profiles on delete cascade,
  approved boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (parent_id, child_id)
);

-- Helper functions used by policies
create or replace function public.has_role(r public.member_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from profile_roles where profile_id = auth.uid() and role = r);
$$;

create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select public.has_role('admin') or public.has_role('moderator');
$$;

create or replace function public.is_minor(uid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select is_minor from profiles where id = uid), false);
$$;

-- ---------- Membership and purchases ----------
create type public.plan_code as enum ('monthly','yearly');
create type public.payment_status as enum ('pending','paid','failed','cancelled');
create type public.payment_method as enum ('payfast','eft');

create table public.products (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  kind text not null check (kind in ('membership','course','licence')),
  name_en text not null,
  name_af text not null,
  price_cents int not null,
  billing text check (billing in ('monthly','yearly','once')),
  is_active boolean not null default true
);

insert into public.products (code, kind, name_en, name_af, price_cents, billing) values
  ('member-monthly','membership','Unplug Member (monthly)','Unplug Lid (maandeliks)', 9900,'monthly'),
  ('member-yearly','membership','Unplug Member (yearly)','Unplug Lid (jaarliks)', 99000,'yearly'),
  ('course-3d-coaching','course','3D Coaching','3D Afrigting', 150000,'once'),
  ('course-umpire','course','Softball Umpire','Sagtebal Skeidsregter', 150000,'once');

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles on delete cascade,
  product_id uuid not null references public.products,
  method public.payment_method not null,
  status public.payment_status not null default 'pending',
  amount_cents int not null,
  reference text unique not null default upper(substr(replace(gen_random_uuid()::text,'-',''),1,10)),
  provider_payment_id text,
  provider_token text,
  confirmed_by uuid references public.profiles,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

-- What a member has access to. Written only by the server (service role) or admins.
create table public.entitlements (
  profile_id uuid references public.profiles on delete cascade,
  product_id uuid references public.products on delete cascade,
  valid_until timestamptz,          -- null = lifetime (courses)
  source_payment_id uuid references public.payments,
  primary key (profile_id, product_id)
);

create or replace function public.is_paid_member(uid uuid default auth.uid())
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from entitlements e join products p on p.id = e.product_id
    where e.profile_id = uid and p.kind = 'membership'
      and (e.valid_until is null or e.valid_until > now())
  );
$$;

-- ---------- Spaces and feed ----------
create table public.spaces (
  id uuid primary key default gen_random_uuid(),
  sport_id uuid references public.sports on delete cascade,  -- null = shared (e.g. Ministry)
  slug text not null,
  name_en text not null,
  name_af text not null,
  members_only boolean not null default false,
  roles public.member_role[],        -- null = everyone
  sort_order int not null default 0,
  unique (sport_id, slug)
);

insert into public.spaces (sport_id, slug, name_en, name_af, members_only, roles, sort_order)
select s.id, x.slug, x.name_en, x.name_af, x.members_only, x.roles::public.member_role[], x.sort_order
from public.sports s cross join (values
  ('announcements','Announcements','Aankondigings', false, null, 1),
  ('general','General','Algemeen', false, null, 2),
  ('coaching','Coaching','Afrigting', false, null, 3),
  ('parents','Parents','Ouers', false, '{parent,admin}', 6),
  ('members-lounge','Members Lounge','Ledesitkamer', true, null, 7)
) as x(slug, name_en, name_af, members_only, roles, sort_order);

insert into public.spaces (sport_id, slug, name_en, name_af, sort_order)
select id, 'umpiring', 'Umpiring', 'Skeidsregters', 4 from public.sports where slug = 'softball';
insert into public.spaces (sport_id, slug, name_en, name_af, sort_order)
select id, 'scoring', 'Scoring', 'Telling', 5 from public.sports where slug = 'softball';
insert into public.spaces (sport_id, slug, name_en, name_af, sort_order)
values (null, 'ministry', 'Ministry', 'Bediening', 10);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.spaces on delete cascade,
  author_id uuid not null references public.profiles on delete cascade,
  title text,
  body text not null,
  image_url text,
  video_url text,
  is_pinned boolean not null default false,
  is_hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.posts (space_id, is_pinned desc, created_at desc);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts on delete cascade,
  author_id uuid not null references public.profiles on delete cascade,
  body text not null,
  is_hidden boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.post_likes (
  post_id uuid references public.posts on delete cascade,
  profile_id uuid references public.profiles on delete cascade,
  primary key (post_id, profile_id)
);

create or replace function public.can_view_space(sp uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from spaces s where s.id = sp
      and (not s.members_only or public.is_paid_member() or public.is_staff())
      and (s.roles is null or public.is_staff() or exists (
            select 1 from profile_roles r where r.profile_id = auth.uid() and r.role = any(s.roles)))
  );
$$;

-- ---------- Classroom ----------
create table public.courses (
  id uuid primary key default gen_random_uuid(),
  sport_id uuid references public.sports on delete cascade,  -- null = all sports
  slug text unique not null,
  title_en text not null,
  title_af text not null,
  summary_en text,
  summary_af text,
  cover_url text,
  product_id uuid references public.products,   -- null = included with membership
  unlock_level int,                              -- optional Skool-style level unlock
  is_published boolean not null default false,
  sort_order int not null default 0
);

create table public.modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses on delete cascade,
  title_en text not null,
  title_af text not null,
  sort_order int not null default 0
);

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules on delete cascade,
  title_en text not null,
  title_af text not null,
  body_en text,
  body_af text,
  video_url text,
  pdf_url text,
  is_free_preview boolean not null default false,
  sort_order int not null default 0
);

create table public.lesson_progress (
  profile_id uuid references public.profiles on delete cascade,
  lesson_id uuid references public.lessons on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (profile_id, lesson_id)
);

create or replace function public.can_access_course(c uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_staff() or exists (
    select 1 from courses co where co.id = c and (
      (co.product_id is null and public.is_paid_member())
      or exists (select 1 from entitlements e where e.profile_id = auth.uid() and e.product_id = co.product_id)
    ));
$$;

insert into public.courses (sport_id, slug, title_en, title_af, summary_en, summary_af, product_id, is_published, sort_order)
select null, '3d-coaching', '3D Coaching: Heart • Mind • Body', '3D Afrigting: Hart • Gees • Liggaam',
  'From transactional to transformational coaching. 18 modules with workbook and video.',
  'Van transaksionele na transformerende afrigting. 18 modules met werkboek en video.',
  (select id from public.products where code = 'course-3d-coaching'), true, 1;
insert into public.courses (sport_id, slug, title_en, title_af, summary_en, summary_af, product_id, is_published, sort_order)
select s.id, 'softball-umpire', 'Softball Umpire Course', 'Sagtebal Skeidsregterskursus',
  'WBSC Fast Pitch rules 2026–2029, mechanics and case studies.',
  'WBSC Fast Pitch reëls 2026–2029, meganika en gevallestudies.',
  (select id from public.products where code = 'course-umpire'), true, 2
from public.sports s where s.slug = 'softball';

-- ---------- Calendar ----------
create table public.events (
  id uuid primary key default gen_random_uuid(),
  sport_id uuid references public.sports on delete cascade,
  title text not null,
  description text,
  location text,
  meeting_url text,
  starts_at timestamptz not null,
  ends_at timestamptz,
  members_only boolean not null default false,
  huddle_id uuid,
  created_by uuid references public.profiles,
  created_at timestamptz not null default now()
);

create table public.event_rsvps (
  event_id uuid references public.events on delete cascade,
  profile_id uuid references public.profiles on delete cascade,
  status text not null default 'going' check (status in ('going','maybe','no')),
  primary key (event_id, profile_id)
);

-- ---------- Huddles (Ministry small groups) ----------
create table public.huddles (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  focus text not null default 'Faith and Level 3 (Heart) of the 3D model',
  leader_id uuid not null references public.profiles,
  weekday int check (weekday between 0 and 6),
  meet_time time,
  meeting_url text,
  max_members int not null default 10,
  is_open boolean not null default true,
  study_guide_url text,
  created_at timestamptz not null default now()
);
alter table public.events add constraint events_huddle_fk foreign key (huddle_id) references public.huddles on delete cascade;

create table public.huddle_members (
  huddle_id uuid references public.huddles on delete cascade,
  profile_id uuid references public.profiles on delete cascade,
  status text not null default 'requested' check (status in ('requested','member')),
  primary key (huddle_id, profile_id)
);

create table public.huddle_messages (
  id uuid primary key default gen_random_uuid(),
  huddle_id uuid not null references public.huddles on delete cascade,
  author_id uuid not null references public.profiles on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

create table public.huddle_attendance (
  event_id uuid references public.events on delete cascade,
  profile_id uuid references public.profiles on delete cascade,
  primary key (event_id, profile_id)
);

create or replace function public.is_huddle_member(h uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_staff()
    or exists (select 1 from huddles where id = h and leader_id = auth.uid())
    or exists (select 1 from huddle_members where huddle_id = h and profile_id = auth.uid() and status = 'member');
$$;

-- ---------- Direct messages (adults only) ----------
create table public.direct_messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles on delete cascade,
  recipient_id uuid not null references public.profiles on delete cascade,
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------- Points ----------
create table public.point_events (
  id bigint generated always as identity primary key,
  profile_id uuid not null references public.profiles on delete cascade,
  points int not null,
  reason text not null,
  created_at timestamptz not null default now()
);

create or replace function public.award_points() returns trigger
language plpgsql security definer set search_path = public as $$
declare pts int; who uuid; why text;
begin
  if tg_table_name = 'posts' then pts := 5; who := new.author_id; why := 'post';
  elsif tg_table_name = 'comments' then pts := 2; who := new.author_id; why := 'comment';
  elsif tg_table_name = 'post_likes' then
    pts := 1; why := 'like_received';
    select author_id into who from posts where id = new.post_id;
    if who = new.profile_id then return new; end if;
  elsif tg_table_name = 'lesson_progress' then pts := 3; who := new.profile_id; why := 'lesson';
  end if;
  insert into point_events (profile_id, points, reason) values (who, pts, why);
  update profiles set points = points + pts where id = who;
  return new;
end $$;

create trigger posts_points after insert on public.posts for each row execute function public.award_points();
create trigger comments_points after insert on public.comments for each row execute function public.award_points();
create trigger likes_points after insert on public.post_likes for each row execute function public.award_points();
create trigger lessons_points after insert on public.lesson_progress for each row execute function public.award_points();

-- Level from points (Skool-style 1..9)
create or replace function public.level_for(points int) returns int language sql immutable as $$
  select case
    when points >= 8000 then 9 when points >= 4000 then 8 when points >= 2000 then 7
    when points >= 1000 then 6 when points >= 500 then 5 when points >= 200 then 4
    when points >= 60 then 3 when points >= 10 then 2 else 1 end;
$$;

-- ---------- New user bootstrap ----------
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, full_name, locale, date_of_birth, is_minor)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name',''),
    coalesce(new.raw_user_meta_data->>'locale','en'),
    nullif(new.raw_user_meta_data->>'date_of_birth','')::date,
    coalesce(nullif(new.raw_user_meta_data->>'date_of_birth','')::date > (current_date - interval '18 years'), false)
  );
  -- Only self-service roles can be chosen at sign-up; staff roles are granted by an admin.
  insert into profile_roles (profile_id, role)
  values (new.id, case when new.raw_user_meta_data->>'role' in ('player','parent','coach','umpire','scorer')
                       then (new.raw_user_meta_data->>'role')::member_role else 'player' end)
  on conflict do nothing;
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------- Row level security ----------
alter table public.sports enable row level security;
alter table public.profiles enable row level security;
alter table public.profile_roles enable row level security;
alter table public.profile_sports enable row level security;
alter table public.guardian_links enable row level security;
alter table public.products enable row level security;
alter table public.payments enable row level security;
alter table public.entitlements enable row level security;
alter table public.spaces enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.post_likes enable row level security;
alter table public.courses enable row level security;
alter table public.modules enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.events enable row level security;
alter table public.event_rsvps enable row level security;
alter table public.huddles enable row level security;
alter table public.huddle_members enable row level security;
alter table public.huddle_messages enable row level security;
alter table public.huddle_attendance enable row level security;
alter table public.direct_messages enable row level security;
alter table public.point_events enable row level security;

-- Public catalogue
create policy "sports readable" on public.sports for select using (true);
create policy "sports admin" on public.sports for all using (public.has_role('admin')) with check (public.has_role('admin'));
create policy "products readable" on public.products for select using (true);
create policy "products admin" on public.products for all using (public.has_role('admin')) with check (public.has_role('admin'));
create policy "spaces readable" on public.spaces for select using (true);
create policy "spaces admin" on public.spaces for all using (public.has_role('admin')) with check (public.has_role('admin'));
create policy "courses readable" on public.courses for select using (is_published or public.is_staff());
create policy "courses admin" on public.courses for all using (public.has_role('admin')) with check (public.has_role('admin'));
create policy "modules readable" on public.modules for select using (true);
create policy "modules admin" on public.modules for all using (public.has_role('admin')) with check (public.has_role('admin'));
-- Full lesson content only for free previews or members with access to the course.
create policy "lessons readable" on public.lessons for select using (
  auth.uid() is not null and (is_free_preview or public.can_access_course(
    (select course_id from modules m where m.id = module_id))));

-- Titles-only outline that every signed-in member can see (owner-run view bypasses lesson RLS).
create view public.lesson_outline as
  select id, module_id, title_en, title_af, is_free_preview, sort_order from public.lessons;
revoke all on public.lesson_outline from anon;
grant select on public.lesson_outline to authenticated;
create policy "lessons admin" on public.lessons for all using (public.has_role('admin')) with check (public.has_role('admin'));

-- Profiles: minors are hidden from everyone except themselves, their guardians and staff
create policy "profiles visible" on public.profiles for select using (
  auth.uid() is not null and (
    not is_minor or id = auth.uid() or public.is_staff()
    or exists (select 1 from guardian_links g where g.child_id = profiles.id and g.parent_id = auth.uid())
  ));
create policy "profiles self update" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

-- Members may edit their own profile, but not points, vetting or minor status.
create or replace function public.protect_profile_fields() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.has_role('admin') then
    new.points := old.points;
    new.is_vetted := old.is_vetted;
    new.is_minor := old.is_minor;
    new.date_of_birth := old.date_of_birth;
  end if;
  return new;
end $$;
create trigger profiles_protect before update on public.profiles
for each row execute function public.protect_profile_fields();
create policy "profiles staff update" on public.profiles for update using (public.has_role('admin'));

create policy "roles readable" on public.profile_roles for select using (auth.uid() is not null);
create policy "roles admin" on public.profile_roles for all using (public.has_role('admin')) with check (public.has_role('admin'));

create policy "profile sports own" on public.profile_sports for all using (profile_id = auth.uid()) with check (profile_id = auth.uid());
create policy "profile sports read" on public.profile_sports for select using (auth.uid() is not null);

create policy "guardian read" on public.guardian_links for select using (parent_id = auth.uid() or child_id = auth.uid() or public.is_staff());
create policy "guardian request" on public.guardian_links for insert with check (parent_id = auth.uid() and approved = false);
create policy "guardian approve" on public.guardian_links for update using (public.is_staff() or child_id = auth.uid());

-- Payments and entitlements: members see their own; only staff/server write
create policy "payments own" on public.payments for select using (profile_id = auth.uid() or public.has_role('admin'));
create policy "payments create own" on public.payments for insert with check (profile_id = auth.uid() and status = 'pending');
create policy "payments admin" on public.payments for update using (public.has_role('admin'));
create policy "entitlements own" on public.entitlements for select using (profile_id = auth.uid() or public.has_role('admin'));
create policy "entitlements admin" on public.entitlements for all using (public.has_role('admin')) with check (public.has_role('admin'));

-- Feed
create policy "posts read" on public.posts for select using (
  auth.uid() is not null and public.can_view_space(space_id) and (not is_hidden or public.is_staff()));
create policy "posts write" on public.posts for insert with check (
  author_id = auth.uid() and public.can_view_space(space_id)
  and (public.is_staff() or (select slug from spaces where id = space_id) <> 'announcements'));
create policy "posts edit own" on public.posts for update using (author_id = auth.uid() or public.is_staff());
create policy "posts delete" on public.posts for delete using (author_id = auth.uid() or public.is_staff());

create policy "comments read" on public.comments for select using (
  exists (select 1 from posts p where p.id = post_id and public.can_view_space(p.space_id)) and (not is_hidden or public.is_staff()));
create policy "comments write" on public.comments for insert with check (
  author_id = auth.uid() and exists (select 1 from posts p where p.id = post_id and public.can_view_space(p.space_id)));
create policy "comments edit" on public.comments for update using (author_id = auth.uid() or public.is_staff());
create policy "comments delete" on public.comments for delete using (author_id = auth.uid() or public.is_staff());

create policy "likes read" on public.post_likes for select using (auth.uid() is not null);
create policy "likes own" on public.post_likes for insert with check (profile_id = auth.uid());
create policy "likes remove" on public.post_likes for delete using (profile_id = auth.uid());

create policy "progress own" on public.lesson_progress for all using (profile_id = auth.uid()) with check (profile_id = auth.uid());

-- Calendar
create policy "events read" on public.events for select using (
  auth.uid() is not null
  and (not members_only or public.is_paid_member() or public.is_staff())
  and (huddle_id is null or public.is_huddle_member(huddle_id)));
create policy "events write" on public.events for insert with check (
  created_by = auth.uid() and (public.is_staff() or public.has_role('organiser')
    or (huddle_id is not null and exists (select 1 from huddles h where h.id = huddle_id and h.leader_id = auth.uid()))));
create policy "events edit" on public.events for update using (created_by = auth.uid() or public.is_staff());
create policy "rsvp own" on public.event_rsvps for all using (profile_id = auth.uid()) with check (profile_id = auth.uid());
create policy "rsvp read" on public.event_rsvps for select using (auth.uid() is not null);

-- Huddles
create policy "huddles read" on public.huddles for select using (auth.uid() is not null);
create policy "huddles manage" on public.huddles for all using (public.is_staff() or leader_id = auth.uid())
  with check (public.is_staff() or leader_id = auth.uid());
create policy "huddle members read" on public.huddle_members for select using (
  profile_id = auth.uid() or public.is_huddle_member(huddle_id));
create policy "huddle join" on public.huddle_members for insert with check (profile_id = auth.uid() and status = 'requested');
create policy "huddle leave" on public.huddle_members for delete using (
  profile_id = auth.uid() or exists (select 1 from huddles h where h.id = huddle_id and h.leader_id = auth.uid()) or public.is_staff());
create policy "huddle approve" on public.huddle_members for update using (
  exists (select 1 from huddles h where h.id = huddle_id and h.leader_id = auth.uid()) or public.is_staff());
create policy "huddle messages read" on public.huddle_messages for select using (public.is_huddle_member(huddle_id));
create policy "huddle messages write" on public.huddle_messages for insert with check (
  author_id = auth.uid() and public.is_huddle_member(huddle_id));
create policy "attendance leader" on public.huddle_attendance for all using (
  public.is_staff() or exists (select 1 from events e join huddles h on h.id = e.huddle_id
                               where e.id = event_id and h.leader_id = auth.uid()))
  with check (public.is_staff() or exists (select 1 from events e join huddles h on h.id = e.huddle_id
                               where e.id = event_id and h.leader_id = auth.uid()));
create policy "attendance self read" on public.huddle_attendance for select using (profile_id = auth.uid());

-- Direct messages: adults only, both sides
create policy "dm read" on public.direct_messages for select using (sender_id = auth.uid() or recipient_id = auth.uid());
create policy "dm send" on public.direct_messages for insert with check (
  sender_id = auth.uid() and not public.is_minor(sender_id) and not public.is_minor(recipient_id));
create policy "dm mark read" on public.direct_messages for update using (recipient_id = auth.uid());

create policy "points own" on public.point_events for select using (profile_id = auth.uid() or public.is_staff());
