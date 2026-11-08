import { expect, test } from "@playwright/test";
import { completeRoom, freshStart, openTask } from "./helpers";

test.beforeEach(async ({ page }) => { await freshStart(page); });

test("home shows the official 7 modules in path order", async ({ page }) => {
  const titles = await page.locator(".modules .row-title").allTextContents();
  expect(titles).toEqual(["Introduction to Cyber Security", "Computer Fundamentals", "Operating Systems Basics", "Software Basics", "Network Fundamentals", "How The Web Works", "Attacks and Defenses"]);
  await page.getByRole("link", { name: /Computer Fundamentals/ }).click();
  await expect(page.locator(".rooms .row-title")).toHaveText(["Inside a Computer System", "Computer Types", "Client-Server Basics", "Virtualisation Basics", "Cloud Computing Fundamentals", "Topic Rewind Recap"]);
});

test("answer wrong, use a hint, answer right, and see the explanation", async ({ page }) => {
  await page.goto("/#/room/dns-in-detail/1");
  const q = page.locator('[data-qkey="dns-in-detail/what/q1"]');
  await q.locator("input.answer").fill("domain naming service");
  await q.getByRole("button", { name: "Submit" }).click();
  await expect(q.locator(".feedback")).toContainText("Not quite");
  await q.getByRole("button", { name: "Hint" }).click();
  await expect(q.locator(".hint")).toBeVisible();
  await q.locator("input.answer").fill("  Domain Name System ");
  await q.getByRole("button", { name: "Submit" }).click();
  await expect(q.locator(".feedback")).toContainText("Correct");
  await expect(q.locator("input.answer")).toBeDisabled();
  // The miss went onto the review deck.
  await page.goto("/#/review");
  await expect(page.locator(".q-prompt")).toContainText("What does DNS stand for?");
  await page.locator("input.answer").fill("domain name system");
  await page.getByRole("button", { name: "Submit" }).click();
  await expect(page.getByText(/Next review in 1 day/)).toBeVisible();
});

test("multiple choice validation", async ({ page }) => {
  await page.goto("/#/room/http-in-detail/1");
  const q = page.locator('[data-qkey="http-in-detail/what/q3"]');
  await q.getByText("The site is safe and honest").click();
  await q.getByRole("button", { name: "Submit" }).click();
  await expect(q.locator(".feedback")).toContainText("Not quite");
  await q.getByText("The connection is encrypted and the certificate matches the domain").click();
  await q.getByRole("button", { name: "Submit" }).click();
  await expect(q.locator(".feedback")).toContainText("Correct");
});

test("finish a room: recap, completion and progress survive a reload", async ({ page }) => {
  await completeRoom(page, "offensive-security-intro");
  await expect(page.getByRole("heading", { name: "Room recap" })).toBeVisible();
  await expect(page.locator(".recap")).toContainText("Permission (authorisation)");
  await page.reload();
  await expect(page.getByRole("heading", { name: "Room recap" })).toBeVisible();
  await page.goto("/#/");
  await expect(page.locator(".stat").nth(1)).toContainText("1/31");
  await page.goto("/#/module/intro");
  await expect(page.locator(".rooms li").first()).toContainText("Complete");
});

test("module completion after all rooms and the Topic Rewind", async ({ page }) => {
  test.setTimeout(120_000);
  for (const r of ["offensive-security-intro", "defensive-security-intro", "careers-in-cyber"]) await completeRoom(page, r);
  await page.goto("/#/rewind/intro");
  const { findModule } = await import("../../src/content/curriculum");
  for (const q of findModule("intro")!.rewind.questions) {
    const box = page.locator(`[data-qkey="rewind:intro/${q.id}"]`);
    if (q.kind === "text") await box.locator("input.answer").fill(q.accept[0]); else await box.locator("input[type=radio]").nth(q.correct).check();
    await box.getByRole("button", { name: "Submit" }).click();
  }
  await expect(page.getByText("Module complete: Introduction to Cyber Security!")).toBeVisible();
  await page.goto("/#/module/intro");
  await expect(page.locator(".banner.ok")).toContainText("Module complete");
});

test("glossary search", async ({ page }) => {
  await page.goto("/#/glossary");
  await page.getByPlaceholder("Search terms").fill("subnet");
  await expect(page.locator(".glossary dt").first()).toContainText(/Subnet|Broadcast|CIDR|Default gateway/);
  await page.getByPlaceholder("Search terms").fill("zzzz");
  await expect(page.getByText("0 of")).toBeVisible();
});

test("keyboard: task accordion toggles with Enter and focus is visible", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard check on desktop");
  await page.goto("/#/room/cia-triad");
  const btn = page.locator("#task-2-btn");
  await btn.focus();
  await page.keyboard.press("Enter");
  await expect(btn).toHaveAttribute("aria-expanded", "true");
  const outline = await btn.evaluate((el) => getComputedStyle(el).outlineStyle);
  expect(outline).not.toBe("none");
});

test("task with a lab opens its lab", async ({ page }) => {
  await page.goto("/#/room/subnetting-placeholder");
  await expect(page.getByRole("heading", { name: "Not found" })).toBeVisible();
  await page.goto("/#/room/intro-to-lan/2");
  await openTask(page, 2);
  await expect(page.locator('[data-lab="subnet"]')).toContainText("Usable hosts");
});
