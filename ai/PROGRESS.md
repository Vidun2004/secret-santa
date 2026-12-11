# Progress Tracker

Status values: `NOT STARTED` -> `IN PROGRESS` -> `READY FOR USER TEST` -> `CONFIRMED`
Only the user can move a phase to `CONFIRMED` (by saying `phase N confirmed`).

| Phase | Name                                   | Status      | User confirmed on |
|-------|----------------------------------------|-------------|-------------------|
| 0     | Project setup and theme foundation     | CONFIRMED   | 2026-12-07        |
| 1     | Database, storage and security         | CONFIRMED   | 2026-12-07        |
| 2     | Admin login and participant management | CONFIRMED   | 2026-12-07        |
| 3     | Participant login (4-digit code only) | CONFIRMED   | 2026-12-07        |
| 4     | Draw engine                            | CONFIRMED   | 2026-12-07        |
| 5     | Curved mystery carousel component      | CONFIRMED   | 2026-12-07        |
| 6     | Picker page and reveal flow            | CONFIRMED   | 2026-12-07        |
| 7     | Christmas polish and branding          | CONFIRMED   | 2026-12-07        |
| 8     | Hardening and deploy                   | READY FOR USER TEST |            | 

## Current state (2026-12-10)

- **Where we are:** development is complete and the app is deployed. Phases
  0–7 are `CONFIRMED`; phase 8 is code-complete. The user deployed to Vercel
  and smoke-tested the production URL on 2026-12-09, so phase 8 stays
  `READY FOR USER TEST` until they say `phase 8 confirmed`.
- **Final feature set:** festive neo-brutalist UI with animated background and
  playful micro-interactions; 4-box OTP code entry; reveal celebration;
  draw-status-aware home page; optional registration closing deadline with a
  high-visibility deadline banner; safe interactive database cleaner; admin
  settings, participants (with PDF export), pairings, draw with post-draw
  pairing correction, and reveal tracking.
- **Branding:** `NEXT_PUBLIC_COMPANY_NAME="Sterling Steels"` in `.env.local`,
  real `public/logo.png` in the header; `lib/config.ts` falls back to
  "Our Company". Event title is **"Sterling Santa"** in the live database and is
  editable at `/admin/settings`.
- **Live database at 2026-12-11:** 39 participants, `draw_status = drawn`
  (started 2026-12-11 04:14 UTC), 39 assignments, 30 revealed and 9 still
  unrevealed. Registration closed automatically at 04:30 UTC (10:00 AM Sri
  Lanka time). The home and register cards show the deadline in a gold
  neo-brutalist banner with a countdown chip.
- **Live pairing correction (2026-12-11):** Umesh Sandaruwan (already
  revealed) was force-swapped twice, first with Ajantha Sanjeewa and then with
  Miran Hasaru. Final live state: Umesh gives to Gavish Walpola, Miran gives to
  Kemantha Perera, and Ajantha gives to Nethmi Sandeepani. Umesh kept his
  original reveal timestamp, Nethmi's own view (she gives to Umesh) is
  unchanged, and the counts stayed at 39 assignments / 39 distinct receivers /
  30 revealed / 0 self-pairs.
- **Live migration 0006:** applied on 2026-12-11 with
  `supabase db query --linked -f supabase/migrations/0006_swap_draw_assignments.sql`.
  Verified `service_role` can execute `swap_draw_assignments`, `anon` cannot,
  and a real two-pairing swap inside a rolled-back block produced the correct
  receivers without changing live data.
- **Live migration 0007:** applied on 2026-12-11 with
  `supabase db query --linked -f supabase/migrations/0007_force_swap_revealed_giver.sql`.
  `force_swap_draw_assignments` lets an admin move a revealed giver as long as
  the partner is unrevealed. Verified with Umesh Sandaruwan ↔ Kasun Perera
  inside a rolled-back block (Umesh would take Nilantha Kumara, Kasun would take
  Nethmi Sandeepani); live data stayed unchanged and Umesh's original reveal
  timestamp was preserved by the swap.
- **Deployment:** hosted on Vercel and tested by the user on 2026-12-09;
  `NEXT_PUBLIC_SITE_URL` is set in Vercel. Before the real event, clear or
  update the deadline in `/admin/settings` and run `npm run db:clean` if the
  production database needs cleanup.
- **Agent tooling:** `.agents/` (UI/UX and unslop skills) and `skills-lock.json`
  are committed for local agent use. They are not app runtime code, and ESLint
  ignores `.agents/**`.
