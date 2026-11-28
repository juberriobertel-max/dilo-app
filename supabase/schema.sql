-- Dilo: esquema Supabase Postgres con RLS seguro
-- Ejecuta este archivo en el SQL Editor de tu proyecto Supabase.

create table if not exists public.user_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state_json jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_user_progress_updated_at on public.user_progress;
create trigger trg_user_progress_updated_at
  before update on public.user_progress
  for each row
  execute function public.set_updated_at();

alter table public.user_progress enable row level security;

drop policy if exists "user_progress_select_own" on public.user_progress;
create policy "user_progress_select_own"
  on public.user_progress
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "user_progress_insert_own" on public.user_progress;
create policy "user_progress_insert_own"
  on public.user_progress
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "user_progress_update_own" on public.user_progress;
create policy "user_progress_update_own"
  on public.user_progress
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "user_progress_delete_own" on public.user_progress;
create policy "user_progress_delete_own"
  on public.user_progress
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Eventos de analítica básica y retención
create table if not exists public.analytics_events (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete set null,
  event_name text not null,
  props jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_analytics_events_name_created
  on public.analytics_events (event_name, created_at desc);

alter table public.analytics_events enable row level security;

drop policy if exists "analytics_insert_anon_or_own" on public.analytics_events;
create policy "analytics_insert_anon_or_own"
  on public.analytics_events
  for insert
  to anon, authenticated
  with check (user_id is null or (select auth.uid()) = user_id);

drop policy if exists "analytics_select_own" on public.analytics_events;
create policy "analytics_select_own"
  on public.analytics_events
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- Ligas por habilidad (Dilo 2.0)
create table if not exists public.league_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Estudiante',
  avatar_emoji text not null default '🦜',
  lang text not null default 'en',
  league_tier text not null default 'bronze',
  skill_score integer not null default 0,
  speaking_avg integer not null default 0,
  accuracy_avg integer not null default 0,
  streak integer not null default 0,
  updated_at timestamptz not null default now()
);

create index if not exists idx_league_profiles_tier_score
  on public.league_profiles (league_tier, skill_score desc);

drop trigger if exists trg_league_profiles_updated_at on public.league_profiles;
create trigger trg_league_profiles_updated_at
  before update on public.league_profiles
  for each row
  execute function public.set_updated_at();

alter table public.league_profiles enable row level security;

drop policy if exists "league_profiles_select_public" on public.league_profiles;
create policy "league_profiles_select_public"
  on public.league_profiles
  for select
  to anon, authenticated
  using (true);

drop policy if exists "league_profiles_insert_own" on public.league_profiles;
create policy "league_profiles_insert_own"
  on public.league_profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "league_profiles_update_own" on public.league_profiles;
create policy "league_profiles_update_own"
  on public.league_profiles
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "league_profiles_delete_own" on public.league_profiles;
create policy "league_profiles_delete_own"
  on public.league_profiles
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);
