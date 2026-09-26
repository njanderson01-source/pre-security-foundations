import { ASSISTANT_NAME, assistantLink, type Assistant, type PromptContext } from "../lib/ai";
import { h } from "./dom";

/** Copy text to the clipboard; resolves false (never throws) if the browser refuses. */
export async function copyText(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; }
  catch {
    try {
      const ta = h("textarea", { class: "sr-only", "aria-hidden": "true" }); ta.value = text;
      document.body.appendChild(ta); ta.select();
      const ok = document.execCommand("copy"); ta.remove(); return ok;
    } catch { return false; }
  }
}

/**
 * "Ask Grok" / "Ask Kimi" buttons. They open the assistant's own website in a new tab with the prompt pre-filled
 * (formats verified 2026-09-26) and ALWAYS copy the prompt too, so the learner can paste if the prefill ever breaks.
 */
export function aiButtons(getContext: () => PromptContext, label = "Stuck? Ask an AI tutor"): HTMLElement {
  const status = h("p", { class: "ai-status small muted", role: "status", "aria-live": "polite" });
  const make = (a: Assistant) => h("button", {
    type: "button", class: "btn ai-btn", "data-ai": a,
    onclick: (async () => {
      const { url, prompt, prefilled } = assistantLink(a, getContext());
      // Open first (synchronously inside the click) so pop-up blockers allow it.
      // (No "noopener" feature string: with it, window.open always returns null and we couldn't detect blocking.)
      const win = window.open(url, "_blank");
      if (win) { try { win.opener = null; } catch { /* ignore */ } }
      const copied = await copyText(prompt);
      const name = ASSISTANT_NAME[a];
      if (!win) {
        status.textContent = copied ? `Your browser blocked the new tab. The prompt is copied: open ${new URL(url).host} and paste it.` : `Your browser blocked the new tab. Allow pop-ups for this site, then try again.`;
      } else if (prefilled) {
        status.textContent = `Opened ${name} in a new tab with your question filled in (you press send). ${copied ? "The prompt is also copied, in case you need to paste it." : ""}`;
      } else {
        status.textContent = copied ? `Opened ${name}. The prompt was too long to pre-fill, so it's copied: paste it into the chat box.` : `Opened ${name}. Copying failed; describe your question there.`;
      }
    }) as unknown as EventListener,
  }, `Ask ${ASSISTANT_NAME[a]}`, h("span", { class: "sr-only" }, " (opens in a new tab)"));
  return h("div", { class: "ai-help" },
    h("p", { class: "label" }, label),
    h("div", { class: "row" }, make("grok"), make("kimi")),
    h("p", { class: "small faint" }, "Free: uses your own browser session on grok.com or kimi.com. No keys, nothing sent by this app."),
    status);
}
