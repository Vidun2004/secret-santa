# Overview

## Goal
Internal company Secret Santa. No emails to send. Participants self-register via a
shareable link.

## Users
- **Admin**: manages participants (edit/remove/upload photo), can view/recover a
  participant's access code, can predefine/force pairings, starts the draw, and sees
  every pairing plus who has revealed. (Admin visibility of pairings is intentional
  and supersedes the earlier "admin never sees who got whom" rule.)
- **Participant**: registers with name + budget consent (gets a unique 4-digit code),
  logs in with that code only, picks (reveals) their person once, can come back later and
  see the same result again.

## Core experience
1. Participant opens the shared registration link, enters their name, and agrees to the
   LKR 3000 gift budget. They receive a unique 4-digit access code (keep it secret).
2. Participant opens the web app and enters their 4-digit code (no names are listed).
3. They see a curved 3D carousel of identical **mystery gift cards** (nobody's
   face or name is visible).
4. They drag/spin it (or press a "Pick" button). It slows down and lands on a card.
5. The card flips and reveals **name + photo** of the person they are Secret Santa for.
6. Reopening the app later shows the same result. No re-rolling.

## Stack (decided)
- Next.js (App Router, TypeScript)
- Supabase: Postgres, Storage (private bucket for photos), Auth for the admin only
- Tailwind CSS + shadcn/ui
- Three.js via @react-three/fiber for the carousel (custom build, we do NOT use
  the paid ReactFrame component; it is only visual inspiration: a draggable,
  momentum-scrolled strip of cards on a curved surface with a bounce-in drop animation)
- Optional: framer-motion for UI transitions, canvas-confetti for the reveal

## Decisions already made (do not re-ask)
- **Registration** = shareable link `/register`; participant enters a unique name and
  must consent to spend up to **LKR 3000** (consent + timestamp stored). On success
  they receive a **unique 4-digit numeric access code** (recoverable by the admin).
  Registration can also auto-close at an admin-configured deadline (`/admin/settings`).
- **Participant login** = unique 4-digit code only. The registered-names list is never
  shown, so nobody can see who has joined.
- Names are unique and can only be changed by the admin after registration.
- Registration, editing and deletion are blocked while `draw_status = 'drawn'`
  (the cycle must stay valid; a full reset is required first).
- Draw rule is simple: anyone except themselves, everyone gets exactly one
  person, everyone is picked exactly once.
- Draw is **predetermined** by the server when the admin starts it. The admin may
  force some giver→receiver pairs beforehand; everyone else is drawn randomly. The
  carousel is only the reveal animation (see architecture).
- Cards are anonymous until the reveal. Photos live in a **private** Supabase bucket.
- Christmas theme, with the company name and logo. The current look is festive
  neo-brutalist (see `ai/02-design-system.md`).

## Branding values (provided)
- `NEXT_PUBLIC_COMPANY_NAME` is set to `Sterling Steels` in `.env.local`.
  Fresh checkouts without the variable fall back to "Our Company"
  (`lib/config.ts`); `.env.example` keeps the placeholder.
- Company logo file: `public/logo.png` (real file supplied by the user).
  `components/theme/logo.tsx` falls back to a gold gift icon if it is absent.
- Event title/year: currently **"Sterling Santa"** in the live
  `app_settings.event_title`; it is editable at `/admin/settings`.
  `lib/config.ts` holds the fallback `Secret Santa 2026` for a fresh database.

See `ai/PROGRESS.md` → Current state for the live environment details.
