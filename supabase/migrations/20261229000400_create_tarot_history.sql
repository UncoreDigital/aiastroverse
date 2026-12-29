-- Migration: Create tarot_history table with Row Level Security
-- Tracks saved daily or explored Tarot draws per authenticated user.

create table if not exists public.tarot_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  card_id text not null,
  card_name text not null,
  arcana text not null default 'major',
  suit text not null default 'major',
  orientation text not null default 'upright' check (orientation in ('upright', 'reversed')),
  interpretation text not null,
  reflection text,
  affirmation text,
  draw_date date not null,
  created_at timestamptz not null default timezone('utc', now()),
  constraint tarot_history_unique_user_card_date unique (user_id, card_id, draw_date, orientation)
);

create index if not exists idx_tarot_history_user_created
  on public.tarot_history (user_id, created_at desc);

alter table public.tarot_history enable row level security;

revoke all on table public.tarot_history from anon;

drop policy if exists "Users can view their own tarot history" on public.tarot_history;
create policy "Users can view their own tarot history"
  on public.tarot_history
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own tarot history" on public.tarot_history;
create policy "Users can insert their own tarot history"
  on public.tarot_history
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own tarot history" on public.tarot_history;
create policy "Users can update their own tarot history"
  on public.tarot_history
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own tarot history" on public.tarot_history;
create policy "Users can delete their own tarot history"
  on public.tarot_history
  for delete
  to authenticated
  using (auth.uid() = user_id);
