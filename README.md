# Pre-Security Foundations

A free, offline-capable PWA for learning the computer basics behind cyber security. It follows the structure of TryHackMe's Pre Security path (2026): 7 modules, 31 rooms, with tasks, questions, hints, recaps and a Topic Rewind for each module. All lesson text is original, and the app isn't affiliated with TryHackMe.

**Live:** https://pre-security-foundations.vercel.app

## Stack
- Vite + TypeScript, vanilla DOM, no framework.
- DOMPurify for sanitizing, sql.js for real SQLite in the browser.
- IndexedDB for storage.
- Strict CSP with no inline scripts (see `vercel.json`).
- The service worker is generated at build time by `vite.config.ts` from `sw.template.js`.

## Commands
```bash
export PATH=$HOME/.local/node22/bin:$PATH
npm ci
npm run dev          # local dev
npm test             # 102 unit tests (Vitest)
npm run build        # typecheck + build to dist/
npx playwright test  # E2E: S25 FE (412x915 touch), tablet, desktop, against a local preview
BASE_URL=https://pre-security-foundations.vercel.app npx playwright test                                   # E2E against live
BASE_URL=https://pre-security-foundations.vercel.app npx playwright test -c playwright.live.config.ts      # live learner walkthrough
npm audit
npx vercel deploy --prod   # Vercel Hobby project "pre-security-foundations"
```

## Layout
- `src/content/`: curriculum (`m1`–`m7`), glossary, types.
- `src/lib/`: answer checking, sanitizing, terminal (virtual filesystem, Linux, Windows), networking (subnet, DoH, HTTP), encoding, crypto, firewall, simulations, engine (progress, mastery, Leitner review), storage, backup, AI prompt URLs.
- `src/labs/`: 28 labs. Each is labelled `real`, `simulation` or `illustration`.
- `src/ui/`: router, views, question widget, AI buttons.
- `tests/unit`, `tests/e2e`, `tests/live`.
