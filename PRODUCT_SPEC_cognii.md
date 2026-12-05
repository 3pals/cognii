# PRODUCT_SPEC_cognii.md

**Version:** 1.4 · 2026-12-05 (optional memory video, off by default: one photo + caption → a 5 s gentle clip, family approves before the parent sees it)
**Earlier:** 1.3 · 2026-12-05 (parent's screen rebuilt on the ICP colour study: warm light, ≥10:1 text, brick-red button, no blue, glow or looping motion; one Start tap; upload retries; Reset demo)
**Earlier:** 1.2 · 2026-12-05 (named Cognii; live two-phone app; Duolingo-style onboarding; Apple-style motion)
**Closest existing app:** BeReal (live, in-the-moment capture, both sides of the moment, no filters). Cognii's twist: the second camera is the parent's face reacting.
**App:** Cognii, a memory-care app for a hackathon. Families send photos and videos; a senior with memory loss sees them on one calm screen and taps one big button; the senior's reaction (face + voice) is recorded and saved to a shared storyline the family can watch.
**Problem:** memory care, dementia and cognitive decline. Seniors react to people and moments, but those reactions are never captured. "No Facebook, no Twitter captures how your dad reacted to seeing your photo."
**Narrative:** a storyline for the people you love: every memory a family shares, and how their parent felt seeing it.
**Sits on:** `DESIGN_SYSTEM.md` 2.0 and `BRAND_cognii.md` 0.1 (new product family, draft).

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
| Senior · Home | **See it** (something new) or **Show me a memory** (nothing new: replays a favourite). One tap plays the memory **and** starts camera + mic, so the first moment of recognition is captured. |
| Senior · Playing | No button for the first 15 seconds (tremor double-taps), then a grey **I'm done**. The story also ends by itself. |
| Senior · Done | No button. Tap anywhere or wait 8 seconds to return home. |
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
5. Senior's screen: the orb shows Maya's selfie (or her initial) in a thick dark ring (not the photo, so the first look happens on camera), "Your daughter Maya sent you photos" → **See it**. Under the button: "Maya will see your face and hear your voice."
6. One tap: the story plays, the front camera and mic record, and a red "Recording" label is always visible.
7. The story ends (or they tap **I'm done** after 15 s) → "Maya will see how you felt" → home.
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

- Recording is never secret. It is agreed at setup (by the senior, or the person who makes decisions for them), the camera runs only while a memory plays, and a red **Recording** label is on screen every time.
- Clips are shared only with that senior's family circle. No public feed (unlike BeReal).
- The family can delete any clip.

---

## Live app (v1.2)
- Two phones, live: family captures a photo or video in the app, sends it, and the parent's screen lights up within a second. "Watching now" shows on the family phone when the parent taps See it; the reaction clip arrives when it ends.
- Onboarding per user, Duolingo-style (one question per screen, progress bar, mascot "Kin", chunky buttons, celebration, family streak): **Start a family**, **Join with a code**, **Set up Mom or Dad's screen** (camera allowed once here, never asked of the parent).
- Mascot "Kin" is an original character (a small blue orb with a face). It appears in family onboarding and nudges only, never on the parent's screen.

## Overrides of the design system (with reasons)

Overrides 1–6 apply to the **senior screen only**; 7–8 apply to onboarding and the family app. Everything else follows `DESIGN_SYSTEM.md` 2.0 unchanged.

1. **Type scale (senior):** day name 28px/700, memory caption 34px/700, prompt 28px/600, button labels 28px/600, date line and sender 22px/400–600, consent hint 18px/400. *Reason:* older eyes and cognitive load. Precedence rule 1 (user workflow) beats the 14px body default.
2. **Button size (senior):** the one primary button is 96px tall and full width, 24px radius. *Reason:* tremor and low dexterity; Apple HIG's 44pt minimum is a floor, not a target, for this user. Still a rounded rectangle, never a pill.
3. **The orb** (changed in 1.3): a still circle is the senior home's single focal point. Idle: warm fill, 3px dark outline, a heart. Something new: the sender's selfie inside an 8px near-black ring, arriving once with a slow 1.2s fade (no loop). No blue, no glow, no breathing. *Reason:* ICP colour study (override 9): blue perception fades first, glows and looping motion can be read as objects or movement. It replaces text the senior can't process.
4. **No navigation, no status pills, no numbers on the senior screen**, except the date in the orientation line ("Saturday · Morning · December 5"). *Reason:* the senior reacts, they don't read or choose; the date is a standard dementia orientation aid.
5. **Recording uses a 4px red frame (#D92D20) and a still red dot (#FF5A47) with a white word** on a small near-black chip (no pulsing, 1.3). *Reason:* universal convention; the brand `--rec` red is too dark to see on the chip. It is a temporary state, not a status pill.
6. **"I'm done" hidden for 15 s after playback starts** (design panel round 2), then shown as a grey secondary button. *Reason:* tremor double-taps would end the clip at once, and a visible button reads as "press me" before reactions build.
7. **Onboarding and family nudges follow Duolingo patterns** (Edward, Dec 5): chunky 16px buttons with a 4px bottom edge, mascot with a radial gradient, gold streak colour, confetti on milestones, toasts may celebrate. *Reason:* Edward's brief; onboarding has to feel encouraging. The parent's screen stays calm.
8. **Motion follows Apple**: spring easing on screens, sheets, toasts and progress; press-to-shrink (0.97) on buttons; everything stops under reduced motion. (Family app and onboarding only; the parent's screen follows 9.)
9. **The parent's screen follows the ICP colour study** (Edward, Dec 5). Brightness contrast, not hue, is the lever:
   - Always light; **no dark mode**, whatever the device setting. Warm light field `--sn-bg #FBF6EE`; **evening mode** after 5 pm warms it to `#F2E4CF` (circadian-lighting research).
   - Text `--sn-text #1F1A16` (16:1 day, 13.8:1 evening); secondary text `--sn-text-2 #3A3029` (≥10.3:1). Target ≈10:1 everywhere.
   - **One warm, saturated accent, used for nothing else:** brick red `--sn-accent #742A16` on the one big button only (white label 10.1:1).
   - The secondary "I'm done" button is a warm fill with a 2px dark outline (edge from luminance, not colour).
   - No blue, no pastels, no blue-green distinctions, no glows, shadows, gloss, textures, large black areas, or fast or looping motion.
   - Each memory is the hero: one at a time, large, `object-fit: contain` on the plain warm field, never tinted or filtered, **no Ken Burns zoom** (removed in 1.3).
   - Colour is never the only cue: every state also has a word.
   *Reason:* dementia weakens faint light/dark discrimination early and blue perception fades first; busy or moving visuals can be misread as objects, holes or movement. Claims that specific colours calm or agitate are mostly unproven, so **test with real users at different stages before the palette is locked.**

## Decisions in 1.3 (Dec 5)
- Parent setup ends with **one** Start tap: it unlocks sound and the wake lock and goes straight to the parent's home (v1 needed two taps).
- Parent playback: the memory is drawn hidden inside the tap (so iPhone allows sound) and revealed only once the camera is recording, so the first look is captured.
- Photos end at 12 s, before "I'm done" would appear at 15 s; videos show it after 15 s.
- Uploads retry by themselves (memory: 3 tries; reaction: 5 tries with backoff); a reaction that never arrives falls back to **Seen · camera off**.
- If the parent's screen disconnects mid-watch, **Watching now** goes back to **Not seen yet**.
- Family phones show a quiet "Offline. Reconnecting…" banner; the parent's screen never shows connection problems.
- **Reset demo** (Family tab, hackathon only) deletes every memory and clip, files included, with an inline confirm.
- Library photos are shrunk to 1600 px JPEG like camera photos.
- The parent-setup celebration has no confetti (rule 14). Kin stays there, as the family member is doing the setup.

## Decisions in 1.4 (Dec 5): optional memory video
Off unless the server runs with `MEMORY_VIDEO=on`; with it off the app is unchanged. Code in `memory-video/`.
- **Pipeline** mirrors the Weave tool "Family Memory Photo to Gentle Video" (v2): upscale 2× with face enhance **off**, describe photo, write a gentle prompt, make an end frame, Seedance 2.0 Mini 5 s 720p, no audio. Colour correction is neutral (no tint, contrast +8 at most). Prompts live in `memory-video/prompts.js`.
- **Provider:** mock for now (free, no network). fal.ai next (Gilbert, Dec 5). The Weave API needs a Pro, Team or Enterprise plan; we're on Free. *Why:* not yet asked.
- **Never blocks anything:** the photo is sent and shown as before; the video is made in the background. Any failure, timeout (8 min) or missing key → the memory stays a photo, error logged. Photos only (JPEG, PNG, WebP); at most 10 videos per family per day.
- **Family approves every video** before the parent sees it. Storyline pill: **Making a video** (neutral) → **Check the video** (warning, opens a sheet) → **Video approved** (success). The sheet shows the whole frame, says faces can change, and offers **Show Dad** or **Keep the photo** (deletes the clip). Any family member can approve.
- **Parent's screen:** an approved video plays **once**, muted, over the photo inside the usual 12 s, then fades back to the **real photo** (the end frame is AI-made). "Recording" stays on screen. No loop, no zoom, no new colours.
- **Known risk, seen in the first real clip:** Seedance changed both faces within about 1 s (younger, different people). Review is the safety net; the prompt and the end-frame step need tuning before this goes near a real parent.

## Open decisions for Edward
- [ ] Memory video consent: families agree to recording, not to sending photos to an AI service. Add an opt-in before turning `MEMORY_VIDEO` on for real families.
- [ ] ICP palette scope: parent's screen only (current) or the whole brand, family app included (would drop the family app's blue accent and dark mode).
- [ ] Recording red (#D92D20 frame, #FF5A47 dot) vs the brick button (#742A16): distinct in luminance, but both warm reds. Keep, or move recording to a near-black frame with the red dot only.
- [ ] User testing of the parent palette with people at different stages before locking it (the study's own caveat).

- [x] Product name: **Cognii** (Edward, Dec 5).
- [ ] What makes it stand out from GrandPad, Facebook Portal-style frames, and reminiscence apps (needed for `BRAND_cognii.md` §01).
- [ ] Senior device default: tablet on a stand (recommended in the spec) or the senior's own phone.
- [ ] Whether the senior can also start a recording with no memory ("Say something to Maya").
- [ ] Senior button label: "See it" (current) or Edward's original "Capture my emotion" (reviewers found it abstract and it invites "do you run emotion AI?").
- [ ] Red ring while recording: keep it (clear consent signal) or drop it and keep only the dot + word (less alarming).
