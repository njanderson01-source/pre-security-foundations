import type { Module } from "./types";
import { choice, done, text } from "./q";

export const m5: Module = {
  id: "network",
  title: "Network Fundamentals",
  summary: "How devices find and talk to each other: addresses, local networks, the OSI model, packets, ports, firewalls and VPNs.",
  rooms: [
    {
      id: "what-is-networking", thmCode: "whatisnetworking", title: "What is Networking?", minutes: 30,
      summary: "Networks, the internet, how devices are identified, and ping.",
      objectives: ["Define a network and the internet", "Explain IP addresses vs MAC addresses", "Describe what ping does"],
      tasks: [
        {
          id: "what", title: "What is Networking?",
          body: `<p>A <strong>network</strong> is simply things connected so they can share. Roads connect towns, a postal system connects homes, and a group of friends shares news. In computing, a network is <strong>devices connected together</strong> so they can exchange data: laptops, phones, printers, servers, smart TVs.</p>
<p>Networks range from two phones sharing a file over Bluetooth, to your home Wi-Fi, to a company's offices, to the whole internet. Every attack that doesn't need physical access travels over a network, which is why networking is foundational for security.</p>`,
          questions: [text("q1", "What is the key term for devices that are connected together so they can share data?", ["network", "a network", "computer network"], "Seven letters.", "Connected devices form a network.")],
        },
        {
          id: "internet", title: "What is the Internet?",
          body: `<p>The <strong>internet</strong> is a network of networks: millions of private networks (homes, schools, businesses) joined together by internet service providers (ISPs) and huge backbone links, including undersea cables.</p>
<ul><li>Its ancestor, <strong>ARPANET</strong>, was a U.S. research network from the late 1960s.</li><li>The <strong>World Wide Web</strong> (websites and links) came later. It was invented by <strong>Tim Berners-Lee</strong> at CERN in 1989. The web is one service that runs <em>on</em> the internet; email and online gaming are others.</li></ul>
<p>Networks inside homes and organisations are <strong>private</strong>. They connect to the <strong>public</strong> internet through a router. Keeping that boundary well defended is a big part of network security.</p>`,
          questions: [
            text("q1", "Who invented the World Wide Web?", ["tim berners-lee", "tim berners lee", "berners-lee", "sir tim berners-lee"], "A British scientist working at CERN in 1989.", "Tim Berners-Lee invented the web in 1989."),
            choice("q2", "Which statement is correct?", ["The web and the internet are the same thing", "The web is a service that runs on the internet", "The internet runs on the web", "The internet was invented in 2005"], 1, "Email also runs on the internet, but it isn't the web.", "The internet is the global network; the web is one service on top of it."),
          ],
        },
        {
          id: "identify", title: "Identifying Devices on a Network",
          body: `<p>Devices need identities to talk, much like people have a name (which can change) and fingerprints (which don't).</p>
<h3>IP addresses: the changeable "name"</h3>
<p>An <strong>IP address</strong> (Internet Protocol address) identifies a device on a network, like a postal address for data. An <strong>IPv4</strong> address is 32 bits written as four numbers from 0 to 255 separated by dots, like <code>192.168.1.25</code>. Each number is an <strong>octet</strong> (8 bits). A device's IP can change when it joins a different network.</p>
<ul><li><strong>Private</strong> addresses (<code>10.x.x.x</code>, <code>172.16–31.x.x</code>, <code>192.168.x.x</code>) are used inside local networks and can repeat in every home.</li><li><strong>Public</strong> addresses are unique on the internet. Your router usually shares one public IP for all your devices using <strong>NAT</strong> (Network Address Translation).</li></ul>
<p>IPv4 has only about 4.3 billion addresses, which isn't enough. <strong>IPv6</strong> uses 128 bits, written in hexadecimal like <code>2001:db8::1</code>.</p>
<h3>MAC addresses: the "fingerprint"</h3>
<p>Every network interface has a <strong>MAC address</strong> (Media Access Control): 48 bits written as 12 hex digits, like <code>a4:5e:60:c2:19:0b</code>. The first half identifies the manufacturer. MACs are burned in at the factory but can be <strong>spoofed</strong> (changed in software), so a network that only trusts "allowed MAC addresses" is easy to fool. Phones also randomise their MAC per Wi-Fi network for privacy.</p>`,
          questions: [
            text("q1", "What does IP stand for?", ["internet protocol"], "I... P...", "IP = Internet Protocol."),
            text("q2", "What is each of the four numbers in an IPv4 address called?", ["octet", "octets", "an octet"], "Each is 8 bits: 'oct' means eight.", "Each section is an octet (8 bits, 0–255)."),
            text("q3", "How many sections (numbers) does an IPv4 address have?", ["4", "four"], "Count the dots and add one.", "IPv4 addresses have four octets.", { mode: "plain" }),
            text("q4", "What does MAC stand for (in MAC address)?", ["media access control"], "M... A... C...", "MAC = Media Access Control."),
            choice("q5", "Why is allowing only 'approved MAC addresses' weak security?", ["MAC addresses are too long", "MAC addresses can be spoofed (changed in software)", "MAC addresses change every second", "Routers ignore MAC addresses"], 1, "Can you change your fingerprint in software?", "MACs can be spoofed, so an attacker can copy an approved one."),
          ],
        },
        {
          id: "ping", title: "Ping (ICMP)",
          body: `<p><strong>Ping</strong> is the simplest network test: "are you there, and how quickly do you answer?" It sends <strong>ICMP</strong> (Internet Control Message Protocol) <em>echo request</em> packets and waits for <em>echo replies</em>, measuring the round-trip time in milliseconds.</p>
<pre><code>$ ping 192.168.1.1
64 bytes from 192.168.1.1: icmp_seq=1 ttl=64 time=2.31 ms
64 bytes from 192.168.1.1: icmp_seq=2 ttl=64 time=1.98 ms</code></pre>
<p>The syntax is just <code>ping</code> followed by an IP address or name. On Windows it sends 4 pings and stops; on Linux it continues until you press <kbd>Ctrl</kbd>+<kbd>C</kbd> (or use <code>-c 4</code>). No reply doesn't always mean the device is off, because many firewalls block ICMP.</p>
<p><em>Browsers aren't allowed to send ICMP packets, so this app can't run a real ping. Try it in Command Prompt or a Linux terminal on your own computer.</em></p>`,
          questions: [
            text("q1", "What protocol does ping use?", ["icmp", "internet control message protocol"], "Four letters.", "Ping uses ICMP echo request/reply."),
            text("q2", "What is the command to ping the address 10.10.10.10?", ["ping 10.10.10.10"], "The command name, a space, then the address.", "ping 10.10.10.10"),
            choice("q3", "A server doesn't reply to ping. What can you conclude?", ["It's definitely switched off", "Not much: it may be off, or a firewall may be blocking ICMP", "It has no IP address", "It uses IPv6"], 1, "Firewalls often drop ICMP.", "No reply is inconclusive; ICMP is frequently filtered."),
          ],
        },
        {
          id: "next", title: "Continue Your Learning: Intro to LAN",
          body: `<p>You know what networks and the internet are, how devices are identified by IP and MAC addresses, and how ping tests reachability. Next, zoom into local networks: how they're laid out, divided and automatically configured.</p>`,
          questions: [done("I've finished this networking overview.")],
        },
      ],
      recap: ["A network is connected devices; the internet is a network of networks (the web runs on it).", "IPv4: 32 bits, four octets 0–255; private ranges 10/8, 172.16/12, 192.168/16; NAT shares a public IP.", "MAC address: 48-bit hardware ID (12 hex digits); can be spoofed.", "Ping uses ICMP echo request/reply; silence may just mean a firewall."],
    },
    {
      id: "intro-to-lan", thmCode: "introtolan", title: "Intro to LAN", minutes: 15,
      summary: "LAN topologies, subnetting, ARP and DHCP.",
      objectives: ["Compare star, bus and ring topologies", "Explain subnet masks, network addresses and default gateways", "Describe ARP and the DHCP DORA process"],
      tasks: [
        {
          id: "topologies", title: "Introducing LAN Topologies",
          body: `<p>A <strong>LAN</strong> (Local Area Network) covers a small area such as a home, office or school. Its <strong>topology</strong> is how the devices are connected.</p>
<ul>
<li><strong>Star</strong>: every device has its own cable to a central device (a switch). It's the most common today, reliable and easy to troubleshoot (one bad cable affects one device), but it needs more cabling and hardware, so it costs more to set up and maintain. If the central switch fails, everyone is offline.</li>
<li><strong>Bus</strong>: all devices tap into one shared backbone cable. It's cheap and simple to set up, but everything shares the same cable, so it slows down with heavy traffic, and one break in the backbone takes the whole network down.</li>
<li><strong>Ring</strong>: each device connects to two neighbours in a loop, and data travels around the ring. It uses little cable, but one broken link or faulty device can disrupt the loop.</li>
</ul>
<h3>Switches and routers</h3>
<p>A <strong>switch</strong> connects devices <em>within</em> a network. It learns which MAC address sits on which port and sends each frame only to the right port. (An old <em>hub</em> blindly copied everything to every port.) A <strong>router</strong> connects <em>different networks</em> together and chooses the path data takes between them. That job is called <strong>routing</strong>. Your home router connects your LAN to your ISP.</p>`,
          questions: [
            text("q1", "What does LAN stand for?", ["local area network"], "L... A... N...", "LAN = Local Area Network."),
            text("q2", "What is the name of the job routers perform: choosing the path data takes between networks?", ["routing"], "The verb from 'route'.", "Routers perform routing."),
            text("q3", "Which device connects multiple devices within a local network and sends data only to the right port?", ["switch", "a switch", "network switch"], "Not a hub, which sends to all ports.", "A switch forwards frames by MAC address to the correct port."),
            choice("q4", "Which topology is the cheapest and simplest to set up?", ["Star", "Bus", "Ring", "Mesh"], 1, "One shared cable.", "Bus uses a single backbone cable, which is cheap but fragile."),
            choice("q5", "Which topology costs the most to set up and maintain, because every device needs its own cable to central hardware?", ["Star", "Bus", "Ring", "None of them"], 0, "Lots of cables to one central switch.", "Star needs more cabling and switch ports, so it costs more."),
          ],
        },
        {
          id: "subnetting", title: "A Primer on Subnetting",
          lab: "subnet",
          body: `<p><strong>Subnetting</strong> means splitting a network into smaller networks (subnets), like cutting a cake so each department gets a slice. It keeps traffic organised and lets you separate sensitive systems. For example, the payment machines go on their own subnet, away from guest Wi-Fi.</p>
<p>A <strong>subnet mask</strong> is a 32-bit number, also written as four octets from 0 to 255, like <code>255.255.255.0</code>. Its 1-bits mark the <em>network part</em> of an IP address and its 0-bits mark the <em>host part</em>. The short form <code>/24</code> means "the first 24 bits are network" (<em>CIDR notation</em>).</p>
<p>In a subnet such as <code>192.168.1.0/24</code>:</p>
<ul><li>The <strong>network address</strong> (<code>192.168.1.0</code>) identifies the network itself, the start of the range.</li><li><strong>Host addresses</strong> (<code>192.168.1.1</code> to <code>192.168.1.254</code>) identify devices.</li><li>The <strong>broadcast address</strong> (<code>192.168.1.255</code>) reaches every device on the subnet at once.</li><li>The <strong>default gateway</strong> is the device (usually the router, often <code>.1</code> or <code>.254</code>) that data goes to when it's headed for <em>another</em> network.</li></ul>
<p>The subnet calculator works all of this out and shows the binary behind it. Try <code>192.168.1.130/24</code>, then <code>10.0.0.200/26</code>.</p>`,
          questions: [
            text("q1", "What is the technical term for dividing a network into smaller pieces?", ["subnetting"], "Sub-net-…", "Subnetting splits a network into subnets."),
            text("q2", "How many bits are in a (IPv4) subnet mask?", ["32"], "Same size as an IPv4 address.", "A subnet mask is 32 bits.", { mode: "number" }),
            text("q3", "What is the range of values one octet of a subnet mask can have? (format: low-high)", ["0-255", "0 - 255", "0 to 255"], "One byte.", "Each octet is 8 bits: 0–255."),
            text("q4", "What address identifies the start of a network?", ["network address", "the network address", "network id"], "Two words: ___ address.", "The network address (all host bits 0) identifies the network."),
            text("q5", "What address type identifies individual devices within a network?", ["host address", "host", "host addresses"], "Devices are called 'hosts'.", "Host addresses identify devices."),
            text("q6", "What do we call the device responsible for sending data to another network?", ["default gateway", "gateway", "the default gateway", "router"], "Two words: default ___.", "The default gateway (usually the router) forwards off-network traffic."),
            text("q7", "Use the calculator: how many usable host addresses does 10.0.0.200/26 have?", ["62"], "Enter it in the subnet lab and read 'Usable hosts'.", "A /26 has 64 addresses; minus network and broadcast leaves 62.", { mode: "number" }),
          ],
        },
        {
          id: "arp", title: "ARP",
          lab: "seq-arp",
          body: `<p>On a local network, frames are delivered using MAC addresses, but applications only know the IP address. <strong>ARP</strong> (Address Resolution Protocol) connects the two: it finds the MAC address that belongs to an IP address.</p>
<ol><li>The laptop wants to reach <code>192.168.1.1</code> but doesn't know its MAC. It broadcasts an <strong>ARP request</strong> to everyone: "Who has 192.168.1.1? Tell 192.168.1.25."</li><li>The device with that IP answers with an <strong>ARP reply</strong>: "192.168.1.1 is at a4:5e:60:c2:19:0b."</li><li>The laptop stores the answer in its <strong>ARP cache</strong> (a table of IP ↔ MAC) for a while, so it doesn't have to ask every time.</li></ol>
<p><strong>Security angle:</strong> ARP has no authentication. Any device can reply, even to requests it wasn't asked, which enables <em>ARP spoofing</em>. An attacker claims to be the router so traffic flows through them (a "man-in-the-middle").</p>`,
          questions: [
            text("q1", "What does ARP stand for?", ["address resolution protocol"], "A... R... P...", "ARP = Address Resolution Protocol."),
            text("q2", "What type of ARP message asks the network 'who has this IP address?'", ["request", "arp request", "an arp request"], "Request or reply?", "The ARP request is broadcast; the owner sends an ARP reply."),
            text("q3", "Which address is the physical identifier of a device's network interface?", ["mac address", "mac", "physical address", "hardware address"], "Burned in at the factory.", "The MAC address is the physical (hardware) identifier."),
            text("q4", "Which address is the logical identifier of a device on a network (it can change between networks)?", ["ip address", "ip", "ip addresses", "logical address"], "Assigned by the network.", "The IP address is the logical identifier."),
          ],
        },
        {
          id: "dhcp", title: "DHCP",
          lab: "seq-dhcp",
          body: `<p>Devices need an IP address, subnet mask, default gateway and DNS server to work on a network. You <em>could</em> type these in by hand (a static configuration), but usually a <strong>DHCP server</strong> (Dynamic Host Configuration Protocol, typically built into your router) hands them out automatically. It's a four-step exchange often remembered as <strong>DORA</strong>:</p>
<ol><li><strong>Discover</strong>: the new device broadcasts "Is there a DHCP server out there?"</li><li><strong>Offer</strong>: the server replies "You can use 192.168.1.42."</li><li><strong>Request</strong>: the device replies "I'd like 192.168.1.42, please."</li><li><strong>ACK</strong> (acknowledge): the server confirms, and the address is <em>leased</em> for a set time.</li></ol>
<p>DHCP uses UDP ports 67 (server) and 68 (client). A rogue DHCP server on a network could hand out a malicious gateway or DNS server, so enterprise switches can block DHCP replies from unauthorised ports.</p>`,
          questions: [
            text("q1", "What type of DHCP packet does a new device first send to find a DHCP server?", ["discover", "dhcp discover", "dhcpdiscover"], "The D in DORA.", "DHCP Discover starts the process."),
            text("q2", "Once offered an IP address, what type of DHCP packet does the device send back?", ["request", "dhcp request", "dhcprequest"], "The R in DORA.", "The device sends a DHCP Request for the offered address."),
            text("q3", "What is the final DHCP packet, sent by the server to confirm the lease?", ["ack", "dhcp ack", "acknowledge", "acknowledgement", "acknowledgment", "dhcpack"], "The A in DORA.", "The server finishes with DHCP ACK (acknowledge)."),
          ],
        },
        {
          id: "next", title: "Continue Your Learning: OSI Model",
          body: `<p>You've covered LAN topologies, switches and routers, subnetting, ARP and DHCP. Next: the OSI model, the framework that ties all these protocols together layer by layer.</p>`,
          questions: [done("I've finished the LAN room.")],
        },
      ],
      recap: ["Topologies: star (reliable, costly), bus (cheap, fragile), ring (loop). Switches link devices by MAC; routers link networks.", "Subnet mask (e.g. 255.255.255.0 = /24) splits network vs host bits; network, host and broadcast addresses; the default gateway leads off-network.", "ARP maps IP → MAC with request/reply and a cache; unauthenticated, so spoofable.", "DHCP DORA: Discover, Offer, Request, ACK."],
    },
    {
      id: "osi-model", thmCode: "osimodelzi", title: "OSI Model", minutes: 30,
      summary: "The seven-layer framework that describes how data moves from an app on one device to an app on another.",
      objectives: ["Name the seven OSI layers in order", "Say what each layer does, with example protocols", "Explain encapsulation"],
      tasks: [
        {
          id: "what", title: "What is the OSI Model?",
          lab: "osi",
          body: `<p>The <strong>OSI model</strong> (Open Systems Interconnection) is a reference framework that splits network communication into <strong>seven layers</strong>. Each layer has one job and relies on the layer below it. It's a way to <em>think and talk</em> about networking. Real networks mostly use the simpler TCP/IP model, but everyone uses OSI layer numbers ("that's a layer 2 problem").</p>
<table><thead><tr><th scope="col">#</th><th scope="col">Layer</th><th scope="col">Job in one line</th></tr></thead><tbody>
<tr><td>7</td><td>Application</td><td>Network services for apps (HTTP, DNS, SMTP)</td></tr>
<tr><td>6</td><td>Presentation</td><td>Formats, encoding, encryption and compression</td></tr>
<tr><td>5</td><td>Session</td><td>Opens, manages and closes conversations</td></tr>
<tr><td>4</td><td>Transport</td><td>End-to-end delivery between apps: TCP/UDP, ports</td></tr>
<tr><td>3</td><td>Network</td><td>Logical addressing and routing: IP, routers</td></tr>
<tr><td>2</td><td>Data Link</td><td>Delivery on the local link: MAC addresses, switches</td></tr>
<tr><td>1</td><td>Physical</td><td>Bits as electrical, light or radio signals</td></tr>
</tbody></table>
<p>A popular way to remember layers 1→7: <em>"Please Do Not Throw Sausage Pizza Away"</em>.</p>
<p><strong>Encapsulation:</strong> as data goes <em>down</em> the layers on the sender, each layer wraps it with its own header (like putting a letter in an envelope, then in a parcel box, then in a mail sack). The receiver unwraps them going <em>up</em>. The explorer lab lets you click through each layer.</p>`,
          questions: [
            text("q1", "How many layers does the OSI model have?", ["7", "seven"], "Please Do Not Throw Sausage Pizza Away.", "The OSI model has seven layers."),
            text("q2", "What is the name for wrapping data with a header at each layer as it moves down the stack?", ["encapsulation"], "Like putting something in a capsule.", "Encapsulation adds headers going down; decapsulation removes them going up."),
          ],
        },
        { id: "l1", title: "Layer 1 - Physical", body: `<p>The <strong>physical layer</strong> moves raw <strong>bits</strong> (1s and 0s) as signals: voltages on copper Ethernet cables, pulses of light in fibre, or radio waves for Wi-Fi and cellular. Cables, connectors, hubs and repeaters live here. Problems at this layer are the most basic: an unplugged cable or weak Wi-Fi signal.</p><p><strong>Security angle:</strong> physical access beats most defences. Someone who can plug into your network port or tap a cable bypasses a lot of protection, so lock server rooms and unused ports.</p>`, questions: [text("q1", "Which OSI layer transmits raw bits as electrical, light or radio signals?", ["physical", "physical layer", "layer 1", "1"], "The lowest layer.", "Layer 1, Physical.")] },
        { id: "l2", title: "Layer 2 - Data Link", body: `<p>The <strong>data link layer</strong> handles delivery between devices on the <em>same local network</em>. It uses <strong>MAC addresses</strong> and packages data into <strong>frames</strong>, adding a checksum to detect corruption. <strong>Switches</strong> work at this layer, as do Ethernet and Wi-Fi (802.11) framing. ARP bridges layers 2 and 3.</p>`, questions: [text("q1", "Which OSI layer uses MAC addresses and frames?", ["data link", "data link layer", "layer 2", "2", "datalink"], "Layer 2.", "Layer 2, Data Link."), text("q2", "What is the unit of data at layer 2 called?", ["frame", "frames"], "Picture frames…", "Layer 2 data units are frames.")] },
        { id: "l3", title: "Layer 3 - Network", body: `<p>The <strong>network layer</strong> gets data between <em>different</em> networks. It uses logical addresses (<strong>IP addresses</strong>) and chooses paths through the internet: <strong>routing</strong>. The data unit is the <strong>packet</strong>. <strong>Routers</strong> work here, using routing protocols such as OSPF (Open Shortest Path First) and BGP to decide the best path. ICMP (ping) also lives here.</p>`, questions: [text("q1", "Which OSI layer handles IP addressing and routing between networks?", ["network", "network layer", "layer 3", "3"], "Routers work here.", "Layer 3, Network."), choice("q2", "Which device operates mainly at layer 3?", ["Hub", "Switch", "Router", "Cable"], 2, "It routes.", "Routers are layer 3 devices.")] },
        { id: "l4", title: "Layer 4 - Transport", body: `<p>The <strong>transport layer</strong> delivers data between <em>applications</em> on the two devices, using <strong>port numbers</strong> to tell apps apart (443 for the web server, 53 for DNS…). Its two main protocols:</p><ul><li><strong>TCP</strong> (Transmission Control Protocol): connection-based and reliable. It sets up a connection first, numbers every piece, resends lost pieces and puts them back in order. Used for web pages, email and file transfers, where every byte matters.</li><li><strong>UDP</strong> (User Datagram Protocol): connectionless, fire-and-forget. Faster, with less overhead, but no delivery guarantee. Used for DNS lookups, video calls, streaming and games, where speed beats perfection.</li></ul><p>TCP data units are called <em>segments</em>; UDP's are <em>datagrams</em>.</p>`, questions: [text("q1", "Which transport protocol is reliable and connection-based?", ["tcp", "transmission control protocol"], "Three letters, T first.", "TCP guarantees ordered, reliable delivery."), choice("q2", "Which protocol would a live video call most likely use, favouring speed over guaranteed delivery?", ["TCP", "UDP", "ARP", "SMTP"], 1, "Fire-and-forget.", "UDP suits real-time traffic where a late packet is useless anyway.")] },
        { id: "l5", title: "Layer 5 - Session", body: `<p>The <strong>session layer</strong> creates, maintains, synchronises and ends <em>sessions</em>, the ongoing conversations between two applications. If you're downloading a large file and the connection hiccups, session-level checkpoints can let it resume. Each conversation is kept separate, so your two browser tabs talking to the same site don't get mixed up. Examples often given are NetBIOS and RPC (remote procedure calls).</p>`, questions: [text("q1", "Which OSI layer creates, maintains and ends conversations (sessions) between applications?", ["session", "session layer", "layer 5", "5"], "The name says it.", "Layer 5, Session.")] },
        { id: "l6", title: "Layer 6 - Presentation", body: `<p>The <strong>presentation layer</strong> makes sure data is in a format both sides understand. It covers character encoding (ASCII, UTF-8), data formats (JPEG, MP4), compression, and <strong>encryption</strong>. HTTPS encryption (TLS) is often placed here in explanations, though TLS doesn't fit neatly into a single layer. Think of it as the translator.</p>`, questions: [text("q1", "Which OSI layer is responsible for data formats, encoding, compression and encryption?", ["presentation", "presentation layer", "layer 6", "6"], "It 'presents' data correctly.", "Layer 6, Presentation.")] },
        { id: "l7", title: "Layer 7 - Application", body: `<p>The <strong>application layer</strong> is where network protocols meet the programs you use. Your browser isn't layer 7 itself, but the protocols it speaks are: <strong>HTTP/HTTPS</strong> (web), <strong>DNS</strong> (names to IPs), <strong>SMTP/IMAP</strong> (email), <strong>FTP/SFTP</strong> (files), <strong>SSH</strong> (remote login). Most attacks that users see, such as phishing sites and web exploits, happen here.</p>`, questions: [text("q1", "Which OSI layer includes protocols like HTTP, DNS and SMTP?", ["application", "application layer", "layer 7", "7"], "The top layer.", "Layer 7, Application.")] },
        {
          id: "practice", title: "Practical - OSI Game",
          lab: "osi",
          body: `<p>Use the explorer to quiz yourself: open the <em>Quiz</em> tab and match each protocol, device or data unit to its layer. Then answer these.</p>`,
          questions: [
            choice("q1", "A network switch forwarding frames by MAC address works at which layer?", ["Layer 1", "Layer 2", "Layer 3", "Layer 7"], 1, "MAC addresses.", "Switches are layer 2 devices."),
            choice("q2", "Put the layers in order from 7 down to 1.", ["Application, Presentation, Session, Transport, Network, Data Link, Physical", "Application, Session, Presentation, Network, Transport, Physical, Data Link", "Physical, Data Link, Network, Transport, Session, Presentation, Application", "Application, Transport, Presentation, Session, Network, Data Link, Physical"], 0, "Away Pizza Sausage Throw Not Do Please.", "7 Application, 6 Presentation, 5 Session, 4 Transport, 3 Network, 2 Data Link, 1 Physical."),
            text("q3", "At which layer number do TCP and UDP operate?", ["4", "layer 4", "four"], "Ports live here.", "TCP and UDP are layer 4 (Transport)."),
          ],
        },
        { id: "next", title: "Continue Your Learning: Packets & Frames", body: `<p>You've got the seven layers and encapsulation. Next: what packets and frames actually contain, and how TCP sets up a connection.</p>`, questions: [done("I've finished the OSI Model room.")] },
      ],
      recap: ["7 Application, 6 Presentation, 5 Session, 4 Transport, 3 Network, 2 Data Link, 1 Physical.", "Encapsulation: each layer adds a header going down; the receiver strips them going up.", "Layer 2 = MAC/frames/switches; layer 3 = IP/packets/routers; layer 4 = TCP/UDP/ports.", "TCP is reliable and connection-based; UDP is fast and connectionless."],
    },
    {
      id: "packets-frames", thmCode: "packetsframes", title: "Packets & Frames", minutes: 30,
      summary: "What's inside a packet, how TCP shakes hands, how UDP differs, and what ports are.",
      objectives: ["Distinguish packets from frames and read common header fields", "Walk through the TCP three-way handshake", "Explain ports and name common ones"],
      tasks: [
        {
          id: "what", title: "What are Packets and Frames",
          body: `<p>Data isn't sent as one big lump. It's split into small pieces that travel independently and are reassembled at the other end. That way a lost piece can be resent without starting over, and many conversations can share the same links.</p>
<ul><li>A <strong>packet</strong> is the layer 3 unit: it carries IP addressing.</li><li>A <strong>frame</strong> is the layer 2 unit: the packet wrapped with MAC addressing for the next hop on the local link. At each router, the frame is unwrapped and a new one is made for the next link, while the packet inside keeps its IP addresses.</li></ul>
<p>An IP packet's <strong>header</strong> includes:</p>
<ul><li><strong>Source and destination IP addresses</strong>: who sent it, and where it's going.</li><li><strong>Time to Live (TTL)</strong>: a counter that each router decreases by 1. When it hits 0, the packet is discarded. This stops lost packets circling forever.</li><li><strong>Protocol</strong>: what's inside (TCP, UDP, ICMP).</li><li><strong>Checksum</strong>: detects header corruption.</li></ul>`,
          questions: [
            text("q1", "Which packet header field is decreased by each router and stops packets looping forever?", ["ttl", "time to live", "time-to-live"], "Three letters, about 'life'.", "Time To Live (TTL) is decremented at each hop; at 0 the packet is dropped."),
            choice("q2", "Which is the layer 2 unit that carries MAC addresses?", ["Packet", "Frame", "Segment", "Bit"], 1, "Picture frame.", "Frames are layer 2; packets are layer 3."),
            text("q3", "Which header field says where a packet came from?", ["source address", "source ip", "source ip address", "source"], "Source or destination?", "The source IP address identifies the sender."),
          ],
        },
        {
          id: "tcp", title: "TCP/IP (The Three-Way Handshake)",
          lab: "seq-tcp",
          body: `<p>Before TCP sends any data, the two sides set up a connection with a <strong>three-way handshake</strong>. It agrees starting <strong>sequence numbers</strong> that later let the receiver put pieces in order and spot missing ones.</p>
<ol><li><strong>SYN</strong> (synchronise): the client says "I'd like to connect; my starting number is <em>x</em>."</li><li><strong>SYN/ACK</strong>: the server replies "Acknowledged (I expect <em>x</em>+1 next), and here's my starting number <em>y</em>."</li><li><strong>ACK</strong>: the client confirms "Got it, I expect <em>y</em>+1." The connection is open and data flows.</li></ol>
<p>Every data segment is then acknowledged. Anything not acknowledged in time is resent. To close, each side sends <strong>FIN</strong> and the other acknowledges it. <strong>RST</strong> (reset) aborts a connection immediately.</p>
<p><strong>Security angle:</strong> port scanners like <code>nmap</code> send SYNs and watch the response. A SYN/ACK means a port is open; an RST means it's closed. A "SYN flood" denial-of-service attack sends huge numbers of SYNs and never completes the handshake, tying up the server.</p>`,
          questions: [
            text("q1", "What is the first message of the TCP three-way handshake?", ["syn", "synchronise", "synchronize"], "Three letters, short for synchronise.", "The client opens with SYN."),
            text("q2", "What does the server send in step two?", ["syn/ack", "syn-ack", "synack", "syn ack", "syn, ack"], "It acknowledges and synchronises at once.", "The server replies SYN/ACK."),
            text("q3", "Which TCP flag abruptly resets (aborts) a connection?", ["rst", "reset"], "Three letters.", "RST resets the connection immediately."),
          ],
        },
        {
          id: "handshake-practice", title: "Practical - Handshake",
          lab: "seq-tcp",
          body: `<p>Step through the handshake in the illustration. For each message, watch the flags and the sequence (SEQ) and acknowledgement (ACK) numbers. Then answer: if the client starts with sequence number 1000, what acknowledgement number does the server send back in its SYN/ACK?</p>`,
          questions: [
            text("q1", "The client's SYN has sequence number 1000. What acknowledgement number does the server's SYN/ACK carry?", ["1001"], "The ACK number is 'the next number I expect'.", "The server acknowledges 1000 + 1 = 1001.", { mode: "number" }),
            choice("q2", "How does TCP close a connection gracefully?", ["Each side sends FIN and the other acknowledges it", "The client sends RST", "It never closes", "The router sends TTL=0"], 0, "Finish.", "Graceful close uses FIN + ACK in each direction; RST is abrupt."),
          ],
        },
        {
          id: "udp", title: "UDP/IP",
          body: `<p><strong>UDP</strong> skips the handshake entirely. The sender just sends datagrams: no connection setup, no acknowledgements, no resending, no ordering. It's <em>stateless</em>. That makes UDP light and fast, and the application decides whether to care about losses.</p>
<table><thead><tr><th scope="col"></th><th scope="col">TCP</th><th scope="col">UDP</th></tr></thead><tbody>
<tr><td>Connection</td><td>Handshake first</td><td>None</td></tr><tr><td>Reliability</td><td>Guaranteed, ordered</td><td>Best effort</td></tr><tr><td>Speed/overhead</td><td>Slower, bigger headers</td><td>Faster, small headers</td></tr><tr><td>Typical uses</td><td>Web, email, file transfer, SSH</td><td>DNS queries, VoIP, video, games, DHCP</td></tr>
</tbody></table>`,
          questions: [
            choice("q1", "Which is true of UDP?", ["It guarantees delivery", "It uses a three-way handshake", "It's stateless: no connection setup or acknowledgements", "It's only used for email"], 2, "Fire and forget.", "UDP is connectionless and stateless."),
            text("q2", "Which protocol (TCP or UDP) does a typical DNS lookup use?", ["udp"], "Small, fast question and answer.", "DNS queries normally use UDP port 53 (falling back to TCP for large responses)."),
          ],
        },
        {
          id: "ports", title: "Ports 101 (Practical)",
          body: `<p>An IP address gets data to the right <em>device</em>. A <strong>port</strong> gets it to the right <em>program</em> on that device, like an apartment number in a building. Ports are numbers from <strong>0 to 65535</strong>. Ports 0–1023 are "well-known" ports reserved for standard services.</p>
<table><thead><tr><th scope="col">Protocol</th><th scope="col">Port</th><th scope="col">Used for</th></tr></thead><tbody>
<tr><td>FTP</td><td>21</td><td>File transfer (unencrypted)</td></tr><tr><td>SSH</td><td>22</td><td>Secure remote login</td></tr><tr><td>Telnet</td><td>23</td><td>Remote login (unencrypted; avoid)</td></tr><tr><td>SMTP</td><td>25</td><td>Sending email between servers</td></tr><tr><td>DNS</td><td>53</td><td>Name lookups</td></tr><tr><td>HTTP</td><td>80</td><td>Web</td></tr><tr><td>HTTPS</td><td>443</td><td>Secure web</td></tr><tr><td>SMB</td><td>445</td><td>Windows file sharing</td></tr><tr><td>RDP</td><td>3389</td><td>Windows Remote Desktop</td></tr>
</tbody></table>
<p>These are defaults: a service can run on any port. An <strong>open port</strong> means a program is listening and reachable. Each open port is a potential way in, which is why attackers scan for them and defenders close the ones they don't need.</p>`,
          questions: [
            text("q1", "Which port does SSH use by default?", ["22"], "Two twos.", "SSH listens on TCP port 22.", { mode: "number" }),
            text("q2", "What is the highest possible port number?", ["65535"], "2^16 − 1", "Ports are 16-bit numbers: 0–65535.", { mode: "number" }),
            text("q3", "Which port does Windows Remote Desktop (RDP) use by default?", ["3389"], "Four digits, starts with 33.", "RDP uses port 3389.", { mode: "number" }),
            choice("q4", "Why do defenders close ports they don't need?", ["To save electricity", "Every open port is a listening program an attacker might reach and exploit", "Closed ports make Wi-Fi faster", "Ports expire otherwise"], 1, "Attack surface.", "Fewer open ports means less attack surface."),
          ],
        },
        { id: "next", title: "Continue Your Learning: Extending Your Network", body: `<p>You now know packets vs frames, IP headers, the TCP handshake, UDP and ports. Next: how networks connect safely to the internet with port forwarding, firewalls and VPNs.</p>`, questions: [done("I've finished the packets and frames room.")] },
      ],
      recap: ["Data travels in pieces: packets (layer 3, IP) inside frames (layer 2, MAC).", "IP header: source/destination IP, TTL (decremented per hop), protocol, checksum.", "TCP handshake: SYN → SYN/ACK → ACK; FIN closes gracefully, RST aborts.", "Ports 0–65535 identify programs: 22 SSH, 53 DNS, 80 HTTP, 443 HTTPS, 3389 RDP."],
    },
    {
      id: "extending-your-network", thmCode: "extendingyournetwork", title: "Extending Your Network", minutes: 20,
      summary: "Port forwarding, firewalls, VPNs and the devices that connect LANs to the wider world.",
      objectives: ["Explain port forwarding and its risk", "Describe how firewall rules are evaluated; stateful vs stateless", "Explain what a VPN does"],
      tasks: [
        {
          id: "portfwd", title: "Introduction to Port Forwarding",
          body: `<p>Devices on your home network use private IPs, so nobody on the internet can reach them directly. <strong>Port forwarding</strong> is a router rule that makes an exception: "traffic arriving at my public IP on port 8080 should be sent to 192.168.1.20 on port 80". It's how people host a game server, camera or website from home.</p>
<p>It's configured on the <strong>router</strong>. Every forwarded port exposes an internal device to the whole internet, where automated scanners constantly look for open ports. Only forward what you truly need, and keep that device patched and protected with a strong password.</p>`,
          questions: [
            choice("q1", "Where is port forwarding configured?", ["On the laptop's keyboard", "On the router", "In the web browser", "On the DNS server"], 1, "The device between your LAN and the internet.", "Port forwarding is a router setting."),
            choice("q2", "What's the main risk of port forwarding?", ["It slows Wi-Fi", "It exposes an internal device to the entire internet", "It changes your MAC address", "It disables DHCP"], 1, "Who can now reach that device?", "Forwarded services are reachable (and scannable) from anywhere."),
          ],
        },
        {
          id: "firewalls", title: "Firewalls 101",
          body: `<p>A <strong>firewall</strong> decides which traffic may enter or leave a network or device, based on <strong>rules</strong>. Rules match things like the source and destination IP address, destination port, protocol and direction, then <strong>allow</strong> or <strong>deny</strong> the traffic. Rules are checked <strong>top to bottom, and the first match wins</strong>. A good rule set ends with "deny everything else" (default deny).</p>
<ul><li><strong>Stateless</strong> firewalls judge every packet on its own against the rules. They're fast and simple, but they don't know whether a packet belongs to a legitimate conversation.</li><li><strong>Stateful</strong> firewalls track connections. Once an outgoing connection is allowed, they automatically let its replies back in, and they can reject packets that don't belong to any known connection. Most modern firewalls are stateful.</li></ul>
<p>Firewalls can be dedicated hardware appliances, part of your router, or software on each computer (Windows Defender Firewall, <code>ufw</code>/<code>iptables</code> on Linux). "Next-generation" firewalls also inspect application-layer (layer 7) content.</p>`,
          questions: [
            choice("q1", "Which type of firewall tracks connections and automatically allows replies to traffic it let out?", ["Stateless", "Stateful", "Physical", "DNS"], 1, "It remembers the 'state'.", "Stateful firewalls track connection state."),
            text("q2", "Firewall rules are checked in order. Which rule applies to a packet?", ["the first match", "first match", "the first matching rule", "first matching rule", "first"], "First/last/most specific?", "The first rule that matches decides; later rules are ignored."),
          ],
        },
        {
          id: "firewall-practice", title: "Practical - Firewall",
          lab: "firewall",
          body: `<p>The lab is an <strong>interactive illustration</strong> of a firewall rule table evaluating sample packets. The packets are made up, but the first-match logic is exactly how real firewalls decide.</p>
<ol><li>Press <em>Evaluate</em> with the starting rules and see which packets are allowed.</li><li>An attacker at <code>203.0.113.9</code> is hammering the web server. Add a rule to <strong>deny</strong> that source, and place it where it will match <em>before</em> the "allow HTTPS" rule.</li></ol>`,
          questions: [
            text("q1", "With the starting rules, how many of the 6 sample packets are allowed?", ["4"], "Press Evaluate and count the ALLOW results.", "HTTPS from anyone (2 packets), HTTP from anyone, and SSH from the admin subnet are allowed: 4. The outside SSH attempt and the RDP attempt hit the final deny rule.", { mode: "number" }),
            choice("q2", "You add 'deny from 203.0.113.9' at the BOTTOM of the list, below 'allow tcp 443 from any'. Will the attacker's HTTPS packets be blocked?", ["Yes, deny rules always win", "No, the earlier allow rule matches first", "Only on Tuesdays", "Yes, the firewall sorts rules automatically"], 1, "First match wins.", "The allow rule matches first, so the deny below it never applies. Order matters."),
          ],
        },
        {
          id: "vpn", title: "VPN Basics",
          body: `<p>A <strong>VPN</strong> (Virtual Private Network) creates an encrypted <strong>tunnel</strong> across an untrusted network, usually the internet. Devices at either end act as if they're on the same private network.</p>
<ul><li><strong>Remote access:</strong> an employee at home connects to the office network as if they were at their desk.</li><li><strong>Site-to-site:</strong> two offices link their networks over the internet.</li><li><strong>Privacy on public Wi-Fi:</strong> the café's network only sees encrypted traffic to the VPN server. Commercial VPNs move trust to the VPN provider, though; they don't make you anonymous.</li></ul>
<p>Common VPN technologies: <strong>IPsec</strong>, <strong>OpenVPN</strong> and <strong>WireGuard</strong>. The old <strong>PPTP</strong> protocol has known weaknesses and shouldn't be used.</p>`,
          questions: [
            text("q1", "What does VPN stand for?", ["virtual private network"], "V... P... N...", "VPN = Virtual Private Network."),
            choice("q2", "Which VPN protocol is outdated and considered insecure?", ["WireGuard", "IPsec", "PPTP", "OpenVPN"], 2, "The oldest of the four.", "PPTP has known cryptographic weaknesses."),
          ],
        },
        {
          id: "devices", title: "LAN Networking Devices",
          lab: "seq-lan",
          body: `<ul><li><strong>Router</strong> (layer 3): connects networks and routes packets between them by IP address. At home it's usually combined with a switch, a Wi-Fi access point, a firewall, NAT and a DHCP server in one box.</li><li><strong>Switch</strong> (layer 2): connects many devices in one LAN, forwarding frames by MAC address. <em>Layer 3 switches</em> can also route between subnets.</li><li><strong>Access point</strong>: bridges wireless devices onto the wired LAN.</li><li><strong>VLANs</strong> (Virtual LANs): a managed switch can split its ports into separate virtual networks, for example staff, guests and cameras. They can't talk to each other unless a router or firewall allows it. That limits how far an attacker can move after compromising one device.</li></ul>
<p>The illustration follows one request from a laptop, through the switch and router (with NAT), to a web server and back.</p>`,
          questions: [
            choice("q1", "What lets one physical switch act as several separate networks (e.g. staff vs guests)?", ["VPN", "VLAN", "DNS", "NAT"], 1, "Virtual LAN.", "VLANs segment a switch into isolated virtual networks."),
            text("q2", "In the illustration, which device translates the laptop's private IP into the public IP?", ["router", "the router", "home router"], "NAT happens at the edge of the LAN.", "The router performs NAT, swapping private for public addresses."),
          ],
        },
        {
          id: "practical", title: "Practical - Network Simulator",
          lab: "subnet",
          body: `<p>Real network simulators are outside the scope of a browser app, so let's use the subnet calculator to answer the question every device asks before sending: <strong>is the destination on my own subnet</strong> (deliver directly via ARP and the switch), <strong>or not</strong> (send it to the default gateway)?</p>
<p>Enter <code>192.168.1.25/24</code> and use the <em>Is this address on the same subnet?</em> box to test <code>192.168.1.200</code> and <code>192.168.2.10</code>.</p>`,
          questions: [
            choice("q1", "A laptop at 192.168.1.25/24 sends to 192.168.2.10. Where does the frame go first?", ["Directly to 192.168.2.10", "To the default gateway (router), because it's a different subnet", "To the DNS server", "Nowhere; it's impossible"], 1, "Check it in the lab.", "192.168.2.10 is outside 192.168.1.0/24, so it goes via the default gateway."),
            choice("q2", "And to 192.168.1.200?", ["Directly on the local network (found via ARP)", "Via the default gateway", "Via the internet", "Via DHCP"], 0, "Same first three octets with a /24.", "Same subnet: the laptop ARPs for its MAC and sends directly."),
          ],
        },
      ],
      recap: ["Port forwarding (on the router) exposes an internal service to the internet: use sparingly.", "Firewalls apply rules top-down, first match wins, ending in default deny; stateful ones track connections.", "VPNs create encrypted tunnels (IPsec, OpenVPN, WireGuard; avoid PPTP).", "Routers link networks (NAT at home), switches link devices, VLANs segment networks; off-subnet traffic goes via the default gateway."],
    },
  ],
  rewind: {
    intro: "Topic Rewind: Network Fundamentals.",
    questions: [
      text("r1", "What protocol does ping use?", ["icmp"], "Four letters.", "ICMP."),
      text("r2", "What are the four DHCP steps? (in order, comma separated)", ["discover, offer, request, ack", "discover, offer, request, acknowledge", "discover, offer, request, acknowledgement", "discover offer request ack", "discover offer request acknowledge", "dora"], "DORA.", "Discover, Offer, Request, ACK."),
      choice("r3", "Which OSI layer uses IP addresses?", ["2", "3", "4", "7"], 1, "Routers.", "Layer 3 (Network)."),
      text("r4", "What are the three messages of the TCP handshake? (comma separated)", ["syn, syn/ack, ack", "syn, syn-ack, ack", "syn, synack, ack", "syn, syn ack, ack", "syn syn/ack ack", "syn syn-ack ack", "syn synack ack"], "SYN…", "SYN, SYN/ACK, ACK."),
      text("r5", "What port does HTTPS use?", ["443"], "Secure web.", "443.", { mode: "number" }),
      choice("r6", "Which address does data go to when leaving the local subnet?", ["Broadcast address", "Default gateway", "Network address", "MAC address"], 1, "The router.", "The default gateway."),
    ],
  },
};
