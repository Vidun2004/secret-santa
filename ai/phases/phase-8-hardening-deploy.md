# Phase 8: Hardening and deploy

## Goal
Safe, deployed, documented.

## Tasks
1. Security review checklist (report results to the user):
   - service role key only in server code (`grep` the client bundle / repo for it),
   - RLS enabled on all tables, anon key can read nothing,
   - no pairing data in any client-facing response before reveal,
   - access codes stored recoverably by design, never logged; code-only login is an
     accepted tradeoff for a small office game,
   - cookies httpOnly/secure/sameSite, `SESSION_SECRET` strong,
   - security headers (CSP reasonably tight for three.js, X-Frame-Options, Referrer-Policy),
   - dev routes (`/dev/*`, `/api/dev/*`) are not reachable in production.
2. Basic rate limiting on login actions (per IP + per participant) if not already sufficient.
3. Seed script (dev only) to create demo participants.
4. Deploy to Vercel: document env vars, Supabase URL allowlist/redirects, custom domain.
5. Final README: setup, env vars, admin guide ("how to run the event"), troubleshooting.
6. Run a full end-to-end rehearsal with fake users on the production URL, then reset the draw
   and delete the fake users.

## Manual Test Script (user)
1. Production URL loads over HTTPS with the correct branding.
2. Admin logs in, shares the registration link, and recovers codes when needed.
3. Rehearsal with 3 to 4 fake users: draw, reveal, return visit all work; then reset and clean up.
4. `/dev/carousel` and `/api/dev/health` return 404 in production.
5. Security checklist results reviewed and accepted by you.
6. You can follow the README to set the project up from scratch.

STOP after this phase and wait for `phase 8 confirmed`. Then the project is done.
