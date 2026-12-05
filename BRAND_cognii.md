# BRAND_cognii.md

**Version:** 0.4 · 2026-12-05 (Cindy's visual identity summary: "Tap" on every parent key, "Camera and sound on", tick + name when shared, flat sand Kin)
**Earlier:** 0.3 · 2026-12-05 (identity v0.2 from the team's "Cognii logo draft and visual identity" board: ivory, charcoal, brick, the ii logo, Atkinson Hyperlegible, keycap buttons; applies to the whole product)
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

## 02. Identity (v0.2, from the team's visual identity board)

Source: claude.ai artifact "Cognii logo draft and visual identity" (team board, Dec 5). **One identity for the whole product, light only: no dark mode anywhere.**

### Logo
- **The mark: two i's.** Two people side by side, built like keys you can press. Each i is a round head (circle) over a rounded pill body. The left i is charcoal; the right i's head is **brick**: the moment of reaction.
- **Wordmark:** `cogn` in **Nunito ExtraBold** (wordmark only), followed by the mark in place of "ii". Flat at text sizes.
- **Keycap depth** (large mark and app icon only): a solid darker base offset under each shape. Never blurred shadow or emboss.
- **App icon = the reaction key:** ivory ii on a brick rounded square. Full-bleed brick in the PNG icons (the phone rounds the corners).
- Small sizes drop the base; under 24px the mark is one colour.
- Code: `mark()` and `wordmark()` in `public/app.js`; `public/icon.svg`, `icon-180/192/512.png`.

### Colour

| Token | Value | Use | Contrast |
| --- | --- | --- | --- |
| `--ivory` | `#FBF6EE` | The ground everywhere | — |
| `--charcoal` | `#2A2630` | Text and icons. Never a large field | 13.8:1 on ivory, 11.8:1 on evening |
| `--brick` | `#9E3524` | **The one key** on each screen and the logo's dot. Nothing else | 6.5:1 on ivory; ivory label 6.5:1; 5.6:1 on evening |
| `--brick-base` / `--brick-pressed` | `#6E2216` / `#8A2E1F` | The key's solid base / pressed face | ivory on pressed 7.8:1 |
| `--evening` | `#F1E4D0` | Parent ground from 5 pm | — |
| `--sand` / `--sand-deep` | `#EADFCF` / `#D9CAB3` | Borders, selected tiles, quiet fills, secondary key base | — |
| `--ink-blue` | `#2F4A6B` | Family side only: links, focus ring, info status | 8.4:1 on ivory |
| `--warm-grey` | `#6B6258` | Family side only: secondary text | 5.6:1 on ivory, 6.0:1 on white |

Rules: no light blues, no pastels, no blue-versus-green meaning, no tints or filters on photos, no gradients, patterns, gloss or blur shadows, no second accent. Colours that must be told apart differ by 30+ luminance points.

### Type
- **Atkinson Hyperlegible** (Braille Institute, for low vision), 400 and 700 only, for all interface text. Parent screen: **28px minimum**. Family side: 16px minimum.
- **Noto Sans SC / TC** for Chinese at matching weights, never thin or light (in the font fallback list; not loaded yet).
- **Nunito ExtraBold** for the wordmark only.
- Loaded from Google Fonts in `public/index.html`, with system fallbacks.

### The key (buttons)
- Parent: the app icon made big enough to press. Rounded square, 25% corners, `min(200px, 52vw, 26dvh)`, centred in the lower third, ivory ii glyph, the word underneath, always with "Tap" ("Tap to see", "Tap for a memory", "Tap to start"), plus a soft tap sound. A solid brick base 7% of its height; pressed, the face sinks onto it. Still: no pulsing.
- Button states: ready, pressed, capturing (the chip "Camera and sound on") and shared (the key with an ivory tick and the sender's first name, e.g. "Maya").
- Kin, the avatar (board: Avatar v3): one figure from the ii logo in brick, ivory eyes, charcoal pupils. Flat, no gradient. Breathes slowly; a tap makes it wriggle and laugh once. On the parent's screen only on the quiet home, never over a photo.
- Family: the same key as the one main action per screen (56px chunky buttons with a 4px brick base), and the camera button in the tab bar as a brick rounded square. Secondary buttons: white with a sand border and sand base.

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

Avatars are neutral (`--fill` with a `--text` initial). No per-person colours.

---

## 03. Voice and words

- **To seniors:** first names, five words or fewer, present tense. "Maya sent you photos." "Tap to see." "Camera and sound on." "Maya." Never "Error", never a question they must answer.
- **To family:** warm and plain. "Dad reacted to the picnic." "Not seen yet." "Sent to Dad." No exclamation marks, no emoji.
- **Names:** family calls the senior what they call them (Dad, Nana, Lolo), set per family member. Seniors see the family member's first name.
- **Formats:** as `BRAND.md` §03 (times `3:30 PM`, dates `Sat, Dec 5`). Clip length as `0:42`.

## 04. Signature details

1. **The ii logo and the key**: the brand is the thing you tap.
2. **The orb** on the senior home: a still circle that shows the sender's face in a thick dark ring.
3. **One key per screen**, whose word changes with the step.
4. **The storyline:** each memory and, below it, the reaction it brought back, joined by a thin line.
5. **"From Maya · Sat, Dec 5"** context line on every memory.
