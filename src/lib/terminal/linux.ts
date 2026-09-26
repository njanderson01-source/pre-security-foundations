import { FsError, VirtualFS, globMatch, modeString, type DirNode, type VNode } from "./vfs";
import { parse, ParseError, type Word } from "./parse";
import { linuxSeed, LINUX_HOST, LINUX_USER } from "./seed-linux";

export interface RunResult { out: string; clear?: boolean; code: number }
type Ctx = { stdin: string | null };
type Cmd = (args: string[], ctx: Ctx) => string;

class CmdError extends Error { constructor(message: string, public code = 1) { super(message); } }

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const HELP: Record<string, string> = {
  pwd: "print the current (working) directory",
  ls: "list a directory  (-a show hidden, -l long format)",
  cd: "change directory  (cd .., cd ~, cd /var/log)",
  cat: "print a file's contents",
  echo: "print text  (echo hi > file.txt writes, >> appends)",
  mkdir: "make a directory  (-p makes parents too)",
  touch: "create an empty file (or update its time)",
  rm: "remove files  (-r for directories, -f ignore missing)",
  rmdir: "remove an empty directory",
  cp: "copy a file  (-r for directories)",
  mv: "move or rename",
  head: "first lines of a file  (-n 5)",
  tail: "last lines of a file  (-n 5)",
  wc: "count lines, words, bytes  (-l lines only)",
  grep: "search text for a pattern  (-i ignore case, -n line numbers, -v invert, -c count, -r recursive)",
  find: "find files  (find . -name \"*.txt\" -type f)",
  sort: "sort lines", uniq: "drop repeated adjacent lines  (-c count)",
  whoami: "print your user name", id: "print user and group IDs", hostname: "print the machine name",
  uname: "print system info  (-a all)", date: "print the date and time", history: "show commands you typed",
  chmod: "change permissions  (chmod 600 file)", tree: "show a directory tree", file: "guess a file's type",
  clear: "clear the screen", help: "this list", man: "short manual for a command",
};

/** A practice Bash-like shell over the virtual filesystem. Behaviour follows GNU coreutils for the supported flags. */
export class LinuxShell {
  fs: VirtualFS;
  cwd: string[];
  user = LINUX_USER;
  history: string[] = [];
  env: Record<string, string>;
  private cmds: Record<string, Cmd>;

  constructor(fs?: VirtualFS, private clock: () => Date = () => new Date()) {
    this.fs = fs ?? new VirtualFS(linuxSeed());
    this.cwd = ["home", LINUX_USER];
    this.env = { HOME: "/home/learner", USER: LINUX_USER, SHELL: "/bin/bash", PATH: "/usr/local/bin:/usr/bin:/bin", "?": "0" };
    this.cmds = this.commands();
  }

  get pwd() { return VirtualFS.toPath(this.cwd); }
  prompt() {
    const p = this.pwd === this.env.HOME ? "~" : this.pwd.startsWith(this.env.HOME + "/") ? "~" + this.pwd.slice(this.env.HOME.length) : this.pwd;
    return `${this.user}@${LINUX_HOST}:${p}$ `;
  }

  private abs(p: string) { return this.fs.resolve(p, this.cwd); }
  private err(cmd: string, target: string, e: unknown): never {
    if (e instanceof FsError) throw new CmdError(`${cmd}: ${target}: ${e.message}`);
    throw e;
  }

  /** Expand an unquoted wildcard word against the filesystem (last segment only, like most day-to-day use). */
  private expand(w: Word): string[] {
    if (!w.glob) return [w.text];
    const idx = w.text.lastIndexOf("/");
    const dirPart = idx >= 0 ? w.text.slice(0, idx + 1) : "";
    const pat = w.text.slice(idx + 1);
    const dir = this.fs.get(this.abs(dirPart || "."));
    if (!dir || dir.type !== "dir" || /[*?]/.test(dirPart)) return [w.text];
    const hits = this.fs.list(dir).filter((n) => (pat.startsWith(".") || !n.startsWith(".")) && globMatch(pat, n));
    return hits.length ? hits.map((n) => dirPart + n) : [w.text];
  }

