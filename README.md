# Campus Workspace

A single React single-page application (one codebase, one Firebase project, one live URL) that combines **MP5 (React SPA / UI)** and **MP6 (Firebase Authentication + Cloud Firestore)** for CSE-2340 Software Development I at IIUC. It extends the earlier *Secure Login Portal + Notes* project: the same `auth`, `db`, `isAcBd`, `domainHelp`, `busy`/`error`/`notice` states, `editingId` and `loadNotes` ideas now live in a structured, routed app.

Only verified institutional (`.ac.bd`, including subdomains such as `ugrad.iiuc.ac.bd`) accounts can sign in and keep private notes.

## Features

**MP5: SPA / UI**
- Vite + React with React Router: `/`, `/login`, `/register`, `/dashboard`, `/notes`, `*`
- Shared `AppLayout` (Navbar + `<Outlet/>` + Footer) for every page
- `NavLink` active state (colour + underline + `aria-current="page"`), mobile hamburger using a shadcn `Sheet`
- Reusable components driven by props and state: `PageHeading`, `SummaryCard`, `NoteForm`, `NoteItem`, `NoteList`, `EmptyState`, `AuthCard`, `FullPageLoader`
- shadcn/ui: Button, Card, Input, Label, Textarea, Alert, AlertDialog, Badge, Sheet, Skeleton, Separator, Sonner
- Responsive (375 / 768 / 1280 px), loading skeletons, empty and error states, toasts
- SPA rewrite for Vercel (`vercel.json`)

**MP6: Firebase**
- Config from `VITE_FIREBASE_*` env vars, validated at startup; `firebase.js` exports `auth`, `db`, `googleProvider`
- `.ac.bd` validation (including subdomains) in the UI before any Firebase call
- Register → verification email → sign-out; unverified users cannot log in (resend button provided)
- Google sign-in with the same checks (`.ac.bd` + `emailVerified`)
- `AuthContext` with `onAuthStateChanged`; no redirect while auth is loading (refresh keeps you signed in)
- `PrivateRoute` / `PublicOnlyRoute`; sign out blocks private pages
- Firestore: exactly one collection `notes` with `title`, `content`, `userId`, `createdAt`; create / list / edit / delete restricted to the owner
- Production `firestore.rules`; no passwords or tokens are stored by the app

## Tech stack
Vite · React 19 · React Router · Tailwind CSS v4 · shadcn/ui (JSX) · Firebase Web SDK (modular) · Sonner · lucide-react

## Routes

| Path | Access | Page |
|---|---|---|
| `/` | Public | Landing |
| `/login` | Public only | Login |
| `/register` | Public only | Register |
| `/dashboard` | Protected | Overview |
| `/notes` | Protected | Notes CRUD |
| `*` | Public | 404 |

## Folder structure
```
src/
  firebase.js, main.jsx, App.jsx
  context/AuthContext.jsx
  lib/            validators, authErrors, authGuard, notesService, useGoogleSignIn, format, utils
  components/     layout/, routes/, ui/ (shadcn), AuthCard, NoteForm, NoteItem, NoteList, ...
  pages/          Home, Login, Register, Dashboard, Notes, NotFound
vercel.json, firebase.json (Firestore rules only), firestore.rules, firestore.indexes.json, .firebaserc, .env.example
```

## Installation
```bash
npm install
cp .env.example .env     # then fill in the values
npm run dev
```

## Environment variables
Copy `.env.example` to `.env`. Find the values in **Firebase Console → Project settings → General → Your apps → Web app → SDK setup and configuration**.

`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`.
`.env` is gitignored. Never commit it.

## Firebase configuration
1. Create a Firebase project and register a **Web app**.
2. **Authentication → Sign-in method**: enable **Email/Password** and **Google**.
3. **Authentication → Settings → Authorized domains**: add your Vercel domain (e.g. `your-app.vercel.app`, and any custom domain). Without it, Google sign-in and verification links fail.
4. **Firestore Database**: create the database in **production mode**.
5. Optional: customise the verification email template under Authentication → Templates.
6. Put your project id in `.firebaserc`.

## Firestore rules
See `firestore.rules`.

- `isInstitutional()` requires a signed-in user whose token has `email_verified == true` and an email on `ac.bd` or a subdomain.
- `validNote()` allows only the fields `title`, `content`, `userId`, `createdAt`, with non-empty strings of ≤100 / ≤5000 characters.
- **read/delete**: owner only (`resource.data.userId == request.auth.uid`).
- **create**: `userId` must equal the caller's uid and `createdAt` must equal `request.time` (server timestamp).
- **update**: owner only; `userId` and `createdAt` cannot change.
- Everything else is denied.

The list query `where('userId', '==', uid)` passes the rules because Firestore checks that every document the query could return satisfies the rule, and the query constraint guarantees `userId == request.auth.uid`. Results are sorted on the client, so no composite index is needed.

## Deployment

The site is deployed on **Vercel**; Firebase is used only for Auth and Firestore (`firebase.json` contains just the Firestore rules config).

1. **Push the repo** to GitHub and import it in Vercel (Framework preset: Vite; build command `npm run build`; output directory `dist`). `vercel.json` rewrites every path to `/index.html`, so direct loads and refreshes of `/login`, `/dashboard`, `/notes` and unknown paths work.
2. **Environment variables**: in Vercel → Project → Settings → Environment Variables, add all six values from your local `.env` (`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`) for Production (and Preview if wanted). `.env` is not uploaded. Redeploy after changing them.
3. **Authorized domain**: in Firebase Console → Authentication → Settings → Authorized domains, add the Vercel domain.
4. **Deploy the Firestore rules** with the Firebase CLI (Vercel does not do this):
   ```bash
   firebase login
   firebase deploy --only firestore:rules
   ```

## Testing checklist (on the deployed site)
- [ ] Register with a gmail address → rejected in the UI
- [ ] Register with an `@iiuc.ac.bd` address → verification email arrives
- [ ] Log in before verifying → blocked; "Resend verification email" works
- [ ] Verify → log in → lands on `/dashboard`
- [ ] Refresh on `/dashboard` → still signed in
- [ ] Create, edit, cancel edit and delete notes
- [ ] Firestore Console shows only `notes` with 4 fields
- [ ] Sign out → visiting `/notes` redirects to `/login`; Back button does not reveal private pages
- [ ] `/some-random-url` shows the 404 page; direct loads of `/login`, `/dashboard`, `/notes` work
- [ ] Check mobile view (375 px)

## Packaging
`npm run zip` creates `campus-workspace-source.zip` from tracked/unignored files (no `node_modules`, `dist`, `.env`, `.firebase`, `.git`).

## Links
- Live URL: _add after deploying_
- GitHub: _add repository URL_
