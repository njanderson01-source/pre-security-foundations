/** Learner state: the only thing the app persists. Versioned and strictly validated (for loads and backup restores). */
export const SCHEMA = 1;

export interface AnswerRecord {
  correct: boolean;          // answered correctly at least once
  attempts: number;          // total submissions
  wrong: number;             // wrong submissions
  firstTryCorrect: boolean;  // correct on the very first submission
  hintUsed: boolean;         // hint was revealed before the first correct answer
  at: string;                // ISO time of the last submission
}
export interface ReviewCard { box: number; due: string; lapses: number; reviews: number }
export type Theme = "dark" | "light" | "system";

export interface LearnerState {
  schema: typeof SCHEMA;
  createdAt: string;
  updatedAt: string;
  answers: Record<string, AnswerRecord>;
  hints: Record<string, true>;
  review: Record<string, ReviewCard>;
  visited: Record<string, string>;
  last: { roomId: string; task: number } | null;
  settings: { theme: Theme; reduceMotion: boolean };
}

export function emptyState(now = new Date()): LearnerState {
  const t = now.toISOString();
  return { schema: SCHEMA, createdAt: t, updatedAt: t, answers: {}, hints: {}, review: {}, visited: {}, last: null, settings: { theme: "dark", reduceMotion: false } };
}

export class StateError extends Error {}

const KEY_RE = /^[a-z0-9:_\-/.]{1,120}$/i;
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const isIso = (v: unknown): v is string => typeof v === "string" && v.length <= 40 && !Number.isNaN(Date.parse(v));
const isInt = (v: unknown, min = 0, max = 1e6): v is number => Number.isInteger(v) && (v as number) >= min && (v as number) <= max;

function record<T>(v: unknown, label: string, check: (x: unknown, k: string) => T, maxKeys = 5000): Record<string, T> {
  if (!isObj(v)) throw new StateError(`"${label}" should be an object.`);
  const keys = Object.keys(v);
  if (keys.length > maxKeys) throw new StateError(`"${label}" has too many entries (${keys.length}).`);
  const out: Record<string, T> = Object.create(null);
  for (const k of keys) {
    if (!KEY_RE.test(k) || k === "__proto__" || k === "constructor" || k === "prototype") throw new StateError(`"${label}" has an invalid key.`);
    out[k] = check(v[k], k);
  }
  return { ...out };
}

/** Throws StateError with a plain-language message if `v` isn't a valid LearnerState. Returns a clean copy (unknown fields dropped). */
export function validateState(v: unknown): LearnerState {
  if (!isObj(v)) throw new StateError("The saved progress isn't an object.");
  if (v.schema !== SCHEMA) throw new StateError(`Unsupported progress version (${String(v.schema)}). This app understands version ${SCHEMA}.`);
  if (!isIso(v.createdAt) || !isIso(v.updatedAt)) throw new StateError("Dates in the progress data are missing or invalid.");
  const answers = record(v.answers, "answers", (a, k) => {
    if (!isObj(a) || typeof a.correct !== "boolean" || !isInt(a.attempts, 0) || !isInt(a.wrong, 0) || typeof a.firstTryCorrect !== "boolean" || typeof a.hintUsed !== "boolean" || !isIso(a.at))
      throw new StateError(`Answer "${k}" is malformed.`);
    if ((a.wrong as number) > (a.attempts as number)) throw new StateError(`Answer "${k}" has more wrong tries than tries.`);
    return { correct: a.correct, attempts: a.attempts, wrong: a.wrong, firstTryCorrect: a.firstTryCorrect, hintUsed: a.hintUsed, at: a.at } as AnswerRecord;
  });
  const hints = record(v.hints, "hints", (h, k) => { if (h !== true) throw new StateError(`Hint "${k}" is malformed.`); return true as const; });
  const review = record(v.review, "review", (c, k) => {
    if (!isObj(c) || !isInt(c.box, 0, 6) || !isIso(c.due) || !isInt(c.lapses, 0) || !isInt(c.reviews, 0)) throw new StateError(`Review card "${k}" is malformed.`);
    return { box: c.box, due: c.due, lapses: c.lapses, reviews: c.reviews } as ReviewCard;
  });
  const visited = record(v.visited, "visited", (d, k) => { if (!isIso(d)) throw new StateError(`Visit "${k}" is malformed.`); return d; });
  let last: LearnerState["last"] = null;
  if (v.last !== null && v.last !== undefined) {
    if (!isObj(v.last) || typeof v.last.roomId !== "string" || !KEY_RE.test(v.last.roomId) || !isInt(v.last.task, 0, 50)) throw new StateError("The last-visited location is malformed.");
    last = { roomId: v.last.roomId, task: v.last.task };
  }
  const s = v.settings;
  if (!isObj(s) || !["dark", "light", "system"].includes(s.theme as string) || typeof s.reduceMotion !== "boolean") throw new StateError("Settings are malformed.");
  return { schema: SCHEMA, createdAt: v.createdAt, updatedAt: v.updatedAt, answers, hints, review, visited, last, settings: { theme: s.theme as Theme, reduceMotion: s.reduceMotion } };
}
