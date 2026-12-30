import { mkdirSync, readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { completeRoom, freshStart, openTask } from "../e2e/helpers";

const SHOTS = process.env.SHOT_DIR ?? "test-results/live-screenshots";
test.skip(!process.env.BASE_URL, "live only");

test("live learner walkthrough on the deployed site", async ({ page, context }, info) => {
  const log = (s: string) => console.log(`LIVE ✓ ${s}`);
  mkdirSync(SHOTS, { recursive: true });
  await freshStart(page);
  await expect(page.locator(".stat").nth(1)).toContainText("0/31"); log("open app, fresh state");

  // Pick a room, read a task, answer wrong, hint, answer right
  await page.goto("/#/module/web");
  await page.getByRole("link", { name: /DNS in Detail/ }).first().click();
  await expect(page.locator("h1")).toHaveText("DNS in Detail");
  await openTask(page, 1);
  await expect(page.locator("#task-1-panel")).toContainText("DNS");
  const q = page.locator('[data-qkey="dns-in-detail/what/q1"]');
  await q.locator("input.answer").fill("domain naming service");
  await q.getByRole("button", { name: "Submit" }).click();
  await expect(q.locator(".feedback")).toContainText("Not quite"); log("wrong answer rejected");
  await q.getByRole("button", { name: "Hint" }).click();
  await expect(q.locator(".hint")).toBeVisible(); log("hint shown");
  await page.screenshot({ path: `${SHOTS}/01-wrong-hint.png` });
  await q.locator("input.answer").fill("domain name system");
  await q.getByRole("button", { name: "Submit" }).click();
  await expect(q.locator(".feedback")).toContainText("Correct"); log("right answer accepted (case-insensitive variant)");

  // Terminal
  await page.goto("/#/room/linux-cli-basics/3");
  const lab = page.locator('[data-lab="terminal-linux"]').first();
  const input = lab.getByLabel("Linux command");
  const run = async (c: string) => { await input.fill(c); await input.press("Enter"); };
  await run("pwd"); await run("mkdir lab && cd lab && echo hi > a.txt && cat a.txt"); await run("grep -c Failed /var/log/auth.log");
  await expect(lab.locator(".term-out")).toContainText("hi");
  await page.screenshot({ path: `${SHOTS}/02-terminal.png` }); log("terminal: pwd, mkdir, cd, echo >, cat, grep");

  // Real DNS
  await page.goto("/#/lab/dns");
  await page.getByLabel("Domain name").fill("one.one.one.one");
  await page.getByLabel("Record type").selectOption("A");
  await page.getByRole("button", { name: "Look up" }).click();
  await expect(page.locator(".lab-result")).toContainText("1.1.1.1", { timeout: 15_000 });
  await page.screenshot({ path: `${SHOTS}/03-dns.png` }); log("real DoH lookup one.one.one.one → 1.1.1.1");

  // Finish a room, reload, progress kept
  await completeRoom(page, "offensive-security-intro");
  await expect(page.getByRole("heading", { name: "Room recap" })).toBeVisible(); log("room finished, recap shown");
  await page.screenshot({ path: `${SHOTS}/04-recap.png` });
  await page.reload();
  await expect(page.getByRole("heading", { name: "Room recap" })).toBeVisible();
  await page.goto("/#/"); await expect(page.locator(".stat").nth(1)).toContainText("1/31"); log("reload: progress kept (1/31 rooms)");

  // Backup, reset, restore
  await page.goto("/#/settings");
  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download backup" }).click()]);
  const file = info.outputPath("backup.json"); await dl.saveAs(file);
  expect(JSON.parse(readFileSync(file, "utf8")).format).toBe("presec-backup"); log("backup downloaded");
  await page.getByRole("button", { name: "Reset all progress" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Reset everything" }).click();
  await expect(page.getByText(/0 questions answered/)).toBeVisible();
  await page.goto("/#/"); await expect(page.locator(".stat").nth(1)).toContainText("0/31"); log("reset → 0/31");
  await page.goto("/#/settings");
  await page.getByLabel("Restore from a backup file").setInputFiles(file);
  await page.getByRole("dialog").getByRole("button", { name: /Restore/ }).click();
  await expect(page.getByText("Progress restored from backup.")).toBeVisible();
  await page.goto("/#/"); await expect(page.locator(".stat").nth(1)).toContainText("1/31"); log("restore → 1/31");

  // Offline reload
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator(".stat").nth(1)).toContainText("1/31");
  await page.goto("/#/room/linux-cli-basics/3");
  await page.locator('[data-lab="terminal-linux"]').first().getByLabel("Linux command").fill("ls");
  await page.screenshot({ path: `${SHOTS}/05-offline.png` }); log("offline full reload works, progress + labs available");
  await context.setOffline(false);

  // Ask Grok / Ask Kimi against the real sites
  await page.goto("/#/room/dns-in-detail/2");
  await page.locator('[data-qkey="dns-in-detail/hierarchy/q1"] input.answer').focus();
  const panel = page.locator("#task-2-panel .ai-help");
  const [grok] = await Promise.all([context.waitForEvent("page"), panel.getByRole("button", { name: /Ask Grok/ }).click()]);
  await grok.waitForLoadState("domcontentloaded").catch(() => {});
  await grok.waitForTimeout(6000);
  log(`Grok opened: ${grok.url().slice(0, 90)}…`);
  await grok.screenshot({ path: `${SHOTS}/06-grok.png` }).catch(() => {});
  const gtext = await grok.locator("body").innerText().catch(() => "");
  console.log(`LIVE grok page shows prompt text: ${gtext.includes("DNS in Detail")}`);
  await grok.close();
  const [kimi] = await Promise.all([context.waitForEvent("page"), panel.getByRole("button", { name: /Ask Kimi/ }).click()]);
  await kimi.waitForLoadState("domcontentloaded").catch(() => {});
  await kimi.waitForTimeout(8000);
  log(`Kimi opened: ${kimi.url().slice(0, 90)}…`);
  await kimi.screenshot({ path: `${SHOTS}/07-kimi.png` }).catch(() => {});
  const kval = await kimi.evaluate(() => { const el = document.querySelector("textarea, [contenteditable=true]") as HTMLElement | null; return el ? ((el as HTMLTextAreaElement).value ?? "") + el.innerText : ""; }).catch(() => "");
  console.log(`LIVE kimi editor contains prompt: ${kval.includes("DNS in Detail")}`);
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  expect(clip).toContain("DNS in Detail"); log("prompt also on clipboard");
});
