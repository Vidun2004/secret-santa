# Secret Santa

Internal company Secret Santa web app. An admin adds participants; each
participant logs in with their name + PIN and spins a Christmas themed 3D
carousel of mystery gift cards to reveal who they are Secret Santa for.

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

Supabase setup instructions will be added in Phase 1.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm test` | Vitest (unit tests) |

## Project documentation

Product and engineering docs live in `ai/`. Start with `ai/README.md`;
progress is tracked in `ai/PROGRESS.md`.
