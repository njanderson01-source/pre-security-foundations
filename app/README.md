# App

The Pre-Security Foundations web app lives in this folder. See the [root README](../README.md) for what it is, how to run it, and how it was built.

## Commands

```bash
npm ci
npm run dev          # local dev server
npm test             # unit tests (Vitest)
npm run build        # typecheck + production build to dist/
npx playwright test  # end-to-end tests against a local preview
```

## Layout

- `src/content/`: curriculum (`m1`–`m7`), glossary, types
- `src/lib/`: answer checking, sanitizing, terminals, networking, encoding, crypto, progress, storage, backup, AI prompt URLs
- `src/labs/`: hands-on labs, each labelled `real`, `simulation`, or `illustration`
- `src/ui/`: router, views, questions, AI buttons
- `tests/unit`, `tests/e2e`, `tests/live`
