# Curriculum sources and verification (Pre-Security Foundations)

Verified on **2026-09-26** (America/Chicago). Checked by loading the official pages in headless Chrome, plus the public JSON endpoints those pages use. No login was needed.

## Sources
| Source | What it gave us | Status |
|---|---|---|
| https://tryhackme.com/path/outline/presecurity | Path page: "Pre Security" (NEW 2026), 7 modules, 31 rooms, ~19 h 10 m, module order, "Topic Rewind Recap" card on each module | Reachable, verified |
| `https://tryhackme.com/api/v2/path/outline?pathCode=presecurity` | Public JSON: module titles, room codes and titles, order, time estimates (`isNewlyPublished: true`, `rooms: 31`, `taskNo: 7`) | Reachable, verified (saved to `presec/tmp/outline.json`) |
| `https://tryhackme.com/api/v2/rooms/tasks?roomCode=<code>` (31 calls) | Task titles and question counts for each room | Reachable, verified (`presec/tmp/structure.txt`). **Used only for structure: no TryHackMe text was copied.** |
| Web search / blog posts | Background only. Older (2021–2025) posts describe the retired 5-module path | Not relied on |

## Official structure (all 31 rooms VERIFIED; task counts match the app 1:1)
1. **Introduction to Cyber Security**: Offensive Security Intro (3 tasks), Defensive Security Intro (3), Careers in Cyber (9)
2. **Computer Fundamentals**: Inside a Computer System (4), Computer Types (5), Client-Server Basics (4), Virtualisation Basics (5), Cloud Computing Fundamentals (4)
3. **Operating Systems Basics**: Operating Systems: Introduction (4), Windows Basics (4), Linux CLI Basics (4), Windows CLI Basics (4), Operating System Security (3)
4. **Software Basics**: Data Representation (4), Data Encoding (4), Python: Simple Demo (5), JavaScript: Simple Demo (6), Database SQL Basics (4)
5. **Network Fundamentals**: What is Networking? (5), Intro to LAN (5), OSI Model (10), Packets & Frames (6), Extending Your Network (6)
6. **How The Web Works**: DNS in Detail (5), HTTP in Detail (7), How Websites Work (5), Putting it all together (4)
7. **Attacks and Defenses**: The CIA Triad (4), Cryptography Concepts (4), Become a Hacker (4), Become a Defender (4)

Totals in the app: 148 tasks, 331 room questions, plus 41 Topic Rewind questions (5–6 per module) and 91 glossary terms.

### Notes and differences from the brief
- **Module order (needs NJ's decision):** The brief listed Intro → Network → Web → Computer → OS → Software → Attacks. The official 2026 path orders them Intro → Computer Fundamentals → OS Basics → Software Basics → Network Fundamentals → How The Web Works → Attacks and Defenses. The brief also said not to reorder modules beyond the official path, so **the app follows the official order**. Switching it is a one-line change to the `MODULES` array in `src/content/curriculum.ts`.
- **"Topic Rewind Recap":** It shows on each module page as a recap card, but the API doesn't list it as a room. The rooms in the brief's confirmed Computer Fundamentals list match the official list, with the Rewind as its sixth item. The app implements it as a module-level "Topic Rewind" quiz (in every module). Completing the module requires it.
- The room names use TryHackMe's spelling (for example "Virtualisation").

## Comparison with Kai 9000's `curriculum.js`
- **It didn't load:** there's a syntax error (a stray `]`) at about line 893, so the whole app failed to start.
- **Room lists:** only Computer Fundamentals matched the official list. The other modules used invented rooms, for example:
  - "The Security Mindset", "IP Addresses and Subnets", "Browsing the Web"
  - "Windows Fundamentals", "Linux Fundamentals", "The Command Line"
  - "What is Software?", "Installing and Updating"
  - "Common Threats", "Social Engineering"
- **Missing rooms:** 19 official rooms were missing, including:
  - Offensive and Defensive Security Intro
  - Intro to LAN, Extending Your Network, Putting it all together
  - OS Introduction, Windows CLI Basics, OS Security
  - Data Representation, Data Encoding, Python and JavaScript demos, SQL Basics
  - Cryptography Concepts, Become a Hacker, Become a Defender
- **Accuracy:** NIST CSF was given 5 functions (CSF 2.0 has 6, adding Govern). The content was also thin: 2–3 short tasks per room.
- **Decision:** everything was rewritten. A few of Kai's topic ideas were kept where they fit an official room (component matching, boot order, the subnet calculator, the DNS lookup, the request builder).

## Originality statement
All lesson text, questions, hints, recaps, scenarios (for example the pretend bank, bakery database, and SIEM events) and glossary entries are original writing for this app. The official API was used only for module, room, and task titles and counts. The app says it mirrors the structure of TryHackMe's path and is not affiliated with TryHackMe.

## Live facts used in questions (checked 2026-09-26)
- www.github.com CNAME → github.com
- gmail.com's lowest MX preference is 5
- dns.google → 8.8.8.8 / 8.8.4.4
- `_dmarc.google.com` has p=reject
- one.one.one.one → 1.1.1.1 / 1.0.0.1

These can change over time. If one does, update the accepted answers in `src/content/m6-web.ts` (the unit tests re-check every accepted answer).
