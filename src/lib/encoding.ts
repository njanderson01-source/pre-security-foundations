/** Number bases, colours and character encodings for the Software Basics labs. All real computation. */
export type Base = 2 | 8 | 10 | 16;

export function parseInBase(input: string, base: Base): bigint | null {
  const s = input.trim().toLowerCase().replace(/[\s_]/g, "").replace(base === 16 ? /^0x|^#/ : base === 2 ? /^0b/ : /^$/, "");
  if (!s) return null;
  const valid = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^\d+$/, 16: /^[0-9a-f]+$/ }[base];
  if (!valid.test(s) || s.length > 64) return null;
  let n = 0n;
  for (const ch of s) n = n * BigInt(base) + BigInt(parseInt(ch, 16));
  return n;
}

export function formatInBase(n: bigint, base: Base, group = false): string {
  let s = n.toString(base).toUpperCase();
  if (!group) return s;
  const size = base === 2 ? 4 : base === 16 ? 2 : 0;
  if (!size) return base === 10 ? n.toLocaleString("en-US") : s;
  s = s.padStart(Math.ceil(s.length / size) * size, "0");
  return s.match(new RegExp(`.{${size}}`, "g"))!.join(" ");
}

/** Step-by-step place-value explanation, e.g. 1011₂ = 1×8 + 0×4 + 1×2 + 1×1 = 11. */
export function placeValues(digits: string, base: Base): string {
  const d = digits.toUpperCase().replace(/\s/g, "");
  const terms = d.split("").map((ch, i) => `${parseInt(ch, 16)}×${base}^${d.length - 1 - i}`);
  const total = parseInBase(d, base);
  return `${terms.join(" + ")} = ${total?.toString(10) ?? "?"}`;
}

export interface Rgb { r: number; g: number; b: number }
export function parseHexColor(input: string): Rgb | null {
  let s = input.trim().replace(/^#/, "").toLowerCase();
  if (/^[0-9a-f]{3}$/.test(s)) s = s.split("").map((c) => c + c).join("");
  if (!/^[0-9a-f]{6}$/.test(s)) return null;
  return { r: parseInt(s.slice(0, 2), 16), g: parseInt(s.slice(2, 4), 16), b: parseInt(s.slice(4, 6), 16) };
}
export function rgbToHex({ r, g, b }: Rgb) { return "#" + [r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("").toUpperCase(); }
export function colorBinary({ r, g, b }: Rgb) { return [r, g, b].map((x) => x.toString(2).padStart(8, "0")).join(" "); }

export interface CharInfo { char: string; codePoint: string; decimal: number; ascii: boolean; utf8: string; utf16: string; utf32: string; name?: string }

const CONTROL_NAMES: Record<number, string> = { 0: "NUL (null)", 7: "BEL (bell)", 8: "BS (backspace)", 9: "TAB (horizontal tab)", 10: "LF (line feed / new line)", 13: "CR (carriage return)", 27: "ESC (escape)", 32: "space", 127: "DEL (delete)" };

const hex = (n: number, w: number) => n.toString(16).toUpperCase().padStart(w, "0");

export function charInfo(ch: string): CharInfo {
  const cp = ch.codePointAt(0)!;
  const utf8 = Array.from(new TextEncoder().encode(String.fromCodePoint(cp))).map((b) => hex(b, 2)).join(" ");
  const s = String.fromCodePoint(cp);
  const utf16 = Array.from({ length: s.length }, (_, i) => hex(s.charCodeAt(i), 4)).join(" ");
  return { char: s, codePoint: "U+" + hex(cp, 4), decimal: cp, ascii: cp < 128, utf8, utf16, utf32: hex(cp, 8), name: CONTROL_NAMES[cp] };
}

/** Split text into user-visible code points (emoji surrogate pairs stay together). Capped for UI safety. */
export function textToChars(text: string, max = 40): CharInfo[] {
  return Array.from(text).slice(0, max).map(charInfo);
}

export function utf8Bytes(text: string): number { return new TextEncoder().encode(text).length; }

/** Decode "U+2615" or "2615" or "0x2615" to its character. */
export function fromCodePoint(input: string): string | null {
  const m = input.trim().match(/^(?:u\+|0x)?([0-9a-f]{1,6})$/i);
  if (!m) return null;
  const cp = parseInt(m[1], 16);
  if (cp > 0x10ffff || (cp >= 0xd800 && cp <= 0xdfff)) return null;
  return String.fromCodePoint(cp);
}
