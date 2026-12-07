# Progress Tracker

Status values: `NOT STARTED` -> `IN PROGRESS` -> `READY FOR USER TEST` -> `CONFIRMED`
Only the user can move a phase to `CONFIRMED` (by saying `phase N confirmed`).

| Phase | Name                                   | Status      | User confirmed on |
|-------|----------------------------------------|-------------|-------------------|
| 0     | Project setup and theme foundation     | READY FOR USER TEST |             |
| 1     | Database, storage and security         | NOT STARTED |                   |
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