- **Known deviations from the spec docs:** the mystery-card texture prints a
  "SECRET SANTA" wordmark rather than the company logo in the corner
  (`ai/03-carousel-spec.md`). This does not affect the reveal flow. The earlier
  `themeColor` deviation is now fixed.

## Notes / change log
(The agent appends here after each phase: files changed, migrations, env vars, known issues.)

### Phase 0 — READY FOR USER TEST (2026-12-07)

**What changed**
- Scaffolded **Next.js 16.5.0** (App Router, TypeScript strict, Tailwind CSS 4.3
  via the Turbopack loader), React 19.3.1, import alias `@/*`.
- Initialized **shadcn/ui** with the current CLI (preset `base-nova`, Base UI)
  and added: button, input, card, dialog, select, table, label, field, sonner,
  skeleton, alert, badge, dropdown-menu, alert-dialog, separator.
  - Note: shadcn 4 no longer ships the old `form` component; `field` is its
    replacement, so it was added instead.
- Installed: `@supabase/supabase-js`, `@supabase/ssr`, `jose`, `bcryptjs`,
  `server-only`, `zod`, `lucide-react`, `framer-motion`, `vitest` (dev).
- Supabase clients: `lib/supabase/admin.ts` (service role, server-only),
  `lib/supabase/server.ts` (SSR cookies via `@supabase/ssr` 0.12),
  `lib/supabase/browser.ts` (anon key).
- Christmas theme tokens from `ai/02-design-system.md` in `app/globals.css`
  (pine gradient, santa red, gold, cream surfaces, gold focus rings).
- Fonts via `next/font`: Inter (body) + Playfair Display (headings).
- Shared layout: sticky header (logo + company name + event title pill),
  footer, dark pine gradient; home page `/` shows the styled "Coming soon" card.
- Branding config in `lib/config.ts` (`Our Company`, event title
  `Secret Santa 2026` hardcoded until the Phase 7 settings page).
- Logo: `components/theme/logo.tsx` uses `public/logo.png` when present,
  otherwise a gold gift icon (no 404s). `public/` created for your logo file.
- Env: `.env.example` + `.env.local` with Supabase placeholders, an allowlist
  placeholder, and a generated 32-byte `SESSION_SECRET`.
- Scripts: `lint`, `build`, `test` (Vitest, `vitest.config.mts`,
  `passWithNoTests` for now).
- Git initialized; initial commit created. `AGENTS.md` also gained the
  Next.js-generated agent rules block.

**Env vars added**
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
`SUPABASE_SERVICE_ROLE_KEY`, `SESSION_SECRET`, `ADMIN_EMAILS`,
`NEXT_PUBLIC_COMPANY_NAME`

**Notes**
- No Supabase project exists yet, so the Supabase env values are placeholders
  (needed in Phase 1).
- `public/logo.png` intentionally not created at the time; the fallback icon
  shows until you drop your logo file in. (Superseded — see Current state.)
- Checks: `npm run lint` pass, `npm run build` pass, `npm test` pass (0 tests).
- Known issues: none.

### Phase 1 — READY FOR USER TEST (2026-12-07)

**What changed**
- `supabase/migrations/0001_schema.sql`: `participants`, `draw_assignments`,
  `app_settings` exactly as `ai/01-architecture.md`; single settings row seeded;
  RLS enabled on all three tables with **no** policies.
- `supabase/migrations/0002_storage.sql`: private `participant-photos` bucket,
  2 MB limit, `image/jpeg, image/png, image/webp` only, no storage policies.
- `supabase/migrations/0003_draw_function.sql`:
  - `start_draw(pairs jsonb)` — one transaction, advisory lock against
    concurrent starts, refuses if already drawn, validates pair count / active
    participants / no self-assignment / each id once per side, inserts all
    assignments, sets `draw_status = 'drawn'` + `drawn_at`.
  - `reset_draw()` — deletes assignments, sets `draw_status = 'open'`,
    `drawn_at = null`.
  - Both `revoke`d from `public`, `anon`, `authenticated`; granted only to
    `service_role`.
- `lib/db/health.ts`: service-role row counts for the three tables.
- `app/api/dev/health/route.ts`: dev-only JSON health route. Uses
  `connection()` (Cache Components does not support `export const dynamic`);
  returns **404 in production**.
