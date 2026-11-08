import { readFileSync, writeFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { completeRoom, freshStart } from "./helpers";
import { findRoom } from "../../src/content/curriculum";
import { roomQuestions } from "../../src/lib/engine";

const N = roomQuestions(findRoom("offensive-security-intro")!.room).length;

test("backup, reset and restore progress (with validation)", async ({ page }, info) => {
  await freshStart(page);
  await completeRoom(page, "offensive-security-intro");
  await page.goto("/#/settings");
  await expect(page.getByText(/questions answered/)).toContainText(`${N} questions answered`);
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download backup" }).click()]);
  expect(download.suggestedFilename()).toMatch(/^presec-backup-\d{4}-\d\d-\d\d\.json$/);
  const file = info.outputPath("backup.json");
  await download.saveAs(file);
  const json = JSON.parse(readFileSync(file, "utf8"));
  expect(json.format).toBe("presec-backup");
  expect(Object.keys(json.state.answers).length).toBe(N);

  // Reset (with confirmation)
  await page.getByRole("button", { name: "Reset all progress" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Reset everything" }).click();
  await expect(page.getByText(/0 questions answered/)).toBeVisible();
  await page.goto("/#/");
  await expect(page.locator(".stat").nth(1)).toContainText("0/31");

  // A tampered backup is rejected
  const tampered = info.outputPath("tampered.json");
  json.state.answers["offensive-security-intro/what/q1"].attempts = 99;
  writeFileSync(tampered, JSON.stringify(json));
  await page.goto("/#/settings");
  await page.getByLabel("Restore from a backup file").setInputFiles(tampered);
  await expect(page.locator(".status")).toContainText(/checksum doesn't match/);
  // Not JSON is rejected
  const junk = info.outputPath("junk.json");
  writeFileSync(junk, "hello");
  await page.getByLabel("Restore from a backup file").setInputFiles(junk);
  await expect(page.locator(".status")).toContainText(/isn't valid JSON/);

  // Real backup restores after confirmation
  await page.getByLabel("Restore from a backup file").setInputFiles(file);
  await expect(page.getByRole("dialog")).toContainText(`${N} correct answers`);
  await page.getByRole("dialog").getByRole("button", { name: "Restore" }).click();
  await expect(page.getByText(new RegExp(`${N} questions answered`))).toBeVisible();
  await page.reload();
  await page.goto("/#/");
  await expect(page.locator(".stat").nth(1)).toContainText("1/31");
});

test("theme setting persists", async ({ page }) => {
  await freshStart(page);
  await page.goto("/#/settings");
  await page.getByLabel("Light").check();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.waitForTimeout(400);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});
