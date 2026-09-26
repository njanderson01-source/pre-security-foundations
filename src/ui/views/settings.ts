import { makeBackup, backupFileName, parseBackup } from "../../lib/backup";
import { emptyState, type Theme } from "../../lib/state";
import { stats } from "../../lib/engine";
import type { AppCtx } from "../context";
import { confirmDialog } from "../dialog";
import { h } from "../dom";
import { questionIndex } from "../qindex";

export function applySettings(theme: Theme, reduceMotion: boolean) {
  document.documentElement.dataset.theme = theme;
  if (reduceMotion) document.documentElement.dataset.motion = "reduce"; else delete document.documentElement.dataset.motion;
  const dark = theme === "dark" || (theme === "system" && !matchMedia("(prefers-color-scheme: light)").matches);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#000000" : "#ffffff");
}

export function settingsView(ctx: AppCtx): HTMLElement {
  const s = ctx.repo.state;
  const status = h("p", { class: "status", role: "status", "aria-live": "polite" });

  const themes: [Theme, string][] = [["dark", "Dark (default)"], ["light", "Light"], ["system", "Match my device"]];
  const themeFs = h("fieldset", { class: "radios" }, h("legend", null, "Theme"), themes.map(([v, l]) => {
    const r = h("input", { type: "radio", name: "theme", value: v, id: `theme-${v}`, checked: s.settings.theme === v });
    r.addEventListener("change", () => { ctx.update((st) => ({ ...st, settings: { ...st.settings, theme: v } })); applySettings(v, ctx.repo.state.settings.reduceMotion); status.textContent = `Theme: ${l}.`; });
    return h("label", { class: "option", for: `theme-${v}` }, r, h("span", null, l));
  }));
  const motion = h("input", { type: "checkbox", id: "reduce-motion", checked: s.settings.reduceMotion });
  motion.addEventListener("change", () => { ctx.update((st) => ({ ...st, settings: { ...st.settings, reduceMotion: motion.checked } })); applySettings(ctx.repo.state.settings.theme, motion.checked); status.textContent = motion.checked ? "Animations reduced." : "Animations follow your device setting."; });

  // Backup
  const backupBtn = h("button", { type: "button", class: "btn btn-primary" }, "Download backup");
  backupBtn.addEventListener("click", async () => {
    try {
      await ctx.repo.flush();
      const b = await makeBackup(ctx.repo.state);
      const blob = new Blob([JSON.stringify(b, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = h("a", { href: url, download: backupFileName() });
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      status.textContent = `Backup downloaded as ${backupFileName()}. Keep it somewhere safe (e.g. Google Drive).`;
    } catch (e) { status.textContent = `Backup failed: ${(e as Error).message}`; }
  });

  // Restore
  const file = h("input", { type: "file", id: "restore-file", accept: "application/json,.json" });
  file.addEventListener("change", async () => {
    const f = file.files?.[0];
    file.value = "";
    if (!f) return;
    try {
      if (f.size > 2 * 1024 * 1024) throw new Error("That file is too large to be a progress backup (limit 2 MB).");
      const preview = await parseBackup(await f.text(), new Set(questionIndex().keys()));
      const ok = await confirmDialog("Restore this backup?", [
        h("p", null, `Backup from ${new Date(preview.exportedAt).toLocaleString()}: ${preview.correct} correct answers, ${preview.reviewCards} review cards.`),
        preview.unknownKeys ? h("p", { class: "small" }, `${preview.unknownKeys} answers are for questions that no longer exist; they'll be kept but not shown.`) : "",
        h("p", null, h("strong", null, "This replaces your current progress"), ` (${stats(ctx.repo.state).answered} answered). Download a backup first if you might want it.`)], "Restore");
      if (!ok) { status.textContent = "Restore cancelled. Nothing changed."; return; }
      await ctx.repo.replace(preview.state);
      applySettings(preview.state.settings.theme, preview.state.settings.reduceMotion);
      status.textContent = "Backup restored.";
      ctx.toast("Progress restored from backup.", "ok");
      if (location.hash === "#/settings") ctx.navigate("#/settings"); // re-render with fresh numbers, unless the learner already moved on
    } catch (e) { status.textContent = `Couldn't restore: ${(e as Error).message}`; ctx.toast("Restore failed. Your progress was not changed.", "error"); }
  });

  // Reset
  const resetBtn = h("button", { type: "button", class: "btn btn-danger" }, "Reset all progress");
  resetBtn.addEventListener("click", async () => {
    const ok = await confirmDialog("Reset all progress?", [h("p", null, "This deletes every answer, hint, review card and setting stored in this browser. It can't be undone unless you have a backup file.")], "Reset everything", true);
    if (!ok) { status.textContent = "Reset cancelled."; return; }
    try {
      await ctx.repo.replace(emptyState());
      applySettings("dark", false);
      ctx.toast("All progress was reset.", "ok");
      if (location.hash === "#/settings") ctx.navigate("#/settings"); // re-render with fresh numbers, unless the learner already moved on
    } catch (e) { status.textContent = `Reset failed: ${(e as Error).message}`; }
  });

  const st = stats(s);
  return h("div", { class: "page settings" }, h("p", { class: "label" }, "Preferences and data"), h("h1", null, "Settings"),
    ctx.storageNotice ? h("p", { class: "banner warn", role: "alert" }, ctx.storageNotice) : null,
    h("section", null, h("h2", null, "Appearance"), themeFs, h("div", { class: "row" }, motion, h("label", { for: "reduce-motion" }, "Reduce motion (also follows your device's setting)"))),
    h("section", null, h("h2", null, "Your data"),
      h("p", null, "Progress is saved only in this browser (IndexedDB). No account, no server. Current: ", `${st.answered} questions answered, ${st.mistakes} mistakes, ${st.hints} hints, ${st.reviewCards} review cards.`),
      h("div", { class: "row" }, backupBtn), h("p", { class: "small muted" }, "Backups are JSON files with a checksum, so damaged or edited files are rejected."),
      h("div", { class: "field" }, h("label", { for: "restore-file" }, "Restore from a backup file"), file),
      h("div", { class: "row" }, resetBtn)),
    status,
    h("section", null, h("h2", null, "About"),
      h("p", null, `Pre-Security Foundations v${__APP_VERSION__}. A free, offline-capable study app. The structure mirrors TryHackMe's Pre Security path (2026); all lesson text is original. Not affiliated with TryHackMe.`),
      h("p", { class: "small muted" }, "The Ask Grok / Ask Kimi buttons open those sites in a new tab with your question pre-filled (and copied). This app never sends your data anywhere; lookups in the DNS and HTTP labs go directly from your browser to the services shown.")));
}
