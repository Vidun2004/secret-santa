# Phase 7: Christmas polish and branding

## Goal
Make it feel like a real festive product, per `ai/02-design-system.md`.

## Tasks
1. Branding: company name, logo, event title (from `app_settings`, editable in admin settings
   page `/admin/settings`: event title only; company name and logo stay env/static).
2. Snowfall layer (lightweight), garland/lights strip, twinkle; all disabled for
   `prefers-reduced-motion`.
3. Polish the login page, picker page, reveal card and admin screens: spacing, empty states,
   skeleton loaders, error states, 404 and error pages themed.
4. Page titles, favicon (festive), Open Graph tags, `viewport` / theme-color meta.
5. Accessibility pass: labels, focus order, contrast, keyboard use for the name picker and
   access code, alt text on photos.
6. Micro-interactions with framer-motion (card hover, button press, reveal).

## Manual Test Script (user)
1. Walk through the full participant journey on a phone: login -> carousel -> reveal. It looks and feels good.
2. Walk through the admin journey on desktop: all screens themed, nothing broken.
3. Company name and logo appear on every page; change the event title in admin settings and see it update.
4. Enable "Reduce motion" in your OS: snow and spin are calm or replaced, everything still works.
5. Tab through the login form with the keyboard only: usable.
6. Open a bad URL: themed 404.

STOP after this phase and wait for `phase 7 confirmed`.
