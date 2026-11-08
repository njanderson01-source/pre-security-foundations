import { dueCards } from "../lib/engine";
import type { Repository } from "../lib/repository";
import type { AppCtx } from "./context";
import { h } from "./dom";
import { gradableKeys } from "./qindex";
import { glossaryView } from "./views/glossary";
import { homeView } from "./views/home";
import { labsView, labView } from "./views/labs";
import { notFound } from "./views/misc";
import { moduleView } from "./views/module";
import { reviewView } from "./views/review";
import { rewindView } from "./views/rewind";
import { roomView } from "./views/room";
import { settingsView } from "./views/settings";
import { findModule, findRoom } from "../content/curriculum";
import { LABS } from "../labs/index";
import type { LabId } from "../content/types";

interface Rendered { el: HTMLElement; destroy?(): void; afterMount?(): void; title: string; section: string }

export function startApp(repo: Repository, storageNotice: string | null) {
  const main = document.getElementById("main")!;
  const toasts = document.getElementById("toasts")!;
  let current: Rendered | null = null;

  const ctx: AppCtx = {
    repo, storageNotice,
    update(fn) { repo.update(fn(repo.state)); },
    toast(msg, kind = "info") {
      const t = h("div", { class: `toast toast-${kind}`, role: kind === "error" ? "alert" : "status" }, msg);
      toasts.append(t);
      setTimeout(() => t.remove(), 5000);
    },
    navigate(hash) { if (location.hash === hash) render(); else location.hash = hash; },
  };
  repo.onSaveStatus = (st, msg) => { if (st === "error") ctx.toast(`Couldn't save progress: ${msg}. Download a backup from Settings to be safe.`, "error"); };

  function route(): Rendered {
    const parts = (location.hash.replace(/^#\/?/, "") || "").split("/").map(decodeURIComponent);
    const [a, b, c] = parts;
    switch (a) {
      case "": case undefined: return { el: homeView(ctx), title: "Pre Security path", section: "home" };
      case "module": { const m = findModule(b ?? ""); return { el: moduleView(ctx, b ?? ""), title: m?.title ?? "Not found", section: "home" }; }
      case "room": { const r = roomView(ctx, b ?? "", c); return { ...r, title: findRoom(b ?? "")?.room.title ?? "Not found", section: "home" }; }
      case "rewind": return { el: rewindView(ctx, b ?? ""), title: "Topic Rewind Recap", section: "home" };
      case "review": return { el: reviewView(ctx), title: "Review", section: "review" };
      case "glossary": return { el: glossaryView(), title: "Glossary", section: "glossary" };
      case "labs": return { el: labsView(), title: "Labs", section: "labs" };
      case "lab": { const r = labView(ctx, b ?? ""); return { ...r, title: LABS[b as LabId]?.name ?? "Not found", section: "labs" }; }
      case "settings": return { el: settingsView(ctx), title: "Settings", section: "settings" };
      default: return { el: notFound(), title: "Not found", section: "" };
    }
  }

  function render() {
    current?.destroy?.();
    let r: Rendered;
    try { r = route(); }
    catch (e) {
      console.error(e);
      r = { el: h("div", { class: "page" }, h("h1", null, "Something went wrong"), h("p", null, `This page hit an error: ${(e as Error).message}. Your progress is safe.`), h("a", { class: "btn", href: "#/" }, "Go to the path")), title: "Error", section: "" };
    }
    current = r;
    main.replaceChildren(r.el);
    document.title = `${r.title} · Pre-Security Foundations`;
    document.querySelectorAll<HTMLAnchorElement>("[data-nav]").forEach((a) => { if (a.dataset.nav === r.section) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    updateBadge();
    if (!location.hash.startsWith("#/room/") || !location.hash.split("/")[3]) window.scrollTo(0, 0);
    r.afterMount?.();
    // Move focus to the new page's heading for keyboard and screen-reader users (not on first load).
    if (rendered) { const h1 = main.querySelector("h1"); if (h1) { h1.setAttribute("tabindex", "-1"); h1.focus({ preventScroll: true }); } }
    rendered = true;
  }
  let rendered = false;

  function updateBadge() {
    const n = dueCards(repo.state, new Date(), gradableKeys()).length;
    document.querySelectorAll<HTMLElement>("[data-review-count]").forEach((b) => { b.textContent = n ? String(n) : ""; b.hidden = !n; });
    document.querySelectorAll<HTMLElement>("[data-nav=review]").forEach((a) => a.setAttribute("aria-label", n ? `Review, ${n} due` : "Review"));
  }
  repo.subscribe(() => updateBadge());

  window.addEventListener("hashchange", render);
  render();
  return ctx;
}
