# Kolom redesign progress

**Status: all phases (0 to 6) done. What is left is for the owner: see "Left for the owner".**

New session: read `kolom_redesign_prompt.md`, then `docs/redesign-plan.md`, then this file. Work on one phase, update this file, stop. Never run git write commands. Bug numbers refer to the plan.

## Handoff notes (end of Phase 6)

- **Git:** Phase 6 is not committed. The owner commits by hand.
- **Fixed:** leaving `/notes?deck=X` no longer flashes every card (`Notes` keeps its own copy of the address while it fades out). Tab no longer stops on the tab panel, which had no focus ring. A focused control no longer hides under the navbar or the floating button (`scroll-margin-block` on controls inside `main`; do not use `scroll-padding` on the page, because focusing the navbar then makes the page jump and Back loses its place). Empty states are now an `h2`, My Cards has a hidden "Your cards" `h2`, and the logo's spoken name includes কলম.
- **Removed:** unused parts of the shadcn `alert-dialog`, `sheet`, `select`, `button` and `badge` files, and the unused `illustration` prop of `EmptyState`.
- **README** updated: features, study mode, forgot password, folders, test checklist.
- **New suite `phase6`:** every page and state at 320, 375, 768, 1280 and 1536px in both themes (scroll, cut-off text, console errors, axe rules), then the app by keyboard only. `axe-core` is installed in the harness, not in the project.
- **Code review:** done by hand over all of `src`. `/code-review` was not run, because it uses sub-agents and the owner had not said yes.
- **JavaScript, gzipped at level 9:** first load 382.3 kB, all files 420.2 kB. The Phase 0 baseline was about 401 kB, all of it on the first load.

### Left for the owner

- Deploy `firestore.rules`, or accounts that are not `.ac.bd` can sign in but not load cards.
- Try on real devices: a phone (swipes, the sheet above the keyboard), Safari, Firefox, a screen reader, Google sign-in, the verification email and the reset email. None of these has been tested.
- Check that all six `VITE_FIREBASE_*` values are set on Vercel, then merge `redesign` into `main`.
- Add the screenshots to the README. Decide whether `kolom.zip` should stay in the repo (it holds `.env.example` but no `.env`).
- Dropping the `.ac.bd` rule may matter for course marks.

## Handoff notes from Phase 5, still true

- **Git:** Phase 5 is committed on `redesign` (`ca3cbb9`). The owner commits by hand.
- **Landing page:** hero, `CardStory` (one card written, filed, studied), two promises, then the "Why Kolom" ink panel. The numbered columns and icon grid are gone. The main button is `MainAction` in `Home.jsx`, in the hero and again in the panel.
- **Hero order:** the page fades in, the nib underlines "for the exam." (`InkStroke`, 0.3s delay), then the card turns 24 degrees and falls back once (`.peek`, 1.35s delay) to show that it flips. `.peek` is on its own layer around `.flip-inner`, so a click during it still flips cleanly. Any click cancels it. If the ink timing changes, change the `.peek` delay too.
- **`CardStory` pictures are hidden from screen readers,** because the captions say the same. The filing and stamp movements play once, when seen. "Operating Systems, 12 cards" is sample content, not a statistic.
- **Shared parts moved out:** `RestingPen` (from `AuthLayout`; `className` sets its length) and `Stamp` (from `SwipeCard`).
- **New in `index.css`:** `--ink-pool`, `--on-ink-pool` and `.ink-pool`, a solid block of deep ink. It redefines `--primary` inside, so the main button turns to paper. `.torn-shadow` is for paper cut with `clip-path`.
- **404:** a ruled sheet torn in two along one shared line (`TEAR` in `NotFound.jsx`). Signed out it offers Home and Sign in; signed in, Dashboard and Home. `TornPageIllustration` is now used only by `ErrorBoundary`.
- **Navbar underline:** it used to slide in from beside "Login" on every load, because the links change once sign-in state is known. `layoutDependency` in `InkNavLink` stops that; it still glides between pages.
- **Removed:** `ui/card.jsx`.
- **Tests at the end of Phase 5:** lint, 61 unit tests, build and suites phase1 to phase5 all pass. The pen in `CardStory` was shortened at 1024px after phase1 to phase4 had run; only phase5 ran again after that.
- **Screenshots looked at (landing and 404):** light at 320, 375, 768 and 1280px; dark at 375, 1024, 1280 and 1536px; the landing page also in light at 1024px and dark at 320px. The signed-in versions were checked by script only.
- **Not tested:** a real phone, Safari, Firefox, a screen reader.
- **JavaScript, gzipped:** first load 384.0 kB (381.2 after Phase 4). All files 422.0 kB (419.5).

