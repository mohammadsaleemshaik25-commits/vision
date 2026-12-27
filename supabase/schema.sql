-- My Vision 2027 — Supabase Postgres Schema & Storage Setup
-- Run this SQL in your Supabase Dashboard -> SQL Editor.

-- 1. Enable UUID extension
create extension if not exists "pgcrypto";

-- 2. User profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',
  email text,
  vision_year integer not null default 2027,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Character consistency profile (keeps all generated vision images cohesive)
create table if not exists public.character_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  age_range text not null default 'late 20s',
  presentation text not null default 'person',
  appearance text not null default '',
  hair_style text not null default '',
  build text not null default 'natural healthy proportions',
  style_aesthetic text not null default 'minimalist understated neutral wardrobe',
  updated_at timestamptz not null default now()
);

-- 4. Goals (default selected + custom goals)
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  slug text not null,
  title text not null,
  category text not null,
  description text not null default '',
  is_custom boolean not null default false,
  target_date date,
  status text not null default 'selected'
    check (status in ('selected', 'questions_in_progress', 'prompt_ready', 'image_generated', 'saved', 'completed')),
  progress integer not null default 0 check (progress >= 0 and progress <= 100),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_goals_user_id on public.goals (user_id);

-- 5. Guided Question Answers (saved separately per goal)
create table if not exists public.goal_answers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  goal_id uuid not null references public.goals (id) on delete cascade,
  achievement text not null default '',
  current_situation text not null default '',
  target_result text not null default '',
  deadline text not null default '',
  habits_actions text not null default '',
  environment text not null default '',
  emotions text not null default '',
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (goal_id)
);

create index if not exists idx_goal_answers_user_id on public.goal_answers (user_id);

-- 6. Detailed Prompts & Generated Vision Images
create table if not exists public.vision_images (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  goal_id uuid not null references public.goals (id) on delete cascade,
  analysis_summary text not null default '',
  prompt text not null,
  negative_constraints text not null default '',
  image_url text not null,
  storage_path text,
  provider text not null default 'demo',
  model text not null default 'editorial-preview',
  is_active boolean not null default true,
  is_saved boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_vision_images_user_id on public.vision_images (user_id);
create index if not exists idx_vision_images_goal_id on public.vision_images (goal_id);

-- 7. Goal Progress Milestones (optional check-ins)
create table if not exists public.goal_milestones (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  goal_id uuid not null references public.goals (id) on delete cascade,
  title text not null,
  is_done boolean not null default false,
  due_date date,
  created_at timestamptz not null default now()
);

-- 8. Updated_at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_character_profiles_updated_at on public.character_profiles;
create trigger trg_character_profiles_updated_at before update on public.character_profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_goals_updated_at on public.goals;
create trigger trg_goals_updated_at before update on public.goals
  for each row execute function public.set_updated_at();

drop trigger if exists trg_goal_answers_updated_at on public.goal_answers;
create trigger trg_goal_answers_updated_at before update on public.goal_answers
  for each row execute function public.set_updated_at();

-- 9. Auto-create profile row on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 10. Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.character_profiles enable row level security;
alter table public.goals enable row level security;
alter table public.goal_answers enable row level security;
alter table public.vision_images enable row level security;
alter table public.goal_milestones enable row level security;

create policy "Users manage own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "Users manage own character profile" on public.character_profiles
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own goals" on public.goals
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own goal answers" on public.goal_answers
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own vision images" on public.vision_images
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own milestones" on public.goal_milestones
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 11. Storage Bucket for generated vision images (private per user folder)
insert into storage.buckets (id, name, public)
values ('vision-images', 'vision-images', false)
on conflict (id) do nothing;

create policy "Users upload own vision images" on storage.objects
  for insert with check (
    bucket_id = 'vision-images' and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users view own vision images" on storage.objects
  for select using (
    bucket_id = 'vision-images' and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users delete own vision images" on storage.objects
  for delete using (
    bucket_id = 'vision-images' and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ============================================================
-- My Vision 2027 — Phase 2: Historical Analytics, Habits,
-- Journal, Priorities & Achievements
-- ============================================================

-- 12. Goal-specific measurable metric definitions
create table if not exists public.goal_metrics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  goal_id uuid not null references public.goals (id) on delete cascade,
  name text not null,
  unit text not null default '',
  baseline_value numeric,
  target_value numeric,
  direction text not null default 'higher_better'
    check (direction in ('higher_better', 'lower_better')),
  is_custom boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_goal_metrics_goal_id on public.goal_metrics (goal_id);

-- 13. Timestamped historical metric entries (never overwrite history)
create table if not exists public.metric_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  goal_id uuid not null references public.goals (id) on delete cascade,
  metric_id uuid not null references public.goal_metrics (id) on delete cascade,
  value numeric not null,
  note text not null default '',
  recorded_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_metric_entries_metric_id on public.metric_entries (metric_id);
create index if not exists idx_metric_entries_recorded_at on public.metric_entries (recorded_at);

-- 14. Habits (linked optionally to a goal)
create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  goal_id uuid references public.goals (id) on delete set null,
  title text not null,
  category text not null default 'personal-dev',
  target_days_per_week integer not null default 5 check (target_days_per_week between 1 and 7),
  created_at timestamptz not null default now()
);

-- 15. Daily habit logs (one record per habit per day)
create table if not exists public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  habit_id uuid not null references public.habits (id) on delete cascade,
  log_date date not null,
  status text not null check (status in ('completed', 'missed')),
  note text not null default '',
  created_at timestamptz not null default now(),
  unique (habit_id, log_date)
);

create index if not exists idx_habit_logs_date on public.habit_logs (log_date);

-- 16. Daily Journal Entries
create table if not exists public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  entry_date date not null,
  mood integer not null default 4 check (mood between 1 and 5),
  energy integer not null default 4 check (energy between 1 and 5),
  gratitude text not null default '',
  top_win text not null default '',
  lesson text not null default '',
  reflection text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 17. Today's Priorities
create table if not exists public.priorities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  goal_id uuid references public.goals (id) on delete set null,
  title text not null,
  due_date date not null default current_date,
  is_done boolean not null default false,
  created_at timestamptz not null default now()
);

-- 18. Achievements & Milestones
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  goal_id uuid references public.goals (id) on delete set null,
  title text not null,
  description text not null default '',
  achieved_at timestamptz not null default now(),
  is_auto boolean not null default false
);

-- RLS Policies for Phase 2 tables
alter table public.goal_metrics enable row level security;
alter table public.metric_entries enable row level security;
alter table public.habits enable row level security;
alter table public.habit_logs enable row level security;
alter table public.journal_entries enable row level security;
alter table public.priorities enable row level security;
alter table public.achievements enable row level security;

create policy "Users manage own goal metrics" on public.goal_metrics
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own metric entries" on public.metric_entries
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own habits" on public.habits
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own habit logs" on public.habit_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own journal entries" on public.journal_entries
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own priorities" on public.priorities
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own achievements" on public.achievements
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
