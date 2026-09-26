import { evaluate, ruleText, SAMPLE_PACKETS, START_RULES, validateSrc, type Proto, type Rule } from "../lib/firewall";
import { field, h, kindBadge, select, table } from "../ui/dom";
import type { LabMount } from "./index";

export const mountFirewall: LabMount = (el) => {
  let rules: Rule[] = START_RULES.map((r) => ({ ...r }));
  const ruleList = h("ol", { class: "rules" });
  const results = h("div", { class: "lab-result" });
  const status = h("p", { class: "status", role: "status", "aria-live": "polite" });

  const renderRules = () => {
    ruleList.replaceChildren(...rules.map((r, i) => h("li", { class: `rule rule-${r.action}` },
      h("code", null, ruleText(r)),
      h("span", { class: "order-btns" },
        h("button", { type: "button", class: "btn btn-key", "aria-label": `Move rule ${i + 1} up`, disabled: i === 0, onclick: (() => { [rules[i - 1], rules[i]] = [rules[i], rules[i - 1]]; renderRules(); status.textContent = `Rule moved to position ${i}.`; }) as EventListener }, "↑"),
        h("button", { type: "button", class: "btn btn-key", "aria-label": `Move rule ${i + 1} down`, disabled: i === rules.length - 1, onclick: (() => { [rules[i + 1], rules[i]] = [rules[i], rules[i + 1]]; renderRules(); status.textContent = `Rule moved to position ${i + 2}.`; }) as EventListener }, "↓"),
        h("button", { type: "button", class: "btn btn-key", "aria-label": `Delete rule ${i + 1}`, onclick: (() => { rules.splice(i, 1); renderRules(); status.textContent = "Rule deleted."; }) as EventListener }, "✕")))));
    results.replaceChildren(h("p", { class: "muted small" }, "Rules changed. Press Evaluate packets."));
  };

  const action = select([["deny", "deny"], ["allow", "allow"]], "deny");
  const proto = select([["any", "any protocol"], ["tcp", "tcp"], ["udp", "udp"]], "any");
  const port = h("input", { type: "text", value: "any", inputmode: "numeric", autocomplete: "off" });
  const src = h("input", { type: "text", value: "203.0.113.9", autocomplete: "off", spellcheck: "false", inputmode: "decimal" });
  const pos = select([["top", "at the top"], ["bottom", "at the bottom"]], "top");
  const add = h("form", { class: "lab-form grid-rule" }, field("Action", action), field("Protocol", proto), field("Port", port, "1–65535 or any"), field("Source", src, "IP, CIDR or any"), field("Insert", pos),
    h("div", { class: "row" }, h("button", { type: "submit", class: "btn" }, "Add rule")));
  add.addEventListener("submit", (e) => {
    e.preventDefault();
    const p = port.value.trim().toLowerCase();
    const portVal = p === "any" ? "any" : Number(p);
    if (portVal !== "any" && (!Number.isInteger(portVal) || portVal < 1 || portVal > 65535)) { status.textContent = "Port must be a number from 1 to 65535, or any."; return; }
    const err = validateSrc(src.value);
    if (err) { status.textContent = err; return; }
    if (rules.length >= 12) { status.textContent = "That's plenty of rules for this exercise (max 12)."; return; }
    const r: Rule = { action: action.value as Rule["action"], proto: proto.value as Proto, port: portVal as Rule["port"], src: src.value.trim().toLowerCase() };
    if (pos.value === "top") rules.unshift(r); else rules.push(r);
    renderRules(); status.textContent = `Added: ${ruleText(r)}.`;
  });

  const evalBtn = h("button", { type: "button", class: "btn btn-primary", onclick: (() => {
    const v = evaluate(rules, SAMPLE_PACKETS);
    const allowed = v.filter((x) => x.action === "allow").length;
    results.replaceChildren(table(["Packet", "Source → port", "Result", "Matched"], v.map((x) => [x.packet.label, `${x.packet.src} → ${x.packet.proto}/${x.packet.port}`,
      h("strong", { class: x.action === "allow" ? "ok" : "bad" }, x.action.toUpperCase()), x.rule === null ? "no rule (implicit deny)" : `rule ${x.rule + 1}`]), "Evaluation results"),
      h("p", { class: "status-line" }, h("strong", null, `${allowed} of ${v.length} packets allowed.`)));
    status.textContent = `${allowed} of ${v.length} packets allowed.`;
  }) as EventListener }, "Evaluate packets");

  el.append(kindBadge("illustration"), h("p", { class: "small" }, "Rules are checked top to bottom and the first match decides. The packets are made up; the matching logic is real."),
    h("p", { class: "label" }, "Rule table"), ruleList, h("details", null, h("summary", null, "Add a rule"), add),
    h("div", { class: "row" }, evalBtn, h("button", { type: "button", class: "btn btn-quiet", onclick: (() => { rules = START_RULES.map((r) => ({ ...r })); renderRules(); status.textContent = "Rules reset to the starting set."; }) as EventListener }, "Reset rules")),
    status, results);
  renderRules();
  results.replaceChildren();
};
