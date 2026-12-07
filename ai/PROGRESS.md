# Progress Tracker

Status values: `NOT STARTED` -> `IN PROGRESS` -> `READY FOR USER TEST` -> `CONFIRMED`
Only the user can move a phase to `CONFIRMED` (by saying `phase N confirmed`).

| Phase | Name                                   | Status      | User confirmed on |
|-------|----------------------------------------|-------------|-------------------|
| 0     | Project setup and theme foundation     | CONFIRMED   | 2026-12-07        |
| 1     | Database, storage and security         | READY FOR USER TEST |             |
| 2     | Admin login and participant management | NOT STARTED |                   |
| 3     | Participant login (name + PIN)         | NOT STARTED |                   |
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
