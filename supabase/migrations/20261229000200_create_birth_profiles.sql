-- Migration: Create birth_profiles table with Row Level Security
-- Stores one saved natal birth profile per authenticated user.

create table if not exists public.birth_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  date_of_birth date not null,
  time_of_birth time,
  time_unknown boolean not null default false,
  city text not null,
  country text not null,
  latitude double precision not null check (latitude >= -90 and latitude <= 90),
  longitude double precision not null check (longitude >= -180 and longitude <= 180),
  timezone text not null,
  custom_coords boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_birth_profiles_dob on public.birth_profiles (date_of_birth);

drop trigger if exists trg_birth_profiles_updated_at on public.birth_profiles;
create trigger trg_birth_profiles_updated_at
  before update on public.birth_profiles
  for each row
  execute function public.set_updated_at();

alter table public.birth_profiles enable row level security;

revoke all on table public.birth_profiles from anon;

drop policy if exists "Users can view their own birth profile" on public.birth_profiles;
create policy "Users can view their own birth profile"
  on public.birth_profiles
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own birth profile" on public.birth_profiles;
create policy "Users can insert their own birth profile"
  on public.birth_profiles
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own birth profile" on public.birth_profiles;
create policy "Users can update their own birth profile"
  on public.birth_profiles
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own birth profile" on public.birth_profiles;
create policy "Users can delete their own birth profile"
  on public.birth_profiles
  for delete
  to authenticated
  using (auth.uid() = user_id);
