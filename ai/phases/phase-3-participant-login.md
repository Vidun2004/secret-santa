# Phase 3: Participant login (name + access code)

## Goal
Participants authenticate with name + 4-digit access code and get a secure session.

## Tasks
1. `/` page: searchable name picker (only active participants; names only, no photos),
   4-digit access-code input (numeric keypad on mobile, `inputMode="numeric"`,
   `maxLength={4}`), "Enter" button. Expose participants' names to the page via a server
   component query. No codes or other fields.
   - Keep the `/register` entry point visible for people who have not joined yet.
2. Server action `loginParticipant(participantId, accessCode)`:
   - normalize input with `normalizeAccessCode` and reject anything that is not 4 digits,
   - reject if locked (`locked_until > now()`),
   - compare against the recoverable `participants.access_code` value in constant time
     (`crypto.timingSafeEqual` on equal-length buffers); never log codes,
   - on failure increment `failed_attempts`; at 5 failures set `locked_until = now()+15min`,
   - on success reset counters and set the signed session cookie (`jose`, httpOnly,
     secure in prod, sameSite=lax, 7 days),
   - generic error text ("Name or code is incorrect"); a clear message when locked.
3. `lib/auth/participant-session.ts`: `getParticipantSession()`, `requireParticipant()`,
   `logoutParticipant()`.
4. `/pick` (placeholder for now): shows "Hello {name}" and a logout button. Redirects to `/`
   when there is no session. `/` redirects to `/pick` when already logged in.
5. Unit test for session sign/verify (tampered cookie rejected).

## Manual Test Script (user)
1. Open `/pick` logged out: redirected to `/`.
2. Pick your name and enter the correct 4-digit code: you reach `/pick` and see your name.
   Leading zeros work.
3. Wrong code once: generic error. Wrong code 5 times: locked message; the correct code is
   also refused during the lock.
4. (Optional) In Supabase set `locked_until` to the past: login works again.
5. Refresh `/pick`: still logged in. Click logout: back at `/`.
6. In DevTools -> Application -> Cookies: the session cookie is `HttpOnly`.
7. Edit the cookie value by hand and refresh: you are logged out.
8. Inactive/deleted participants do not appear in the name list.
9. `/register` is still reachable from `/` for new people.

STOP after this phase and wait for `phase 3 confirmed`.
