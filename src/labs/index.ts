import type { LabId } from "../content/types";

export interface LabCtx { toast(msg: string, kind?: "info" | "ok" | "error"): void }
export type LabMount = (el: HTMLElement, ctx: LabCtx) => void | (() => void);
export type LabKind = "real" | "illustration" | "simulation";
export interface LabDef { name: string; kind: LabKind; blurb: string; load: () => Promise<LabMount> }

/** Every hands-on activity, with an honest label of what it is. Code is loaded only when a lab is opened. */
export const LABS: Record<LabId, LabDef> = {
  "terminal-linux": { name: "Linux terminal", kind: "simulation", blurb: "A working Bash-style shell over an in-browser virtual filesystem: ls, cd, cat, grep, pipes, redirection and more.", load: async () => (await import("./terminal")).mountLinux },
  "terminal-windows": { name: "Windows Command Prompt", kind: "simulation", blurb: "A cmd.exe-style shell over a virtual C: drive: dir, cd, type, mkdir, copy, findstr…", load: async () => (await import("./terminal")).mountWindows },
  dns: { name: "DNS lookup (DNS over HTTPS)", kind: "real", blurb: "Real DNS queries to Cloudflare or Google from your browser.", load: async () => (await import("./dns")).mountDns },
  subnet: { name: "Subnet / IP calculator", kind: "real", blurb: "Network, broadcast, host range and binary view for any IPv4 CIDR.", load: async () => (await import("./subnet")).mountSubnet },
  http: { name: "HTTP request builder", kind: "real", blurb: "Send real HTTP requests to CORS-friendly test APIs and read the real status, headers and body.", load: async () => (await import("./http")).mountHttp },
  osi: { name: "OSI model explorer", kind: "illustration", blurb: "The seven layers, what happens at each, and a layer quiz.", load: async () => (await import("./osi")).mountOsi },
  "seq-client-server": { name: "Client–server conversation", kind: "illustration", blurb: "Step through a browser asking a web server for a page.", load: async () => (await import("./sequence")).mountSeq("seq-client-server") },
  "seq-arp": { name: "ARP request and reply", kind: "illustration", blurb: "How a device finds the MAC address for an IP.", load: async () => (await import("./sequence")).mountSeq("seq-arp") },
  "seq-dhcp": { name: "DHCP: DORA", kind: "illustration", blurb: "Discover, Offer, Request, ACK step by step.", load: async () => (await import("./sequence")).mountSeq("seq-dhcp") },
  "seq-tcp": { name: "TCP three-way handshake", kind: "illustration", blurb: "SYN, SYN/ACK, ACK with real sequence-number arithmetic, plus data and a graceful close.", load: async () => (await import("./sequence")).mountSeq("seq-tcp") },
  "seq-lan": { name: "Leaving the LAN (switch, router, NAT)", kind: "illustration", blurb: "Follow a packet from a laptop through a switch and router to the internet.", load: async () => (await import("./sequence")).mountSeq("seq-lan") },
  "seq-dns": { name: "DNS resolution walk-through", kind: "illustration", blurb: "Cache, recursive resolver, root, TLD and authoritative servers.", load: async () => (await import("./sequence")).mountSeq("seq-dns") },
  "seq-web": { name: "Loading a web page, end to end", kind: "illustration", blurb: "DNS, TCP, TLS, HTTP and rendering in order.", load: async () => (await import("./sequence")).mountSeq("seq-web") },
  "base-convert": { name: "Number base converter", kind: "real", blurb: "Binary, octal, decimal and hex, with place values shown.", load: async () => (await import("./numbers")).mountBase },
  color: { name: "Hex colour explorer", kind: "real", blurb: "See #RRGGBB as decimal, binary and an actual colour swatch.", load: async () => (await import("./numbers")).mountColor },
  encoding: { name: "Character encoding inspector", kind: "real", blurb: "Code points and UTF-8/16/32 bytes for any text; decode a code point.", load: async () => (await import("./numbers")).mountEncoding },
  caesar: { name: "Caesar cipher", kind: "real", blurb: "Encrypt, decrypt and brute-force all 25 keys.", load: async () => (await import("./crypto")).mountCaesar },
  webcrypto: { name: "Real cryptography (Web Crypto API)", kind: "real", blurb: "SHA-256 hashing, AES-GCM with a password and RSA-OAEP key pairs, using your browser's built-in crypto.", load: async () => (await import("./crypto")).mountWebCrypto },
  sql: { name: "SQL playground (SQLite in your browser)", kind: "real", blurb: "A real SQLite database (sql.js, WebAssembly) with a bakery dataset, plus an SQL injection demo.", load: async () => (await import("./sql")).mountSql },
  password: { name: "Password strength estimator", kind: "real", blurb: "Estimates guessing time locally. Nothing is sent anywhere.", load: async () => (await import("./password")).mountPassword },
  "component-match": { name: "Match the component", kind: "illustration", blurb: "Match each job to the computer part that does it.", load: async () => (await import("./drills")).mountComponentMatch },
  "boot-order": { name: "Put the boot steps in order", kind: "illustration", blurb: "Arrange the start-up sequence from power button to login screen.", load: async () => (await import("./drills")).mountBootOrder },
  "cia-sort": { name: "CIA Triad sorter", kind: "illustration", blurb: "Decide which pillar each incident hurts most.", load: async () => (await import("./drills")).mountCiaSort },
  firewall: { name: "Firewall rule tester", kind: "illustration", blurb: "Edit an ordered rule table and evaluate sample packets (first match wins).", load: async () => (await import("./firewall")).mountFirewall },
  dirscan: { name: "Directory discovery", kind: "illustration", blurb: "Scan a pretend website with a wordlist and read the status codes.", load: async () => (await import("./security-sims")).mountDirscan },
  siem: { name: "SIEM alert triage", kind: "illustration", blurb: "Investigate made-up log events and block the attacker.", load: async () => (await import("./security-sims")).mountSiem },
  idor: { name: "IDOR: change the ID", kind: "illustration", blurb: "Exploit and then fix a missing ownership check in a pretend shop API.", load: async () => (await import("./security-sims")).mountIdor },
  "html-injection": { name: "HTML injection: unsafe vs safe", kind: "illustration", blurb: "See the same input rendered as HTML and as escaped text.", load: async () => (await import("./security-sims")).mountHtmlInjection },
};
