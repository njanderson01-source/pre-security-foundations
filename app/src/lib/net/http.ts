/**
 * HTTP request builder: sends REAL requests with fetch() to a short allow-list of public, CORS-enabled endpoints
 * (the same list is in the Content-Security-Policy connect-src). The browser enforces CORS, so only
 * "CORS-safelisted" response headers plus the ones the server exposes are readable by this page.
 */
export const HTTP_METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"] as const;
export type HttpMethod = (typeof HTTP_METHODS)[number];

export const ALLOWED_HOSTS: Record<string, { cors: boolean; note: string }> = {
  "httpbin.org": { cors: true, note: "Echoes your request back. Try /get, /post, /status/404, /headers, /cookies/set?x=1" },
  "jsonplaceholder.typicode.com": { cors: true, note: "Fake REST API: /posts/1, /users, POST /posts (nothing is really saved)" },
  "api.github.com": { cors: true, note: "Real public API: /zen, /users/octocat, /repos/git/git. Exposes rate-limit headers." },
  "dns.google": { cors: true, note: "DNS over HTTPS: /resolve?name=example.com&type=A" },
  "cloudflare-dns.com": { cors: true, note: "DNS over HTTPS (send Accept: application/dns-json): /dns-query?name=example.com" },
  "example.com": { cors: false, note: "No CORS headers: the browser will block this page from reading the response (on purpose, to show CORS)." },
};

export const PRESETS: { label: string; method: HttpMethod; url: string; body?: string; headers?: [string, string][] }[] = [
  { label: "GET a page of JSON", method: "GET", url: "https://httpbin.org/get?course=presec" },
  { label: "POST form data", method: "POST", url: "https://httpbin.org/post", body: '{"username":"learner","message":"hello"}', headers: [["Content-Type", "application/json"]] },
  { label: "404 Not Found", method: "GET", url: "https://httpbin.org/status/404" },
  { label: "500 Server Error", method: "GET", url: "https://httpbin.org/status/500" },
  { label: "PUT (update)", method: "PUT", url: "https://jsonplaceholder.typicode.com/posts/1", body: '{"id":1,"title":"updated title"}', headers: [["Content-Type", "application/json"]] },
  { label: "DELETE", method: "DELETE", url: "https://jsonplaceholder.typicode.com/posts/1" },
  { label: "GitHub API", method: "GET", url: "https://api.github.com/zen" },
  { label: "Blocked by CORS", method: "GET", url: "https://example.com/" },
];

/** Headers a web page is not allowed to set (the browser controls them). */
export const FORBIDDEN_REQUEST_HEADERS = ["accept-charset", "accept-encoding", "access-control-request-headers", "access-control-request-method", "connection", "content-length", "cookie", "date", "dnt", "expect", "host", "keep-alive", "origin", "referer", "te", "trailer", "transfer-encoding", "upgrade", "via", "user-agent"];

export interface BuiltRequest { method: HttpMethod; url: URL; headers: [string, string][]; body?: string; warnings: string[] }

export function buildRequest(method: string, rawUrl: string, headers: [string, string][], body: string): BuiltRequest | { error: string } {
  const m = method.toUpperCase() as HttpMethod;
  if (!HTTP_METHODS.includes(m)) return { error: `Unsupported method "${method}".` };
  let url: URL;
  try { url = new URL(rawUrl.trim()); } catch { return { error: "That isn't a complete URL. Start with https://, for example https://httpbin.org/get" }; }
  if (url.protocol !== "https:") return { error: "Only https:// URLs are allowed (this page is served over HTTPS, and browsers block insecure requests from secure pages)." };
  if (url.username || url.password) return { error: "Don't put usernames or passwords in URLs." };
  if (!(url.hostname in ALLOWED_HOSTS)) return { error: `${url.hostname} isn't on this app's allow-list. For safety the app's security policy only allows: ${Object.keys(ALLOWED_HOSTS).join(", ")}.` };
  const warnings: string[] = [];
  const clean: [string, string][] = [];
  for (const [k, v] of headers) {
    const name = k.trim();
    if (!name && !v.trim()) continue;
    if (!/^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/.test(name)) return { error: `"${name}" isn't a valid header name (letters, digits and - only).` };
    if (/[\r\n]/.test(v)) return { error: "Header values can't contain line breaks." };
    if (FORBIDDEN_REQUEST_HEADERS.includes(name.toLowerCase()) || /^(proxy-|sec-)/i.test(name)) { warnings.push(`The browser doesn't let web pages set "${name}", so it was left out.`); continue; }
    clean.push([name, v.trim()]);
  }
  let b: string | undefined;
  if (body && (m === "GET" || m === "HEAD")) warnings.push(`${m} requests can't have a body, so it was ignored.`);
  else if (body) b = body.slice(0, 20000);
  if (clean.some(([k]) => !["accept", "accept-language", "content-language", "content-type"].includes(k.toLowerCase())) || !["GET", "HEAD", "POST"].includes(m))
    warnings.push("This request needs a CORS preflight: the browser first sends an OPTIONS request to ask the server's permission.");
  if (!ALLOWED_HOSTS[url.hostname].cors) warnings.push("This server doesn't send CORS headers, so the browser will hide the response from this page.");
  return { method: m, url, headers: clean, body: b, warnings };
}

