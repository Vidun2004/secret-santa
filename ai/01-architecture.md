# Architecture

## Security model (most important part)
- The browser never talks to the database directly for app data. All reads/writes go
  through **server actions / route handlers** that use the Supabase **service role**
  client (server-only file, e.g. `lib/supabase/admin.ts` with `import "server-only"`).
- Tables have RLS **enabled with no policies for anon/authenticated**, so the public
  API key can read nothing. (The admin panel also goes through server code.)
- Admin = a Supabase Auth user (email + password) whose email is in an allowlist
  (`ADMIN_EMAILS` env var). Check this on the server for
  every admin action and in `proxy.ts` (Next 16's middleware) for `/admin/*`.
- Participant session = signed, httpOnly, secure, sameSite=lax cookie (use `jose`)
  containing only `participantId` and expiry. Verify on every server action.
- Access codes: unique 4-digit numeric, **stored recoverable** (plain text column) so
  the admin can look a code up and hand it back. This is a deliberate tradeoff; the
  code is never sent to the browser except to the admin panel and never logged.
  Participant login is **code-only**: no participant names are listed, and an invalid
  code gets a generic error. This is an accepted tradeoff for a small office game;
  the `failed_attempts`/`locked_until` columns remain in the schema but are not used
  by the code-only login.
- Registration consent: `budget_consent`, `consent_amount_lkr` and `consented_at` are
  stored server-side at registration; the checkbox is required.
- Photos: private bucket `participant-photos`. A signed URL (60 second TTL) is generated
  on the server **only** when a participant reveals/re-views their own pick. The admin panel
  may create signed URLs for thumbnails of participants it manages.
- Pairings (`draw_assignments`) are loaded for a participant only for their own row, and
  only after they reveal. The admin intentionally sees every pairing and reveal status.

## Data model

```sql
participants (
  id uuid pk default gen_random_uuid(),
  name text not null unique,
  department text,                       -- optional, display only
  photo_path text,                       -- path inside private bucket
  access_code text not null unique       -- 4 digits, recoverable by admin
    check (access_code ~ '^[0-9]{4}$'),
  budget_consent boolean not null default false,
  consent_amount_lkr int not null default 3000,
  consented_at timestamptz,              -- set when budget_consent = true
  failed_attempts int not null default 0,
  locked_until timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
)

draw_assignments (
  giver_id uuid not null references participants(id) on delete cascade,
  receiver_id uuid not null references participants(id) on delete cascade,
  revealed_at timestamptz,               -- null until giver reveals
  created_at timestamptz not null default now(),
  primary key (giver_id),
  unique (receiver_id),
  check (giver_id <> receiver_id)
)

app_settings (                           -- single row (id = 1)
  id int primary key default 1 check (id = 1),
  event_title text not null default 'Secret Santa',
  draw_status text not null default 'open'
    check (draw_status in ('open','drawn')),
  drawn_at timestamptz,
  registration_closes_at timestamptz     -- optional; stored as UTC, shown in event timezone
)
```

Storage: private bucket `participant-photos`, max ~2 MB per file, allowed
`image/jpeg, image/png, image/webp`.

## Draw algorithm (single cycle, optional forced pairs)
Triggered by the admin ("Start draw") on the server only:
1. Load active participants. Require **at least 2** (2 is just a swap; warn for small
   groups). Refuse with fewer than 2 or when the configured forced pairs make a valid
   draw impossible.
2. Optional: the admin predefines giver→receiver pairs in the browser before starting.
   The server validates them (known active ids, no self-pairs, no duplicate giver or
   receiver) and keeps them.
3. Shuffle with Fisher-Yates using `crypto.randomInt` (not `Math.random`).
4. With no forced pairs: assign `shuffled[i] -> shuffled[(i + 1) % n]`, a single cycle,
   so nobody gets themselves and everybody is a receiver exactly once.
   With forced pairs: keep the forced edges and fill the remaining givers/receivers as a
   random derangement.
5. Insert all rows in **one transaction** (Postgres function / RPC) and set
   `draw_status = 'drawn'`. If the draw already exists, refuse unless the admin
   explicitly resets it (confirm dialog; reset deletes all assignments).
6. Adding/removing participants after the draw is **blocked** (or requires a full reset)
   so the cycle stays valid.

Unit-test steps 3 to 4: for many random sizes, assert no self-assignment, every id
appears once as giver and once as receiver, and forced edges are preserved.

## Reveal flow
- `getMyPickStatus()`: returns `{ status: 'not_drawn' | 'ready' | 'revealed' }` and, only
  when `revealed`, the pick details.
- `revealMyPick()`: server action. Idempotent. Sets `revealed_at` if null and returns
  `{ name, department, photoUrl (signed) }` for the caller's receiver only.
- The carousel animation is purely visual. It lands on a random card index chosen on the
  client; the result shown comes from the server response.

## Routes
```
/register              public self-registration (name + consent -> 4-digit code)
/                      participant login (4-digit code only, no name list)
/pick                  carousel + reveal (requires participant session)
/admin/login           admin login
/admin                 dashboard: counts, draw status, reveal progress, all pairings
/admin/participants    list, edit, delete, upload photo, view/recover code
/admin/draw            force pairs, start draw, reset draw, reveal progress
/admin/pairings        full giver → receiver table + reveal timestamps
/admin/settings        event title
/dev/carousel          (dev only, phase 5) standalone carousel test page
```

## Current structure (abridged)
```
app/
  layout.tsx, page.tsx (code-only login), error.tsx, not-found.tsx, icon.svg
  register/                    public self-registration
  pick/                        carousel + reveal (session required)
  admin/login/                 admin sign-in
  admin/(protected)/           dashboard, participants, draw, pairings, settings
  api/dev/health/              dev-only row counts (404 in production)
  dev/carousel/                dev-only carousel playground (404 in production)
components/
  admin/  auth/  carousel/  layout/  motion/  register/  reveal/  theme/  ui/
lib/
  actions/       register, participant-login, pick, admin-draw,
                 admin-participants, admin-settings
  auth/          participant token/session, admin allowlist + session
  db/            participants, registration, draw, pick, settings, admin, health
  draw/          generate.ts + generate.test.ts
  onboarding/    access-code.ts + test
  security/      in-memory login rate limiting
  storage/       participant photo upload/signed URLs
  supabase/      admin, server, browser clients
supabase/migrations/*.sql      0001–0005
scripts/                        smoke-test, db-test, seed-demo, clean-db
```
