# Phase 5: Curved mystery carousel component

## Goal
A standalone, polished, reusable carousel as described in `ai/03-carousel-spec.md`,
tested on a dev page with fake data. It is not wired to the draw yet.

## Tasks
1. Install `three`, `@react-three/fiber` (and `@react-three/drei` only if needed). Check
   compatibility with the installed React/Next versions before choosing versions.
2. Build `components/carousel/MysteryCarousel.tsx` (client, loaded with `next/dynamic`,
   `ssr: false`) with the props and handle API from the spec.
3. Mystery card artwork (canvas-generated texture or `public/` PNG): gift-wrap look,
   gold ribbon, "?" mark, company logo in the corner. Slight colour variants.
4. Curved layout (bend 0/3/6/9), endless loop, drag with momentum, optional wheel,
   bounce-in drop animation, `itemsPerScreen` (<= 1.8 on narrow screens).
5. `spinAndLand(targetIndex?)`: accelerates, then eases out to the target card centered,
   resolves a promise and calls `onLanded`.
6. `disabled` prop locks drag/wheel while a reveal is running.
7. Performance: DPR cap, pause when offscreen or tab hidden, dispose geometries/textures on unmount.
8. Fallback component for `prefers-reduced-motion` / no WebGL (DOM cards) with the same contract.
9. Dev page `/dev/carousel` (only when `NODE_ENV !== 'production'`) with controls: bend, items per
   screen, "Spin and land random", "Land on card 3", `disabled` toggle, reduced-motion toggle,
   and a text readout of the last landed index.

## Manual Test Script (user)
1. Open `/dev/carousel` on desktop: cards drop in with a bounce, strip is curved.
2. Drag with the mouse: momentum glide, endless loop in both directions.
3. Change bend 0/3/6/9 and items per screen: visual updates correctly.
4. Click "Land on card 3": it spins and stops centered on card 3; the readout says 3.
5. Click "Spin and land random" 10 times: always stops centered, never between cards.
6. Toggle `disabled`: dragging is locked. Toggle off: dragging works again.
7. Open on your phone (same network): touch drag works, framerate smooth, no page scroll fighting
   the drag.
8. Turn on the reduced-motion/fallback mode: DOM cards appear and `onLanded` still fires.
9. Navigate away and back several times: no console errors or memory growth warnings.

STOP after this phase and wait for `phase 5 confirmed`.
