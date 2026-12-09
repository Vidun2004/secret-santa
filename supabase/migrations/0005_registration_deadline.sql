-- Secret Santa: optional registration closing deadline
-- Run after 0004_onboarding.sql.

alter table public.app_settings
  add column if not exists registration_closes_at timestamptz;
