# AI Instructions: Secret Santa

> **Status:** the project is feature-complete and deployed as of 2026-12-09.
> Code for all phases is done; phase 8 is waiting only on the user's final
> confirmation. See `ai/PROGRESS.md` for the current state.

You are building **Secret Santa**, a small web app for a company. Participants
join through a shareable `/register` link (name + LKR 3000 budget consent) and
receive a unique 4-digit access code. Each participant logs in with that code
only. They spin a Christmas themed 3D carousel of mystery gift cards, and it
reveals who they are the Secret Santa for.

## Read these first (in order)
1. `ai/00-overview.md`: what we are building, stack, decisions already made
2. `ai/01-architecture.md`: data model, security rules, draw algorithm, routes
3. `ai/02-design-system.md`: Christmas look and feel, branding
4. `ai/03-carousel-spec.md`: the custom curved carousel component
5. `ai/PROGRESS.md`: where we are right now

## How to work (strict rules)

### Phases
- Work is split into phases in `ai/phases/phase-0-*.md` ... `phase-8-*.md`.
- Do **only the current phase**. The current phase is the first one in
  `ai/PROGRESS.md` that is not marked `CONFIRMED`.
- Never start work from a later phase, even "small" bits. Never refactor
  earlier phases unless the user asks or a bug requires it.

### End of every phase (the gate)
When all tasks in a phase are done:
1. Run `npm run lint`, `npm run build` and `npm test` (if tests exist). Fix failures.
2. Update `ai/PROGRESS.md`: set the phase status to `READY FOR USER TEST`
   and list what changed (files, migrations, env vars added).
3. Print the phase's **Manual Test Script** to the user as a numbered
   checklist with exact URLs, what to click, and the expected result.
4. **STOP.** Say: "Phase N is ready. Please run the manual tests and reply
   `phase N confirmed`, or tell me what failed."
5. If the user reports a failure, fix only that, re-run step 1 to 4.
6. Only when the user writes `phase N confirmed`: mark it `CONFIRMED` in
   `ai/PROGRESS.md` and move to the next phase.

### Engineering rules
- Next.js (App Router) + TypeScript (strict). Tailwind + shadcn/ui. Supabase.
- Before using any library API, check its current docs/version. Do not guess
  APIs from memory (Next.js, React Three Fiber, Supabase and shadcn change often).
- Install shadcn components with the shadcn CLI, not by hand-copying.
- All secrets in `.env.local` (never committed). Keep `.env.example` updated.
- The Supabase **service role key is server-only**. It must never be imported
  in a client component or exposed via `NEXT_PUBLIC_*`.
- Small commits per task if git is available, with clear messages.
- Keep it simple. No extra features beyond the phase files. Ask the user
  when something is ambiguous instead of inventing requirements.
- Write small automated tests only where they are cheap and valuable
  (e.g. the draw algorithm). They do NOT replace the manual confirmation.

### Never do
- Never expose who drew whom to the browser before that user reveals.
- Never return photo URLs for anyone except the user's own revealed pick.
- Access codes are deliberately stored recoverably (4 digits) so the admin can
  look them up; never log them, never send them to anyone but the admin or the
  participant who just registered.
- Never skip the STOP at the end of a phase.