## Handoff notes from Phase 4, still true

- **Dashboard:** greeting and "Study all N cards" first, then decks, then one line of numbers and the five newest questions. From 768px the card beside the greeting shows the oldest question, because there is no saved study progress to pick from.
- **Greeting:** `nameOf(user)` in `lib/utils.js` uses the display name, else a name found in the email, else nothing (student IDs such as `c253091`). It replaced `localPart`.
- **Account details:** `AccountDialog`, opened from the user menu and the mobile menu. `Navbar` holds its state and returns focus to the button that opened the menu. New `ui/dialog.jsx` (Radix Dialog, already installed).
- **Auth:** `AuthLayout` (paper panel, slim strip on phones) > `AuthCard` > `Field` / `PasswordField`. Field errors sit under their field and focus goes to the first one; Firebase errors stay in the alert at the top. Rules are in `validateAccount` (`lib/validators.js`, tested). Inputs are `readOnly` while busy, not disabled, so focus is kept.
- **Forgot password** is a view inside the sign-in card, with no route of its own. It gives the same answer for an unknown email. It works for any email (owner's decision, not `.ac.bd` only).
- **The auth card is aligned to the top,** not centred, so an error does not move the form.
- **The resting pen** on the auth panel is a still drawing. The `InkStroke` animation is only in the hero and the result screen.
- **Removed:** `AuthSidePanel`, `SummaryCard`, `NibIllustration`.
- **Never tested for real:** the reset email itself (the mock only records the call).
- **JavaScript, gzipped:** first load 381.2 kB (381.3 after Phase 3). All files 419.5 kB (418.6).

## Handoff notes from Phase 3, still true

- **Git, 24 Dec 2026 02:40:** Phases 0 to 3 are committed and pushed on the `redesign` branch, not `main`. `run-phases.sh` made the Phase 3 commit and was deleted from the folder afterwards (that deletion is not committed). If the script is not in use, the owner commits by hand as before.
- **Focus mode:** `useFocusMode(on)` (`lib/focusMode.js`) makes `AppLayout` drop the navbar, footer and page margins. It is on during a session and its result.
- **Study screen:** `StudySession` (layout, keys, dialog) > `SwipeCard` (drag, stamps, exit) > `Flashcard` (flip). Buttons, keys and swipes all leave along the same path. `lib/swipe.js` decides what a swipe means and has tests. Only touch and pen drag; a mouse selects text. `touch-pan-y` must stay on both the card and its text area, or long answers stop scrolling or swiping.
- **The result waits for the last card to leave** (`cleared` in `StudyTab`).
- **Leaving a session:** the dialog offers Keep studying, Pause and End session. Pause opens Manage and keeps the session; the Study tab then shows a count such as `3/12`. This replaces switching tabs, which focus mode hides.
- **Browser Back** asks first during a session (`lib/useBackGuard.js`, one extra history entry). Refreshing still ends the session, as planned.
- **Card form:** beside the list from 1024px, in a bottom sheet below that (`useMediaQuery` in `Notes`), so only one form is ever on the page. `locked` lasts until the write is done, `busy` until the list is fresh, so the next question can be typed while the list reloads.
- **After an edit,** focus goes back to that card's Edit button. After adding a card it goes to the question field.
- **For later phases:** `PaperStack` + `sheetsFor(count)` draw a pile by card count (use for the Phase 4 deck tiles). `InkStroke` is the signature stroke (reuse in the Phase 5 hero, nowhere else). New Tailwind variant `short:` is for landscape phones.
- **Dates** show the year only when it is not the current one.
- **`ScrollKeeper`:** a page that is fading out no longer overwrites its saved position. It also holds a restored position while cards load.
- **Not tested on real devices:** the swipe on a real phone, the iPhone edge swipe back, and the sheet with a real on-screen keyboard. `interactive-widget=resizes-content` in `index.html` is meant to keep the sheet's button above the Android keyboard. Swipes were tested with Chrome's emulated touch events.
- **JavaScript, gzipped:** first load 381.3 kB (378.4 after Phase 2). All files 418.6 kB (411.3 after Phase 2). Importing Motion's standalone `animate()` adds about 7 kB to the first load, so use `motion` components instead.

## Handoff notes from Phase 2, still true

- **Materials** (`index.css`): `.surface` for forms, settings and stats; `.index-card` for real cards. `.index-card` no longer draws lines. Put the text in a `.ruled` block inside it: every child needs `leading-(--line)` and no vertical margin or padding, or the text slips off the lines. `--line`, `--ruled-top`, `--margin-x` and `--pad` adjust it. Card text starts at the top line instead of being centred, like a real index card.
- **Colours:** edit `--desk`, `--surface`, `--paper`, `--raised`, `--field`, `--ink…` per theme. The shadcn names point at those. Fills (`secondary`, `muted`, `accent`) are see-through tints that work on any material.
- **Type:** `text-display`, `text-h1`, `text-h2`, `text-h3`. New names must also go in the tailwind-merge config in `lib/utils.js`, or `cn()` drops them.
- **Motion:** `lib/motion.js` has `settle`, `flip`, `throwOut`, `ink` and `easeOut`.
- **Touch:** buttons grow to 44px with `pointer-coarse:`. Text links and the switch use the `hit-area` utility, which enlarges the touch area without changing the look.
- **Differences from the plan:** the study question uses 2.25rem lines on a phone and 3rem on desktop, because 2.5rem was too tight for 2rem Bangla text. H1 line height is 1.2, because tighter cut close to descenders.
- **Lazy pages:** all but Home, fetched when the browser is idle. `ErrorBoundary` wraps each page (the navbar keeps working) and the whole app.
- **JavaScript, gzipped:** first load 378.4 kB, was 399.5 kB. All files together 411.3 kB, was 399.5 kB. The `radix` and `vendor` groups in `vite.config.js` are gone, because they forced form widgets onto the landing page.
- **Left for Phase 5 on purpose:** landing sections and icon grid.

## Handoff notes from Phase 1, still true

- **Owner's decision, 24 Dec 2026: any email can sign up.** This overrides rule 2 of the brief (`.ac.bd` only, `firestore.rules` unchanged, keep `isAcBd` and `domainHelp`) and the `.ac.bd` part of Forgot password. `isAcBd` is now `isEmail`, `domainHelp` is gone, and the rules check `isVerified()`. Email verification and owner-only access stay. Do not bring the restriction back.
- **The owner must deploy `firestore.rules`** or non-`.ac.bd` accounts can sign in but not load cards.
- **Decisions:** the owner has not answered the 3 questions in plan section 7, so the defaults apply: hover only lifts and tilts the hero card and a click flips it; the navbar is hidden during a study session; `db` stays in `firebase.js`. If the owner says otherwise, record it here.
- **Told to the owner, no answer yet:** dropping `.ac.bd` may matter for course marks; `kolom.zip` was committed in Phase 0, maybe by accident.
- **Never tested:** real Google sign-in, real verification emails, a physical phone, Safari, Firefox, a screen reader.
- **State lives in `Notes`:** the study session (`useReducer` with `lib/studySession.js`), the new-card draft, the edit draft and the last used deck. Tabs only render it.
- **`useCards` returns `status`** (`loading`, `error`, `ready`) instead of `loading`. `ready` with an `error` means a refresh failed and older cards are still shown.
- **The study card is not a button.** Buttons and keys do the flipping; clicking the card also flips it. `Flashcard` moves focus to the visible side only when focus was lost, so keep that.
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

- [x] Focus mode, swipe, result screen
- [x] Two-column Manage with live preview; mobile form sheet
- [x] Toolbar; Ctrl/Cmd + Enter; focus after saving
- [x] Pause, Back asks first, landscape phones, empty and error states
- [x] Checked at 320, 375, 768, 1280 and 1536px, light and dark

## Phase 4: Dashboard, Login and Register

- [x] Dashboard order, deck stacks, number strip, greeting
- [x] Account dialog, reachable on mobile
- [x] Auth panel (N14), field errors, focus on first invalid field
- [x] Forgot password
- [x] No overflow or cut text at 320 to 1536px. Screenshots reviewed at each width, but not every page in both themes at every width (auth at 768 and 1536px was not looked at): finish in Phase 6

## Phase 5: Landing page and 404

- [x] Hero with ink stroke
- [x] Write, file, study strip
- [x] 404

## Phase 6: Final check

- [x] 320, 375, 768, 1280 and 1536px, light and dark
- [x] All test data from the brief, plus offline
- [x] Keyboard, focus, contrast, touch targets, reduced motion
- [x] Dead code removed, README updated, bundle compared with the baseline

## Every phase ends with

`npm run lint`, `npm test`, `npm run build`, screenshots reviewed, this file updated, changed files listed, one commit message suggested (no co-author line).

## Test setup

The mock lives outside the repo, so nothing has to be removed from the source: `~/.claude/projects/-home-ifaz-Projects-Kolom/test-harness` (`$H` below). It is a separate Vite config that swaps `firebase/app`, `firebase/auth` and `firebase/firestore` for one mock file and uses dummy env values, driven by `playwright-core` with the system Chrome.

Run from the repo root. Rebuild after every source change (`$H/build.sh`), because the preview serves a built bundle:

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
| `suite.sh phase3` | 30 checks, about 25 seconds: real touch swipes, focus mode, Back, pause, results, both form layouts, toolbar, worst-case data at 6 widths. Needs :5192. Run after every phase. |
| `suite.sh phase4` | 23 checks, about 15 seconds: greeting, order, deck links, account dialog, field errors and focus, password reset, worst-case data at 6 widths. Needs :5192. Run after every phase. |
| `suite.sh phase5` | 16 checks, about 10 seconds: ink stroke, card hint and flipping, reduced motion, buttons per account, layout shift, wraps and overflow at 6 widths, 404. Needs :5192. Run after every phase. |
| `suite.sh phase6` | About 320 checks, about 80 seconds: every page and state at 5 widths in both themes (scroll, cut-off text, console errors, axe), keyboard only, focus ring and hidden focus, navbar focus, deck flash. Needs :5192. `PAGES=4` opens fewer pages at once. Run after every change. |
| `look5.mjs`, `frames5.mjs`, `nav5.mjs` | Screenshots of the landing page and 404 (`node look5.mjs home,flipped,homeIn,404,404In 375,1280 light,dark`); the hero as a strip of frames; where the navbar underline is over time. |
| `look4.mjs` | Screenshots of the dashboard, auth and account dialog: `node look4.mjs dash,auth,account 375,1280 light,dark`. |
| `look3.mjs` | Screenshots of My Cards and study: `node look3.mjs manage,study,result 375,1280 light,dark`. `OUT` names the sheet, `W` sets the thumbnail width. |
| `suite.sh phase2` | 105 checks, about 25 seconds: contrast of all painted text and field borders, 44px touch areas, text on the lines, Bangla font, error screens, lazy pages. Needs :5192. Run after every phase. |
| `detail.mjs` | Close-ups (`detail.png`) and menus, dialogs, toasts (`overlays.png`). Run after `phase2`. |
| `rules.mjs` | Tests `firestore.rules` in the Firestore emulator. Start it first: `java -jar ~/.cache/firebase/emulators/cloud-firestore-emulator-*.jar --host 127.0.0.1 --port 8099 --rules firestore.rules` |
| `audit.mjs` | The Phase 0 audit. Replaced by `phase2.mjs`. |
| `shots.mjs` | Screenshots, light and dark, into `$H/shots`, one contact sheet per width. `ONLY=320,768,1536` picks widths (default 375 and 1280). |
| `palette.mjs` | Contrast of the proposed colour tokens |
| `repro.mjs`, `repro-more.mjs` | The original bugs before Phase 1. Replaced by `phase1.mjs`. |

Set `BASE=http://127.0.0.1:5190` to run a script against the mock dev server, which uses React StrictMode. When a phase changes markup, update the selectors in the suites. A script error is not a pass.

Lint, unit tests and build can run at the same time. Start :5192 and :5191 yourself and stop only those two when done.

Lessons: **never run two suites at once.** On 24 Dec 2026 four parallel shards used up all memory and the system killed the owner's VS Code. `suite.sh` now runs one suite in three shards, closes pages after each check, and stops below 2.5 GB free. Also: check offline behaviour with the real Firestore SDK and the network blocked, because a mock hides it, and check `inert` content with Chrome's accessibility tree, because Playwright's `ariaSnapshot` ignores it.

If the folder is missing, rebuild it from this description.
