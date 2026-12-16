-- 0036: Free Resources (anyone, also visitors) and Member Resources (logged-in members).
-- Admins upload files (PDF, video, Word/Excel/PowerPoint, images, ...) or add a link (e.g. YouTube for large videos)
-- on Admin > Resources. Files live in the private "resources" Storage bucket and are served
-- through short-lived signed links after the app checks the reader may see them.

create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  audience text not null default 'free' check (audience in ('free','members')),
  title text not null,
  description text,
  category text,
  file_path text,            -- path in the "resources" bucket (null for links)
  file_name text,
  mime_type text,
  size_bytes bigint,
  url text,                  -- external link (YouTube, Vimeo, Google Drive, ...) instead of a file
  published boolean not null default true,
  sort_order int not null default 50,
  created_by uuid references public.profiles on delete set null,
  created_at timestamptz not null default now(),
  check (file_path is not null or url is not null)
);

create index if not exists resources_audience_idx on public.resources (audience, published, sort_order);

alter table public.resources enable row level security;
drop policy if exists "resources read" on public.resources;
create policy "resources read" on public.resources for select using (
  (published and (audience = 'free' or auth.uid() is not null)) or public.is_staff()
);
drop policy if exists "resources manage" on public.resources;
create policy "resources manage" on public.resources for all
  using (public.has_role('admin')) with check (public.has_role('admin'));
grant select on public.resources to anon;
grant select, insert, update, delete on public.resources to authenticated, service_role;

-- Private bucket. 50 MB per file = the Supabase free plan maximum; bigger videos go on YouTube as a link.
insert into storage.buckets (id, name, public, file_size_limit)
values ('resources', 'resources', false, 52428800)
on conflict (id) do update set public = false, file_size_limit = 52428800;
