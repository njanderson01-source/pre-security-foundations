import type { Module } from "./types";
import { choice, done, text } from "./q";

export const m7: Module = {
  id: "attacks",
  title: "Attacks and Defenses",
  summary: "The CIA Triad, how cryptography protects data, and a first taste of both attacking and defending.",
  rooms: [
    {
      id: "cia-triad", thmCode: "theciatriad", title: "The CIA Triad", minutes: 20,
      summary: "Confidentiality, Integrity and Availability: the three things security protects, and how to think with them.",
      objectives: ["Define confidentiality, integrity and availability", "Classify incidents by the pillar they hurt", "Use the triad as a way of thinking"],
      tasks: [
        {
          id: "intro", title: "Introduction",
          body: `<p>You now know how computers, operating systems, software, networks and the web work. The big question for the rest of your journey is: <strong>what exactly are we protecting?</strong></p>
<p>Security people answer with a simple model called the <strong>CIA Triad</strong>. It has nothing to do with the intelligence agency. It stands for <strong>C</strong>onfidentiality, <strong>I</strong>ntegrity and <strong>A</strong>vailability. Almost every attack damages at least one of these, and every defence protects at least one.</p>`,
          questions: [done("I've read the introduction to the CIA Triad.")],
        },
        {
          id: "understanding", title: "Understanding the CIA Triad",
          body: `<ul>
<li><strong>Confidentiality</strong>: only authorised people can <em>see</em> the data. Threats: data breaches, someone reading your messages on public Wi-Fi, an employee snooping on records. Protections: encryption, access control (passwords, MFA, permissions), need-to-know.</li>
<li><strong>Integrity</strong>: the data is accurate and hasn't been <em>changed</em> without authorisation. Threats: an attacker altering a bank transfer amount, malware editing files, a tampered software download. Protections: hashes and digital signatures, permissions, audit logs, backups.</li>
<li><strong>Availability</strong>: the data and systems are <em>there when needed</em>. Threats: ransomware locking files, a DDoS flood, a power cut or disk failure. Protections: backups, redundancy (spare servers, RAID), DDoS protection, patching and capacity planning.</li>
</ul>
<p>The pillars can pull against each other. Locking a file so tightly that nobody can open it keeps it confidential but destroys its availability. Good security is about balance.</p>`,
          questions: [
            text("q1", "Which CIA pillar is about stopping unauthorised changes to data?", ["integrity"], "Is the data still correct?", "Integrity protects data from unauthorised changes."),
            text("q2", "Which CIA pillar is about keeping data away from people who should not see it?", ["confidentiality"], "Keeping secrets secret.", "Confidentiality."),
            text("q3", "Which CIA pillar is about systems and data being usable when people need them?", ["availability"], "Can you get to it?", "Availability."),
            text("q4", "If records can no longer be trusted because someone altered them, which pillar failed?", ["integrity"], "Trustworthy = unaltered.", "Integrity."),
            text("q5", "What name is used for confidentiality, integrity and availability together?", ["cia triad", "the cia triad", "cia", "cia triangle"], "Three letters + a word for a group of three.", "The CIA Triad."),
          ],
        },
        {
          id: "mindset", title: "The Security Mindset",
          lab: "cia-sort",
          body: `<p>The triad is most useful as a habit of mind. When you look at any system, ask three questions:</p>
<ol><li><strong>Who could see this</strong> who shouldn't? (Confidentiality)</li><li><strong>Who could change this</strong> who shouldn't, and would we notice? (Integrity)</li><li><strong>What would stop this working</strong>, and how would we recover? (Availability)</li></ol>
<p>Practise in the lab: sort each incident into the pillar it hurts <em>most</em>.</p>`,
          questions: [
            choice("q1", "Ransomware encrypts a hospital's patient files so doctors can't open them. Which pillar is hit hardest?", ["Confidentiality", "Integrity", "Availability"], 2, "Can the doctors use the data?", "The files are unusable, so availability is hit hardest. (Many ransomware gangs also steal data first, hurting confidentiality too.)"),
            choice("q2", "An attacker changes the price of an item in an online shop's database from $500 to $5. Which pillar is hit?", ["Confidentiality", "Integrity", "Availability"], 1, "Data was altered.", "Unauthorised modification is an integrity failure."),
            text("q3", "Asking 'who could see, change or break this?' about every system is called the security… what?", ["mindset", "security mindset"], "A way of thinking.", "It's the security mindset: the triad as a habit, not just definitions."),
          ],
        },
        {
          id: "conclusion", title: "Conclusion",
          body: `<p>Whenever you meet a new attack or defence from now on, ask which pillar it targets or protects. The next room looks at the main tool for confidentiality and integrity: <strong>cryptography</strong>.</p>`,
          questions: [done("I've finished the CIA Triad room.")],
        },
      ],
      recap: ["Confidentiality: only authorised people can see data (encryption, access control).", "Integrity: data isn't changed without authorisation (hashes, signatures, permissions, logs).", "Availability: systems and data are there when needed (backups, redundancy, DDoS protection).", "The pillars trade off against each other; use them as a mindset for every system."],
    },
    {
      id: "cryptography-concepts", thmCode: "cryptographyconcepts", title: "Cryptography Concepts", minutes: 30,
      summary: "Symmetric and asymmetric encryption, why HTTPS uses both, with a Caesar cipher lab and real browser cryptography.",
      objectives: ["Explain symmetric encryption and its key-sharing problem", "Explain public/private key pairs", "Describe how HTTPS combines both"],
      tasks: [
        {
          id: "intro", title: "Introduction",
          body: `<p>When you see the padlock in your browser, something must stop everyone between you and the website (your Wi-Fi, your ISP, routers across the world) from reading or changing your data. That something is <strong>cryptography</strong>: maths that scrambles data so only the right people can unscramble it.</p>
<p>Some vocabulary: <strong>plaintext</strong> is the readable message; <strong>ciphertext</strong> is the scrambled version; a <strong>cipher</strong> is the method; the <strong>key</strong> is the secret setting that controls it. <strong>Encryption</strong> turns plaintext into ciphertext; <strong>decryption</strong> reverses it. Good ciphers are public. Security comes from keeping the <em>key</em> secret.</p>`,
          questions: [done("Let's get started.")],
        },
        {
          id: "symmetric", title: "Hiding Information -  Symmetric Encryption",
          lab: "caesar",
          body: `<p>In <strong>symmetric encryption</strong>, the <em>same key</em> encrypts and decrypts. It's like a lockbox where both people have a copy of one key.</p>
<p>The oldest example is the <strong>Caesar cipher</strong>: shift every letter a fixed number of places along the alphabet. With key 3, A→D, B→E, … X→A, Y→B, Z→C. To decrypt, shift back by the same key. It's trivially breakable: there are only 25 possible keys, so an attacker just tries them all (a <strong>brute-force</strong> attack). The lab does exactly that.</p>
<p>Modern symmetric ciphers like <strong>AES</strong> work on the same principle (one shared secret key) but have so many possible keys (2<sup>128</sup> or more) that trying them all is impossible. AES is fast, so it encrypts nearly all the data you send and store.</p>
<p><strong>The catch:</strong> both sides need the same key. How do you get it to someone safely over a network full of eavesdroppers? That's the <strong>key distribution problem</strong>.</p>`,
          questions: [
            text("q1", "Using the Caesar cipher with a key of 4, what does SHIELD become? (Uppercase, no spaces.)", ["WLMIPH"], "Shift each letter forward 4: S→W, H→L…", "SHIELD shifted by 4 is WLMIPH."),
            text("q2", "Find the key and decode: TWXFUNMPN RB YXFNA", ["KNOWLEDGE IS POWER", "knowledge is power"], "Use the lab's brute-force view and look for real words.", "With key 9 it decodes to KNOWLEDGE IS POWER."),
            text("q3", "How many useful keys does the Caesar cipher have for the English alphabet?", ["25"], "A shift of 26 gets you back where you started.", "25 (a shift of 0 or 26 leaves the text unchanged), which is why brute force is instant.", { mode: "number" }),
          ],
        },
        {
          id: "asymmetric", title: "Sharing Keys Safely: Asymmetric Encryption",
          lab: "webcrypto",
          body: `<p><strong>Asymmetric encryption</strong> (public-key cryptography) uses a <em>pair</em> of mathematically linked keys:</p>
<ul><li>The <strong>public key</strong> can be shared with the whole world. Anything encrypted with it can only be decrypted by the matching private key.</li><li>The <strong>private key</strong> is kept secret by its owner and never shared.</li></ul>
<p>Think of a padlock: you can hand out open padlocks (public keys) to anyone. Anyone can snap one shut on a box, but only you have the key (private key) that opens it. So Alice can encrypt a message with <strong>Bob's public key</strong>, and only <strong>Bob's private key</strong> can decrypt it. They never had to share a secret in advance. This solves the key distribution problem. Well-known algorithms are <strong>RSA</strong> and elliptic-curve cryptography (ECC).</p>
<p>The same key pair also works in reverse for <strong>digital signatures</strong>: the owner signs with their private key, and anyone can check the signature with the public key. That proves who sent something and that it wasn't changed (integrity).</p>
<p><strong>HTTPS uses both.</strong> Asymmetric crypto is slow, so the TLS handshake uses it (plus the site's certificate) to verify the server and safely agree a fresh <em>symmetric</em> session key. Then fast symmetric encryption (like AES) protects all the actual data.</p>
<p>The lab uses your browser's built-in <strong>Web Crypto API</strong>, which is real cryptography, not a simulation. It generates an RSA key pair, encrypts with the public key and decrypts with the private key. It also shows AES encryption with a password and SHA-256 hashing.</p>`,
          questions: [
            text("q1", "In asymmetric encryption, which key stays secret?", ["private", "private key", "the private key"], "Not the one you share.", "The private key is never shared."),
            choice("q2", "Alice encrypts a message with Bob's public key. Only Bob's private key can decrypt it. True or false?", ["True", "False"], 0, "That's the whole point of the key pair.", "True: public key encrypts, matching private key decrypts."),
            text("q3", "What problem does asymmetric encryption solve that symmetric encryption can't?", ["key distribution", "key exchange", "key sharing", "sharing keys", "key distribution problem", "exchanging keys", "securely sharing keys"], "How do you get the shared key to the other person?", "It solves key distribution: no shared secret is needed in advance."),
            text("q4", "After the initial asymmetric exchange in HTTPS, which type of encryption protects the bulk data?", ["symmetric", "symmetric encryption", "aes"], "It's the fast one.", "Symmetric encryption (e.g. AES) handles the bulk data."),
            text("q5", "In the lab, hash the word hello (all lowercase) with SHA-256. What are the first 8 hex characters?", ["2cf24dba"], "Use the SHA-256 tool; capitalisation changes the whole hash.", "SHA-256(\"hello\") starts 2cf24dba. Try \"Hello\": a completely different hash (185f8db3…)."),
          ],
        },
        {
          id: "conclusion", title: "Conclusion",
          body: `<p>Cryptography mainly protects <strong>confidentiality</strong> (encryption) and <strong>integrity</strong> (hashes and signatures). Symmetric encryption is fast but needs a shared key; asymmetric encryption solves key sharing but is slow; real systems like HTTPS combine them.</p>
<p>Remember: <strong>hashing is not encryption</strong>. A hash is a one-way fingerprint and can't be "decrypted". Websites store password hashes, not passwords.</p>`,
          questions: [done("I've completed the room!")],
        },
      ],
      recap: ["Plaintext + key + cipher → ciphertext; keep keys secret, not the method.", "Symmetric (AES, Caesar): one shared key, fast, but needs safe key distribution.", "Asymmetric (RSA, ECC): public key encrypts or verifies, private key decrypts or signs; solves key distribution.", "HTTPS: asymmetric handshake + certificate → symmetric session key for bulk data. Hashes are one-way."],
    },
    {
      id: "become-a-hacker", thmCode: "becomeahacker", title: "Become a Hacker", minutes: 30,
      summary: "The ethical hacker's method: find weaknesses, then exploit one in a safe illustration.",
      objectives: ["Describe the phases of a penetration test", "Explain how testers find weaknesses", "Exploit and fix a simple access-control flaw (IDOR) in an illustration"],
      tasks: [
        {
          id: "what", title: "What Is Offensive Security?",
          body: `<p>Offensive security means attacking systems <strong>with permission</strong> to find weaknesses before criminals do. A professional engagement starts with a written agreement defining the <strong>scope</strong> (what's allowed) and the <strong>rules of engagement</strong>. Without authorisation, the same actions are a crime.</p>
<p>A typical penetration test follows phases:</p>
<ol><li><strong>Reconnaissance</strong>: gather information (domains, staff names, technologies used).</li><li><strong>Scanning and enumeration</strong>: discover live hosts, open ports, services, versions, hidden pages.</li><li><strong>Exploitation</strong>: use a weakness to gain access.</li><li><strong>Post-exploitation</strong>: see how far access reaches (privilege escalation, other systems), always within scope.</li><li><strong>Reporting</strong>: explain each finding, its risk and how to fix it. The report is what the client pays for.</li></ol>`,
          questions: [
            choice("q1", "What turns 'hacking' into legal, ethical penetration testing?", ["Using Linux", "Written permission with an agreed scope", "Working at night", "Not being caught"], 1, "Authorisation.", "Explicit, written authorisation and scope."),
            text("q2", "What is the final phase of a penetration test, where findings and fixes are written up?", ["reporting", "report", "the report"], "What the client receives.", "Reporting."),
          ],
        },
        {
          id: "finding", title: "Finding Weaknesses",
          lab: "dirscan",
          body: `<p>Most weaknesses fall into a few families:</p>
<ul><li><strong>Misconfigurations</strong>: default passwords, exposed admin panels, unnecessary open ports, public backups.</li><li><strong>Unpatched software</strong>: known bugs with public identifiers called <strong>CVEs</strong> (Common Vulnerabilities and Exposures), scored for severity with <strong>CVSS</strong> (0–10).</li><li><strong>Flawed logic in applications</strong>: missing access checks, trusting user input (injection).</li><li><strong>People</strong>: phishing and weak, reused passwords.</li></ul>
<p>Testers find them by enumerating everything: port scanners (like <code>nmap</code>) list services and versions, which are then checked against CVE databases, and directory scanners find hidden pages. Run the scan in the illustration again and read <em>all</em> the status codes, not just the 200s.</p>`,
          questions: [
            text("q1", "In the scan, which path returned 403 Forbidden?", ["/admin", "admin", "/admin/"], "Look for 403 in the results.", "/admin exists (it isn't a 404), but the server refused access. Still worth noting: it confirms an admin area exists."),
            text("q2", "What does CVE stand for?", ["common vulnerabilities and exposures"], "C… V… E…", "Common Vulnerabilities and Exposures: a public ID for each known vulnerability."),
          ],
        },
        {
          id: "exploiting", title: "Exploiting Weaknesses",
          lab: "idor",
          body: `<p>One of the most common real-world flaws is <strong>IDOR</strong>: <em>Insecure Direct Object Reference</em>, a type of <strong>broken access control</strong> (number one in the OWASP Top 10 list of web risks). The app lets you request an object by its ID, like <code>/api/orders/1043</code>, but never checks that the object belongs to <em>you</em>. Change the number and you see someone else's data.</p>
<p>The lab is an <strong>interactive illustration</strong>: a pretend shop that runs entirely inside this page, with made-up customers. You're logged in as <code>learner</code>.</p>
<ol><li>Load your own order (1043).</li><li>Change the ID to <strong>1042</strong> and load it.</li><li>Turn on "Apply the fix" (the server now checks ownership) and try again.</li></ol>`,
          questions: [
            text("q1", "Whose order did you see when you requested order 1042?", ["morgan"], "Change the ID in the lab and read the customer field.", "Order 1042 belongs to morgan. The app returned it without checking ownership: that's an IDOR."),
            text("q2", "With the fix applied, what HTTP status code does the pretend API return for order 1042?", ["403", "403 forbidden"], "The server now refuses: which 4xx?", "403 Forbidden: you're logged in, but it isn't yours."),
            text("q3", "What does IDOR stand for?", ["insecure direct object reference", "insecure direct object references"], "Insecure Direct …", "Insecure Direct Object Reference."),
          ],
        },
        {
          id: "next", title: "Where to Go From Here",
          body: `<p>To keep building offensive skills legally: practise on intentionally vulnerable labs and platforms built for learning (like TryHackMe and Hack The Box, OWASP Juice Shop, or PortSwigger's free Web Security Academy), and on bug bounty programmes whose rules explicitly allow testing.</p>
<p>If you stumble on a real vulnerability outside those, <strong>don't exploit it further</strong>. Report it through the organisation's security contact or <code>security.txt</code> file. That's <strong>responsible (coordinated) disclosure</strong>.</p>`,
          questions: [
            choice("q1", "You accidentally discover an IDOR on a real company's website. What should you do?", ["Download the data as proof", "Post it on social media", "Stop and report it privately through their security contact", "Try to get admin access"], 2, "Coordinated disclosure.", "Stop, don't access more data, and report it responsibly."),
          ],
        },
      ],
      recap: ["Ethical hacking requires written permission and a defined scope.", "Pentest phases: recon → scanning/enumeration → exploitation → post-exploitation → reporting.", "Weakness families: misconfiguration, unpatched software (CVEs/CVSS), logic flaws, people.", "IDOR = missing ownership check on object IDs (broken access control); fix it on the server (403)."],
    },
    {
      id: "become-a-defender", thmCode: "becomeadefender", title: "Become a Defender", minutes: 30,
      summary: "Know your environment, layer your defences, and practise with a firewall rule-set.",
      objectives: ["Explain prevent, detect, respond and defence in depth", "List what defenders need to know about their environment", "Write firewall rules that block an attacker"],
      tasks: [
        {
          id: "what", title: "What Is Defensive Security?",
          body: `<p>Defenders (the <strong>blue team</strong>) aim to <strong>prevent</strong> attacks, <strong>detect</strong> the ones that get through, <strong>respond</strong> to contain them and <strong>recover</strong> normal operations.</p>
<p>No single control is perfect, so defenders layer them: <strong>defence in depth</strong>. A phishing email might pass the spam filter, but MFA stops the stolen password working, endpoint protection blocks the malware, and the SIEM alerts on the odd login.</p>
<p>A widely used framework is the <strong>NIST Cybersecurity Framework (CSF) 2.0</strong>, which organises this work into six functions: <strong>Govern, Identify, Protect, Detect, Respond, Recover</strong>. (Version 2.0 added Govern in 2024.)</p>`,
          questions: [
            text("q1", "What is the term for layering several independent security controls?", ["defence in depth", "defense in depth", "layered security", "layered defence", "layered defense"], "Like a castle's walls, moat and guards.", "Defence in depth."),
            text("q2", "How many functions are in the NIST Cybersecurity Framework 2.0?", ["6", "six"], "Govern was added to the original five.", "Six: Govern, Identify, Protect, Detect, Respond, Recover.", { mode: "number" }),
          ],
        },
        {
          id: "environment", title: "Understanding Your Environment",
          body: `<p>You can't protect what you don't know you have. Defenders start by building a picture of their environment:</p>
<ul><li><strong>Asset inventory</strong>: every device, server, cloud service and application, and who owns it. Forgotten "shadow IT" is a favourite way in.</li><li><strong>Network map</strong>: how segments connect, where the internet-facing systems are, which firewalls sit between them.</li><li><strong>Data</strong>: where sensitive data lives and who can access it.</li><li><strong>Logging</strong>: which systems send logs to the SIEM. Missing logs mean blind spots.</li><li><strong>Baseline</strong>: what "normal" looks like (usual logins, traffic volumes), so the abnormal stands out.</li></ul>`,
          questions: [
            text("q1", "What is the list of all an organisation's devices, systems and applications called?", ["asset inventory", "an asset inventory", "inventory", "asset register"], "Asset …", "An asset inventory."),
            choice("q2", "Why do defenders record a 'baseline' of normal activity?", ["To slow the network", "So unusual activity stands out", "To replace backups", "To avoid patching"], 1, "Normal vs abnormal.", "Knowing what normal looks like makes anomalies detectable."),
          ],
        },
        {
          id: "defending", title: "Defending Your Environment",
          lab: "firewall",
          body: `<p>Core defences, mapped to the triad:</p>
<ul><li><strong>Patching</strong>: fix known vulnerabilities (CVEs) quickly.</li><li><strong>Strong authentication</strong>: unique passwords plus <strong>MFA</strong>; least privilege for every account.</li><li><strong>Firewalls and segmentation</strong>: only allow the traffic that's needed.</li><li><strong>Endpoint protection</strong> (antivirus/EDR) and <strong>monitoring</strong> (SIEM) to detect threats.</li><li><strong>Backups</strong>, kept offline or immutable, for recovery from ransomware.</li><li><strong>Security awareness</strong> training so people recognise phishing.</li></ul>
<p>In the lab (an interactive illustration, where the rules are evaluated for real against sample packets), the SIEM has flagged <code>203.0.113.9</code> as an attacker. Add a rule that <strong>denies all traffic from 203.0.113.9</strong> and move it <em>above</em> the allow rules (the first matching rule wins).</p>`,
          questions: [
            text("q1", "With the starting rules, how many of the six sample packets are allowed?", ["4", "four"], "Press Evaluate before changing anything.", "4: both HTTPS packets, HTTP and SSH from the admin subnet.", { mode: "number" }),
            text("q2", "After adding 'deny any from 203.0.113.9' at the top, how many sample packets are allowed?", ["3", "three"], "The attacker's HTTPS packet should now be denied.", "3: the attacker's HTTPS packet is now blocked before the allow rule sees it.", { mode: "number" }),
            choice("q3", "Why must the block rule go above 'allow tcp 443'?", ["Rules are sorted alphabetically", "The first matching rule wins", "Deny rules are ignored otherwise", "It doesn't matter"], 1, "Rule order.", "Firewalls typically apply the first rule that matches, so a broad allow above a specific deny wins."),
          ],
        },
        {
          id: "next", title: "Where to Go From Here",
          body: `<p>Blue-team skills grow with practice: read logs, learn a SIEM (free options include Splunk's free tier, the Elastic Stack and Wazuh), study how attacks look in the logs, and practise incident response on training platforms. Certifications like CompTIA Security+ are a common next step, and a SOC analyst role is a popular first job.</p>
<p>You've finished the path's fundamentals. Everything from here builds on computers, operating systems, software, networks, the web, and the CIA mindset.</p>`,
          questions: [done("I'm ready to defend!")],
        },
      ],
      recap: ["Defence = prevent, detect, respond, recover; layer controls (defence in depth).", "NIST CSF 2.0: Govern, Identify, Protect, Detect, Respond, Recover.", "Know your environment: assets, network map, data, logs, baseline.", "Firewall rules are checked in order and the first match wins: put specific denies above broad allows."],
    },
  ],
  rewind: {
    intro: "Topic Rewind: Attacks and Defenses.",
    questions: [
      choice("r1", "A DDoS attack takes a website offline. Which pillar?", ["Confidentiality", "Integrity", "Availability"], 2, "Can people use it?", "Availability."),
      text("r2", "In asymmetric encryption, which key do you share with everyone?", ["public", "public key", "the public key"], "Not private.", "The public key."),
      text("r3", "Which type of encryption uses the same key to encrypt and decrypt?", ["symmetric", "symmetric encryption"], "Same = sym…", "Symmetric."),
      text("r4", "What is the first phase of a penetration test?", ["reconnaissance", "recon", "information gathering"], "Gather information.", "Reconnaissance."),
      text("r5", "Which framework function was added in NIST CSF 2.0?", ["govern"], "It's about governance.", "Govern."),
      choice("r6", "Changing /orders/1043 to /orders/1042 shows another customer's order. This is…", ["SQL injection", "IDOR (broken access control)", "DDoS", "Phishing"], 1, "Direct object reference.", "IDOR."),
    ],
  },
};
