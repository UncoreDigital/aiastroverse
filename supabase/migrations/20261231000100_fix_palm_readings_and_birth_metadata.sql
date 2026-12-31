-- Migration: Pre-launch fixes for palm_readings.selected_hand & birth_profiles metadata
--
-- 1. Allows 'unknown' in public.palm_readings.selected_hand so uncertain /
--    low-confidence palm detections can be persisted honestly without ever
--    falsely converting 'unknown' into 'left' or 'right'.
--    Preserves all existing 'left' and 'right' rows and RLS policies unchanged.
--
-- 2. Adds optional location hierarchy metadata columns to public.birth_profiles
--    (state, district, taluka, coord_quality) so saved villages, towns, and
--    localities from the expanded Indian location database round-trip cleanly.
--    Existing rows remain valid with empty-string / null defaults.
--
-- Safe to re-run (idempotent). Do NOT run destructive drops against user data.

begin;

-- ---------------------------------------------------------------------------
-- 1. palm_readings.selected_hand: allow ('left', 'right', 'unknown')
-- ---------------------------------------------------------------------------
alter table public.palm_readings
  drop constraint if exists palm_readings_selected_hand_check;

alter table public.palm_readings
  add constraint palm_readings_selected_hand_check
  check (selected_hand in ('left', 'right', 'unknown'));

alter table public.palm_readings
  alter column selected_hand set default 'unknown';

-- ---------------------------------------------------------------------------
-- 2. birth_profiles: preserve state, district, taluka, coord_quality
-- ---------------------------------------------------------------------------
alter table public.birth_profiles
  add column if not exists state text not null default '';

alter table public.birth_profiles
  add column if not exists district text not null default '';

alter table public.birth_profiles
  add column if not exists taluka text not null default '';

alter table public.birth_profiles
  add column if not exists coord_quality text not null default '';

alter table public.birth_profiles
  drop constraint if exists birth_profiles_coord_quality_check;

alter table public.birth_profiles
  add constraint birth_profiles_coord_quality_check
  check (coord_quality in ('', 'settlement', 'admin_center', 'area_center'));

commit;
