# Progress Tracker

Status values: `NOT STARTED` -> `IN PROGRESS` -> `READY FOR USER TEST` -> `CONFIRMED`
Only the user can move a phase to `CONFIRMED` (by saying `phase N confirmed`).

| Phase | Name                                   | Status      | User confirmed on |
|-------|----------------------------------------|-------------|-------------------|
| 0     | Project setup and theme foundation     | CONFIRMED   | 2026-12-07        |
| 1     | Database, storage and security         | CONFIRMED   | 2026-12-07        |
| 2     | Admin login and participant management | CONFIRMED   | 2026-12-07        |
| 3     | Participant login (name + access code) | READY FOR USER TEST |            |
| 4     | Draw engine                            | NOT STARTED |                   |
| 5     | Curved mystery carousel component      | NOT STARTED |                   |
| 6     | Picker page and reveal flow            | NOT STARTED |                   |
| 7     | Christmas polish and branding          | NOT STARTED |                   |
| 8     | Hardening and deploy                   | NOT STARTED |                   |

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
- `public/logo.png` intentionally not created; the fallback icon shows until
  you drop your logo file in.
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
- `/` is now the participant login: a searchable list of **active** participant
  names (names only, no photos/codes) and a 4-digit code field with a numeric
  mobile keypad. It redirects to `/pick` when a valid session already exists and
  keeps the `/register` and admin sign-in links visible.
- `lib/db/participants.ts`: active name list plus an active-participant lookup
  used to validate sessions (inactive/deleted participants are rejected).
- `lib/actions/participant-login.ts`:
  - normalizes the code and compares it in constant time with
    `crypto.timingSafeEqual`;
  - increments `failed_attempts` on every failure and locks for 15 minutes at
    the 5th failure; expired locks start a fresh count;
  - returns a generic “Name or code is incorrect.” message, or a clear message
    with the remaining lock minutes;
  - resets the counters on success, sets the signed session cookie and
    redirects to `/pick`.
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
- A temporary signed-cookie check confirmed `/pick` renders the participant name
  for a valid session and redirects to `/` when the token is tampered with.
- Known issues: none in the code; manual login/lockout checks still need your
  confirmation.