  run(line: string): RunResult {
    const trimmed = line.trim();
    if (!trimmed) return { out: "", code: 0 };
    this.history.push(trimmed);
    if (this.history.length > 200) this.history.shift();
    let pipelines;
    try { pipelines = parse(trimmed, this.env); }
    catch (e) { return { out: `bash: ${(e as ParseError).message}`, code: 2 }; }
    const outputs: string[] = [];
    let code = 0, clear = false;
    for (let p = 0; p < pipelines.length; p++) {
      const prev = p > 0 ? pipelines[p - 1] : null;
      if (prev?.joiner === "&&" && code !== 0) break;
      let stdin: string | null = null;
      let out = "";
      for (let c = 0; c < pipelines[p].commands.length; c++) {
        const sc = pipelines[p].commands[c];
        const argv = sc.argv.flatMap((w) => this.expand(w));
        const [name, ...args] = argv;
        const isLast = c === pipelines[p].commands.length - 1;
        try {
          if (name === "clear") { clear = true; out = ""; code = 0; continue; }
          const fn = this.cmds[name];
          if (!fn) throw new CmdError(`${name}: command not found${this.suggest(name)}`, 127);
          out = fn(args, { stdin });
          code = 0;
          if (sc.redirect) {
            const target = this.expand(sc.redirect.target)[0];
            try { this.fs.writeFile(this.abs(target), out, this.user, sc.redirect.append); } catch (e) { this.err("bash", target, e); }
            out = "";
          }
        } catch (e) {
          if (!(e instanceof CmdError)) throw e;
          // stderr is printed straight away (it is not piped), like a real terminal.
          outputs.push(e.message);
          out = ""; code = e.code;
        }
        stdin = isLast ? null : out;
      }
      if (out) outputs.push(out.replace(/\n$/, ""));
    }
    this.env["?"] = String(code);
    return { out: outputs.filter((o) => o !== "").join("\n"), clear, code };
  }

  private suggest(name: string) {
    const map: Record<string, string> = { dir: "ls", cls: "clear", type: "cat", del: "rm", copy: "cp", move: "mv", ipconfig: "ip addr (not available here)", findstr: "grep" };
    return map[name] ? ` (on Linux, try: ${map[name]})` : "";
  }

  private readInputs(cmd: string, files: string[], ctx: Ctx): { name: string; text: string }[] {
    if (!files.length) {
      if (ctx.stdin === null) throw new CmdError(`${cmd}: missing file operand`);
      return [{ name: "(standard input)", text: ctx.stdin }];
    }
    return files.map((f) => {
      try { return { name: f, text: this.fs.readFile(this.abs(f), this.user) }; } catch (e) { return this.err(cmd, f, e); }
    });
  }

  private splitFlags(args: string[], allowed: string, withValue = ""): { flags: Set<string>; values: Record<string, string>; rest: string[] } {
    const flags = new Set<string>(); const values: Record<string, string> = {}; const rest: string[] = [];
    let endOfFlags = false;
    for (let i = 0; i < args.length; i++) {
      const a = args[i];
      if (!endOfFlags && a === "--") { endOfFlags = true; continue; }
      if (!endOfFlags && a.startsWith("-") && a.length > 1 && !/^-\d+$/.test(a)) {
        for (let j = 1; j < a.length; j++) {
          const f = a[j];
          if (withValue.includes(f)) { values[f] = a.slice(j + 1) || args[++i] || ""; break; }
          if (!allowed.includes(f)) throw new CmdError(`invalid option -- '${f}'`);
          flags.add(f);
        }
      } else rest.push(a);
    }
    return { flags, values, rest };
  }

