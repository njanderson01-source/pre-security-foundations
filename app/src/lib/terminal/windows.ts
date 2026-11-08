import { FsError, VirtualFS, globMatch, type DirNode, type Seed, type VNode } from "./vfs";
import { parse, ParseError } from "./parse";
import type { RunResult } from "./linux";

/**
 * A teaching SIMULATION of the Windows Command Prompt (cmd.exe). Commands, switches, paths and messages follow
 * real cmd.exe behaviour for the subset below, but it runs on a practice filesystem in the browser.
 * systeminfo / ipconfig / tasklist print fixed SAMPLE data (labelled as such), because a web page cannot read
 * your real computer's details.
 */
export const WIN_HOST = "PRESEC-WIN";
export const WIN_USER = "learner";

export function windowsSeed(): Seed {
  return {
    Users: {
      learner: {
        $dir: {
          Desktop: { "shopping-list.txt": "milk\neggs\nbread\n", "Northwind Onboarding": { "readme.txt": "Welcome to Northwind Bakery IT!\nYour first task: find the file called first-file.txt somewhere in Documents.\n" } },
          Documents: {
            "report.txt": "Quarterly report draft\nSales are up 4 percent.\n",
            "budget.csv": "item,cost\nlaptop,900\nmonitor,180\n",
            Onboarding: { Week1: { "first-file.txt": "Well done! You found your first file with the command line.\nCode: SUNRISE\n" } },
          },
          Downloads: { "setup-notes.txt": "Only install software from trusted sources.\n" },
          Pictures: {},
        },
        owner: "learner",
      },
      Public: { "shared.txt": "Files here are visible to every user on this PC.\n" },
    },
    Windows: { $dir: { System32: { $dir: { "drivers": { etc: { hosts: "# Sample hosts file\n127.0.0.1       localhost\n" } }, "notepad.exe": "(program file)", "cmd.exe": "(program file)" }, owner: "SYSTEM" }, "win.ini": "; for 16-bit app support\n" }, owner: "SYSTEM" },
    "Program Files": { $dir: { "Northwind App": { "app.exe": "(program file)", "config.ini": "[settings]\nupdate_check=true\n" } }, owner: "SYSTEM" },
  };
}

const SAMPLE_SYSTEMINFO = `
Host Name:                 ${WIN_HOST}
OS Name:                   Microsoft Windows 11 Pro   (sample data)
OS Version:                10.0.26100 N/A Build 26100
OS Manufacturer:           Microsoft Corporation
Registered Owner:          learner
System Manufacturer:       Practice Hardware Co.
System Type:               x64-based PC
Processor(s):              1 Processor(s) Installed.
                           [01]: Intel64 Family 6 (sample)
Total Physical Memory:     16,384 MB
Time Zone:                 (UTC-06:00) Central Time (US & Canada)
Hotfix(s):                 3 Hotfix(s) Installed.
Network Card(s):           1 NIC(s) Installed.
                           [01]: Wi-Fi  IP address(es): 192.168.1.50

(Simulated: these are fixed practice values, not your computer's real details.)
`;
const SAMPLE_IPCONFIG = `
Windows IP Configuration   (sample data)

Wireless LAN adapter Wi-Fi:

   Connection-specific DNS Suffix  . : home
   IPv4 Address. . . . . . . . . . . : 192.168.1.50
   Subnet Mask . . . . . . . . . . . : 255.255.255.0
   Default Gateway . . . . . . . . . : 192.168.1.1

(Simulated: a web page cannot read your real network settings. On your own Windows PC, run ipconfig in cmd.)
`;
const SAMPLE_TASKLIST = `
Image Name                     PID Session Name        Session#    Mem Usage
========================= ======== ================ =========== ============
System                           4 Services                   0        144 K
svchost.exe                    912 Services                   0     24,380 K
explorer.exe                  4120 Console                    1     98,212 K
MsMpEng.exe                   3000 Services                   0    180,044 K
chrome.exe                    6612 Console                    1    210,508 K
cmd.exe                       7004 Console                    1      4,120 K

(Simulated sample process list.)
`;

class WinError extends Error {}

