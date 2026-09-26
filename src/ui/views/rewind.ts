import { findModule, MODULES } from "../../content/curriculum";
import { moduleProgress, rewindKey, rewindProgress } from "../../lib/engine";
import { aiButtons } from "../ai-buttons";
import type { AppCtx } from "../context";
import { h } from "../dom";
import { questionView } from "../question";
import { crumbs, progressBar } from "../widgets";
import { notFound } from "./misc";

export function rewindView(ctx: AppCtx, moduleId: string): HTMLElement {
  const m = findModule(moduleId);
  if (!m) return notFound("That module doesn't exist.");
  const prog = h("div");
  const done = h("div", { "aria-live": "polite" });
  let lastQ: string | undefined;
  const refresh = (justNow = false) => {
    const rp = rewindProgress(ctx.repo.state, m);
    prog.replaceChildren(progressBar(rp.pct, "Topic Rewind progress"), h("p", { class: "small muted" }, `${rp.done} of ${rp.total} answered`));
    if (rp.complete) {
      const mp = moduleProgress(ctx.repo.state, m);
      const next = MODULES[MODULES.indexOf(m) + 1];
      done.replaceChildren(h("section", { class: "recap" }, h("h2", { tabindex: -1 }, "Topic Rewind complete"),
        mp.complete ? h("p", { class: "banner ok" }, `Module complete: ${m.title}!`) : h("p", null, `Finish the remaining rooms to complete ${m.title} (${mp.roomsDone}/${mp.roomsTotal} rooms done).`),
        h("div", { class: "row" }, next ? h("a", { class: "btn btn-primary", href: `#/module/${next.id}` }, `Next module: ${next.title}`) : h("a", { class: "btn btn-primary", href: "#/" }, "Back to the path"))));
      if (justNow) (done.querySelector("h2") as HTMLElement).focus();
    } else done.replaceChildren();
  };
  const el = h("div", { class: "page" },
    crumbs([["Path", "#/"], [m.title, `#/module/${m.id}`], ["Topic Rewind Recap", null]]),
    h("p", { class: "label" }, m.title), h("h1", null, "Topic Rewind Recap"), h("p", { class: "lead" }, m.rewind.intro + " Answer from memory first; use a hint if you need to."),
    prog,
    h("div", { class: "questions" }, m.rewind.questions.map((q, i) => questionView({ ctx, q, key: rewindKey(m.id, q.id), number: i + 1, onFocusQuestion: (qq) => { lastQ = qq.prompt; }, onChange: () => { const was = done.childElementCount > 0; refresh(!was); } }))),
    aiButtons(() => ({ moduleTitle: m.title, roomTitle: "Topic Rewind Recap", question: lastQ })),
    done);
  refresh();
  return el;
}
