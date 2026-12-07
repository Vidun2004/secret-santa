# Phase 3: Participant login (4-digit code)

## Goal
Participants sign in with their unique 4-digit access code and get a session.
No registered names, photos or codes are listed anywhere on the login page.

## Tasks
1. `/` page: a single 4-digit access-code input (`inputMode="numeric"`,
   `maxLength={4}`), "Enter" button. Do **not** list participant names, show
   photos, or expose any codes. Keep the `/register` entry point visible for
   people who have not joined yet.
2. Server action `loginParticipant(accessCode)`:
   - normalize input with `normalizeAccessCode` and reject anything that is not
     4 digits,
   - look up the active participant by their unique `participants.access_code`
     value,
   - return a generic error when the code does not match or the participant is
     inactive/deleted,
   - on success set the signed session cookie (`jose`, httpOnly, secure in prod,
     sameSite=lax, 7 days) and redirect to `/pick`.
3. `lib/auth/participant-session.ts`: `getParticipantSession()`, `requireParticipant()`,
   `logoutParticipant()`.
4. `/pick` (placeholder for now): shows "Hello {name}" and a logout button. Redirects to `/`
   when there is no session. `/` redirects to `/pick` when already logged in.
5. Unit test for session sign/verify (tampered cookie rejected).

**Note:** code-only login is an intentional tradeoff for this small office game.
A wrong code does not map to a participant, so the old
`failed_attempts`/`locked_until` columns are not used by this login.

## Manual Test Script (user)
1. Open `/pick` logged out: redirected to `/`.
2. On `/`, confirm **no registered names are shown** anywhere. Only the 4-digit
   code field, the register link and the admin link should be visible.
3. Enter a wrong 4-digit code: generic error, no hint about which code exists.
4. Enter the correct 4-digit code: you reach `/pick` and see your name.
   Leading zeros work.
5. Refresh `/pick`: still logged in. Click logout: back at `/`.
6. In DevTools -> Application -> Cookies: the session cookie is `HttpOnly`.
7. Edit the cookie value by hand and refresh: you are logged out and the bad
   cookie is cleared.
8. Inactive/deleted participants: their code no longer logs in, and no name is
   shown on the login page.
9. `/register` is still reachable from `/` for new people.

STOP after this phase and wait for `phase 3 confirmed`.
