# Pre-Security Foundations

A free, offline-capable web course on the computer basics behind cyber security: computers, operating systems, software, networks, the web, and how they are attacked and defended.

## Why I built it

I am learning AI evaluation and human-AI interaction by building real study tools, not by reading about them. This course is one of those tools: a structured path I can actually use, with lessons, questions, and labs I can check myself.

## What it does

- Walks through 7 modules and 31 rooms, with tasks, questions, hints, and a recap at the end of each room.
- Adds a short Topic Rewind quiz at the end of each module.
- Includes 28 labs, each labelled as a real tool, a simulation, or an illustration. Examples: a Linux practice terminal, a Windows command-prompt simulation, real DNS-over-HTTPS lookups, a subnet calculator, an HTTP request builder, and SQLite in the browser.
- Saves progress in the browser (IndexedDB). There is no account and no app server.
- Lets you download a backup, reset, and restore progress.
- Keeps missed questions on a spaced-review list.
- Includes a searchable glossary.
- Works offline after the first visit (installable PWA).
- Offers Ask Grok and Ask Kimi buttons that open those sites with the current question pre-filled. The app does not use API keys.

Curriculum outline inspired by the topics in TryHackMe's Pre-Security path; all lesson text is original. Not affiliated with or endorsed by TryHackMe. See [CURRICULUM-SOURCES.md](CURRICULUM-SOURCES.md).

## Live demo

https://pre-security-foundations.vercel.app

![Home screen of Pre-Security Foundations](screenshots/01-home.png)

## Run locally

You need Node.js 22 or newer.

```bash
cd app
npm ci
npm run dev
```

Then open the local URL Vite prints (usually http://localhost:5173).

Production build and preview:

```bash
cd app
npm run build
npm run preview
```

## Tech stack

- Vite and TypeScript, vanilla DOM, no UI framework
- DOMPurify for HTML sanitising
- sql.js (SQLite in WebAssembly) for the SQL lab
- IndexedDB for progress
- Inter and Inter Tight fonts via Fontsource
- Vitest for unit tests, Playwright for end-to-end tests
- Deployed as a static site (the live demo is on Vercel)

## Project status

Working learning project / MVP. Lessons, quizzes, labs, offline support, and backup/restore work. Known limits are stated in the app: the terminals are in-browser practice shells, the Windows desktop is not simulated, Python and JavaScript rooms are read-and-predict, and progress stays in one browser unless you use backup/restore.

## How it was built

Built by NJ Anderson with Alpha1, an AI agent on the Grok Bot platform, plus Cursor coding agents. NJ scoped, directed, tested, and reviewed the work.

## License

MIT. See [LICENSE](LICENSE). Copyright (c) 2026 NJ Anderson.

Third-party components keep their own licenses:

- Inter and Inter Tight: SIL Open Font License 1.1
- DOMPurify: MPL-2.0 OR Apache-2.0
- sql.js: MIT

## Verification

From `app/`:

```bash
npm ci
npm test
npm run typecheck
npm run build
npx playwright test
```

On this pass, `npm test` reported 10 files and 102 tests passed. `npm run typecheck` and `npm run build` succeeded. `npx playwright test` reported 78 passed and 9 skipped (viewport-specific cases).