- `README.md`: full "Supabase setup" section (project, env keys, migration
  order, verification).

**Env vars added**
None (Phase 0 already defines them). **Still placeholders** — a real Supabase
project is required before the manual tests can pass.

**Notes**
- Migrations have NOT been applied anywhere yet; the user must create the
  Supabase project and run them in order.
- SQL syntax was validated with a Postgres parser (0001: 8 statements,
  0002: 1 statement, 0003: 6 statements). It has not been executed against a
  live Postgres instance.
- With placeholder Supabase values, `/api/dev/health` returns
  `500 {"ok":false,"error":"TypeError: fetch failed"}` — expected until real
  keys are set. The production build serves the same route as **404**.
- Phase doc says health counts should be "all 0", but `app_settings` will show
  **1** because the required single settings row is seeded by 0001. This is
  correct.
- Checks: `npm run lint` pass, `npm run build` pass, `npm test` pass (0 tests).
- Known issues: manual tests blocked until the Supabase project exists.

### Phase 2 — READY FOR USER TEST (2026-12-07)

**What changed**
- Onboarding spec applied across `ai/00-overview.md`, `ai/01-architecture.md` and
  the Phase 2/3/7/8 docs: participants self-register at `/register`, consent to
  LKR 3000, and get a unique recoverable **4-digit access code**.
- `supabase/migrations/0004_onboarding.sql` (additive):
  - `access_code` (4-digit check), `budget_consent`, `consent_amount_lkr`
    (default 3000), `consented_at` on `participants`,
  - backfills codes for existing rows, then makes `access_code` unique + not null,
  - consent-requires-timestamp check,
  - case-insensitive unique index `participants_name_lower_key`,
  - drops the old `pin_hash` column.
- `lib/onboarding/access-code.ts` + `access-code.test.ts`: cryptographically random
  4-digit codes (leading zeros kept), input normalization, 5 unit tests.
- `lib/actions/register.ts`: zod validation, consent required, registration blocked
  when `draw_status = 'drawn'`, retries code collisions, unique/case-insensitive
  name handling, generic errors (no codes logged).
- `/register` page + `components/register/register-form.tsx`: name field, required
  consent checkbox (“I agree to spend up to LKR 3000 for my gift”), success screen
  with the code and a copy button, closed state after the draw.
- `lib/actions/admin-participants.ts`: server actions for edit (name, department,
  photo upload/removal), delete (+ photo cleanup), active toggle, view access code,
  reset access code (clears locks). All are guarded by `requireAdmin()` and blocked
  while the draw is locked.
- Admin auth: `/admin/login` with Supabase Auth email+password,
  `ADMIN_EMAILS` allowlist, `lib/auth/admin.ts` (`getAdminSession`,
  `requireAdmin`), logout action, `proxy.ts` route guard (Next 16 proxy).
- `/admin` dashboard (counts, draw status, reveal progress), `/admin/participants`
  table (search, thumbnails, toggle, view/reset code, edit dialog, delete confirm,
  copy registration link), `/admin/draw` status placeholder for Phase 4.
- `lib/db/admin.ts`, `lib/db/registration.ts`, batch signed-photo URL helper.
- Home page now leads with **Register now** and an admin sign-in link.
- shadcn `checkbox` and `switch` added. Removed the now-unused `bcryptjs`
  dependency (codes are recoverable by design).
- Test scripts: `npm run test:smoke` (read-only route/auth checks) and
  `npm run test:db` (checks the 0004 columns/constraints with a temporary row,
  then deletes it). Documented in `README.md`.
- Fixed dev-mode Cache Components warnings: admin auth calls `connection()` so
  the layout is request-time, and each admin page wraps its database queries in
  its own `<Suspense>` boundary (with a shared skeleton) so dashboard,
  participants and draw stream without “uncached data outside Suspense”
  warnings.
- Fixed **View code** returning “Could not load that code”: the query returns
  `access_code`, but the parser expected `code`.
- Fixed the **New code** confirmation staying open after a reset; it now closes
  immediately and the new code appears in the code dialog.

**Env vars added**
None. `ADMIN_EMAILS` and the Supabase keys already exist. **Still required:**
create the admin user in Supabase Auth and list that email in `ADMIN_EMAILS`.

**Notes**
- `0004_onboarding.sql` is **applied** in the live project (verified by
  `npm run test:db`: columns, code uniqueness/format, consent timestamp, name
  update and delete all pass).
