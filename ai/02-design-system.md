# Design System: Christmas vibes

## Mood
Warm, festive and playful, but not childish. The current implementation is a
**festive neo-brutalist** treatment: cream cards on a deep pine background,
thick ink outlines, hard offset shadows and bold display type, with small
Christmas decorations around the edges.

## Palette (CSS variables in `app/globals.css`; dark theme by default)
- Background: pine `#0f3a2d` -> pine-deep `#0a2a21`; the body uses a
  `#114235 -> #0a2a21` gradient with a faint gold/snow dot pattern.
- Primary: Christmas red `#d83a3a`
- Accent: gold `#f2c14e` (also the focus-ring colour)
- Surface/cards: warm cream `#fff7e6` (text on cream: ink `#10261f`)
- Ink/outline: `#10261f` — used for the heavy borders and offset shadows
- Snow white: `#ffffff`
- Error/success: destructive is tinted to `#d83a3a`; success uses pine/green tones
- Viewport `themeColor` is `#0a2a21`, matching pine-deep.

Hard shadows are exposed as `--shadow-neo` (4px), `--shadow-neo-lg` (6px) and
`--shadow-neo-sm` (2px), all in ink `#10261f`.

## Typography
- Headings and display copy: **Bricolage Grotesque** via `next/font`
  (`--font-heading-font`, exposed as `--font-heading`).
- Body/UI: **DM Sans** via `next/font` (`--font-body`, exposed as `--font-sans`).
- Small labels use uppercase, heavy weight and wide tracking; body copy stays
  compact and readable.

## Neo-brutalist details
- Cards and dialogs: cream/white surfaces, 2px ink border, 4–6px hard shadow,
  slightly rounded corners.
- Buttons: red primary, white/gold secondary, visible ink border and offset
  shadow; they shift on hover/press.
- Pills and tags: gold or cream with ink border, used for the event title and
  status badges.
- Registration deadline callout: full-width gold banner on the home and
  register cards with a thick ink border, hard shadow and a "x days left"
  chip. The closing date is the largest text in the banner so it reads before
  the form. The date is formatted in the event timezone
  (`NEXT_PUBLIC_EVENT_TIME_ZONE`, default `Asia/Colombo`), not the server or
  viewer timezone.
- The reveal card has a red/cream candy-stripe strip across the top, a large
  circular photo or initials avatar, and a playful spring entrance.
- Admin screens reuse the same primitives but keep tables and dense controls
  quieter. Table row actions are outline buttons with gold, white or red fills
  and ink borders, so they stay visible against the cream table instead of
  blending in.
- `/admin/participants` can export the full participant list as a PDF (name,
  department, registration date and active status; no access codes) via
  `jspdf` + `jspdf-autotable`, imported only when the button is used.

## Branding
- Company name from `NEXT_PUBLIC_COMPANY_NAME` (currently "Sterling Steels"),
  logo from `public/logo.png` (real file now present).
- Header on every page: logo + "{Company} Secret Santa". The header is compact
  (not full-height) and sticky; the event title is no longer repeated in the
  header.
- Footer: "Made with ❤️ by Vidun Hettiarachchi" on the left and the event title
  in gold on the right.
- The inline logos were removed from the home, admin login and open
  registration cards; those cards lead with headings. The home and register
  cards also dropped the event-title pill — the title appears in the footer.
- Event title is stored in `app_settings.event_title` and editable at
  `/admin/settings`.

## Decorations (keep light, respect performance)
- Fixed `FestiveBackground` layer with low-opacity SVG trees, gifts, stars,
  candy canes and sparkles around the viewport margins; hidden on small screens.
  Each icon has a soft colored glow and a staggered float/sway/twinkle
  animation; the large background shapes drift slowly. All of it is CSS
  transforms and disabled under `prefers-reduced-motion`.
- Gentle CSS snowfall (42 deterministic flakes), disabled when
  `prefers-reduced-motion` is set.
- Animated garland lights strip under the sticky header.
- Reveal sequence (`RevealCard` + `RevealCelebration`): full-screen gold flash
  and confetti burst, card springs in, the mystery "?" medallion flips 3D to
  the photo, gold stars pop and twinkle around it, then name/department/chip
  stagger in. **Show again** replays the sequence; reduced motion gets a plain
  fade. The celebration only plays on a fresh reveal, not on page load for
  someone who already revealed.
- Login code entry uses four OTP-style digit boxes with auto-advance,
  paste-to-fill, arrow/backspace navigation and auto-submit at the fourth
  digit.
- Mystery card design: red gift-wrap look with gold ribbon + a "?" or snowflake.
  The current texture prints a small "SECRET SANTA" wordmark instead of the
  company logo — a known deviation from `ai/03-carousel-spec.md`.

## UX rules
- Mobile first (most people will open this on their phone).
- Big tap targets, clear primary button ("Pick my Secret Santa").
- Friendly microcopy: "Keep it a surprise." / "Find your Secret Santa".
- Accessible: sufficient contrast, focus rings, reduced-motion fallback
  (a simple fade-flip instead of 3D/spin; the pick still works).
