-- Migration: Create palm_readings table & private palm-images storage bucket
-- All user data and palm photographs are strictly scoped to auth.uid().
-- Public URLs must NEVER be generated for private palm photographs.

create table if not exists public.palm_readings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  selected_hand text not null check (selected_hand in ('left', 'right')),
  detected_features jsonb not null default '{}'::jsonb,
  interpretation jsonb not null default '{}'::jsonb,
  detection_metadata jsonb not null default '{}'::jsonb,
  image_storage_path text,
  created_at timestamptz not null default timezone('utc', now()),
  constraint palm_readings_image_path_user_prefix check (
    image_storage_path is null
    or image_storage_path like (user_id::text || '/%')
  )
);

create index if not exists idx_palm_readings_user_created
  on public.palm_readings (user_id, created_at desc);

alter table public.palm_readings enable row level security;

revoke all on table public.palm_readings from anon;

drop policy if exists "Users can view their own palm readings" on public.palm_readings;
create policy "Users can view their own palm readings"
  on public.palm_readings
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own palm readings" on public.palm_readings;
create policy "Users can insert their own palm readings"
  on public.palm_readings
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own palm readings" on public.palm_readings;
create policy "Users can update their own palm readings"
  on public.palm_readings
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own palm readings" on public.palm_readings;
create policy "Users can delete their own palm readings"
  on public.palm_readings
  for delete
  to authenticated
  using (auth.uid() = user_id);

-- Private storage bucket for user-consented palm photographs (never public).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'palm-images',
  'palm-images',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = false,
  file_size_limit = 10485760,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

-- Strict per-user storage policies scoped by top-level folder = auth.uid()
drop policy if exists "Users can read their own palm images" on storage.objects;
create policy "Users can read their own palm images"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'palm-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can upload their own palm images" on storage.objects;
create policy "Users can upload their own palm images"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'palm-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can update their own palm images" on storage.objects;
create policy "Users can update their own palm images"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'palm-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'palm-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can delete their own palm images" on storage.objects;
create policy "Users can delete their own palm images"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'palm-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
