import type { ChoiceQuestion, ConfirmQuestion, TextQuestion } from "./types";

/** Tiny helpers to keep the curriculum files readable. */
export const text = (id: string, prompt: string, accept: string | string[], hint: string, explain: string, extra: Partial<TextQuestion> = {}): TextQuestion =>
  ({ kind: "text", id, prompt, accept: Array.isArray(accept) ? accept : [accept], hint, explain, ...extra });
export const choice = (id: string, prompt: string, options: string[], correct: number, hint: string, explain: string): ChoiceQuestion =>
  ({ kind: "choice", id, prompt, options, correct, hint, explain });
export const done = (prompt = "I've read this task.", id = "done"): ConfirmQuestion => ({ kind: "confirm", id, prompt });
