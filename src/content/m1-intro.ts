import type { Module } from "./types";
import { choice, done, text } from "./q";

export const m1: Module = {
  id: "intro",
  title: "Introduction to Cyber Security",
  summary: "What attackers and defenders actually do, and the careers you can build on each side.",
  rooms: [
    {
      id: "offensive-security-intro", thmCode: "offensivesecurityintro", title: "Offensive Security Intro", minutes: 15,
      summary: "Think like an attacker (legally) and find a hidden page on a pretend bank website.",
      objectives: ["Explain what offensive security is and why companies pay for it", "Describe what a directory-discovery tool does", "Know the difference between an ethical hacker and a criminal"],
      tasks: [
        {
          id: "what", title: "What is Offensive Security?",
          body: `<p><strong>Offensive security</strong> means testing a system the way an attacker would: looking for mistakes, weak settings and software bugs, then proving they can be abused. The goal is not to cause harm. The goal is to find the holes <em>before</em> a criminal does, so they can be fixed.</p>
<p>A useful comparison is a locksmith hired by a shop owner. The locksmith tries to pick the locks, checks whether the back window closes properly, and writes a report. They use the same skills a burglar would, but with <strong>permission</strong> and for the owner's benefit.</p>
<p>That permission is the whole difference. Breaking into a computer you don't own or haven't been authorised to test is a crime in almost every country (for example under the U.S. Computer Fraud and Abuse Act or the UK Computer Misuse Act). Ethical hackers work under a written agreement that says exactly what they may test and when.</p>
<h3>Why it matters</h3>
<p>Defenders can only fix weaknesses they know about. Offensive testing turns "we think we're secure" into evidence: "here is exactly how someone got in, and here is how to stop it."</p>`,
          questions: [
            choice("q1", "Which option describes deliberately acting like a hacker to find weaknesses in a system you're allowed to test?", ["Offensive security", "Defensive security", "Social media marketing", "Data entry"], 0, "Attack to improve defence.", "Offensive security simulates an attacker's actions (with permission) to discover vulnerabilities."),
            text("q2", "What single thing separates an ethical hacker from a criminal who uses the same techniques?", ["permission", "authorisation", "authorization", "consent", "written permission"], "Think about the locksmith hired by the shop owner.", "Ethical hackers have explicit, usually written, permission (authorisation) defining what they may test."),
          ],
        },
        {
          id: "first-hack", title: "Hacking your first machine",
          lab: "dirscan",
          body: `<p>Websites often have pages that aren't linked from the menu: admin panels, test pages, old backups. Hiding a page is <em>not</em> the same as protecting it. If the page doesn't check who you are, anyone who guesses the address can open it.</p>
<p>Attackers and testers use <strong>directory discovery</strong> tools (well-known ones include <code>gobuster</code>, <code>dirb</code> and <code>ffuf</code>) to guess those addresses automatically. The tool takes a <strong>wordlist</strong> of common names like <code>admin</code>, <code>backup</code> or <code>login</code> and requests each one. The web server's reply code gives the answer away: <code>404 Not Found</code> means nothing is there, while <code>200 OK</code> or a redirect means a page exists.</p>
<p>Below is an <strong>interactive illustration</strong>. It runs against a pretend bank site that exists only inside this page (no real requests are sent), but the logic is exactly what a real tool does: try each word, look at the status code, report the hits.</p>
<ol><li>Run the scan and look at which paths return <code>200</code>.</li><li>Open the hidden page it finds.</li><li>Notice that it lets you move money without logging in. That's the vulnerability.</li></ol>`,
          questions: [
            text("q1", "Which hidden page path did the scan discover on the pretend bank site?", ["/bank-transfer", "bank-transfer", "/bank-transfer/"], "Run the scan in the lab and look for the line with status 200 that isn't the home page.", "The scan found /bank-transfer, an unlinked page that performed transfers without checking who you are."),
            text("q2", "What HTTP status code tells a directory scanner that nothing exists at a path?", ["404", "404 not found"], "It's the famous 'Not Found' error.", "404 Not Found means the server has nothing at that address; 200 OK means it does.", { mode: "plain" }),
            choice("q3", "What was the real security problem with the hidden page?", ["It had a long address", "It didn't check whether the visitor was logged in and allowed to use it", "It used HTTPS", "It was written in HTML"], 1, "Hiding isn't protecting.", "The flaw is missing access control: the page trusted anyone who found it. Obscurity is not security."),
          ],
        },
        {
          id: "careers", title: "Careers in cyber security",
          body: `<p>How do people become penetration testers (hired to break in) or security analysts (paid to catch attackers)? Almost always the same way: pick an area that interests you, learn the fundamentals, and practise regularly on legal, hands-on labs.</p>
<p>This path is those fundamentals. You'll learn how computers, operating systems, software, networks and the web work. That's what attackers abuse and what defenders protect. A little every day beats a lot once a month.</p>
<p>The next two rooms show the defensive side of the job and the range of careers available.</p>`,
          questions: [done("I'm ready for the next room.")],
        },
      ],
      recap: ["Offensive security = testing like an attacker, with permission, to find and fix weaknesses.", "Permission (authorisation) is what makes hacking ethical and legal.", "Directory discovery tools guess hidden paths from a wordlist and read the status codes (200 = exists, 404 = not found).", "Hiding a page is not protecting it: real access control checks who you are."],
    },
    {
      id: "defensive-security-intro", thmCode: "defensivesecurityintro", title: "Defensive Security Intro", minutes: 25,
      summary: "Meet the blue team: SOCs, threat intelligence, incident response, forensics and malware analysis.",
      objectives: ["Describe what a SOC does", "Expand DFIR and explain each part", "Triage a simple security alert"],
      tasks: [
        {
          id: "intro", title: "Introduction to Defensive Security",
          body: `<p>Offensive security asks "how could someone break in?" <strong>Defensive security</strong> asks "how do we stop them, notice them, and recover if they get in?" It has two big jobs:</p>
<ul><li><strong>Prevent</strong> intrusions: patching software, configuring firewalls, training staff, controlling who can access what.</li><li><strong>Detect and respond</strong> to intrusions that happen anyway: watching logs and alerts, investigating, containing the damage and cleaning up.</li></ul>
<p>In the industry, attackers-for-hire are often called the <strong>red team</strong> and defenders the <strong>blue team</strong>. (When the two work closely together to improve detection, that's sometimes called "purple teaming".)</p>
<p>Everyday defensive work includes user security awareness training, keeping an <strong>asset inventory</strong> (you can't protect a laptop you don't know exists), patching, firewalls, intrusion detection and prevention systems (IDS/IPS), and clear policies.</p>`,
          questions: [text("q1", "Which colour of team focuses on defensive security?", ["blue", "blue team"], "Red attacks, ___ defends.", "The blue team defends; the red team plays the attacker.")],
        },
        {
          id: "areas", title: "Areas of Defensive Security",
          body: `<h3>Security Operations Center (SOC)</h3>
<p>A <strong>SOC</strong> is a team that watches an organisation's networks and systems for malicious activity, usually around the clock. SOC analysts look for vulnerabilities, policy violations (like someone uploading company files to a personal cloud drive), unauthorised activity (like a login from an unusual country at 3 a.m.) and intrusions.</p>
<p><strong>Threat intelligence</strong> supports the SOC. It's information about who is likely to attack you, what they want and how they operate. It's gathered from logs, public reports and industry sharing groups, then turned into actions (for example, blocking known-bad IP addresses).</p>
<h3>Digital Forensics and Incident Response (DFIR)</h3>
<ul><li><strong>Digital forensics</strong> applies scientific methods to digital evidence: what happened, when, and how. Investigators examine disk images, memory, logs and network traffic.</li><li><strong>Incident response</strong> is the organised process of handling a breach: preparation, detection and analysis, containment, eradication and recovery, and lessons learned.</li><li><strong>Malware analysis</strong> studies malicious software. <em>Static analysis</em> inspects it without running it, and <em>dynamic analysis</em> runs it in an isolated lab to watch what it does.</li></ul>
<p>Common malware types: <strong>viruses</strong> attach to other programs, <strong>trojans</strong> pretend to be something useful, and <strong>ransomware</strong> encrypts your files and demands payment for the key.</p>`,
          questions: [
            text("q1", "What do we call a team that monitors an organisation's network and systems for malicious events?", ["security operations center", "security operations centre", "soc", "a soc"], "Three words, abbreviated as three letters.", "A Security Operations Center (SOC) monitors for and responds to security events."),
            text("q2", "What does DFIR stand for?", ["digital forensics and incident response", "digital forensics & incident response", "digital forensic and incident response"], "Digital F... and I... R...", "DFIR = Digital Forensics and Incident Response."),
            text("q3", "Which kind of malware encrypts your files and demands payment to get them back?", ["ransomware"], "The attacker holds your data for ransom.", "Ransomware encrypts data and demands a ransom, usually in cryptocurrency."),
          ],
        },
        {
          id: "practical", title: "Practical Example of Defensive Security",
          lab: "siem",
          body: `<p>Imagine you're a SOC analyst at a small bank. The bank uses a <strong>SIEM</strong> (Security Information and Event Management) system, which collects logs from servers, firewalls and laptops into one place and raises an <strong>alert</strong> when a rule matches something suspicious.</p>
<p>Many alerts turn out to be harmless (a <em>false positive</em>). The analyst's job is <strong>triage</strong>: look at the evidence, decide what's real, and act on it.</p>
<p>The lab below is an <strong>interactive illustration</strong> of a SIEM dashboard with made-up events. Read the alerts, find the one that shows an attack, check the source IP address, and escalate it by blocking that IP on the firewall.</p>`,
          questions: [
            text("q1", "Which source IP address was behind the real attack in the SIEM lab?", ["198.51.100.23"], "Look for many failed logins followed by a success from the same address.", "198.51.100.23 made dozens of failed logins and then one success: a password-guessing attack that worked."),
            choice("q2", "An alert that looks suspicious but turns out to be harmless is called a…", ["true positive", "false positive", "false negative", "zero-day"], 1, "It 'positively' alerted, but it was 'false'.", "A false positive is an alert that fires on harmless activity. A false negative is a real attack that raised no alert, which is worse."),
          ],
        },
      ],
      recap: ["Defensive security = prevent intrusions + detect and respond to the ones that happen.", "A SOC monitors systems and investigates alerts; threat intelligence tells it what to look for.", "DFIR = Digital Forensics and Incident Response; malware analysis can be static or dynamic.", "A SIEM gathers logs in one place and raises alerts that analysts triage."],
    },
    {
      id: "careers-in-cyber", thmCode: "careersincyber", title: "Careers in Cyber", minutes: 30,
      summary: "A tour of seven common cyber security roles and what a day in each looks like.",
      objectives: ["Describe seven common security roles", "Match everyday tasks to the right role", "Pick a role to aim for first"],
      tasks: [
        {
          id: "intro", title: "Introduction",
          body: `<p>Cyber security has lots of different jobs, and you don't need to be a programmer for most of them. Organisations of every size need people who understand how technology can fail and how to protect it. The field is also always changing, so curiosity and steady learning matter more than a particular degree.</p>
<p>Roles roughly split into <strong>defensive</strong> (analysts, engineers, responders, forensics), <strong>offensive</strong> (penetration testers, red teamers) and <strong>specialist</strong> jobs (like malware analysis, or governance, risk and compliance). Newer areas are growing fast too, such as securing and evaluating AI systems. Every one of them builds on the fundamentals in this path.</p>`,
          questions: [done("Let's explore the roles.")],
        },
        { id: "analyst", title: "Security Analyst", body: `<p><strong>Security analysts</strong> watch over an organisation's systems and data. They review alerts and logs, investigate anything unusual, and recommend improvements to the engineers who build defences. Many people start their careers as a SOC analyst (often "Tier 1"), triaging alerts.</p><p><strong>Typical tasks:</strong> reviewing SIEM alerts, writing short incident notes, checking whether a suspicious email is phishing, tracking vulnerabilities until they're fixed.</p><p><strong>Good fit if:</strong> you like puzzles, patterns and clear written explanations.</p>`, questions: [done("I've read about security analysts.")] },
        { id: "engineer", title: "Security Engineer", body: `<p><strong>Security engineers</strong> design, build and maintain the controls that stop attacks: firewalls, secure network designs, identity and access systems, logging pipelines and automated security checks in software builds.</p><p><strong>Typical tasks:</strong> hardening servers, setting up multi-factor authentication, automating patching, writing scripts, reviewing designs for weak spots.</p><p><strong>Good fit if:</strong> you enjoy building things and making them reliable.</p>`, questions: [done("I've read about security engineers.")] },
        { id: "responder", title: "Incident Responder", body: `<p><strong>Incident responders</strong> step in while an attack is happening. They contain it (for example by isolating infected machines), work out how far it spread, remove the attacker and restore normal service. They also write incident response plans before anything goes wrong, and run lessons-learned reviews afterwards.</p><p><strong>Good fit if:</strong> you stay calm under pressure and like fast problem-solving.</p>`, questions: [done("I've read about incident responders.")] },
        { id: "forensics", title: "Digital Forensics Examiner", body: `<p><strong>Digital forensics examiners</strong> are the detectives. They collect and analyse digital evidence (disk images, phone data, memory, logs) in a way that preserves its integrity (the "chain of custody"), so it can stand up in court or in an internal investigation.</p><p>In law enforcement they help solve crimes. In companies they work out exactly what happened during a breach and which data was affected.</p><p><strong>Good fit if:</strong> you're patient, precise and love detail.</p>`, questions: [done("I've read about forensics examiners.")] },
        { id: "malware", title: "Malware Analyst", body: `<p><strong>Malware analysts</strong> take suspicious programs apart to learn what they do: which files they touch, which servers they contact, how they hide and spread. Because malware usually arrives as compiled machine code, part of the job is <strong>reverse engineering</strong>: turning it back into something humans can read.</p><p>Their findings become detection rules and warnings for other defenders.</p><p><strong>Good fit if:</strong> you like understanding how things work at a deep level.</p>`, questions: [done("I've read about malware analysts.")] },
        { id: "pentester", title: "Penetration Tester", body: `<p><strong>Penetration testers</strong> ("pentesters" or ethical hackers) are hired to find and exploit vulnerabilities in systems, networks, websites or apps, <em>within an agreed scope</em>, and then write a clear report explaining the risk and how to fix it. The report is the product: a clever hack nobody understands doesn't help the client.</p><p><strong>Good fit if:</strong> you enjoy breaking things, then explaining how you did it.</p>`, questions: [done("I've read about penetration testers.")] },
        { id: "redteam", title: "Red Teamer", body: `<p><strong>Red teamers</strong> are similar to pentesters, but the goal is different. A pentest tries to find <em>as many</em> weaknesses as possible. A red team engagement imitates a specific real-world adversary, often over weeks, to test whether the organisation can <em>detect and respond</em> to a determined, stealthy attacker. That means people, processes and technology.</p><p><strong>Good fit if:</strong> you're creative, patient and like thinking like an opponent.</p>`, questions: [done("I've read about red teamers.")] },
        {
          id: "quiz", title: "Quiz",
          body: `<p>Check your understanding: match each everyday task to the role that does it. There's no single "right" career, so notice which of these tasks sounded most fun to you. That's a good hint about where to start.</p>`,
          questions: [
            choice("q1", "Which role imitates a specific attacker for weeks to test whether the organisation notices?", ["Security analyst", "Red teamer", "Security engineer", "Forensics examiner"], 1, "It's about testing detection, not finding every bug.", "Red teams emulate real adversaries to test detection and response."),
            choice("q2", "Who preserves evidence carefully so it can be used in court?", ["Digital forensics examiner", "Penetration tester", "Malware analyst", "Security engineer"], 0, "Chain of custody.", "Forensics examiners collect and preserve digital evidence."),
            choice("q3", "Who designs and builds controls like MFA, firewalls and secure networks?", ["Incident responder", "Security engineer", "Red teamer", "Security analyst"], 1, "They build.", "Security engineers design and maintain security controls."),
            choice("q4", "Whose main deliverable is a report of vulnerabilities they found and exploited within an agreed scope?", ["Penetration tester", "Malware analyst", "SOC analyst", "Incident responder"], 0, "Scope + report.", "Penetration testers test within scope and report findings with fixes."),
            choice("q5", "Who reverse engineers suspicious programs to learn what they do?", ["Security engineer", "Malware analyst", "Red teamer", "Security analyst"], 1, "They take malware apart.", "Malware analysts reverse engineer malicious code."),
          ],
        },
      ],
      recap: ["Defensive roles: security analyst, security engineer, incident responder, digital forensics examiner.", "Offensive roles: penetration tester (find many weaknesses in scope) and red teamer (emulate one adversary, test detection).", "Specialist roles include malware analyst (reverse engineering).", "All of them build on the fundamentals: computers, OSes, software, networks and the web."],
    },
  ],
  rewind: {
    intro: "Topic Rewind: a quick mixed review of the whole module. Answer from memory first, then use hints if you need them.",
    questions: [
      text("r1", "What is the word for testing a system like an attacker, with permission, to find weaknesses?", ["offensive security", "offensive"], "Offence vs defence.", "Offensive security."),
      text("r2", "What does SOC stand for?", ["security operations center", "security operations centre"], "S... Operations C...", "Security Operations Center."),
      choice("r3", "A directory scanner gets 200 OK for /backup. What does that tell it?", ["Nothing exists there", "Something exists at that path", "The server is down", "The site uses HTTPS"], 1, "200 means OK.", "A 200 response means a resource exists at that path."),
      choice("r4", "Which role handles an attack while it is unfolding: containing, eradicating and recovering?", ["Incident responder", "Malware analyst", "Red teamer", "Security engineer"], 0, "They respond to incidents.", "Incident responders manage live incidents."),
      text("r5", "Which malware type demands payment to unlock your files?", ["ransomware"], "Ransom.", "Ransomware."),
    ],
  },
};
