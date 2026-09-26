/**
 * An in-memory virtual filesystem (tree of directories and text files) with simple Unix-style owners and
 * permission bits. It is real state: every command in the practice shells reads and changes this tree.
 */
export interface FileNode { type: "file"; content: string; owner: string; mode: number; mtime: number }
export interface DirNode { type: "dir"; children: Record<string, VNode>; owner: string; mode: number; mtime: number }
export type VNode = FileNode | DirNode;

export type Seed = { [name: string]: string | Seed | { $file: string; owner?: string; mode?: number } | { $dir: Seed; owner?: string; mode?: number } };

export class FsError extends Error {
  constructor(public code: "ENOENT" | "ENOTDIR" | "EISDIR" | "EEXIST" | "EACCES" | "ENOTEMPTY" | "EINVAL", message: string) { super(message); }
}

const FIXED_TIME = Date.UTC(2026, 0, 15, 9, 30);

export class VirtualFS {
  root: DirNode;
  constructor(seed: Seed, public opts: { caseInsensitive?: boolean; defaultOwner?: string; now?: () => number } = {}) {
    this.root = this.build(seed, "root", 0o755);
  }
  private now() { return this.opts.now ? this.opts.now() : Date.now(); }

  private build(seed: Seed, owner: string, mode: number): DirNode {
    const dir: DirNode = { type: "dir", children: {}, owner, mode, mtime: FIXED_TIME };
    for (const [name, v] of Object.entries(seed)) {
      if (typeof v === "string") dir.children[name] = { type: "file", content: v, owner, mode: 0o644, mtime: FIXED_TIME };
      else if ("$file" in v && typeof v.$file === "string") { const f = v as { $file: string; owner?: string; mode?: number }; dir.children[name] = { type: "file", content: f.$file, owner: f.owner ?? owner, mode: f.mode ?? 0o644, mtime: FIXED_TIME }; }
      else if ("$dir" in v) dir.children[name] = this.build(v.$dir as Seed, (v as { owner?: string }).owner ?? owner, (v as { mode?: number }).mode ?? 0o755);
      else dir.children[name] = this.build(v as Seed, owner, 0o755);
    }
    return dir;
  }

  /** Split and resolve "." / ".." against a base (array of segments). Never climbs above root. */
  resolve(path: string, cwd: string[]): string[] {
    const parts = path.startsWith("/") ? [] : [...cwd];
    for (const seg of path.split("/")) {
      if (!seg || seg === ".") continue;
      if (seg === "..") parts.pop();
      else parts.push(seg);
    }
    return parts;
  }

  static toPath(parts: string[]) { return "/" + parts.join("/"); }

  private key(dir: DirNode, name: string): string | undefined {
    if (name in dir.children) return name;
    if (this.opts.caseInsensitive) {
      const low = name.toLowerCase();
      return Object.keys(dir.children).find((k) => k.toLowerCase() === low);
    }
    return undefined;
  }

  /** Real name of each segment (for case-insensitive filesystems) or null if missing. */
  canonical(parts: string[]): string[] | null {
    let node: VNode = this.root;
    const out: string[] = [];
    for (const p of parts) {
      if (node.type !== "dir") return null;
      const k = this.key(node, p);
      if (!k) return null;
      out.push(k);
      node = node.children[k];
    }
    return out;
  }

  get(parts: string[]): VNode | null {
    let node: VNode = this.root;
    for (const p of parts) {
      if (node.type !== "dir") return null;
      const k = this.key(node, p);
      if (!k) return null;
      node = node.children[k];
    }
    return node;
  }

  /** Can `user` read/write/execute the node? root can do anything. Owner uses the user bits, everyone else the "other" bits. */
  can(node: VNode, user: string, perm: "r" | "w" | "x"): boolean {
    if (user === "root") return true;
    const bit = perm === "r" ? 4 : perm === "w" ? 2 : 1;
    const bits = node.owner === user ? (node.mode >> 6) & 7 : node.mode & 7;
    return (bits & bit) !== 0;
  }

  parentOf(parts: string[], label: string): { dir: DirNode; name: string } {
    if (!parts.length) throw new FsError("EINVAL", `${label}: invalid path`);
    const parent = this.get(parts.slice(0, -1));
    if (!parent) throw new FsError("ENOENT", "No such file or directory");
    if (parent.type !== "dir") throw new FsError("ENOTDIR", "Not a directory");
    return { dir: parent, name: parts[parts.length - 1] };
  }

  readFile(parts: string[], user: string): string {
    const n = this.get(parts);
    if (!n) throw new FsError("ENOENT", "No such file or directory");
    if (n.type === "dir") throw new FsError("EISDIR", "Is a directory");
    if (!this.can(n, user, "r")) throw new FsError("EACCES", "Permission denied");
    return n.content;
  }

