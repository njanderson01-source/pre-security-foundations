import { charInfo, colorBinary, formatInBase, fromCodePoint, parseHexColor, parseInBase, placeValues, rgbToHex, textToChars, utf8Bytes, type Base } from "../lib/encoding";
import { field, h, kindBadge, select, table } from "../ui/dom";
import type { LabMount } from "./index";

const BASES: [Base, string][] = [[2, "Binary (base 2)"], [8, "Octal (base 8)"], [10, "Decimal (base 10)"], [16, "Hexadecimal (base 16)"]];

export const mountBase: LabMount = (el) => {
  const input = h("input", { type: "text", value: "C8", autocomplete: "off", spellcheck: "false", autocapitalize: "characters" });
  const base = select(BASES.map(([b, l]) => [String(b), l] as [string, string]), "16");
  const out = h("div", { class: "lab-result", "aria-live": "polite" });
  const calc = () => {
    const b = Number(base.value) as Base;
    const n = parseInBase(input.value, b);
    if (n === null) { out.replaceChildren(h("p", { class: "bad" }, `"${input.value.slice(0, 40)}" isn't a valid base-${b} number${b === 16 ? " (use 0–9 and A–F)" : b === 2 ? " (use only 0 and 1)" : ""}.`)); return; }
    if (n > 2n ** 64n) { out.replaceChildren(h("p", { class: "bad" }, "That number is too big for this demo (limit 2⁶⁴).")); return; }
    out.replaceChildren(
      table(["Base", "Value"], BASES.map(([bb, l]) => [l, h("code", null, formatInBase(n, bb, bb === 2))]), "Conversions"),
      h("p", { class: "label" }, "How the digits add up"),
      h("p", null, h("code", { class: "wrap" }, placeValues(input.value.trim().replace(/^(0[xb]|#)/i, "").replace(/[\s_]/g, ""), b))),
      h("p", { class: "small muted" }, `Needs ${n === 0n ? 1 : n.toString(2).length} bits (${Math.ceil((n === 0n ? 1 : n.toString(2).length) / 8)} byte(s)).`));
  };
  input.addEventListener("input", calc); base.addEventListener("change", calc);
  el.append(kindBadge("real"), h("div", { class: "grid-2" }, field("Number", input), field("It is written in", base)), out);
  calc();
};

export const mountColor: LabMount = (el) => {
  const input = h("input", { type: "text", value: "#3BC81E", autocomplete: "off", spellcheck: "false", autocapitalize: "characters" });
  const picker = h("input", { type: "color", value: "#3bc81e", "aria-label": "Colour picker" });
  const swatch = h("div", { class: "swatch", role: "img", "aria-label": "Colour preview" });
  const out = h("div", { class: "lab-result", "aria-live": "polite" });
  const calc = () => {
    const c = parseHexColor(input.value);
    if (!c) { out.replaceChildren(h("p", { class: "bad" }, "Use the form #RRGGBB (or #RGB) with hex digits 0–9, A–F.")); return; }
    const hex = rgbToHex(c);
    swatch.style.backgroundColor = hex; // CSSOM (allowed by the CSP), not an inline style attribute
    swatch.setAttribute("aria-label", `Colour preview ${hex}: red ${c.r}, green ${c.g}, blue ${c.b}`);
    picker.value = hex.toLowerCase();
    const dom = c.r >= c.g && c.r >= c.b ? "red" : c.g >= c.b ? "green" : "blue";
    out.replaceChildren(table(["Channel", "Hex", "Decimal", "Binary"], [
      ["Red", hex.slice(1, 3), String(c.r), c.r.toString(2).padStart(8, "0")],
      ["Green", hex.slice(3, 5), String(c.g), c.g.toString(2).padStart(8, "0")],
      ["Blue", hex.slice(5, 7), String(c.b), c.b.toString(2).padStart(8, "0")],
    ], `Channels of ${hex}`),
    h("p", null, "rgb(", `${c.r}, ${c.g}, ${c.b}`, ") · 24-bit binary: ", h("code", null, colorBinary(c))),
    h("p", { class: "small muted" }, `Strongest channel: ${dom}. Each channel is one byte (0–255), so 24-bit colour has 256³ = 16,777,216 colours.`));
  };
  input.addEventListener("input", calc);
  picker.addEventListener("input", () => { input.value = picker.value.toUpperCase(); calc(); });
  el.append(kindBadge("real"), h("div", { class: "grid-2" }, field("Hex colour", input), h("div", { class: "field" }, h("span", { class: "label" }, "Preview"), h("div", { class: "row" }, swatch, picker))), out);
  calc();
};

export const mountEncoding: LabMount = (el) => {
  const input = h("input", { type: "text", value: "Hi €😀", autocomplete: "off", spellcheck: "false" });
  const out = h("div", { class: "lab-result", "aria-live": "polite" });
  const calc = () => {
    const chars = textToChars(input.value);
    if (!input.value) { out.replaceChildren(h("p", { class: "muted" }, "Type some text.")); return; }
    out.replaceChildren(
      table(["Char", "Code point", "Decimal", "UTF-8 bytes", "UTF-16", "UTF-32"], chars.map((c) => [
        h("span", { class: "big-char" }, c.name ?? c.char), c.codePoint, String(c.decimal), h("code", null, c.utf8), h("code", null, c.utf16), h("code", null, c.utf32),
      ]), "Characters and their encodings"),
      h("p", { class: "small muted" }, `${[...input.value].length} characters → ${utf8Bytes(input.value)} bytes in UTF-8. ASCII characters (0–127) take 1 byte; others take 2–4.`));
  };
  input.addEventListener("input", calc);
  const cp = h("input", { type: "text", value: "U+263A", autocomplete: "off", spellcheck: "false", autocapitalize: "characters" });
  const cpOut = h("p", { class: "lab-result", "aria-live": "polite" });
  const decode = () => {
    const ch = fromCodePoint(cp.value);
    if (ch === null) { cpOut.replaceChildren(h("span", { class: "bad" }, "Use U+ followed by 1–6 hex digits, e.g. U+0041 or U+1F600.")); return; }
    const i = charInfo(ch);
    cpOut.replaceChildren(h("span", { class: "big-char" }, i.name ?? ch), `  ${i.codePoint} = decimal ${i.decimal} · UTF-8 ${i.utf8}`);
  };
  const f = h("form", { class: "lab-form" }, field("Decode a code point", cp, "U+ followed by hex digits, e.g. U+0024"), h("button", { type: "submit", class: "btn" }, "Decode"));
  f.addEventListener("submit", (e) => { e.preventDefault(); decode(); });
  el.append(kindBadge("real"), field("Text to inspect", input), out, f, cpOut);
  calc(); decode();
};
