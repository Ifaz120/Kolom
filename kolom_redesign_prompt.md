# Kolom: UI/UX upgrade and bug-fix pass

Act as a senior product designer and senior frontend engineer. Kolom (কলম) is my live flashcard app for university students (https://kolom-pi.vercel.app). It works, but it has real bugs and the UI feels flat. Fix the bugs, then make it look and feel like a crafted product I can put in my portfolio.

Stack: Vite, React 19 (JavaScript), React Router 7, Tailwind CSS 4, shadcn/ui, `motion`, Firebase Auth + Firestore, Vitest, oxlint.

## 1. Rules

1. **Never run git write commands** (`add`, `commit`, `push`, `checkout`, `reset`, `stash`). I do all git myself. `git status` and `git diff` are fine. At the end of each phase, list the changed files and suggest one commit message, with no co-author line.
2. **This extends a graded university project.** Keep:
   - the single `notes` collection with exactly these fields: `title`, `content`, `deck`, `userId`, `createdAt`
   - `firestore.rules` as it is
   - `.ac.bd`-only access, email verification, the protected routes and all current routes
   - the names `auth`, `db`, `isAcBd`, `domainHelp`, `busy`/`error`/`notice`, `PrivateRoute`, `loadNotes`, `editingId`
3. Study progress stays in React state. Don't save it to Firestore or localStorage. localStorage holds only the theme.
4. No new UI library, no TypeScript migration, no rewrite. Ask before adding any dependency.
5. Never print, edit or commit `.env`. Don't deploy anything.
6. No invented content: no fake testimonials, user counts or statistics.
7. Work one phase at a time. **Stop after each phase and wait for my "continue".**

## 2. Skills

Before planning, list the skills actually available to you in this session. Then use the relevant ones by invoking them, not just by mentioning them:

- `/web-design-engineer`: visual direction, layout, typography, component design
- `/apple-design`: motion, springs, gestures, materials, touch feedback
- any other installed skill for frontend design, UI polish, accessibility, animation, React or browser testing

Tell me which skills you will use in which phase. If one I named isn't installed, say so and continue. If skills disagree, this file wins, then `/web-design-engineer` for how it looks and `/apple-design` for how it moves.

## 3. Bugs to fix

I had the app reviewed on the current code. The **Confirmed** ones were reproduced in a browser with test data. Reproduce each bug, fix the cause, then re-test.

### Confirmed

| # | Bug | Where | Expected |
|---|---|---|---|
| 1 | On a phone, the first tap on the hero card does nothing. On desktop, clicking flips it back to the question. Hover and focus set `flipped` to true, then click toggles it to false. | `HeroCardStack.jsx` | One tap always flips. Hover works only for a real mouse, and hover, focus and click don't fight. |
| 2 | After clicking the flashcard to flip it, the ← and → keys do nothing, because the key handler ignores events from any `button` and the card itself is a focused button. | `StudyTab.jsx` | Arrow keys work after flipping by mouse, touch or keyboard. Space/Enter must still flip only once. |
| 3 | At 375px, a long deck name or a long unbroken word makes the page scroll sideways (426px too wide on `/notes`, 86px on `/dashboard`). | `CardList.jsx`, `DeckTile.jsx`, dashboard grids | No sideways scroll at 320px or wider. Check `min-w-0`, `minmax(0,1fr)` and `overflow-wrap:anywhere`. |
| 4 | Switching Study → Manage → Study destroys the study session. | `Notes.jsx`, `StudyTab.jsx` | The session is still there when I return. |
| 5 | Switching Manage → Study → Manage erases a half-written card. | `Notes.jsx`, `CardForm.jsx` | The draft survives. |
| 6 | When Firestore fails, My Cards still says "Your desk is empty" and "0 cards". The dashboard shows zeros and empty "Your decks" and "Recently added" headings. This looks like lost data. | `Notes.jsx`, `Dashboard.jsx`, `useCards.js` | A proper error state with a **Try again** button, and no false zeros or empty state. |
| 7 | Opening a page from a scrolled page keeps the old scroll position. | `AppLayout.jsx` | New pages start at the top and Back restores position. Changing `?tab` or `?deck` must not jump. |
| 8 | "Manage" on a deck opens the form with the deck set to "General". | `CardForm.jsx`, `Notes.jsx` | The form defaults to the active deck, and keeps the last used deck after adding a card. |
| 9 | Dark mode uses the light theme's shadows on anything with the `shadow-paper` or `shadow-lift` utility, because `@theme inline` bakes the values in. | `index.css` | Shadows follow the theme everywhere. |
| 10 | The "y" in the "My Cards" heading is cut off at the bottom. | `PageHeading.jsx` | Descenders are fully visible. |
| 11 | Long deck names in card badges are cut on both sides with no "…". | `CardItem.jsx`, `badge.jsx` | Cut at the end only, with an ellipsis and the full name available. |
| 12 | The "Verified" badge in the dashboard stat tile is cut off at 375px. | `Dashboard.jsx`, `SummaryCard.jsx` | Solved by removing that tile (section 5). |
| 13 | Long answers scroll inside a box inside the card. The last line is sliced in half, and on a phone the sticky buttons cover the text. | `Flashcard.jsx`, `StudyTab.jsx` | Long answers are easy to read and scroll, with a clear "more below" cue, and nothing is covered. |
| 14 | Every page has the same browser tab title. | all pages | A title per page, such as "My Cards · Kolom". |

### Found by reading the code (check first)

- The "no sticky hover on touch" rule for `.hover-lift` is in `@layer base`, so the version in `@layer components` overrides it.
- `aria-label` on the hero card and flashcard buttons replaces their content, so screen readers never hear the question or answer. The scroll area is also inside a `<button>`, so the keyboard can't scroll it.
- `Esc` ends a study session instantly with no confirmation, so progress is easily lost.
- "Review again" adds the card to the queue, so the total grows and the progress bar can move backwards. Show progress in a way that never goes back.
- Pressing Edit on a card discards an unsaved draft without warning.
- `window.scrollTo({ behavior: 'smooth' })` ignores reduced-motion settings.
- If the account is created but the verification email fails, the user sees a general error, and trying again says the email is already in use. Tell them to sign in and resend the email.
- `missingConfigKeys` is exported but never used. Without env values the app may show a blank page. Show a clear setup message.

Then do your own pass over every page and state, and add what you find to the list.

## 4. Design direction

**Keep the "Paper & Ink" idea and take it further.** The identity is a student's desk: ruled index cards, a red margin line, blue ink, a fountain-pen nib and the কলম wordmark. Don't swap it for a generic SaaS look, purple gradients, glass panels everywhere or a different brand.

What is weak today:

- Pages are the same white rounded box repeated. Stat tiles, feature cards and account rows all carry equal weight.
- Ruled lines run behind forms, buttons and small tiles, so they read as noise and don't line up with the text.
- On desktop, `/notes` has a big empty area to the right of the form.
- The landing page goes flat after the hero.
- Dark mode is only an inverted light mode, with weak separation between surfaces.

What I want:

- **A clear material system.** Desk (background), paper (cards), ink (text and actions). Use ruled paper only where something really is an index card, with text sitting on the lines. Forms, stats and settings get a quieter surface.
- **Strong hierarchy.** One dominant element per page, more contrast in type size, and varied section layouts.
- **One signature moment:** ink being drawn by the nib. Use it in the landing hero and in one small reward, such as finishing a session. Keep everything else calm.
- **Physical motion.** Cards have weight. Use interruptible springs, instant press feedback, and movement that shows where things came from. Animate only `transform` and `opacity` where possible. Fully respect `prefers-reduced-motion`.
- **Real dark mode.** "Night desk under a lamp": layered dark surfaces, readable ruled lines, tuned ink and margin colours.
- **Good Bangla.** Bangla questions and answers must render in the Bangla font with comfortable line height.

Put colours, type scale, spacing, radii, shadows and motion timings in tokens in `index.css`, and use them everywhere.

## 5. Page by page

**Landing `/`**
- Make the hero memorable: headline, one clear main button and an index card people want to flip.
- Replace the plain "How it works" columns and the 2×2 feature grid with something that shows the product, for example one card being written, filed into a deck, then studied.
- Tighten the page so every section earns its place.

**Login and Register**
- Keep the split layout and make the paper panel more refined. Give mobile some brand character too.
- Add **Forgot password** using Firebase `sendPasswordResetEmail`, only for `.ac.bd` emails, with a neutral message that doesn't reveal whether an account exists.
- Show password rules and errors next to the field, and move focus to the first invalid field.

**Dashboard**
- Make "what do I study now?" the focus: the main study action and the decks come first.
- Remove the "Account: Verified" stat tile. Present the remaining numbers as one compact strip.
- Move account details (email, user ID, provider, status) into the user menu or a small dialog. They must stay reachable on mobile.
- Greet people sensibly when their email starts with a student ID such as `c253091`. Use `displayName` if there is one.
- Deck tiles should feel like real stacks, with thickness hinting at the card count.

**My Cards: Manage**
- Desktop: use the empty space. Two columns, with a sticky form that has a live index-card preview and the card list beside it.
- Mobile: the list comes first, and the form opens from a clear "Write a card" button.
- Search, sort and deck filter become one tidy toolbar. Many decks should scroll or collapse instead of wrapping over several rows.
- Ctrl/Cmd + Enter saves a card. After saving, focus returns to the question field.

**My Cards: Study** (the most important screen)
- Focus mode during a session: hide the page heading and tabs so the card owns the screen, with progress and exit always visible.
- Touch: swipe right for "Got it" and left for "Review again" after flipping. The card follows the finger, shows the result while dragging and springs back if released early. Vertical scrolling must still work, and the buttons stay.
- Keep the keyboard shortcuts, and ask before ending a session that has progress.
- Make the result screen a satisfying finish with clear next steps.

**Everywhere:** loading, empty, error, disabled, hover, pressed and focus states, plus the navbar, mobile menu, dialogs, toasts, footer and 404 page.

## 6. Phases

**Phase 0: Audit and plan (no source changes).** Read the code, list the skills, run the app, reproduce the bugs. Create `docs/redesign-plan.md` (bug list, design tokens, a short layout idea per page) and `docs/redesign-progress.md` (a checklist, so a new session can resume after I clear the context). Show me a summary and stop.

**Phase 1: Bugs.** Fix everything in section 3 without redesigning. Add Vitest tests for logic you extract, such as the study queue and progress.

**Phase 2: Foundations.** Tokens, typography, surfaces, dark mode, shared components, navbar and footer.

**Phase 3: Study mode and My Cards.**

**Phase 4: Dashboard, Login and Register.**

**Phase 5: Landing page and 404.**

**Phase 6: Final check.** Test everything in section 7, remove dead code, update the README where behaviour changed.

At the start of a new session, read both docs files first. Update the progress file at the end of every phase.

## 7. Done means

- `npm run lint`, `npm test` and `npm run build` pass after every phase.
- Checked in a real browser at 320, 375, 768, 1280 and 1536px, in light and dark. Look at the screenshots yourself and fix what looks off before showing me.
- Tested with: no cards, one card, 50+ cards, a 200-character question, a 2000-character answer, a 40-character deck name, a long unbroken word, Bangla text, and a failed network request.
- For signed-in pages, ask me to sign in, or use a temporary local mock of Firebase. Never weaken the auth code to test, and remove any mock afterwards.
- No sideways scroll, no cut-off text, no console errors.
- Full keyboard use, visible focus, WCAG AA contrast, touch targets of at least 44px.
- The production JavaScript doesn't grow noticeably. Lazy-load pages where it helps.

If you can't verify something, say so instead of claiming it works.

**Start with Phase 0 now.**