-- Migration: Update saved_horoscopes.source default to 'The Cosmic Daily'
-- Leaves table structure, constraints, indexes, RLS, policies, and grants untouched.
-- Does not modify any previously applied migration file.
-- Safe to re-run (idempotent).

begin;

alter table public.saved_horoscopes
  alter column source set default 'The Cosmic Daily';

update public.saved_horoscopes
set source = 'The Cosmic Daily'
where source = 'FreeHoroscopeAPI';

commit;
