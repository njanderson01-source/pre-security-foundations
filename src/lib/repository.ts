import type { KV } from "./storage";
import { emptyState, validateState, StateError, type LearnerState } from "./state";

export const STATE_KEY = "state";

/** Loads, validates and (debounced) saves the learner state. Damaged data is set aside, never silently overwritten. */
export class Repository {
  state: LearnerState;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private listeners = new Set<(s: LearnerState) => void>();
  private saving: Promise<void> = Promise.resolve();
  lastError: string | null = null;
  onSaveStatus: (status: "saved" | "error", message?: string) => void = () => {};

  constructor(public kv: KV, initial?: LearnerState) { this.state = initial ?? emptyState(); }

  static async load(kv: KV): Promise<{ repo: Repository; notice?: string }> {
    let raw: unknown;
    try { raw = await kv.get(STATE_KEY); } catch (e) { return { repo: new Repository(kv), notice: `Couldn't read saved progress (${(e as Error).message}). Starting fresh for now.` }; }
    if (raw === undefined) return { repo: new Repository(kv) };
    try { return { repo: new Repository(kv, validateState(raw)) }; }
    catch (e) {
      const key = `corrupt-${Date.now()}`;
      await kv.set(key, raw).catch(() => {});
      return { repo: new Repository(kv), notice: `Saved progress couldn't be read (${e instanceof StateError ? e.message : "unknown error"}). A copy was kept as "${key}", and a fresh start was made.` };
    }
  }

  subscribe(fn: (s: LearnerState) => void) { this.listeners.add(fn); return () => this.listeners.delete(fn); }

  update(next: LearnerState) {
    this.state = next;
    this.listeners.forEach((f) => f(next));
    this.schedule();
  }

  /** Coalesce updates made in the same tick, then write straight away so a quick reload or tab close never loses an answer. */
  private schedule() {
    if (this.timer) return;
    this.timer = setTimeout(() => { this.timer = null; void this.flush(); }, 0);
  }

  /** Write now (also called on page hide). Serialised so writes never overlap. */
  flush(): Promise<void> {
    if (this.timer) { clearTimeout(this.timer); this.timer = null; }
    const snapshot = this.state;
    this.saving = this.saving.then(async () => {
      try { await this.kv.set(STATE_KEY, snapshot); this.lastError = null; this.onSaveStatus("saved"); }
      catch (e) { this.lastError = (e as Error).message || "Save failed"; this.onSaveStatus("error", this.lastError); }
    });
    return this.saving;
  }

  /** Replace everything (restore/reset). Validates first; only commits in memory if the write succeeded. */
  async replace(next: LearnerState): Promise<void> {
    const clean = validateState(next);
    await this.saving;
    await this.kv.set(STATE_KEY, clean);
    this.state = clean;
    this.listeners.forEach((f) => f(clean));
  }
}
