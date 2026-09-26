import type { LabId } from "../content/types";
import { LABS } from "../labs/index";
import type { AppCtx } from "./context";
import { h } from "./dom";

/** Lazy-loads and mounts a lab. Errors are shown in place (never a blank box). Returns a cleanup function. */
export function labHost(ctx: AppCtx, id: LabId, headingLevel: "h3" | "h2" = "h3"): { el: HTMLElement; mount(): void; destroy(): void } {
  const def = LABS[id];
  const body = h("div", { class: "lab-body" }, h("p", { class: "muted small" }, "Loading the lab…"));
  const el = h("section", { class: "lab", "data-lab": id, "aria-label": `Lab: ${def.name}` }, h(headingLevel, { class: "lab-title" }, def.name), body);
  let mounted = false, cleanup: void | (() => void);
  return {
    el,
    mount() {
      if (mounted) return; mounted = true;
      def.load().then((fn) => { body.replaceChildren(); cleanup = fn(body, { toast: ctx.toast }); })
        .catch((e) => { body.replaceChildren(h("p", { class: "bad", role: "alert" }, `This lab couldn't load (${(e as Error).message}). If you're offline and haven't opened it before, connect once and reload.`)); mounted = false; });
    },
    destroy() { if (typeof cleanup === "function") cleanup(); },
  };
}
