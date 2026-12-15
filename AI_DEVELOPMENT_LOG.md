# AI Development Log: Campus Workspace (MP5 + MP6)

## Task understanding
MP5 and MP6 are one combined project: a single React SPA (one repo, one Firebase project, one deployment). MP5 covers routing, layout, reusable components, shadcn/ui and responsive design. MP6 covers Firebase Authentication (email/password + Google, `.ac.bd` only, verified emails only) and a single Firestore collection `notes` secured by rules. The earlier Secure Login Portal + Notes project is the base; its names (`auth`, `db`, `isAcBd`, `domainHelp`, `busy`, `error`, `notice`, `editingId`, `loadNotes`) were kept.

## AI assistance used
Claude Code (Anthropic) read the project brief and generated the scaffold, components, auth flows, Firestore service, security rules and documentation. I reviewed the result and supplied the Firebase project configuration myself. No keys or credentials were shared with the AI beyond what was needed to run the app.

## Implementation decisions
- **Vite + React (JSX), Tailwind v4, shadcn/ui** configured with the `@/` alias (`jsconfig.json` + `vite.config.js`, `"tsx": false`).
- **Auth guard (`lib/authGuard.js`)**: `AuthContext` signs out unverified/non-ac.bd users, but `createUserWithEmailAndPassword` and `signInWithEmailAndPassword` briefly produce exactly such a user. Flows hold a guard so the context does not sign them out mid-flow (which would break `sendEmailVerification` and the "Resend" button). Flows release the guard after signing out themselves.
- **No premature redirects**: `PrivateRoute`/`PublicOnlyRoute` render `FullPageLoader` while `loading`, so refresh does not log valid users out.
- **Redirect after login** is done by `PublicOnlyRoute` once the context has the user (using `location.state.from`), which avoids a race between `navigate()` and context updates.
- **Fresh token after login**: `user.reload()` + `getIdToken(true)` so the `email_verified` claim used by Firestore rules is current.
- **Notes**: client-side sort by `createdAt` (null-safe) to avoid a composite index; `updateDoc` touches only `title` and `content`.
- **Rules** follow the brief (verified + ac.bd + ownership, field whitelist, `createdAt == request.time`).
- **Deployment target is Vercel** (`vercel.json` SPA rewrite); `firebase.json` only holds the Firestore rules config and rules are deployed with the Firebase CLI.
- Firebase and vendor code are split into separate chunks to avoid the large-chunk build warning.

## Testing performed
- `npm run build` and `npm run lint` pass with no warnings.
- `isAcBd` checked against accepted (`student@iiuc.ac.bd`, `x@ugrad.iiuc.ac.bd`, `x@ac.bd`) and rejected (`x@gmail.com`, `x@fakeac.bd`, `x@ac.bd.com`, `x@iiuc.ac.bd.evil.com`) addresses.
- Headless-Chrome screenshots at 1280 px and 375 px of `/`, `/login`, `/register`, `/dashboard`, and an unknown path; `/dashboard` redirected to `/login` when signed out.
- Live Firebase flows (register, verify, login, notes CRUD, rules) must be tested on the deployed site with real Firebase config; see the checklist in `README.md`.

## One error investigated and fixed
`npx shadcn add` generated components that imported `cn` from an unrelated npm package named `cn` and did not create `src/lib/utils.js` or the theme CSS variables. Investigation: the build/imports pointed at `"cn"` and `src/lib` did not exist. Fix: removed the stray `cn` package, added `src/lib/utils.js` (`clsx` + `tailwind-merge`), repointed the imports to `@/lib/utils`, installed `class-variance-authority` and `tw-animate-css`, and wrote the theme variables in `src/index.css`.

## Personal reflection
> **TODO (write this yourself):** what you learned, what was difficult, what you would do differently, and how you verified the AI's output.
