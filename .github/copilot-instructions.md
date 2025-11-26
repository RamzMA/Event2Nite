# Copilot Instructions
## Overview
- Vite + React 19 SPA using React Router (see `src/App.jsx`) and wrapped by `AuthProvider` in `src/main.jsx`.
- Firebase powers auth, Firestore, Storage, Analytics; configure once in `src/firebase.js` and reuse exports.
## Firebase & Data
- Auth persistence is forced to `browserLocalPersistence`; prefer `useAuth()` over direct `getAuth()` when inside components.
- Firestore collections in use: `events`, `adminPriv`, `users`, `userLikes`; admin flags live in both `adminPriv` (email allowlist) and `users.isAdmin`.
- `events` docs may carry `name/title`, `description`, `date` (Timestamp), `address`, `organiser`, `genre/type`, `attendees`, `managerId`, `permitted`, `imageUrl`.
- Treat `permitted`: `true` = published, `false` = pending/denied queue, `null` appears only in manager view; admin approval currently queries `false` only.
## Routing & Pages
- Routes live in `src/App.jsx`; keep new screens under feature folders (e.g., `src/registerPage/`, `src/eventDetails/`).
- `/admin` uses `ProtectedRoute`, which re-queries `adminPriv` on auth change; hand new admin checks through that collection.
- Manager flows include `/managerportal` (email/password admin login), `/manager-events` (manager dashboard), and `/create-event` (create/edit via `?id=<doc>`).
## Manager & Approval Flow
- `EventCreationPage` builds payloads with combined date+time, stores owner ids, uploads optional images to Storage, and sets `permitted: null`.
- `managerEvents/managerEvents.jsx` subscribes to the manager’s own events with `onSnapshot`; status dots derive from `permitted`.
- `components/EventsApproval.jsx` lists items where `permitted === false` and batches approve/deny with a 5s undo buffer; mimic that pattern for additional admin actions.
- When editing, `eventCreationPage.jsx` verifies `managerId === currentUser.uid`; preserve this authorization guard for any future edit endpoints.
## Search & Listings
- Public listings use `EventsList.jsx` + `EventsFilterBar.jsx`; filters expect shape `{sort, category}` with defaults and lowercase categories.
- `SearchPage` preloads up to 200 permitted events, drives both results and autocomplete from the cached array; reuse its filtering helpers for consistency.
- Date rendering usually wraps Firestore Timestamps via helper conversions (see `EventsList.jsx`, `detailsPage.jsx`); guard for plain JS Date strings when hydrating.
## Auth & Navigation
- Wrap components needing auth state with `useAuth()`; the context exposes `user`, `loading`, and `logout()` already tied to Firebase signOut.
- `UserMenu.jsx` double-checks admin status through `adminPriv`; update both it and `ProtectedRoute` whenever admin gating changes.
- Nav buttons fall back to login/register when `user` is falsy; redirect patterns always use React Router’s `useNavigate`.
## Tooling & Scripts
- Install/run with `npm install`, `npm run dev`, `npm run build`, `npm run lint`; no automated tests yet.
- Seed Firestore via `node src/scripts/seedEvents.js`; the repo is ESM (`"type": "module"`), so ES imports just work.
- Vite config lives in `vite.config.js`; adjust aliases or env handling there.
## Conventions & Gotchas
- Components colocate styles as plain CSS files; prefer keeping JSX lean and reuse shared components in `src/components/`.
- Guard Firebase calls for missing docs; most components log errors to console—follow suit and surface user-friendly messages where appropriate.
- Keep auth checks on protected pages; unauthenticated managers should redirect to `/login` before issuing Firestore queries.
- Assets such as placeholders/dividers sit in `src/assets/`; import them rather than referencing public paths.
