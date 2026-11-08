import { expect, type Page } from "@playwright/test";
import { findRoom } from "../../src/content/curriculum";
import { qKey } from "../../src/lib/engine";

/** Answer every question in an open task section using the curriculum's accepted answers. */
export async function answerTask(page: Page, roomId: string, taskIndex: number) {
  const { room } = findRoom(roomId)!;
  const t = room.tasks[taskIndex];
  for (const q of t.questions) {
    const box = page.locator(`[data-qkey="${qKey(room.id, t.id, q.id)}"]`);
    if (q.kind === "confirm") { const b = box.getByRole("button", { name: "Complete" }); if (await b.isEnabled()) await b.click(); }
    else if (q.kind === "text") { const inp = box.locator("input.answer"); if (await inp.isEnabled()) { await inp.fill(q.accept[0]); await box.getByRole("button", { name: "Submit" }).click(); } }
    else { const r = box.locator("input[type=radio]").nth(q.correct); if (await r.isEnabled()) { await r.check(); await box.getByRole("button", { name: "Submit" }).click(); } }
    await expect(box).toHaveClass(/is-correct/);
  }
}

export async function openTask(page: Page, n: number) {
  const btn = page.locator(`#task-${n}-btn`);
  if ((await btn.getAttribute("aria-expanded")) !== "true") await btn.click();
  await expect(page.locator(`#task-${n}-panel`)).toBeVisible();
}

export async function completeRoom(page: Page, roomId: string) {
  const { room } = findRoom(roomId)!;
  await page.goto(`/#/room/${roomId}/1`);
  for (let i = 0; i < room.tasks.length; i++) { await openTask(page, i + 1); await answerTask(page, roomId, i); }
}

export async function freshStart(page: Page) {
  await page.goto("/#/");
  await page.evaluate(async () => { await new Promise<void>((res) => { const r = indexedDB.deleteDatabase("presec"); r.onsuccess = r.onerror = r.onblocked = () => res(); }); });
  await page.reload();
  await expect(page.locator("h1")).toBeVisible();
}
