import { findModule, MODULES } from "../../content/curriculum";
import { moduleProgress, roomProgress } from "../../lib/engine";
import type { AppCtx } from "../context";
import { h } from "../dom";
import { crumbs, progressBar, statusMark } from "../widgets";
import { notFound } from "./misc";

export function moduleView(ctx: AppCtx, id: string): HTMLElement {
  const m = findModule(id);
  if (!m) return notFound("That module doesn't exist.");
  const s = ctx.repo.state;
  const mp = moduleProgress(s, m);
  const idx = MODULES.indexOf(m);
  return h("div", { class: "page" },
    crumbs([["Path", "#/"], [m.title, null]]),
    h("p", { class: "label" }, `Module ${idx + 1} of ${MODULES.length}`),
    h("h1", null, m.title),
    h("p", { class: "lead" }, m.summary),
    progressBar(mp.pct, `${m.title} progress`),
    h("p", { class: "small muted" }, `${mp.roomsDone} of ${m.rooms.length} rooms complete · Topic Rewind ${mp.rewind.done}/${mp.rewind.total}${mp.mastery ? ` · mastery ${mp.mastery}%` : ""}`),
    mp.complete ? h("p", { class: "banner ok", role: "status" }, `Module complete! You finished every room and the Topic Rewind for ${m.title}.`) : null,
    h("ol", { class: "ruled-list rooms" }, m.rooms.map((r, i) => {
      const rp = roomProgress(s, r);
      return h("li", null, h("a", { class: "row-link", href: `#/room/${r.id}` },
        h("span", { class: "row-num" }, String(i + 1).padStart(2, "0")),
        h("span", { class: "row-main" }, h("span", { class: "row-title" }, r.title), h("span", { class: "row-sub" }, `${r.summary}`), h("span", { class: "row-sub" }, `${r.tasks.length} tasks · ~${r.minutes} min · ${rp.done}/${rp.total} answered${rp.mastery ? ` · mastery ${rp.mastery}%` : ""}`)),
        statusMark(rp.complete, rp.done > 0), h("span", { class: "sr-only" }, rp.complete ? "Complete" : `${rp.pct}% complete`)));
    }), h("li", null, h("a", { class: "row-link", href: `#/rewind/${m.id}` },
      h("span", { class: "row-num" }, "↺"),
      h("span", { class: "row-main" }, h("span", { class: "row-title" }, "Topic Rewind Recap"), h("span", { class: "row-sub" }, `A short quiz across the whole module · ${mp.rewind.done}/${mp.rewind.total}`)),
      statusMark(mp.rewind.complete, mp.rewind.done > 0), h("span", { class: "sr-only" }, mp.rewind.complete ? "Complete" : "Not complete")))),
    h("nav", { class: "pager", "aria-label": "Modules" },
      idx > 0 ? h("a", { class: "btn", href: `#/module/${MODULES[idx - 1].id}` }, `← ${MODULES[idx - 1].title}`) : h("span"),
      idx < MODULES.length - 1 ? h("a", { class: "btn", href: `#/module/${MODULES[idx + 1].id}` }, `${MODULES[idx + 1].title} →`) : h("span")));
}
