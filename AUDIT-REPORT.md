# Audit report: Pre-Security Foundations v1.0.0

- **Date:** 2026-09-26 (CT)
- **Live site:** https://pre-security-foundations.vercel.app (Vercel Hobby, project `pre-security-foundations`, nothing paid enabled)
- **Code:** `/workspace/presec/app` (git). Vite 8 + TypeScript, no UI framework.
- **Runtime dependencies:** DOMPurify, sql.js, and @fontsource Inter / Inter Tight.

## 1. Verdict
**Ready to ship for personal learning use.** Every check below passes: 102 unit tests, 70 end-to-end runs (5 skipped by design) against both the local build and the live site, and the live walkthrough. `npm audit` reports 0 vulnerabilities. The known limitations are listed in §7 and are also stated in the app.

## 2. Tests
| Suite | Count | Result |
|---|---|---|
| Unit (Vitest): answer validation, Linux + Windows terminal, subnet/DNS/HTTP helpers, encoding + crypto, engine/state, storage + backup/restore, AI prompt URLs, content integrity (every accepted answer passes the validator; ids; lab registry; glossary links), lab logic (firewall, sims, password, TCP arithmetic, OSI, SQL answers via real sql.js) | 102 | 102 pass |
| E2E (Playwright, real Chrome): 27 specs × 3 projects: **S25 FE 412×915 touch**, tablet 820×1180 touch, desktop 1366×800 | 81 | 76 pass, 5 skipped by design (keyboard-only on desktop, touch-target on mobile, screenshots on the S25 FE project) |
| The same E2E suite against the **live** URL (`BASE_URL=…`) | 81 | 76 pass, 5 skipped |
| Live learner walkthrough (`tests/live/walkthrough.spec.ts`, S25 FE, real Grok/Kimi, real DNS) | 1 (17 steps) | pass |
| axe-core accessibility scan (dark + light, several pages) | in the E2E suite | 0 violations |

Live walkthrough steps, all verified:
- open the app on a fresh state
- DNS in Detail: a wrong answer is rejected, the hint is shown, then a right answer (a case variant) is accepted
- terminal: `pwd`, `mkdir`, `cd`, `echo >`, `cat`, `grep -c`
- real DNS-over-HTTPS lookup: one.one.one.one → 1.1.1.1
- finish a room and see the recap
- reload: progress kept (1/31)
- download a backup, reset (0/31), restore (1/31)
- full reload while offline: progress and labs still work
- Ask Grok opened grok.com/?q=… with the prompt shown on the page
- Ask Kimi opened kimi.com with the prompt already in its editor
- the prompt is also on the clipboard

## 3. Security review
| Area | Finding |
|---|---|
| **CSP** (live headers checked with curl) | `default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self'; connect-src 'self'` plus six named HTTPS hosts; `object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'; upgrade-insecure-requests`. No inline scripts or styles, no `unsafe-inline`, no `unsafe-eval`. `wasm-unsafe-eval` is needed only for sql.js WebAssembly. |
| Other headers | nosniff, `Referrer-Policy: no-referrer`, Permissions-Policy (camera, microphone, geolocation, payment and usb all off), XFO DENY, HSTS 2y, COOP `same-origin-allow-popups` |
| HTML rendering | Lesson HTML reaches the DOM only through `htmlToFragment`, which uses DOMPurify with a strict tag and attribute allow-list (no img, style, script, forms, iframes or `data-*`). Links are limited to `https:` or `#` and get `rel="noopener noreferrer"`. The HTML-injection lab's "unsafe" side still goes through DOMPurify with a formatting-only tag list, so its XSS example is shown but never runs. No `eval`, `new Function` or `document.write`. The one `innerHTML` assignment is on an inert `<template>` after sanitising. |
| Learner input | Always rendered with `textContent` or DOM text nodes (terminal, answers, SQL results, HTTP responses, DNS data). `escapeHtml` is unit-tested. |
| Backup import | 2 MB size cap, JSON parse guard, format and version check, schema validation of every field. Keys must match a regex, and `__proto__`, `constructor` and `prototype` are rejected (prototype-pollution guard). A SHA-256 checksum over canonical JSON is required, and a preview and confirmation come before anything is replaced. The checksum catches damage or accidental edits; it is **not** tamper-proof against a deliberate attacker, which doesn't matter for a single-user local app. |
| Storage | IndexedDB, falling back to memory with a visible warning. Damaged saved data is copied to a `corrupt-<ts>` key and never silently overwritten. Saves happen on the next tick after every answer and again on `visibilitychange`/`pagehide`. |
| Network | The HTTP lab only calls allow-listed HTTPS hosts (checked in code **and** by the CSP). Browser-forbidden headers are refused with an explanation. CORS failures are explained honestly. DoH goes straight from the browser to Cloudflare/Google; no app server is involved. |
| AI buttons | They build a URL only (no keys, no server calls). The prompt is length-capped (≤4000 characters) and URL-encoded. `window.opener` is set to null straight after opening. The only data shared is the room, task and question text, plus the learner's typed answer if present. |
| Service worker | Versioned cache `presec-<content hash>`. Old caches are deleted on activate. Cross-origin requests are never cached. Only successful same-origin (`basic`) responses are stored. Updates wait for the learner to click "Update now". |
| Secrets | None in the repo or bundle. The `.env.local` token file created by `vercel link` was deleted, and `.vercelignore` excludes `.env*`. |

## 4. Dependency scan
`npm audit` found 0 vulnerabilities (prod and dev), run 2026-09-26. There are four runtime dependencies. Everything else is dev-only (Vite, Vitest, Playwright, TypeScript, axe, jsdom, fake-indexeddb).

