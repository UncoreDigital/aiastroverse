-- Migration: Create saved_horoscopes table with Row Level Security
-- Prevents duplicate saved readings per (user_id, sign_id, reading_date).

create table if not exists public.saved_horoscopes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  sign_id text not null,
  sign_name text not null,
  horoscope_text text not null,
  reading_date date not null,
  source text not null default 'FreeHoroscopeAPI',
  lucky_numbers jsonb,
  lucky_color jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  constraint saved_horoscopes_unique_user_sign_date unique (user_id, sign_id, reading_date)
);

create index if not exists idx_saved_horoscopes_user_created
  on public.saved_horoscopes (user_id, created_at desc);

alter table public.saved_horoscopes enable row level security;

revoke all on table public.saved_horoscopes from anon;

drop policy if exists "Users can view their own saved horoscopes" on public.saved_horoscopes;
create policy "Users can view their own saved horoscopes"
  on public.saved_horoscopes
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own saved horoscopes" on public.saved_horoscopes;
create policy "Users can insert their own saved horoscopes"
  on public.saved_horoscopes
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own saved horoscopes" on public.saved_horoscopes;
create policy "Users can update their own saved horoscopes"
  on public.saved_horoscopes
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own saved horoscopes" on public.saved_horoscopes;
create policy "Users can delete their own saved horoscopes"
  on public.saved_horoscopes
  for delete
  to authenticated
  using (auth.uid() = user_id);