- Codes are stored recoverably (accepted tradeoff) so the admin can look them up.
  Codes are only returned to the admin panel or to the participant who just
  registered, and are never logged.
- Checks: `npm run lint` pass, `npm run build` pass, `npm test` pass (5 tests).
  `npm run test:db` and `npm run test:smoke` pass.
- Production smoke check (`next start`): `/`, `/register` and `/admin/login`
  return 200; `/admin`, `/admin/participants` redirect (307) to `/admin/login`
  while signed out.
- Known issues: none in the code; manual UI checks still need your confirmation.

### Phase 3 — READY FOR USER TEST (2026-12-07)

**What changed**
- `/` is now the participant login: **only a 4-digit code field** with a
  numeric mobile keypad. No registered names, photos or codes are listed, so
  visitors cannot see who has joined. It redirects to `/pick` when a valid
  session already exists and keeps the `/register` and admin sign-in links
  visible.
- `lib/db/participants.ts`: active-participant lookup by unique access code
  (login) and by id (session validation). Inactive/deleted participants are
  rejected.
- `lib/actions/participant-login.ts`: normalizes the code, looks up the active
  participant by `access_code`, returns a generic incorrect-code message when
  there is no match, then sets the signed session cookie and redirects to
  `/pick`. Code-only login is an accepted tradeoff for this small game; the
  `failed_attempts`/`locked_until` columns are no longer used by login.
- `lib/auth/participant-token.ts`: `jose` HS256 session sign/verify (7 days,
  participant id only). `lib/auth/participant-session.ts`: create, get,
  require and clear the httpOnly/secure-in-prod/sameSite=lax cookie.
- `/pick` placeholder shows “Hello {name}” and a logout button; it redirects to
  `/` without a session. `proxy.ts` now also returns a 307 to `/` for `/pick`
  when the session cookie is missing/tampered, and clears invalid cookies.
- `lib/auth/participant-token.test.ts`: 5 tests (round-trip, tampered token,
  wrong secret, expired token, malformed input).
- `scripts/smoke-test.mjs` now checks the `/pick` guard.

**Env vars added**
None. `SESSION_SECRET` (already in `.env.example`) is now required to be 32+
characters and is used by participant sessions.

**Notes**
- Access codes are never put in the session cookie and are never logged.
- Checks: `npm run lint` pass, `npm run build` pass, `npm test` pass (10 tests).
- Production smoke check (`next start`): `/`, `/register` and `/admin/login`
  return 200; `/pick` returns 307 to `/` when signed out; admin routes still
  redirect (307) to `/admin/login`. `npm run test:db` still passes.
- A temporary end-to-end check confirmed the home page does not expose
  registered names, code-only login redirects to `/pick`, the session shows the
  correct name, and a wrong code is rejected.
- Known issues: none in the code; manual UI checks still need your confirmation.

### Phase 3 — CONFIRMED (2026-12-07)

Confirmed by the user after the code-only login test. No code changes after the
confirmation.

### Phases 4–8 (combined pass) — READY FOR USER TEST (2026-12-07)

**What changed**
- **Draw engine** (`lib/draw/generate.ts`): Fisher-Yates with `crypto.randomInt`;
  no forced pairs returns one single cycle; forced giver→receiver pairs are kept
  and the rest becomes a valid derangement. Supports a forced giver with no
  receiver (random receiver chosen). Rejects self-pairs, duplicate givers or
  receivers, unknown ids and impossible setups. Tests cover counts 2–50, single
  cycle checks, forced pairs and impossible setups (16 unit tests total).
- **Admin draw** (`/admin/draw`): live status, active count, optional pre-draw
  pairing planner (manual or surprise pair), start confirmation, reset dialog
  requiring `RESET`, reveal progress table, and the full giver → receiver table
  after the draw. The plan is saved in the admin browser's `localStorage` until
  the draw starts, then cleared. The old "admin never sees pairings" copy is
  gone — admin visibility is now explicit throughout.
- **Admin pairings** (`/admin/pairings`): full pairing table with departments,
  reveal status/timestamps, and summary cards. Added to admin navigation.
- **Admin settings** (`/admin/settings`): event title editor, persisted in
  `app_settings.event_title`. The header, footer, home, register and picker
  screens read the saved title (fallback to `lib/config.ts`).
