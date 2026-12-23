# Kolom redesign progress

**Status: Phases 0, 1 and 2 done. Next: Phase 3 (study mode and My Cards), when the owner says to continue.**

New session: read `kolom_redesign_prompt.md`, then `docs/redesign-plan.md`, then this file. Work on one phase, update this file, stop. Never run git write commands. Bug numbers refer to the plan.

## Handoff notes (end of Phase 2)

- **Git:** Phase 1 is committed. Phase 2 was finished but not committed when this was written. Suggested message: `Phase 2: new design tokens, paper materials, dark mode, shared components, error screens and lazy pages`.
- **Materials** (`index.css`): `.surface` for forms, settings and stats; `.index-card` for real cards. `.index-card` no longer draws lines. Put the text in a `.ruled` block inside it: every child needs `leading-(--line)` and no vertical margin or padding, or the text slips off the lines. `--line`, `--ruled-top`, `--margin-x` and `--pad` adjust it. Card text starts at the top line instead of being centred, like a real index card.
- **Colours:** edit `--desk`, `--surface`, `--paper`, `--raised`, `--field`, `--ink…` per theme. The shadcn names point at those. Fills (`secondary`, `muted`, `accent`) are see-through tints that work on any material.
- **Type:** `text-display`, `text-h1`, `text-h2`, `text-h3`. New names must also go in the tailwind-merge config in `lib/utils.js`, or `cn()` drops them.
- **Motion:** `lib/motion.js` has `settle`, `flip`, `ink` and `easeOut`. `throw` from the plan is not there yet; add it with the Phase 3 swipe.
- **Touch:** buttons grow to 44px with `pointer-coarse:`. Text links and the switch use the `hit-area` utility, which enlarges the touch area without changing the look.
- **Differences from the plan:** the study question uses 2.25rem lines on a phone and 3rem on desktop, because 2.5rem was too tight for 2rem Bangla text. H1 line height is 1.2, because tighter cut close to descenders.
- **Lazy pages:** all but Home, fetched when the browser is idle. `ErrorBoundary` wraps each page (the navbar keeps working) and the whole app.
- **JavaScript, gzipped:** first load 378.4 kB, was 399.5 kB. All files together 411.3 kB, was 399.5 kB. The `radix` and `vendor` groups in `vite.config.js` are gone, because they forced form widgets onto the landing page.
- **Left for later phases on purpose:** dashboard layout, greeting and 👋 (4), rotating login quotes (4), landing sections and icon grid (5). `StudySession` still has a hard-coded green glow (`rgba(43,101,68…)`) to replace with the Phase 3 exit animation.

## Handoff notes from Phase 1, still true

- **Owner's decision, 24 Dec 2026: any email can sign up.** This overrides rule 2 of the brief (`.ac.bd` only, `firestore.rules` unchanged, keep `isAcBd` and `domainHelp`) and the `.ac.bd` part of Forgot password. `isAcBd` is now `isEmail`, `domainHelp` is gone, and the rules check `isVerified()`. Email verification and owner-only access stay. Do not bring the restriction back.
- **The owner must deploy `firestore.rules`** or non-`.ac.bd` accounts can sign in but not load cards.
- **Decisions:** the owner has not answered the 3 questions in plan section 7, so the defaults apply: hover only lifts and tilts the hero card and a click flips it; the navbar will be hidden during a study session (Phase 3); `db` stays in `firebase.js`. If the owner says otherwise, record it here.
- **Told to the owner, no answer yet:** dropping `.ac.bd` may matter for course marks; `kolom.zip` was committed in Phase 0, maybe by accident.
- **Never tested:** real Google sign-in, real verification emails, a physical phone, Safari, Firefox, a screen reader.
- **State lives in `Notes`:** the study session (`useReducer` with `lib/studySession.js`), the new-card draft, the edit draft and the last used deck. Tabs only render it.
- **`useCards` returns `status`** (`loading`, `error`, `ready`) instead of `loading`. `ready` with an `error` means a refresh failed and older cards are still shown.
- **The study card is not a button.** Buttons and keys do the flipping; clicking the card also flips it. `Flashcard` moves focus to the visible side only when focus was lost, so keep that when Phase 3 adds swipe.
- **Temporary, to be replaced:** the 3 dashboard stat tiles (Phase 4), the capped scroll area in `Flashcard` (Phase 3 focus mode).
- **Missing config:** any missing `VITE_FIREBASE_*` value now shows the setup page, so all six must be set on Vercel.
- **Port 5173** may be the owner's own dev server. Do not stop it.

## Phase 0: Audit and plan

- [x] Read all source, list and load skills
- [x] Run the app with a mock Firebase and reproduce the bugs
- [x] Own pass over every page: 16 more findings (N1–N16)
- [x] Write the plan and this file
- [ ] Owner's answers to the 3 questions in plan section 7 (defaults apply otherwise)