  private fmtDate(ms: number) {
    const d = new Date(ms);
    return `${MONTHS[d.getUTCMonth()]} ${String(d.getUTCDate()).padStart(2, " ")} ${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
  }
  private longLine(name: string, n: VNode) {
    const size = n.type === "file" ? new TextEncoder().encode(n.content).length : 4096;
    return `${modeString(n)} 1 ${n.owner.padEnd(7)} ${n.owner.padEnd(7)} ${String(size).padStart(5)} ${this.fmtDate(n.mtime)} ${name}${n.type === "dir" ? "/" : ""}`;
  }

  private commands(): Record<string, Cmd> {
    const self = this;
    const wrap = (cmd: string, fn: Cmd): Cmd => (args, ctx) => {
      try { return fn(args, ctx); } catch (e) {
        if (e instanceof CmdError && e.message.startsWith("invalid option")) throw new CmdError(`${cmd}: ${e.message}\nTry 'help' for the supported options.`, 2);
        throw e;
      }
    };
    const c: Record<string, Cmd> = {
      help: () => "Commands you can use in this practice shell:\n" + Object.entries(HELP).map(([k, v]) => `  ${k.padEnd(9)} ${v}`).join("\n") + "\nTips: Tab completes names, ↑/↓ recalls history, | pipes output, > saves it to a file.",
      man: (args) => {
        if (!args[0]) throw new CmdError("What manual page do you want?\nFor example, try 'man ls'.");
        const h = HELP[args[0]];
        if (!h) throw new CmdError(`No manual entry for ${args[0]}`);
        return `${args[0].toUpperCase()}(1)\n\nNAME\n    ${args[0]} - ${h}\n\n(Short practice manual. On a real Linux system, 'man ${args[0]}' opens the full manual.)`;
      },
      pwd: () => self.pwd + "\n",
      whoami: () => self.user + "\n",
      id: () => self.user === "root" ? "uid=0(root) gid=0(root) groups=0(root)\n" : "uid=1000(learner) gid=1000(learner) groups=1000(learner)\n",
      hostname: () => LINUX_HOST + "\n",
      uname: (args) => args.includes("-a") ? `Linux ${LINUX_HOST} 6.8.0-presec #1 SMP x86_64 GNU/Linux\n` : "Linux\n",
      date: () => self.clock().toString() + "\n",
      history: () => self.history.map((h, i) => `${String(i + 1).padStart(5)}  ${h}`).join("\n") + "\n",
      echo: (args) => {
        const noNl = args[0] === "-n";
        return (noNl ? args.slice(1) : args).join(" ") + (noNl ? "" : "\n");
      },
      cd: (args) => {
        if (args.length > 1) throw new CmdError("bash: cd: too many arguments");
        const target = args[0] ?? self.env.HOME;
        const parts = target === "-" ? self.fs.resolve(self.env.OLDPWD ?? self.pwd, []) : self.abs(target);
        const n = self.fs.get(parts);
        if (!n) throw new CmdError(`bash: cd: ${target}: No such file or directory`);
        if (n.type !== "dir") throw new CmdError(`bash: cd: ${target}: Not a directory`);
        if (!self.fs.can(n, self.user, "x")) throw new CmdError(`bash: cd: ${target}: Permission denied`);
        self.env.OLDPWD = self.pwd;
        self.cwd = self.fs.canonical(parts)!;
        self.env.PWD = self.pwd;
        return target === "-" ? self.pwd + "\n" : "";
      },
      ls: wrap("ls", (args) => {
        const { flags, rest } = self.splitFlags(args, "alhR1");
        const targets = rest.length ? rest : ["."];
        const blocks: string[] = [];
        const errors: string[] = [];
        for (const t of targets) {
          const parts = self.abs(t);
          const n = self.fs.get(parts);
          if (!n) { errors.push(`ls: cannot access '${t}': No such file or directory`); continue; }
          if (n.type === "file") { blocks.push(flags.has("l") ? self.longLine(t, n) : t); continue; }
          if (!self.fs.can(n, self.user, "r")) { errors.push(`ls: cannot open directory '${t}': Permission denied`); continue; }
          let names = self.fs.list(n);
          if (!flags.has("a")) names = names.filter((x) => !x.startsWith("."));
          const entries: [string, VNode][] = names.map((x) => [x, (n as DirNode).children[x]]);
          if (flags.has("a")) entries.unshift([".", n], ["..", self.fs.get(parts.slice(0, -1)) ?? n]);
          const body = flags.has("l")
            ? [`total ${entries.length * 4}`, ...entries.map(([x, v]) => self.longLine(x, v))].join("\n")
            : entries.map(([x, v]) => (v.type === "dir" && x !== "." && x !== ".." ? x + "/" : x)).join("  ");
          blocks.push(targets.length > 1 ? `${t}:\n${body}` : body);
        }
        if (errors.length && !blocks.length) throw new CmdError(errors.join("\n"), 2);
        return [...errors, ...blocks].filter((b) => b !== "").join("\n") + (blocks.some((b) => b) ? "\n" : "");
      }),
      cat: wrap("cat", (args, ctx) => self.readInputs("cat", args.filter((a) => a !== "-"), ctx).map((x) => x.text).join("")),
      head: wrap("head", (args, ctx) => {
        const { values, rest } = self.splitFlags(args.map((a) => (/^-\d+$/.test(a) ? "-n" + a.slice(1) : a)), "", "n");
        const n = Number(values.n ?? 10);
        if (!Number.isInteger(n) || n < 0) throw new CmdError(`head: invalid number of lines: '${values.n}'`);
        return self.readInputs("head", rest, ctx).map((x) => keepLines(x.text, (l) => l.slice(0, n))).join("");
      }),
      tail: wrap("tail", (args, ctx) => {
        const { values, rest } = self.splitFlags(args.map((a) => (/^-\d+$/.test(a) ? "-n" + a.slice(1) : a)), "", "n");
        const n = Number(values.n ?? 10);
        if (!Number.isInteger(n) || n < 0) throw new CmdError(`tail: invalid number of lines: '${values.n}'`);
        return self.readInputs("tail", rest, ctx).map((x) => keepLines(x.text, (l) => (n === 0 ? [] : l.slice(-n)))).join("");
      }),
      wc: wrap("wc", (args, ctx) => {
        const { flags, rest } = self.splitFlags(args, "lwc");
        const inputs = self.readInputs("wc", rest, ctx);
        const show = flags.size ? flags : new Set(["l", "w", "c"]);
        const row = (t: string, name: string) => {
          const cols: number[] = [];
          if (show.has("l")) cols.push((t.match(/\n/g) ?? []).length);
          if (show.has("w")) cols.push(t.split(/\s+/).filter(Boolean).length);
          if (show.has("c")) cols.push(new TextEncoder().encode(t).length);
          const nums = cols.map((n) => (cols.length === 1 && name === "(standard input)" ? String(n) : String(n).padStart(cols.length === 1 ? 1 : 4))).join(" ");
          return name === "(standard input)" ? nums : `${nums} ${name}`;
        };
        return inputs.map((x) => row(x.text, x.name)).join("\n") + "\n";
      }),
      grep: wrap("grep", (args, ctx) => {
        const { flags, rest } = self.splitFlags(args, "invcrlwE");
        if (!rest.length) throw new CmdError("Usage: grep [OPTION]... PATTERN [FILE]...\nTry 'grep -i word file.txt'.", 2);
        const [pattern, ...files] = rest;
        let re: RegExp;
        try {
          const src = flags.has("E") ? pattern : pattern.replace(/[+?{}()|]/g, "\\$&");
          re = new RegExp(flags.has("w") ? `\\b(?:${src})\\b` : src, flags.has("i") ? "i" : "");
        } catch { throw new CmdError(`grep: invalid pattern '${pattern}'`, 2); }
        let inputs: { name: string; text: string }[];
        if (flags.has("r")) {
          inputs = [];
          for (const f of files.length ? files : ["."]) self.walk(self.abs(f), f).forEach(([p, n]) => { if (n.type === "file" && self.fs.can(n, self.user, "r")) inputs.push({ name: p, text: n.content }); });
        } else inputs = self.readInputs("grep", files, ctx);
        const many = inputs.length > 1 || flags.has("r");
        const out: string[] = [];
        let found = false;
        for (const { name, text } of inputs) {
          const lines = text.replace(/\n$/, "").split("\n");
          const hits = lines.map((l, i) => [l, i + 1] as const).filter(([l]) => re.test(l) !== flags.has("v"));
          if (hits.length) found = true;
          if (flags.has("c")) { out.push(many ? `${name}:${hits.length}` : String(hits.length)); continue; }
          if (flags.has("l")) { if (hits.length) out.push(name); continue; }
          for (const [l, n] of hits) out.push(`${many ? name + ":" : ""}${flags.has("n") ? n + ":" : ""}${l}`);
        }
        if (!found && !flags.has("c")) throw new CmdError("", 1);
        return out.join("\n") + "\n";
      }),
      sort: wrap("sort", (args, ctx) => {
        const { flags, rest } = self.splitFlags(args, "rn");
        const lines = self.readInputs("sort", rest, ctx).map((x) => x.text).join("").replace(/\n$/, "").split("\n");
        lines.sort(flags.has("n") ? (a, b) => parseFloat(a) - parseFloat(b) : (a, b) => (a < b ? -1 : a > b ? 1 : 0));
        if (flags.has("r")) lines.reverse();
        return lines.join("\n") + "\n";
      }),
      uniq: wrap("uniq", (args, ctx) => {
        const { flags, rest } = self.splitFlags(args, "c");
        const lines = self.readInputs("uniq", rest, ctx).map((x) => x.text).join("").replace(/\n$/, "").split("\n");
        const out: [string, number][] = [];
        for (const l of lines) { const last = out[out.length - 1]; if (last && last[0] === l) last[1]++; else out.push([l, 1]); }
        return out.map(([l, n]) => (flags.has("c") ? `${String(n).padStart(7)} ${l}` : l)).join("\n") + "\n";
      }),
      mkdir: wrap("mkdir", (args) => {
        const { flags, rest } = self.splitFlags(args, "p");
        if (!rest.length) throw new CmdError("mkdir: missing operand");
        const errs: string[] = [];
        for (const d of rest) {
          try { self.fs.mkdir(self.abs(d), self.user, flags.has("p")); }
          catch (e) { if (e instanceof FsError) errs.push(`mkdir: cannot create directory '${d}': ${e.message}`); else throw e; }
        }
        if (errs.length) throw new CmdError(errs.join("\n"));
        return "";
      }),
      touch: (args) => {
        if (!args.length) throw new CmdError("touch: missing file operand");
        const errs: string[] = [];
        for (const f of args) {
          try { self.fs.touch(self.abs(f), self.user); }
          catch (e) { if (e instanceof FsError) errs.push(`touch: cannot touch '${f}': ${e.message}`); else throw e; }
        }
        if (errs.length) throw new CmdError(errs.join("\n"));
        return "";
      },
      rm: wrap("rm", (args) => {
        const { flags, rest } = self.splitFlags(args, "rfRi");
        if (!rest.length) throw new CmdError("rm: missing operand");
        const errs: string[] = [];
        for (const f of rest) {
          const parts = self.abs(f);
          if (!parts.length || f === "." || f === "..") { errs.push(`rm: refusing to remove '.' or '..' or '/' directory: skipping '${f}'`); continue; }
          const canon = self.fs.canonical(parts);
          if (canon && (self.pwd + "/").startsWith(VirtualFS.toPath(canon) + "/")) { errs.push(`rm: cannot remove '${f}': you are inside it (cd out first)`); continue; }
          try { self.fs.remove(parts, self.user, { recursive: flags.has("r") || flags.has("R") }); }
          catch (e) {
            if (!(e instanceof FsError)) throw e;
            if (e.code === "ENOENT" && flags.has("f")) continue;
            errs.push(e.code === "EISDIR" ? `rm: cannot remove '${f}': Is a directory` : `rm: cannot remove '${f}': ${e.message}`);
          }
        }
        if (errs.length) throw new CmdError(errs.join("\n"));
        return "";
      }),
      rmdir: (args) => {
        if (!args.length) throw new CmdError("rmdir: missing operand");
        for (const d of args) {
          try { self.fs.remove(self.abs(d), self.user, { dirOnly: true }); }
          catch (e) { if (e instanceof FsError) throw new CmdError(`rmdir: failed to remove '${d}': ${e.message}`); throw e; }
        }
        return "";
      },
      cp: wrap("cp", (args) => self.copyMove("cp", args)),
      mv: wrap("mv", (args) => self.copyMove("mv", args)),
      find: (args) => {
        let start = ".", name: string | null = null, type: string | null = null, iname = false;
        const rest = [...args];
        if (rest[0] && !rest[0].startsWith("-")) start = rest.shift()!;
        while (rest.length) {
          const a = rest.shift()!;
          if (a === "-name" || a === "-iname") { name = rest.shift() ?? null; iname = a === "-iname"; if (name === null) throw new CmdError(`find: missing argument to \`${a}'`); }
          else if (a === "-type") { type = rest.shift() ?? null; if (type !== "f" && type !== "d") throw new CmdError("find: Unknown argument to -type: " + type); }
          else throw new CmdError(`find: unknown predicate \`${a}'`);
        }
        const root = self.abs(start);
        if (!self.fs.get(root)) throw new CmdError(`find: '${start}': No such file or directory`);
        const denied: string[] = [];
        const hits = self.walk(root, start.replace(/\/$/, "") || "/", denied).filter(([p, n]) => {
          const base = p.split("/").pop()!;
          if (type && (type === "f") !== (n.type === "file")) return false;
          if (name && !globMatch(name, base, iname)) return false;
          return true;
        }).map(([p]) => p);
        const out = [...hits, ...denied.map((d) => `find: '${d}': Permission denied`)];
        return out.join("\n") + (out.length ? "\n" : "");
      },
      tree: (args) => {
        const start = args[0] ?? ".";
        const n = self.fs.get(self.abs(start));
        if (!n || n.type !== "dir") throw new CmdError(`${start} [error opening dir]`);
        let dirs = 0, files = 0;
        const lines = [start];
        const rec = (d: DirNode, prefix: string) => {
          if (!self.fs.can(d, self.user, "r")) return;
          const names = self.fs.list(d).filter((x) => !x.startsWith("."));
          names.forEach((x, i) => {
            const last = i === names.length - 1;
            const child = d.children[x];
            lines.push(`${prefix}${last ? "└── " : "├── "}${x}`);
            if (child.type === "dir") { dirs++; rec(child, prefix + (last ? "    " : "│   ")); } else files++;
          });
        };
        rec(n, "");
        return `${lines.join("\n")}\n\n${dirs} director${dirs === 1 ? "y" : "ies"}, ${files} file${files === 1 ? "" : "s"}\n`;
      },
      file: (args) => {
        if (!args.length) throw new CmdError("Usage: file FILE...");
        return args.map((f) => {
          const n = self.fs.get(self.abs(f));
          if (!n) return `${f}: cannot open \`${f}' (No such file or directory)`;
          if (n.type === "dir") return `${f}: directory`;
          if (!n.content) return `${f}: empty`;
          if (/^<!DOCTYPE html|<html/i.test(n.content)) return `${f}: HTML document, ASCII text`;
          if (/,/.test(n.content.split("\n")[0]) && f.endsWith(".csv")) return `${f}: CSV text`;
          return `${f}: ASCII text`;
        }).join("\n") + "\n";
      },
      chmod: (args) => {
        if (args.length < 2) throw new CmdError("chmod: missing operand");
        const [mode, ...files] = args;
        if (!/^[0-7]{3}$/.test(mode)) throw new CmdError(`chmod: invalid mode: '${mode}' (this practice shell supports numeric modes like 644 or 600)`);
        for (const f of files) {
          const n = self.fs.get(self.abs(f));
          if (!n) throw new CmdError(`chmod: cannot access '${f}': No such file or directory`);
          if (n.owner !== self.user && self.user !== "root") throw new CmdError(`chmod: changing permissions of '${f}': Operation not permitted`);
          n.mode = parseInt(mode, 8);
        }
        return "";
      },
      sudo: () => { throw new CmdError(`[sudo] password for ${self.user}: \n${self.user} is not in the sudoers file.  This incident will be reported.`); },
      su: () => { throw new CmdError("su: Authentication failure"); },
      ssh: () => { throw new CmdError("ssh: this practice shell runs inside your browser, which cannot open network connections to other machines."); },
      ping: () => { throw new CmdError("ping: not available here. Browsers are not allowed to send raw ICMP packets, so this practice shell cannot ping. (See the Network Fundamentals rooms for how ping works.)"); },
      env: () => Object.entries(self.env).filter(([k]) => k !== "?").map(([k, v]) => `${k}=${v}`).join("\n") + "\n",
      exit: () => "logout (this practice terminal stays open; refresh or use Reset to start over)\n",
    };
    return c;
  }

  private copyMove(cmd: "cp" | "mv", args: string[]): string {
    const { flags, rest } = this.splitFlags(args, cmd === "cp" ? "rR" : "f");
    if (rest.length < 2) throw new CmdError(`${cmd}: missing destination file operand after '${rest[0] ?? ""}'`);
    const dest = rest.pop()!;
    const destParts = this.abs(dest);
    const destNode = this.fs.get(destParts);
    if (rest.length > 1 && (!destNode || destNode.type !== "dir")) throw new CmdError(`${cmd}: target '${dest}' is not a directory`);
    for (const src of rest) {
      const srcParts = this.abs(src);
      const n = this.fs.get(srcParts);
      if (!n) throw new CmdError(`${cmd}: cannot stat '${src}': No such file or directory`);
      if (n.type === "dir" && cmd === "cp" && !flags.has("r") && !flags.has("R")) throw new CmdError(`cp: -r not specified; omitting directory '${src}'`);
      if (!this.fs.can(n, this.user, "r")) throw new CmdError(`${cmd}: cannot open '${src}' for reading: Permission denied`);
      const target = destNode && destNode.type === "dir" ? [...destParts, srcParts[srcParts.length - 1]] : destParts;
      if (n.type === "dir" && VirtualFS.toPath(target).startsWith(VirtualFS.toPath(srcParts) + "/")) throw new CmdError(`${cmd}: cannot ${cmd === "cp" ? "copy" : "move"} a directory, '${src}', into itself, '${dest}'`);
      try {
        const existing = this.fs.get(target);
        if (existing && existing.type === "dir" && n.type === "file") throw new CmdError(`${cmd}: cannot overwrite directory '${dest}' with non-directory`);
        this.fs.put(target, cmd === "cp" ? this.fs.clone(n, this.user) : n, this.user);
        if (cmd === "mv") this.fs.remove(srcParts, this.user, { recursive: true });
      } catch (e) { if (e instanceof FsError) throw new CmdError(`${cmd}: cannot create '${dest}': ${e.message}`); throw e; }
    }
    return "";
  }

  /** Depth-first list of [displayPath, node], skipping unreadable directories (collected into `denied`). */
  walk(parts: string[], display: string, denied: string[] = []): [string, VNode][] {
    const n = this.fs.get(parts);
    if (!n) return [];
    const out: [string, VNode][] = [[display, n]];
    if (n.type === "dir") {
      if (!this.fs.can(n, this.user, "r")) { denied.push(display); return out; }
      for (const k of this.fs.list(n)) out.push(...this.walk([...parts, k], display === "/" ? `/${k}` : `${display}/${k}`, denied));
    }
    return out;
  }

  /** Tab completion: commands for the first word, paths afterwards. Returns the completed line. */
  complete(line: string): { line: string; options: string[] } {
    const m = line.match(/^(.*?)(\S*)$/)!;
    const before = m[1], word = m[2];
    if (!before.trim()) {
      const opts = Object.keys(this.cmds).concat("clear").filter((c) => c.startsWith(word)).sort();
      return opts.length === 1 ? { line: before + opts[0] + " ", options: [] } : { line: before + commonPrefix(opts, word), options: opts };
    }
    const idx = word.lastIndexOf("/");
    const dirPart = idx >= 0 ? word.slice(0, idx + 1) : "";
    const partial = word.slice(idx + 1);
    const dir = this.fs.get(this.abs(dirPart.replace(/^~/, this.env.HOME) || "."));
    if (!dir || dir.type !== "dir") return { line, options: [] };
    const names = this.fs.list(dir).filter((n) => n.startsWith(partial) && (partial.startsWith(".") || !n.startsWith(".")));
    const withSlash = names.map((n) => (dir.children[n].type === "dir" ? n + "/" : n));
    if (withSlash.length === 1) return { line: before + dirPart + withSlash[0] + (withSlash[0].endsWith("/") ? "" : " "), options: [] };
    return { line: before + dirPart + commonPrefix(withSlash, partial), options: withSlash };
  }
}

function keepLines(text: string, pick: (lines: string[]) => string[]) {
  const trailing = text.endsWith("\n");
  const lines = (trailing ? text.slice(0, -1) : text).split("\n");
  const kept = pick(lines);
  return kept.length ? kept.join("\n") + "\n" : "";
}

export function commonPrefix(items: string[], fallback: string) {
  if (!items.length) return fallback;
  let p = items[0];
  for (const s of items) while (!s.startsWith(p)) p = p.slice(0, -1);
  return p.length >= fallback.length ? p : fallback;
}
