# Phase 3: Participant login (name + PIN)

## Goal
Participants authenticate with name + 6-digit PIN and get a secure session.

## Tasks
1. `/` page: searchable name picker (only active participants; names only, no photos),
   6-digit PIN input (numeric keypad on mobile, `inputMode="numeric"`), "Enter" button.
   Expose participants' names to the page via a server component query. No PINs or
   other fields.
2. Server action `loginParticipant(participantId, pin)`:
   - reject if locked (`locked_until > now()`), bcrypt compare,
   - on failure increment `failed_attempts`; at 5 failures set `locked_until = now()+15min`,
   - on success reset counters and set the signed session cookie (`jose`, httpOnly,
     secure in prod, sameSite=lax, 7 days),
   - generic error text ("Name or PIN is incorrect"); a clear message when locked.
3. `lib/auth/participant-session.ts`: `getParticipantSession()`, `requireParticipant()`,
   `logoutParticipant()`.
4. `/pick` (placeholder for now): shows "Hello {name}" and a logout button. Redirects to `/`
   when there is no session. `/` redirects to `/pick` when already logged in.
5. Unit test for session sign/verify (tampered cookie rejected).

## Manual Test Script (user)
1. Open `/pick` logged out: redirected to `/`.
2. Pick your name and enter the correct PIN: you reach `/pick` and see your name.
3. Wrong PIN once: generic error. Wrong PIN 5 times: locked message; correct PIN is also refused during the lock.
4. (Optional) In Supabase set `locked_until` to the past: login works again.
5. Refresh `/pick`: still logged in. Click logout: back at `/`.
6. In DevTools -> Application -> Cookies: the session cookie is `HttpOnly`.
7. Edit the cookie value by hand and refresh: you are logged out.
8. Inactive/deleted participants do not appear in the name list.

STOP after this phase and wait for `phase 3 confirmed`.