- **Carousel** (`components/carousel/*`): `three` + `@react-three/fiber`, dynamic
  client import with `ssr: false`, canvas-generated gift-wrap textures, bend
  0/3/6/9, configurable items per screen, drag + momentum, drop animation,
  `spinAndLand(target?)` returning the landed index and firing `onLanded`.
  Reduced-motion and no-WebGL users get a DOM card fallback with the same
  contract. Rendering pauses when the tab/page is hidden or offscreen.
  Dev playground at `/dev/carousel` (404 in production).
- **Picker / reveal** (`/pick`): `not_drawn` message without a carousel;
  `ready` carousel + big **Pick my Secret Santa** button; spin and server
  response wait for each other; idempotent reveal action sets `revealed_at`;
  DOM reveal card with photo (60-second signed URL), department, placeholder
  avatar, confetti and replay; returning visitors skip the spin. No receiver
  data is loaded before the reveal.
- **Polish**: CSS snowfall layer, animated garland lights, themed 404 and error
  pages, festive favicon (`app/icon.svg`), Open Graph/Twitter metadata, viewport
  theme colour, reduced-motion handling.
- **Hardening**: login rate limiting (15 failed codes per IP per 10 minutes,
  in memory per server instance), CSP and security headers (frame deny, nosniff,
  referrer policy, permissions policy, HSTS), production 404 guards for
  `/dev/*` and `/api/dev/*`, and a demo seed script.
- **Docs**: README now covers event-day admin steps, deployment to Vercel,
  Supabase auth URL setup, troubleshooting and the security tradeoffs.

**Env vars added**
- `NEXT_PUBLIC_SITE_URL` (optional; metadata/Open Graph base URL).
- Added dev dependency `@types/three`.

**Migrations**
- None. `app_settings.event_title` already exists from `0001_schema.sql`.
- Forced/predefined pairings are a pre-draw browser plan; no new table.

**Checks**
- `npm run lint`: pass.
- `npm test`: 16 tests pass (draw engine, tokens, access codes).
- `npm run build`: pass.
- `npm run test:smoke`: pass (home, register, admin login, all admin guards,
  themed 404, dev health).
- `npm run test:db`: pass (migration 0004 columns/constraints).
- Production smoke (`next start -p 3101`): pass — home, register, admin login,
  every admin guard, themed 404, `/dev/carousel` and `/api/dev/health` both 404,
  and the CSP/security headers are present.
- End-to-end draw/reveal rehearsal on the production build (6 seeded demo
  participants): login → `/pick` shows the carousel with no other names, spin
  target absent before reveal, reveal shows only the receiver, returning visit
  keeps the same person, reset reopens the draw. Demo rows removed afterwards.
- Service role key check: absent from `.next/static`.

**Fixes found during the rehearsal**
- `reset_draw()` failed when called through PostgREST because Supabase enables
  `pg_safeupdate` (`DELETE requires a WHERE clause`). Migration `0003` now uses
  `delete ... where giver_id is not null`, and the server action resets through
  the REST client with the same explicit filter so it works without re-running
  the RPC.

**Known / notes**
- Admin pairing plans live in the admin browser until the draw starts. If the
  admin switches device or clears site data, the plan is lost (nothing else is
  affected).
- Login rate limiting is per server instance. Behind Vercel this is a best-effort
  speed bump, which is appropriate for the accepted code-only login tradeoff.
- The CSP allows `https://*.supabase.co`; add a custom Supabase storage domain to
  `next.config.ts` if you use one.

### UI polish pass — 2026-12-07 (phases 4–8 still awaiting confirmation)

**What changed**
- Neo-brutalist Christmas redesign across every screen: thick ink borders,
  offset sticker shadows, bolder display type, tag/badge accents, warmer
  pine/red/cream palette, striped reveal card header and playful hero stickers.
- Shared `Reveal` motion wrapper (`components/motion/reveal.tsx`) with
  reduced-motion support, used on the home, register, admin, picker, 404 and
  error screens.
- Restyled shadcn primitives (`button`, `card`, `input`, `dialog`, `alert`,
  `badge`, `table`, etc.) to match the new look.
- Spec copy restored where it is referenced by the phase docs and smoke tests:
  home **Register now**, consent **LKR 3000**, picker CTA
  **Pick my Secret Santa**.
- Smoke test 404 assertion updated to the new **Page not found** copy.

**Env vars added**
None.

**Migrations**
None.

**Checks**
- `npm run lint`: pass (one warning from the local `.agents/skills/unslop`
  helper script, not app code).
