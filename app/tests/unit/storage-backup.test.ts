import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { IdbKV, MemoryKV, openStorage } from "../../src/lib/storage";
import { Repository, STATE_KEY } from "../../src/lib/repository";
import { emptyState } from "../../src/lib/state";
import { recordAnswer } from "../../src/lib/engine";
import { makeBackup, parseBackup, canonical, backupFileName } from "../../src/lib/backup";

const t0 = new Date("2026-02-01T12:00:00Z");

describe("storage", () => {
  it("IndexedDB get/set/del/clear persists structured data", async () => {
    const kv = await IdbKV.open();
    await kv.set("a", { x: [1, 2] });
    expect(await kv.get("a")).toEqual({ x: [1, 2] });
    await kv.del("a"); expect(await kv.get("a")).toBeUndefined();
    await kv.set("b", 1); await kv.clear(); expect(await kv.get("b")).toBeUndefined();
    kv.close();
  });
  it("openStorage picks IndexedDB when available", async () => {
    const { kv, error } = await openStorage();
    expect(kv.persistent).toBe(true); expect(error).toBeUndefined();
  });
  it("memory fallback clones values", async () => {
    const kv = new MemoryKV(); const v = { a: 1 };
    await kv.set("k", v); v.a = 2; expect(await kv.get("k")).toEqual({ a: 1 }); expect(kv.persistent).toBe(false);
  });
});

describe("repository", () => {
  it("saves (debounced + flush) and reloads", async () => {
    const kv = new MemoryKV();
    const { repo } = await Repository.load(kv);
    repo.update(recordAnswer(repo.state, "r/t/q", true, t0));
    await repo.flush();
    const { repo: again, notice } = await Repository.load(kv);
    expect(notice).toBeUndefined();
    expect(again.state.answers["r/t/q"].correct).toBe(true);
  });
  it("sets damaged data aside instead of overwriting it", async () => {
    const kv = new MemoryKV();
    await kv.set(STATE_KEY, { schema: 1, junk: true });
    const { repo, notice } = await Repository.load(kv);
    expect(notice).toMatch(/couldn't be read/);
    expect(repo.state.answers).toEqual({});
    const kept = [...(kv as unknown as { m: Map<string, unknown> }).m.keys()].find((k) => k.startsWith("corrupt-"));
    expect(kept).toBeDefined();
  });
  it("reports save errors", async () => {
    const kv = new MemoryKV();
    kv.set = async () => { throw new Error("QuotaExceededError"); };
    const repo = new Repository(kv);
    const events: string[] = []; repo.onSaveStatus = (s) => events.push(s);
    repo.update(emptyState()); await repo.flush();
    expect(events).toEqual(["error"]); expect(repo.lastError).toMatch(/Quota/);
  });
  it("replace validates before committing", async () => {
    const repo = new Repository(new MemoryKV());
    await expect(repo.replace({ schema: 1 } as never)).rejects.toThrow();
    expect(repo.state.answers).toEqual({});
  });
});

describe("backup / restore", () => {
  it("round trips and previews", async () => {
    let s = emptyState(t0); s = recordAnswer(s, "r/t/q", false, t0); s = recordAnswer(s, "r/t/q", true, t0); s = recordAnswer(s, "gone/t/q", true, t0);
    const file = await makeBackup(s, t0);
    expect(file.format).toBe("presec-backup");
    const p = await parseBackup(JSON.stringify(file, null, 2), new Set(["r/t/q"]));
    expect(p.state).toEqual(s);
    expect(p).toMatchObject({ answers: 2, correct: 2, reviewCards: 1, unknownKeys: 1, exportedAt: t0.toISOString() });
    expect(backupFileName(t0)).toBe("presec-backup-2026-02-01.json");
  });
  it("checksum is independent of key order", async () => {
    const s = emptyState(t0);
    const file = await makeBackup(s, t0);
    const reordered = { sha256: file.sha256, state: JSON.parse(canonical(s)), exportedAt: file.exportedAt, version: 1, app: file.app, format: file.format };
    await expect(parseBackup(JSON.stringify(reordered))).resolves.toBeTruthy();
  });
  it("rejects invalid files with clear reasons", async () => {
    const good = await makeBackup(emptyState(t0), t0);
    await expect(parseBackup("not json")).rejects.toThrow(/valid JSON/);
    await expect(parseBackup("[]")).rejects.toThrow(/isn't a Pre-Security/);
    await expect(parseBackup(JSON.stringify({ ...good, format: "other" }))).rejects.toThrow(/isn't a Pre-Security/);
    await expect(parseBackup(JSON.stringify({ ...good, version: 9 }))).rejects.toThrow(/version 9/);
    await expect(parseBackup(JSON.stringify({ ...good, sha256: "x" }))).rejects.toThrow(/checksum is missing/);
    await expect(parseBackup(JSON.stringify({ ...good, state: { ...good.state, schema: 5 } }))).rejects.toThrow(/invalid/);
    const tampered = { ...good, state: { ...good.state, settings: { theme: "light", reduceMotion: false } } };
    await expect(parseBackup(JSON.stringify(tampered))).rejects.toThrow(/checksum doesn't match/);
    await expect(parseBackup(" ".repeat(2 * 1024 * 1024 + 1))).rejects.toThrow(/too large/);
  });
});
