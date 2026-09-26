import { validateState, StateError, type LearnerState } from "./state";

export const BACKUP_FORMAT = "presec-backup";
export const BACKUP_VERSION = 1;
export const MAX_BACKUP_BYTES = 2 * 1024 * 1024;

export interface BackupFile { format: typeof BACKUP_FORMAT; version: number; app: string; exportedAt: string; sha256: string; state: LearnerState }

async function sha256Hex(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Canonical JSON (sorted keys) so the checksum doesn't depend on key order. */
export function canonical(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(canonical).join(",")}]`;
  if (v && typeof v === "object") return `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canonical((v as Record<string, unknown>)[k])}`).join(",")}}`;
  return JSON.stringify(v);
}

export async function makeBackup(state: LearnerState, now = new Date()): Promise<BackupFile> {
  return { format: BACKUP_FORMAT, version: BACKUP_VERSION, app: "Pre-Security Foundations", exportedAt: now.toISOString(), sha256: await sha256Hex(canonical(state)), state };
}

export function backupFileName(now = new Date()) {
  return `presec-backup-${now.toISOString().slice(0, 10)}.json`;
}

export interface RestorePreview { state: LearnerState; exportedAt: string; answers: number; correct: number; reviewCards: number; unknownKeys: number }

/**
 * Parse and fully validate a backup file's text. Throws Error with a learner-friendly message on any problem:
 * too large, not JSON, wrong format/version, checksum mismatch (edited or damaged), or invalid state.
 * `knownKeys` (question keys in this app version) lets the preview report answers for questions that no longer exist.
 */
export async function parseBackup(text: string, knownKeys?: Set<string>): Promise<RestorePreview> {
  if (new TextEncoder().encode(text).length > MAX_BACKUP_BYTES) throw new Error("That file is too large to be a progress backup (limit 2 MB).");
  let data: unknown;
  try { data = JSON.parse(text); } catch { throw new Error("That file isn't valid JSON, so it can't be a backup from this app."); }
  if (!data || typeof data !== "object") throw new Error("That file isn't a backup from this app.");
  const b = data as Partial<BackupFile>;
  if (b.format !== BACKUP_FORMAT) throw new Error("That file isn't a Pre-Security Foundations backup.");
  if (b.version !== BACKUP_VERSION) throw new Error(`This backup uses format version ${String(b.version)}, which this app can't read.`);
  if (typeof b.exportedAt !== "string" || Number.isNaN(Date.parse(b.exportedAt))) throw new Error("The backup's date is missing or invalid.");
  if (typeof b.sha256 !== "string" || !/^[0-9a-f]{64}$/.test(b.sha256)) throw new Error("The backup's checksum is missing.");
  let state: LearnerState;
  try { state = validateState(b.state); } catch (e) { throw new Error(`The progress inside the backup is invalid: ${e instanceof StateError ? e.message : "unknown problem"}`); }
  if ((await sha256Hex(canonical(b.state))) !== b.sha256) throw new Error("The checksum doesn't match: the file was edited or damaged, so it wasn't restored.");
  const keys = Object.keys(state.answers);
  return {
    state, exportedAt: b.exportedAt, answers: keys.length, correct: keys.filter((k) => state.answers[k].correct).length,
    reviewCards: Object.values(state.review).filter((c) => c.box < 6).length,
    unknownKeys: knownKeys ? keys.filter((k) => !knownKeys.has(k)).length : 0,
  };
}
