# Kolom redesign plan

Written in Phase 0 (audit only, no source changes). The brief is `kolom_redesign_prompt.md`; if this file and the brief disagree, the brief wins. Current status is in `redesign-progress.md`.

## 1. Bug list

**Browser** = reproduced in Chrome with a mock Firebase. **Code** = found by reading, not reproduced. P = the phase that fixes it.

### Confirmed bugs from the brief

All 14 reproduce.

| # | Evidence | Cause | Fix | P |
|---|---|---|---|---|
| 1 | Phone: taps give question, answer, question. Desktop: hover shows the answer, click hides it. | Hover, focus and click all write `flipped`. | Only click, tap or key flips. A real mouse (`pointerType === 'mouse'`) gets a lift and tilt on hover, not a flip. | 1 |
| 2 | Stays on "Card 1 of 4" after a mouse flip, then →. Works if nothing is focused. | The key handler ignores events from any `button`, and the card is one. | The card stops being a `<button>` (see R2). Arrow keys are ignored only in text fields, menus and dialogs. | 1 |
| 3 | At 375px with a 200-character unbroken word: 3308px too wide on `/notes`, 1596px on `/dashboard`. With a 75-character URL and a 40-character deck: 561px and 458px. Narrow desktop windows cut the content off. On a phone the layout grows to 1500px. | Grid items without `min-w-0`; `break-words` does not shrink min-content width. | `minmax(0,1fr)`, `min-w-0`, `overflow-wrap:anywhere`. Includes N8 and N9. | 1 |
| 4 | Setup screen is shown on return. | Radix unmounts the inactive tab, and the state lives in `StudyTab`. | Session state moves up into `Notes` (section 2). | 1 |
| 5 | Draft is empty on return. | Same, in `CardForm`. | Draft state moves up into `Notes`. | 1 |
| 6 | "Your desk is empty", "0 cards in 0 decks"; the dashboard shows both empty headings and "ready for its first card". | Pages check `cards.length`, never `error`. | `useCards` returns a status: loading, error or ready. Shared `LoadError` with **Try again**. If a refresh fails, keep the cards already loaded. Includes N1. | 1 |
| 7 | Scroll position 400 before, 400 after. | No scroll handling. `<ScrollRestoration>` needs a data router and we use `BrowserRouter`. | Small hook: save position per `location.key`, go to the top on a new path, restore on Back once content is tall enough, ignore query-only changes. Runs after the page exit animation. | 1 |
| 8 | Form shows "General" on `?deck=DSA`, and resets to "General" after adding to CSE-2340. | `initialDeck` ignores the active deck. | Default order: card being edited, last used deck, active deck, General. Changing the deck filter resets "last used". | 1 |
| 9 | In dark mode, `shadow-paper` computes to `rgba(31,36,51,…)`; `.index-card` is correct. | `@theme inline` bakes in the values. | Theme maps to `var(--elev-*)`, which is defined per theme. | 1 |
| 10 | Text needs 42px, box is 40px. | `truncate` with a tight line height. | Wrap instead of truncating, with a safe line height. | 1 |
| 11 | Text is 215px in a 142px box, cut on both sides, no `title`. | `text-overflow` does nothing on a centred flex container. | Put the label in an inner truncating span; add the full name. | 1 |
| 12 | Badge needs 125px, has 62px. | Tile too narrow. | Remove the tile. Status stays in the account card until Phase 4. | 1 |
| 13 | 2080px of text in a 352px box; the buttons start 40px above the bottom of that box. | Nested scroll area plus sticky buttons. | Buttons get their own row and never overlap. The text area has a fade and a "More below" cue, and scrolls by keyboard. | 1, refined in 3 |
| 14 | Same title on all 5 pages checked. | Never set. | `usePageTitle` hook. | 1 |

### "Check first" list from the brief

All 8 are real.

