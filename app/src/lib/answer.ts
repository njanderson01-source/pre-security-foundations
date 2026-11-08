import type { Question, TextQuestion } from "../content/types";

const ARTICLES = /^(the|a|an)\s+/;

/** Normalise free text for comparison: case, unicode quotes/dashes, surrounding punctuation, extra spaces, leading article. */
export function normalizeText(input: string): string {
  let s = (input ?? "").normalize("NFKC").toLowerCase();
  s = s.replace(/[\u2018\u2019\u201C\u201D`]/g, "'").replace(/[\u2010-\u2015]/g, "-");
  s = s.replace(/\s+/g, " ").trim();
  s = s.replace(/^["'(\[]+|["')\].,!?;:]+$/g, "").trim();
  s = s.replace(ARTICLES, "");
  return s;
}

/** Looser key: also ignores hyphens, spaces, dots and apostrophes ("pen-tester" = "pentester", "e-mail" = "email"). */
export function looseKey(input: string): string {
  return normalizeText(input).replace(/[\s\-_.'"]/g, "");
}

function normHex(s: string) {
  return s.toLowerCase().replace(/0x/g, "").replace(/[\s#,:]/g, "").replace(/^0+(?=.)/, "");
}
function normBin(s: string) {
  return s.replace(/0b/gi, "").replace(/[\s,]/g, "").replace(/^0+(?=.)/, "");
}
const NUMBER_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
function toNumber(s: string): number | null {
  const word = NUMBER_WORDS.indexOf(s.trim().toLowerCase().replace(/[.!]$/, ""));
  if (word >= 0) return word;
  const t = s.trim().replace(/,/g, "").replace(/\s+/g, "");
  if (!/^[-+]?\d+(\.\d+)?$/.test(t)) return null;
  return Number(t);
}

function setItems(s: string) {
  return normalizeText(s).split(/\s*(?:,|;|\band\b|&)\s*/).map(looseKey).filter(Boolean).sort();
}

/** Is a typed answer correct for a text question? Pure and deterministic. */
export function checkText(q: Pick<TextQuestion, "accept" | "mode">, given: string): boolean {
  const input = (given ?? "").slice(0, 500);
  if (!input.trim()) return false;
  const mode = q.mode ?? "plain";
  return q.accept.some((a) => {
    switch (mode) {
      case "exact": return input.trim() === a;
      case "hex": return normHex(input) === normHex(a);
      case "binary": return normBin(input) === normBin(a);
      case "number": { const x = toNumber(input), y = toNumber(a); return x !== null && y !== null && x === y; }
      case "set": { const x = setItems(input), y = setItems(a); return x.length === y.length && x.every((v, i) => v === y[i]); }
      default: return normalizeText(input) === normalizeText(a) || looseKey(input) === looseKey(a);
    }
  });
}

export type Given = string | number | true;

/** Check any question kind. Confirm questions are always correct once acknowledged. */
export function checkAnswer(q: Question, given: Given): boolean {
  switch (q.kind) {
    case "text": return typeof given === "string" && checkText(q, given);
    case "choice": return typeof given === "number" && given === q.correct;
    case "confirm": return given === true;
  }
}
