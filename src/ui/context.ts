import type { Repository } from "../lib/repository";
import type { LearnerState } from "../lib/state";

export interface AppCtx {
  repo: Repository;
  /** Apply a pure state transition and save it (debounced). */
  update(fn: (s: LearnerState) => LearnerState): void;
  /** Announce something to screen readers and show it briefly on screen. */
  toast(msg: string, kind?: "info" | "ok" | "error"): void;
  navigate(hash: string): void;
  storageNotice: string | null;
}
