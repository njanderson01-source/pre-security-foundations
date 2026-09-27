import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const pages = ["#/", "#/module/network", "#/room/dns-in-detail/5", "#/room/linux-cli-basics/3", "#/rewind/web", "#/review", "#/glossary", "#/labs", "#/settings", "#/lab/http", "#/lab/sql", "#/lab/osi", "#/lab/firewall", "#/lab/boot-order", "#/lab/color"];
for (const theme of ["dark", "light"]) {
  test(`axe: no WCAG A/AA violations (${theme})`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.goto("/#/");
    if (theme === "light") { await page.goto("/#/settings"); await page.getByLabel("Light").check(); }
    for (const p of pages) {
      await page.goto("/" + p);
      await page.waitForTimeout(p.includes("sql") ? 1500 : 300);
      const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      const v = r.violations.map((x) => `${p} ${x.id}: ${x.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(", ")}`);
      expect(v, v.join("\n")).toEqual([]);
    }
  });
}

for (const theme of ["dark", "light"]) {
  test(`axe: answer states (wrong, hint, correct, progress) pass AA (${theme})`, async ({ page }) => {
    await page.goto("/#/");
    await page.evaluate(async () => { await new Promise<void>((res) => { const r = indexedDB.deleteDatabase("presec"); r.onsuccess = r.onerror = r.onblocked = () => res(); }); });
    await page.reload();
    if (theme === "light") { await page.goto("/#/settings"); await page.getByLabel("Light").check(); }
    await page.goto("/#/room/dns-in-detail/1");
    const q = page.locator('[data-qkey="dns-in-detail/what/q1"]');
    await q.locator("input.answer").fill("wrong");
    await q.getByRole("button", { name: "Submit" }).click();
    await q.getByRole("button", { name: "Hint" }).click();
    await expect(q.locator(".hint")).toBeVisible();
    const scan = async (label: string) => {
      await page.waitForTimeout(350); // let colour transitions finish (nav links animate colour)
      const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
      const v = r.violations.map((x) => `${label} ${x.id}: ${x.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(", ")}`);
      expect(v, v.join("\n")).toEqual([]);
    };
    await scan("wrong+hint");
    await q.locator("input.answer").fill("domain name system");
    await q.getByRole("button", { name: "Submit" }).click();
    await expect(q.locator(".feedback")).toContainText("Correct");
    await scan("correct");
    await page.goto("/#/"); await scan("home with progress");
    await page.goto("/#/review"); await scan("review");
  });
}

test("reduced motion is honoured", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#/");
  const d = await page.locator(".btn").first().evaluate((el) => getComputedStyle(el).transitionDuration);
  expect(parseFloat(d)).toBeLessThan(0.01);
});

test("touch targets are at least 44px on mobile", async ({ page, isMobile }) => {
  test.skip(!isMobile, "mobile only");
  await page.goto("/#/room/dns-in-detail/2");
  const small = await page.evaluate(() => [...document.querySelectorAll("main button, main .btn, .bottomnav a")].filter((e) => { const b = e.getBoundingClientRect(); return b.width > 0 && (b.height < 43.5 || b.width < 43.5); }).map((e) => (e.textContent || "").trim().slice(0, 30)));
  expect(small).toEqual([]);
});
