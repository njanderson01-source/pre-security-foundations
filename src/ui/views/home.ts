import { MODULES, PATH } from "../../content/curriculum";
import { dueCards, moduleProgress, nextUp, pathProgress, stats } from "../../lib/engine";
import type { AppCtx } from "../context";
import { h } from "../dom";
import { gradableKeys } from "../qindex";
import { progressBar, statusMark } from "../widgets";

export function homeView(ctx: AppCtx): HTMLElement {
  const s = ctx.repo.state;
  const p = pathProgress(s, MODULES);
  const next = nextUp(s, MODULES);
  const due = dueCards(s, new Date(), gradableKeys()).length;
  const st = stats(s);
  const hours = Math.round(MODULES.flatMap((m) => m.rooms).reduce((a, r) => a + r.minutes, 0) / 60);
  const started = Object.keys(s.answers).length > 0;

  return h("div", { class: "page home" },
    h("section", { class: "hero" },
      h("p", { class: "label" }, "Learning path"),
      h("h1", null, PATH.title, h("br"), h("span", { class: "dim" }, "Foundations")),
      h("p", { class: "lead" }, PATH.subtitle, ". How computers, operating systems, software, networks and the web work, and how they're attacked and defended."),
      h("p", { class: "small faint" }, `${MODULES.length} modules · ${p.total} rooms · about ${hours} hours · works offline`),
      h("div", { class: "row" },
        next ? h("a", { class: "btn btn-primary", href: `#/room/${next.room.id}/${next.task + 1}` }, started ? `Continue: ${next.room.title}` : "Start the path") : h("span", { class: "ok" }, "Path complete. Well done!"),
        due ? h("a", { class: "btn", href: "#/review" }, `Review ${due} missed question${due === 1 ? "" : "s"}`) : null)),
    h("section", { class: "stats", "aria-label": "Your progress" },
      h("div", { class: "stat" }, h("span", { class: "stat-n" }, `${p.pct}%`), h("span", { class: "label" }, "Path complete")),
      h("div", { class: "stat" }, h("span", { class: "stat-n" }, `${p.done}/${p.total}`), h("span", { class: "label" }, "Rooms done")),
      h("div", { class: "stat" }, h("span", { class: "stat-n" }, String(st.answered)), h("span", { class: "label" }, "Questions answered")),
      h("div", { class: "stat" }, h("span", { class: "stat-n" }, String(due)), h("span", { class: "label" }, "Due for review"))),
    progressBar(p.pct, "Path progress"),
    h("section", { "aria-labelledby": "mods-h" },
      h("h2", { id: "mods-h" }, "Modules"),
      h("ol", { class: "ruled-list modules" }, MODULES.map((m, i) => {
        const mp = moduleProgress(s, m);
        return h("li", null, h("a", { class: "row-link", href: `#/module/${m.id}` },
          h("span", { class: "row-num" }, String(i + 1).padStart(2, "0")),
          h("span", { class: "row-main" }, h("span", { class: "row-title" }, m.title), h("span", { class: "row-sub" }, `${mp.roomsDone}/${m.rooms.length} rooms · Topic Rewind ${mp.rewind.complete ? "done" : `${mp.rewind.done}/${mp.rewind.total}`}${mp.mastery ? ` · mastery ${mp.mastery}%` : ""}`)),
          statusMark(mp.complete, mp.done > 0 || mp.mastery > 0),
          h("span", { class: "sr-only" }, mp.complete ? "Complete" : `${mp.pct}% complete`)));
      }))),
    h("p", { class: "small faint" }, PATH.note));
}
