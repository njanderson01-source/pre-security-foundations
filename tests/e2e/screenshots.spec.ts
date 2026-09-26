import { mkdirSync } from "node:fs";
import { test } from "@playwright/test";
import { answerTask, freshStart, openTask } from "./helpers";

const DIR = process.env.SHOT_DIR ?? "/workspace/presec/screenshots";

test("capture mobile screenshots", async ({ page }, info) => {
  test.skip(info.project.name !== "s25fe", "screenshots from the Galaxy S25 FE viewport only");
  test.setTimeout(120_000);
  mkdirSync(DIR, { recursive: true });
  await freshStart(page);
  const shot = (n: string) => page.screenshot({ path: `${DIR}/${n}.png` });
  await shot("01-home");
  await page.goto("/#/module/computer"); await shot("02-module");
  await page.goto("/#/room/client-server-basics/2"); await openTask(page, 2);
  await page.locator("#task-2-panel .lesson").scrollIntoViewIfNeeded(); await shot("03-task-reading");
  const q = page.locator('[data-qkey="client-server-basics/library/q1"]');
  if (await q.count()) { await q.locator("input.answer").fill("server"); await q.getByRole("button", { name: "Submit" }).click(); await q.getByRole("button", { name: "Hint" }).click(); await q.scrollIntoViewIfNeeded(); await shot("04-wrong-answer-hint"); }
  await page.goto("/#/room/linux-cli-basics/3");
  const input = page.getByLabel("Linux command").first();
  for (const c of ["ls -a", "cat .backup/migration-notes.txt", "grep Failed /var/log/auth.log | wc -l"]) { await input.fill(c); await input.press("Enter"); }
  await page.locator('[data-lab="terminal-linux"]').first().scrollIntoViewIfNeeded(); await shot("05-terminal");
  await page.goto("/#/lab/dns");
  await page.getByRole("button", { name: "gmail.com MX" }).click();
  await page.locator("table.data").waitFor({ timeout: 15_000 }); await page.locator(".status").first().scrollIntoViewIfNeeded(); await shot("06-dns-real-lookup");
  await page.goto("/#/lab/http"); await page.getByRole("button", { name: "Send" }).click(); await page.locator(".status-line").waitFor({ timeout: 20_000 }); await page.locator(".status-line").scrollIntoViewIfNeeded(); await shot("07-http-builder");
  await page.goto("/#/lab/seq-tcp"); await page.getByRole("button", { name: "Next step" }).click(); await page.getByRole("button", { name: "Next step" }).click(); await shot("08-tcp-handshake");
  await page.goto("/#/lab/sql"); await page.getByText("SQLite is ready.").waitFor({ timeout: 20_000 }); await shot("09-sql");
  await page.goto("/#/room/offensive-security-intro/1");
  for (let i = 0; i < 3; i++) { await openTask(page, i + 1); await answerTask(page, "offensive-security-intro", i); }
  await page.getByRole("heading", { name: "Room recap" }).scrollIntoViewIfNeeded(); await shot("10-room-recap");
  await page.goto("/#/settings"); await shot("11-settings");
  await page.goto("/#/"); await shot("12-home-progress");
});
