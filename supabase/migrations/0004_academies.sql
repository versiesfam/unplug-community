-- Academies are listed separately from clubs. Same membership and privacy rules.
alter table public.clubs add column if not exists kind text not null default 'club'
  check (kind in ('club','academy'));
update public.clubs set kind = 'academy' where slug = 'unplug-academy';
