# Cognii: master prompt for Claude Code

> Paste everything below the line into Claude Code, opened in the `cognii-app` folder. It works with the code that's already here (a working v1). If the folder is empty, Claude Code builds it from scratch using the same plan.

---

You are building **Cognii**, a memory-care app, for a 4-hour hackathon. The goal at the end is a fully working app on two real phones (iPhone and Android). A son or daughter takes a photo or video live in the app and posts it. Their parent's phone or tablet lights up straight away. The parent taps one big button, the memory plays, and the parent's face and voice are recorded as they react. The reaction comes back to the family a few seconds later.

Work in small, tested steps. After each phase, run the app and check it. Don't stop to ask unless something can't be undone.

## 1. Read first (if these files exist)
- `PRODUCT_SPEC_cognii.md`: users, workflows, rules, errors, and the **written overrides** of the design system. Overrides 1–6 cover the parent's screen. Override 7 is Duolingo onboarding. Override 8 is Apple motion.
- `BRAND_cognii.md`: tokens, voice, status mapping.
- `server.js`, `public/app.js`, `public/app.css`, `public/index.html`: the working v1. **Extend it. Don't rewrite it.**
- Edward's design standards: `DESIGN_SYSTEM.md` (master copy in `C:\DESKTOP FILES\Edward Files\Businesses\Content Creation\AI tools\Claude\Projects\Design References`). Run its §13 audit on every screen, in light and dark, at 390px.

## 2. The product in one breath
**Problem:** memory care, dementia and cognitive decline. People with memory loss can't think through menus, but they still **react** to faces, voices and moments, and nobody captures those reactions.

**Narrative:** a storyline for the people you love: every moment a family shares, and how their parent felt seeing it.

**Closest existing app: BeReal.** Like BeReal, Cognii is live and in the moment, shows both sides of the moment, and has no filters, no likes and no public feed. **The twist:** BeReal's second camera shows you. Cognii's second camera shows **the parent's face reacting** to what you sent. Every reaction clip is shown BeReal-style: the parent's face full frame, with the memory as an inset in the corner.

## 3. Users (ICPs)
| User | Device | What they do | Feel |
| --- | --- | --- | --- |
| **Parent / senior (primary ICP)**: mild to moderate memory loss | Tablet or phone on a stand, set up by family | Reacts. One big button. Never reads menus, never makes choices | Calm, safe, nothing to think about |
| **Family**: adult son or daughter, grandkids | Their own phone | Captures live, sends, watches reactions, keeps a streak | Duolingo-level encouraging; Apple-level smooth |
| **Community** (phase 2): care-home circle and coordinator | Phone or laptop | Shares group moments; sees who reacted, never the clips | Out of scope for the 4 hours unless everything else is done |

## 4. The core loop (must work on two real phones)
1. Family taps the camera button. A full-screen live camera opens (rear camera by default, flip available). **Tap the shutter for a photo, hold it for video** (up to 30 s, red ring progress). The library is a fallback.
2. Review: caption (optional), quick prompts ("Thinking of you", "Remember this?"), then **Send to Dad**, with upload progress.
3. The server stores the file and emits `memory:new` over Socket.IO. The parent's screen plays a soft chime, the orb lights up with **the sender's selfie**, and it says "Your daughter Maya sent you a photo".
4. The parent taps **See it**. One tap plays the memory and starts the front camera and mic (MediaRecorder). A red **Recording** label is always visible. Family phones show **Watching now** live.
5. Photos play for 12 s with a gentle zoom; videos play to the end plus 2.5 s. "I'm done" appears only after 15 s, as a grey button. Recording stops after 2 minutes at most.
6. The clip uploads and the server emits `reaction:new`. The family gets confetti and a toast, "Dad reacted to your memory · Watch", and the clip appears in the storyline.

