-- Secret Santa: swap two unrevealed pairings
-- Run this sixth in the Supabase SQL editor.
--
-- swap_draw_assignments(giver_a, giver_b) exchanges the receivers of two
-- existing assignments in one transaction. It refuses when either giver has
-- already revealed their gift, or when the swap would make someone give to
-- themselves. Used by the admin "Change" action on /admin/pairings and
-- /admin/draw.
--
-- The delete + insert keeps the unique(receiver_id) constraint satisfied during
-- the swap; doing two plain updates would collide halfway through.

create or replace function public.swap_draw_assignments(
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
begin
  if giver_a is null or giver_b is null or giver_a = giver_b then
    raise exception 'Choose two different givers'
      using errcode = '22023';
  end if;

  -- Share the same lock as start_draw/reset_draw so an admin cannot swap
  -- assignments while another request is starting or resetting the draw.
  perform pg_advisory_xact_lock(hashtext('secret_santa_draw'));

  if not exists (
    select 1 from public.app_settings
    where id = 1 and draw_status = 'drawn'
  ) then
    raise exception 'The draw has not started'
      using errcode = 'P0001';
  end if;

  select receiver_id, revealed_at into receiver_a, revealed_a
  from public.draw_assignments
  where giver_id = giver_a;

  if not found then
    raise exception 'The first assignment was not found'
      using errcode = 'P0001';
  end if;

  select receiver_id, revealed_at into receiver_b, revealed_b
  from public.draw_assignments
  where giver_id = giver_b;

  if not found then
    raise exception 'The second assignment was not found'
      using errcode = 'P0001';
  end if;

  if revealed_a is not null or revealed_b is not null then
    raise exception 'One of these people has already revealed their gift'
      using errcode = 'P0001';
  end if;

  if receiver_b = giver_a or receiver_a = giver_b then
    raise exception 'That swap would make someone give to themselves'
      using errcode = '22023';
  end if;

  delete from public.draw_assignments
  where giver_id in (giver_a, giver_b);

  insert into public.draw_assignments (giver_id, receiver_id)
  values (giver_a, receiver_b), (giver_b, receiver_a);
end;
$$;

-- Only the service role may run it, matching start_draw/reset_draw.
revoke all on function public.swap_draw_assignments(uuid, uuid)
  from public, anon, authenticated;

grant execute on function public.swap_draw_assignments(uuid, uuid)
  to service_role;
