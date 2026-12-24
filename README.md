<h1 align="center">Kolom <span lang="bn">(কলম)</span></h1>
<p align="center"><em>Write it once. Remember it for the exam.</em><br/>A private flashcard desk for university students, open to any verified email.</p>

## About

Kolom is **one website** that combines **CSE-2340 Mini Project 5 (React SPA / UI)** and **Mini Project 6 (Firebase Auth + Firestore)**: one codebase, one repo, one Firebase project, one live URL. It evolves the earlier Secure Login Portal + Notes ("Campus Workspace") project and keeps its names (`auth`, `db`, `busy`/`error`/`notice`, `PrivateRoute`, `loadNotes`, `editingId`, the `notes` collection).

**Why "Kolom"?** *Kolom* (কলম) means "pen" in Bangla. Before apps, we wrote revision notes with a kolom. The visual identity ("Paper & Ink") is a scholar's desk: warm paper, ruled index cards with a red margin line, deep ink blue, and a fountain-pen nib.

### Notes are flashcards

The required `notes` collection is used as flashcards. The UI says "cards", "decks", "question", "answer"; the code and database keep the `notes` names.

| Firestore field | Meaning | Type |
|---|---|---|
| `title` | the **question** (front) | string, 1–200 |
| `content` | the **answer** (back) | string, 1–2000 |
| `deck` | subject / deck name (default `General`) | string, 1–40 |
| `userId` | owner's Firebase Auth UID | string |
| `createdAt` | `serverTimestamp()` | Timestamp |

Exactly one collection (`notes`). Study sessions live in React state only; nothing about progress is stored. Notes created before decks existed have no `deck`: the UI shows them under "General", and saving them writes a `deck`, so they pass the new rules.

## Screenshots

_Add screenshots here: landing, login, dashboard, My Cards (manage), study mode, dark theme, mobile._

## Features

**MP5 (SPA / UI)**
- Vite + React, `react-router-dom` nested routes inside a shared `AppLayout` (Navbar + Outlet + Footer)
- Landing page: a hero card you can flip, a nib that underlines the headline in ink, and one card shown being written, filed and studied
- Dashboard: one main "Study all" action, then your decks as piles whose thickness follows the card count, a line of numbers and the newest questions. Account details open from the user menu
- "My Cards" has Manage and Study tabs, kept in the address (`?tab=&deck=`)
  - Manage: the form with a live card preview beside the list on wide screens, and in a bottom sheet on smaller ones. Search, sort and deck filter in one toolbar. Ctrl/Cmd + Enter saves
  - Unsaved work: a half-written card survives switching tabs, and discarding a changed edit asks first
- Study mode fills the screen: flip the card, then "Got it" or "Review again" (it comes back before the end)
  - Buttons, keys (Space/Enter, ←, →, Esc) or, on a touch screen, a swipe right or left
  - Progress never moves backwards. Leaving a started session asks first, and you can pause it and come back while the page stays open
  - The result shows how many cards you knew first time, with the missed ones to retry
- Loading, empty and error states with "Try again"; a failed or offline load is never shown as an empty desk
- Paper & Ink design tokens in `src/index.css`, light and dark theme (light by default; your choice is saved in localStorage)
- Responsive from 320px, usable by keyboard alone, `prefers-reduced-motion` respected
- Pages other than the landing page are loaded separately, with an error screen if one fails to download
- shadcn/ui: Button, Input, Textarea, Label, Alert, AlertDialog, Dialog, Tabs, Select, Badge, Progress, Switch, Sheet, DropdownMenu, Tooltip, Skeleton, Separator, Sonner

**MP6 (Firebase)**
- Email/password and Google sign-in, open to any email address, format checked in the UI before any Firebase call
- Verification email on register, immediate sign-out, unverified users blocked at login (with "Resend verification email") and in `onAuthStateChanged`
- "Forgot password?" sends a reset link and gives the same answer whether or not the account exists
- Google sign-in applies the same verified-email check
- `PrivateRoute` waits for auth to resolve (refresh keeps you signed in); `PublicOnlyRoute` redirects signed-in users
- Firestore CRUD on `notes`, owner-only, enforced by production security rules

## Tech stack

