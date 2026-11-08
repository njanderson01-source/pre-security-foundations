// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { MODULES, ALL_ROOMS } from "../../src/content/curriculum";
import { GLOSSARY } from "../../src/content/glossary";
import { LAB_IDS } from "../../src/content/types";
import { LAB_REGISTRY_IDS } from "../../src/labs/ids";
import { checkAnswer } from "../../src/lib/answer";
import { sanitizeHtml } from "../../src/lib/sanitize";

describe("curriculum integrity", () => {
  it("has the official 7 modules and 31 rooms in path order", () => {
    expect(MODULES.map((m) => m.title)).toEqual(["Introduction to Cyber Security", "Computer Fundamentals", "Operating Systems Basics", "Software Basics", "Network Fundamentals", "How The Web Works", "Attacks and Defenses"]);
    expect(MODULES.map((m) => m.rooms.length)).toEqual([3, 5, 5, 5, 5, 4, 4]);
    expect(ALL_ROOMS.map((r) => r.thmCode)).toEqual([
      "offensivesecurityintro", "defensivesecurityintro", "careersincyber",
      "insideacomputer", "computertypes", "clientserverbasics", "virtualisationbasics", "cloudcomputingfundamentals",
      "operatingsystemsintroduction", "windowsbasics", "linuxclibasics", "windowsclibasics", "operatingsystemsecurity",
      "datarepresentation", "dataencoding", "pythonsimpledemo", "javascriptsimpledemo", "databasesqlbasics",
      "whatisnetworking", "introtolan", "osimodelzi", "packetsframes", "extendingyournetwork",
      "dnsindetail", "httpindetail", "howwebsiteswork", "puttingitalltogether",
      "theciatriad", "cryptographyconcepts", "becomeahacker", "becomeadefender",
    ]);
  });
  it("ids are unique and well-formed", () => {
    const mods = new Set<string>(), rooms = new Set<string>();
    for (const m of MODULES) {
      expect(mods.has(m.id)).toBe(false); mods.add(m.id);
      for (const r of m.rooms) {
        expect(rooms.has(r.id)).toBe(false); rooms.add(r.id);
        expect(r.id).toMatch(/^[a-z0-9-]+$/);
        const tasks = new Set<string>();
        for (const t of r.tasks) {
          expect(tasks.has(t.id)).toBe(false); tasks.add(t.id);
          const qs = new Set<string>();
          for (const q of t.questions) { expect(qs.has(q.id)).toBe(false); qs.add(q.id); }
          expect(t.questions.length).toBeGreaterThan(0);
        }
        expect(r.recap.length).toBeGreaterThan(0);
        expect(r.tasks.length).toBeGreaterThan(1);
      }
      expect(m.rewind.questions.length).toBeGreaterThanOrEqual(4);
    }
  });
  it("every question is answerable and self-consistent", () => {
    for (const m of MODULES) {
      const qs = [...m.rooms.flatMap((r) => r.tasks.flatMap((t) => t.questions)), ...m.rewind.questions];
      for (const q of qs) {
        if (q.kind === "text") {
          expect(q.accept.length, q.prompt).toBeGreaterThan(0);
          for (const a of q.accept) expect(checkAnswer(q, a), `${q.prompt} :: ${a}`).toBe(true);
          expect(checkAnswer(q, "definitely wrong answer zzz"), q.prompt).toBe(false);
          expect(q.hint.length && q.explain.length).toBeTruthy();
        } else if (q.kind === "choice") {
          expect(q.correct).toBeGreaterThanOrEqual(0);
          expect(q.correct).toBeLessThan(q.options.length);
          expect(new Set(q.options).size).toBe(q.options.length);
          expect(checkAnswer(q, q.correct)).toBe(true);
        }
      }
    }
  });
  it("every lab referenced is implemented, and every implemented lab is used", () => {
    const used = new Set(ALL_ROOMS.flatMap((r) => r.tasks.map((t) => t.lab).filter(Boolean)));
    for (const l of used) expect(LAB_IDS).toContain(l);
    expect([...LAB_REGISTRY_IDS].sort()).toEqual([...LAB_IDS].sort());
    for (const l of LAB_IDS) expect(used.has(l), l).toBe(true);
  });
  it("lesson HTML survives sanitising (no author markup is silently dropped)", () => {
    for (const r of ALL_ROOMS) for (const t of r.tasks) {
      const clean = sanitizeHtml(t.body);
      const count = (s: string) => (s.match(/<(p|li|code|strong|table|pre)\b/g) || []).length;
      expect(count(clean), `${r.id}/${t.id}`).toBe(count(t.body));
    }
  });
  it("glossary links point at real rooms and terms are unique", () => {
    const ids = new Set(ALL_ROOMS.map((r) => r.id));
    for (const g of GLOSSARY) if (g.room) expect(ids.has(g.room), g.term).toBe(true);
    expect(new Set(GLOSSARY.map((g) => g.term.toLowerCase())).size).toBe(GLOSSARY.length);
  });
});
