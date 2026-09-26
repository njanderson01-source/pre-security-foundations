/**
 * "Ask Grok" / "Ask Kimi": build a tutoring prompt from the current room/task/question and open the assistant's
 * website with it pre-filled. No API keys and no server: the learner uses their own account on those sites.
 *
 * Verified 2026-09-26 with headless Chrome:
 *  - grok.com:  https://grok.com/?q=<prompt>  fills the composer and asks "Send this message?" before sending.
 *  - kimi.com:  https://www.kimi.com/_prefill_chat?prefill_prompt=<prompt>&send_immediately=false  fills the composer
 *               (redirects to kimi.com/ and does not send). https://www.kimi.com/?prompt=<prompt> also works.
 * The prompt is ALWAYS copied to the clipboard as well, so if a site changes its URL format the learner can paste.
 */
export type Assistant = "grok" | "kimi";
export const MAX_URL = 4000; // longer URLs were rejected by grok.com in testing (403)

export interface PromptContext {
  moduleTitle?: string; roomTitle?: string; taskTitle?: string; taskNumber?: number; taskCount?: number;
  question?: string; options?: string[]; lastAnswer?: string; wasWrong?: boolean; hintSeen?: boolean;
  lessonExcerpt?: string; labName?: string;
}

const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n).trimEnd() + "…" : s);
/** Strip HTML tags from lesson text for the prompt. */
export function plainText(html: string) {
  return html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, "").replace(/<br\s*\/?>|<\/(p|li|h3|h4|tr|pre)>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/\n{3,}/g, "\n\n").trim();
}

export function buildPrompt(c: PromptContext, compact = false): string {
  const L: string[] = [];
  L.push("You are a patient cybersecurity tutor. I'm a complete beginner changing careers into cybersecurity, working through a \"Pre Security\" course (computer, OS, software, networking and web basics).");
  L.push("Please explain in plain language with an everyday analogy, then say why it matters for security. Guide me with a hint or a question first; don't just give me the answer unless I ask again.");
  L.push("");
  L.push("Where I am:");
  if (c.moduleTitle) L.push(`- Module: ${c.moduleTitle}`);
  if (c.roomTitle) L.push(`- Room: ${c.roomTitle}`);
  if (c.taskTitle) L.push(`- Task${c.taskNumber ? ` ${c.taskNumber}${c.taskCount ? ` of ${c.taskCount}` : ""}` : ""}: ${c.taskTitle}`);
  if (c.labName) L.push(`- I'm using the hands-on lab: ${c.labName}`);
  if (c.lessonExcerpt && !compact) { L.push(""); L.push("Lesson summary:"); L.push(clip(c.lessonExcerpt, 900)); }
  if (c.question) {
    L.push(""); L.push(`Question I'm working on: ${clip(c.question, 400)}`);
    if (c.options?.length) L.push("Options: " + c.options.map((o, i) => `(${String.fromCharCode(65 + i)}) ${o}`).join("  "));
    if (c.lastAnswer && c.wasWrong) L.push(`My last answer was "${clip(c.lastAnswer, 120)}" and it was marked wrong.`);
    if (c.hintSeen) L.push("I've already seen the app's hint.");
  }
  L.push(""); L.push(c.question ? "Help me understand the idea so I can answer it myself." : "Help me understand this topic. Then give me one quick question to check my understanding.");
  return L.join("\n");
}

export function assistantUrl(a: Assistant, prompt: string): string {
  const q = encodeURIComponent(prompt);
  return a === "grok" ? `https://grok.com/?q=${q}` : `https://www.kimi.com/_prefill_chat?prefill_prompt=${q}&send_immediately=false`;
}

/** Try the full prompt, then the compact one; if even that is too long, open the site without a prefill. */
export function assistantLink(a: Assistant, c: PromptContext): { url: string; prompt: string; prefilled: boolean } {
  const full = buildPrompt(c), compact = buildPrompt(c, true);
  for (const p of [full, compact]) { const url = assistantUrl(a, p); if (url.length <= MAX_URL) return { url, prompt: full, prefilled: true }; }
  return { url: a === "grok" ? "https://grok.com/" : "https://www.kimi.com/", prompt: full, prefilled: false };
}

export const ASSISTANT_NAME: Record<Assistant, string> = { grok: "Grok", kimi: "Kimi" };
