/* === Pre-Security Foundations — Curriculum Data === */
/* All content is original. Topics mirror the TryHackMe Pre Security path outline. */

const CURRICULUM = {
  title: "Pre-Security Foundations",
  modules: [
    {
      id: "m1",
      title: "Introduction to Cyber Security",
      description: "What cyber security means, why it matters, and how to think like a defender.",
      rooms: [
        {
          id: "m1r1",
          title: "What is Cyber Security?",
          intro: "Cyber security is the practice of protecting systems, networks, and data from digital attacks. Before you can defend anything, you need to understand what is being protected and who wants to attack it.",
          objectives: ["Define cyber security in plain language", "Name the three things attackers usually want", "Explain why security is a process, not a product"],
          estimatedMinutes: 20,
          tasks: [
            {
              id: "t1",
              title: "The Basics",
              content: `<p><strong>Cyber security</strong> (also spelled cybersecurity) is the set of practices, technologies, and processes designed to protect computers, networks, programs, and data from attack, damage, or unauthorized access.</p>
<p>Think of it like physical security for a building. Locks, cameras, and guards do not make a building perfectly safe, but they make it much harder for a thief to succeed. Cyber security works the same way: it raises the cost and effort an attacker must spend.</p>
<p>Attackers usually want one of three things:</p>
<ul>
<li><strong>Confidential information</strong> — passwords, credit cards, trade secrets.</li>
<li><strong>Money</strong> — directly stealing funds, or holding data for ransom.</li>
<li><strong>Disruption</strong> — stopping a service from working to cause chaos or make a political point.</li>
</ul>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What are the three main things attackers usually want? (List them separated by commas)",
                  hint: "Think: secrets, cash, and stopping services.",
                  accepted: ["confidential information, money, disruption", "secrets, money, disruption", "data, money, disruption", "information, money, disruption"],
                  explanation: "Attackers typically target confidential information, financial gain, or service disruption.",
                  securityNote: "Understanding attacker motives helps defenders prioritize what to protect first."
                }
              ]
            },
            {
              id: "t2",
              title: "Defenders and Attackers",
              content: `<p>In cyber security, the people who protect systems are called <strong>defenders</strong> (or blue team). The people who try to break in are called <strong>attackers</strong> (or threat actors, or red team when they are hired to test defenses).</p>
<p>There is also a middle ground: <strong>penetration testers</strong> are hired by companies to find weaknesses before real attackers do. They use the same tools and techniques, but with permission.</p>
<p>A common myth is that cyber security is only about stopping hackers in hoodies. In reality, most attacks are automated and come from organized crime groups, nation-states, or opportunistic scammers.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What do we call security professionals who are hired to find weaknesses before attackers do?",
                  hint: "Two words. They 'penetrate' defenses with permission.",
                  accepted: ["penetration testers", "pentesters", "pen testers"],
                  explanation: "Penetration testers are authorized to attack systems to find and fix flaws.",
                  securityNote: "Many cyber security careers start with learning how attacks work so you can defend against them."
                }
              ]
            },
            {
              id: "t3",
              title: "Security is a Process",
              content: `<p>No system is ever 100% secure. New vulnerabilities are discovered every day. That means cyber security is not a one-time project — it is an ongoing process.</p>
<p>The process usually follows a cycle:</p>
<ol>
<li><strong>Identify</strong> what needs protection.</li>
<li><strong>Protect</strong> it with controls like firewalls and encryption.</li>
<li><strong>Detect</strong> when something goes wrong.</li>
<li><strong>Respond</strong> to incidents quickly.</li>
<li><strong>Recover</strong> and learn from what happened.</li>
</ol>
<p>This is often called the <strong>NIST Cybersecurity Framework</strong>, named after the U.S. National Institute of Standards and Technology.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "mc",
                  prompt: "Why is cyber security described as a process rather than a product?",
                  options: [
                    "Because security software is too expensive",
                    "Because threats change and defenses must be maintained over time",
                    "Because only governments need security",
                    "Because hackers never succeed"
                  ],
                  correctIndex: 1,
                  explanation: "New vulnerabilities and threats emerge constantly, so security requires ongoing attention.",
                  securityNote: "Buying a firewall and ignoring it for five years is not a security strategy."
                }
              ]
            }
          ]
        },
        {
          id: "m1r2",
          title: "Careers in Cyber Security",
          intro: "Cyber security is a broad field with many specializations. You do not need to be a programmer to start, but you do need curiosity and persistence.",
          objectives: ["Name five common cyber security roles", "Understand what a Security Operations Center does", "Know which certifications are entry-level"],
          estimatedMinutes: 25,
          tasks: [
            {
              id: "t1",
              title: "Common Roles",
              content: `<p>Here are some common starting roles:</p>
<ul>
<li><strong>SOC Analyst</strong> — works in a Security Operations Center, monitors alerts, and investigates suspicious activity.</li>
<li><strong>Incident Responder</strong> — jumps into action when a breach happens to contain damage and restore systems.</li>
<li><strong>Penetration Tester</strong> — ethically hacks systems to find weaknesses.</li>
<li><strong>Security Engineer</strong> — builds and maintains security tools and infrastructure.</li>
<li><strong>Compliance Analyst</strong> — ensures the organization follows laws and standards.</li>
</ul>
<p>Most people start as a SOC Analyst or IT support and specialize later.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What does SOC stand for in 'SOC Analyst'?",
                  hint: "Three words. It is a room full of monitors and analysts.",
                  accepted: ["security operations center"],
                  explanation: "SOC stands for Security Operations Center.",
                  securityNote: "SOC Analysts are the front line of defense; they are often the first to spot an active attack."
                }
              ]
            },
            {
              id: "t2",
              title: "Getting Started",
              content: `<p>You do not need a computer science degree to enter cyber security, though it helps. Many successful professionals switched from other careers.</p>
<p>Common entry-level certifications:</p>
<ul>
<li><strong>CompTIA Security+</strong> — broad foundation, widely recognized.</li>
<li><strong>CompTIA Network+</strong> — networking basics that security builds on.</li>
<li><strong>(ISC)² SSCP</strong> — slightly more technical, good for hands-on roles.</li>
</ul>
<p>Hands-on practice platforms like TryHackMe, Hack The Box, and this app help you build real skills that interviews test for.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "mc",
                  prompt: "Which of these is a common entry-level security certification?",
                  options: ["CISSP", "Security+", "OSCP", "CISM"],
                  correctIndex: 1,
                  explanation: "CompTIA Security+ is the most common entry-level certification.",
                  securityNote: "Employers often value hands-on labs and home labs as much as certifications."
                }
              ]
            }
          ]
        },
        {
          id: "m1r3",
          title: "The Security Mindset",
          intro: "Good defenders think like attackers. They ask 'what could go wrong?' at every step. This room trains that habit.",
          objectives: ["Explain defense in depth", "Apply the principle of least privilege", "Recognize that usability and security often trade off"],
          estimatedMinutes: 20,
          tasks: [
            {
              id: "t1",
              title: "Think Like an Attacker",
              content: `<p>The <strong>security mindset</strong> means looking at a system and asking: 'How would I break this?' It does not mean being paranoid; it means being realistic about what can go wrong.</p>
<p>For example, if a building has a locked front door but the back door is propped open, an attacker will use the back door. Attackers take the easiest path. This is called the <strong>path of least resistance</strong>.</p>
<p>Defenders must close every gap, while attackers only need to find one. That is why defense is hard — and why layered defenses matter.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What do we call the idea that attackers will choose the easiest way in?",
                  hint: "Four words. 'Path of least ...'",
                  accepted: ["path of least resistance"],
                  explanation: "Attackers follow the path of least resistance — the easiest weakness to exploit.",
                  securityNote: "This is why forgotten subdomains, old software, and reused passwords are so dangerous."
                }
              ]
            },
            {
              id: "t2",
              title: "Defense in Depth",
              content: `<p><strong>Defense in depth</strong> means using multiple layers of security so that if one fails, others still protect you.</p>
<p>Imagine a castle: a moat, outer walls, inner walls, guards, and a locked treasure room. An attacker who crosses the moat still faces walls. If they breach a wall, they still face guards.</p>
<p>In cyber security, layers include:</p>
<ul>
<li>Firewalls (network perimeter)</li>
<li>Antivirus and endpoint protection</li>
<li>Strong authentication (passwords + multi-factor)</li>
<li>Encryption of sensitive data</li>
<li>Backups and disaster recovery</li>
</ul>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What principle means using multiple layers of security so one failure does not mean total compromise?",
                  hint: "Three words. '... in depth'",
                  accepted: ["defense in depth"],
                  explanation: "Defense in depth uses multiple overlapping controls.",
                  securityNote: "No single product can stop every attack. Layering is essential."
                }
              ]
            },
            {
              id: "t3",
              title: "Least Privilege",
              content: `<p>The <strong>principle of least privilege</strong> says that every user, program, or system should have only the minimum access needed to do its job — and no more.</p>
<p>If a receptionist's account gets stolen, and that account can also access payroll and server settings, the damage is huge. If the account can only read the public calendar, the damage is small.</p>
<p>Applying least privilege limits how far an attacker can move after breaking in. It is one of the most effective and cheapest security controls.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "mc",
                  prompt: "A company gives every employee full administrator access to all computers. Which principle are they violating?",
                  options: ["Defense in depth", "Least privilege", "Availability", "Confidentiality"],
                  correctIndex: 1,
                  explanation: "They are violating least privilege by granting more access than needed.",
                  securityNote: "Over-permissioned accounts are a top cause of ransomware spread inside organizations."
                }
              ]
            }
          ]
        }
      ]
    },

    {
      id: "m2",
      title: "Network Fundamentals",
      description: "How computers talk to each other across rooms and across the world.",
      rooms: [
        {
          id: "m2r1",
          title: "What is Networking?",
          intro: "A network is simply two or more computers connected so they can share resources. The internet is the largest network on Earth.",
          objectives: ["Define a network and the internet", "Name common network hardware", "Understand LAN vs WAN"],
          estimatedMinutes: 20,
          tasks: [
            {
              id: "t1",
              title: "Networks and the Internet",
              content: `<p>A <strong>network</strong> is a group of connected devices (computers, phones, printers, servers) that can communicate and share resources like files or internet access.</p>
<p>The <strong>internet</strong> is a global network of networks. It is not owned by any single company or country. It works because all connected networks agree to use the same rules — called <strong>protocols</strong> — to send data.</p>
<p>The most important protocol family is <strong>TCP/IP</strong>, which we will cover in detail later.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What do we call the agreed-upon rules that let different networks communicate?",
                  hint: "Starts with P. Rhymes with 'collegiates'.",
                  accepted: ["protocols", "protocol"],
                  explanation: "Protocols are standardized rules for communication.",
                  securityNote: "Attackers exploit protocol weaknesses, so understanding how protocols work is essential for defense."
                }
              ]
            },
            {
              id: "t2",
              title: "Network Hardware",
              content: `<p>Common devices that make networks work:</p>
<ul>
<li><strong>Router</strong> — forwards data between networks. Your home router connects your LAN to your ISP and the internet.</li>
<li><strong>Switch</strong> — connects devices within the same LAN and forwards data only to the intended recipient.</li>
<li><strong>Firewall</strong> — inspects traffic and blocks what should not pass, based on rules.</li>
<li><strong>Access Point</strong> — lets wireless devices join a wired network.</li>
<li><strong>Modem</strong> — converts signals from your ISP into a form your router can use.</li>
</ul>
<p>A router moves data between networks. A switch moves data inside one network. That is the key difference.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "Which device forwards data between different networks (for example, from your home to the internet)?",
                  hint: "Six letters. Your home has one.",
                  accepted: ["router"],
                  explanation: "A router forwards packets between networks.",
                  securityNote: "Routers are often the first target in home network attacks because they border the internet."
                }
              ]
            },
            {
              id: "t3",
              title: "LAN vs WAN",
              content: `<p><strong>LAN</strong> stands for Local Area Network. It covers a small area like a home, office, or school. Devices on a LAN can usually see each other directly.</p>
<p><strong>WAN</strong> stands for Wide Area Network. It spans a large area — a city, country, or the whole world. The internet is the biggest WAN.</p>
<p>A <strong>VLAN</strong> (Virtual LAN) splits one physical network into separate logical networks. This is useful for security: you can put accounting computers on one VLAN and guest Wi-Fi on another so they cannot talk to each other.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What does LAN stand for?",
                  hint: "Local ... ...",
                  accepted: ["local area network"],
                  explanation: "LAN = Local Area Network.",
                  securityNote: "Segmenting networks with VLANs limits how far an attacker can move after breaching one device."
                }
              ]
            }
          ]
        },
        {
          id: "m2r2",
          title: "The OSI Model",
          intro: "The OSI Model divides network communication into seven layers. It is a map that helps us understand where problems happen and where defenses apply.",
          objectives: ["Name the seven OSI layers in order", "Explain what each layer does", "Map common devices and protocols to layers"],
          estimatedMinutes: 30,
          tasks: [
            {
              id: "t1",
              title: "Seven Layers",
              content: `<p>The <strong>OSI Model</strong> (Open Systems Interconnection) is a conceptual framework that standardizes network communication into seven layers.</p>
<p>From top to bottom:</p>
<ol>
<li><strong>Application</strong> — software you use directly (web browsers, email clients). Protocols: HTTP, HTTPS, FTP, SMTP.</li>
<li><strong>Presentation</strong> — translates data formats, encryption, compression. Protocols: SSL/TLS, ASCII/Unicode conversion.</li>
<li><strong>Session</strong> — manages connections and sessions between applications.</li>
<li><strong>Transport</strong> — reliable or fast delivery of data. Protocols: TCP, UDP.</li>
<li><strong>Network</strong> — logical addressing and routing. Protocols: IP, ICMP.</li>
<li><strong>Data Link</strong> — physical addressing and local delivery. Protocols: Ethernet, Wi-Fi (802.11), MAC addresses.</li>
<li><strong>Physical</strong> — raw electrical, optical, or radio signals. Cables, hubs, radio waves.</li>
</ol>
<p>A mnemonic to remember: <strong>All People Seem To Need Data Processing</strong> (top to bottom).</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What layer handles logical addressing and routing? (Just the layer name)",
                  hint: "Layer 5 from the bottom, or 3 from the top.",
                  accepted: ["network"],
                  explanation: "The Network layer (Layer 3) handles IP addressing and routing.",
                  securityNote: "Firewalls often inspect at Layer 3 (IP addresses) and Layer 4 (ports) to decide what traffic to allow."
                }
              ]
            },
            {
              id: "t2",
              title: "TCP/IP Model",
              content: `<p>The <strong>TCP/IP model</strong> is the practical model actually used on the internet. It merges some OSI layers:</p>
<ul>
<li><strong>Application</strong> (OSI layers 5–7) — HTTP, DNS, SSH, etc.</li>
<li><strong>Transport</strong> (OSI layer 4) — TCP, UDP.</li>
<li><strong>Internet</strong> (OSI layer 3) — IP, routing.</li>
<li><strong>Network Access</strong> (OSI layers 1–2) — Ethernet, Wi-Fi, physical cabling.</li>
</ul>
<p>For everyday work, most people use the TCP/IP model because it matches real protocols more closely.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "In the TCP/IP model, which layer combines OSI layers 5, 6, and 7?",
                  hint: "One word, starts with A.",
                  accepted: ["application"],
                  explanation: "The TCP/IP Application layer maps to OSI Session, Presentation, and Application.",
                  securityNote: "Most attacks target the Application layer because that is where user data lives."
                }
              ]
            },
            {
              id: "t3",
              title: "Hands-On: Build the Stack",
              content: `<p>Drag each item to the correct OSI layer. This helps you remember where protocols and devices live.</p>
<div id="osi-builder" class="interactive-placeholder"></div>`,
              interactive: "osi-builder",
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "At which OSI layer does a router primarily operate? (number only)",
                  hint: "Think routing = logical addressing.",
                  accepted: ["3"],
                  explanation: "Routes operate primarily at Layer 3, the Network layer.",
                  securityNote: "Layer 3 firewalls filter by IP address; Layer 7 firewalls can inspect actual application content."
                }
              ]
            }
          ]
        },
        {
          id: "m2r3",
          title: "Packets and Frames",
          intro: "Data does not travel as one big chunk. It is broken into smaller pieces called packets and frames. Understanding this is essential for analyzing network traffic.",
          objectives: ["Explain encapsulation", "Describe the parts of a packet", "Understand why data is segmented"],
          estimatedMinutes: 25,
          tasks: [
            {
              id: "t1",
              title: "Encapsulation",
              content: `<p>When you send an email or load a web page, your data is split into small pieces. Each piece gets wrapped in headers (and sometimes trailers) at every layer of the OSI model. This wrapping is called <strong>encapsulation</strong>.</p>
<p>Imagine sending a gift. You wrap it in tissue (Application layer), then put it in a box (Transport), then write an address label (Network), then give it to a delivery truck (Data Link). Each wrapper adds information needed at that stage.</p>
<p>At the receiving end, each layer unwraps its header and passes the remaining data up to the next layer. This is <strong>de-encapsulation</strong>.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What is the process called where data gets wrapped with headers at each OSI layer?",
                  hint: "One long word. Think 'in a capsule'.",
                  accepted: ["encapsulation"],
                  explanation: "Encapsulation wraps data with protocol headers at each layer.",
                  securityNote: "Attackers can hide malicious data inside encapsulated packets to bypass simple filters."
                }
              ]
            },
            {
              id: "t2",
              title: "Packet Anatomy",
              content: `<p>A typical <strong>IP packet</strong> contains:</p>
<ul>
<li><strong>Header</strong> — source IP, destination IP, protocol, TTL (time to live), and other control fields.</li>
<li><strong>Payload</strong> — the actual data being sent.</li>
<li><strong>Trailer</strong> — error-checking information (more common at Layer 2).</li>
</ul>
<p>At Layer 2, the same data is called a <strong>frame</strong>. A frame has a <strong>MAC header</strong> with hardware addresses instead of IP addresses.</p>
<p>If a packet is too large for the network, it is split into smaller pieces. This is called <strong>fragmentation</strong>.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What do we call the actual data inside a packet, not the headers?",
                  hint: "One word. Starts with P. Rhymes with 'load'.",
                  accepted: ["payload"],
                  explanation: "The payload is the actual user data being transported.",
                  securityNote: "Malware can be hidden in packet payloads, which is why deep packet inspection is important."
                }
              ]
            }
          ]
        },
        {
          id: "m2r4",
          title: "IP Addresses and Subnets",
          intro: "Every device on a network needs a unique address. IP addresses are how networks know where to send data.",
          objectives: ["Explain IPv4 and IPv6", "Read a subnet mask", "Calculate network and broadcast addresses"],
          estimatedMinutes: 35,
          tasks: [
            {
              id: "t1",
              title: "IPv4",
              content: `<p>An <strong>IPv4 address</strong> is a 32-bit number written as four decimal numbers from 0–255, separated by dots. Example: <code>192.168.1.10</code>.</p>
<p>Each section is called an <strong>octet</strong> because it represents 8 bits. Four octets × 8 bits = 32 bits total.</p>
<p>Because 32 bits only allows about 4.3 billion unique addresses, and the world has more devices than that, we also have <strong>IPv6</strong> — a 128-bit address written in hexadecimal. Example: <code>2001:0db8::1</code>.</p>
<p>Some IPv4 ranges are reserved for private networks and cannot be used on the public internet:</p>
<ul>
<li><code>10.0.0.0/8</code></li>
<li><code>172.16.0.0/12</code></li>
<li><code>192.168.0.0/16</code></li>
</ul>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "How many bits is an IPv4 address?",
                  hint: "A number. Think 4 octets.",
                  accepted: ["32", "32-bit", "32 bits"],
                  explanation: "IPv4 addresses are 32 bits long.",
                  securityNote: "Scanning private IP ranges from the internet is a common reconnaissance technique attackers use against VPNs."
                }
              ]
            },
            {
              id: "t2",
              title: "Subnetting",
              content: `<p>A <strong>subnet mask</strong> splits an IP address into two parts: the <strong>network portion</strong> (which network) and the <strong>host portion</strong> (which device on that network).</p>
<p>The notation <code>/24</code> means the first 24 bits are the network part. In decimal, that is <code>255.255.255.0</code>.</p>
<p>For <code>192.168.1.10/24</code>:</p>
<ul>
<li>Network address: <code>192.168.1.0</code></li>
<li>Usable hosts: <code>192.168.1.1</code> to <code>192.168.1.254</code></li>
<li>Broadcast address: <code>192.168.1.255</code></li>
</ul>
<p>The broadcast address sends a message to every device on the subnet.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What is the broadcast address for 192.168.1.0/24?",
                  hint: "Format: ***.***.***.***",
                  accepted: ["192.168.1.255"],
                  explanation: "The broadcast address is the last address in the subnet.",
                  securityNote: "Broadcast traffic can leak information about devices on a network; attackers listen for it."
                }
              ]
            },
            {
              id: "t3",
              title: "Hands-On: Subnet Calculator",
              content: `<p>Use the calculator to practice. Enter an IP and CIDR prefix to see the network, range, and broadcast.</p>
<div id="subnet-calc" class="interactive-placeholder"></div>`,
              interactive: "subnet-calc",
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "How many usable host addresses are in a /30 subnet?",
                  hint: "A small number. 2^(32-30) - 2",
                  accepted: ["2"],
                  explanation: "/30 gives 4 total addresses minus network and broadcast = 2 usable hosts.",
                  securityNote: "/30 subnets are often used for point-to-point router links."
                }
              ]
            }
          ]
        },
        {
          id: "m2r5",
          title: "TCP, UDP, and Ports",
          intro: "IP gets data to the right computer. TCP and UDP get it to the right program. Ports are how the operating system knows which program should receive incoming data.",
          objectives: ["Compare TCP and UDP", "Explain what a port number is", "List common port numbers"],
          estimatedMinutes: 30,
          tasks: [
            {
              id: "t1",
              title: "TCP vs UDP",
              content: `<p><strong>TCP</strong> (Transmission Control Protocol) is reliable. It sets up a connection, guarantees delivery, and re-sends lost data. Used for web pages, email, file transfers.</p>
<p><strong>UDP</strong> (User Datagram Protocol) is fast but unreliable. It sends data without checking if it arrived. Used for video streaming, online games, DNS queries.</p>
<p>TCP uses a <strong>three-way handshake</strong> to start a connection: SYN → SYN-ACK → ACK. UDP has no handshake.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "Which protocol guarantees delivery and re-sends lost data: TCP or UDP?",
                  hint: "Three letters. The 'C' stands for Control.",
                  accepted: ["tcp"],
                  explanation: "TCP guarantees delivery; UDP does not.",
                  securityNote: "TCP handshakes can be abused in SYN flood attacks to exhaust server resources."
                }
              ]
            },
            {
              id: "t2",
              title: "Ports",
              content: `<p>A <strong>port</strong> is a 16-bit number (0–65535) that identifies a specific service or program on a computer.</p>
<p>Common ports you should know:</p>
<ul>
<li>22 — SSH (secure remote login)</li>
<li>25 — SMTP (email sending)</li>
<li>53 — DNS (domain name resolution)</li>
<li>80 — HTTP (unencrypted web)</li>
<li>443 — HTTPS (encrypted web)</li>
<li>445 — SMB (Windows file sharing)</li>
</ul>
<p>Ports 0–1023 are <strong>well-known ports</strong> and require administrator privileges to open on most systems.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What is the standard port number for HTTPS?",
                  hint: "Three digits. 4-4-3.",
                  accepted: ["443"],
                  explanation: "HTTPS uses port 443.",
                  securityNote: "Attackers scan for open ports to find running services; closing unused ports reduces attack surface."
                }
              ]
            }
          ]
        },
        {
          id: "m2r6",
          title: "Network Services",
          intro: "Networks run services like DNS, DHCP, and HTTP. Understanding what these do helps you recognize normal traffic versus suspicious activity.",
          objectives: ["Explain DNS, DHCP, and ARP", "Understand how NAT works", "Recognize common network traffic patterns"],
          estimatedMinutes: 25,
          tasks: [
            {
              id: "t1",
              title: "DHCP and ARP",
              content: `<p><strong>DHCP</strong> (Dynamic Host Configuration Protocol) automatically assigns IP addresses to devices when they join a network. Without it, you would have to configure every device manually.</p>
<p><strong>ARP</strong> (Address Resolution Protocol) maps IP addresses to MAC addresses on a local network. When your computer knows an IP but not the physical address, it sends an ARP request: 'Who has this IP?'</p>
<p>ARP has no authentication, so an attacker can send fake ARP replies to redirect traffic. This is called <strong>ARP spoofing</strong> or <strong>ARP poisoning</strong>.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What protocol maps IP addresses to MAC addresses on a local network?",
                  hint: "Three letters. Address Resolution Protocol.",
                  accepted: ["arp"],
                  explanation: "ARP resolves IP addresses to MAC addresses.",
                  securityNote: "ARP spoofing is a common local network attack because ARP has no built-in verification."
                }
              ]
            },
            {
              id: "t2",
              title: "NAT",
              content: `<p><strong>NAT</strong> (Network Address Translation) lets many devices on a private network share one public IP address.</p>
<p>When your phone requests a web page, your router replaces your private IP with its public IP, remembers which device made the request, and forwards the reply back to the right device.</p>
<p>NAT is not a security feature, but it does hide internal network structure from the outside world. A proper firewall is still needed.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What does NAT stand for?",
                  hint: "Network ... ...",
                  accepted: ["network address translation"],
                  explanation: "NAT = Network Address Translation.",
                  securityNote: "NAT obscures internal topology but does not replace a firewall; misconfigured NAT can expose services."
                }
              ]
            }
          ]
        }
      ]
    },

    {
      id: "m3",
      title: "How the Web Works",
      description: "From typing a URL to seeing a page — every step explained.",
      rooms: [
        {
          id: "m3r1",
          title: "DNS in Detail",
          intro: "DNS is the phonebook of the internet. It turns human-friendly names like google.com into machine-friendly IP addresses.",
          objectives: ["Explain how DNS resolution works", "Name the types of DNS records", "Understand DNS caching"],
          estimatedMinutes: 30,
          tasks: [
            {
              id: "t1",
              title: "How DNS Works",
              content: `<p>When you type <code>example.com</code> into your browser, here is what happens:</p>
<ol>
<li>Your browser checks its <strong>cache</strong> — did I recently look this up?</li>
<li>If not, your computer asks the <strong>operating system</strong> cache.</li>
<li>If still not found, a request goes to your configured <strong>DNS resolver</strong> (usually your ISP or a public resolver like 8.8.8.8).</li>
<li>The resolver asks the <strong>root servers</strong> — who manages .com?</li>
<li>The root server points to the <strong>TLD server</strong> for .com.</li>
<li>The TLD server points to the <strong>authoritative name server</strong> for example.com.</li>
<li>The authoritative server returns the IP address.</li>
<li>Every step caches the answer to speed up future requests.</li>
</ol>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What type of server holds the actual IP address for a specific domain like example.com?",
                  hint: "Two words. The server has authority.",
                  accepted: ["authoritative name server", "authoritative server", "authoritative nameserver"],
                  explanation: "Authoritative name servers hold the actual DNS records for a domain.",
                  securityNote: "If an attacker hijacks DNS, they can redirect users to fake sites — this is why DNSSEC matters."
                }
              ]
            },
            {
              id: "t2",
              title: "DNS Records",
              content: `<p>Common DNS record types:</p>
<ul>
<li><strong>A</strong> — maps a domain to an IPv4 address.</li>
<li><strong>AAAA</strong> — maps a domain to an IPv6 address.</li>
<li><strong>CNAME</strong> — alias from one domain to another.</li>
<li><strong>MX</strong> — mail server for the domain.</li>
<li><strong>TXT</strong> — text notes, often used for verification and SPF/DKIM.</li>
<li><strong>NS</strong> — which name servers are authoritative.</li>
</ul>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "Which DNS record type maps a domain to an IPv4 address?",
                  hint: "One letter. The first letter of 'address'.",
                  accepted: ["a"],
                  explanation: "The A record maps to an IPv4 address.",
                  securityNote: "Monitoring DNS records for unauthorized changes is a key security practice."
                }
              ]
            },
            {
              id: "t3",
              title: "Hands-On: DNS Lookup",
              content: `<p>Query real DNS records using a public resolver.</p>
<div id="dns-lookup" class="interactive-placeholder"></div>`,
              interactive: "dns-lookup",
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What public DNS resolver IP does Google operate?",
                  hint: "Format: *.8.8.8",
                  accepted: ["8.8.8.8"],
                  explanation: "Google operates the 8.8.8.8 public DNS resolver.",
                  securityNote: "Using a trusted DNS resolver prevents some DNS hijacking attacks by ISPs or local network attackers."
                }
              ]
            }
          ]
        },
        {
          id: "m3r2",
          title: "HTTP in Detail",
          intro: "HTTP is the language browsers and web servers use to talk. Understanding its structure is essential for web security testing.",
          objectives: ["Explain HTTP request structure", "Name common status codes", "Understand headers and cookies"],
          estimatedMinutes: 30,
          tasks: [
            {
              id: "t1",
              title: "Requests and Responses",
              content: `<p>An <strong>HTTP request</strong> has:</p>
<ul>
<li>A <strong>method</strong> (GET, POST, PUT, DELETE, etc.)</li>
<li>A <strong>path</strong> (like <code>/login</code>)</li>
<li><strong>Headers</strong> (metadata like User-Agent, Accept, Host)</li>
<li>An optional <strong>body</strong> (form data, JSON, etc.)</li>
</ul>
<p>An <strong>HTTP response</strong> has:</p>
<ul>
<li>A <strong>status code</strong> (200 OK, 404 Not Found, 500 Server Error)</li>
<li><strong>Headers</strong></li>
<li>A <strong>body</strong> (the HTML, image, or data)</li>
</ul>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "Which HTTP method is typically used to retrieve a web page?",
                  hint: "Three letters. Think 'get' the page.",
                  accepted: ["get"],
                  explanation: "GET requests retrieve resources.",
                  securityNote: "GET requests should not change server state; sensitive data in URLs can leak in browser history and server logs."
                }
              ]
            },
            {
              id: "t2",
              title: "Status Codes",
              content: `<p>Status codes are grouped by the first digit:</p>
<ul>
<li><strong>1xx</strong> — Informational</li>
<li><strong>2xx</strong> — Success (200 OK, 201 Created)</li>
<li><strong>3xx</strong> — Redirection (301 Moved Permanently, 302 Found)</li>
<li><strong>4xx</strong> — Client Error (400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found)</li>
<li><strong>5xx</strong> — Server Error (500 Internal Server Error, 502 Bad Gateway, 503 Service Unavailable)</li>
</ul>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "Which status code means the server understood the request but refuses to authorize it?",
                  hint: "Three digits. 4-0-3.",
                  accepted: ["403"],
                  explanation: "403 Forbidden means the server refuses the request.",
                  securityNote: "A 403 response confirms a resource exists but is protected — attackers use this to map hidden endpoints."
                }
              ]
            },
            {
              id: "t3",
              title: "Cookies",
              content: `<p>A <strong>cookie</strong> is a small piece of data a server sends to your browser. The browser stores it and sends it back on future requests to the same site.</p>
<p>Cookies keep you logged in, remember preferences, and track behavior.</p>
<p>Security-related cookie flags:</p>
<ul>
<li><strong>HttpOnly</strong> — JavaScript cannot read the cookie, preventing some theft attacks.</li>
<li><strong>Secure</strong> — cookie is only sent over HTTPS.</li>
<li><strong>SameSite</strong> — controls whether cookies are sent with cross-site requests.</li>
</ul>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "Which cookie flag prevents JavaScript from reading the cookie?",
                  hint: "Two words. The first word is 'Http'.",
                  accepted: ["httponly"],
                  explanation: "HttpOnly prevents JavaScript access to the cookie.",
                  securityNote: "Without HttpOnly, a cross-site scripting (XSS) attack can steal session cookies."
                }
              ]
            },
            {
              id: "t4",
              title: "Hands-On: Request Builder",
              content: `<p>Build an HTTP request and see the raw format.</p>
<div id="http-builder" class="interactive-placeholder"></div>`,
              interactive: "http-builder",
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "In an HTTP request, what separates headers from the body?",
                  hint: "A blank ...",
                  accepted: ["blank line", "empty line", "\r\n\r\n", "crlf crlf"],
                  explanation: "A blank line separates headers from the body in HTTP.",
                  securityNote: "HTTP request smuggling attacks abuse how different servers parse that blank line."
                }
              ]
            }
          ]
        },
        {
          id: "m3r3",
          title: "How Websites Work",
          intro: "A website is more than HTML. It involves servers, databases, APIs, and front-end code. This room breaks it down.",
          objectives: ["Explain front-end vs back-end", "Describe what a database does", "Understand APIs"],
          estimatedMinutes: 25,
          tasks: [
            {
              id: "t1",
              title: "Front-End and Back-End",
              content: `<p>The <strong>front-end</strong> is what you see and interact with in your browser: HTML structure, CSS styling, and JavaScript interactivity.</p>
<p>The <strong>back-end</strong> runs on the server. It handles logic, talks to databases, and sends the right data to the front-end. Common back-end languages: Python, Node.js, PHP, Java, Go.</p>
<p>When you submit a login form, the front-end sends your credentials to the back-end, which checks them against a database and sends back a success or failure response.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "Which part of a website runs in the user's browser: front-end or back-end?",
                  hint: "Two words. The side you see.",
                  accepted: ["front-end", "frontend", "front end"],
                  explanation: "The front-end runs in the browser.",
                  securityNote: "Never trust front-end validation alone; attackers can bypass it by sending raw requests directly to the back-end."
                }
              ]
            },
            {
              id: "t2",
              title: "Databases and APIs",
              content: `<p>A <strong>database</strong> stores structured data. Common types:</p>
<ul>
<li><strong>Relational (SQL)</strong> — tables with rows and columns. Examples: MySQL, PostgreSQL.</li>
<li><strong>NoSQL</strong> — flexible formats like documents or key-value pairs. Examples: MongoDB, Redis.</li>
</ul>
<p>An <strong>API</strong> (Application Programming Interface) is a set of rules that lets programs talk to each other. A <strong>REST API</strong> uses HTTP methods to operate on resources, usually returning JSON data.</p>
<p>Example: <code>GET /api/users/42</code> might return user 42's profile as JSON.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What data format do most modern REST APIs use?",
                  hint: "Four letters. JavaScript Object Notation.",
                  accepted: ["json"],
                  explanation: "JSON is the standard format for REST APIs.",
                  securityNote: "APIs are a major attack surface; broken authentication and excessive data exposure are top API risks."
                }
              ]
            }
          ]
        },
        {
          id: "m3r4",
          title: "Browsing the Web",
          intro: "What exactly happens when you type a URL and press Enter? This room traces every step.",
          objectives: ["Trace the full URL-to-page process", "Explain TLS/HTTPS handshakes", "Understand caching"],
          estimatedMinutes: 25,
          tasks: [
            {
              id: "t1",
              title: "Type a URL",
              content: `<p>Here is the full journey:</p>
<ol>
<li>You type <code>https://example.com</code> and press Enter.</li>
<li>The browser parses the URL: protocol (https), host (example.com), path (/).</li>
<li>It checks the HSTS list and local cache.</li>
<li>It performs a DNS lookup to get the IP address.</li>
<li>It opens a TCP connection to port 443.</li>
<li>For HTTPS, it performs a <strong>TLS handshake</strong> to agree on encryption keys.</li>
<li>It sends an HTTP GET request.</li>
<li>The server responds with HTML.</li>
<li>The browser parses HTML, requests additional resources (CSS, JS, images), and renders the page.</li>
</ol>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What is the default port for HTTPS?",
                  hint: "Three digits. Also the port for secure web traffic.",
                  accepted: ["443"],
                  explanation: "HTTPS uses port 443 by default.",
                  securityNote: "The TLS handshake verifies the server's identity with certificates; without it, man-in-the-middle attacks are possible."
                }
              ]
            },
            {
              id: "t2",
              title: "HTTPS and TLS",
              content: `<p><strong>HTTPS</strong> is HTTP with encryption provided by <strong>TLS</strong> (Transport Layer Security), formerly called SSL.</p>
<p>The TLS handshake:</p>
<ol>
<li>Client says hello and lists supported encryption methods.</li>
<li>Server says hello, picks a method, and sends its certificate.</li>
<li>Client verifies the certificate against trusted authorities.</li>
<li>Both sides generate session keys and begin encrypted communication.</li>
</ol>
<p>This prevents eavesdroppers from reading your traffic, but only if the certificate is valid and you are connecting to the real server.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What does TLS stand for?",
                  hint: "Three words. Transport ... Security",
                  accepted: ["transport layer security"],
                  explanation: "TLS = Transport Layer Security.",
                  securityNote: "Expired or self-signed certificates break TLS protection and should trigger browser warnings."
                }
              ]
            }
          ]
        }
      ]
    },
  ]
{
      id: "m4",
      title: "Computer Fundamentals",
      description: "What is inside a computer, how it boots, and how modern infrastructure like virtualization and cloud work.",
      rooms: [
        {
          id: "m4r1",
          title: "Inside a Computer System",
          intro: "A computer is a machine that processes data by executing instructions. Understanding its parts helps you troubleshoot, secure, and optimize systems.",
          objectives: ["Name the core components of a computer", "Explain what the CPU, RAM, and storage do", "Understand the role of the motherboard and power supply"],
          estimatedMinutes: 25,
          tasks: [
            {
              id: "t1",
              title: "Core Components",
              content: `<p>The main parts of a computer:</p>
<ul>
<li><strong>CPU</strong> (Central Processing Unit) — the 'brain' that executes instructions. Modern CPUs have multiple cores, letting them do several things at once.</li>
<li><strong>RAM</strong> (Random Access Memory) — fast, temporary workspace. When you turn the computer off, RAM clears. More RAM lets you run more programs smoothly.</li>
<li><strong>Storage</strong> — permanent data holding. HDDs use spinning disks; SSDs use flash memory with no moving parts. SSDs are faster and more durable.</li>
<li><strong>Motherboard</strong> — the main circuit board that connects everything. It has slots for RAM, sockets for the CPU, and ports for storage and peripherals.</li>
<li><strong>Power Supply Unit (PSU)</strong> — converts wall electricity into the voltages components need.</li>
<li><strong>GPU</strong> (Graphics Processing Unit) — handles images and video. Also used for AI and cryptocurrency mining because it excels at parallel math.</li>
</ul>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "Which component is the temporary, fast workspace that clears when power is lost?",
                  hint: "Three letters. Not storage.",
                  accepted: ["ram", "random access memory"],
                  explanation: "RAM is volatile memory — it clears when power is lost.",
                  securityNote: "Forensic investigators capture RAM quickly after shutdown because it may contain encryption keys and passwords."
                }
              ]
            },
            {
              id: "t2",
              title: "Boot Process",
              content: `<p>When you press the power button, the computer runs a <strong>boot sequence</strong>:</p>
<ol>
<li><strong>Power On Self Test (POST)</strong> — the motherboard checks that RAM, CPU, and critical hardware work.</li>
<li><strong>BIOS/UEFI</strong> firmware loads. UEFI is the modern replacement for BIOS. It finds the boot device.</li>
<li>The <strong>bootloader</strong> loads the operating system kernel into RAM.</li>
<li>The kernel initializes drivers and starts system services.</li>
<li>You see the login screen or desktop.</li>
</ol>
<p>If POST fails, you usually hear beeps or see an error code. This is why the boot process matters for troubleshooting.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What does POST stand for?",
                  hint: "Four words. Power On ...",
                  accepted: ["power on self test"],
                  explanation: "POST = Power On Self Test.",
                  securityNote: "UEFI secure boot verifies that the bootloader is signed, preventing rootkits from hijacking startup."
                }
              ]
            },
            {
              id: "t3",
              title: "Hands-On: Component Match",
              content: `<p>Match each component to its description.</p>
<div id="component-match" class="interactive-placeholder"></div>`,
              interactive: "component-match",
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What firmware initializes hardware before the operating system loads?",
                  hint: "Four letters, or its five-letter modern replacement.",
                  accepted: ["bios", "uefi"],
                  explanation: "BIOS or UEFI firmware initializes hardware before the OS loads.",
                  securityNote: "BIOS/UEFI passwords and secure boot prevent attackers from booting unauthorized operating systems."
                }
              ]
            }
          ]
        },
        {
          id: "m4r2",
          title: "Computer Types",
          intro: "Not all computers look like desktops. Servers, mobile devices, and embedded systems each have different security considerations.",
          objectives: ["Compare desktops, laptops, servers, and mobile devices", "Explain what an embedded system is", "Understand why servers need different security"],
          estimatedMinutes: 20,
          tasks: [
            {
              id: "t1",
              title: "Devices",
              content: `<p><strong>Desktop</strong> — stationary, full-size components, usually most powerful per dollar.</p>
<p><strong>Laptop</strong> — portable, integrated screen and battery. Easier to steal or lose, so encryption matters more.</p>
<p><strong>Server</strong> — provides services to other computers. Often runs 24/7 in data centers. Usually no monitor or keyboard attached; managed remotely.</p>
<p><strong>Mobile</strong> — smartphones and tablets. Highly portable, always connected, app-based.</p>
<p><strong>Embedded</strong> — a computer inside another device: cars, thermostats, medical equipment, IoT cameras. Often runs a minimal OS and is hard to patch.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What do we call a computer built into another device, like a smart thermostat or car?",
                  hint: "One word. It is 'embedded' inside.",
                  accepted: ["embedded", "embedded system"],
                  explanation: "Embedded systems are computers inside other devices.",
                  securityNote: "Embedded and IoT devices are often poorly patched and become easy entry points into networks."
                }
              ]
            }
          ]
        },
        {
          id: "m4r3",
          title: "Client-Server Basics",
          intro: "Most internet services use the client-server model. Understanding who asks and who answers is fundamental to network architecture.",
          objectives: ["Explain client-server architecture", "Compare to peer-to-peer", "Understand requests and responses"],
          estimatedMinutes: 20,
          tasks: [
            {
              id: "t1",
              title: "Clients and Servers",
              content: `<p>A <strong>client</strong> requests a service. A <strong>server</strong> provides it.</p>
<p>When you open a web browser and visit a site, your browser is the client. The computer hosting the website is the server. The client sends a request; the server sends a response.</p>
<p>Servers are usually more powerful, always on, and located in data centers. They run server software like Apache, Nginx, or IIS to handle many clients at once.</p>
<p>In <strong>peer-to-peer (P2P)</strong> networks, every computer is both client and server. BitTorrent and some blockchain networks work this way.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "In client-server architecture, which side provides the service?",
                  hint: "Six letters. It 'serves' the data.",
                  accepted: ["server"],
                  explanation: "The server provides the service.",
                  securityNote: "Servers are high-value targets because compromising one can expose many clients' data."
                }
              ]
            },
            {
              id: "t2",
              title: "Hands-On: Request Simulator",
              content: `<p>Simulate a client sending a request to a server and see the response.</p>
<div id="client-server-sim" class="interactive-placeholder"></div>`,
              interactive: "client-server-sim",
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "If a web browser is the client, what protocol does it usually use to request a web page?",
                  hint: "Four letters. Hypertext ... Protocol.",
                  accepted: ["http", "https"],
                  explanation: "Browsers use HTTP or HTTPS to request web pages.",
                  securityNote: "Always prefer HTTPS; HTTP sends data in plain text that anyone on the network can read."
                }
              ]
            }
          ]
        },
        {
          id: "m4r4",
          title: "Virtualisation Basics",
          intro: "Virtualisation lets one physical computer act like many. It powers cloud computing and is essential to modern infrastructure.",
          objectives: ["Explain what a virtual machine is", "Compare Type 1 and Type 2 hypervisors", "Understand containers vs VMs"],
          estimatedMinutes: 25,
          tasks: [
            {
              id: "t1",
              title: "Virtual Machines",
              content: `<p>A <strong>virtual machine (VM)</strong> is a simulated computer running inside a real computer. It has its own operating system, memory, storage, and network — all emulated by software.</p>
<p>The software that creates and runs VMs is called a <strong>hypervisor</strong>.</p>
<ul>
<li><strong>Type 1 (bare-metal)</strong> — runs directly on hardware. Examples: VMware ESXi, Microsoft Hyper-V, Xen.</li>
<li><strong>Type 2 (hosted)</strong> — runs on top of a normal operating system. Examples: VMware Workstation, VirtualBox, Parallels.</li>
</ul>
<p>VMs are isolated from each other and from the host. If one VM is infected, others are usually safe.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What do we call the software that creates and manages virtual machines?",
                  hint: "One word. Starts with H.",
                  accepted: ["hypervisor"],
                  explanation: "A hypervisor creates and manages virtual machines.",
                  securityNote: "Hypervisor escapes — where malware breaks out of a VM into the host — are rare but critical vulnerabilities."
                }
              ]
            },
            {
              id: "t2",
              title: "Containers",
              content: `<p><strong>Containers</strong> are lighter than VMs. Instead of emulating a full computer, they share the host operating system kernel but keep applications isolated.</p>
<p>Docker is the most popular container platform. Containers start in seconds and use far less memory than VMs.</p>
<p>The trade-off: containers share the host kernel, so a kernel vulnerability affects all containers on that host. VMs are more isolated because each has its own kernel.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "Which is more isolated: a virtual machine or a container?",
                  hint: "Two words, or just 'VM'.",
                  accepted: ["virtual machine", "vm"],
                  explanation: "VMs are more isolated because they have separate kernels.",
                  securityNote: "Because containers share the host kernel, securing the host OS is even more critical in containerized environments."
                }
              ]
            }
          ]
        },
        {
          id: "m4r5",
          title: "Cloud Computing Fundamentals",
          intro: "Cloud computing means using someone else's computers over the internet. It changes how we build, scale, and secure systems.",
          objectives: ["Define IaaS, PaaS, and SaaS", "Explain public, private, and hybrid cloud", "Understand shared responsibility in cloud security"],
          estimatedMinutes: 25,
          tasks: [
            {
              id: "t1",
              title: "Cloud Service Models",
              content: `<p>Cloud services come in three main models:</p>
<ul>
<li><strong>IaaS</strong> (Infrastructure as a Service) — you rent virtual machines, storage, and networks. You manage the OS and applications. Example: AWS EC2, Azure VMs.</li>
<li><strong>PaaS</strong> (Platform as a Service) — you rent a platform to run your code. The provider manages the OS and middleware. Example: Heroku, Google App Engine.</li>
<li><strong>SaaS</strong> (Software as a Service) — you rent fully working software. You just use it. Example: Gmail, Dropbox, Salesforce.</li>
</ul>
<p>As you move from IaaS to SaaS, the provider manages more; you manage less.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "Which cloud model gives you the most control over the operating system: IaaS, PaaS, or SaaS?",
                  hint: "Four letters. Infrastructure ...",
                  accepted: ["iaas"],
                  explanation: "IaaS gives the most control; you manage the OS.",
                  securityNote: "More control means more responsibility: in IaaS, patching the OS is your job, not the provider's."
                }
              ]
            },
            {
              id: "t2",
              title: "Deployment Models",
              content: `<p><strong>Public cloud</strong> — shared infrastructure owned by a provider (AWS, Azure, GCP). Pay for what you use.</p>
<p><strong>Private cloud</strong> — dedicated infrastructure for one organization. More control, higher cost.</p>
<p><strong>Hybrid cloud</strong> — some workloads in public cloud, some in private. Common for sensitive data in private and scalable apps in public.</p>
<p><strong>Multi-cloud</strong> — using more than one public cloud provider to avoid vendor lock-in.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What do we call using both a private data center and a public cloud provider together?",
                  hint: "One word. A mix of two types.",
                  accepted: ["hybrid", "hybrid cloud"],
                  explanation: "Hybrid cloud combines private and public cloud.",
                  securityNote: "Hybrid clouds need secure connections between environments; a weak VPN link can become the back door."
                }
              ]
            },
            {
              id: "t3",
              title: "Shared Responsibility",
              content: `<p>In the cloud, security is a <strong>shared responsibility</strong> between you and the provider.</p>
<p>For IaaS, the provider secures the physical data center, network, and hypervisor. You secure the operating system, applications, data, and access control.</p>
<p>A common mistake is assuming the cloud provider handles everything. Misconfigured S3 buckets, open databases, and weak passwords in cloud accounts cause huge breaches.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "mc",
                  prompt: "In an IaaS model, who is responsible for patching the operating system?",
                  options: ["The cloud provider only", "The customer only", "Both share equal blame", "Nobody patches in the cloud"],
                  correctIndex: 1,
                  explanation: "In IaaS, the customer manages and patches the OS.",
                  securityNote: "Unpatched cloud VMs are just as vulnerable as unpatched servers in your basement."
                }
              ]
            }
          ]
        },
        {
          id: "m4r6",
          title: "Topic Rewind Recap",
          intro: "Test your knowledge of Computer Fundamentals with questions from every room in this module.",
          objectives: ["Recall key terms from this module", "Apply concepts to new scenarios"],
          estimatedMinutes: 15,
          tasks: [
            {
              id: "t1",
              title: "Recap Quiz",
              content: `<p>This quiz mixes questions from all rooms in Computer Fundamentals.</p>`,
              isRecap: true,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What component is the 'brain' of the computer?",
                  hint: "Three letters.",
                  accepted: ["cpu"],
                  explanation: "The CPU executes instructions.",
                  securityNote: "CPU vulnerabilities like Spectre and Meltdown show that hardware itself can have security flaws."
                },
                {
                  id: "q2",
                  type: "text",
                  prompt: "What does RAM stand for?",
                  hint: "Three words.",
                  accepted: ["random access memory"],
                  explanation: "RAM = Random Access Memory.",
                  securityNote: ""
                },
                {
                  id: "q3",
                  type: "text",
                  prompt: "Which cloud model is Dropbox an example of: IaaS, PaaS, or SaaS?",
                  hint: "Four letters. Software ...",
                  accepted: ["saas"],
                  explanation: "Dropbox is SaaS — ready-to-use software.",
                  securityNote: ""
                }
              ]
            }
          ]
        }
      ]
    },

    {
      id: "m5",
      title: "Operating Systems Basics",
      description: "Windows and Linux are the two dominant operating systems in cyber security. Learn how they work, how to navigate them, and how to use the command line.",
      rooms: [
        {
          id: "m5r1",
          title: "Windows Fundamentals",
          intro: "Windows runs on most corporate desktops and many servers. A security professional must know how to navigate it, manage users, and check for signs of compromise.",
          objectives: ["Navigate Windows using File Explorer and Settings", "Manage users and permissions", "Use Task Manager and understand services"],
          estimatedMinutes: 30,
          tasks: [
            {
              id: "t1",
              title: "Windows Structure",
              content: `<p>Windows stores system files in C:\\Windows and user data in C:\\Users\\&lt;username&gt;.</p>
<p>Key concepts:</p>
<ul>
<li><strong>File Explorer</strong> — browse files and folders.</li>
<li><strong>Control Panel / Settings</strong> — system configuration.</li>
<li><strong>Task Manager</strong> — see running programs, CPU/RAM use, startup items, and services.</li>
<li><strong>Registry</strong> — a hierarchical database of system settings. Editing it carelessly can break Windows.</li>
<li><strong>UAC</strong> (User Account Control) — prompts you when a program needs administrator rights.</li>
</ul>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What is the Windows feature that prompts you when a program needs administrator rights?",
                  hint: "Three letters. User Account Control.",
                  accepted: ["uac", "user account control"],
                  explanation: "UAC prompts for elevation to administrator.",
                  securityNote: "Disabling UAC makes malware installation much easier; always leave it enabled."
                }
              ]
            },
            {
              id: "t2",
              title: "Users and Permissions",
              content: `<p>Windows uses <strong>Access Control Lists (ACLs)</strong> to decide who can read, write, or execute files.</p>
<p>Right-click a file → Properties → Security tab to see permissions. You will see entries like:</p>
<ul>
<li><strong>Full control</strong> — read, write, execute, change permissions.</li>
<li><strong>Modify</strong> — read, write, execute.</li>
<li><strong>Read & execute</strong> — view and run.</li>
<li><strong>Write</strong> — change contents.</li>
<li><strong>Read</strong> — view only.</li>
</ul>
<p>Users can belong to <strong>groups</strong> (like Administrators, Users, Power Users). It is easier to assign permissions to groups than to individual users.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What does ACL stand for?",
                  hint: "Three words. Access Control ...",
                  accepted: ["access control list"],
                  explanation: "ACL = Access Control List.",
                  securityNote: "Overly permissive ACLs are a common finding in security audits; always apply least privilege."
                }
              ]
            },
            {
              id: "t3",
              title: "Hands-On: Windows Walkthrough",
              content: `<p>Explore a simulated Windows interface to practice navigation.</p>
<div id="windows-walkthrough" class="interactive-placeholder"></div>`,
              interactive: "windows-walkthrough",
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "In Windows, what keyboard shortcut opens Task Manager?",
                  hint: "Three keys. Ctrl + Shift + ...",
                  accepted: ["ctrl shift esc", "ctrl+shift+esc", "ctrl+shift+escape"],
                  explanation: "Ctrl+Shift+Esc opens Task Manager directly.",
                  securityNote: "Task Manager can reveal suspicious processes and high resource usage from malware."
                }
              ]
            }
          ]
        },
        {
          id: "m5r2",
          title: "Linux Fundamentals",
          intro: "Linux powers most servers, cloud instances, and security tools. Learning Linux is non-negotiable for cyber security work.",
          objectives: ["Understand the Linux directory structure", "Explain users, groups, and permissions", "Navigate the filesystem"],
          estimatedMinutes: 30,
          tasks: [
            {
              id: "t1",
              title: "Linux Structure",
              content: `<p>Linux uses a single root directory <code>/</code>. Everything hangs from it. Key directories:</p>
<ul>
<li><code>/bin</code> — essential command binaries (ls, cat, pwd).</li>
<li><code>/etc</code> — system-wide configuration files.</li>
<li><code>/home</code> — user home directories.</li>
<li><code>/var</code> — variable data like logs and mail.</li>
<li><code>/tmp</code> — temporary files (often cleared on reboot).</li>
<li><code>/proc</code> — virtual files showing running processes and system info.</li>
</ul>
<p>Linux is case-sensitive: <code>File.txt</code> and <code>file.txt</code> are different.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "Which directory contains system-wide configuration files in Linux?",
                  hint: "Four letters, starts with E.",
                  accepted: ["/etc", "etc"],
                  explanation: "/etc holds system configuration files.",
                  securityNote: "Sensitive config files in /etc (like /etc/shadow) must be readable only by root."
                }
              ]
            },
            {
              id: "t2",
              title: "Permissions",
              content: `<p>Linux file permissions are shown as <code>-rwxr-xr--</code>. Break it down:</p>
<ul>
<li>First character: file type (<code>-</code> file, <code>d</code> directory, <code>l</code> link).</li>
<li>Next three: owner permissions (read, write, execute).</li>
<li>Next three: group permissions.</li>
<li>Last three: others permissions.</li>
</ul>
<p>You can also see them as numbers: read=4, write=2, execute=1. Add them up:</p>
<ul>
<li><code>755</code> = rwxr-xr-x</li>
<li><code>644</code> = rw-r--r--</li>
</ul>
<p><code>chmod</code> changes permissions. <code>chown</code> changes owner.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What numeric permission is rwxr-xr-x?",
                  hint: "Three digits. Owner=7, group=5, others=5.",
                  accepted: ["755"],
                  explanation: "rwx=7, r-x=5, r-x=5 → 755.",
                  securityNote: "World-writable files (permissions with 2 or 3 in the last digit) are often exploited by attackers."
                }
              ]
            }
          ]
        },
        {
          id: "m5r3",
          title: "The Command Line",
          intro: "The command line lets you control a computer precisely and quickly. Every security professional must be comfortable with it.",
          objectives: ["Navigate the filesystem with cd, ls, pwd", "Create, read, and delete files", "Search with grep and find"],
          estimatedMinutes: 40,
          tasks: [
            {
              id: "t1",
              title: "Navigation",
              content: `<p>Essential navigation commands:</p>
<ul>
<li><code>pwd</code> — print working directory (where you are).</li>
<li><code>ls</code> — list files. <code>ls -la</code> shows hidden files too.</li>
<li><code>cd &lt;directory&gt;</code> — change directory. <code>cd ..</code> goes up one level. <code>cd ~</code> goes to your home folder.</li>
<li><code>cat &lt;file&gt;</code> — display file contents.</li>
<li><code>less &lt;file&gt;</code> — view file contents page by page.</li>
</ul>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "Which command prints the current directory path?",
                  hint: "Three letters. 'Print Working Directory'.",
                  accepted: ["pwd"],
                  explanation: "pwd = print working directory.",
                  securityNote: "Knowing your exact path prevents accidentally running commands in the wrong directory."
                }
              ]
            },
            {
              id: "t2",
              title: "File Operations",
              content: `<p>Creating and managing files:</p>
<ul>
<li><code>touch &lt;file&gt;</code> — create an empty file or update its timestamp.</li>
<li><code>mkdir &lt;dir&gt;</code> — create a directory.</li>
<li><code>cp &lt;source&gt; &lt;dest&gt;</code> — copy.</li>
<li><code>mv &lt;source&gt; &lt;dest&gt;</code> — move or rename.</li>
<li><code>rm &lt;file&gt;</code> — delete. <code>rm -r &lt;dir&gt;</code> deletes a directory and contents. Be careful!</li>
</ul>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "Which command creates a new empty file?",
                  hint: "Five letters. 'Touch' the file into existence.",
                  accepted: ["touch"],
                  explanation: "touch creates empty files.",
                  securityNote: "Attackers use touch to create hidden files or modify timestamps to hide their activity."
                }
              ]
            },
            {
              id: "t3",
              title: "Searching",
              content: `<p>Finding what you need:</p>
<ul>
<li><code>find &lt;path&gt; -name &lt;pattern&gt;</code> — find files by name. Example: <code>find /var/log -name '*.log'</code></li>
<li><code>grep &lt;pattern&gt; &lt;file&gt;</code> — search inside files for text. Example: <code>grep 'error' /var/log/syslog</code></li>
<li><code>whoami</code> — show current username.</li>
<li><code>id</code> — show user ID and group memberships.</li>
</ul>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "Which command searches for text patterns inside files?",
                  hint: "Four letters. 'Globally search a Regular Expression and Print'.",
                  accepted: ["grep"],
                  explanation: "grep searches file contents for patterns.",
                  securityNote: "grep is invaluable for searching logs during incident response."
                }
              ]
            },
            {
              id: "t4",
              title: "Hands-On: Practice Terminal",
              content: `<p>Use this in-browser practice shell to try commands safely. It has a real virtual filesystem.</p>
<div id="practice-terminal" class="interactive-placeholder"></div>`,
              interactive: "practice-terminal",
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "In the practice terminal, create a directory called 'testdir' and inside it create a file called 'hello.txt'. What command creates the directory?",
                  hint: "Five letters. 'Make Directory'.",
                  accepted: ["mkdir"],
                  explanation: "mkdir creates directories.",
                  securityNote: ""
                }
              ]
            }
          ]
        }
      ]
    },

    {
      id: "m6",
      title: "Software Basics",
      description: "How software is built, installed, updated, and secured.",
      rooms: [
        {
          id: "m6r1",
          title: "What is Software?",
          intro: "Software is instructions that tell hardware what to do. It ranges from operating systems to phone apps to firmware in your microwave.",
          objectives: ["Distinguish system software from application software", "Explain compiled vs interpreted languages", "Understand firmware"],
          estimatedMinutes: 20,
          tasks: [
            {
              id: "t1",
              title: "Types of Software",
              content: `<p><strong>System software</strong> runs the computer itself: operating systems, device drivers, utilities.</p>
<p><strong>Application software</strong> helps users do tasks: web browsers, word processors, games, security tools.</p>
<p><strong>Firmware</strong> is software embedded in hardware. It is harder to update than regular software. Examples: BIOS/UEFI, router firmware, smart TV software.</p>
<p><strong>Malware</strong> is software designed to harm: viruses, worms, trojans, ransomware, spyware.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What do we call software embedded in hardware, like the code inside your router?",
                  hint: "One word. It is 'firmly' embedded.",
                  accepted: ["firmware"],
                  explanation: "Firmware is software embedded in hardware.",
                  securityNote: "Outdated firmware is a huge security risk because users rarely update it and vendors may stop supporting it."
                }
              ]
            },
            {
              id: "t2",
              title: "How Software is Made",
              content: `<p><strong>Compiled languages</strong> (C, C++, Rust, Go) are translated into machine code before running. The result is fast but platform-specific.</p>
<p><strong>Interpreted languages</strong> (Python, JavaScript, Ruby) are read and executed line by line by an interpreter. Easier to write and debug, but slower.</p>
<p><strong>Bytecode languages</strong> (Java, C#) compile to an intermediate format that runs on a virtual machine. A balance of speed and portability.</p>
<p>A <strong>patch</strong> is an update that fixes bugs or security holes. Keeping software patched is one of the most important security habits.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What do we call an update that fixes bugs or security holes?",
                  hint: "One word. Like a patch on clothing.",
                  accepted: ["patch"],
                  explanation: "A patch fixes bugs or security vulnerabilities.",
                  securityNote: "Unpatched software is the top cause of breaches; attackers use publicly known vulnerabilities within days of disclosure."
                }
              ]
            }
          ]
        },
        {
          id: "m6r2",
          title: "Installing and Updating",
          intro: "Software installation methods vary by operating system. Understanding them helps you spot malicious installers and keep systems secure.",
          objectives: ["Compare package managers and manual installation", "Explain the risks of untrusted software", "Understand software versioning"],
          estimatedMinutes: 20,
          tasks: [
            {
              id: "t1",
              title: "Package Managers",
              content: `<p>A <strong>package manager</strong> automates installing, updating, and removing software. It handles dependencies — other software your program needs.</p>
<ul>
<li>Linux: <code>apt</code> (Debian/Ubuntu), <code>yum/dnf</code> (Red Hat/Fedora), <code>pacman</code> (Arch).</li>
<li>macOS: <code>brew</code> (Homebrew).</li>
<li>Windows: <code>winget</code>, Chocolatey, or the Microsoft Store.</li>
</ul>
<p>Package managers check digital signatures to verify software comes from the real developer, not an attacker.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "On Ubuntu, what command-line tool installs software from official repositories?",
                  hint: "Three letters. 'Advanced Package Tool'.",
                  accepted: ["apt"],
                  explanation: "apt is the package manager for Debian-based systems like Ubuntu.",
                  securityNote: "Only install from official repositories; unofficial repos can contain backdoored software."
                }
              ]
            },
            {
              id: "t2",
              title: "Untrusted Software",
              content: `<p>Downloading software from random websites is risky. Attackers bundle malware with popular programs, create fake download buttons, or hijack legitimate download links.</p>
<p>Best practices:</p>
<ul>
<li>Download only from the official vendor site.</li>
<li>Verify checksums or signatures when provided.</li>
<li>Keep operating system and browser updated.</li>
<li>Use the principle of least privilege — do not run installers as administrator unless required.</li>
</ul>`,
              questions: [
                {
                  id: "q1",
                  type: "mc",
                  prompt: "You find a download for a popular game on a forum instead of the official site. What is the safest choice?",
                  options: ["Download it because it is probably fine", "Download it but scan with antivirus only", "Download only from the official site and verify signatures", "Disable antivirus so it installs faster"],
                  correctIndex: 2,
                  explanation: "Always prefer official sources and verify signatures.",
                  securityNote: "Supply chain attacks often start with users downloading software from untrusted mirrors."
                }
              ]
            }
          ]
        },
        {
          id: "m6r3",
          title: "Software Security",
          intro: "Software has bugs. Some bugs become vulnerabilities that attackers exploit. This room covers how to reduce that risk.",
          objectives: ["Define vulnerability and exploit", "Explain input validation", "Understand the importance of least privilege for applications"],
          estimatedMinutes: 25,
          tasks: [
            {
              id: "t1",
              title: "Vulnerabilities and Exploits",
              content: `<p>A <strong>vulnerability</strong> is a weakness in software that can be used to do something unintended.</p>
<p>An <strong>exploit</strong> is code or a technique that takes advantage of a vulnerability.</p>
<p>A <strong>zero-day</strong> is a vulnerability that is unknown to the vendor — so no patch exists yet. These are the most valuable to attackers and defenders alike.</p>
<p>Common vulnerability types:</p>
<ul>
<li><strong>Buffer overflow</strong> — writing more data than a program expects, overwriting adjacent memory.</li>
<li><strong>SQL injection</strong> — inserting malicious database commands through user input.</li>
<li><strong>Cross-site scripting (XSS)</strong> — injecting malicious scripts into web pages viewed by others.</li>
</ul>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What do we call a vulnerability with no available patch because the vendor does not know about it yet?",
                  hint: "Two words. Zero days to fix it.",
                  accepted: ["zero-day", "zero day"],
                  explanation: "A zero-day has no patch because the vendor has had zero days to fix it.",
                  securityNote: "Zero-days are sold on underground markets for hundreds of thousands of dollars."
                }
              ]
            },
            {
              id: "t2",
              title: "Input Validation",
              content: `<p>Most vulnerabilities exist because software trusts user input without checking it. <strong>Input validation</strong> means verifying that data matches what the program expects before using it.</p>
<p>For example, if a program asks for your age and you type 'abc', the program should reject it. If a web form asks for an email and you type code instead, the server should sanitize or reject it.</p>
<p>Validation should happen on the server, not just in the browser. Attackers can bypass browser checks by sending raw requests.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "Why should input validation happen on the server and not just in the browser?",
                  hint: "Attackers can bypass ... checks.",
                  accepted: ["attackers can bypass browser checks", "browser checks can be bypassed", "bypass browser"],
                  explanation: "Server-side validation is essential because client-side checks are easily bypassed.",
                  securityNote: "Client-side validation improves user experience; server-side validation protects against attacks."
                }
              ]
            }
          ]
        }
      ]
    },

    {
      id: "m7",
      title: "Attacks and Defenses",
      description: "The core principles of protecting information and recognizing real-world threats.",
      rooms: [
        {
          id: "m7r1",
          title: "The CIA Triad",
          intro: "Confidentiality, Integrity, and Availability are the three pillars of information security. Every control exists to protect one or more of these.",
          objectives: ["Define confidentiality, integrity, and availability", "Give examples of controls for each", "Understand trade-offs between them"],
          estimatedMinutes: 20,
          tasks: [
            {
              id: "t1",
              title: "Three Pillars",
              content: `<p>The <strong>CIA Triad</strong> is the foundation of information security:</p>
<ul>
<li><strong>Confidentiality</strong> — only authorized people can access information. Controls: encryption, access control, passwords.</li>
<li><strong>Integrity</strong> — information is accurate and has not been tampered with. Controls: hashing, digital signatures, version control.</li>
<li><strong>Availability</strong> — information and systems are accessible when needed. Controls: backups, redundancy, DDoS protection.</li>
</ul>
<p>Sometimes these goals conflict. Extreme confidentiality (locking everything down) can hurt availability. The right balance depends on the organization's needs.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "Which pillar of the CIA Triad ensures information has not been altered?",
                  hint: "One word. Starts with I.",
                  accepted: ["integrity"],
                  explanation: "Integrity ensures data is not tampered with.",
                  securityNote: "Ransomware threatens both confidentiality and availability; hash verification helps detect integrity violations."
                }
              ]
            },
            {
              id: "t2",
              title: "Beyond CIA",
              content: `<p>Some models add more principles:</p>
<ul>
<li><strong>Authentication</strong> — proving who you are.</li>
<li><strong>Non-repudiation</strong> — preventing someone from denying they performed an action.</li>
<li><strong>Accountability</strong> — being able to trace actions to a person.</li>
</ul>
<p>These are especially important in legal and financial systems.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What principle prevents someone from denying they performed an action?",
                  hint: "One long word. 'Not denying'.",
                  accepted: ["non-repudiation"],
                  explanation: "Non-repudiation prevents denial of actions.",
                  securityNote: "Logs and digital signatures provide non-repudiation, which is critical for forensic investigations."
                }
              ]
            }
          ]
        },
        {
          id: "m7r2",
          title: "Common Threats",
          intro: "Attackers use a variety of techniques. Knowing the common threats helps you recognize and stop them.",
          objectives: ["Define malware types", "Explain DDoS attacks", "Understand man-in-the-middle attacks"],
          estimatedMinutes: 25,
          tasks: [
            {
              id: "t1",
              title: "Malware Types",
              content: `<p><strong>Virus</strong> — attaches to legitimate files and spreads when those files run. Needs a host program.</p>
<p><strong>Worm</strong> — spreads on its own across networks. No user action needed.</p>
<p><strong>Trojan</strong> — disguises itself as useful software. Users install it willingly, not knowing it is malicious.</p>
<p><strong>Ransomware</strong> — encrypts your files and demands payment to unlock them.</p>
<p><strong>Spyware</strong> — secretly monitors your activity and steals data.</p>
<p><strong>Rootkit</strong> — hides deep in the operating system to maintain persistent access.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "Which malware type spreads across networks without any user action?",
                  hint: "Four letters. It 'worms' its way through.",
                  accepted: ["worm"],
                  explanation: "Worms self-replicate across networks without user interaction.",
                  securityNote: "The WannaCry worm spread globally in 2017 using a stolen NSA exploit, causing billions in damage."
                }
              ]
            },
            {
              id: "t2",
              title: "Network Attacks",
              content: `<p><strong>DDoS</strong> (Distributed Denial of Service) — overwhelms a server with traffic from many sources, making it unavailable to real users.</p>
<p><strong>Man-in-the-Middle (MitM)</strong> — an attacker secretly relays or alters communication between two parties. Can happen on unsecured Wi-Fi or via compromised routers.</p>
<p><strong>Replay attack</strong> — an attacker captures valid data and re-sends it to trick the system.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What does DDoS stand for?",
                  hint: "Four words. Distributed ... of Service",
                  accepted: ["distributed denial of service"],
                  explanation: "DDoS = Distributed Denial of Service.",
                  securityNote: "DDoS attacks are often used as a smokescreen to hide data exfiltration while defenders are distracted."
                }
              ]
            }
          ]
        },
        {
          id: "m7r3",
          title: "Passwords and Authentication",
          intro: "Passwords are still the most common way to prove identity. Doing them wrong is easy; doing them right is essential.",
          objectives: ["Create strong passwords", "Explain multi-factor authentication", "Understand password hashing"],
          estimatedMinutes: 25,
          tasks: [
            {
              id: "t1",
              title: "Strong Passwords",
              content: `<p>A strong password is:</p>
<ul>
<li>Long — at least 16 characters. Length matters far more than complexity.</li>
<li>Unique — never reused across sites.</li>
<li>Random — not based on dictionary words, names, or dates.</li>
</ul>
<p>Password managers generate and store strong passwords so you do not have to remember them. This is the single best thing most people can do for security.</p>
<p><strong>Passphrases</strong> — four or five random words — can be strong and easier to remember. Example: <code>correct-horse-battery-staple</code> (but do not use this exact one).</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What is the most important factor in password strength?",
                  hint: "One word. Longer is better.",
                  accepted: ["length"],
                  explanation: "Password length is the most important factor.",
                  securityNote: "An 8-character password can be cracked in hours; a 16-character passphrase takes centuries."
                }
              ]
            },
            {
              id: "t2",
              title: "Multi-Factor Authentication",
              content: `<p><strong>MFA</strong> (Multi-Factor Authentication) requires more than one proof of identity. Factors are:</p>
<ul>
<li><strong>Something you know</strong> — password, PIN.</li>
<li><strong>Something you have</strong> — phone, security key, smart card.</li>
<li><strong>Something you are</strong> — fingerprint, face scan.</li>
</ul>
<p>Even if your password is stolen, MFA stops most attackers because they do not have your second factor.</p>
<p>The best second factor is a hardware security key (YubiKey, Titan). SMS codes are better than nothing but can be intercepted.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What does MFA stand for?",
                  hint: "Three words. Multi-Factor ...",
                  accepted: ["multi-factor authentication", "multi factor authentication"],
                  explanation: "MFA = Multi-Factor Authentication.",
                  securityNote: "MFA blocks 99.9% of automated attacks, according to Microsoft research."
                }
              ]
            },
            {
              id: "t3",
              title: "Hands-On: Password Strength",
              content: `<p>Test password strength concepts interactively.</p>
<div id="password-strength" class="interactive-placeholder"></div>`,
              interactive: "password-strength",
              questions: [
                {
                  id: "q1",
                  type: "mc",
                  prompt: "Which of these is the most secure authentication method?",
                  options: ["Password only", "Password + SMS code", "Password + hardware security key", "No password, just username"],
                  correctIndex: 2,
                  explanation: "A hardware security key is the strongest second factor.",
                  securityNote: ""
                }
              ]
            }
          ]
        },
        {
          id: "m7r4",
          title: "Social Engineering",
          intro: "The weakest link in security is usually the human. Social engineering exploits trust, urgency, and fear to manipulate people into breaking security rules.",
          objectives: ["Recognize phishing techniques", "Explain pretexting and baiting", "Know how to verify identity"],
          estimatedMinutes: 25,
          tasks: [
            {
              id: "t1",
              title: "Phishing",
              content: `<p><strong>Phishing</strong> is a fraudulent message designed to steal credentials or install malware. It usually:</p>
<ul>
<li>Creates urgency ('Your account will be suspended!')</li>
<li>Mimics a trusted brand</li>
<li>Contains a link to a fake login page</li>
<li>Has small errors: typos, wrong sender address, strange URLs</li>
</ul>
<p><strong>Spear phishing</strong> targets a specific person with personalized details. <strong>Whaling</strong> targets executives.</p>
<p>Always verify suspicious requests through a separate channel — call the person or company directly using a known number.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What do we call phishing that targets a specific individual with personalized details?",
                  hint: "Two words. Like a sharp, targeted weapon.",
                  accepted: ["spear phishing"],
                  explanation: "Spear phishing is targeted phishing against a specific individual.",
                  securityNote: "Spear phishing is the initial access method for most major breaches, including APT attacks."
                }
              ]
            },
            {
              id: "t2",
              title: "Hands-On: Spot the Phish",
              content: `<p>Review these scenarios and identify the phishing attempt.</p>
<div id="phish-spotter" class="interactive-placeholder"></div>`,
              interactive: "phish-spotter",
              questions: [
                {
                  id: "q1",
                  type: "mc",
                  prompt: "You receive an email from 'support@amaz0n-security.com' asking you to verify your account. What is the biggest red flag?",
                  options: ["The use of the word 'verify'", "The zero in 'amaz0n'", "The email has a logo", "The email is in your inbox"],
                  correctIndex: 1,
                  explanation: "The zero replacing the 'o' is a domain spoofing attempt.",
                  securityNote: "Always inspect the actual domain name, not just the display name or logo."
                }
              ]
            }
          ]
        },
        {
          id: "m7r5",
          title: "Defensive Measures",
          intro: "Defense is not about perfect security. It is about making attacks harder, detecting them faster, and recovering stronger.",
          objectives: ["List fundamental defensive controls", "Explain the importance of logging and monitoring", "Understand incident response basics"],
          estimatedMinutes: 25,
          tasks: [
            {
              id: "t1",
              title: "Core Controls",
              content: `<p>Essential defenses every organization should have:</p>
<ul>
<li><strong>Asset inventory</strong> — you cannot protect what you do not know exists.</li>
<li><strong>Patch management</strong> — update software promptly.</li>
<li><strong>Backups</strong> — offline, tested, and frequent. Ransomware cannot encrypt what it cannot reach.</li>
<li><strong>Network segmentation</strong> — limit how far an attacker can move.</li>
<li><strong>Access control</strong> — least privilege, strong authentication, regular review.</li>
<li><strong>Logging and monitoring</strong> — detect anomalies early.</li>
<li><strong>User training</strong> — humans are the last line of defense.</li>
</ul>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What type of backup cannot be encrypted by ransomware because it is disconnected from the network?",
                  hint: "One word. It is not connected.",
                  accepted: ["offline", "air-gapped"],
                  explanation: "Offline backups are disconnected from the network.",
                  securityNote: "Ransomware groups specifically hunt for online backups; offline backups are your best recovery option."
                }
              ]
            },
            {
              id: "t2",
              title: "Incident Response",
              content: `<p>When a breach happens, speed matters. The <strong>incident response</strong> process:</p>
<ol>
<li><strong>Preparation</strong> — have plans, tools, and trained people ready.</li>
<li><strong>Identification</strong> — detect and confirm an incident.</li>
<li><strong>Containment</strong> — stop the damage from spreading.</li>
<li><strong>Eradication</strong> — remove the threat.</li>
<li><strong>Recovery</strong> — restore systems and verify they are clean.</li>
<li><strong>Lessons Learned</strong> — update defenses so it does not happen again.</li>
</ol>
<p>Every incident is a chance to improve. The worst response is hiding the breach or blaming individuals.</p>`,
              questions: [
                {
                  id: "q1",
                  type: "text",
                  prompt: "What is the first step in incident response?",
                  hint: "One long word. Get ready before it happens.",
                  accepted: ["preparation"],
                  explanation: "Preparation is the first phase of incident response.",
                  securityNote: "Organizations with documented incident response plans recover faster and lose less money."
                }
              ]
            }
          ]
        }
      ]
    }
  ]
};
