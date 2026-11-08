import { describe, expect, it, vi } from "vitest";
import { parseCidr, parseIPv4, subnetInfo, maskToPrefix, prefixToMask, sameSubnet, formatIPv4, scopeOf } from "../../src/lib/net/subnet";
import { validateDomain, parseDohJson, dohUrl, lookup } from "../../src/lib/net/dns";
import { buildRequest, rawRequestPreview, sendRequest, statusMeaning } from "../../src/lib/net/http";

describe("subnet", () => {
  it("parses IPv4 strictly", () => {
    expect(parseIPv4("192.168.1.10")).toBe(3232235786);
    for (const bad of ["256.1.1.1", "1.2.3", "01.2.3.4", "a.b.c.d", "1.2.3.4.5", ""]) expect(parseIPv4(bad)).toBeNull();
  });
  it("mask <-> prefix", () => {
    expect(formatIPv4(prefixToMask(24))).toBe("255.255.255.0");
    expect(formatIPv4(prefixToMask(0))).toBe("0.0.0.0");
    expect(maskToPrefix(parseIPv4("255.255.240.0")!)).toBe(20);
    expect(maskToPrefix(parseIPv4("255.0.255.0")!)).toBeNull();
  });
  it("/24", () => {
    const i = subnetInfo(parseIPv4("192.168.1.130")!, 24);
    expect(i).toMatchObject({ network: "192.168.1.0", broadcast: "192.168.1.255", firstHost: "192.168.1.1", lastHost: "192.168.1.254", usableHosts: 254, totalAddresses: 256, mask: "255.255.255.0", wildcard: "0.0.0.255", ipClass: "C" });
    expect(i.scope).toMatch(/^Private/);
    expect(i.binary.mask).toBe("11111111.11111111.11111111.00000000");
  });
  it("/26 and /20 and edge prefixes", () => {
    expect(subnetInfo(parseIPv4("10.0.0.200")!, 26)).toMatchObject({ network: "10.0.0.192", broadcast: "10.0.0.255", usableHosts: 62 });
    expect(subnetInfo(parseIPv4("172.16.37.9")!, 20)).toMatchObject({ network: "172.16.32.0", broadcast: "172.16.47.255", usableHosts: 4094 });
    expect(subnetInfo(parseIPv4("8.8.8.8")!, 32)).toMatchObject({ usableHosts: 1, broadcast: null, firstHost: "8.8.8.8" });
    expect(subnetInfo(parseIPv4("10.1.1.0")!, 31)).toMatchObject({ usableHosts: 2, broadcast: null });
    expect(subnetInfo(parseIPv4("1.2.3.4")!, 0)).toMatchObject({ network: "0.0.0.0", broadcast: "255.255.255.255", totalAddresses: 4294967296 });
  });
  it("parseCidr forms and errors", () => {
    expect(parseCidr("10.0.0.5/8")).toEqual({ ip: parseIPv4("10.0.0.5"), prefix: 8 });
    expect(parseCidr("10.0.0.5 255.255.0.0")).toEqual({ ip: parseIPv4("10.0.0.5"), prefix: 16 });
    expect(parseCidr("10.0.0.5/33")).toHaveProperty("error");
    expect(parseCidr("10.0.0.5")).toHaveProperty("error");
    expect(parseCidr("10.0.0.5 255.0.255.0")).toHaveProperty("error");
    expect(parseCidr("hello")).toHaveProperty("error");
  });
  it("sameSubnet and scopes", () => {
    expect(sameSubnet(parseIPv4("192.168.1.5")!, parseIPv4("192.168.1.200")!, 24)).toBe(true);
    expect(sameSubnet(parseIPv4("192.168.1.5")!, parseIPv4("192.168.2.5")!, 24)).toBe(false);
    expect(scopeOf(parseIPv4("127.0.0.1")!)).toMatch(/Loopback/);
    expect(scopeOf(parseIPv4("169.254.3.3")!)).toMatch(/Link-local/);
    expect(scopeOf(parseIPv4("8.8.8.8")!)).toMatch(/Public/);
    expect(scopeOf(parseIPv4("203.0.113.9")!)).toMatch(/Documentation/);
  });
});

