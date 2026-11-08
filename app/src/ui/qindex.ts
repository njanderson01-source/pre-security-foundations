import { MODULES } from "../content/curriculum";
import type { Question } from "../content/types";
import { qKey, rewindKey } from "../lib/engine";

export interface QRef { key: string; q: Question; moduleTitle: string; roomTitle: string; taskTitle: string; href: string }

let cache: Map<string, QRef> | null = null;
/** Every question in the app by its storage key (for review, backups and the AI prompt). */
export function questionIndex(): Map<string, QRef> {
  if (cache) return cache;
  cache = new Map();
  for (const m of MODULES) {
    for (const r of m.rooms) r.tasks.forEach((t, i) => t.questions.forEach((q) => {
      const key = qKey(r.id, t.id, q.id);
      cache!.set(key, { key, q, moduleTitle: m.title, roomTitle: r.title, taskTitle: `Task ${i + 1}: ${t.title}`, href: `#/room/${r.id}/${i + 1}` });
    }));
    for (const q of m.rewind.questions) {
      const key = rewindKey(m.id, q.id);
      cache.set(key, { key, q, moduleTitle: m.title, roomTitle: "Topic Rewind Recap", taskTitle: "Topic Rewind Recap", href: `#/rewind/${m.id}` });
    }
  }
  return cache;
}
export const gradableKeys = () => new Set([...questionIndex().values()].filter((x) => x.q.kind !== "confirm").map((x) => x.key));
