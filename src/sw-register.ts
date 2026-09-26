import type { AppCtx } from "./ui/context";
import { h } from "./ui/dom";

/** Registers the service worker (production only) and offers a reload when a new version is ready. */
export function registerServiceWorker(ctx: AppCtx) {
  if (!("serviceWorker" in navigator) || import.meta.env.DEV) return;
  // Reload only when the learner accepted an update. (The first install also fires controllerchange via
  // clients.claim(); reloading then would interrupt whatever they're doing.)
  let accepted = false, reloading = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (!accepted || reloading) return; reloading = true; location.reload(); });
  navigator.serviceWorker.register("/sw.js").then((reg) => {
    const offer = (w: ServiceWorker) => {
      const bar = h("div", { class: "update-bar", role: "status" }, "A new version is available. ",
        h("button", { type: "button", class: "btn btn-primary", onclick: (() => { accepted = true; void ctx.repo.flush().then(() => w.postMessage({ type: "SKIP_WAITING" })); }) as EventListener }, "Update now"),
        h("button", { type: "button", class: "btn btn-quiet", onclick: (() => bar.remove()) as EventListener }, "Later"));
      document.body.append(bar);
    };
    if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting);
    reg.addEventListener("updatefound", () => {
      const w = reg.installing;
      w?.addEventListener("statechange", () => { if (w.state === "installed" && navigator.serviceWorker.controller) offer(w); });
    });
    setInterval(() => { void reg.update().catch(() => {}); }, 60 * 60 * 1000);
  }).catch((e) => console.warn("Service worker registration failed:", e));
}