## 5. Code review: issues found and fixed during this build
- Kai 9000's build never started: a syntax error in `curriculum.js`. The terminal also produced `//home` paths, NIST CSF was out of date, and 19 official rooms were missing. Everything was rewritten.
- The service worker's first install called `clients.claim()`, which reloaded the page mid-session. It now reloads only after the learner chooses "Update now".
- Offline, lazy-loaded lab chunks failed when the server sent `Vary`. The cache lookups now use `ignoreVary`, which is safe because the file names are content-hashed.
- Progress saves were delayed 250 ms, so a very quick reload could lose the last answer. Saves are now coalesced into the next tick.
- After a reset or restore, the settings page pulled the learner back if they had already moved on. That is fixed.

## 6. Accessibility, mobile and PWA
- **Accessibility:**
  - WCAG AA contrast in dark and light themes (axe clean).
  - Skip link, visible focus rings, and focus moves to each new page's heading.
  - Labelled controls, `aria-expanded` task accordions, and `role=status`/`alert` for feedback.
  - Reduced motion follows the OS setting, with a manual switch.
  - Touch targets are at least 44 px (tested on the S25 FE project).
- **Mobile:** no horizontal overflow at 412 px on any room. There's a bottom navigation bar, and the terminal has touch keys (Tab completion, ↑/↓ history) and quick-command chips.
- **PWA:** manifest (standalone, 192/512/maskable icons) and service worker. Tested offline: full reload, lessons, terminal and SQL all work.

## 7. Known limitations (stated in the app)
- The terminal is a real in-browser shell over a virtual filesystem. It isn't a Linux kernel, and its filesystem resets when the page reloads. `ping`, `ssh` and similar commands explain why a browser can't run them.
- The Windows CLI is a labelled **simulation** (cmd/PowerShell basics over a virtual drive). There's no fake Windows desktop.
- The OSI/TCP/packet explainers, firewall, SIEM, IDOR, directory scan and the pretend bank are labelled **interactive illustrations or simulations**.
- The Python/JavaScript rooms are read-and-predict: there's no code runner. SQL is real (SQLite in WebAssembly).
- The HTTP lab can only read responses from CORS-enabled servers. example.com is included on purpose to show a CORS block.
- Ask Grok and Ask Kimi depend on those sites keeping their current URL formats (`grok.com/?q=`, `kimi.com/_prefill_chat?prefill_prompt=`). Grok asks "Send this message?" before sending. If either format breaks, the prompt is still on the clipboard.
- Progress lives in one browser only. Moving it to another device means using backup/restore.

## 8. Recolor (2026-09-26, NJ's chosen first-draft palette)
- **Dark theme (default):** deep slate #141b21, white text, warm-grey secondary text (#c4c1b8 / #aeaba1), dividers #313637 / #484b49 and control borders #88857a.
- **Accents:** terracotta #dc9074 with dark #141b21 text (6.9:1) for primary buttons, links, focus and highlights; sage #95ad9b (7.2:1) for correct answers and progress; rose #f4919f plus ✗ icon and text for errors.
- **Light theme (optional):** white background, text #1e2a33, terracotta darkened to #a4502f (white text 5.6:1), links #9a4a2b, sage #3f6b4c, errors #b0223a.
- #b0cae5 is not used. The manifest, meta theme-color and icons now use #141b21.
- axe finds no WCAG A/AA violations in either theme, across 15 pages plus the answer states (wrong, hint, correct, progress). All 57 manual contrast pairs pass AA.
- The service worker cache moved from presec-6a6a3f991d36 to presec-c65ee959891a, and the old cache is deleted on activate (verified live).

## 9. Final palette (2026-09-27, approved by NJ, live)
Replaces §8 and every intermediate palette (terracotta #D85A4F / teal #1D7369 / navy #051529 / silver #D1D5DB / white rounds were previews only and are gone).
- **Exactly five colours, no tints, shades, opacity or transparency:** Slate Gray #708090 · Deep Navy #0F172A · Bright Teal #0EA5A4 · Cool Silver #CBD5E1 · Off-White #F8FAFC. The hex check over styles, UI, index.html, the manifest and the icon finds only these five.
- **Contrast pairs:**
  - Normal text uses only navy on off-white (17.1), navy on silver (12.0) and navy on teal (5.9). The terminal prompt is teal on navy, also 5.9.
  - Navy on slate (4.4) is used only for the header brand, which is 19px bold and so counts as large text.
  - Slate on off-white (3.9) is used for non-text borders.
  - Never used for text: off-white on slate (3.9), off-white on teal (2.9), slate on silver (2.7), teal on silver (2.0), silver on off-white (1.4), slate on teal (1.3).
- **Wrong vs correct answers:** there is no red. Wrong is a navy banner with off-white "✗ Not quite" text; correct is a teal banner with navy "✓ Correct" text.
- **Icon:** navy background, teal shield, silver outline, navy check.
- **Manifest and meta tags:** `theme_color` and meta theme-color are #708090 (the slate header); `background_color` is #CBD5E1.
- **Tests:**
  - `palette.spec.ts` audits every visible text, background and border colour, plus any opacity, across 13 screens in both themes.
  - Local: 102 of 102 unit tests pass, and Playwright is 78 passed / 9 skipped, including axe in both themes at every size.
  - Live: the same Playwright suite gives 78 passed / 9 skipped, and the walkthrough passes.
- **Deploy:** master b1d02cc (merge of 8605b71), app version 1.1.0, SW cache presec-d76665aedc8b.
- **Known exceptions:**
  - The number-systems lab colour swatch shows whatever colour the learner enters. That is content, not UI.
  - Chrome draws native checkbox and radio ticks itself, using accent-color teal.