- `npm test`: 16 tests pass.
- `npm run test:db`: pass.
- `npm run test:smoke`: pass (11 checks).
- `npm run build`: pass.
- Production smoke (`next start -p 3102`, re-run after the redesign): `/`,
  `/register`, `/admin/login` return 200; `/admin` redirects to
  `/admin/login`; `/dev/carousel` and `/api/dev/health` return 404; CSP,
  X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy and HSTS
  headers are present.
- Service-role key: 0 occurrences in `.next/static`.

**Notes**
- `.agents/` and `skills-lock.json` are local agent-skill tooling and were left
  untracked during this pass. (The user has since committed them — see Current
  state.)
- Phases 4–8 were still `READY FOR USER TEST` at this point; phases 4–7 were
  confirmed later.

### Docs audit — 2026-12-07

**Doc corrections**
- `ai/PROGRESS.md`: added a Current state section (phase status, deployment
  status, supplied branding, live DB counts, known spec deviations) and marked
  the old "logo not created" note as superseded.
- `ai/00-overview.md`: replaced the "open items" list with the actual branding
  values (company name, logo file, event title).
- `ai/02-design-system.md`: updated the palette to the implemented tokens,
  documented the neo-brutalist treatment, the real logo and the home-card
  layout; noted the legacy `themeColor`.
- `README.md`: added a Branding section, corrected the registration description
  (name + consent only; department/photo are admin-managed) and listed
  `npm run test:watch`.

**User changes included**
- `public/logo.png` (real company logo) and the home login card edit that
  removes the inline logo. The now-unused `Logo` import in `app/page.tsx`
  was removed to clear the lint warning.

**Checks**
- `npm run lint`: pass (one warning from the local `.agents/skills/unslop`
  helper script, not app code).
- `npm test`: 16 tests pass.
- `npm run build`: pass.
- `npm run test:smoke`: pass (11 checks) with the new logo in place.
- `/logo.png` serves `200 image/png` and is referenced from the header on
  `/`, `/register` and `/admin/login`.

**Still open**
- Phases 4–7 have since been confirmed by the user; phase 8 is still pending.
- No production deployment yet.
- Carousel texture wordmark and viewport `themeColor` deviations are recorded
  above; neither blocks the reveal flow.

### Post-test tidy-up — 2026-12-07

**What changed**
- User removed the inline logo from the admin login and open-registration
  cards (matching the earlier home-card edit). The header logo and the
  closed-registration card are unchanged.
- `scripts/smoke-test.mjs`: the registration page check now accepts either the
  open form or the "Registration is closed" state, because the rehearsal left
  the draw in the drawn state.
- Docs updated for the new logo placement and the drawn DB state.

**Checks**
- `npm run lint`: pass (one warning from the local `.agents/skills/unslop`
  helper script, not app code).
- `npm test`: 16 tests pass. `npm run build`: pass.
- `npm run test:smoke`: 11/11 pass with the draw in the drawn state.

### Phases 4–7 — CONFIRMED (2026-12-07)

The user reported all manual tests for the draw engine, carousel, picker/reveal
flow and Christmas polish as passed, and chose to mark phases 4–7 confirmed.
No code changed after the confirmation. Phase 8 remains `READY FOR USER TEST`:
its security/docs items are complete, but deployment is on hold and no
production URL exists yet.

### Docs sync after user UI changes — 2026-12-08

**User changes reviewed**
- `78e4a4a` — festive neo-brutalist redesign across every screen: ink borders,
  hard offset shadows, cream surfaces, red/gold accents, `Reveal` motion
  wrapper, restyled shadcn primitives.
- `33cc529` — further UI pass (“more to do”): Bricolage Grotesque headings +
  DM Sans body via `next/font`, fixed `components/layout/festive-background.tsx`
  SVG decorations, compact sticky header/footer, event-title pills, simplified
  home/register/pick/reveal/admin-login cards, and viewport `themeColor` moved
  from `#06160f` to `#0a2a21`.
- `.agents/skills/*` (ui-ux-pro-max, unslop) and `skills-lock.json` added for
  local agent use.

**Fixes made while reviewing**
- `components/register/register-form.tsx` had a duplicated `CopyButton` import,
  which broke `tsc` and the production build; removed the duplicate.
- `app/register/page.tsx` imported `companyName` but never used it; removed the
  import.
