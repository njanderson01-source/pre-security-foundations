import { expect, test } from "@playwright/test";

test("Ask Grok and Ask Kimi open prefilled prompts and copy them", async ({ page, context }) => {
  // Don't load the real sites in CI-style runs; just capture the URLs the app opens.
  await context.route(/https:\/\/(grok\.com|www\.kimi\.com)\/.*/, (r) => r.fulfill({ status: 200, contentType: "text/html", body: "<title>stub</title>" }));
  await page.goto("/#/room/dns-in-detail/2");
  await page.locator('[data-qkey="dns-in-detail/hierarchy/q1"] input.answer').focus();
  const panel = page.locator("#task-2-panel .ai-help");
  const [grok] = await Promise.all([context.waitForEvent("page"), panel.getByRole("button", { name: /Ask Grok/ }).click()]);
  const gurl = new URL(grok.url());
  expect(gurl.origin + gurl.pathname).toBe("https://grok.com/");
  const gq = gurl.searchParams.get("q")!;
  expect(gq).toContain("Room: DNS in Detail");
  expect(gq).toContain("maximum length of a single label");
  await expect(panel.locator(".ai-status")).toContainText("Opened Grok");
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  expect(clip).toBe(gq);
  await grok.close();
  const [kimi] = await Promise.all([context.waitForEvent("page"), panel.getByRole("button", { name: /Ask Kimi/ }).click()]);
  const kurl = new URL(kimi.url());
  expect(kurl.origin + kurl.pathname).toBe("https://www.kimi.com/_prefill_chat");
  expect(kurl.searchParams.get("send_immediately")).toBe("false");
  expect(kurl.searchParams.get("prefill_prompt")).toContain("Room: DNS in Detail");
  expect(kimi.url().length).toBeLessThanOrEqual(4000);
});
