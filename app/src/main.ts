import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter-tight/latin-300.css";
import "@fontsource/inter-tight/latin-400.css";
import "./styles/main.css";
import { Repository } from "./lib/repository";
import { openStorage } from "./lib/storage";
import { startApp } from "./ui/app";
import { h } from "./ui/dom";
import { applySettings } from "./ui/views/settings";
import { registerServiceWorker } from "./sw-register";

async function boot() {
  const { kv, error } = await openStorage();
  const { repo, notice } = await Repository.load(kv);
  applySettings(repo.state.settings.theme, repo.state.settings.reduceMotion);
  const storageNotice = error ? `Progress can't be saved in this browser (${error}). It will last only until you close the tab. Private/incognito windows often cause this.` : notice ?? null;
  const ctx = startApp(repo, storageNotice);
  if (storageNotice) ctx.toast(storageNotice, "error");
  // Save immediately when the tab is hidden or closed (mobile browsers may kill background tabs).
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") void repo.flush(); });
  window.addEventListener("pagehide", () => void repo.flush());
  const net = document.getElementById("net-status")!;
  const setNet = () => { net.hidden = navigator.onLine; };
  window.addEventListener("online", setNet); window.addEventListener("offline", setNet); setNet();
  registerServiceWorker(ctx);
}

boot().catch((e) => {
  console.error(e);
  document.getElementById("main")?.replaceChildren(h("div", { class: "page" }, h("h1", null, "The app couldn't start"), h("p", null, String((e as Error)?.message ?? e)), h("p", null, "Try reloading. If it keeps happening, clear this site's data in your browser settings.")));
});