- `eslint.config.mjs` now ignores `.agents/**` so third-party skill scripts do
  not add lint noise.

**Docs updated**
- `ai/02-design-system.md` rewritten for the current design (fonts, themeColor,
  festive background, neo-brutalist details, header/footer, wordmark deviation).
- `ai/01-architecture.md`: current structure tree, admin pairing visibility,
  forced-pair draw algorithm and the 60-second signed photo URLs.
- `ai/00-overview.md`: live event title and design direction.
- `README.md`: project status, “moving to another machine / starting fresh”
  guide, updated stack, agent-tooling note.
- `ai/PROGRESS.md`: refreshed Current state (live DB, committed tooling, fixed
  themeColor; only the carousel wordmark deviation remains).

**Checks**
- `npm run lint`: pass (0 warnings after the fixes).
- `npx tsc --noEmit`: pass.
- `npm test`: 16 tests pass.
- `npm run build`: pass (14 routes).
- Production smoke (`next start -p 3101`): all 11 checks pass; dev routes 404.
- `npm run test:db`: pass (migration 0004 columns/constraints).

**Still open**
- Phase 8 deployment (no production URL yet; `NEXT_PUBLIC_SITE_URL` is local).
- The user’s UI iteration (“more to do” in `33cc529`); no functional changes
  were made to their design beyond the build fixes above.
- Live DB is still in rehearsal state: draw is `drawn`, 8 participants include
  6 demo rows, 1 reveal. Reset and clean before the real event.

### Production database cleaner — 2026-12-08

**Added `scripts/clean-db.mjs` (`npm run db:clean`)**
- Dry run by default; nothing is written without `--apply`.
- Default plan: reset the draw (delete assignments, set `open`, clear
  `drawn_at`) and delete participants whose name starts with `Demo `.
- `--all --force`: full wipe of every participant; photos are listed from the
  private `participant-photos` bucket and removed through the Storage API.
- `--title "…"`: also set `app_settings.event_title` (handy for production).
- Uses the env file Node was started with, so production can be targeted with
  `node --env-file=.env.production.local scripts/clean-db.mjs --apply`.
- `.env*` is git-ignored except `.env.example`, so production secrets stay out
  of git.

**Docs**
- README: cleaner rows in the scripts table and a “Prepare the production
  database first” section under deployment.
- `ai/01-architecture.md`: scripts list now includes `clean-db`.

**Checks**
- Dry runs verified against the live rehearsal DB (default, `--all --force`,
  `--title`, `--help`); the full-wipe dry run listed 1 stored photo correctly.
- `node --check` passes; lint/tsc/tests/build run below.

### UI polish pass — animated background, OTP code entry, reveal sequence (2026-12-08)

- `FestiveBackground` icons now have soft colored glows and staggered
  float/sway/twinkle animations; the ambient shapes drift. New keyframes in
  `app/globals.css` (`festive-float`, `festive-sway`, `festive-twinkle`,
  `festive-drift`); all CSS-only and disabled under reduced motion.
- Participant login now uses four OTP-style boxes: auto-advance, paste to fill,
  arrow/backspace navigation and auto-submit when the fourth digit lands. The
  submitted `accessCode` is still a single hidden field, so the server action is
  unchanged.
- Reveal got a celebration sequence: full-screen gold flash + confetti burst
  (`RevealCelebration`, `Confetti` now supports `fall` and `burst`), a spring
  card entrance, a 3D flip from the "?" medallion to the photo, twinkling gold
  stars, staggered text, and replay via **Show again**. Reduced motion gets a
  plain fade; the celebration only plays on a fresh reveal, not on page load.

**Checks:** lint clean, `tsc` pass, 16/16 tests, production build pass.

### DB cleaner interactive mode (2026-12-09)

- `npm run db:clean` with no flags now opens an interactive menu instead of
  doing a dry run: preview, clean demo rows, full wipe, or set the event title.
- The full wipe option requires typing `WIPE`; the demo cleanup asks for a
  yes/no confirmation.
- Flag mode is unchanged for scripted use (`--apply`, `--all --force`,
  `--title`, `--help`) and `--dry-run` gives a non-interactive preview.
  `--interactive` forces the menu.
- README scripts table and production cleaner commands updated.

### Registration deadline callout (2026-12-09)

- Added `components/register/registration-deadline.tsx`: a gold neo-brutalist
  banner with a red edge stripe, bobbing calendar-clock badge, the closing date
  in display type, and a "x days left" chip.