| # | Finding | Evidence | Fix | P |
|---|---|---|---|---|
| R1 | Hover lift sticks on touch | Browser: still moved 3px with `hover: none` | Put the lift inside `@media (hover:hover) and (pointer:fine)` | 1 |
| R2 | `aria-label` replaces card content; scroll area inside a button | Browser: the accessible name is only the instruction. The text is still in the tree, but it is not what a focused button announces. | Card is a plain region with readable text and a separate flip button. Clicking the card also flips it. Announce the answer when revealed. | 1 |
| R3 | `Esc` ends the session at once | Browser | Confirm if at least one card has been answered | 1 |
| R4 | Progress goes backwards | Browser: totals go 4, 5, 6, 7 as cards are re-queued. With 12 cards, reviewing makes the bar's share drop. | Count finished cards out of a fixed total (section 2) | 1 |
| R5 | Edit discards a draft | Browser: no warning, empty after Cancel | Keep the new-card draft separately and restore it after the edit. Confirm only when an *edit* has unsaved changes. | 1 |
| R6 | Smooth scroll ignores reduced motion | Browser: `behavior:'smooth'` is always passed | Use `auto` when motion is reduced | 1 |
| R7 | Verification email failure | Browser: first "Too many attempts", then "account already exists" | "Your account was created, but the email didn't send. Sign in to resend it." | 1 |
| R8 | Missing env gives a blank page | Browser: `#root` is empty, Firebase throws `auth/invalid-api-key` | Check `missingConfigKeys` before loading the app and show a setup message | 1 |

### New, found in this audit

| # | Finding | Evidence | Fix | P |
|---|---|---|---|---|
| **N1** | **Offline looks like lost data, with no error at all.** With no network, Firestore's `getDocs` succeeds with an empty cached result. Handling errors alone does not fix bug 6. | Browser, real SDK, network blocked | Use `getDocsFromServer`, which rejects when offline | 1 |
| **N2** | **Saving offline locks the form.** `addDoc` waits for the server, so `busy` never clears. | Browser, real SDK: still pending after 5s | If offline, stop before writing and keep the draft. If a write is slow, say it is still saving. Never report it as failed, because Firestore sends it later and a retry would create a duplicate. | 1 |
| **N3** | **`Esc` ends the session even when it was only closing a menu** | Browser: closing the account menu lost the session | Ignore handled events and open overlays | 1 |
| N4 | Keyboard focus falls to the page body after Show answer and Got it | Browser | Move focus to the next sensible control | 1 |
| N5 | Holding Space flips the card repeatedly | Browser | Ignore `event.repeat` | 1 |
| N6 | Some answers are cut with no "Show answer" button | Browser: a 93-character answer at 375px. The code guesses from length (over 110). | Measure the overflow | 1 |
| N7 | Bangla card text uses a system font, not Hind Siliguri | Browser: Noto Sans Bengali. Only the wordmark uses the web font. | Add Hind Siliguri to both font stacks, plus the 400 weight from the package already installed (71 kB, downloaded only when Bangla is on the page) | 2 |
| N8 | Result screen is 1236px too wide with a long unbroken question | Browser, 375px | With bug 3 | 1 |
| N9 | Landing page is 1–2px too wide at 320 and 375px (rotated hero cards) | Browser | Clip the hero stack | 1 |
| N10 | A Google sign-in error is hidden behind an older form error | Browser | Show the most recent error only | 1 |
| N11 | Firestore errors speak to developers ("make sure the latest Firestore rules are deployed") or show the raw message | Code | Rewrite for students; log the detail | 1 |
| N12 | Contrast below AA in light mode: green on background 4.42, green on secondary 4.05, muted on muted 4.48. Input borders are 1.6:1 in both themes (3:1 needed). | Computed | New tokens (section 3) | 2 |
| N13 | Touch targets under 44px: inputs, icon buttons and menu 40px; tabs, deck chips, dashboard Study/Manage, End session and Copy 36px; text links 17px | Browser, 375px | 44px minimum on touch screens | 2 |
| N14 | Login quotes change every 6.5s with no way to pause | Code | One quote, no rotation | 4 |
| N15 | No error boundary, so any render error or failed lazy load gives a blank page | Code | Add one before lazy loading | 2 |
| N16 | "Verification sent" notice may reappear after refreshing `/login` | Code, not tested | Clear the history state after reading it | 1 |
| N17 | "Delete card" in the confirm dialog is blue, not red, because the default button colour wins | Browser, found in Phase 1 | Use the `destructive` variant | 1 |
| N18 | Picking "New deck…" puts focus back on the menu instead of the name field | Browser, found in Phase 1 | Send focus to the name field when the menu closes | 1 |

No console errors on dashboard, My Cards or study setup with normal data.

**Not checked yet:** real Google sign-in, real verification emails, Safari, Firefox, a physical phone, a screen reader.

