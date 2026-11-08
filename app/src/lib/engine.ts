import type { Module, Question, Room } from "../content/types";
import type { AnswerRecord, LearnerState } from "./state";

/** Pure learning-engine functions. They never touch storage; the repository saves whatever they return. */

export const qKey = (roomId: string, taskId: string, qId: string) => `${roomId}/${taskId}/${qId}`;
export const rewindKey = (moduleId: string, qId: string) => `rewind:${moduleId}/${qId}`;

/** Leitner-style intervals (days) after a correct review in box n. Box 0 = "missed, due now". Box 6 = retired (mastered). */
export const REVIEW_DAYS = [0, 1, 3, 7, 16, 35];
const DAY = 86_400_000;

export function recordAnswer(state: LearnerState, key: string, correct: boolean, now = new Date(), gradable = true): LearnerState {
  const prev: AnswerRecord | undefined = state.answers[key];
  const t = now.toISOString();
  const hintUsed = !!state.hints[key];
  const rec: AnswerRecord = prev
    ? { ...prev, attempts: prev.attempts + 1, wrong: prev.wrong + (correct ? 0 : 1), correct: prev.correct || correct, hintUsed: prev.correct ? prev.hintUsed : prev.hintUsed || hintUsed, at: t }
    : { correct, attempts: 1, wrong: correct ? 0 : 1, firstTryCorrect: correct, hintUsed, at: t };
  const next: LearnerState = { ...state, answers: { ...state.answers, [key]: rec }, updatedAt: t };
  // A miss on a gradable question puts it on the review deck (due straight away).
  if (!correct && gradable) {
    const card = state.review[key];
    next.review = { ...state.review, [key]: { box: 0, due: t, lapses: (card?.lapses ?? 0) + (card ? 1 : 0), reviews: card?.reviews ?? 0 } };
  }
  return next;
}

export function revealHint(state: LearnerState, key: string, now = new Date()): LearnerState {
  if (state.hints[key]) return state;
  return { ...state, hints: { ...state.hints, [key]: true }, updatedAt: now.toISOString() };
}

/** Review outcome: correct moves the card up a box (longer gap); wrong sends it back to box 0. */
export function reviewCard(state: LearnerState, key: string, correct: boolean, now = new Date()): LearnerState {
  const card = state.review[key];
  if (!card) return state;
  const box = correct ? Math.min(card.box + 1, 6) : 0;
  const due = new Date(now.getTime() + (box >= 6 ? 3650 : REVIEW_DAYS[box]) * DAY + (correct ? 0 : 10 * 60_000)).toISOString();
  return { ...state, updatedAt: now.toISOString(), review: { ...state.review, [key]: { box, due, lapses: card.lapses + (correct ? 0 : 1), reviews: card.reviews + 1 } } };
}

export function dueCards(state: LearnerState, now = new Date(), valid?: Set<string>) {
  return Object.entries(state.review)
    .filter(([k, c]) => c.box < 6 && Date.parse(c.due) <= now.getTime() && (!valid || valid.has(k)))
    .sort((a, b) => Date.parse(a[1].due) - Date.parse(b[1].due))
    .map(([k]) => k);
}

export function roomQuestions(room: Room): { key: string; q: Question; taskIndex: number }[] {
  return room.tasks.flatMap((t, i) => t.questions.map((q) => ({ key: qKey(room.id, t.id, q.id), q, taskIndex: i })));
}

export function taskDone(state: LearnerState, room: Room, taskIndex: number) {
  const t = room.tasks[taskIndex];
  return t.questions.every((q) => state.answers[qKey(room.id, t.id, q.id)]?.correct);
}

export interface Progress { done: number; total: number; pct: number; complete: boolean }
const prog = (done: number, total: number): Progress => ({ done, total, pct: total ? Math.round((done / total) * 100) : 0, complete: total > 0 && done === total });

export function roomProgress(state: LearnerState, room: Room): Progress & { tasksDone: number; mastery: number } {
  const qs = roomQuestions(room);
  const done = qs.filter((x) => state.answers[x.key]?.correct).length;
  const tasksDone = room.tasks.filter((_, i) => taskDone(state, room, i)).length;
  return { ...prog(done, qs.length), tasksDone, mastery: mastery(state, qs.filter((x) => x.q.kind !== "confirm").map((x) => x.key)) };
}

/**
 * Mastery (0–100) over gradable questions: 1.0 for right first time without a hint, 0.5 for right after a hint or
 * mistakes, 0 if not yet right. A missed question earns full credit back once it climbs to box 2+ in spaced review.
 */
export function mastery(state: LearnerState, keys: string[]): number {
  if (!keys.length) return 0;
  const score = keys.reduce((s, k) => {
    const a = state.answers[k];
    if (!a?.correct) return s;
    if (a.firstTryCorrect && !a.hintUsed) return s + 1;
    const card = state.review[k];
    return s + (card && card.box >= 2 ? 1 : 0.5);
  }, 0);
  return Math.round((score / keys.length) * 100);
}

export function rewindProgress(state: LearnerState, mod: Module): Progress {
  return prog(mod.rewind.questions.filter((q) => state.answers[rewindKey(mod.id, q.id)]?.correct).length, mod.rewind.questions.length);
}

export function moduleProgress(state: LearnerState, mod: Module) {
  const rooms = mod.rooms.map((r) => roomProgress(state, r));
  const roomsDone = rooms.filter((r) => r.complete).length;
  const rewind = rewindProgress(state, mod);
  const units = mod.rooms.length + 1;
  const doneUnits = roomsDone + (rewind.complete ? 1 : 0);
  const gradable = mod.rooms.flatMap((r) => roomQuestions(r).filter((x) => x.q.kind !== "confirm").map((x) => x.key));
  return { ...prog(doneUnits, units), roomsDone, roomsTotal: mod.rooms.length, rewind, mastery: mastery(state, gradable) };
}

export function pathProgress(state: LearnerState, mods: Module[]) {
  const per = mods.map((m) => moduleProgress(state, m));
  const rooms = mods.reduce((a, m) => a + m.rooms.length, 0);
  const roomsDone = per.reduce((a, p) => a + p.roomsDone, 0);
  return { ...prog(roomsDone, rooms), modulesDone: per.filter((p) => p.complete).length, modules: mods.length };
}

/** The first room (in path order) that isn't finished, with the first unfinished task. */
export function nextUp(state: LearnerState, mods: Module[]): { mod: Module; room: Room; task: number } | null {
  for (const mod of mods) for (const room of mod.rooms) {
    const i = room.tasks.findIndex((_, t) => !taskDone(state, room, t));
    if (i >= 0) return { mod, room, task: i };
  }
  return null;
}

export function stats(state: LearnerState) {
  const a = Object.values(state.answers);
  return { answered: a.filter((x) => x.correct).length, attempts: a.reduce((s, x) => s + x.attempts, 0), mistakes: a.reduce((s, x) => s + x.wrong, 0), hints: Object.keys(state.hints).length, reviewCards: Object.values(state.review).filter((c) => c.box < 6).length };
}