- The home and register cards now show it above the register CTA / form instead
  of the old small grey line, so the deadline is impossible to miss.
- `formatTimeRemaining` in `lib/utils/datetime.ts` powers the countdown; added
  `lib/utils/datetime.test.ts` (5 cases).
- Docs: README project status and `ai/02-design-system.md` updated; deployment
  status recorded as live on Vercel.

### Deadline timezone + countdown fix (2026-12-09)

- The deadline is now pinned to the event timezone
  (`NEXT_PUBLIC_EVENT_TIME_ZONE`, default `Asia/Colombo`) instead of the
  server's timezone. The admin field and public banner round-trip the same
  wall-clock time on Vercel, local dev and every visitor's machine.
- `dateTimeLocalToIso()` parses the admin `datetime-local` value as event time,
  and `toEventDateTimeLocalValue()` / `formatEventDateTime()` render it back in
  that timezone.
- `formatTimeRemaining()` now rounds day counts up, so a Dec 11 midnight
  deadline reads **"2 days left"** on Dec 9 instead of "1 day left".
- Added a timezone env entry to `.env.example` and tests for the conversion
  round-trip. Current live deadline: Dec 11, 2026, 12:00 AM (Colombo).

### Pairing correction after the draw (2026-12-11)

- After the draw starts, the pairings table on `/admin/pairings` and
  `/admin/draw` now has a **Change** action. Pick a new person for a giver and
  the app swaps receivers with the giver who currently has that person, keeping
  every participant assigned exactly once.
- Only pairings where both affected givers are still unrevealed can move. Once
  a giver has revealed, their row shows **Locked**. The rules live in
  `lib/draw/swap.ts` with unit tests, and are re-checked in the server action.
- New server action: `changeAssignmentReceiver` in `lib/actions/admin-draw.ts`.
- New migration: `supabase/migrations/0006_swap_draw_assignments.sql` adds the
  `swap_draw_assignments(uuid, uuid)` RPC so the swap is atomic (the
  `unique(receiver_id)` constraint would collide halfway through two updates).
  Applied to the live project on 2026-12-11; only `service_role` can execute it.
- A revealed giver can be corrected with an explicit **Force change** and a
  red warning in the dialog. The partner taking their old receiver must still
  be unrevealed, so nobody sees a change they already viewed. This path calls
  the separate `force_swap_draw_assignments(uuid, uuid)` RPC from migration
  `0007_force_swap_revealed_giver.sql`, also applied live on 2026-12-11.
- New UI: `components/admin/pairings-table.tsx`, reused by both screens.

### Admin stealth nav toggle (2026-12-10)

- Typing `santa` anywhere on an admin page (outside form fields) toggles a
  temporary stealth mode that hides the **Draw** and **Pairings** nav links
  plus their quick-action cards on the dashboard. Typing it again restores
  them; the state is in-memory only, so reloading the page brings the links
  back. A shared client provider (`components/admin/stealth-mode.tsx`) feeds
  `components/admin/admin-nav.tsx` and
  `components/admin/dashboard-quick-actions.tsx`. The pages stay reachable by
  direct URL; only the links are hidden.

### Participant actions + PDF export (2026-12-10)

- Participant row actions no longer use transparent ghost buttons. View code,
  edit and delete are now outline buttons with gold, white and red fills, ink
  borders and hard shadows, so they read clearly on the cream table.
- Added an **Export PDF** button to `/admin/participants`. It builds a clean
  A4 table (name, department, registration date, active status; no access
  codes) with `jspdf` + `jspdf-autotable`, imported dynamically on click.
- The export covers all participants, not just the current search filter.
- Docs: README event workflow and `ai/02-design-system.md` updated.

### Final wrap-up (2026-12-09)

- Project is feature-complete. Latest work: draw-status-aware home page
  (`d1f6ce0`), playful motion pass (`e6caf88`), optional registration closing
  deadline (`af9ff8a`), the interactive database cleaner (`ee51d5e`), and the
  deadline callout on the public cards.
- Docs synced: README project status, scripts table, deploy notes, and this
  current-state summary. Migration references now say `0001`–`0005`, and the
  deploy section shows the interactive cleaner.
- Deployment: the user hosted the app on Vercel and tested the production URL
  on 2026-12-09; `NEXT_PUBLIC_SITE_URL` is set there. Phase 8 stays
  `READY FOR USER TEST` until the user confirms it.
