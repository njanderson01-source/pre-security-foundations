import type { Module, Room } from "./types";
import { m1 } from "./m1-intro";
import { m2 } from "./m2-computer";
import { m3 } from "./m3-os";
import { m4 } from "./m4-software";
import { m5 } from "./m5-network";
import { m6 } from "./m6-web";
import { m7 } from "./m7-attacks";

export const PATH = {
  title: "Pre Security",
  subtitle: "Computer basics for a career in cyber security",
  note: "Curriculum outline inspired by the topics in TryHackMe's Pre-Security path; all lesson text is original. Not affiliated with or endorsed by TryHackMe.",
};

/** Modules in the official 2026 path order (verified from tryhackme.com/path/outline/presecurity on 2026-09-26). */
export const MODULES: Module[] = [m1, m2, m3, m4, m5, m6, m7];

export function findRoom(roomId: string): { mod: Module; room: Room; modIndex: number; roomIndex: number } | null {
  for (const [mi, mod] of MODULES.entries()) {
    const ri = mod.rooms.findIndex((r) => r.id === roomId);
    if (ri >= 0) return { mod, room: mod.rooms[ri], modIndex: mi, roomIndex: ri };
  }
  return null;
}
export const findModule = (id: string) => MODULES.find((m) => m.id === id) ?? null;
export const ALL_ROOMS = MODULES.flatMap((m) => m.rooms);
