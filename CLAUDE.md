# CLAUDE.md — Cognii

Cognii is a memory-care app, closest to BeReal: family captures a moment live, the parent reacts on camera, the family sees the reaction. Hackathon build, 4 hours, must work on two real phones.

## Read before changing anything
1. `MASTER_PROMPT.md`: full brief, plan, acceptance tests, demo script.
2. `PRODUCT_SPEC_cognii.md`: rules and the written design overrides (1–6 for the parent's screen, 7 Duolingo onboarding, 8 Apple motion).
3. Edward's `DESIGN_SYSTEM.md` (Design References folder). Run its §13 audit on every changed screen, light and dark, at 390px.

## Code map
- `server.js`: Express. Local: state in `data/db.json`, media in `data/media/`, Socket.IO events `family` and `event`. Cloud (Vercel, `COGNII_STORE_URL` set): state and media in Supabase through the edge function in `supabase/functions/cognii-web/`, live updates by a 1 s poll. Every route goes through `change()` so both modes share the logic.
- `api/index.js` + `vercel.json`: the Vercel entry. Live at https://cognii-alpha.vercel.app (`vercel deploy --prod`).
- `public/app.js`: router (`#start`, `#join/CODE`, `#setup/CODE`, `#family`, `#parent`), onboarding engine (`FLOWS`), family app, camera, parent screen.
- `public/app.css`: tokens first (identity v0.2, light only), then components. `--spring` is the Apple-style easing.

## Run
`npm install && npm start`, then `npm run share` for an https link the phones can use.
Tests: `npm test` (acceptance, MASTER_PROMPT §12) and `node tests/screens.js` (audit screenshots). Run both after every change. After a deploy, run the same tests against the live site: `npx playwright test -c playwright.cloud.config.js`.

## Rules
- Extend v1. Don't rewrite it.
- The parent's screen: one sentence, one 96px button, no menus, no numbers except the date and the recording clock, no confetti. The avatar appears only on the quiet home (nothing new, no photo yet), never over a photo.
- Identity v0.2 (`BRAND_cognii.md` §02): ivory, charcoal, brick. Brick only on the one key per screen, the logo's dot, and the border around the parent screen setup steps (spec 1.7). Atkinson Hyperlegible; Nunito for the wordmark only. Light only, no dark mode. Buttons are keys with a solid base, never blur shadows.
- The parent's screen: three colours only, 28px text minimum, the `--sn-*` tokens, no blue, glow, shadow, pulsing or looping motion (one exception, spec 1.6: the avatar's slow breathing on the quiet home, off under reduced motion).
- Recording is never secret: the camera runs only while a memory plays, and "Camera and sound on" is always on screen, with the person's own live picture and a clock (spec 1.8). When it is off the screen says "Camera off".
- Status = pill with icon + word, five locked colours. One primary action per screen.
- No new colours, fonts or one-off styles without adding a token.
- When a decision is made, update `PRODUCT_SPEC_cognii.md` and bump its version.
