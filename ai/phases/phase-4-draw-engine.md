# Phase 4: Draw engine

## Goal
The admin can start the draw (single-cycle assignment) and reset it. No participant UI yet.

## Tasks
1. `lib/draw/generate.ts`: pure function `generateCycle(ids: string[]): {giver, receiver}[]`
   using Fisher-Yates with `crypto.randomInt`, then `shuffled[i] -> shuffled[(i+1) % n]`.
2. `lib/draw/generate.test.ts` (vitest): for n = 2..50 and many runs assert no self-assignment,
   every id is giver once and receiver once, and the result is one single cycle.
3. `/admin/draw` page: shows participant count, current status, and:
   - "Start draw" (disabled with < 2 active participants; warn if exactly 2),
     confirm dialog, calls the server action which generates pairs and calls the `start_draw` RPC.
   - After the draw: a **reveal progress** table showing each participant name and
     `Revealed / Not yet` ONLY. Never show who got whom.
   - "Reset draw" in a danger zone: alert-dialog that requires typing `RESET`, calls `reset_draw()`.
4. Every action guarded by `requireAdmin()`.
5. Double-click / concurrent protection: second start attempt fails cleanly.

## Manual Test Script (user)
1. Run `npm test`: draw tests pass.
2. With 4+ participants, open `/admin/draw`: shows the correct count and status "open".
3. Click Start draw and confirm: status becomes "drawn"; the table lists everyone as "Not yet".
4. In the Supabase dashboard (`draw_assignments`): rows = participant count, nobody has giver = receiver,
   and every receiver appears once. (Admin-only check, do not share the data.)
5. Click Start draw again: refused with a clear message.
6. Participants page: add/delete is blocked while drawn.
7. Reset draw (type RESET): assignments are gone, status "open", add/delete works again.
8. Start the draw again and leave it in the drawn state for later phases.

STOP after this phase and wait for `phase 4 confirmed`.