Vite, React 19, react-router-dom, Tailwind CSS v4, shadcn/ui (Radix), Firebase Web SDK (modular), `motion`, `lucide-react`, `sonner`, self-hosted fonts (`@fontsource`: Fraunces, Inter, Hind Siliguri), Vitest.

## Routes

| Path | Access | Page |
|---|---|---|
| `/` | Public | Landing |
| `/login` | Public (signed-in → `/dashboard`) | Login |
| `/register` | Public (signed-in → `/dashboard`) | Register |
| `/dashboard` | Protected | Study desk overview |
| `/notes` | Protected | My Cards: manage + study |
| `*` | Public | 404 |

## Folder structure

```
src/
  firebase.js                 # auth, db, googleProvider + config validation
  main.jsx / App.jsx          # providers / routes (setup message if the Firebase values are missing)
  index.css                   # design tokens, paper materials, motion
  context/                    # AuthContext, ThemeContext
  lib/                        # cardsService, useCards, studySession, swipe, cardDraft, validators, ... (+ tests)
  components/
    layout/   routes/   common/   home/   auth/   cards/   study/   ui/ (shadcn)
  pages/                      # Home, Login, Register, Dashboard, Notes, NotFound
docs/                         # redesign plan and progress notes
firestore.rules  firebase.json  firestore.indexes.json  vercel.json
```

## Installation

```bash
npm install
cp .env.example .env     # then fill in the values
npm run dev
npm run lint
npm test                 # validators, study session, swipes, card drafts, name and date helpers
npm run build
npm run zip              # creates kolom-source.zip (no node_modules, dist, .env, .git)
```

## Environment variables

Copy `.env.example` to `.env` (never commit `.env`). Values are in Firebase Console → Project settings → Your apps → Web app config.

`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`

## Firebase setup

1. Authentication → Sign-in method: enable **Email/Password** and **Google**.
2. Authentication → Settings → Authorized domains: add your Vercel domain.
3. Firestore Database: create in **production mode**.
4. Optional: Authentication → Templates → set the sender/app name to "Kolom".
5. Deploy the rules: `firebase deploy --only firestore:rules` (or paste `firestore.rules` into the console).

### Firestore rules

See `firestore.rules`. Summary:
- `isVerified()`: signed in and `email_verified == true` (any email domain).
- Read/delete: verified **and** `resource.data.userId == request.auth.uid`.
- Create: `userId == auth.uid`, `createdAt == request.time`, valid card (exact field set, string sizes 200 / 2000 / 40).
- Update: owner only, `userId` and `createdAt` unchanged, still a valid card (so `deck` is required).
- Everything else is denied.

**Why the list query passes the rules:** Firestore rules are not filters. The app queries `where('userId', '==', uid)`, so every possible result satisfies `resource.data.userId == request.auth.uid`. A query without that filter would be rejected.

## Deployment

**Vercel (current target):** push to GitHub → import in Vercel → add all `VITE_FIREBASE_*` env vars → deploy (`vercel.json` provides the SPA rewrite) → `firebase deploy --only firestore:rules` → add the Vercel domain to Firebase Auth → Authorized domains.

## Testing checklist (live site)

1. Register with a mistyped address such as `you@gmail` → rejected in the UI.
2. Register with any real address (Gmail, university, anything) → verification email arrives.
3. Sign in before verifying → blocked, "Resend verification email" works.
4. Verify → sign in → refresh on `/dashboard` (still signed in).
5. Add cards in two decks → edit, cancel edit, delete.
6. Study a deck: flip, Got it, Review again, pause and come back, retry missed. On a phone, swipe the card both ways.
7. Firestore console: only `notes`, fields `title, content, deck, userId, createdAt`.
8. Sign out → open `/notes` directly → redirected to `/login`; Back button does not reopen private pages.
9. `/random` → 404.
10. Check mobile view (375px) and dark mode.
11. "Forgot password?" → the reset email arrives and the new password works.

## Links

- Live URL: https://kolom-pi.vercel.app/
- GitHub: https://github.com/Ifaz120/Kolom

## Author

Iftekhar Ahmed Ifaz (C253091) · CSE-2340 Software Development I · IIUC
