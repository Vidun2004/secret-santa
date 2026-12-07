# Phase 2: Admin login and participant management

## Goal
The admin can sign in and manage the participant list. Participants join through a
shareable self-registration link and receive a unique 4-digit access code.

## Prerequisite (user)
1. Create the admin user in Supabase Auth (email + password) and put that email in
   `ADMIN_EMAILS`.
2. Run `supabase/migrations/0004_onboarding.sql` after the Phase 1 migrations.

## Tasks
1. `/admin/login` (shadcn form) using Supabase Auth email + password. Server-side check
   that the email is in `ADMIN_EMAILS`; otherwise sign out and show a generic error.
2. Proxy (`proxy.ts`, Next 16's replacement for `middleware.ts`) + server guard
   (`requireAdmin()`) protecting `/admin/*` and every admin server action. Logout button.
3. `/admin` dashboard: total and active participant counts, draw status, reveal progress,
   nav to Participants and Draw.
4. `/register` public self-registration page:
   - required unique name (trimmed, case-insensitive),
   - required consent checkbox with the exact wording
     **"I agree to spend up to LKR 3000 for my gift"**,
   - server stores `budget_consent`, `consent_amount_lkr = 3000` and `consented_at`,
   - on success generates a unique 4-digit code (`0000`-`9999`, leading zeros kept) and
     shows it once with a copy button,
   - registration is blocked when `draw_status = 'drawn'` (UI + server).
5. `/admin/participants`: table with photo thumbnail, name, department, registration date,
   active toggle and row actions.
6. Row actions:
   - **View code**: shows the stored 4-digit code with a copy button (admin can recover it
     at any time),
   - **Reset code**: confirmation dialog; generates a new unique code, clears failed
     attempts and any login lock, then shows the new code,
   - **Edit**: name (unique), department, replace photo (client-side type/size check plus
     server validation; private bucket, `participants/<uuid>-<timestamp>.<ext>`),
   - **Delete**: alert-dialog confirm; also removes the photo object.
7. "Copy registration link" button in the participants page header.
8. Block edit/delete/deactivate when `draw_status = 'drawn'` (UI + server).
9. Validation with zod on every action; inline alerts for success/error.

## Manual Test Script (user)
1. Run `supabase/migrations/0004_onboarding.sql` in the Supabase SQL editor.
2. Open `/admin` while logged out: redirected to `/admin/login`.
3. Log in with a wrong password: generic error. Log in with a non-admin account: rejected.
4. Log in as admin: dashboard loads. Logout works and `/admin` is blocked again.
5. Open `/register` in a private window. Register 4 people (with and without a photo
   afterwards). Each success screen shows a unique 4-digit code.
6. Try to register the same name again (also with different casing): clear error.
7. Try to register without ticking consent: browser/server refuses.
8. In `/admin/participants`: all 4 appear. Use **View code** on one: the code matches what
   that person received, and **Copy code** works.
9. Edit a name, add a photo, then replace it: changes show. Try a duplicate name: clear
   error.
10. Reset a code: new code shown, old code stops working. Delete one participant: gone, and
    the photo is gone from the bucket.
11. Try uploading a 10 MB file or a .pdf: rejected with a friendly message.
12. Open a photo's raw storage URL without signing: must NOT load (private bucket).
13. Toggle a participant inactive: they disappear from the future login list (Phase 3).
14. "Copy registration link" copies `<origin>/register`.

STOP after this phase and wait for `phase 2 confirmed`.
