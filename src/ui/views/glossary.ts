import { ALL_ROOMS } from "../../content/curriculum";
import { GLOSSARY } from "../../content/glossary";
import { h } from "../dom";

export function glossaryView(): HTMLElement {
  const titles = new Map(ALL_ROOMS.map((r) => [r.id, r.title]));
  const search = h("input", { type: "search", id: "gloss-q", placeholder: "Search terms", autocomplete: "off", spellcheck: "false" });
  const count = h("p", { class: "small muted", role: "status", "aria-live": "polite" });
  const list = h("dl", { class: "glossary" });
  const entries = [...GLOSSARY].sort((a, b) => a.term.localeCompare(b.term));
  const render = () => {
    const q = search.value.trim().toLowerCase();
    const hits = entries.filter((g) => !q || g.term.toLowerCase().includes(q) || g.def.toLowerCase().includes(q));
    list.replaceChildren(...hits.flatMap((g) => [h("dt", null, g.term), h("dd", null, g.def, g.room ? [" ", h("a", { href: `#/room/${g.room}` }, `(${titles.get(g.room)})`)] : null)]));
    count.textContent = `${hits.length} of ${entries.length} terms`;
  };
  search.addEventListener("input", render);
  render();
  return h("div", { class: "page" }, h("p", { class: "label" }, "Reference"), h("h1", null, "Glossary"), h("label", { for: "gloss-q", class: "sr-only" }, "Search the glossary"), search, count, list);
}
