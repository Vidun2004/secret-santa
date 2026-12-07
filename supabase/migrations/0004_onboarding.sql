-- Secret Santa: onboarding (self-registration)
-- Run this after 0001-0003 in the Supabase SQL editor.
--
-- Participants now self-register and receive a unique 4-digit access code.
-- The code is stored recoverable so the admin can look it up again. It is
-- the accepted tradeoff for "the admin can recover the code".

alter table public.participants
  add column if not exists access_code text,
  add column if not exists budget_consent boolean not null default false,
  add column if not exists consent_amount_lkr integer not null default 3000,
  add column if not exists consented_at timestamptz;

-- Backfill codes for any pre-existing rows (there normally are none).
do $$
declare
  row_record record;
  candidate text;
begin
  for row_record in
    select id from public.participants where access_code is null
  loop
    loop
      candidate := lpad((floor(random() * 10000))::int::text, 4, '0');
      exit when not exists (
        select 1 from public.participants where access_code = candidate
      );
    end loop;

    update public.participants
    set access_code = candidate
    where id = row_record.id;
  end loop;
end;
$$;

alter table public.participants
  alter column access_code set not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'participants_access_code_format'
  ) then
    alter table public.participants
      add constraint participants_access_code_format
        check (access_code ~ '^[0-9]{4}$');
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'participants_access_code_key'
  ) then
    alter table public.participants
      add constraint participants_access_code_key unique (access_code);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'participants_consent_requires_timestamp'
  ) then
    alter table public.participants
      add constraint participants_consent_requires_timestamp
        check (not budget_consent or consented_at is not null);
  end if;
end;
$$;

-- Name uniqueness should ignore casing ("Alex" and "alex" are the same person
-- for a small office). The app also trims names before insert.
create unique index if not exists participants_name_lower_key
  on public.participants (lower(name));

-- The old hashed PIN column is no longer used.
alter table public.participants
  drop column if exists pin_hash;
