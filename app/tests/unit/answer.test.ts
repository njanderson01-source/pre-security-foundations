import { describe, expect, it } from "vitest";
import { checkAnswer, checkText, normalizeText } from "../../src/lib/answer";

describe("normalizeText", () => {
  it("lowercases, trims, collapses spaces, strips trailing punctuation and articles", () => {
    expect(normalizeText("  The   Domain Name System. ")).toBe("domain name system");
    expect(normalizeText("“Permission denied”")).toBe("'permission denied'".replace(/'/g, "")); // smart quotes stripped
  });
});

describe("checkText plain", () => {
  const q = { accept: ["Domain Name System"] };
  it("accepts case/spacing/punctuation variants", () => {
    for (const v of ["domain name system", "DOMAIN NAME SYSTEM", " Domain  Name System. ", "the domain name system", "Domain-Name-System"]) expect(checkText(q, v)).toBe(true);
  });
  it("rejects wrong or empty answers", () => {
    for (const v of ["", "   ", "domain system", "DNS server", "name domain system"]) expect(checkText(q, v)).toBe(false);
  });
  it("accepts any listed alternative", () => {
    expect(checkText({ accept: ["pentester", "penetration tester"] }, "Pen-Tester")).toBe(true);
    expect(checkText({ accept: ["pentester", "penetration tester"] }, "Penetration Testers")).toBe(false);
  });
  it("caps very long input", () => { expect(checkText(q, "x".repeat(100000))).toBe(false); });
});

describe("checkText modes", () => {
  it("hex ignores 0x, #, spaces, case and leading zeros", () => {
    const q = { accept: ["FF"], mode: "hex" as const };
    for (const v of ["ff", "0xFF", "#ff", "0x00ff", " F F "]) expect(checkText(q, v)).toBe(true);
    expect(checkText(q, "FE")).toBe(false);
  });
  it("binary ignores spaces and leading zeros", () => {
    const q = { accept: ["11111111"], mode: "binary" as const };
    expect(checkText(q, "1111 1111")).toBe(true);
    expect(checkText(q, "0b11111111")).toBe(true);
    expect(checkText(q, "1111 1110")).toBe(false);
  });
  it("number compares values, allows commas", () => {
    const q = { accept: ["16777215"], mode: "number" as const };
    expect(checkText(q, "16,777,215")).toBe(true);
    expect(checkText(q, "16777215.0")).toBe(true);
    expect(checkText(q, "16777216")).toBe(false);
    expect(checkText(q, "sixteen")).toBe(false);
  });
  it("set accepts items in any order with commas or 'and'", () => {
    const q = { accept: ["confidentiality, integrity, availability"], mode: "set" as const };
    expect(checkText(q, "Availability, Confidentiality and Integrity")).toBe(true);
    expect(checkText(q, "confidentiality, integrity")).toBe(false);
  });
  it("exact is case sensitive", () => {
    expect(checkText({ accept: ["LANTERN"], mode: "exact" }, "LANTERN")).toBe(true);
    expect(checkText({ accept: ["LANTERN"], mode: "exact" }, "lantern")).toBe(false);
  });
});

describe("checkAnswer", () => {
  it("handles choice, text and confirm", () => {
    expect(checkAnswer({ kind: "choice", id: "a", prompt: "", options: ["x", "y"], correct: 1, hint: "", explain: "" }, 1)).toBe(true);
    expect(checkAnswer({ kind: "choice", id: "a", prompt: "", options: ["x", "y"], correct: 1, hint: "", explain: "" }, 0)).toBe(false);
    expect(checkAnswer({ kind: "text", id: "a", prompt: "", accept: ["ARP"], hint: "", explain: "" }, "arp")).toBe(true);
    expect(checkAnswer({ kind: "text", id: "a", prompt: "", accept: ["ARP"], hint: "", explain: "" }, 1)).toBe(false);
    expect(checkAnswer({ kind: "confirm", id: "a", prompt: "" }, true)).toBe(true);
  });
});

describe("number words", () => {
  it("accepts spelled-out small numbers in number mode", () => {
    expect(checkText({ accept: ["6"], mode: "number" }, "six")).toBe(true);
    expect(checkText({ accept: ["6"], mode: "number" }, "Six.")).toBe(true);
    expect(checkText({ accept: ["6"], mode: "number" }, "seven")).toBe(false);
    expect(checkText({ accept: ["16777216"], mode: "number" }, "16,777,216")).toBe(true);
  });
});
