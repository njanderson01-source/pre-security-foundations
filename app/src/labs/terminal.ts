import { LinuxShell } from "../lib/terminal/linux";
import { WindowsShell } from "../lib/terminal/windows";
import { h } from "../ui/dom";
import type { LabMount } from "./index";

/** One machine of each kind per browser tab, shared by every task that uses it (like one lab VM per room). */
let linux: LinuxShell | null = null;
let windows: WindowsShell | null = null;
const transcripts: Record<"linux" | "windows", string[]> = { linux: [], windows: [] };

interface Shell { run(line: string): { out: string; clear?: boolean; code: number }; prompt(): string; history: string[]; complete?(line: string): { line: string; options: string[] } }

function mountTerminal(kind: "linux" | "windows"): LabMount {
  return (el) => {
    const get = (): Shell => kind === "linux" ? (linux ??= new LinuxShell()) : (windows ??= new WindowsShell());
    const out = h("pre", { class: "term-out", role: "log", "aria-live": "polite", "aria-label": "Terminal output", tabindex: 0 });
    const promptEl = h("span", { class: "term-prompt", "aria-hidden": "true" });
    const input = h("input", { class: "term-in", type: "text", autocomplete: "off", autocapitalize: "off", spellcheck: "false", enterkeyhint: "send", "aria-label": kind === "linux" ? "Linux command" : "Windows command" });
    const form = h("form", { class: "term-line" }, promptEl, input);
    let histIdx = -1;

    const write = (text: string) => {
      transcripts[kind].push(text);
      if (transcripts[kind].length > 400) transcripts[kind].splice(0, 100);
      out.append(text);
      out.scrollTop = out.scrollHeight;
    };
    const refreshPrompt = () => { promptEl.textContent = get().prompt(); };
    const banner = kind === "linux"
      ? "PreSec practice Linux (simulated in your browser; nothing touches your real device).\nType help for commands. Tab completes names; ↑/↓ recall history.\n\n"
      : "PreSec practice Command Prompt (simulated cmd.exe in your browser).\nType help for commands. ↑/↓ recall history.\n\n";

    const exec = (line: string) => {
      const sh = get();
      write(sh.prompt() + line + "\n");
      let r;
      try { r = sh.run(line); } catch (e) { r = { out: `internal error: ${(e as Error).message}`, code: 1 }; }
      if (r.clear) { out.textContent = ""; transcripts[kind] = []; }
      if (r.out) write(r.out.endsWith("\n") ? r.out : r.out + "\n");
      refreshPrompt();
      histIdx = -1;
    };
    form.addEventListener("submit", (e) => { e.preventDefault(); const v = input.value; input.value = ""; exec(v); });
    const recall = (dir: -1 | 1) => {
      const hist = get().history;
      if (!hist.length) return;
      histIdx = histIdx === -1 ? (dir === -1 ? hist.length - 1 : -1) : histIdx + dir;
      if (histIdx < 0 && dir === -1) histIdx = 0;
      if (histIdx >= hist.length) { histIdx = -1; input.value = ""; return; }
      input.value = hist[histIdx] ?? "";
      input.setSelectionRange(input.value.length, input.value.length);
    };
    const tab = () => {
      const sh = get();
      if (!sh.complete) return;
      const r = sh.complete(input.value);
      input.value = r.line;
      if (r.options.length > 1) write(sh.prompt() + input.value + "\n" + r.options.join("  ") + "\n");
    };
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowUp") { e.preventDefault(); recall(-1); }
      else if (e.key === "ArrowDown") { e.preventDefault(); recall(1); }
      else if (e.key === "Tab" && kind === "linux" && input.value.trim()) { e.preventDefault(); tab(); }
      else if (e.key === "l" && e.ctrlKey) { e.preventDefault(); out.textContent = ""; }
    });

    const keyBtn = (label: string, aria: string, fn: () => void) => h("button", { type: "button", class: "btn btn-key", "aria-label": aria, onclick: (() => { fn(); input.focus(); }) as EventListener }, label);
    const quick = kind === "linux" ? ["ls -la", "pwd", "cd ..", "cat ", "grep ", "clear"] : ["dir", "cd ..", "type ", "whoami", "cls"];
    const keys = h("div", { class: "term-keys", role: "group", "aria-label": "Touch keys" },
      kind === "linux" ? keyBtn("Tab", "Complete name (Tab)", tab) : null,
      keyBtn("↑", "Previous command", () => recall(-1)), keyBtn("↓", "Next command", () => recall(1)),
      quick.map((c) => keyBtn(c.trim(), `Insert ${c.trim()}`, () => { if (c.endsWith(" ")) input.value = c; else exec(c); })));
    const reset = h("button", { type: "button", class: "btn btn-quiet", onclick: (() => {
      if (!confirm("Reset this practice machine? Files you created or deleted will go back to the starting state.")) return;
      if (kind === "linux") linux = null; else windows = null;
      out.textContent = ""; transcripts[kind] = []; write(banner); refreshPrompt(); input.focus();
    }) as EventListener }, "Reset machine");

    el.append(h("div", { class: `terminal terminal-${kind}` }, out, form), keys, h("div", { class: "row" }, reset),
      h("p", { class: "small faint" }, "Your files last until you reload the page or press Reset. The machine is shared by every task in this tab."));
    if (transcripts[kind].length) out.textContent = transcripts[kind].join(""); else write(banner);
    refreshPrompt();
    out.addEventListener("click", () => { if (!window.getSelection()?.toString()) input.focus(); });
  };
}

export const mountLinux = mountTerminal("linux");
export const mountWindows = mountTerminal("windows");
