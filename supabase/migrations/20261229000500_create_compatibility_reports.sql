-- Migration: Create compatibility_reports table with Row Level Security
-- Stores saved deterministic compatibility results per authenticated user.

create table if not exists public.compatibility_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  first_sign_id text not null,
  first_sign_name text not null,
  second_sign_id text not null,
  second_sign_name text not null,
  overall_score integer not null check (overall_score >= 0 and overall_score <= 100),
  love_score integer check (love_score >= 0 and love_score <= 100),
  friendship_score integer check (friendship_score >= 0 and friendship_score <= 100),
  communication_score integer check (communication_score >= 0 and communication_score <= 100),
  score_label text,
  summary text not null,
  report_details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_compatibility_reports_user_created
  on public.compatibility_reports (user_id, created_at desc);

alter table public.compatibility_reports enable row level security;

revoke all on table public.compatibility_reports from anon;

drop policy if exists "Users can view their own compatibility reports" on public.compatibility_reports;
create policy "Users can view their own compatibility reports"
  on public.compatibility_reports
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own compatibility reports" on public.compatibility_reports;
create policy "Users can insert their own compatibility reports"
  on public.compatibility_reports
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own compatibility reports" on public.compatibility_reports;
create policy "Users can update their own compatibility reports"
  on public.compatibility_reports
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own compatibility reports" on public.compatibility_reports;
create policy "Users can delete their own compatibility reports"
  on public.compatibility_reports
  for delete
  to authenticated
  using (auth.uid() = user_id);
