-- BETWEEN TWO PERSPECTIVES: initial account/profile/progress schema
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  role text not null default 'player' check (role in ('player','creator')),
  birth_date date,
  nationality text,
  created_at timestamptz not null default now()
);
create table if not exists public.player_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  current_chapter text,
  current_checkpoint text,
  progress_data jsonb not null default '{"completed_chapters":[],"memories":[],"achievements":[],"decisions":[]}'::jsonb,
  updated_at timestamptz not null default now()
);
create or replace function public.is_creator() returns boolean
language sql stable security definer set search_path=public
as $$ select exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='creator'); $$;
revoke all on function public.is_creator() from public;
grant execute on function public.is_creator() to authenticated;
alter table public.profiles enable row level security;
alter table public.player_progress enable row level security;
drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile" on public.profiles for select to authenticated using (id=auth.uid() or public.is_creator());
drop policy if exists "Player and creator can read progress" on public.player_progress;
create policy "Player and creator can read progress" on public.player_progress for select to authenticated using (user_id=auth.uid() or public.is_creator());
drop policy if exists "Player can update own progress" on public.player_progress;
create policy "Player can update own progress" on public.player_progress for update to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
drop policy if exists "Player can insert own progress" on public.player_progress;
create policy "Player can insert own progress" on public.player_progress for insert to authenticated with check (user_id=auth.uid());
grant select on public.profiles to authenticated;
grant select,insert,update on public.player_progress to authenticated;
-- Create your creator Auth user separately in Supabase Authentication > Users.
-- Then run this statement with YOUR creator user's UUID (never use SEU's UUID):
-- insert into public.profiles(id,display_name,role) values ('YOUR-AUTH-USER-UUID','LYAISKRA','creator')
-- on conflict(id) do update set role='creator',display_name='LYAISKRA';