## 2. Logic to extract (Phase 1, with Vitest tests)

- `lib/studySession.js`: a pure reducer (`start`, `flip`, `known`, `review`, `cardRemoved`, `end`). `Notes` holds the state, so it survives tab changes.
- The queue stores card **ids**. Once a session survives a trip to Manage, cards can be edited or deleted while it is paused: edits show up, deleted cards leave the queue.
- A session keeps its own card list, so changing the deck filter does not affect it.
- Progress = finished cards ÷ session total. "Review again" does not change the total; it shows as "2 to revisit". The bar never moves back.
- `lib/cardDraft.js`: default deck, and whether a draft has unsaved changes.
- Leaving `/notes` or refreshing still ends the session, because progress stays in React state.

## 3. Design direction

**Design read:** study tool and landing page, for university students on phones and laptops. Warm, tactile stationery. Redesign that preserves the brand. Variance 5, motion 5, density 5, assets 2, brand fidelity 8 (out of 10).

- **Keep:** Paper & Ink, কলম, nib mark, red margin, blue ink, Fraunces + Inter + Hind Siliguri, the ink underline in the navbar, the plain friendly copy.
- **Improve:** hierarchy, surface separation, line alignment, dark mode, the study screen.
- **Remove:** ruled lines behind forms and settings, icon-in-a-square tiles, equal-weight card grids, the 👋 emoji.

Where the skills conflict with the brief: `/web-design-engineer` discourages Fraunces and Inter, but they are the brand fonts, so they stay. `/apple-design` suggests translucent layers; only the navbar uses one.

### Materials

| Material | Used for | Look |
|---|---|---|
| Desk | Page background | Darkest warm tone, grain, no border |
| Surface | Forms, settings, account, stats | Flat and quiet, no lines, no shadow |
| Paper | Real index cards only: hero, preview, study card, card list, decks | Ruled lines, red margin, shadow |
| Ink | Text, main actions, the drawn stroke | One solid main button per view |

Paper against desk is 1.09:1 today in both themes. The new tokens give 1.27 in light and 1.28 in dark.

### Colour tokens

| Token | Light | Dark |
|---|---|---|
| `--desk` | `#EAE2D0` | `#0D0F16` |
| `--surface` | `#F5F0E4` | `#171A25` |
| `--paper` | `#FFFDF7` | `#222735` |
| `--raised` (menus, dialogs) | `#FFFDF7` | `#2C3243` |
| `--ink` (text) | `#1B2032` | `#F0EADC` |
| `--ink-muted` | `#585649` | `#B0AC9E` |
| `--ink-blue` (primary) | `#1E3A8A` | `#A3B6FF` |
| `--margin` | `#A8380F` | `#F49A73` |
| `--success` | `#2B6544` | `#82CBA0` |
| `--danger` | `#A61E14` | `#F7968C` |
| `--control` (input borders) | `#857B64` | `#7C84A0` |
| `--rule` | blue ink, about 16% | pale blue, about 16% |

Computed: every text colour is at least 5.0:1 on every surface in its theme, and input borders are at least 3.2:1. shadcn names (`--background`, `--card`, `--primary`…) stay and point to these. Dark mode also gets a soft warm "lamp" glow at the top of the desk.

### Other tokens

- **Type:** display `clamp(2.75rem, 7vw, 5.5rem)` at 1.02 line height; h1 `clamp(2rem, 4vw, 3rem)`; h2 1.75rem; h3 1.25rem; body 1rem/1.6; small 0.875rem. Letter spacing from -0.025em on display to 0 on body.
- **Ruled text:** one `--line` step (2rem; 2.5rem for the large question). Text line height equals `--line`, so text sits on the rules. This also gives Bangla at least 1.7.
- **Spacing:** 4px base; sections `clamp(4rem, 10vw, 8rem)`.
- **Radii:** controls 8px, index cards 6px (cut card, not a bubble), dialogs 16px.
- **Shadows:** `--elev-paper`, `--elev-lift`, `--elev-float`, each defined per theme.
- **Motion** (`lib/motion.js`, with CSS equivalents):

| Token | Value | Use |
|---|---|---|
| `press` | 100ms, scale 0.98, on pointer down | All buttons |
| `settle` | spring, bounce 0, 0.35s | Default movement |
| `flip` | spring, bounce 0.12, 0.5s | Card flip |
| `throw` | spring, bounce 0.2, 0.4s, starts at the finger's speed | Swipe release |
| `ink` | 0.9s ease-out path draw | Signature stroke only |