  writeFile(parts: string[], content: string, user: string, append = false): void {
    const existing = this.get(parts);
    if (existing) {
      if (existing.type === "dir") throw new FsError("EISDIR", "Is a directory");
      if (!this.can(existing, user, "w")) throw new FsError("EACCES", "Permission denied");
      existing.content = append ? existing.content + content : content;
      existing.mtime = this.now();
      return;
    }
    const { dir, name } = this.parentOf(parts, "write");
    if (!this.can(dir, user, "w")) throw new FsError("EACCES", "Permission denied");
    dir.children[name] = { type: "file", content, owner: user, mode: 0o644, mtime: this.now() };
    dir.mtime = this.now();
  }

  touch(parts: string[], user: string): void {
    const n = this.get(parts);
    if (n) { if (!this.can(n, user, "w") && n.type === "file") throw new FsError("EACCES", "Permission denied"); n.mtime = this.now(); return; }
    this.writeFile(parts, "", user);
  }

  mkdir(parts: string[], user: string, recursive = false): void {
    if (recursive) {
      for (let i = 1; i <= parts.length; i++) {
        const n = this.get(parts.slice(0, i));
        if (n && n.type !== "dir") throw new FsError("ENOTDIR", "Not a directory");
        if (!n) this.mkdir(parts.slice(0, i), user, false);
      }
      return;
    }
    if (this.get(parts)) throw new FsError("EEXIST", "File exists");
    const { dir, name } = this.parentOf(parts, "mkdir");
    if (!this.can(dir, user, "w")) throw new FsError("EACCES", "Permission denied");
    dir.children[name] = { type: "dir", children: {}, owner: user, mode: 0o755, mtime: this.now() };
  }

  remove(parts: string[], user: string, opts: { recursive?: boolean; dirOnly?: boolean } = {}): void {
    const n = this.get(parts);
    if (!n) throw new FsError("ENOENT", "No such file or directory");
    if (!parts.length) throw new FsError("EACCES", "Permission denied");
    if (opts.dirOnly && n.type !== "dir") throw new FsError("ENOTDIR", "Not a directory");
    if (n.type === "dir" && !opts.recursive && !opts.dirOnly) throw new FsError("EISDIR", "Is a directory");
    if (n.type === "dir" && opts.dirOnly && Object.keys(n.children).length) throw new FsError("ENOTEMPTY", "Directory not empty");
    const { dir } = this.parentOf(parts, "rm");
    if (!this.can(dir, user, "w")) throw new FsError("EACCES", "Permission denied");
    const k = this.key(dir, parts[parts.length - 1])!;
    delete dir.children[k];
    dir.mtime = this.now();
  }

  clone(n: VNode, owner: string): VNode {
    if (n.type === "file") return { ...n, owner, mtime: this.now() };
    const children: Record<string, VNode> = {};
    for (const [k, v] of Object.entries(n.children)) children[k] = this.clone(v, owner);
    return { type: "dir", children, owner, mode: n.mode, mtime: this.now() };
  }

  /** Insert a node at a path (used by cp/mv). */
  put(parts: string[], node: VNode, user: string): void {
    const { dir, name } = this.parentOf(parts, "put");
    if (!this.can(dir, user, "w")) throw new FsError("EACCES", "Permission denied");
    const existing = this.key(dir, name);
    if (existing && existing !== name) delete dir.children[existing];
    dir.children[existing && this.opts.caseInsensitive ? existing : name] = node;
  }

  list(dir: DirNode): string[] {
    return Object.keys(dir.children).sort((a, b) => a.replace(/^\./, "").localeCompare(b.replace(/^\./, ""), "en", { sensitivity: "base" }) || a.localeCompare(b));
  }
}

/** Shell-style wildcard match: * and ? (no brackets). */
export function globMatch(pattern: string, name: string, caseInsensitive = false): boolean {
  const re = new RegExp("^" + pattern.split("").map((c) => (c === "*" ? ".*" : c === "?" ? "." : c.replace(/[.+^${}()|[\]\\]/g, "\\$&"))).join("") + "$", caseInsensitive ? "i" : "");
  return re.test(name);
}

export function modeString(n: VNode): string {
  const b = (v: number) => (v & 4 ? "r" : "-") + (v & 2 ? "w" : "-") + (v & 1 ? "x" : "-");
  return (n.type === "dir" ? "d" : "-") + b((n.mode >> 6) & 7) + b((n.mode >> 3) & 7) + b(n.mode & 7);
}
