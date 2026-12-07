# Phase 1: Database, storage and security

## Goal
Supabase schema, RLS lockdown, private photo bucket, all as migration files.

## Prerequisite (user)
User creates a Supabase project and fills `.env.local` with URL, anon key, service role key.
If the Supabase CLI is not set up, write SQL files in `supabase/migrations/` and tell the
user to paste them into the Supabase SQL editor in order.

## Tasks
1. Migration `0001_schema.sql`: tables `participants`, `draw_assignments`, `app_settings`
   exactly as in `ai/01-architecture.md` (+ the single settings row insert).
2. Enable RLS on all three tables with **no** policies for anon/authenticated.
3. Migration `0002_storage.sql`: create private bucket `participant-photos`
   (2 MB limit, jpeg/png/webp only). No public access policies.
4. Migration `0003_draw_function.sql`: Postgres function `start_draw(pairs jsonb)` that, in
   one transaction, refuses if `draw_status = 'drawn'`, inserts assignments, sets
   `draw_status = 'drawn'` and `drawn_at`. Plus `reset_draw()` that deletes assignments and
   sets status back to `open`. Restrict execution to the service role.
5. `lib/db/health.ts` plus a protected dev route `/api/dev/health` that uses the service role
   to count rows in each table, only enabled when `NODE_ENV !== 'production'`.
6. Document the setup steps in the root `README.md` ("Supabase setup").

## Manual Test Script (user)
1. Run the migrations. In the Supabase dashboard confirm 3 tables exist, RLS is ON for each.
2. Table editor: `app_settings` has one row with `draw_status = open`.
3. Storage: bucket `participant-photos` exists and is **private**.
4. Visit http://localhost:3000/api/dev/health: returns counts (all 0) with no error.
5. In the browser console on the site, try reading a table with the anon key via
   `supabase-js` (the agent provides a snippet): expect **empty/denied**, not rows.
6. (Optional) Insert a test row in `participants` via the dashboard, re-check health count = 1, delete it.

STOP after this phase and wait for `phase 1 confirmed`.