/** An approximate raw HTTP/1.1 request, for learning. The browser adds more headers of its own. */
export function rawRequestPreview(r: BuiltRequest): string {
  const lines = [`${r.method} ${r.url.pathname}${r.url.search} HTTP/1.1`, `Host: ${r.url.host}`, ...r.headers.map(([k, v]) => `${k}: ${v}`)];
  if (r.body !== undefined) lines.push(`Content-Length: ${new TextEncoder().encode(r.body).length}`);
  lines.push("", r.body ?? "");
  return lines.join("\n");
}

export interface HttpResult {
  ok: boolean; status: number; statusText: string; ms: number; url: string; redirected: boolean;
  headers: [string, string][]; body: string; truncated: boolean;
}

export function statusMeaning(code: number): string {
  const known: Record<number, string> = {
    200: "OK: the request worked.", 201: "Created: a new resource was made.", 204: "No Content: it worked, nothing to send back.",
    301: "Moved Permanently: the page has a new address.", 302: "Found: temporary redirect.", 304: "Not Modified: use your cached copy.",
    400: "Bad Request: the server couldn't understand the request.", 401: "Unauthorized: you need to log in (authenticate).", 403: "Forbidden: you're not allowed, even if logged in.",
    404: "Not Found: nothing exists at that address.", 405: "Method Not Allowed: this URL doesn't accept that method.", 429: "Too Many Requests: slow down (rate limit).",
    500: "Internal Server Error: the server hit a problem.", 502: "Bad Gateway: a server in the middle got a bad answer.", 503: "Service Unavailable: the server is overloaded or down.",
  };
  if (known[code]) return known[code];
  if (code >= 100 && code < 200) return "1xx Informational"; if (code < 300) return "2xx Success"; if (code < 400) return "3xx Redirection";
  if (code < 500) return "4xx Client error: something about the request was wrong"; return "5xx Server error: the server failed";
}

export async function sendRequest(r: BuiltRequest, fetchImpl: typeof fetch = fetch, timeoutMs = 10000): Promise<HttpResult> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs);
  const t0 = performance.now();
  let res: Response;
  try {
    res = await fetchImpl(r.url.toString(), { method: r.method, headers: r.headers, body: r.body, signal: ctl.signal, credentials: "omit", cache: "no-store", redirect: "follow", referrerPolicy: "no-referrer", mode: "cors" });
  } catch (e) {
    clearTimeout(timer);
    if ((e as Error).name === "AbortError") throw new Error(`No response within ${timeoutMs / 1000} seconds.`);
    if (typeof navigator !== "undefined" && navigator.onLine === false) throw new Error("You're offline. This tool sends real requests, so it needs an internet connection.");
    throw new Error("The browser blocked or couldn't complete the request. The usual reason is CORS: the server didn't send an Access-Control-Allow-Origin header allowing this site, so the browser hides the response. (It can also be a network problem or a blocker extension.) Browsers don't tell pages which one, on purpose.");
  }
  const text = r.method === "HEAD" ? "" : await res.text().catch(() => "");
  clearTimeout(timer);
  const headers: [string, string][] = [];
  res.headers.forEach((v, k) => headers.push([k, v]));
  headers.sort((a, b) => a[0].localeCompare(b[0]));
  const MAX = 20000;
  return { ok: res.ok, status: res.status, statusText: res.statusText, ms: Math.round(performance.now() - t0), url: res.url, redirected: res.redirected, headers, body: text.slice(0, MAX), truncated: text.length > MAX };
}