export class WindowsShell {
  fs: VirtualFS;
  cwd: string[] = ["Users", WIN_USER];
  user = WIN_USER;
  history: string[] = [];
  env: Record<string, string> = { USERNAME: WIN_USER, COMPUTERNAME: WIN_HOST, USERPROFILE: "C:\\Users\\learner", OS: "Windows_NT", SYSTEMROOT: "C:\\Windows", HOMEDRIVE: "C:" };

  constructor(fs?: VirtualFS) { this.fs = fs ?? new VirtualFS(windowsSeed(), { caseInsensitive: true }); }

  get pwd() { return "C:\\" + this.cwd.join("\\"); }
  prompt() { return this.pwd + ">"; }

  toParts(p: string): string[] {
    let s = p.replace(/\//g, "\\");
    if (/^[a-z]:/i.test(s)) {
      if (!/^c:/i.test(s)) throw new WinError("The system cannot find the drive specified.");
      s = s.slice(2);
      if (!s.startsWith("\\")) s = "\\" + s; // "C:foo" treated as absolute for simplicity
    }
    return this.fs.resolve(s.replace(/\\/g, "/"), this.cwd);
  }
  private disp(parts: string[]) { return "C:\\" + (this.fs.canonical(parts) ?? parts).join("\\"); }

  run(line: string): RunResult {
    const trimmed = line.trim();
    if (!trimmed) return { out: "", code: 0 };
    this.history.push(trimmed);
    // %VAR% expansion (case-insensitive), then cmd's "cd.." / "cd\" shorthands.
    let expanded = trimmed.replace(/%([A-Za-z_]+)%/g, (m, n: string) => { const k = Object.keys(this.env).find((e) => e.toLowerCase() === n.toLowerCase()); return k ? this.env[k] : m; });
    expanded = expanded.replace(/^(cd|chdir)(\.\.|\\)/i, "$1 $2");
    let pipelines;
    try { pipelines = parse(expanded, this.env, { windows: true }); } catch (e) { return { out: (e as ParseError).message.includes("|") ? "The syntax of the command is incorrect." : "The syntax of the command is incorrect.", code: 1 }; }
    const outputs: string[] = [];
    let clear = false, code = 0;
    for (let p = 0; p < pipelines.length; p++) {
      if (pipelines[p - 1]?.joiner === "&&" && code !== 0) break;
      let stdin: string | null = null, out = "";
      for (const sc of pipelines[p].commands) {
        const [rawName, ...args] = sc.argv.map((w) => w.text);
        const name = rawName.toLowerCase().replace(/\.exe$/, "");
        try {
          if (name === "cls") { clear = true; out = ""; continue; }
          out = this.exec(name, args, stdin, rawName);
          code = 0;
          if (sc.redirect) {
            try { this.fs.writeFile(this.toParts(sc.redirect.target.text), out.replace(/\n/g, "\r\n").replace(/\r\r/g, "\r"), this.user, sc.redirect.append); }
            catch (e) { if (e instanceof FsError) throw new WinError(e.code === "EACCES" ? "Access is denied." : "The system cannot find the path specified."); throw e; }
            out = "";
          }
        } catch (e) {
          if (e instanceof WinError) { outputs.push(e.message); out = ""; code = 1; }
          else if (e instanceof FsError) { outputs.push(winMsg(e)); out = ""; code = 1; }
          else throw e;
        }
        stdin = out;
      }
      if (out) outputs.push(out.replace(/\r\n/g, "\n").replace(/\n$/, ""));
    }
    return { out: outputs.join("\n"), clear, code };
  }

  private readText(parts: string[]) { return this.fs.readFile(parts, this.user).replace(/\r\n/g, "\n"); }

  private switches(args: string[]) {
    const sw = new Set<string>(); const rest: string[] = [];
    for (const a of args) { if (/^\/[a-z?]/i.test(a)) sw.add(a.slice(1).toLowerCase()); else rest.push(a); }
    return { sw, rest };
  }

  private exec(name: string, args: string[], stdin: string | null, raw: string): string {
    const { sw, rest } = this.switches(args);
    if (sw.has("?")) return `${name.toUpperCase()}: see "help" for what this practice Command Prompt supports.\n`;
    switch (name) {
      case "help": return [
        "Commands in this practice Command Prompt (a simulation of cmd.exe):",
        "CD / CHDIR   Show or change the current directory (cd .., cd \\, cd Documents)",
        "DIR          List files (dir /b bare names, dir /s search subfolders, dir *.txt)",
        "TYPE         Show a text file's contents",
        "MKDIR / MD   Create a directory      RMDIR / RD   Remove a directory (/s for contents)",
        "DEL / ERASE  Delete files            COPY  MOVE  REN   Copy, move, rename",
        "ECHO         Print text (echo hi > file.txt, >> appends)",
        "FINDSTR      Search text in files (/i ignore case, /n line numbers)",
        "TREE         Show the folder structure       CLS   Clear the screen",
        "WHOAMI  HOSTNAME  VER  SET                   Who/what/which version, environment variables",
        "SYSTEMINFO  IPCONFIG  TASKLIST               Print SAMPLE data (a web page can't read your real PC)",
      ].join("\n") + "\n";
      case "cd": case "chdir": {
        if (!rest.length) return this.pwd + "\n";
        const target = rest.join(" ");
        const parts = this.toParts(target);
        const n = this.fs.get(parts);
        if (!n || n.type !== "dir") throw new WinError(n ? "The directory name is invalid." : "The system cannot find the path specified.");
        this.cwd = this.fs.canonical(parts)!;
        return "";
      }
      case "dir": return this.dir(rest, sw);
      case "type": {
        if (!rest.length) throw new WinError("The syntax of the command is incorrect.");
        return rest.map((f) => {
          if (f.toLowerCase() === "nul") return "";
          const parts = this.toParts(f);
          const n = this.fs.get(parts);
          if (!n) throw new WinError("The system cannot find the file specified.");
          if (n.type === "dir") throw new WinError("Access is denied.");
          return this.readText(parts);
        }).join("");
      }
      case "mkdir": case "md": {
        if (!rest.length) throw new WinError("The syntax of the command is incorrect.");
        for (const d of rest) {
          const parts = this.toParts(d);
          if (this.fs.get(parts)) throw new WinError(`A subdirectory or file ${d} already exists.`);
          this.fs.mkdir(parts, this.user, true); // cmd creates intermediate folders automatically
        }
        return "";
      }
      case "rmdir": case "rd": {
        if (!rest.length) throw new WinError("The syntax of the command is incorrect.");
        const parts = this.toParts(rest[0]);
        const n = this.fs.get(parts);
        if (!n) throw new WinError("The system cannot find the file specified.");
        if (n.type !== "dir") throw new WinError("The directory name is invalid.");
        if (("C:\\" + this.cwd.join("\\") + "\\").toLowerCase().startsWith(this.disp(parts).toLowerCase() + "\\")) throw new WinError("The process cannot access the file because it is being used by another process.");
        if (Object.keys(n.children).length && !sw.has("s")) throw new WinError("The directory is not empty.");
        this.fs.remove(parts, this.user, { recursive: true });
        return "";
      }
      case "del": case "erase": {
        if (!rest.length) throw new WinError("The syntax of the command is incorrect.");
        for (const f of rest) {
          const matches = this.matchFiles(f);
          if (!matches.length) throw new WinError(`Could Not Find ${this.disp(this.toParts(f))}`);
          for (const m of matches) this.fs.remove(m, this.user);
        }
        return "";
      }
      case "copy": case "move": {
        if (rest.length !== 2) throw new WinError("The syntax of the command is incorrect.");
        const src = this.toParts(rest[0]);
        const n = this.fs.get(src);
        if (!n) throw new WinError("The system cannot find the file specified.");
        if (n.type === "dir" && name === "copy") throw new WinError("The system cannot find the file specified. (Use xcopy or robocopy for folders; not available here.)");
        const d = this.toParts(rest[1]);
        const dn = this.fs.get(d);
        const target = dn && dn.type === "dir" ? [...d, this.fs.canonical(src)!.slice(-1)[0]] : d;
        this.fs.put(target, name === "copy" ? this.fs.clone(n, this.user) : n, this.user);
        if (name === "move") this.fs.remove(src, this.user, { recursive: true });
        return name === "copy" ? "        1 file(s) copied.\n" : `        1 ${n.type === "dir" ? "dir(s)" : "file(s)"} moved.\n`;
      }
      case "ren": case "rename": {
        if (rest.length !== 2 || /[\\/]/.test(rest[1])) throw new WinError("The syntax of the command is incorrect.");
        const src = this.toParts(rest[0]);
        const n = this.fs.get(src);
        if (!n) throw new WinError("The system cannot find the file specified.");
        const target = [...src.slice(0, -1), rest[1]];
        if (this.fs.get(target)) throw new WinError("A duplicate file name exists, or the file cannot be found.");
        this.fs.put(target, n, this.user);
        this.fs.remove(src, this.user, { recursive: true });
        return "";
      }
      case "echo": {
        if (raw.toLowerCase() === "echo." ) return "\n";
        if (!args.length) return "ECHO is on.\n";
        return args.join(" ") + "\n";
      }
      case "echo.": return "\n";
      case "whoami": return `${WIN_HOST.toLowerCase()}\\${this.user}\n`;
      case "hostname": return WIN_HOST + "\n";
      case "ver": return "\nMicrosoft Windows [Version 10.0.26100]  (simulated)\n";
      case "set": {
        const pre = rest[0]?.toLowerCase();
        const lines = Object.entries(this.env).filter(([k]) => !pre || k.toLowerCase().startsWith(pre)).map(([k, v]) => `${k}=${v}`);
        if (!lines.length) throw new WinError(`Environment variable ${rest[0]} not defined`);
        return lines.join("\n") + "\n";
      }
      case "systeminfo": return SAMPLE_SYSTEMINFO;
      case "ipconfig": return SAMPLE_IPCONFIG;
      case "tasklist": return SAMPLE_TASKLIST;
      case "findstr": case "find": {
        if (!rest.length) throw new WinError(name === "find" ? "FIND: Parameter format not correct" : "FINDSTR: Bad command line");
        const [pattern, ...files] = rest;
        const ci = sw.has("i"), num = sw.has("n"), inv = sw.has("v");
        const inputs = files.length ? files.flatMap((f) => { const m = this.matchFiles(f); if (!m.length) throw new WinError(`${name.toUpperCase()}: Cannot open ${f}`); return m.map((p) => ({ name: this.disp(p), text: this.readText(p) })); }) : [{ name: "", text: stdin ?? "" }];
        const words = name === "findstr" ? pattern.split(" ").filter(Boolean) : [pattern];
        const out: string[] = [];
        for (const inp of inputs) {
          const lines = inp.text.replace(/\n$/, "").split("\n");
          const hits = lines.map((l, i) => [l, i + 1] as const).filter(([l]) => words.some((w) => (ci ? l.toLowerCase().includes(w.toLowerCase()) : l.includes(w))) !== inv);
          if (name === "find" && files.length) out.push(`\n---------- ${inp.name.toUpperCase()}`);
          for (const [l, n] of hits) out.push(`${name === "findstr" && inputs.length > 1 ? inp.name + ":" : ""}${num ? n + ":" : ""}${l}`);
        }
        return out.join("\n") + "\n";
      }
      case "more": return stdin ?? (rest[0] ? this.readText(this.toParts(rest[0])) : "");
      case "tree": {
        const start = rest[0] ? this.toParts(rest[0]) : this.cwd;
        const n = this.fs.get(start);
        if (!n || n.type !== "dir") throw new WinError("Invalid path - " + (rest[0] ?? ""));
        const lines = ["Folder PATH listing", this.disp(start)];
        const rec = (d: DirNode, prefix: string) => {
          const dirs = this.fs.list(d).filter((k) => d.children[k].type === "dir");
          dirs.forEach((k, i) => { const last = i === dirs.length - 1; lines.push(prefix + (last ? "└───" : "├───") + k); rec(d.children[k] as DirNode, prefix + (last ? "    " : "│   ")); });
        };
        rec(n, "");
        return lines.join("\n") + "\n";
      }
      case "exit": return "(This practice Command Prompt stays open. Use Reset to start over.)\n";
      case "ls": case "pwd": case "cat": case "clear": case "rm": case "cp": case "mv": case "grep": case "touch":
        throw new WinError(`'${raw}' is not recognized as an internal or external command,\noperable program or batch file.\n(Tip: that's a Linux command. The cmd equivalent is ${({ ls: "dir", pwd: "cd", cat: "type", clear: "cls", rm: "del", cp: "copy", mv: "move", grep: "findstr", touch: "type nul > file.txt" } as Record<string, string>)[name]}.)`);
      default:
        throw new WinError(`'${raw}' is not recognized as an internal or external command,\noperable program or batch file.`);
    }
  }

  private matchFiles(spec: string): string[][] {
    const parts = this.toParts(spec);
    const last = parts[parts.length - 1] ?? "";
    if (/[*?]/.test(last)) {
      const dir = this.fs.get(parts.slice(0, -1));
      if (!dir || dir.type !== "dir") return [];
      return this.fs.list(dir).filter((k) => dir.children[k].type === "file" && globMatch(last, k, true)).map((k) => [...parts.slice(0, -1), k]);
    }
    const n = this.fs.get(parts);
    return n && n.type === "file" ? [parts] : [];
  }

  private dirLine(n: VNode, name: string) {
    const d = new Date(n.mtime);
    const date = `${String(d.getUTCMonth() + 1).padStart(2, "0")}/${String(d.getUTCDate()).padStart(2, "0")}/${d.getUTCFullYear()}`;
    const h = d.getUTCHours(), ampm = h >= 12 ? "PM" : "AM";
    const time = `${String(((h + 11) % 12) + 1).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")} ${ampm}`;
    const size = n.type === "file" ? new TextEncoder().encode(n.content).length : 0;
    return `${date}  ${time}    ${n.type === "dir" ? "<DIR>         " : String(size.toLocaleString("en-US")).padStart(14)} ${name}`;
  }

  private dir(rest: string[], sw: Set<string>): string {
    const spec = rest[0] ?? ".";
    let parts = this.toParts(spec);
    let pattern = "*";
    let node = this.fs.get(parts);
    if (!node || node.type === "file" || /[*?]/.test(parts[parts.length - 1] ?? "")) {
      pattern = parts[parts.length - 1] ?? "*";
      parts = parts.slice(0, -1);
      node = this.fs.get(parts);
      if (!node || node.type !== "dir") throw new WinError("The system cannot find the path specified.");
    }
    const bare = sw.has("b");
    if (sw.has("s")) {
      const hits: string[] = [];
      const rec = (d: DirNode, p: string[]) => {
        for (const k of this.fs.list(d)) {
          const child = d.children[k];
          if (globMatch(pattern, k, true)) hits.push(this.disp([...p, k]));
          if (child.type === "dir") rec(child, [...p, k]);
        }
      };
      rec(node as DirNode, parts);
      if (!hits.length) throw new WinError("File Not Found");
      return hits.join("\n") + "\n";
    }
    const d = node as DirNode;
    const names = this.fs.list(d).filter((k) => globMatch(pattern, k, true));
    if (!names.length) throw new WinError("File Not Found");
    if (bare) return names.join("\n") + "\n";
    const files = names.filter((k) => d.children[k].type === "file");
    const bytes = files.reduce((a, k) => a + new TextEncoder().encode((d.children[k] as { content: string }).content).length, 0);
    const dirs = names.length - files.length + (pattern === "*" ? 2 : 0);
    const lines = [" Volume in drive C is PRACTICE", " Volume Serial Number is 1A2B-3C4D", "", ` Directory of ${this.disp(parts)}`, ""];
    if (pattern === "*") { lines.push(this.dirLine(d, "."), this.dirLine(d, "..")); }
    for (const k of names) lines.push(this.dirLine(d.children[k], k));
    lines.push(`${String(files.length).padStart(16)} File(s) ${bytes.toLocaleString("en-US").padStart(14)} bytes`, `${String(dirs).padStart(16)} Dir(s)   (practice drive)`);
    return lines.join("\n") + "\n";
  }
}

function winMsg(e: FsError) {
  switch (e.code) {
    case "EACCES": return "Access is denied.";
    case "ENOENT": return "The system cannot find the path specified.";
    case "EEXIST": return "A subdirectory or file already exists.";
    default: return "The system cannot find the file specified.";
  }
}
