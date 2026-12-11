# Secret Santa

Internal company Secret Santa web app. Colleagues join through a shareable
registration link and receive a unique 4-digit access code. They log in with
that code only, spin a Christmas-themed 3D carousel of mystery gifts, and reveal
who they are Secret Santa for.

The admin manages the participant list and the draw: they can force a few
pairings before the draw, start or reset it, and see every pairing plus who has
revealed their gift. Participants only ever see their own person.

> **Security tradeoff:** login is a 4-digit code, stored recoverably so the
> admin can look it up again. This is intentional for a small office game, not
> an internet-facing account system. The app adds login rate limiting and keeps
> all data behind server-only Supabase keys, but a determined guesser is still
> possible. Use it for your team, not for sensitive accounts.

## Project status (2026-12-09)

- **Development is complete and the app is live.** Phases 0–7 are confirmed
  and phase 8 (hardening + deploy) is code-complete. The user deployed to
  Vercel and tested the production URL on 2026-12-09. See `ai/PROGRESS.md` for
  the full history and the live database state.
- The final UI includes the festive neo-brutalist theme, animated background,
  playful micro-interactions, OTP-style code entry, reveal celebration, a
  high-visibility registration deadline banner, and an optional registration
  closing deadline set in `/admin/settings`.
- **Before the real event:** clear or update the registration deadline in
  `/admin/settings`, and run the database cleaner in interactive mode
  (`npm run db:clean`) against the production project if needed. Phase 8 stays
  `READY FOR USER TEST` until the user confirms it.

## Stack

- Next.js 16 (App Router, TypeScript, strict, Cache Components)
- Tailwind CSS 4 + shadcn/ui + framer-motion
- Bricolage Grotesque (headings) + DM Sans (body) via `next/font`
- Supabase (Postgres, private Storage bucket, Auth for the admin)
- Three.js via `@react-three/fiber` for the carousel

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

Open http://localhost:3000. The admin lives at `/admin/login`.

### Environment variables

All secrets live in `.env.local` (never committed). See `.env.example` for the
full list:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key (browser + SSR) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server only.** Bypasses RLS; never expose it |
| `SESSION_SECRET` | 32+ random characters, signs participant sessions |
| `ADMIN_EMAILS` | Comma separated admin allowlist |
| `NEXT_PUBLIC_COMPANY_NAME` | Company name used in the branding |
| `NEXT_PUBLIC_EVENT_TIME_ZONE` | IANA timezone for the registration deadline (default `Asia/Colombo`) |
| `NEXT_PUBLIC_SITE_URL` | Public URL for metadata/Open Graph (optional locally) |

Generate a session secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Moving to another machine / starting fresh

Git contains the full app, docs, migrations and scripts. It does **not** contain
`.env.local`, `node_modules`, uploaded photos or the Supabase database — those
live outside the repo.

On the other computer:

1. Install Node 20.9+ and clone or pull the repo.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and fill in the values. To keep the same
   event data, reuse the same Supabase project URL and keys. For a clean event,
   create a new Supabase project, run all seven migrations, and create the admin
   user (see **Supabase setup**).
4. Run `npm run dev`, then check `npm test` and `npm run test:smoke`.
5. For a clean rehearsal: on `/admin/draw` use **Reset draw** (type `RESET`),
   remove the demo rows with `npm run seed:demo -- --cleanup`, and remove any
   remaining test participants on `/admin/participants`. Add real people through
   `/register`.

Never commit `.env.local`; move secrets through a password manager or re-enter
them on the new machine.

### Branding

- Company name comes from `NEXT_PUBLIC_COMPANY_NAME` (currently
  `Sterling Steels` in `.env.local`). If it is unset the app falls back to
  "Our Company" (`lib/config.ts`).
- Replace the logo by putting your own PNG at `public/logo.png`. It is shown in
  the site header on every page (and on the closed-registration card); the
  login and open-registration cards intentionally use text headings instead.
  If the file is missing a gold gift icon is used instead.
- The event title and optional registration closing time are stored in
  `app_settings` and can be changed at `/admin/settings` without a deploy. The
  deadline uses `NEXT_PUBLIC_EVENT_TIME_ZONE` (default `Asia/Colombo`) for both
  the admin field and the public banner, so it shows the same time on every
  machine.

## Supabase setup

You need a Supabase project (free tier is fine). The app never talks to the
database directly from the browser: all access goes through server code using
the service role key, and RLS is enabled with no public policies.

