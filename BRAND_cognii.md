# BRAND_cognii.md

**Version:** 0.2 · 2026-12-05 (parent-screen palette from the ICP colour study; draft, for the hackathon)
**Covers:** Cognii, a memory-care app for families and senior communities.
**Sits on:** `DESIGN_SYSTEM.md` 2.0. Same structure as `BRAND.md` (Opucom). Locked design-system rules are unchanged.

---

## 01. Why this product looks different

*Draft. Edward to confirm what makes it stand out from competitors.*

1. **One button for the person who can't think through menus.** The senior screen has one thing to look at and one thing to press.
2. **Calm, never cute.** No cartoon grandparents, no confetti, no badges. Families are often grieving a slow loss; the product treats that with quiet respect.
3. **The reaction is the product.** Other apps share photos *to* seniors. Cognii captures what comes *back*: the smile, the "Oh, look at that."
4. **Private by default.** Family circle only. No likes, no public feed.

### Sentence to test any screen against

> Could someone with dementia use this screen without help, and would their daughter cry (in a good way) watching what it captured?

---

## 02. Base tokens

Neutrals, status colours, dark mode, chart colours and typography: **identical to `BRAND.md` §02** (locked by the design system).

### Accent

Same default blue as Opucom (`#0A63D6`, dark `#2F6FDB`, dark text `#7CB0F7`). Reason: white on it is 5.4:1, it reads clearly to older eyes on a large button, and it is far from the red used for "Recording".

Family app and onboarding only. The parent's screen does **not** use the blue accent (blue perception fades first with dementia).

### Parent (senior) screen palette (spec override 9, from the ICP colour study)

Always light, never dark mode. Contrast checked with the WCAG formula.

| Token | Value | Use | Contrast |
| --- | --- | --- | --- |
| `--sn-bg` | `#FBF6EE` (evening `#F2E4CF`) | The plain warm field behind everything, photos included | — |
| `--sn-text` | `#1F1A16` | Day name, sentence, caption | 16.0:1 day, 13.8:1 evening |
| `--sn-text-2` | `#3A3029` | Date line, sender, hint | 11.9:1 day, 10.3:1 evening |
| `--sn-accent` | `#742A16` (pressed `#5A200F`) | **The one big button only** | white label 10.1:1; 8.0:1 against the evening field |
| `--sn-fill` | `#EADFD0` (evening `#E4D3BC`) | Idle orb, "I'm done" button | dark text 13.1:1 |
| `--sn-line` | `#3A3029` | 2–3px outlines (orb, secondary button) | — |
| `--sn-rec` / `--sn-rec-dot` | `#D92D20` / `#FF5A47` | Recording frame / still dot | — |
| `--sn-chip` | `#1F1A16` | "Recording" chip, white word | 17.2:1 |
| `--senior-btn-h` | 96px | The one big button | — |
| `--senior-radius` | 24px | Big button and memory frame | — |

Never on the parent's screen: blue, pastels, glows, shadows, gloss, textures, large black areas, looping or fast motion, tints or filters on photos.

### Status mapping (five locked colours)

| Cognii state | Status | Icon |
| --- | --- | --- |
| Sending | neutral | upload (new icon, for Edward to approve) |
| Not seen yet | warning | clock |
| Reacted | success | check-circle |
| Seen, no reaction captured | info | eye (new icon, for Edward to approve) |
| Failed | error | alert-circle |
| Tablet ready (People) | success | check-circle |
| Tablet not set up (People) | warning | clock |
| Recording paused (People) | info | eye |

Avatars are neutral (`--fill` with a `--text` initial); "You" uses `--accent-soft`. No per-person colours.

---

## 03. Voice and words

- **To seniors:** first names, five words or fewer, present tense. "Maya sent you photos." "See it." "Maya will see how you felt." Never "Error", never a question they must answer.
- **To family:** warm and plain. "Dad reacted to the picnic." "Not seen yet." "Sent to Dad." No exclamation marks, no emoji.
- **Names:** family calls the senior what they call them (Dad, Nana, Lolo), set per family member. Seniors see the family member's first name.
- **Formats:** as `BRAND.md` §03 (times `3:30 PM`, dates `Sat, Dec 5`). Clip length as `0:42`.

## 04. Signature details

1. **The orb** on the senior home: a still circle that shows the sender's face in a thick dark ring.
2. **The one big button** that changes with the step.
3. **The storyline:** each memory and, below it, the reaction it brought back, joined by a thin line.
4. **"From Maya · Sat, Dec 5"** context line on every memory.
