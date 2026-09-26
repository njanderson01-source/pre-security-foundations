import { parseCidr, parseIPv4, sameSubnet } from "./net/subnet";

export type Proto = "tcp" | "udp" | "any";
export interface Rule { action: "allow" | "deny"; proto: Proto; port: number | "any"; src: string /* "any", an IPv4, or CIDR */ }
export interface Packet { label: string; src: string; proto: "tcp" | "udp"; port: number }
export interface Verdict { packet: Packet; action: "allow" | "deny"; rule: number | null }

export const START_RULES: Rule[] = [
  { action: "allow", proto: "tcp", port: 443, src: "any" },
  { action: "allow", proto: "tcp", port: 80, src: "any" },
  { action: "allow", proto: "tcp", port: 22, src: "192.168.1.0/24" },
  { action: "deny", proto: "any", port: "any", src: "any" },
];

export const SAMPLE_PACKETS: Packet[] = [
  { label: "Customer visits the website over HTTPS", src: "198.51.100.77", proto: "tcp", port: 443 },
  { label: "Flagged attacker hits the website over HTTPS", src: "203.0.113.9", proto: "tcp", port: 443 },
  { label: "Old bookmark uses plain HTTP", src: "192.0.2.44", proto: "tcp", port: 80 },
  { label: "Admin connects with SSH from the office LAN", src: "192.168.1.10", proto: "tcp", port: 22 },
  { label: "Unknown host tries SSH from the internet", src: "203.0.113.50", proto: "tcp", port: 22 },
  { label: "Remote Desktop (RDP) attempt from the internet", src: "198.51.100.200", proto: "tcp", port: 3389 },
];

/** Validate a rule's source field. Returns an error message or null. */
export function validateSrc(src: string): string | null {
  const s = src.trim().toLowerCase();
  if (s === "any") return null;
  if (s.includes("/")) { const c = parseCidr(s); return "error" in c ? c.error : null; }
  return parseIPv4(s) === null ? `"${src}" isn't an IPv4 address, a CIDR range like 192.168.1.0/24, or "any".` : null;
}

export function srcMatches(ruleSrc: string, ip: string): boolean {
  const s = ruleSrc.trim().toLowerCase();
  if (s === "any") return true;
  const addr = parseIPv4(ip);
  if (addr === null) return false;
  if (s.includes("/")) { const c = parseCidr(s); return !("error" in c) && sameSubnet(c.ip, addr, c.prefix); }
  return parseIPv4(s) === addr;
}

export function ruleMatches(r: Rule, p: Packet): boolean {
  return (r.proto === "any" || r.proto === p.proto) && (r.port === "any" || r.port === p.port) && srcMatches(r.src, p.src);
}

/** First matching rule wins; if nothing matches, the default is deny (implicit deny). */
export function evaluate(rules: Rule[], packets: Packet[]): Verdict[] {
  return packets.map((packet) => {
    const i = rules.findIndex((r) => ruleMatches(r, packet));
    return { packet, action: i >= 0 ? rules[i].action : "deny", rule: i >= 0 ? i : null };
  });
}

export const ruleText = (r: Rule) => `${r.action} ${r.proto} port ${r.port} from ${r.src}`;