1. Create a project at https://supabase.com/dashboard.
2. In **Project Settings → API**, copy the **Project URL**, **anon public key**
   and **service_role secret key** into `.env.local`:

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key>
   SUPABASE_SERVICE_ROLE_KEY=<service role key>
   ```

   The service role key is server-only. Never expose it with a
   `NEXT_PUBLIC_*` name or import it into a client component.

3. Open the **SQL Editor** and run the migration files in order, one at a time:

   | Order | File | What it does |
   | --- | --- | --- |
   | 1 | `supabase/migrations/0001_schema.sql` | Tables + single settings row + RLS |
   | 2 | `supabase/migrations/0002_storage.sql` | Private `participant-photos` bucket (2 MB, jpeg/png/webp) |
   | 3 | `supabase/migrations/0003_draw_function.sql` | `start_draw()` / `reset_draw()` RPCs, service role only |
   | 4 | `supabase/migrations/0004_onboarding.sql` | Self-registration: 4-digit access codes + consent fields |
   | 5 | `supabase/migrations/0005_registration_deadline.sql` | Optional registration closing deadline (`registration_closes_at`) |
   | 6 | `supabase/migrations/0006_swap_draw_assignments.sql` | `swap_draw_assignments()` RPC for correcting unrevealed pairings |
   | 7 | `supabase/migrations/0007_force_swap_revealed_giver.sql` | `force_swap_draw_assignments()` RPC for correcting an already-revealed giver |

   If you use the Supabase CLI instead, the same files work as regular
   migrations (`supabase db push`).

4. Create the admin user in **Authentication → Users → Add user** (email +
   password). Put the same email in `ADMIN_EMAILS` in `.env.local`. Only emails
   on that allowlist can use the admin area.

5. Verify:
   - Table editor shows `participants`, `draw_assignments`, `app_settings`
     with RLS enabled on each.
   - `app_settings` contains exactly one row with `draw_status = open`.
   - Storage contains the **private** bucket `participant-photos`.
   - `http://localhost:3000/api/dev/health` returns row counts (dev only; the
     route is a 404 in production).

## How to run the event

1. **Share registration.** Send colleagues `/register`. They enter their name
   and confirm the LKR 3000 budget. Each person gets a unique 4-digit code on
   screen. Departments and photos are added later by the admin in
   `/admin/participants`. You can optionally set a registration closing time in
   `/admin/settings`; registration also closes automatically when the draw starts.
2. **Recover codes.** `/admin/participants` shows every participant and their
   code. Use the copy button if someone loses theirs, or **Export PDF** to
   download a clean participant list for the event.
3. **Optional: force pairings.** On `/admin/draw`, pick a giver and receiver and
   click **Add pair** (or **Surprise pair**). Plans stay in the admin browser
   until the draw starts. Everyone not forced is still drawn at random, and
   nobody can be forced to give to themselves.
4. **Start the draw.** Confirm the dialog. Registration, edits, deactivation and
   deletion lock immediately. The pairings table appears.
5. **Fix a pairing before reveal (optional).** On `/admin/pairings` or
   `/admin/draw`, click **Change** on an unrevealed pairing and pick a new person.
   The admin swap exchanges receivers with another unrevealed giver, so the
   list stays complete. If someone already revealed by mistake, **Force
   change** can still move them, but the person swapping with them must be
   unrevealed so their side stays secret.
6. **Share the picker.** Participants go to `/` and log in with their code. They
   see the carousel, press **Pick my Secret Santa**, and get their person.
7. **Track reveals.** `/admin/pairings` shows every giver → receiver and who has
   revealed. Returning participants see the same person without another spin.
8. **Reset if needed.** On `/admin/draw`, use **Reset draw** and type `RESET`.
   This deletes all pairings and reveals, reopens registration and returns the
   status to open. The event title can be changed on `/admin/settings`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm test` | Vitest (draw engine, tokens, access codes) |
| `npm run test:watch` | Vitest in watch mode |
| `npm run test:smoke` | Route smoke test (needs `npm run dev` or a deployed URL) |
| `npm run test:db` | Migration + constraint check (writes and removes one temp row) |
| `npm run seed:demo` | Add demo participants (codes 9001-9006) to a dev database |
| `npm run seed:demo -- --cleanup` | Remove the demo participants again |
| `npm run db:clean` | Interactive cleaner menu (preview, clean demo rows, full wipe, set title) |
| `npm run db:clean -- --dry-run` | Non-interactive preview of the demo cleanup |
| `npm run db:clean -- --apply` | Reset the draw and delete `Demo *` participants |
| `npm run db:clean -- --apply --all --force` | Delete every participant and photo (full wipe) |
| `npm run db:clean -- --apply --title "Name"` | Clean and set the event title in one pass |

`db:clean` opens an interactive menu when run with no flags. The flag commands
above still work for scripted use, and `--interactive` forces the menu. It reads
`.env.local` by default. To target production, keep the real secrets in a
separate ignored file and run it directly:

```bash
node --env-file=.env.production.local scripts/clean-db.mjs             # menu
node --env-file=.env.production.local scripts/clean-db.mjs --dry-run   # preview
node --env-file=.env.production.local scripts/clean-db.mjs --apply     # clean
```

## Testing

Start the app in one terminal:

```bash
npm run dev
```

Then in a second terminal:

```bash
# Pages, auth redirects and the dev health route (read-only).
npm run test:smoke

# Validates migration 0004 and the access-code/consent constraints.
# Creates one `__smoke_...` participant, checks it, then deletes it.
npm run test:db