With reduced motion, slides, springs and flips become a 150ms cross-fade, and ink appears already drawn.

**Signature moment:** the nib draws an ink stroke under the hero headline once, and again under the score at the end of a session. Nowhere else.

## 4. Layout per page

**Landing.** Headline with the ink stroke, one main button and a quiet "Sign in" link, beside a large flippable card. Then one continuous strip showing a single card being written, filed into a deck and studied, built from the real components. Then two short statements (any verified email; only you can read your cards), and the "Why Kolom" note. The icon grid and the numbered columns go.

**Login and Register.** The panel becomes one large sheet: কলম, the nib and one quote. Mobile gets a slim version above the form. The form sits on a quiet surface, with errors beside fields and focus on the first invalid one. Forgot password opens in the same card and always answers: "If an account exists for this email, a reset link is on its way."

**Dashboard.** Greeting uses `displayName`, else the email name, else just "Good evening" when it looks like a student ID. Then one main study action, then decks as stacks whose thickness follows the card count (1–5 sheets). Below: one line of numbers (cards, decks, added this week) and recent questions as a simple list. Account details move to a dialog, opened from the user menu and the mobile menu.

**My Cards: Manage.** From 1024px: two columns, a sticky form with a live index-card preview on the left (about 400px) and toolbar plus list on the right. Below that: list first, with a "Write a card" button that opens the form in a sheet. Toolbar is search, sort and one sideways-scrolling row of decks. Ctrl/Cmd + Enter saves and returns focus to the question.

**My Cards: Study.** During a session the navbar, heading, tabs and footer are hidden. Three rows in `100dvh`: progress and exit, card, buttons. Nothing overlaps.

- Swipe works after flipping: horizontal drag with direction lock, `touch-action: pan-y` so long answers still scroll.
- The card follows the finger and tilts slightly, and a "Got it" or "Review again" stamp fades in with distance.
- Commit when the projected distance passes about 35% of the card width; otherwise it springs back.
- Buttons, keys and swipe share one exit path, so the card always leaves in the matching direction.
- Results: score with the ink stroke, missed cards, then one main next step (retry missed, or back to decks if none were missed).

**404 and shared parts.** Same torn-page idea, larger and set on the desk. Toasts, dialogs and menus use `--raised`. Skeletons match the shape of what they replace.

## 5. Skills per phase

Installed and usable here. Both skills named in the brief are installed and were invoked in Phase 0.

| Phase | Skills |
|---|---|
| 0 | `/web-design-engineer`, `/apple-design` |
| 1 | `/diagnosing-bugs`, `/tdd` (study reducer), `/mobile-native` (hover, touch, viewport) |
| 2 | `/web-design-engineer`, `/frontend-design`, `/emil-design-eng` |
| 3 | `/apple-design`, `/gestures`, `/animate`, `/break-ui` (worst-case data only, its demo toggle will not be added to the app) |
| 4 | `/web-design-engineer`, `/emil-design-eng` |
| 5 | `/web-design-engineer`, `/choreograph` |
| 6 | `/code-review`, `/animation-performance`, `/web-design-engineer` browser acceptance |

There is no dedicated accessibility skill, so those checks are done by hand and by script. `/code-review` uses sub-agents, so it will be confirmed before running.

## 6. Baseline and limits

- `npm run lint`: clean. `npm test`: 13 passed. `npm run build`: passes.
- JavaScript: about 401 kB gzipped over 8 files, all loaded on every page. CSS: 12.9 kB gzipped. Firestore alone is 151 kB.
- Pages will be lazy-loaded in Phase 2. That will not move Firestore off the landing page, because `firebase.js` creates `auth` and `db` together (question 3).
- No new dependency is planned.

## 7. Questions for the owner

Each has a default that will be used unless told otherwise.

1. **Hero card on hover.** Default: hover only lifts and tilts the card, and a click flips it. The alternative is that hover reveals the answer, but then a click has to mean something else.
2. **Navbar during study.** Default: hidden, so the card owns the screen and leaving is deliberate.
3. **Move `db` to its own file?** It would take about 151 kB of gzipped JavaScript off the landing page, but the README documents `auth` and `db` in `firebase.js`. Default: leave it.
