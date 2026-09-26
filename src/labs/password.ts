import { estimateStrength } from "../lib/password";
import { field, h, kindBadge } from "../ui/dom";
import type { LabMount } from "./index";

export const mountPassword: LabMount = (el) => {
  const input = h("input", { type: "password", autocomplete: "off", spellcheck: "false", autocapitalize: "off", placeholder: "Type a practice password (not a real one)" });
  const show = h("input", { type: "checkbox", id: "pw-show" });
  show.addEventListener("change", () => { input.type = show.checked ? "text" : "password"; });
  const meter = h("meter", { min: "0", max: "4", low: "2", high: "3", optimum: "4", value: "0", "aria-label": "Strength" });
  const out = h("div", { class: "lab-result", "aria-live": "polite" });
  const calc = () => {
    if (!input.value) { meter.value = 0; out.replaceChildren(h("p", { class: "muted" }, "Try: password1, Summer2026!, Tr0ub4dor&3, correct horse battery staple")); return; }
    const s = estimateStrength(input.value);
    meter.value = s.score;
    out.replaceChildren(h("p", null, h("strong", null, s.label), ` · ${s.length} characters · pool of ${s.pool} symbols · ≈${s.bits} bits`),
      h("ul", null, h("li", null, "Online attack (login page, ~10 guesses/second): ", h("strong", null, s.online)), h("li", null, "Offline attack (stolen fast hash, ~10 billion guesses/second): ", h("strong", null, s.offline))),
      s.warnings.length ? h("ul", { class: "warn-list" }, s.warnings.map((w) => h("li", null, w))) : h("p", { class: "ok" }, "No obvious patterns found."));
  };
  input.addEventListener("input", calc);
  el.append(kindBadge("real"), field("Practice password", input), h("div", { class: "row" }, show, h("label", { for: "pw-show" }, "Show password")), meter, out,
    h("p", { class: "small faint" }, "A rough estimate from a simple model, computed only in this page. Real attackers use smarter guess lists, so treat 'Strong' as a minimum. Never type a password you actually use."));
  calc();
};
