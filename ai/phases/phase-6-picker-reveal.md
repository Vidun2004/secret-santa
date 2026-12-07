# Phase 6: Picker page and reveal flow

## Goal
Complete participant experience: log in, spin, reveal name + photo, see it again later.

## Tasks
1. Server actions in `lib/actions/pick.ts` (all call `requireParticipant()`):
   - `getMyPickStatus()` -> `not_drawn | ready | revealed` (+ pick details only if revealed).
   - `revealMyPick()` -> idempotent; sets `revealed_at` if null; returns `{ name, department,
     photoUrl }` with a 60 s signed URL, for the caller's receiver only.
2. `/pick` page states:
   - **not_drawn**: friendly "The draw has not started yet. Come back soon" (no carousel).
   - **ready**: show the carousel, intro text, big "Pick my Secret Santa" button. Dragging or
     the button calls `revealMyPick()` and `spinAndLand()` together; the animation must not
     finish before the server response arrives (show a subtle wait state on slow networks).
     On landing, flip/zoom the card and show the reveal card in DOM: photo, name, department,
     "Shh... keep it secret", confetti.
   - **revealed** (returning visitor): skip the spin, show the result card directly with a
     "Show again" replay option.
3. Disable interaction after the first reveal in the same session so there is no double call.
   Network error: toast + allow retry (idempotent server side).
4. Make sure nothing about the pick (name, photo path, receiver id) is present in the HTML/JS/
   network responses before the reveal action. Check with DevTools.
5. Handle the photo-missing case with a Christmas-style placeholder avatar.

## Manual Test Script (user)
1. Draw NOT started: log in -> see the "not started yet" message, no carousel.
2. Start the draw as admin. Log in as participant A: carousel + Pick button.
3. Open DevTools -> Network and Sources: before picking, search for any other participant's
   name or photo URL. Expect none.
4. Press Pick: carousel spins, lands, card flips, you see a person's name and photo. It is **not** you.
5. Refresh, then log out and in again: the same person shows with no spin.
6. Check admin `/admin/draw`: participant A is now "Revealed".
7. Repeat for all participants (use 3 to 4 browsers/incognito windows). Everyone gets a
   different person and everyone is picked once (cross-check privately).
8. Try opening a photo signed URL after 2+ minutes: expired.
9. Try calling the reveal action while logged out: rejected.
10. Slow network (DevTools throttling): animation waits for the server, no wrong flash.

STOP after this phase and wait for `phase 6 confirmed`.
