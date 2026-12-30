# Curriculum sources

Curriculum outline inspired by the topics in TryHackMe's Pre-Security path; all lesson text is original. Not affiliated with or endorsed by TryHackMe.

The public path outline was used only to match module titles, room titles, order, and approximate length. Lesson text, questions, hints, recaps, labs, and glossary entries were written for this app. Scraped page captures are not kept in this repository.

## Structure used by the app

Seven modules, 31 rooms, in this order:

1. **Introduction to Cyber Security**: Offensive Security Intro, Defensive Security Intro, Careers in Cyber
2. **Computer Fundamentals**: Inside a Computer System, Computer Types, Client-Server Basics, Virtualisation Basics, Cloud Computing Fundamentals
3. **Operating Systems Basics**: Operating Systems: Introduction, Windows Basics, Linux CLI Basics, Windows CLI Basics, Operating System Security
4. **Software Basics**: Data Representation, Data Encoding, Python: Simple Demo, JavaScript: Simple Demo, Database SQL Basics
5. **Network Fundamentals**: What is Networking?, Intro to LAN, OSI Model, Packets & Frames, Extending Your Network
6. **How The Web Works**: DNS in Detail, HTTP in Detail, How Websites Work, Putting it all together
7. **Attacks and Defenses**: The CIA Triad, Cryptography Concepts, Become a Hacker, Become a Defender

Each module also has a short Topic Rewind quiz. Totals in the app: 148 tasks, 331 room questions, 41 Topic Rewind questions, and 91 glossary terms.

Room titles follow the public path's spelling (for example "Virtualisation").

## Live facts used in questions

These were checked on 2026-09-26 and can change:

- www.github.com CNAME → github.com
- gmail.com's lowest MX preference is 5
- dns.google → 8.8.8.8 / 8.8.4.4
- `_dmarc.google.com` has p=reject
- one.one.one.one → 1.1.1.1 / 1.0.0.1

If one of these changes, update the accepted answers in `app/src/content/m6-web.ts`. The unit tests re-check every accepted answer.
