# CLAUDE.md — Cognii

Cognii is a memory-care app, closest to BeReal: family captures a moment live, the parent reacts on camera, the family sees the reaction. Hackathon build, 4 hours, must work on two real phones.

## Read before changing anything
1. `MASTER_PROMPT.md`: full brief, plan, acceptance tests, demo script.
2. `PRODUCT_SPEC_cognii.md`: rules and the written design overrides (1–6 for the parent's screen, 7 Duolingo onboarding, 8 Apple motion).
3. Edward's `DESIGN_SYSTEM.md` (Design References folder). Run its §13 audit on every changed screen, light and dark, at 390px.

## Code map
- `server.js`: Express + Socket.IO. State in `data/db.json`, media in `data/media/`. Events: `family`, `event`.
- `public/app.js`: router (`#start`, `#join/CODE`, `#setup/CODE`, `#family`, `#parent`), onboarding engine (`FLOWS`), family app, camera, parent screen.
- `public/app.css`: tokens first (CSS variables, light + dark), then components. `--spring` is the Apple-style easing.

## Run
`npm install && npm start`, then `npm run share` for an https link the phones can use.
Tests: `npm test` (acceptance, MASTER_PROMPT §12) and `node tests/screens.js` (audit screenshots). Run both after every change.

## Rules
- Extend v1. Don't rewrite it.
- The parent's screen: one sentence, one 96px button, no menus, no numbers except the date, no mascot or confetti.
- The parent's screen uses only the `--sn-*` tokens (spec override 9, ICP colour study): always light, text ≥10:1, brick red only on the big button, no blue, glow, shadow or looping motion.
- Recording is never secret: the camera runs only while a memory plays, and "Recording" is always on screen.
- Status = pill with icon + word, five locked colours. One primary action per screen.
- No new colours, fonts or one-off styles without adding a token.
- When a decision is made, update `PRODUCT_SPEC_cognii.md` and bump its version.
