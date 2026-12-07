-- Secret Santa: draw functions
-- Run this third in the Supabase SQL editor.
--
-- start_draw(pairs) performs the whole draw in one transaction:
--   * refuses if a draw already exists,
--   * validates that pairs cover every active participant exactly once,
--   * inserts all assignments,
--   * flips app_settings.draw_status to 'drawn'.
--
-- reset_draw() deletes all assignments and flips the status back to 'open'.
--
-- Both functions are executable ONLY by the service role. The browser never
-- calls them directly.

create or replace function public.start_draw(pairs jsonb)
returns void
language plpgsql
set search_path = public
as $$
declare
  pair_count integer;
  active_count integer;
begin
  -- Serialize concurrent starts; the second caller waits, then fails cleanly
  -- on the draw_status check below.
  perform pg_advisory_xact_lock(hashtext('secret_santa_draw'));

  if exists (
    select 1 from public.app_settings
    where id = 1 and draw_status = 'drawn'
  ) then
    raise exception 'A draw has already been started'
      using errcode = 'P0001';
  end if;

  if pairs is null or jsonb_typeof(pairs) <> 'array' then
    raise exception 'pairs must be a JSON array'
      using errcode = '22023';
  end if;

  pair_count := jsonb_array_length(pairs);

  select count(*) into active_count
  from public.participants
  where is_active;

  if active_count < 2 then
    raise exception 'At least 2 active participants are required'
      using errcode = 'P0001';
  end if;

  if pair_count <> active_count then
    raise exception 'pairs must cover every active participant'
      using errcode = '22023';
  end if;

  -- Every pair must be well formed, both ends must be active participants,
  -- nobody may draw themselves, and everyone appears exactly once per side.
  if exists (
    select 1
    from jsonb_to_recordset(pairs) as p(giver_id uuid, receiver_id uuid)
    where p.giver_id is null
       or p.receiver_id is null
       or p.giver_id = p.receiver_id
       or not exists (
         select 1 from public.participants pp
         where pp.id = p.giver_id and pp.is_active
       )
       or not exists (
         select 1 from public.participants pp
         where pp.id = p.receiver_id and pp.is_active
       )
  ) then
    raise exception 'pairs contain invalid participants'
      using errcode = '22023';
  end if;

  if (
    select count(distinct p.giver_id)
    from jsonb_to_recordset(pairs) as p(giver_id uuid, receiver_id uuid)
  ) <> pair_count or (
    select count(distinct p.receiver_id)
    from jsonb_to_recordset(pairs) as p(giver_id uuid, receiver_id uuid)
  ) <> pair_count then
    raise exception 'each participant must appear exactly once as giver and once as receiver'
      using errcode = '22023';
  end if;

  insert into public.draw_assignments (giver_id, receiver_id)
  select p.giver_id, p.receiver_id
  from jsonb_to_recordset(pairs) as p(giver_id uuid, receiver_id uuid);

  update public.app_settings
  set draw_status = 'drawn',
      drawn_at = now()
  where id = 1;
end;
$$;

create or replace function public.reset_draw()
returns void
language plpgsql
set search_path = public
as $$
begin
  perform pg_advisory_xact_lock(hashtext('secret_santa_draw'));

  delete from public.draw_assignments
  where giver_id is not null;

  update public.app_settings
  set draw_status = 'open',
      drawn_at = null
  where id = 1;
end;
$$;

-- Only the service role may run these. (Service role bypasses RLS, which is
-- why the app never exposes these functions to the browser.)
revoke all on function public.start_draw(jsonb) from public, anon, authenticated;
revoke all on function public.reset_draw() from public, anon, authenticated;

grant execute on function public.start_draw(jsonb) to service_role;
grant execute on function public.reset_draw() to service_role;
