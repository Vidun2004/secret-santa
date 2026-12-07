# Secret Santa

Internal company Secret Santa web app. Participants join through a shareable
registration link, receive a unique 4-digit access code, and log in with their
name + code. They then spin a Christmas themed 3D carousel of mystery gift cards
to reveal who they are Secret Santa for. The admin manages the list and can
recover any access code.

## Stack

- Next.js 16 (App Router, TypeScript, strict)
- Tailwind CSS 4 + shadcn/ui
- Supabase (Postgres, private Storage bucket, Auth for the admin)
- Three.js via `@react-three/fiber` for the carousel

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

Open http://localhost:3000.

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

   If you use the Supabase CLI instead, the same files work as regular
   migrations (`supabase db push`).

4. Verify:
   - Table editor shows `participants`, `draw_assignments`, `app_settings`
     with RLS enabled on each.
   - `app_settings` contains exactly one row with `draw_status = open`.
   - Storage contains the **private** bucket `participant-photos`.
   - `http://localhost:3000/api/dev/health` returns row counts (dev only; the
     route is a 404 in production).

The admin Auth user is created in Phase 2 (see `ai/phases/phase-2-admin.md`).

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm test` | Vitest (unit tests) |
| `npm run test:smoke` | Route smoke test (needs `npm run dev` running) |
| `npm run test:db` | Migration + constraint check (writes and removes one temp row) |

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
```

For a deployed preview, point the smoke test at it:

```bash
BASE_URL=https://your-preview.vercel.app npm run test:smoke
```

`/api/dev/health` is expected to be 404 in production; the smoke test treats
that as a warning, not a failure.

## Project documentation

Product and engineering docs live in `ai/`. Start with `ai/README.md`;
progress is tracked in `ai/PROGRESS.md`.