## 5. Onboarding: Duolingo-style, one flow per ICP
Patterns to copy (not Duolingo's art or owl):
- One question per screen
- A thick rounded progress bar with a spring animation
- A mascot with a speech bubble that reacts to answers
- Chunky 56px buttons with a 4px bottom edge that press down
- Big tappable tiles and chips with the same depth
- Haptic ticks (Android)
- A celebration screen with confetti
- A **family streak** (days in a row with at least one share), shown as a gold flame chip

**Mascot "Kin":** an original character, a small blue orb with a face (eyes blink, it hops when you answer, it cheers at the end). It is only on family screens, never on the parent's screen.

**A. Start a family** (adult child):
1. Hi, I'm Kin.
2. Your first name.
3. Who is this for? Mom / Dad / Grandma / Grandpa / Someone else.
4. You are their… Daughter / Son / Grandchild / Partner / Other.
5. Their first name.
6. How is their memory? Sharp, just far away / Forgets some things / Living with dementia. Kin replies with how the screen will adapt.
7. What do they love? Chips; these drive the daily idea.
8. Take a selfie. It shows on the parent's orb, because faces beat names.
9. How often can you share? This sets the streak goal.
10. Consent:
    - records only while they watch
    - Recording label is always visible
    - family only
    - pause or delete any time
    - checkbox "they agreed, or I decide on their behalf".
11. Celebration: the family code, a QR code to set up the parent's screen, and "Send your first memory".

**B. Join with a code** (siblings, grandkids): code boxes → name → relation → selfie → "You're in!"

**C. Set up Mom or Dad's screen** (done on the parent's device, with them):
1. Code (prefilled from the QR).
2. "Is this Roberto's phone?"
3. **Allow camera.** The only time a permission prompt appears; never ask the senior.
4. Tips: Add to Home Screen, plug it in, volume up.
5. "Dad's screen is ready" → Start. The tap unlocks audio and the wake lock.

## 6. Interaction and motion: Apple-style
- Spring easing for screen changes, sheets, toasts, progress and the orb arriving. Use CSS `linear()` springs; v1 has `--spring` in `app.css`.
- Every button presses to `scale(.97)`. Sheets slide up with a grab handle, a scrim and Escape-to-close. Toasts drop in from the top.
- Camera: a white flash on capture, and the shutter morphs into a red rounded square while recording.
- Frosted bars (`backdrop-filter: saturate(180%) blur(20px)`) only on the tab bar.
- System font (SF Pro / Segoe UI). Bold only on large titles and hero numbers. One blue accent, `#0A63D6`. Light and dark both designed.
- Respect `prefers-reduced-motion`: all motion off.

## 7. The parent's screen (calm; never playful)
- Nothing else on the screen:
  - the day and part of day ("Saturday · Morning · December 5")
  - the orb
  - one sentence
  - one 96px button
- No menus, no numbers (except the date), no status pills, no back button.
- The sentence names the relationship: "Your daughter Maya sent you a photo".
- The memory never shows before the tap, so the first look happens on camera.
- The done screen has no button: "Maya will see how you felt", back home after 8 s or on a tap.
- If recording is paused by the family: the memory still plays, nothing is captured, and the family sees **Seen · camera off**.
- Wake lock on. Reconnects by itself. Queues several unseen memories, oldest first.

## 8. Family app
- Three-part bottom bar: **Storyline** · big round **camera** button in the centre · **Family**.
- **Storyline:**
  - title, streak chip, live dot "Dad's screen is on/off"
  - hero = Dad's latest reaction (face + play)
  - a "Today's idea" card from their loves, if nothing has been shared today
  - the memories timeline
- Each memory row: thumbnail, caption, from, time, and a status pill (icon + word):
  - Sending (neutral)
  - Not seen yet (warning)
  - **Watching now** (info, pulsing)
  - Reacted (success)
  - Seen · camera off (info)
- Under a memory with a reaction: an indented row with the reaction.
- **Reaction sheet:**
  - face video with the memory inset (BeReal-style)
  - "Don't show Dad this again"
  - "Delete clip", with inline confirm; focus starts on "Keep it"
- **Family tab:**
  - members with selfies
  - invite (QR + share sheet)
  - Dad's screen setup QR
  - consent record ("Agreed by Maya on behalf of Roberto · Dec 5")
  - Pause recording
  - Sign out

## 9. Tech (keep it simple, no accounts needed)
- **Server:** Node 18+, Express, Socket.IO, qrcode.
  - Media saved to `data/media/`, state to `data/db.json`.
  - Raw-body uploads (`Content-Type` = file type).
  - Rooms per family code.
- **API (v1):**
  - `POST /api/families`
  - `GET /api/families/:code`
  - `POST /api/families/:code/members`
  - `POST .../members/:id/avatar`
  - `POST .../memories?memberId&caption`
  - `POST .../memories/:id/status` (`watching`/`seen`/`hidden`)
  - `POST .../memories/:id/reactions?len`
  - `DELETE .../reactions/:id`
  - `POST .../paused`
  - `GET /api/qr?text=`
