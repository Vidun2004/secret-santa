# Carousel Spec (custom, free)

Inspired by ReactFrame's "Curved Image Carousel" (visual reference only, do not copy
its code, it is a paid component): an endless, draggable, momentum-scrolled strip that
bends away at the edges like a panoramic screen, with bounce-in drop animation on load.

## Differences from the reference (our needs)
- Cards are **anonymous mystery cards**, identical artwork (one shared texture), maybe
  slight colour variation (red/green/gold wraps) so it looks lively. No participant data.
- Number of visible cards: at least 12 (repeat the set to loop seamlessly); it does NOT
  need to equal the participant count.
- Must support **programmatic landing**: `landOn(cardIndex)` spins and eases to a stop with
  the chosen card centered.
- Must fire `onLanded(cardIndex)` when the motion stops.
- Must support a **flip/zoom-in** of the landed card, then hand over to the DOM reveal UI
  (name + photo are rendered in normal HTML/shadcn on top, NOT inside WebGL).
- Works with touch and mouse (drag), wheel optional. A big "Pick" button also triggers an
  automatic spin so users who do not want to drag are covered.

## Tech
- `three` + `@react-three/fiber` (+ `@react-three/drei` only if really useful).
- Client component, dynamically imported with `ssr: false`.
- Card = plane geometry with enough segments, bent in the vertex shader or by
  positioning cards on a cylinder arc. `bend` prop: 0 (flat), 3, 6, 9 like the reference.
- Texture generated once (canvas 2D) or a static PNG in `public/`.
- Pause rendering when offscreen / tab hidden (`frameloop="demand"` or IntersectionObserver).
- Cap devicePixelRatio (<= 2). Test on a mid-range phone.

## Props (target API)
```ts
type MysteryCarouselProps = {
  cardCount?: number;          // default 14
  bend?: 0 | 3 | 6 | 9;        // default 3
  itemsPerScreen?: number;     // default 3.5 (max 1.8 on narrow screens)
  scrollSpeed?: number;
  scrollEase?: number;
  enableDropAnimation?: boolean;
  disabled?: boolean;          // locks interaction (e.g. while revealing)
  onLanded?: (index: number) => void;
};
type MysteryCarouselHandle = {
  spinAndLand: (targetIndex?: number) => Promise<number>; // random if omitted
};
```
Expose via `forwardRef` / `useImperativeHandle`.

## Reduced motion / no WebGL fallback
If `prefers-reduced-motion` or WebGL is unavailable: render a simple row of DOM gift
cards, user clicks one (or the Pick button), cross-fade to the reveal. Same
`onLanded` contract so the page logic does not change.
