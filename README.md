# Event2Nite

This is a Vite + React project using Firebase for authentication and Firestore for data storage.

## Install dependencies

```bash
npm install
```

## Start development server

```bash
npm run dev
```

## Build for production

```bash
npm run build
```

## Lint the code

```bash
npm run lint
```

## Project structure
- `src/` contains all source code
- `src/components/` contains React components
- `src/auth/` contains authentication context and helpers

## Notes
- Firestore collections: `users`, `events`, `userLikes`.
- User documents are created automatically on login if missing.
