# Phase 2: Admin login and participant management

## Goal
The admin can sign in and fully manage participants, including photos and PINs.

## Prerequisite (user)
Create the admin user in Supabase Auth (email + password) and put that email in `ADMIN_EMAILS`.

## Tasks
1. `/admin/login` (shadcn form) using Supabase Auth email + password. Server-side check
   that the email is in `ADMIN_EMAILS`; otherwise sign out and show a generic error.
2. Middleware + server guard (`requireAdmin()`) protecting `/admin/*` and every admin
   server action. Logout button.
3. `/admin` dashboard: totals (participants, drawn status). Nav to Participants and Draw.
4. `/admin/participants`: table with thumbnail, name, department, active toggle, actions.
5. Add participant dialog: name (unique, trimmed), optional department, photo upload
   (client-side validate type/size, upload via server action to the private bucket under
   `participants/<uuid>.<ext>`), PIN auto-generated (6 digits, `crypto.randomInt`), hashed
   with bcrypt. Show the plain PIN **once** in a dialog with a copy button.
6. Edit participant (name, department, replace photo), delete (alert-dialog confirm; also
   remove the photo object), "Reset PIN" (new PIN shown once, clears lock counters).
7. "Export PINs" button: downloads a CSV/printable list (name, PIN) generated at creation
   time only. Store nothing in plain text; the sheet is only built from the PINs shown in
   the current admin session. Say this clearly in the UI.
8. Block add/delete/deactivate when `draw_status = 'drawn'` (UI + server).
9. Validation with zod on every action; helpful toasts for success/error.

## Manual Test Script (user)
1. Open `/admin` while logged out: redirected to `/admin/login`.
2. Log in with a wrong password: generic error. Log in with a non-admin account: rejected.
3. Log in as admin: dashboard loads. Logout works and `/admin` is blocked again.
4. Add 4 participants with photos: each shows a PIN once; thumbnails render.
5. Try adding a duplicate name: clear error.
6. Edit a name, replace a photo: changes show.
7. Reset a PIN: new PIN shown once. Delete one participant: gone, and the photo is gone from the bucket.
8. Try uploading a 10 MB file or a .pdf: rejected with a friendly message.
9. Open a photo's raw storage URL without signing: must NOT load (private bucket).

STOP after this phase and wait for `phase 2 confirmed`.