describe("dns", () => {
  it("validates domains", () => {
    expect(validateDomain(" https://Example.COM/path ")).toEqual({ name: "example.com" });
    expect(validateDomain("example.com.")).toEqual({ name: "example.com" });
    expect(validateDomain("")).toHaveProperty("error");
    expect(validateDomain("a..b")).toHaveProperty("error");
    expect(validateDomain("-bad.com")).toHaveProperty("error");
    expect(validateDomain("x".repeat(64) + ".com")).toHaveProperty("error");
    expect(validateDomain("bad domain.com")).toHaveProperty("error");
  });
  it("builds DoH URLs", () => {
    expect(dohUrl("google", "example.com", "MX")).toBe("https://dns.google/resolve?name=example.com&type=MX");
    expect(dohUrl("cloudflare", "example.com", "A")).toBe("https://cloudflare-dns.com/dns-query?name=example.com&type=A");
  });
  it("parses resolver JSON", () => {
    const r = parseDohJson({ Status: 0, AD: true, Answer: [{ name: "example.com.", type: 1, TTL: 300, data: "93.184.215.14" }, { name: "x.", type: 99, TTL: 1, data: "y" }] });
    expect(r.status).toBe("NOERROR");
    expect(r.answers[0]).toEqual({ name: "example.com.", type: "A", ttl: 300, data: "93.184.215.14" });
    expect(r.answers[1].type).toBe("TYPE99");
    expect(parseDohJson({ Status: 3 }).status).toBe("NXDOMAIN");
    expect(() => parseDohJson({ nope: 1 })).toThrow();
  });
  it("lookup uses fetch and reports HTTP errors / network errors clearly", async () => {
    const ok = vi.fn(async () => new Response(JSON.stringify({ Status: 0, Answer: [{ name: "a.", type: 28, TTL: 5, data: "::1" }] }), { status: 200 }));
    const r = await lookup("a.com", "AAAA", "cloudflare", ok as unknown as typeof fetch);
    expect(r.answers[0].type).toBe("AAAA");
    expect(ok).toHaveBeenCalledWith("https://cloudflare-dns.com/dns-query?name=a.com&type=AAAA", expect.objectContaining({ headers: { accept: "application/dns-json" } }));
    await expect(lookup("a.com", "A", "google", (async () => new Response("x", { status: 502 })) as unknown as typeof fetch)).rejects.toThrow("HTTP 502");
    await expect(lookup("a.com", "A", "google", (async () => { throw new TypeError("Failed"); }) as unknown as typeof fetch)).rejects.toThrow(/Couldn't reach|offline/);
    await expect(lookup("bad name", "A")).rejects.toThrow(/characters/);
  });
});

describe("http builder", () => {
  it("validates URL, host allow-list, headers and body", () => {
    expect(buildRequest("GET", "not a url", [], "")).toHaveProperty("error");
    expect(buildRequest("GET", "http://httpbin.org/get", [], "")).toHaveProperty("error");
    expect((buildRequest("GET", "https://evil.example/", [], "") as { error: string }).error).toMatch(/allow-list/);
    expect(buildRequest("TRACE", "https://httpbin.org/get", [], "")).toHaveProperty("error");
    expect(buildRequest("GET", "https://httpbin.org/get", [["bad header", "x"]], "")).toHaveProperty("error");
    expect(buildRequest("GET", "https://httpbin.org/get", [["X-A", "a\nb"]], "")).toHaveProperty("error");
    const r = buildRequest("GET", "https://httpbin.org/get?a=1", [["Cookie", "x=1"], ["X-Test", "1"]], "body") as Exclude<ReturnType<typeof buildRequest>, { error: string }>;
    expect(r.headers).toEqual([["X-Test", "1"]]);
    expect(r.body).toBeUndefined();
    expect(r.warnings.join(" ")).toMatch(/Cookie.*left out/);
    expect(r.warnings.join(" ")).toMatch(/can't have a body/);
    expect(r.warnings.join(" ")).toMatch(/preflight/);
    expect(rawRequestPreview(r)).toBe("GET /get?a=1 HTTP/1.1\nHost: httpbin.org\nX-Test: 1\n\n");
    const cors = buildRequest("GET", "https://example.com/", [], "") as { warnings: string[] };
    expect(cors.warnings.join(" ")).toMatch(/doesn't send CORS/);
  });
  it("sends with fetch and returns status and headers", async () => {
    const f = vi.fn(async (_u: unknown, _i?: RequestInit) => new Response('{"ok":true}', { status: 201, statusText: "Created", headers: { "content-type": "application/json" } }));
    const r = buildRequest("POST", "https://httpbin.org/post", [["Content-Type", "application/json"]], '{"a":1}') as Exclude<ReturnType<typeof buildRequest>, { error: string }>;
    const res = await sendRequest(r, f as unknown as typeof fetch);
    expect(res.status).toBe(201);
    expect(res.headers).toContainEqual(["content-type", "application/json"]);
    expect(res.body).toBe('{"ok":true}');
    expect(f.mock.calls[0][1]).toMatchObject({ method: "POST", credentials: "omit", body: '{"a":1}' });
  });
  it("explains CORS/network failures", async () => {
    const r = buildRequest("GET", "https://example.com/", [], "") as Exclude<ReturnType<typeof buildRequest>, { error: string }>;
    await expect(sendRequest(r, (async () => { throw new TypeError("Failed to fetch"); }) as unknown as typeof fetch)).rejects.toThrow(/CORS/);
  });
  it("status meanings", () => {
    expect(statusMeaning(404)).toMatch(/Not Found/);
    expect(statusMeaning(418)).toMatch(/4xx/);
    expect(statusMeaning(599)).toMatch(/5xx/);
  });
});
