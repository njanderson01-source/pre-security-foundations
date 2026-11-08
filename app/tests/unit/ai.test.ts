import { describe, expect, it } from "vitest";
import { buildPrompt, assistantUrl, assistantLink, plainText, MAX_URL } from "../../src/lib/ai";

describe("AI handoff", () => {
  const ctx = { moduleTitle: "How The Web Works", roomTitle: "DNS in Detail", taskTitle: "Record Types", taskNumber: 3, taskCount: 5, question: "Which record type holds an IPv6 address?", lastAnswer: "A", wasWrong: true, hintSeen: true, lessonExcerpt: "DNS records map names to data." };
  it("prompt contains the room, task, question and my wrong answer", () => {
    const p = buildPrompt(ctx);
    expect(p).toContain("Room: DNS in Detail");
    expect(p).toContain("Task 3 of 5: Record Types");
    expect(p).toContain("Which record type holds an IPv6 address?");
    expect(p).toContain('My last answer was "A"');
    expect(p).toContain("already seen the app's hint");
    expect(p).toContain("Lesson summary");
    expect(buildPrompt(ctx, true)).not.toContain("Lesson summary");
  });
  it("builds the verified prefill URLs", () => {
    expect(assistantUrl("grok", "hi there")).toBe("https://grok.com/?q=hi%20there");
    expect(assistantUrl("kimi", "a&b")).toBe("https://www.kimi.com/_prefill_chat?prefill_prompt=a%26b&send_immediately=false");
  });
  it("falls back to compact prompt, then plain site, for long context", () => {
    const long = assistantLink("grok", { ...ctx, lessonExcerpt: "x".repeat(900) });
    expect(long.url.length).toBeLessThanOrEqual(MAX_URL);
    expect(long.prefilled).toBe(true);
    const huge = assistantLink("kimi", { ...ctx, question: "é".repeat(400), roomTitle: "ü".repeat(2000) });
    expect(huge.prefilled).toBe(false);
    expect(huge.url).toBe("https://www.kimi.com/");
  });
  it("plainText strips tags and decodes entities", () => {
    expect(plainText("<p>A &amp; B</p><ul><li>x</li></ul><script>bad()</script>")).toBe("A & B\nx");
  });
});
