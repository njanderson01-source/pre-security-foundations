import { describe, expect, it } from "vitest";
import initSqlJs from "sql.js";
import { evaluate, SAMPLE_PACKETS, START_RULES, srcMatches, validateSrc, type Rule } from "../../src/lib/firewall";
import { DEFAULT_WORDLIST, getOrder, scan, SIEM_ALERTS, SIEM_EVENTS } from "../../src/lib/sims";
import { estimateStrength, humanTime } from "../../src/lib/password";
import { SEED_SQL } from "../../src/labs/sql";
import { SEQS } from "../../src/labs/sequence";
import { LAYERS } from "../../src/labs/osi";

describe("firewall lab", () => {
  it("starting rules allow exactly 4 of the 6 sample packets (lesson answer)", () => {
    const v = evaluate(START_RULES, SAMPLE_PACKETS);
    expect(v.filter((x) => x.action === "allow").length).toBe(4);
    expect(v[4]).toMatchObject({ action: "deny", rule: 3 });
  });
  it("a deny for the attacker at the top blocks their HTTPS: 3 allowed (lesson answer)", () => {
    const rules: Rule[] = [{ action: "deny", proto: "any", port: "any", src: "203.0.113.9" }, ...START_RULES];
    const v = evaluate(rules, SAMPLE_PACKETS);
    expect(v.filter((x) => x.action === "allow").length).toBe(3);
    expect(v[1]).toMatchObject({ action: "deny", rule: 0 });
  });
  it("the same deny at the bottom does nothing (first match wins)", () => {
    const rules: Rule[] = [...START_RULES.slice(0, 3), { action: "deny", proto: "any", port: "any", src: "203.0.113.9" }, START_RULES[3]];
    expect(evaluate(rules, SAMPLE_PACKETS)[1].action).toBe("allow");
  });
  it("implicit deny when no rule matches; CIDR and validation", () => {
    expect(evaluate([], SAMPLE_PACKETS).every((v) => v.action === "deny" && v.rule === null)).toBe(true);
    expect(srcMatches("192.168.1.0/24", "192.168.1.200")).toBe(true);
    expect(srcMatches("192.168.1.0/24", "192.168.2.1")).toBe(false);
    expect(validateSrc("any")).toBeNull();
    expect(validateSrc("10.0.0.0/8")).toBeNull();
    expect(validateSrc("300.1.1.1")).toMatch(/isn't an IPv4/);
  });
});

describe("security illustrations", () => {
  it("directory scan finds /bank-transfer (200) and /admin (403); unknown paths are 404", () => {
    const hits = scan(DEFAULT_WORDLIST);
    expect(hits.find((h) => h.path === "/bank-transfer")?.status).toBe(200);
    expect(hits.find((h) => h.path === "/admin")?.status).toBe(403);
    expect(hits.find((h) => h.path === "/backup")?.status).toBe(404);
    expect(scan(["../etc", "  ", "admin", "ADMIN"]).map((h) => h.path)).toEqual(["/admin"]);
  });
  it("IDOR: 1042 leaks morgan's order until the fix returns 403", () => {
    expect(getOrder("1042", "learner", false)).toMatchObject({ status: 200, body: { customer: "morgan" } });
    expect(getOrder("1042", "learner", true).status).toBe(403);
    expect(getOrder("1043", "learner", true).status).toBe(200);
    expect(getOrder("9999", "learner", false).status).toBe(404);
    expect(getOrder("1 OR 1=1", "learner", false).status).toBe(400);
  });
  it("SIEM: the only true positive is 198.51.100.23 with 12 failures then a success", () => {
    const real = SIEM_ALERTS.filter((a) => a.real);
    expect(real.map((a) => a.src)).toEqual(["198.51.100.23"]);
    const ev = SIEM_EVENTS.filter((e) => e.src === "198.51.100.23");
    expect(ev.filter((e) => e.result === "fail").length).toBe(12);
    expect(ev.some((e) => e.result === "success")).toBe(true);
  });
});

describe("password estimator", () => {
  it("flags common and patterned passwords, rewards long passphrases", () => {
    expect(estimateStrength("password1").score).toBe(0);
    expect(estimateStrength("P@ssw0rd").warnings.join(" ")).toMatch(/common/);
    expect(estimateStrength("Summer2026!").score).toBeLessThanOrEqual(1);
    expect(estimateStrength("correct horse battery staple").score).toBeGreaterThanOrEqual(3);
    expect(estimateStrength("").bits).toBe(0);
  });
  it("formats times", () => {
    expect(humanTime(0.1)).toBe("instantly");
    expect(humanTime(120)).toBe("about 2 minutes");
    expect(humanTime(86400)).toBe("about 1 day");
    expect(humanTime(Infinity)).toMatch(/universe/);
  });
});

describe("explainers", () => {
  it("TCP handshake arithmetic follows the sequence numbers", () => {
    const steps = SEQS["seq-tcp"].steps({ x: 1000, y: 5000 });
    expect(steps[0].label).toContain("seq=1000");
    expect(steps[1].label).toContain("ack=1001");
    expect(steps[2].label).toContain("ack=5001");
    expect(steps[4].label).toContain("ack=1101");
  });
  it("OSI layers are 7..1 with the right names", () => {
    expect(LAYERS.map((l) => l.n)).toEqual([7, 6, 5, 4, 3, 2, 1]);
    expect(LAYERS.map((l) => l.name)).toEqual(["Application", "Presentation", "Session", "Transport", "Network", "Data Link", "Physical"]);
  });
});

describe("SQL lab dataset (real SQLite via sql.js)", () => {
  it("answers the Software Basics questions", async () => {
    const SQL = await initSqlJs();
    const db = new SQL.Database();
    db.run(SEED_SQL);
    const one = (q: string) => db.exec(q)[0].values;
    expect(one("SELECT COUNT(*) FROM products;")[0][0]).toBe(8);
    expect(one("SELECT name FROM products WHERE in_stock = 0;")).toEqual([["Rye Bread"]]);
    expect(one("SELECT name FROM products ORDER BY price LIMIT 1;")[0][0]).toBe("Espresso");
    expect(one("SELECT username FROM users WHERE role = 'admin';")).toEqual([["priya"]]);
    // The injection example returns every user; the parameterised version returns none.
    expect(one("SELECT id FROM users WHERE username = '' OR '1'='1';").length).toBe(5);
    const st = db.prepare("SELECT id FROM users WHERE username = ?"); st.bind(["' OR '1'='1"]); expect(st.step()).toBe(false); st.free();
  });
});
