/** IPv4 / CIDR maths used by the subnet calculator. Pure functions, no network access. */
export function parseIPv4(s: string): number | null {
  const m = s.trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!m) return null;
  const o = m.slice(1).map(Number);
  if (o.some((x, i) => x > 255 || (m[i + 1].length > 1 && m[i + 1].startsWith("0")))) return null;
  return ((o[0] << 24) >>> 0) + (o[1] << 16) + (o[2] << 8) + o[3];
}
export function formatIPv4(n: number): string {
  return [24, 16, 8, 0].map((s) => (n >>> s) & 255).join(".");
}
export function toBinary(n: number): string {
  return [24, 16, 8, 0].map((s) => ((n >>> s) & 255).toString(2).padStart(8, "0")).join(".");
}
export function prefixToMask(prefix: number): number {
  return prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
}
/** Returns the prefix length for a valid (contiguous) mask, else null. */
export function maskToPrefix(mask: number): number | null {
  const inv = ~mask >>> 0;
  if ((inv & (inv + 1)) !== 0) return null;
  let p = 0; for (let i = 31; i >= 0; i--) { if ((mask >>> i) & 1) p++; else break; }
  return p;
}

export interface SubnetInfo {
  ip: string; prefix: number; mask: string; wildcard: string;
  network: string; broadcast: string | null; firstHost: string | null; lastHost: string | null;
  totalAddresses: number; usableHosts: number;
  ipClass: "A" | "B" | "C" | "D (multicast)" | "E (reserved)";
  scope: string; binary: { ip: string; mask: string; network: string };
}

export function scopeOf(n: number): string {
  const a = n >>> 24, b = (n >>> 16) & 255;
  if (a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)) return "Private (RFC 1918): used inside home and office networks, not routed on the internet";
  if (a === 127) return "Loopback: the device talking to itself";
  if (a === 169 && b === 254) return "Link-local (APIPA): self-assigned when no DHCP server answered";
  if (a === 100 && b >= 64 && b <= 127) return "Carrier-grade NAT (RFC 6598): shared ISP address space";
  if ((a === 192 && b === 0 && ((n >>> 8) & 255) === 2) || (a === 198 && b === 51 && ((n >>> 8) & 255) === 100) || (a === 203 && b === 0 && ((n >>> 8) & 255) === 113)) return "Documentation (RFC 5737): reserved for examples";
  if (a >= 224 && a <= 239) return "Multicast";
  if (a >= 240) return "Reserved";
  if (a === 0) return "\"This network\" (special use)";
  return "Public: routable on the internet";
}

export function classOf(n: number): SubnetInfo["ipClass"] {
  const a = n >>> 24;
  if (a < 128) return "A"; if (a < 192) return "B"; if (a < 224) return "C"; if (a < 240) return "D (multicast)"; return "E (reserved)";
}

/** Accepts "192.168.1.10/24", "192.168.1.10 255.255.255.0" or ip + separate prefix/mask. */
export function parseCidr(input: string): { ip: number; prefix: number } | { error: string } {
  const s = input.trim();
  const m = s.match(/^([\d.]+)\s*(?:\/\s*(\d{1,2})|\s+([\d.]+))?$/);
  if (!m) return { error: "Enter an IPv4 address with a prefix, like 192.168.1.10/24 or 10.0.0.5 255.0.0.0." };
  const ip = parseIPv4(m[1]);
  if (ip === null) return { error: `"${m[1]}" is not a valid IPv4 address (four numbers 0–255 separated by dots).` };
  if (m[2] !== undefined) {
    const p = Number(m[2]);
    if (p > 32) return { error: "The prefix must be between /0 and /32." };
    return { ip, prefix: p };
  }
  if (m[3] !== undefined) {
    const mask = parseIPv4(m[3]);
    const p = mask === null ? null : maskToPrefix(mask);
    if (p === null) return { error: `"${m[3]}" is not a valid subnet mask (the 1-bits must be contiguous, e.g. 255.255.255.0).` };
    return { ip, prefix: p };
  }
  return { error: "Add a prefix (e.g. /24) or a subnet mask (e.g. 255.255.255.0)." };
}

export function subnetInfo(ip: number, prefix: number): SubnetInfo {
  const mask = prefixToMask(prefix);
  const network = (ip & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;
  const total = 2 ** (32 - prefix);
  let first: number | null, last: number | null, usable: number, bcast: number | null = broadcast;
  if (prefix === 32) { first = last = network; usable = 1; bcast = null; }
  else if (prefix === 31) { first = network; last = broadcast; usable = 2; bcast = null; } // RFC 3021 point-to-point
  else { first = network + 1; last = broadcast - 1; usable = total - 2; }
  return {
    ip: formatIPv4(ip), prefix, mask: formatIPv4(mask), wildcard: formatIPv4(~mask >>> 0),
    network: formatIPv4(network), broadcast: bcast === null ? null : formatIPv4(bcast),
    firstHost: first === null ? null : formatIPv4(first), lastHost: last === null ? null : formatIPv4(last),
    totalAddresses: total, usableHosts: usable, ipClass: classOf(ip), scope: scopeOf(ip),
    binary: { ip: toBinary(ip), mask: toBinary(mask), network: toBinary(network) },
  };
}

/** Is `other` inside the same subnet (i.e. reachable without the default gateway)? */
export function sameSubnet(a: number, b: number, prefix: number) {
  const m = prefixToMask(prefix);
  return ((a & m) >>> 0) === ((b & m) >>> 0);
}