# Optional: six demo people for a full rehearsal.
npm run seed:demo
```

For a production build:

```bash
npm run build
npx next start -p 3101
# in another terminal
BASE_URL=http://localhost:3101 npm run test:smoke
```

For a deployed preview, point the smoke test at it:

```bash
BASE_URL=https://your-preview.vercel.app npm run test:smoke
```

`/api/dev/health` and `/dev/carousel` are expected to be 404 in production; the
smoke test treats that as expected.

## Deploying to Vercel

### Prepare the production database first

1. Create or pick the production Supabase project and run migrations `0001`–`0007`
   in the SQL editor.
2. Create the admin user in **Authentication → Users** and add its email to
   `ADMIN_EMAILS`.
3. Put that project's URL and keys in `.env.production.local` (ignored by git),
   then run the cleaner — no flags opens the interactive menu:

   ```bash
   node --env-file=.env.production.local scripts/clean-db.mjs             # menu
   node --env-file=.env.production.local scripts/clean-db.mjs --dry-run   # preview
   node --env-file=.env.production.local scripts/clean-db.mjs \
     --apply --all --force --title "Sterling Santa 2026"
   ```

   `--all --force` wipes every participant (and their photos) and reopens the
   draw. Use `--apply` alone to remove only `Demo *` rows. Skip `--all --force`
   if the database is already empty.

`npm run test:db` can be pointed at production too, but it writes and removes a
temporary participant — only run it while the draw is open.

### Deploy

1. Push the repo to GitHub and import it in Vercel. The framework preset is
   detected automatically (Next.js).
2. Add every variable from `.env.example` in **Project → Settings →
   Environment Variables**. Use production values for `NEXT_PUBLIC_SITE_URL`,
   `SESSION_SECRET`, `ADMIN_EMAILS` and `NEXT_PUBLIC_EVENT_TIME_ZONE`.
3. In Supabase, set **Authentication → URL Configuration**:
   - **Site URL**: your production URL (for example
     `https://secret-santa.example.com`).
   - **Redirect URLs**: add the same URL and any preview URL you use for admin
     sign-in.
4. Deploy, then run `BASE_URL=https://your-domain npm run test:smoke`.
5. Optional custom domain: add it in Vercel and repeat step 3 with the custom
   domain.

The app sets a Content-Security-Policy, `X-Frame-Options: DENY`,
`Referrer-Policy`, `X-Content-Type-Options` and HSTS. The CSP currently allows
`https://*.supabase.co` for database and photo traffic. If you use a custom
Supabase storage domain, add it to the CSP in `next.config.ts`.

## Troubleshooting

- **"SESSION_SECRET must be at least 32 characters"** — generate a new secret
  with the command above and restart `npm run dev`.
- **Participants cannot register after a draw** — this is intentional. Reset the
  draw first.
- **A participant forgot their code** — open `/admin/participants`; the code is
  shown and copyable.
- **Admin login says the email is not allowed** — check `ADMIN_EMAILS` and
  restart. Multiple emails are comma separated.
- **Photos do not load** — signed URLs expire after 60 seconds by design.
  Refresh the reveal page. Check that the `participant-photos` bucket exists and
  is private.
- **Carousel is missing or static** — the app falls back to a DOM carousel when
  WebGL is unavailable or the OS asks for reduced motion. This is expected.
- **"Another next dev server is already running" / port 3000 in use** — Next 16
  allows only one `next dev` per checkout. Use the server already running at
  http://localhost:3000, or stop it first (Windows: find the PID with
  `netstat -ano | findstr :3000`, then `taskkill /PID <pid> /F`) and run
  `npm run dev` again. Delete `.next/dev/lock` only when no dev server exists.
- **"Too many incorrect codes"** — login failures are limited per IP for 10
  minutes. Wait, then try the code from the admin participants page.
- **`npm run test:db` fails** — run the migrations from the Supabase SQL editor
  first, then retry.

## Security notes

- The service role key is imported only through `server-only` modules and never
  shipped to the browser.
- RLS is enabled on every table with no anon/authenticated policies. The anon key
  can read nothing.
- Participant sessions are signed JWTs in `httpOnly`, `sameSite=lax`, `secure`
  (in production) cookies.
- Access codes are stored recoverably by design and never written to logs.
- Pairings are only loaded for the signed-in participant's row, and only after
  they reveal. The admin intentionally has full visibility.
- `/dev/*` pages and `/api/dev/*` routes return 404 in production.
- Login attempts are rate limited per IP (in memory, per server instance).

## Project documentation

Product and engineering docs live in `ai/`. Start with `ai/README.md`; progress
is tracked in `ai/PROGRESS.md`. The current visual direction is documented in
`ai/02-design-system.md`.

### Agent tooling

`.agents/` (`ui-ux-pro-max`, `unslop`) and `skills-lock.json` are committed local
agent skills used while building and polishing the UI. They are not part of the
app runtime, are not imported by app code, and ESLint ignores `.agents/**`. You
can delete them without affecting the app.
