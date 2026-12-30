import { mkdirSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { completeRoom, freshStart } from "./helpers";
const out = process.env.PALETTE_OUT || "test-results/palette";
const ALLOWED = new Set(["rgb(112, 128, 144)", "rgb(15, 23, 42)", "rgb(14, 165, 164)", "rgb(203, 213, 225)", "rgb(248, 250, 252)"]);
const top = async (page: Page, sel: string, off = 90) => { await page.locator(sel).first().evaluate((el, o) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - o, behavior: "instant" }), off); await page.waitForTimeout(350); };
async function audit(page: Page, label: string, bad: string[]) {
  await page.waitForTimeout(350);
  const found: string[] = await page.evaluate(() => {
    const res: string[] = [];
    for (const el of Array.from(document.querySelectorAll("body, body *")) as HTMLElement[]) {
      const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
      const cs = getComputedStyle(el); if (cs.visibility === "hidden" || cs.display === "none") continue;
      const push = (prop: string, v: string) => { if (!v || v === "rgba(0, 0, 0, 0)" || v === "transparent") return; res.push(`${prop}=${v} @${el.tagName.toLowerCase()}.${(el.className || "").toString().split(" ")[0]}`); };
      if ((el.textContent || "").trim() && Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent!.trim())) push("color", cs.color);
      push("bg", cs.backgroundColor);
      for (const side of ["Top", "Right", "Bottom", "Left"]) if (parseFloat((cs as any)[`border${side}Width`]) > 0 && (cs as any)[`border${side}Style`] !== "none") push("border", (cs as any)[`border${side}Color`]);
      if (parseFloat(cs.opacity) < 1) res.push(`opacity=${cs.opacity} @${el.tagName.toLowerCase()}.${(el.className || "").toString().split(" ")[0]}`);
    }
    return res;
  });
  for (const f of found) { const v = f.split("=")[1].split(" @")[0]; if (f.startsWith("opacity") || !ALLOWED.has(v)) bad.push(`${label}: ${f}`); }
}
for (const theme of ["dark", "light"]) {
  test(`palette: only the five exact colours are used (${theme}) + preview shots`, async ({ page }, info) => {
    test.skip(info.project.name !== "s25fe", "phone-size screenshots only");
    test.setTimeout(120_000);
    mkdirSync(out, { recursive: true });
    const bad: string[] = [];
    await freshStart(page);
    if (theme === "light") { await page.goto("/#/settings"); await page.getByLabel("Light").check(); await page.waitForTimeout(300); }
    await completeRoom(page, "offensive-security-intro");
    await page.goto("/#/room/dns-in-detail/1"); await page.waitForTimeout(400);
    const q = page.locator('[data-qkey="dns-in-detail/what/q1"]');
    await q.locator("input.answer").fill("domain naming service");
    await q.getByRole("button", { name: "Submit" }).click();
    await q.getByRole("button", { name: "Hint" }).click();
    await top(page, '[data-qkey="dns-in-detail/what/q1"]');
    await page.screenshot({ path: `${out}/${theme}-2-lesson-wrong-hint.png` }); await audit(page, "lesson-wrong", bad);
    await q.locator("input.answer").fill("Domain Name System");
    await q.getByRole("button", { name: "Submit" }).click();
    await expect(q.locator(".feedback")).toContainText("Correct");
    await top(page, '[data-qkey="dns-in-detail/what/q1"]');
    await page.screenshot({ path: `${out}/${theme}-3-correct-answer.png` }); await audit(page, "correct", bad);
    await page.goto("/#/"); await page.waitForTimeout(400);
    await page.screenshot({ path: `${out}/${theme}-1-home.png` }); await audit(page, "home", bad);
    await page.goto("/#/module/intro"); await page.waitForTimeout(400);
    await page.screenshot({ path: `${out}/${theme}-4-module-progress.png` }); await audit(page, "module", bad);
    await page.goto("/#/room/linux-cli-basics/3"); await page.waitForTimeout(600);
    const lab = page.locator('[data-lab="terminal-linux"]').first();
    const inp = lab.getByLabel("Linux command");
    for (const c of ["whoami", "ls", "grep -c Failed /var/log/auth.log", "cat nope.txt"]) { await inp.fill(c); await inp.press("Enter"); }
    await top(page, '[data-lab="terminal-linux"]', 110);
    await page.screenshot({ path: `${out}/${theme}-5-terminal.png` }); await audit(page, "terminal", bad);
    for (const r of ["#/review", "#/labs", "#/glossary", "#/settings", "#/lab/password", "#/lab/osi", "#/lab/firewall", "#/lab/sql"]) { await page.goto("/" + r); await page.waitForTimeout(r.includes("sql") ? 1500 : 400); await audit(page, r, bad); }
    expect([...new Set(bad)]).toEqual([]);
  });
}
