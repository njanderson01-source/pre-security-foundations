/** Data and pure logic for the security illustrations (pretend systems that exist only in this page). */

export interface ScanHit { path: string; status: number; note: string }
export const PRETEND_SITE: Record<string, { status: number; note: string }> = {
  "/": { status: 200, note: "Home page" },
  "/login": { status: 200, note: "Login form" },
  "/admin": { status: 403, note: "Exists, but access is forbidden" },
  "/images": { status: 301, note: "Redirects to /images/" },
  "/bank-transfer": { status: 200, note: "Unlinked page: not in any menu" },
};
export const DEFAULT_WORDLIST = ["admin", "backup", "login", "images", "test", "api", "bank-transfer", "uploads", "config", "dev", "old", "private"];

/** Request every word as a path and report the status the pretend server gives (404 for anything unknown). */
export function scan(words: string[]): ScanHit[] {
  const seen = new Set<string>();
  const out: ScanHit[] = [];
  for (const raw of words) {
    const w = raw.trim().replace(/^\/+|\/+$/g, "").toLowerCase();
    if (!w || w.length > 60 || !/^[a-z0-9._-]+$/.test(w) || seen.has(w)) continue;
    seen.add(w);
    const path = "/" + w;
    const hit = PRETEND_SITE[path];
    out.push({ path, status: hit?.status ?? 404, note: hit?.note ?? "Not Found" });
  }
  return out;
}

export interface Order { id: number; customer: string; items: string; total: string; address: string }
export const ORDERS: Record<number, Order> = {
  1041: { id: 1041, customer: "riley", items: "2× Croissant", total: "$4.80", address: "12 Elm Row" },
  1042: { id: 1042, customer: "morgan", items: "1× Sourdough Loaf, 1× Espresso", total: "$7.70", address: "5 Harbour View" },
  1043: { id: 1043, customer: "learner", items: "1× Cinnamon Roll", total: "$3.10", address: "(your address)" },
  1044: { id: 1044, customer: "jordan", items: "3× Baguette", total: "$9.60", address: "88 Mill Lane" },
};

/** The pretend API: GET /api/orders/:id as the logged-in user. `fixed` adds the missing ownership check. */
export function getOrder(idText: string, user: string, fixed: boolean): { status: number; body: unknown } {
  if (!/^\d{1,9}$/.test(idText.trim())) return { status: 400, body: { error: "Order ID must be a number" } };
  const o = ORDERS[Number(idText)];
  if (!o) return { status: 404, body: { error: "Order not found" } };
  if (fixed && o.customer !== user) return { status: 403, body: { error: "Forbidden: this order belongs to another customer" } };
  return { status: 200, body: o };
}

export interface LogEvent { time: string; src: string; user: string; event: string; result: "fail" | "success" | "info" }
export interface Alert { id: string; title: string; src: string; real: boolean; why: string }

function siemEvents(): LogEvent[] {
  const ev: LogEvent[] = [
    { time: "08:58:02", src: "10.0.4.12", user: "mchen", event: "VPN login", result: "fail" },
    { time: "08:58:19", src: "10.0.4.12", user: "mchen", event: "VPN login", result: "fail" },
    { time: "08:58:40", src: "10.0.4.12", user: "mchen", event: "VPN login", result: "success" },
    { time: "09:00:00", src: "10.0.9.9", user: "-", event: "Connection attempts to 1,000 ports (weekly scheduled vulnerability scan, change ticket CHG-2231)", result: "info" },
  ];
  for (let i = 0; i < 12; i++) ev.push({ time: `09:14:${String(3 + i * 4).padStart(2, "0")}`, src: "198.51.100.23", user: "jsmith", event: "Online banking login", result: "fail" });
  ev.push({ time: "09:15:02", src: "198.51.100.23", user: "jsmith", event: "Online banking login", result: "success" });
  ev.push({ time: "09:15:40", src: "198.51.100.23", user: "jsmith", event: "New payee added; transfer of $4,900 requested", result: "info" });
  ev.push({ time: "09:21:11", src: "10.0.2.31", user: "aparker", event: "Online banking login", result: "success" });
  return ev;
}
export const SIEM_EVENTS = siemEvents();
export const SIEM_ALERTS: Alert[] = [
  { id: "a1", title: "Multiple failed logins (2) for mchen", src: "10.0.4.12", real: false, why: "Two typos from an internal address, then a normal success: a false positive." },
  { id: "a2", title: "Port scan detected", src: "10.0.9.9", real: false, why: "It's the scheduled, approved vulnerability scanner (change ticket CHG-2231): a false positive." },
  { id: "a3", title: "Possible brute force: 12 failed logins then success for jsmith", src: "198.51.100.23", real: true, why: "An external IP guessed until it got in, then immediately added a payee and moved money: a true positive." },
];
