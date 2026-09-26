import { describe, expect, it } from "vitest";
import { emptyState, validateState, StateError } from "../../src/lib/state";
import { recordAnswer, revealHint, reviewCard, dueCards, roomProgress, moduleProgress, mastery, nextUp, qKey, rewindKey } from "../../src/lib/engine";
import type { Module, Room } from "../../src/content/types";

const room: Room = {
  id: "r1", thmCode: "x", title: "R", summary: "", minutes: 5, objectives: [], recap: [],
  tasks: [
    { id: "t1", title: "T1", body: "", questions: [{ kind: "text", id: "q1", prompt: "", accept: ["a"], hint: "h", explain: "" }, { kind: "choice", id: "q2", prompt: "", options: ["x", "y"], correct: 0, hint: "", explain: "" }] },
    { id: "t2", title: "T2", body: "", questions: [{ kind: "confirm", id: "c", prompt: "" }] },
  ],
};
const mod: Module = { id: "m", title: "M", summary: "", rooms: [room], rewind: { intro: "", questions: [{ kind: "text", id: "rq", prompt: "", accept: ["z"], hint: "", explain: "" }] } };
const t0 = new Date("2026-01-01T00:00:00Z");
const k1 = qKey("r1", "t1", "q1"), k2 = qKey("r1", "t1", "q2"), kc = qKey("r1", "t2", "c");

describe("engine", () => {
  it("records first-try correct and wrong-then-right", () => {
    let s = recordAnswer(emptyState(t0), k1, true, t0);
    expect(s.answers[k1]).toMatchObject({ correct: true, attempts: 1, wrong: 0, firstTryCorrect: true, hintUsed: false });
    s = recordAnswer(s, k2, false, t0);
    expect(s.review[k2]).toMatchObject({ box: 0, lapses: 0 });
    s = recordAnswer(s, k2, true, t0);
    expect(s.answers[k2]).toMatchObject({ correct: true, attempts: 2, wrong: 1, firstTryCorrect: false });
  });
  it("hint before answering is tracked and lowers mastery", () => {
    let s = revealHint(emptyState(t0), k1, t0);
    s = recordAnswer(s, k1, true, t0);
    expect(s.answers[k1].hintUsed).toBe(true);
    expect(mastery(s, [k1])).toBe(50);
    expect(revealHint(s, k1)).toBe(s); // idempotent
  });
  it("does not mutate the input state", () => {
    const s = emptyState(t0); const before = JSON.stringify(s);
    recordAnswer(s, k1, false, t0); expect(JSON.stringify(s)).toBe(before);
  });
  it("room/module progress, task completion and nextUp", () => {
    let s = emptyState(t0);
    expect(nextUp(s, [mod])).toMatchObject({ task: 0 });
    s = recordAnswer(s, k1, true, t0); s = recordAnswer(s, k2, true, t0);
    expect(roomProgress(s, room)).toMatchObject({ done: 2, total: 3, tasksDone: 1, complete: false, mastery: 100 });
    expect(nextUp(s, [mod])).toMatchObject({ task: 1 });
    s = recordAnswer(s, kc, true, t0, false);
    expect(roomProgress(s, room).complete).toBe(true);
    expect(nextUp(s, [mod])).toBeNull();
    expect(moduleProgress(s, mod)).toMatchObject({ roomsDone: 1, complete: false });
    s = recordAnswer(s, rewindKey("m", "rq"), true, t0);
    expect(moduleProgress(s, mod).complete).toBe(true);
  });
  it("spaced review: due now after a miss, boxes move with answers", () => {
    let s = recordAnswer(emptyState(t0), k1, false, t0);
    expect(dueCards(s, t0)).toEqual([k1]);
    s = reviewCard(s, k1, true, t0);
    expect(s.review[k1].box).toBe(1);
    expect(dueCards(s, t0)).toEqual([]);
    expect(dueCards(s, new Date(t0.getTime() + 86_400_000))).toEqual([k1]);
    s = reviewCard(s, k1, false, t0);
    expect(s.review[k1]).toMatchObject({ box: 0, lapses: 1, reviews: 2 });
    expect(dueCards(s, t0)).toEqual([]); // wrong -> due again in 10 minutes
    expect(dueCards(s, new Date(t0.getTime() + 11 * 60_000))).toEqual([k1]);
    expect(dueCards(s, new Date(t0.getTime() + 11 * 60_000), new Set())).toEqual([]); // filtered to valid keys
  });
  it("mastery credits a missed question once review reaches box 2", () => {
    let s = recordAnswer(emptyState(t0), k1, false, t0);
    s = recordAnswer(s, k1, true, t0);
    expect(mastery(s, [k1])).toBe(50);
    s = reviewCard(s, k1, true, t0); s = reviewCard(s, k1, true, t0);
    expect(mastery(s, [k1])).toBe(100);
  });
});

describe("validateState", () => {
  it("accepts a valid state round trip", () => {
    const s = recordAnswer(emptyState(t0), k1, false, t0);
    expect(validateState(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });
  it("rejects bad data with readable messages", () => {
    const good = emptyState(t0);
    const bad = (patch: object) => () => validateState({ ...good, ...patch });
    expect(bad({ schema: 2 })).toThrow(/version/);
    expect(bad({ answers: { [k1]: { correct: "yes" } } })).toThrow(StateError);
    expect(bad({ answers: { "bad key!": {} } })).toThrow(/invalid key/);
    expect(bad({ settings: { theme: "neon", reduceMotion: false } })).toThrow(/Settings/);
    expect(bad({ review: { [k1]: { box: 9, due: t0.toISOString(), lapses: 0, reviews: 0 } } })).toThrow(/Review/);
    expect(bad({ answers: { [k1]: { correct: true, attempts: 1, wrong: 2, firstTryCorrect: false, hintUsed: false, at: t0.toISOString() } } })).toThrow(/more wrong/);
    expect(() => validateState(null)).toThrow();
    expect(() => validateState(JSON.parse('{"__proto__":{"x":1}}'))).toThrow();
  });
  it("blocks prototype-pollution keys", () => {
    const raw = JSON.parse(`{"schema":1,"createdAt":"${t0.toISOString()}","updatedAt":"${t0.toISOString()}","answers":{"__proto__":{"correct":true}},"hints":{},"review":{},"visited":{},"last":null,"settings":{"theme":"dark","reduceMotion":false}}`);
    expect(() => validateState(raw)).toThrow(/invalid key/);
    expect(({} as Record<string, unknown>).correct).toBeUndefined();
  });
});
