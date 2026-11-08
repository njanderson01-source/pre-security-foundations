import { expect, test } from "@playwright/test";

test("installable PWA works offline after the first visit", async ({ page, context }) => {
  await page.goto("/#/");
  const manifest = await page.evaluate(async () => (await fetch("/manifest.webmanifest")).json());
  expect(manifest.display).toBe("standalone");
  expect(manifest.icons.some((i: { sizes: string }) => i.sizes === "512x512")).toBe(true);
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload(); // now controlled by the service worker
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  const cacheName = await page.evaluate(async () => (await caches.keys()).find((k) => k.startsWith("presec-")));
  expect(cacheName).toMatch(/^presec-[0-9a-f]{12}$/);
  await context.setOffline(true);
  await page.goto("/#/room/linux-cli-basics/3");
  await expect(page.locator("h1")).toHaveText("Linux CLI Basics");
  await expect(page.locator("#net-status")).toBeVisible();
  const input = page.getByLabel("Linux command").first();
  await input.fill("ls"); await input.press("Enter");
  await expect(page.locator(".term-out").first()).toContainText("documents");
  await page.goto("/#/lab/sql");
  await expect(page.getByText("SQLite is ready.")).toBeVisible({ timeout: 20_000 });
  await context.setOffline(false);
});
