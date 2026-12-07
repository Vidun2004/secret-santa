# Design System: Christmas vibes

## Mood
Warm, festive, cozy, not childish. Premium feel: deep backgrounds, soft glows, gold accents.

## Palette (CSS variables in `app/globals.css`; dark theme by default)
- Background: deep pine `#0f3a2d` -> pine-deep `#0a2a21` gradient
- Primary: Christmas red `#d83a3a`
- Accent: gold `#f2c14e` (also the focus-ring colour)
- Surface/cards: warm cream `#fff7e6` (text on cream: ink `#10261f`)
- Ink/outline: `#10261f` — used for the heavy borders and offset shadows
- Snow white: `#ffffff`
- Error/success: destructive is tinted to `#d83a3a`; success uses pine/green tones
- `app/layout.tsx` still declares viewport `themeColor: #06160f` from the
  original palette; update it if you want the browser chrome to match exactly.

The current look is a **festive neo-brutalist** treatment introduced in the UI
polish pass: 2px ink borders, hard 3–8px offset shadows, bold display type,
small tag/badge pills and a striped candy-cane header on the reveal card.
Buttons, cards, inputs and dialogs are restyled shadcn primitives.

## Typography
- Headings: a festive but readable serif or display font via `next/font`
  (e.g. "Playfair Display" or "Mountains of Christmas" for the main title only).
- Body/UI: a clean sans (Inter or Geist).

## Branding
- Company name from `NEXT_PUBLIC_COMPANY_NAME` (currently "Sterling Steels"),
  logo from `public/logo.png` (real file now present).
- Header on every page: logo + "{Company} Secret Santa" (+ event title from settings).
  The inline logos were removed from the home, admin login and open
  registration cards; those cards lead with headings. The header logo remains.
- Footer: small "Made with love by {Company}".

## Decorations (keep light, respect performance)
- Gentle falling snow (canvas or CSS), disabled when `prefers-reduced-motion`.
- Optional garland/lights strip at the top, subtle twinkle.
- Mystery card design: red gift-wrap look with gold ribbon + a "?" or snowflake,
  company logo small at the corner.
- Confetti burst on reveal.

## UX rules
- Mobile first (most people will open this on their phone).
- Big tap targets, clear primary button ("Pick my Secret Santa").
- Friendly microcopy: "Shh... keep it secret".
- Accessible: sufficient contrast, focus rings, reduced-motion fallback
  (a simple fade-flip instead of 3D/spin; the pick still works).
