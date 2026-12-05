# Cognii

**Share a moment. See how they felt.** Like BeReal, but the second camera is your dad's face reacting to what you sent.

A family member takes a photo or video live in the app and sends it. The parent's phone or tablet lights up straight away; one tap plays it and records their face and voice; the reaction comes back to the family in seconds.

## Run it (10 minutes)
1. Install Node 18 or newer (nodejs.org).
2. In this folder:
   ```
   npm install
   npm start
   ```
   Open http://localhost:3000 on the laptop to check it.
3. Phones need an https link for the camera. In a **second terminal**:
   ```
   npm run share
   ```
   Copy the `https://….trycloudflare.com` link it prints and open it on both phones. (The first run downloads Cloudflare's free tunnel; no account needed. The link changes each time you restart it.)

## Hosted copy (no laptop needed)
The app is also live at **https://cognii-alpha.vercel.app** (Vercel Hobby + Supabase Free, both free). Open it on both phones. It is a little slower than the laptop version: a photo takes about 3 seconds to reach the parent's screen. To publish a new version: `vercel deploy --prod` from this folder (needs access to the Vercel project). How it works: `PRODUCT_SPEC_cognii.md`, Decisions in 1.7.

## Demo flow
1. **Family phone:** Get started, then answer Kin's questions and take a selfie. You get a family code and a QR code.
2. **Parent's phone or tablet:** scan the QR (or open the link, tap "Set up Mom or Dad's screen" and type the code). Allow the camera once, then tap Start (one tap: it turns on sound and keeps the screen awake).
3. **Family phone:** tap the round camera button. Tap for a photo or hold for a video, then tap **Send to Dad**.
4. **Parent:** the orb shows your face and the screen says "Your son … sent you a photo". Tap the key (**Tap to see**). Their reaction records while it plays. No camera in the app? Use **Phone camera** or **Library** beside the shutter.
5. **Family phone:** "Dad is watching now", then confetti: "Dad reacted". Tap **Watch**.

More family members join with **I have a family code** or the invite QR in the Family tab.

## Before the demo
- **Family tab → Reset demo** wipes every memory and clip for your family (files too), so you start clean. Members stay.
- Turn the parent's phone volume up and plug it in. If it reloads, tap Start once more (browsers need one tap to allow sound).
- Run the photo and video round trip iPhone ↔ Android a few times on the tunnel link. Things only real phones can show:
  - the video plays **with sound** on the parent's phone while it records (iPhone can lower the volume while the mic is on)
  - an Android video plays on an iPhone (the app records mp4 where the phone supports it)
  - the screen stays awake (wake lock) and reconnects after Wi-Fi drops

## Tests
```
npm test                 # §12 acceptance tests: family + parent + second member, fake camera, ~1 minute
node tests/screens.js    # screenshots of every screen, light and dark, at 390px → test-results/screens
```
Both start their own server on a spare port with a throwaway data folder, so your demo data is untouched.

## Team workflow
`main` is always demo-ready: it runs and `npm test` passes. Nobody pushes straight to `main`.

1. **Start from the latest:** `git checkout main`, then `git pull`.
2. **Make a branch** named after you and the change: `git checkout -b maya/streak-chip`.
3. **Keep changes small** and commit often. Pull `main` into your branch at least once an hour (`git pull origin main`) so conflicts stay small.
4. **Before you open a pull request:**
   - `npm test` passes (first time on a machine: `npx playwright install chromium`)
   - if you changed a screen, run `node tests/screens.js` and look at it in light and dark
   - if you made a product or design decision, update `PRODUCT_SPEC_cognii.md` and bump its version
5. **Open a pull request** (`gh pr create` or on GitHub). One teammate looks at it, then merge it. Delete the branch after.

**One owner per area.** Most of the app is in `public/app.js`, so two people editing the same section will clash. Split the work by area:

| Area | Where |
| --- | --- |
| Server and realtime | `server.js` |
| Onboarding (Kin, the three flows) | `public/app.js` → "onboarding engine" section (`FLOWS`) |
| Family app and camera | `public/app.js` → "family app" and "camera" sections |
| Parent's screen | `public/app.js` → "parent screen" section, and the `--sn-*` styles in `public/app.css` |

Shared files (the tokens at the top of `app.css`, the spec, the brand doc): say so in the team chat before you change them.

**Never commit** `data/` (your local memories and clips), `.env` files or keys. `.gitignore` already leaves `data/` out.

**Demo:** the person running the demo starts the server and `npm run share` on their own laptop, and both phones open that link. When `main` works end to end on real phones, tag it: `git tag demo-ready`, then `git push --tags`. If something breaks later, `git checkout demo-ready` gets you back to the last good version.

## Files
| File | What |
| --- | --- |
| `MASTER_PROMPT.md` | The full brief for Claude Code: paste it to keep building |
| `PRODUCT_SPEC_cognii.md` | Users, workflows, rules, design overrides |
| `BRAND_cognii.md` | Tokens, voice, status colours |
| `CLAUDE.md` | Short standing instructions Claude Code reads automatically |
| `server.js` | Express + Socket.IO server; stores media in `data/` |
| `public/` | The phone app (plain JS PWA) |
| `tests/` | Playwright acceptance tests and the screenshot script |
| `design-prototype.html` | The earlier clickable prototype (one file, sample data) |

## Notes
- iPhone: if the camera prompt keeps appearing, go to Settings, then Safari, then Camera, and choose Allow. Use "Add to Home Screen" for a full-screen app.
- Data lives in `data/` on the laptop running the server. Delete that folder to start fresh.
- The family code is the only secret in this hackathon build; add real sign-in before real use.
