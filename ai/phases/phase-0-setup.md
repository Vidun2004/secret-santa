# Phase 0: Project setup and theme foundation

## Goal
A running Next.js app with Tailwind, shadcn, Supabase clients, env handling and the
Christmas theme tokens. No features yet.

## Tasks
1. The project folder already exists (`secret-santa`). Initialise Next.js (App Router,
   TypeScript, ESLint, Tailwind, `src/` optional, import alias `@/*`) inside it WITHOUT
   deleting the existing `ai/` folder or `AGENTS.md`.
2. Init shadcn/ui via CLI. Add: button, input, card, dialog, select, table, form, label,
   sonner (toast), skeleton, alert, badge, dropdown-menu, alert-dialog.
3. Install: `@supabase/supabase-js`, `@supabase/ssr`, `jose`, `bcryptjs`, `server-only`,
   `zod`, `lucide-react`, `framer-motion`, `vitest` (dev).
4. Create `.env.example` and `.env.local` (placeholders):
   `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`,
   `SESSION_SECRET` (32+ random chars), `ADMIN_EMAILS`, `NEXT_PUBLIC_COMPANY_NAME`.
   Make sure `.env*.local` is in `.gitignore`.
5. Create `lib/supabase/admin.ts` (service role, `import "server-only"`), `server.ts`
   and `browser.ts` (anon) clients.
6. Apply the design tokens from `ai/02-design-system.md` in `globals.css` / Tailwind theme.
   Set fonts with `next/font`.
7. Build the shared layout: header (logo placeholder + company name + title), footer,
   dark pine gradient background. Home page `/` shows a simple "Coming soon" card styled
   with the theme to prove it works.
8. Add npm scripts: `lint`, `build`, `test` (vitest, can have zero tests yet).

## Manual Test Script (user)
1. Run `npm install` then `npm run dev`; open http://localhost:3000.
2. Expect: festive dark green page, header with company name, footer, no console errors.
3. Resize to phone width: layout still looks good.
4. Open `.env.example`: all variables listed, no real secrets inside.
5. Run `npm run build` and `npm run lint`: both pass.
6. Confirm `.env.local` is NOT tracked by git (`git status`).

STOP after this phase and wait for `phase 0 confirmed`.
