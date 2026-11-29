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

-- ============================================================
-- Dilo 4.0: Comunidad, Trabalenguas, Clubes, Notas y Moderación
-- ============================================================

create table if not exists public.twister_scores (
  id bigint generated always as identity primary key,
  week_key text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null default 'Estudiante',
  avatar_emoji text not null default '🦜',
  score integer not null default 0,
  updated_at timestamptz not null default now(),
  unique (week_key, user_id)
);

create index if not exists idx_twister_scores_week_score
  on public.twister_scores (week_key, score desc);

drop trigger if exists trg_twister_scores_updated_at on public.twister_scores;
create trigger trg_twister_scores_updated_at
  before update on public.twister_scores
  for each row execute function public.set_updated_at();

alter table public.twister_scores enable row level security;
drop policy if exists "twister_scores_select_public" on public.twister_scores;
create policy "twister_scores_select_public" on public.twister_scores for select to anon, authenticated using (true);
drop policy if exists "twister_scores_insert_own" on public.twister_scores;
create policy "twister_scores_insert_own" on public.twister_scores for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "twister_scores_update_own" on public.twister_scores;
create policy "twister_scores_update_own" on public.twister_scores for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create table if not exists public.creator_clubs (
  code text primary key,
  name text not null,
  creator_name text not null default '',
  description text not null default '',
  owner_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.creator_clubs enable row level security;
drop policy if exists "creator_clubs_select_public" on public.creator_clubs;
create policy "creator_clubs_select_public" on public.creator_clubs for select to anon, authenticated using (true);
drop policy if exists "creator_clubs_insert_auth" on public.creator_clubs;
create policy "creator_clubs_insert_auth" on public.creator_clubs for insert to authenticated with check (owner_id is null or (select auth.uid()) = owner_id);

insert into public.creator_clubs (code, name, creator_name, description)
values ('DILO-CLUB', 'Club Oficial Dilo', 'Equipo Dilo', 'Sala abierta para practicar inglés todos los días en comunidad.')
on conflict (code) do nothing;

create table if not exists public.club_members (
  club_code text not null references public.creator_clubs(code) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null default 'Estudiante',
  avatar_emoji text not null default '🦜',
  xp integer not null default 0,
  skill_score integer not null default 0,
  streak integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (club_code, user_id)
);

create index if not exists idx_club_members_code_score
  on public.club_members (club_code, skill_score desc);

drop trigger if exists trg_club_members_updated_at on public.club_members;
create trigger trg_club_members_updated_at
  before update on public.club_members
  for each row execute function public.set_updated_at();

alter table public.club_members enable row level security;
drop policy if exists "club_members_select_public" on public.club_members;
create policy "club_members_select_public" on public.club_members for select to anon, authenticated using (true);
drop policy if exists "club_members_insert_own" on public.club_members;
create policy "club_members_insert_own" on public.club_members for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "club_members_update_own" on public.club_members;
create policy "club_members_update_own" on public.club_members for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "club_members_delete_own" on public.club_members;
create policy "club_members_delete_own" on public.club_members for delete to authenticated using ((select auth.uid()) = user_id);

create table if not exists public.study_voice_notes (
  id bigint generated always as identity primary key,
  club_code text not null default 'DILO-CLUB',
  parent_id bigint references public.study_voice_notes(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null default 'Estudiante',
  avatar_emoji text not null default '🦜',
  lang text not null default 'en',
  prompt text not null default '',
  transcript text not null,
  pron_score integer not null default 0,
  duration_sec integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_study_voice_notes_club_created
  on public.study_voice_notes (club_code, created_at desc);

alter table public.study_voice_notes enable row level security;
drop policy if exists "study_voice_notes_select_public" on public.study_voice_notes;
create policy "study_voice_notes_select_public" on public.study_voice_notes for select to anon, authenticated using (true);
drop policy if exists "study_voice_notes_insert_own" on public.study_voice_notes;
create policy "study_voice_notes_insert_own" on public.study_voice_notes for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "study_voice_notes_delete_own" on public.study_voice_notes;
create policy "study_voice_notes_delete_own" on public.study_voice_notes for delete to authenticated using ((select auth.uid()) = user_id);

create table if not exists public.table_messages (
  id bigint generated always as identity primary key,
  level_bucket text not null,
  room_key text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null default 'Estudiante',
  avatar_emoji text not null default '🦜',
  message text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_table_messages_level_created
  on public.table_messages (level_bucket, created_at desc);

alter table public.table_messages enable row level security;
drop policy if exists "table_messages_select_public" on public.table_messages;
create policy "table_messages_select_public" on public.table_messages for select to anon, authenticated using (true);
drop policy if exists "table_messages_insert_own" on public.table_messages;
create policy "table_messages_insert_own" on public.table_messages for insert to authenticated with check ((select auth.uid()) = user_id);

create table if not exists public.moderation_reports (
  id bigint generated always as identity primary key,
  reporter_id uuid references auth.users(id) on delete set null,
  reported_name text not null,
  reported_user_id text not null default '',
  room_key text not null default '',
  reason text not null,
  details text not null default '',
  created_at timestamptz not null default now()
);

alter table public.moderation_reports enable row level security;
drop policy if exists "moderation_reports_insert_any" on public.moderation_reports;
create policy "moderation_reports_insert_any" on public.moderation_reports for insert to anon, authenticated with check (reporter_id is null or (select auth.uid()) = reporter_id);
drop policy if exists "moderation_reports_select_own" on public.moderation_reports;
create policy "moderation_reports_select_own" on public.moderation_reports for select to authenticated using ((select auth.uid()) = reporter_id);
