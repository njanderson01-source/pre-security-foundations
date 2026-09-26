/** Minimal DOM builder. Text children are always inserted as text nodes (never parsed as HTML). */
type Child = Node | string | number | false | null | undefined | Child[];
export type Attrs = Record<string, string | number | boolean | EventListener | null | undefined> & { class?: string };

export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs | null = null, ...children: Child[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2).toLowerCase(), v as EventListener);
    else if (k === "value" && "value" in el) (el as HTMLInputElement).value = String(v);
    else if (k === "checked" && "checked" in el) (el as HTMLInputElement).checked = !!v;
    else el.setAttribute(k, v === true ? "" : String(v));
  }
  append(el, children);
  return el;
}

export function append(el: Node, children: Child[]) {
  for (const c of children.flat(Infinity as 1) as Child[]) {
    if (c === null || c === undefined || c === false) continue;
    el.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

export function clear(el: Element) { while (el.firstChild) el.removeChild(el.firstChild); }

let uid = 0;
export const newId = (p = "id") => `${p}-${++uid}`;

/** Polite status line for screen readers. */
export function liveRegion(cls = "status"): HTMLParagraphElement { return h("p", { class: cls, role: "status", "aria-live": "polite" }); }

export function button(label: Child, onClick: (e: MouseEvent) => void, attrs: Attrs = {}): HTMLButtonElement {
  return h("button", { type: "button", class: "btn", ...attrs, onclick: onClick as EventListener }, label);
}

export function field(label: string, control: HTMLElement, help?: string): HTMLDivElement {
  const id = control.id || newId("f");
  control.id = id;
  const helpId = help ? id + "-help" : undefined;
  if (helpId) control.setAttribute("aria-describedby", helpId);
  return h("div", { class: "field" }, h("label", { for: id }, label), control, help ? h("p", { class: "help", id: helpId }, help) : null);
}

export function select(options: (string | [string, string])[], value?: string, attrs: Attrs = {}): HTMLSelectElement {
  const s = h("select", attrs);
  for (const o of options) {
    const [v, l] = Array.isArray(o) ? o : [o, o];
    s.appendChild(h("option", { value: v, selected: v === value }, l));
  }
  if (value !== undefined) s.value = value;
  return s;
}

export function table(headers: string[], rows: Child[][], caption?: string, cls = "data"): HTMLDivElement {
  return h("div", { class: "table-wrap", tabindex: 0, role: "region", "aria-label": caption ?? headers.join(", ") },
    h("table", { class: cls },
      caption ? h("caption", null, caption) : null,
      h("thead", null, h("tr", null, headers.map((x) => h("th", { scope: "col" }, x)))),
      h("tbody", null, rows.map((r) => h("tr", null, r.map((c) => h("td", null, c)))))));
}

/** A small badge that states honestly what kind of activity this is. */
export function kindBadge(kind: "real" | "illustration" | "simulation"): HTMLParagraphElement {
  const text = { real: "Real: runs for real in your browser", illustration: "Interactive illustration: nothing leaves this page", simulation: "Simulation: practice environment inside your browser" }[kind];
  return h("p", { class: `kind kind-${kind}` }, text);
}