- **Realtime:**
  - the client emits `join {code, role}`
  - the server emits `family` (full state) and `event` (`memory:new`, `memory:watching`, `reaction:new`, `parent:online`, `parent:offline`, `member:new`)
  - parent presence is tracked per socket.
- **Client:**
  - plain JS PWA in `public/`, hash routes `#start`, `#join/CODE`, `#setup/CODE`, `#family`, `#parent`
  - identity in `localStorage` (family code + member id).
- **Camera on phones:** needs https. iOS Safari 14.5+ supports MediaRecorder (mp4); pick the first supported of `video/mp4`, `video/webm;codecs=vp9,opus`, `video/webm`. Always use `playsinline`. Use `facingMode` for user/environment. Mirror only the front preview.
- **Run:**
  - `npm install`
  - `npm start` (http://localhost:3000)
  - in a second terminal, `npm run share`, which gives a free Cloudflare https link
  - open that link on both phones.
- **Phase 2 hosting:** Render or Railway with a persistent disk, or Supabase (Postgres + Storage + Realtime).

## 10. Privacy and consent (judges will ask)
- Never say "hidden" or "secret".
- The camera runs only while a memory plays, with a red Recording label every time.
- Consent is recorded at setup (who agreed, on whose behalf, when).
- Clips go to the family room only: no public feed, no likes, no download links shared outside.
- The family can pause recording, hide a memory, or delete any clip, and the file is deleted from disk.
- The family code is the hackathon's only secret. Say so; real auth comes after the hackathon.

## 11. 4-hour plan with checkpoints
| Time | Phase | Done when |
| --- | --- | --- |
| 0:00–0:20 | Run v1 on the laptop and both phones through the tunnel | Both phones load the https link; camera opens on each |
| 0:20–1:15 | Core loop hardening on real devices: iOS mp4 recording, autoplay with sound after the tap, wake lock, reconnect, upload retries, big files (compress photos to 1600 px) | Photo **and** video round trip on iPhone ↔ Android, 5 times in a row |
| 1:15–2:15 | Duolingo onboarding polish: all three flows, mascot moods, streak celebration, haptics, error shakes, empty states | A new person finishes "Start a family" in under 90 s without help |
| 2:15–3:00 | Apple motion pass + design audit (§13) in light/dark at 390px; accessibility: focus, 44px targets, live regions | Audit passes; no layout shift; reduced motion respected |
| 3:00–3:30 | Demo hardening: seed nothing, rehearse live; offline banner; a "Reset demo" in Family tab (hackathon only) | Full demo runs twice in a row with no errors in the console |
| 3:30–4:00 | Pitch assets: 30-s screen recording of the loop, README, slides from the spec | Ready to present |

## 12. Acceptance tests (automate with Playwright, two mobile contexts, fake camera)
1. Family completes onboarding → gets a 6-letter code and a QR code.
2. The parent device opens `#setup/CODE`, allows the camera, taps Start → the home screen shows the greeting.
3. Family takes a photo with a caption, then sends it. The parent's orb lights up within 2 s with the sender's selfie and sentence.
4. The parent taps See it. Within 2 s the family shows **Watching now**.
5. The parent finishes. Within 5 s the family shows **Reacted** and the reaction plays in the sheet.
6. Hold-to-record video works, and the parent's screen plays it with sound.
7. A second member joins with the code and sees the same storyline live.
8. Delete clip removes the file and changes the memory to "Seen · camera off".
9. Pause recording → the parent watches → no clip, and the status is "Seen · camera off".
10. No console errors; no horizontal scroll at 390px.

## 13. Demo script (2 minutes)
1. "This is BeReal, if the second camera were your dad's face." Show the onboarding for 15 s: Kin, tiles, the streak.
2. On stage: the son takes a live photo of the audience and sends it to Dad. The parent's phone chimes, the orb shows the son's face, and the parent taps See it.
3. The family phone shows "Dad is watching now", then confetti: "Dad reacted". Play the clip, his face with the memory inset.
4. Close on consent, the calm parent's screen, and the streak: "Frames show Dad your photos. Cognii shows you Dad."

## 14. Rules
- One primary action per screen. Status = pill with icon + word, five locked colours.
- The parent's screen never gets the mascot, confetti, streaks, menus or text to read.
- No new colours, fonts or one-off styles without adding a token first.
- Keep `PRODUCT_SPEC_cognii.md` current: when a decision is made, update the spec and bump its version.
