-- Secret Santa: core schema
-- Run this in the Supabase SQL editor first (or with the Supabase CLI).
--
-- Security model: RLS is enabled on every table with NO policies for
-- anon/authenticated. The app only touches these tables through server code
-- using the service role key, which bypasses RLS.

create extension if not exists pgcrypto;

create table if not exists public.participants (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  department text,
  photo_path text,
  pin_hash text not null,
  failed_attempts integer not null default 0,
  locked_until timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.draw_assignments (
  giver_id uuid not null references public.participants(id) on delete cascade,
  receiver_id uuid not null references public.participants(id) on delete cascade,
  revealed_at timestamptz,
  created_at timestamptz not null default now(),
  primary key (giver_id),
  unique (receiver_id),
  constraint draw_assignments_no_self check (giver_id <> receiver_id)
);

create table if not exists public.app_settings (
  id integer primary key default 1,
  event_title text not null default 'Secret Santa',
  draw_status text not null default 'open'
    check (draw_status in ('open', 'drawn')),
  drawn_at timestamptz,
  constraint app_settings_single_row check (id = 1)
);

-- Exactly one settings row.
insert into public.app_settings (id)
values (1)
on conflict (id) do nothing;

-- Lock everything down. No policies for anon/authenticated means the public
-- API key can read and write nothing.
alter table public.participants enable row level security;
alter table public.draw_assignments enable row level security;
alter table public.app_settings enable row level security;
