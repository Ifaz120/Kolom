# Kolom redesign progress

**Status: Phase 0 done. Next: Phase 1 (bugs).** No source files have been changed yet.

New session: read `kolom_redesign_prompt.md`, then `docs/redesign-plan.md`, then this file. Work on one phase, update this file, stop. Never run git write commands. Bug numbers refer to the plan.

## Handoff notes (end of Phase 0)

- **Decisions:** the owner has not answered the 3 questions in plan section 7, so use the defaults: hover only lifts and tilts the hero card and a click flips it; the navbar is hidden during a study session; `db` stays in `firebase.js`. If the owner says otherwise, record it here.
- **Do first in Phase 1:** N1, N2 and N3 are the most serious finds that are not in the brief. N1 changes how bug 6 must be fixed.
- **Order that avoids rework:** move session and draft state into `Notes` first (bugs 4 and 5), because most study and form fixes depend on it.
- **Baseline to compare with:** lint clean, 13 tests pass, about 401 kB gzipped JavaScript.
- **Not committed yet:** `docs/` and `kolom_redesign_prompt.md`. The owner does all git. `kolom.zip` is also untracked and not ignored, so warn before `git add .`.
- **Port 5173** may be the owner's own dev server. Do not stop it.

## Phase 0: Audit and plan

- [x] Read all source, list and load skills
- [x] Run the app with a mock Firebase and reproduce the bugs
- [x] Own pass over every page: 16 more findings (N1–N16)
- [x] Write the plan and this file
- [ ] Owner's answers to the 3 questions in plan section 7 (defaults apply otherwise)

## Phase 1: Bugs

- [ ] Study: 2, 4, 13, R2, R3, R4, N3, N4, N5 (reducer in `lib/studySession.js` with tests)
- [ ] Card form: 5, 8, R5, R6
- [ ] Loading and saving: 6, N1, N2, N11
- [ ] Layout: 3, 10, 11, 12, N6, N8, N9
- [ ] Hero, hover, shadows: 1, 9, R1
- [ ] Navigation: 7, 14
- [ ] Auth and setup: R7, R8, N10, N16
- [ ] Every bug re-tested in the browser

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
| `repro.mjs` | Bugs 1 to 14 (its check for 7 fails on a wrong click target; use the one in `repro-more.mjs`) |
| `repro-more.mjs` | Bugs 3 and 7 again, R1 to R8, N3 to N5 (needs :5191 too) |
| `audit.mjs` | Contrast, touch targets, fonts, N1, N2, N6, N8, N10 (needs :5191 too) |
| `shots.mjs` | Screenshots at 375 and 1280, light and dark, into `$H/shots` |
| `palette.mjs` | Contrast of the proposed colour tokens |

The scripts select elements as they are today (for example `button.perspective` for the study card), so update the selectors when a fix changes the markup. A script error is not a pass.

Lessons: open about 3 pages at a time (dev mode with many pages times out), and check offline behaviour with the real Firestore SDK and the network blocked, because a mock hides it.

If the folder is missing, rebuild it from this description.
