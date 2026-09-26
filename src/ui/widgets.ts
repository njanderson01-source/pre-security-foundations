import { h } from "./dom";

export function progressBar(pct: number, label: string): HTMLElement {
  const bar = h("div", { class: "progress", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": String(pct), "aria-label": label });
  const fill = h("div", { class: "progress-fill" });
  fill.style.width = `${pct}%`; // CSSOM, allowed under the strict CSP
  bar.append(fill);
  return bar;
}

export function crumbs(items: [string, string | null][]): HTMLElement {
  return h("nav", { class: "crumbs", "aria-label": "Breadcrumb" }, h("ol", null, items.map(([label, href], i) =>
    h("li", null, href && i < items.length - 1 ? h("a", { href }, label) : h("span", { "aria-current": i === items.length - 1 ? "page" : null }, label)))));
}

export function statusMark(done: boolean, started: boolean): HTMLElement {
  return h("span", { class: `mark ${done ? "mark-done" : started ? "mark-started" : ""}`, "aria-hidden": "true" }, done ? "✓" : started ? "◐" : "○");
}
