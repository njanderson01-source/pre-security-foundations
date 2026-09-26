/**
 * Real DNS lookups from the browser using DNS-over-HTTPS JSON APIs (Cloudflare and Google).
 * Both services send CORS headers, so the browser can call them directly. Nothing is proxied.
 */
export const RECORD_TYPES = { A: 1, NS: 2, CNAME: 5, SOA: 6, PTR: 12, MX: 15, TXT: 16, AAAA: 28, CAA: 257 } as const;
export type RecordType = keyof typeof RECORD_TYPES;
const TYPE_NAMES: Record<number, string> = Object.fromEntries(Object.entries(RECORD_TYPES).map(([k, v]) => [v, k]));
const RCODES: Record<number, string> = { 0: "NOERROR", 1: "FORMERR", 2: "SERVFAIL", 3: "NXDOMAIN", 4: "NOTIMP", 5: "REFUSED" };

export const RESOLVERS = {
  cloudflare: { label: "Cloudflare (1.1.1.1)", url: "https://cloudflare-dns.com/dns-query" },
  google: { label: "Google (8.8.8.8)", url: "https://dns.google/resolve" },
} as const;
export type ResolverId = keyof typeof RESOLVERS;

export interface DnsAnswer { name: string; type: string; ttl: number; data: string }
export interface DnsResult {
  resolver: ResolverId; name: string; type: RecordType; status: string; ms: number;
  answers: DnsAnswer[]; authority: DnsAnswer[]; ad: boolean; url: string;
}

/** Validate a hostname (letters, digits, hyphens; labels ≤63; total ≤253). Returns the cleaned name or an error. */
export function validateDomain(input: string): { name: string } | { error: string } {
  let s = input.trim().toLowerCase();
  s = s.replace(/^[a-z]+:\/\//, "").replace(/[/?#].*$/, "").replace(/\.$/, "");
  if (!s) return { error: "Type a domain name, for example example.com." };
  if (s.length > 253) return { error: "A full domain name can be at most 253 characters." };
  const labels = s.split(".");
  for (const l of labels) {
    if (!l) return { error: "Domain names can't have empty parts (two dots in a row)." };
    if (l.length > 63) return { error: `The part "${l.slice(0, 20)}…" is longer than 63 characters, the limit for one label.` };
    if (!/^[a-z0-9_]([a-z0-9-_]*[a-z0-9_])?$/.test(l) && !/^xn--[a-z0-9-]+$/.test(l)) return { error: `"${l}" contains characters that aren't allowed. Use letters, digits and hyphens (not at the start or end).` };
  }
  return { name: s };
}

export function dohUrl(resolver: ResolverId, name: string, type: RecordType) {
  const u = new URL(RESOLVERS[resolver].url);
  u.searchParams.set("name", name);
  u.searchParams.set("type", type);
  return u.toString();
}

interface RawRecord { name: string; type: number; TTL: number; data: string }
export function parseDohJson(json: unknown): { status: string; answers: DnsAnswer[]; authority: DnsAnswer[]; ad: boolean } {
  if (!json || typeof json !== "object" || typeof (json as { Status?: unknown }).Status !== "number") throw new Error("The resolver sent an unexpected response.");
  const j = json as { Status: number; Answer?: RawRecord[]; Authority?: RawRecord[]; AD?: boolean };
  const map = (r: RawRecord): DnsAnswer => ({ name: String(r.name), type: TYPE_NAMES[r.type] ?? `TYPE${r.type}`, ttl: Number(r.TTL), data: String(r.data) });
  return { status: RCODES[j.Status] ?? `RCODE ${j.Status}`, answers: (j.Answer ?? []).map(map), authority: (j.Authority ?? []).map(map), ad: !!j.AD };
}

export async function lookup(name: string, type: RecordType, resolver: ResolverId = "cloudflare", fetchImpl: typeof fetch = fetch, timeoutMs = 8000): Promise<DnsResult> {
  const v = validateDomain(name);
  if ("error" in v) throw new Error(v.error);
  const url = dohUrl(resolver, v.name, type);
  const t0 = performance.now();
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs);
  let res: Response;
  try {
    res = await fetchImpl(url, { headers: { accept: "application/dns-json" }, signal: ctl.signal, cache: "no-store", referrerPolicy: "no-referrer" });
  } catch (e) {
    if ((e as Error).name === "AbortError") throw new Error(`No answer from ${RESOLVERS[resolver].label} within ${timeoutMs / 1000} seconds.`);
    throw new Error(navigator.onLine === false ? "You're offline. DNS lookups need an internet connection." : `Couldn't reach ${RESOLVERS[resolver].label}. A network filter or ad blocker may be blocking DNS-over-HTTPS.`);
  } finally { clearTimeout(timer); }
  if (!res.ok) throw new Error(`The resolver answered with HTTP ${res.status}.`);
  const parsed = parseDohJson(await res.json());
  return { resolver, name: v.name, type, ms: Math.round(performance.now() - t0), url, ...parsed };
}
