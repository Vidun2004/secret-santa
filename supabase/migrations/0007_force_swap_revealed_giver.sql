-- Secret Santa: force-swap a pairing whose giver already revealed
-- Run this seventh in the Supabase SQL editor.
--
-- force_swap_draw_assignments(giver_a, giver_b) is the same receiver swap as
-- swap_draw_assignments(), but it deliberately allows giver_a to have already
-- revealed. The admin uses this to correct a bad pairing after the person saw
-- it. giver_b must still be unrevealed, because they are the person who takes
-- giver_a's old receiver and must not have seen their assignment yet.
--
-- The delete + insert keeps the unique(receiver_id) constraint satisfied.

create or replace function public.force_swap_draw_assignments(
  giver_a uuid,
  giver_b uuid
)
returns void
language plpgsql
set search_path = public
as $$
declare
  receiver_a uuid;
  receiver_b uuid;
  revealed_a timestamptz;
  revealed_b timestamptz;
  created_a timestamptz;
  created_b timestamptz;
begin
  if giver_a is null or giver_b is null or giver_a = giver_b then
    raise exception 'Choose two different givers'
      using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(hashtext('secret_santa_draw'));

  if not exists (
    select 1 from public.app_settings
    where id = 1 and draw_status = 'drawn'
  ) then
    raise exception 'The draw has not started'
      using errcode = 'P0001';
  end if;

  select receiver_id, revealed_at, created_at into receiver_a, revealed_a, created_a
  from public.draw_assignments
  where giver_id = giver_a;

  if not found then
    raise exception 'The first assignment was not found'
      using errcode = 'P0001';
  end if;

  select receiver_id, revealed_at, created_at into receiver_b, revealed_b, created_b
  from public.draw_assignments
  where giver_id = giver_b;

  if not found then
    raise exception 'The second assignment was not found'
      using errcode = 'P0001';
  end if;

  -- giver_a may be revealed; giver_b may not.
  if revealed_b is not null then
    raise exception 'The person taking the old receiver has already revealed their gift'
      using errcode = 'P0001';
  end if;

  if receiver_b = giver_a or receiver_a = giver_b then
    raise exception 'That swap would make someone give to themselves'
      using errcode = '22023';
  end if;

  delete from public.draw_assignments
  where giver_id in (giver_a, giver_b);

  -- Preserve revealed_at and created_at. giver_a keeps their existing reveal
  -- timestamp (they already saw the old person); giver_b stays unrevealed.
  insert into public.draw_assignments (giver_id, receiver_id, revealed_at, created_at)
  values (giver_a, receiver_b, revealed_a, created_a),
         (giver_b, receiver_a, revealed_b, created_b);
end;
$$;

-- Only the service role may run it, matching the other draw functions.
revoke all on function public.force_swap_draw_assignments(uuid, uuid)
  from public, anon, authenticated;

grant execute on function public.force_swap_draw_assignments(uuid, uuid)
  to service_role;
