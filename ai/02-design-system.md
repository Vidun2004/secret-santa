# Design System: Christmas vibes

## Mood
Warm, festive, cozy, not childish. Premium feel: deep backgrounds, soft glows, gold accents.

## Palette (define as CSS variables / Tailwind theme tokens, light + dark friendly)
- Background: deep pine / midnight green `#0b2a22` -> `#06160f` gradient
- Primary: Christmas red `#c62828`
- Accent: gold `#f2c14e`
- Surface/cards: warm cream `#fff6e5` (text on cream: dark green `#12352b`)
- Snow white: `#ffffff`
- Error/success: use standard shadcn destructive/success but tinted to the palette

## Typography
- Headings: a festive but readable serif or display font via `next/font`
  (e.g. "Playfair Display" or "Mountains of Christmas" for the main title only).
- Body/UI: a clean sans (Inter or Geist).

## Branding
- Company name from `NEXT_PUBLIC_COMPANY_NAME`, logo from `public/logo.png`.
- Header on every page: logo + "{Company} Secret Santa" (+ event title from settings).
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
