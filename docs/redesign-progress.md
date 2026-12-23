# Kolom redesign progress

**Status: Phases 0 and 1 done, plus sign-in opened to any email. Next: Phase 2 (foundations), when the owner says to continue.**

New session: read `kolom_redesign_prompt.md`, then `docs/redesign-plan.md`, then this file. Work on one phase, update this file, stop. Never run git write commands. Bug numbers refer to the plan.

## Handoff notes (end of Phase 1)

- **Owner's decision, 24 Dec 2026: any email can sign up.** This overrides rule 2 of the brief (`.ac.bd` only, `firestore.rules` unchanged, keep `isAcBd` and `domainHelp`) and the `.ac.bd` part of Forgot password. `isAcBd` is now `isEmail`, `domainHelp` is gone, and the rules check `isVerified()`. Email verification and owner-only access stay. Do not bring the restriction back.
- **The owner must deploy `firestore.rules`** or non-`.ac.bd` accounts can sign in but not load cards.
- **Decisions:** the owner has not answered the 3 questions in plan section 7, so the defaults apply: hover only lifts and tilts the hero card and a click flips it; the navbar will be hidden during a study session (Phase 3); `db` stays in `firebase.js`. If the owner says otherwise, record it here.
- **Git, as of 24 Dec 2026:** Phase 1 and the any-email change are finished but were not committed when this was written. Check `git status` first. The owner commits; suggested message: `Phase 1: fix study, draft, offline, overflow and focus bugs; allow any verified email`.
- **Told to the owner, no answer yet:** dropping `.ac.bd` may matter for course marks; `kolom.zip` was committed in Phase 0, maybe by accident.
- **Never tested:** real Google sign-in, real verification emails, a physical phone, Safari, Firefox, a screen reader.
- **State lives in `Notes`:** the study session (`useReducer` with `lib/studySession.js`), the new-card draft, the edit draft and the last used deck. Tabs only render it.
- **`useCards` returns `status`** (`loading`, `error`, `ready`) instead of `loading`. `ready` with an `error` means a refresh failed and older cards are still shown.
- **The study card is not a button.** Buttons and keys do the flipping; clicking the card also flips it. `Flashcard` moves focus to the visible side only when focus was lost, so keep that when Phase 3 adds swipe.
- **Shadows:** themes define `--elev-paper` and `--elev-lift`; the `shadow-*` utilities point to them. Do the same for new tokens.
- **Temporary, to be replaced:** the 3 dashboard stat tiles (Phase 4), the capped scroll area in `Flashcard` (Phase 3 focus mode).
- **Missing config:** any missing `VITE_FIREBASE_*` value now shows the setup page, so all six must be set on Vercel.
- **JavaScript:** 399.7 kB gzipped, was 396.2 kB (same measurement on both builds).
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

- [ ] Tokens: colour, type, spacing, radii, shadows, motion
- [ ] Desk, surface and paper materials; ruled text aligned to lines
- [ ] Dark mode
- [ ] Bangla font (N7), contrast (N12), touch targets (N13)
- [ ] Shared components, navbar, mobile menu, footer, dialogs, toasts
- [ ] Error boundary (N15), then lazy-loaded pages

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
| `phase1.mjs` | Pass/fail check for every Phase 1 item, about 45 seconds. `node phase1.mjs R3` runs matching checks, `V=1` prints details. Needs :5192 and :5191. Run it after every phase. |
| `rules.mjs` | Tests `firestore.rules` in the Firestore emulator. Start it first: `java -jar ~/.cache/firebase/emulators/cloud-firestore-emulator-*.jar --host 127.0.0.1 --port 8099 --rules firestore.rules` |
| `audit.mjs` | Contrast, touch targets, fonts (its study and error checks still use the old markup) |
| `shots.mjs` | Screenshots at 375 and 1280, light and dark, into `$H/shots` |
| `palette.mjs` | Contrast of the proposed colour tokens |
| `repro.mjs`, `repro-more.mjs` | The original bugs before Phase 1. Replaced by `phase1.mjs`. |

When a phase changes markup, update the selectors in `phase1.mjs`. A script error is not a pass.

Lessons: run one browser script at a time with about 4 pages open (two at once ran the machine short of memory), check offline behaviour with the real Firestore SDK and the network blocked, because a mock hides it, and check `inert` content with Chrome's accessibility tree, because Playwright's `ariaSnapshot` ignores it.

If the folder is missing, rebuild it from this description.
