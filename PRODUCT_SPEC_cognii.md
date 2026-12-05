# PRODUCT_SPEC_cognii.md

**Version:** 1.8 · 2026-12-05 (the parent sees the camera while watching: own live picture, a clock, and "I'm done" after 3 s; before that: hosted on Vercel with Supabase storage; Gilbert’s four screen changes; before that: storyline as a Duolingo-style path; an album unlocks every 10 moments; the team board's Avatar v3 replaces the Kin orb and appears on the parent's quiet home)
**Earlier:** 1.5 · 2026-12-05 (Cindy's visual identity summary and Gilbert's screen feedback: 6-step onboarding, "Camera and sound on", tick + name when shared, a still family photo at home, the phone's own camera and library)
**Earlier:** 1.4 · 2026-12-05 (team identity v0.2 across the whole product: ivory, charcoal, brick; the ii logo; Atkinson Hyperlegible; the parent's one key; no dark mode anywhere)
**Earlier:** 1.3 · 2026-12-05 (parent's screen rebuilt on the ICP colour study: warm light, ≥10:1 text, brick-red button, no blue, glow or looping motion; one Start tap; upload retries; Reset demo)
**Earlier:** 1.2 · 2026-12-05 (named Cognii; live two-phone app; Duolingo-style onboarding; Apple-style motion)
**Closest existing app:** BeReal (live, in-the-moment capture, both sides of the moment, no filters). Cognii's twist: the second camera is the parent's face reacting.
**App:** Cognii, a memory-care app for a hackathon. Families send photos and videos; a senior with memory loss sees them on one calm screen and taps one big button; the senior's reaction (face + voice) is recorded and saved to a shared storyline the family can watch.
**Problem:** memory care, dementia and cognitive decline. Seniors react to people and moments, but those reactions are never captured. "No Facebook, no Twitter captures how your dad reacted to seeing your photo."
**Narrative:** a storyline for the people you love: every memory a family shares, and how their parent felt seeing it.
**Sits on:** `DESIGN_SYSTEM.md` 2.0 and `BRAND_cognii.md` 0.3 (identity v0.2 from the team's visual identity board).

---

## 1. Primary users

| User | Who | Device | Thinks or reacts? |
| --- | --- | --- | --- |
| **Senior (ICP)** | Older adult with mild to moderate memory loss or cognitive decline, at home or in care | Tablet or phone on a stand, set up by family | **Reacts.** Cannot navigate menus, read long text or make choices. |
| **Family member** | Adult children, grandchildren, partners | Their own phone | Thinks. Uploads, reviews reactions, checks in. |
| **Community** | A circle of seniors in the same care home, day program or neighbourhood, plus the coordinator who runs it | Coordinator on phone or laptop; seniors on their own Cognii screen | Coordinator thinks; seniors react to group moments and to each other. |

## 2. Main objective

Turn a family photo into a captured, saved, shareable moment of recognition and emotion, with **one tap from the senior** and **under a minute from the family**.

## 3. Most frequent tasks

- **Senior:** see something new → tap the one big button → watch it while their reaction is captured → done.
- **Family:** share photos or a video with the right senior → later, watch how they reacted.
- **Community coordinator:** share a group moment (music hour, an outing) to the whole circle → see who reacted.

## 4. Most important information

- **Senior:** the memory itself (photo / video, full screen) and who sent it, in one short line.
- **Family:** whether Dad has seen it yet, and his reaction clip.
- **Community:** which residents reacted to the group moment.

## 5. Primary actions (one per screen)

| Screen | Primary action |
| --- | --- |
| Senior · Home | **Tap to see** (something new) or **Tap for a memory** (nothing new: replays a favourite). One tap plays the memory **and** starts camera + mic, so the first moment of recognition is captured. |
| Senior · Playing | No button for the first 3 seconds (tremor double-taps), then a grey **I'm done** that ends the watching and the recording. The story also ends by itself. |
| Senior · Done | No button. The key shows a tick and the sender's name; tap anywhere or wait 3 seconds to return home. |
| Family · Storyline | Play a reaction (per entry). Screen-level: **Share a memory** |
| Family · Share | One button that changes with the step: **Choose photos** → **Add details** → **Preview for Dad** → **Send to Dad** |
| Community · Circle | **Share with the circle** |

## 6. Navigation

- **Senior:** no navigation at all. Three states of one screen (Home → Viewing → Sent). No back button, no menu, no settings. Settings live in the family app.
- **Family:** mobile shell, frosted bottom tab bar with **3 tabs**: Storyline · Share · People.
- **Community:** one Circle screen, opened from People in the family app (coordinators) or as the senior's own home when the moment comes from the circle.
- **Demo only:** a role switch above the device frame (Senior / Family / Community) so judges can follow one memory through every view.

## 7. Key workflows

### A. The core loop (the demo)
1. Family → Share → chooses 5 picnic photos. The date is read from the files; they add "Where: Stanley Park" and "What: Picnic" (native select).
2. They pick who gets it ("Dad · Roberto"). Only the people they choose receive it, never everybody.
3. **AI arranges it:** 5 photos become one slow, self-playing story (about 4 seconds a photo, gentle zoom) with one large caption: "The picnic at Stanley Park · Summer 1998". The senior never swipes. *(Prototype: rule-based. Build: Claude API writes the caption and orders the photos by event type.)*
4. Family sees **Preview for Dad** exactly as Dad will see it → **Send to Dad**. Toast: "Sent to Dad."
5. Senior's screen: the orb shows Maya's selfie (or her initial) in a thick dark ring (not the photo, so the first look happens on camera), "Your daughter Maya sent you photos" → **Tap to see**. Under the button: "Maya will see your face and hear your voice."
6. One tap (with a soft tap sound): the memory fills the screen, the front camera and mic record, and "Camera and sound on" is always visible.
7. The story ends (or they tap **I'm done**, there after 3 s) → the key with a tick and "Maya" → home after 3 s.
8. Family storyline: the entry flips from **Not seen yet** to **Reacted**, with the clip, its length, the time, and "Watched once".

### B. Nothing new today
Home says "Nothing new today" and offers **Show me a memory**, which replays a favourite and captures that reaction too. Reactions to the same memory over months become the memory bank.

### C. Memory bank
Storyline has a segmented control: **Timeline / Calendar**. Calendar shows the month with a thumbnail on each day a reaction was captured: "how Dad reacted, day by day".

### D. Community moment
Coordinator → Circle → shares "Thursday music hour" to 6 residents. Each resident gets it like a family memory. The circle screen shows who reacted (status pills), and residents' families see it in their storyline marked "From the Westbrook circle".

## 8. Data relationships

```
Family ──< Membership >── Senior ──< Reaction >── Memory
                            │                       │
Circle ──< Membership >─────┘     Memory.sharedBy → Family member | Circle
```
- **Memory:** id, sharedBy, recipients[], media[] (photos/videos), arrangedStory (order, duration, caption), where, what, takenOn, sentAt.
- **Reaction:** id, memoryId, seniorId, clip (video + audio), startedAt, length, watchedCount. *(Later: words spoken, as a transcript.)*
- **Status of a memory per senior:** Sending (neutral) → Not seen yet (warning, clock) → Reacted (success, check-circle). Failed upload (error, alert-circle).
- **Consent:** each senior has a consent record (who agreed, when, on whose behalf) before any capture is allowed.

## 9. Errors and exceptions

| Case | What happens |
| --- | --- |
| Camera permission | Granted once by the family during tablet setup, never asked of the senior. |
| Recording paused by family | Senior still sees memories; no capture; storyline shows **Seen · camera off** (info, eye). |
| Camera or mic blocked | Senior still sees the memory. Family storyline shows "Seen · no reaction captured (camera was off)". The People tab shows a banner on how to allow the camera on Dad's tablet. |
| Senior walks away mid-recording | Recording stops after 2 minutes or when the memory has played twice, whichever is first. |
| No new memories for 3 days | Family gets a nudge: "Dad hasn't had anything new since Tue. Share a memory?" |
| Upload fails | Entry shows **Failed** (error pill) with "Try again". Nothing is lost. |
| Senior taps the big button repeatedly | Taps during the first second are ignored (prevents double starts from tremor). |
| Distress in a reaction | Out of scope for the hackathon. Logged as a later feature: the family can flag a memory "Don't show again". |
| Unknown face / wrong recipient | Only chosen recipients receive a memory. Family can delete a memory and its reactions. |

## 10. Privacy and consent (judges will ask)

- Recording is never secret. It is agreed at setup (by the senior, or the person who makes decisions for them), the camera runs only while a memory plays, and **Camera and sound on** is on screen every time. Under the parent's key: "Maya will see your face and hear your voice."
- Clips are shared only with that senior's family circle. No public feed (unlike BeReal).
- The family can delete any clip.

---

## Live app (v1.2)
- Two phones, live: family captures a photo or video in the app, sends it, and the parent's screen lights up within a second. "Watching now" shows on the family phone when the parent taps the key; the reaction clip arrives when it ends.
- Onboarding per user, Duolingo-style (one question per screen, progress bar, mascot "Kin", chunky buttons, celebration, family streak): **Start a family**, **Join with a code**, **Set up Mom or Dad's screen** (camera allowed once here, never asked of the parent).
- Mascot "Kin" is an original character (a flat sand-coloured orb with a charcoal outline and face, 1.5). It appears in family onboarding and nudges only, never on the parent's screen.

## Overrides of the design system (with reasons)

Overrides 1–6 apply to the **senior screen only**; 7–8 apply to onboarding and the family app. Everything else follows `DESIGN_SYSTEM.md` 2.0 unchanged.

1. **Type scale (senior)** (1.4): Atkinson Hyperlegible 400/700, **28px minimum**. Day name 34/700, date line 28/400, sentence 30/700, key word 30/700, caption 32/700, sender and hint 28/400, "Camera and sound on" chip 28/700 (wraps to two lines on narrow phones rather than shrinking). *Reason:* older eyes and cognitive load. Precedence rule 1 (user workflow) beats the 14px body default.
2. **The key (senior)** (1.4, replaces the full-width 96px button): the app icon made big enough to press. Brick rounded square with 25% corners, `min(200px, 52vw, 26dvh)`, centred in the lower third, ivory ii glyph, a solid darker base 7% of its height, the word underneath. *Reason:* the identity board ("the brand is the thing you tap"); tremor and low dexterity, so far above the 44pt floor. "I'm done" stays a full-width 96px secondary button (sand fill, 3px charcoal outline).
3. **The orb** (changed in 1.3): a still circle is the senior home's single focal point. Idle: warm fill, 3px dark outline, a heart. Something new: the sender's selfie inside an 8px near-black ring, arriving once with a slow 1.2s fade (no loop). No blue, no glow, no breathing. *Reason:* ICP colour study (override 9): blue perception fades first, glows and looping motion can be read as objects or movement. It replaces text the senior can't process.
4. **No navigation, no status pills, no numbers on the senior screen**, except the recording clock while the camera is on (1.8) and the date in the orientation line ("Saturday · Morning · December 5"). *Reason:* the senior reacts, they don't read or choose; the date is a standard dementia orientation aid.
5. **Recording** (1.4): a 4px charcoal frame and a charcoal chip with an ivory dot and the words "Camera and sound on" (28px, 1.5). No red: the parent's screen has three colours and brick is reserved for the key. Still the word every time, never colour alone. *Reason:* universal convention; the brand `--rec` red is too dark to see on the chip. It is a temporary state, not a status pill.
6. **"I'm done" hidden for 3 s after playback starts** (was 15 s until 1.8; Edward: the person must be able to end the recording when they want), then shown as a grey secondary button. *Reason:* tremor double-taps would end the clip at once, and a visible button reads as "press me" before reactions build.
7. **Onboarding and family nudges follow Duolingo patterns** (Edward, Dec 5): chunky 16px buttons with a 4px bottom edge, flat mascot (no gradient, 1.5), gold streak colour, confetti on milestones, toasts may celebrate. *Reason:* Edward's brief; onboarding has to feel encouraging. The parent's screen stays calm.
8. **Motion follows Apple**: spring easing on screens, sheets, toasts and progress; press-to-shrink (0.97) on buttons; everything stops under reduced motion. (Family app and onboarding only; the parent's screen follows 9.)
9. **The parent's screen follows the ICP colour study** (Edward, Dec 5), with the colours from identity v0.2 (1.4). Brightness contrast, not hue, is the lever. **Three colours only: ivory `#FBF6EE`, charcoal `#2A2630`, brick `#9E3524`.** The values below were 1.3's and are replaced by these (text 13.8:1 day / 11.8:1 evening `#F1E4D0`; brick key 6.5:1, ivory label on brick 6.5:1, below the study's 10:1 text target but chosen by the identity for a 30px bold word; check in user testing):
   - Always light; **no dark mode**, whatever the device setting. Warm light field `--sn-bg #FBF6EE`; **evening mode** after 5 pm warms it to `#F2E4CF` (circadian-lighting research).
   - Text `--sn-text #1F1A16` (16:1 day, 13.8:1 evening); secondary text `--sn-text-2 #3A3029` (≥10.3:1). Target ≈10:1 everywhere.
   - **One warm, saturated accent, used for nothing else:** brick red `--sn-accent #742A16` on the one big button only (white label 10.1:1).
   - The secondary "I'm done" button is a warm fill with a 2px dark outline (edge from luminance, not colour).
   - No blue, no pastels, no blue-green distinctions, no glows, shadows, gloss, textures, large black areas, or fast or looping motion.
   - Each memory is the hero: one at a time, large, `object-fit: contain` on the plain warm field, never tinted or filtered, **no Ken Burns zoom** (removed in 1.3).
   - Colour is never the only cue: every state also has a word.
   *Reason:* dementia weakens faint light/dark discrimination early and blue perception fades first; busy or moving visuals can be misread as objects, holes or movement. Claims that specific colours calm or agitate are mostly unproven, so **test with real users at different stages before the palette is locked.**

## Decisions in 1.8 (Dec 5)
- **The parent can see the camera** (Edward): while a memory plays, a bar sits above it, never on top of it. Camera on: a charcoal bar with the person's own live picture (small, mirrored like a mirror), the words "Camera and sound on", and a clock counting how long the camera has been on ("0:07"). Camera off (the family paused recording, or the camera would not start): an outlined bar with a crossed-out camera and "Camera off". Either way the screen always says which it is.
- **The clock** is a second number allowed on the parent's screen, next to the date. It only shows while the camera is on.
- **Ending early** (Edward): "I'm done" now appears after 3 seconds instead of 15, and ends both the watching and the recording. The 3 seconds stay so a shaky double tap on "Tap to see" cannot end the clip at once.
- **To test with real users**: some people with later-stage dementia do not recognise their own face on a screen and can find it unsettling. If that shows up in testing, the fallback is the bar without the picture (words and clock only).

## Decisions in 1.7 (Dec 5)
- **Hosted on Vercel** (Edward): the app runs at https://cognii-alpha.vercel.app, free tiers only (Vercel Hobby + Supabase Free). The same `server.js` runs two ways. Local (`npm start`): files on disk and Socket.IO, as before. Cloud (Vercel, when `COGNII_STORE_URL` is set): a serverless function has no disk and no open sockets, so family state is one row per family in Supabase (`web_families`), photos, videos and clips go from the phone straight to a private Supabase Storage bucket with a one-time upload link, and phones ask the server for news once a second instead of holding a socket. Expect a photo to reach the parent's screen in about 3 seconds on Vercel (under 1 second locally).
- **Who can reach the data**: the table and the bucket have no public access. Only the Supabase edge function `cognii-web` touches them, and it answers only to the Vercel server (shared key, kept in Vercel's settings, never in the repo). Media is viewed through 1-hour links; a deleted clip answers "not found" straight away. The family code is still the only thing a phone needs, same as locally.
- **Limits of the free hosting**: every open phone makes about 60 small requests a minute. Fine for a demo and testing; a parent tablet left on all month would pass the free limits (Vercel 1M function calls, Supabase 500k edge calls a month). Before real use: replace the 1-second poll with a push channel.
- **Parent's "shared" screen** (Gilbert): nothing to tap. A flat charcoal tick and "Shared with Maya", then home by itself after 3 seconds.
- **Parent screen setup looks different from the family's screens** (Gilbert): a rounded brick border runs around every setup screen, so it is clear this is the senior's device. This is a second allowed use of brick besides the key and the logo's dot, on setup screens only (a helper is holding the phone at that point); the parent's everyday screen is unchanged.
- **Parent's name step** (Gilbert): asks "What is Dad's first name?" with "Dad's name, not yours" and a live preview of the greeting on Dad's screen, so nobody types their own name twice.
- **Family "ready" screen** (Gilbert): while the parent's screen is not set up, that is the main thing: "Almost there!", a setup card (warning pill, two steps, QR, code) and the key "Send the setup link". "I'll do this later" is the quiet link. No confetti until there is something to celebrate.

## Decisions in 1.6 (Dec 5)
- **The storyline is a path** (Edward: like Duolingo's course path). One round node per moment with its photo, zig-zagging down the page, newest at the top. Beside each node: caption, sender, time, the status pill and the parent's reaction clip. Day names are small sand labels. Tap a node to open the moment full size, with **Watch Dad's reaction** when there is one.
- **Albums** (Edward): every 10 moments the family sends close an **album**. The send that completes it shows "Album 1 unlocked!" with confetti, and the album sits on the path as a brick-edged card: tap it for a grid of its 10 moments with dates, times and a heart on each one the parent reacted to. The next album waits at the top of the path, locked, with a progress bar ("3 of 10 moments · 7 more to open it"). Albums are counted per family, across all members, photos and videos alike. The number per album is one constant (`ALBUM` in `public/app.js`).
- **Avatar v3** (team board "Cognii logo draft and visual identity"): Kin is now one figure from the ii logo in brick, with ivory eyes and charcoal pupils. It breathes slowly; tap it and it wriggles, laughs (a soft four-note "ha-ha"), and the phone buzzes once. Drawn flat: the board's ceramic shading is left out to keep the "no gradients or gloss" rule.
- **The avatar on the parent's screen**: only on the quiet home, when nothing is new and there is no family photo to show yet. Never on top of a photo. This replaces the heart orb and changes the old rule "no mascot on the parent's screen" (the board designed v3 for seniors). The slow breathing is the one looping motion allowed there; it stops under reduced motion. **Still to test with real users**, as the board itself says: some may find the wriggle or sound startling.
- **Live for the demo**: the app runs from this branch on the laptop behind a free Cloudflare quick tunnel (https, so both cameras work). The link changes each time the tunnel restarts, and the laptop must stay on. A permanent host is still an open decision.

## Decisions in 1.5 (Dec 5)
From Cindy's "Cognii Visual Identity Summary" and Gilbert's "Cognii screens — family and parent" feedback.
- **Family onboarding is 6 steps**, not 10: name (Kin greets here), who it's for, relation, their first name, selfie (optional, "Skip for now"), consent. The separate Kin intro, memory level, interests and goal screens are gone.
- **Interests are asked later, in context**: a Storyline card "What does Dad love?" opens a sheet with chips, **Something else…** (free text) and **Skip**. Saved interests feed the idea cards.
- **Kin** is a flat sand orb with a charcoal outline and eyes (no blue, no gradient), so onboarding matches the brand.
- **Parent key words include "Tap"** (Cindy): **Tap to start**, **Tap to see**, **Tap for a memory**. A soft tap sound plays on press.
- **"Camera and sound on"** replaces "Recording" on the parent's screen (Cindy's button states).
- **Shared state**: the key turns into a tick with the sender's first name under it, then home after 3 s. "Maya will see how you felt" and "That was from Leo" are gone. With recording paused it goes straight home.
- **Playback**: the memory fills the view; no caption or sender line under it.
- **Home when nothing is new**: one still photo the family already shared, above the greeting, the same photo for a whole hour, one slow fade when it changes. Gilbert asked for a slideshow; a still photo keeps the spec's "no carousels, no looping motion" rule.
- **Send from anywhere on the phone**: the family camera has **Phone camera** (opens the phone's own camera app) and **Library** beside the shutter, both labelled. Photos and videos (including iPhone .mov) go through the same review and send; videos over 300 MB are refused with a plain message. Both work even while the in-app camera's permission prompt is open.
- If the parent's screen can't reach the server it says "Your screen will be ready in a moment" and retries every 5 s.
- **Kept on purpose**: "Your family will see your face and hear your voice" under the key and the "Camera and sound on" chip stay. Gilbert asked to drop the consent wording; recording is never secret.
- **Not done, with reasons**: a halo when the key is pressed (the screen must change inside the tap so iPhone plays the video with sound, so a halo would never be seen); automatic end of reaction, dedicated parent device and back-dated photos are Later.

## Decisions in 1.4 (Dec 5)
- **One identity for the whole product** (team board "Cognii logo draft and visual identity"): ivory ground, charcoal ink, brick for the one key per screen and the logo's dot. Family side adds warm grey (secondary text), ink blue (links, focus, Kin) and white cards on ivory.
- **No dark mode anywhere**, family app included (the board shows only the light identity).
- **Logo:** the ii mark (two people built like keys, right head in brick) and the `cogn` + mark wordmark in Nunito ExtraBold. Shown on the welcome screen and beside the Storyline and Family titles. New app icons: ivory ii on brick.
- **Type:** Atkinson Hyperlegible 400/700 everywhere; Nunito ExtraBold for the wordmark only.
- **Buttons are keys:** a solid darker base, no blur. Parent: the 200px key. Family: chunky buttons on a 4px brick base; the tab-bar camera button is a brick rounded square.
- **Recording indicator** is charcoal, not red (override 5). The family camera's record ring and timer are brick, not iOS red.
- Kin is recoloured deep ink blue; confetti and the streak chip use brand colours only (no gold).
- Resolved open decisions: palette scope (whole brand) and recording red vs brick (no red).
- Kept from the spec, not from the board: the parent's home shows the sender's face, not the photo, until the tap (the board's mock shows the photo with the key), so the first look is captured on camera.

## Decisions in 1.3 (Dec 5)
- Parent setup ends with **one** Start tap: it unlocks sound and the wake lock and goes straight to the parent's home (v1 needed two taps).
- Parent playback: the memory is drawn hidden inside the tap (so iPhone allows sound) and revealed only once the camera is recording, so the first look is captured.
- Photos end by themselves at 12 s; "I'm done" is there from 3 s for photos and videos (1.8).
- Uploads retry by themselves (memory: 3 tries; reaction: 5 tries with backoff); a reaction that never arrives falls back to **Seen · camera off**.
- If the parent's screen disconnects mid-watch, **Watching now** goes back to **Not seen yet**.
- Family phones show a quiet "Offline. Reconnecting…" banner; the parent's screen never shows connection problems.
- **Reset demo** (Family tab, hackathon only) deletes every memory and clip, files included, with an inline confirm.
- Library photos are shrunk to 1600 px JPEG like camera photos.
- The parent-setup celebration has no confetti (rule 14). Kin stays there, as the family member is doing the setup.

## Open decisions for Edward
- [x] ICP palette scope: whole brand (1.4, identity v0.2).
- [x] Recording red vs brick: no red; charcoal indicator (1.4).
- [ ] Self-host the fonts (now loaded from Google Fonts, so the phones need internet and Google sees the request).
- [ ] User testing of the parent palette with people at different stages before locking it (the study's own caveat).

- [x] Product name: **Cognii** (Edward, Dec 5).
- [ ] What makes it stand out from GrandPad, Facebook Portal-style frames, and reminiscence apps (needed for `BRAND_cognii.md` §01).
- [ ] Senior device default: tablet on a stand (recommended in the spec) or the senior's own phone.
- [ ] Whether the senior can also start a recording with no memory ("Say something to Maya").
- [x] Senior button label: "Tap to see" / "Tap for a memory" (1.5, Cindy: the word "Tap" on the key).
- [ ] Red ring while recording: keep it (clear consent signal) or drop it and keep only the dot + word (less alarming).