## Phase 1: Bugs

- [x] Study: 2, 4, 13, R2, R3, R4, N3, N4, N5 (reducer in `lib/studySession.js` with tests)
- [x] Card form: 5, 8, R5, R6
- [x] Loading and saving: 6, N1, N2, N11
- [x] Layout: 3, 10, 11, 12, N6, N8, N9
- [x] Hero, hover, shadows: 1, 9, R1
- [x] Navigation: 7, 14
- [x] Auth and setup: R7, R8, N10, N16
- [x] Found while testing: N17, N18
- [x] Every bug re-tested in the browser

## Phase 2: Foundations

- [x] Tokens: colour, type, spacing, radii, shadows, motion
- [x] Desk, surface and paper materials; ruled text aligned to lines
- [x] Dark mode
- [x] Bangla font (N7), contrast (N12), touch targets (N13)
- [x] Shared components, navbar, mobile menu, footer, dialogs, toasts
- [x] Error boundary (N15), then lazy-loaded pages

## Phase 3: Study mode and My Cards

- [ ] Focus mode, swipe, result screen
- [ ] Two-column Manage with live preview; mobile form sheet
- [ ] Toolbar; Ctrl/Cmd + Enter; focus after saving

## Phase 4: Dashboard, Login and Register

- [ ] Dashboard order, deck stacks, number strip, greeting
- [ ] Account dialog, reachable on mobile
- [ ] Auth panel (N14), field errors, focus on first invalid field
- [ ] Forgot password

## Phase 5: Landing page and 404

- [ ] Hero with ink stroke
- [ ] Write, file, study strip
- [ ] 404

## Phase 6: Final check

- [ ] 320, 375, 768, 1280 and 1536px, light and dark
- [ ] All test data from the brief, plus offline
- [ ] Keyboard, focus, contrast, touch targets, reduced motion
- [ ] Dead code removed, README updated, bundle compared with the baseline

## Every phase ends with

`npm run lint`, `npm test`, `npm run build`, screenshots reviewed, this file updated, changed files listed, one commit message suggested (no co-author line).

## Test setup

The mock lives outside the repo, so nothing has to be removed from the source: `~/.claude/projects/-home-ifaz-Projects-Kolom/test-harness` (`$H` below). It is a separate Vite config that swaps `firebase/app`, `firebase/auth` and `firebase/firestore` for one mock file and uses dummy env values, driven by `playwright-core` with the system Chrome.

Run from the repo root. Rebuild after every source change, because the preview serves a built bundle:

```bash
H=~/.claude/projects/-home-ifaz-Projects-Kolom/test-harness
V=node_modules/vite/bin/vite.js
node $V build --config $H/vite.config.mjs        # mock bundle, written to $H/mock-dist
node $V preview --config $H/vite.config.mjs      # http://127.0.0.1:5192, run in the background
REAL_FIREBASE=1 node $V --config $H/vite.config.mjs   # :5191, real SDK with empty env (R8, N1, N2)
```

| Script in `$H` | Covers |
|---|---|
| `suite.sh phase1` | 38 checks, every Phase 1 bug, about 35 seconds. Needs :5192 and :5191. `suite.sh phase1 R3` runs matching checks, `V=1` prints details. Run after every phase. |
| `suite.sh phase2` | 77 checks, about 25 seconds: contrast of all painted text and field borders, 44px touch areas, text on the lines, Bangla font, error screens, lazy pages. Needs :5192. Run after every phase. |
| `detail.mjs` | Close-ups (`detail.png`) and menus, dialogs, toasts (`overlays.png`). Run after `phase2`. |
| `rules.mjs` | Tests `firestore.rules` in the Firestore emulator. Start it first: `java -jar ~/.cache/firebase/emulators/cloud-firestore-emulator-*.jar --host 127.0.0.1 --port 8099 --rules firestore.rules` |
| `audit.mjs` | The Phase 0 audit. Replaced by `phase2.mjs`. |
| `shots.mjs` | Screenshots, light and dark, into `$H/shots`, one contact sheet per width. `ONLY=320,768,1536` picks widths (default 375 and 1280). |
| `palette.mjs` | Contrast of the proposed colour tokens |
| `repro.mjs`, `repro-more.mjs` | The original bugs before Phase 1. Replaced by `phase1.mjs`. |

When a phase changes markup, update the selectors in `phase1.mjs` and `phase2.mjs`. A script error is not a pass.

Lessons: **never run two suites at once.** On 24 Dec 2026 four parallel shards used up all memory and the system killed the owner's VS Code. `suite.sh` now runs one suite in three shards, closes pages after each check, and stops below 2.5 GB free. Also: check offline behaviour with the real Firestore SDK and the network blocked, because a mock hides it, and check `inert` content with Chrome's accessibility tree, because Playwright's `ariaSnapshot` ignores it.

If the folder is missing, rebuild it from this description.
