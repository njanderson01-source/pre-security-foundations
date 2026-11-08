import { beforeEach, describe, expect, it } from "vitest";
import { LinuxShell } from "../../src/lib/terminal/linux";

let sh: LinuxShell;
beforeEach(() => { sh = new LinuxShell(undefined, () => new Date("2026-01-15T10:00:00Z")); });
const out = (cmd: string) => sh.run(cmd).out;

describe("navigation", () => {
  it("starts in the home directory", () => { expect(out("pwd")).toBe("/home/learner"); expect(sh.prompt()).toBe("learner@presec-lab:~$ "); });
  it("cd into dirs, .., ~, absolute and -", () => {
    sh.run("cd documents"); expect(out("pwd")).toBe("/home/learner/documents"); expect(sh.prompt()).toContain(":~/documents$");
    sh.run("cd .."); expect(out("pwd")).toBe("/home/learner");
    sh.run("cd /var/log"); expect(out("pwd")).toBe("/var/log");
    sh.run("cd ~"); expect(out("pwd")).toBe("/home/learner");
    expect(out("cd -")).toBe("/var/log");
    sh.run("cd"); expect(out("pwd")).toBe("/home/learner");
    sh.run("cd ../../../.."); expect(out("pwd")).toBe("/");
  });
  it("cd errors", () => {
    expect(out("cd nope")).toBe("bash: cd: nope: No such file or directory");
    expect(out("cd welcome.txt")).toBe("bash: cd: welcome.txt: Not a directory");
    expect(out("cd /home/sam")).toBe("bash: cd: /home/sam: Permission denied");
    expect(sh.run("cd nope").code).toBe(1);
  });
});

describe("ls", () => {
  it("hides dotfiles unless -a, marks dirs", () => {
    const plain = out("ls");
    expect(plain).toContain("documents/");
    expect(plain).toContain("welcome.txt");
    expect(plain).not.toContain(".backup");
    const all = out("ls -a");
    expect(all).toContain(".backup/");
    expect(all.split("  ").slice(0, 2)).toEqual([".", ".."]);
  });
  it("long format shows permissions and owner", () => {
    const l = out("ls -l /etc");
    expect(l).toMatch(/^total \d+/);
    expect(l).toMatch(/-rw-r----- 1 root\s+root\s+\d+ Jan 15 09:30 shadow/);
    expect(out("ls -la")).toContain(".backup/");
  });
  it("errors for missing paths and unreadable dirs", () => {
    expect(out("ls nothing")).toBe("ls: cannot access 'nothing': No such file or directory");
    expect(sh.run("ls nothing").code).toBe(2);
    expect(out("ls /home/sam")).toBe("ls: cannot open directory '/home/sam': Permission denied");
    expect(out("ls -z")).toContain("invalid option -- 'z'");
  });
});

describe("files", () => {
  it("cat reads, reports errors and permission denied", () => {
    expect(out("cat documents/todo.txt")).toContain("Find Sam's migration notes");
    expect(out("cat missing.txt")).toBe("cat: missing.txt: No such file or directory");
    expect(out("cat documents")).toBe("cat: documents: Is a directory");
    expect(out("cat /etc/shadow")).toBe("cat: /etc/shadow: Permission denied");
  });
  it("mkdir, touch, echo > and >>, rm", () => {
    expect(out("mkdir lab")).toBe("");
    expect(out("mkdir lab")).toBe("mkdir: cannot create directory 'lab': File exists");
    expect(out("mkdir a/b/c")).toBe("mkdir: cannot create directory 'a/b/c': No such file or directory");
    sh.run("mkdir -p a/b/c"); expect(out("ls a/b")).toBe("c/");
    sh.run("touch lab/empty.txt"); expect(out("cat lab/empty.txt")).toBe("");
    sh.run("echo hello world > lab/hi.txt"); sh.run("echo again >> lab/hi.txt");
    expect(out("cat lab/hi.txt")).toBe("hello world\nagain");
    expect(out("rm lab")).toBe("rm: cannot remove 'lab': Is a directory");
    sh.run("rm lab/hi.txt"); expect(out("ls lab")).toBe("empty.txt");
    sh.run("rm -r lab"); expect(out("ls lab")).toContain("No such file");
    expect(out("rm -f ghost")).toBe("");
    expect(out("rm ghost")).toBe("rm: cannot remove 'ghost': No such file or directory");
  });
  it("respects permissions for writes", () => {
    expect(out("touch /etc/evil")).toBe("touch: cannot touch '/etc/evil': Permission denied");
    expect(out("echo x > /etc/passwd")).toBe("bash: /etc/passwd: Permission denied");
    expect(out("touch /tmp/ok")).toBe("");
    expect(out("rm /etc/hostname")).toBe("rm: cannot remove '/etc/hostname': Permission denied");
  });
  it("rmdir only removes empty dirs", () => {
    sh.run("mkdir -p x/y");
    expect(out("rmdir x")).toBe("rmdir: failed to remove 'x': Directory not empty");
    sh.run("rmdir x/y"); sh.run("rmdir x"); expect(out("ls x")).toContain("No such file");
  });
  it("cp and mv", () => {
    sh.run("cp welcome.txt copy.txt"); expect(out("cat copy.txt")).toContain("Welcome");
    sh.run("mv copy.txt downloads"); expect(out("ls downloads")).toBe("copy.txt");
    sh.run("mv downloads/copy.txt downloads/renamed.txt"); expect(out("ls downloads")).toBe("renamed.txt");
    expect(out("cp documents docs2")).toBe("cp: -r not specified; omitting directory 'documents'");
    sh.run("cp -r documents docs2"); expect(out("ls docs2")).toContain("todo.txt");
    expect(out("mv documents documents/inner")).toContain("into itself");
  });
  it("refuses to remove the directory you're in", () => {
    sh.run("cd documents"); expect(out("rm -r /home/learner/documents")).toContain("you are inside it");
  });
});

describe("text tools and pipes", () => {
  it("grep with flags", () => {
    expect(out("grep Failed /var/log/auth.log").split("\n")).toHaveLength(5);
    expect(out("grep -c Failed /var/log/auth.log")).toBe("5");
    expect(out("grep -i failed /var/log/auth.log").split("\n")).toHaveLength(5);
    expect(out("grep -n Accepted /var/log/auth.log")).toMatch(/^1:Jan 15/);
    expect(out("grep -v Failed /var/log/auth.log").split("\n")).toHaveLength(3);
    expect(sh.run("grep zzz /var/log/auth.log").code).toBe(1);
    expect(out("grep -r LANTERN .")).toBe("./.backup/migration-notes.txt:- Code word for the team chat: LANTERN");
  });
  it("pipes chain commands", () => {
    expect(out("grep Failed /var/log/auth.log | wc -l")).toBe("5");
    expect(out("cat /var/log/auth.log | grep Failed | grep -c root")).toBe("2");
    expect(out("grep -o x nothing 2>/dev/null")).toBeDefined();
    expect(out("cat documents/phonebook.csv | head -n 2")).toBe("name,team,extension\nAlex,IT,201");
    expect(out("tail -n 1 documents/phonebook.csv")).toBe("Jordan,Finance,410");
    expect(out("printf x")).toContain("command not found");
  });
  it("sort, uniq, wc", () => {
    sh.run("echo b > s.txt"); sh.run("echo a >> s.txt"); sh.run("echo b >> s.txt");
    expect(out("sort s.txt")).toBe("a\nb\nb");
    expect(out("sort s.txt | uniq")).toBe("a\nb");
    expect(out("sort s.txt | uniq -c")).toBe("      1 a\n      2 b");
    expect(out("wc -l s.txt")).toBe("3 s.txt");
  });
  it("find by name and type", () => {
    expect(out('find . -name "*.txt"')).toContain("./.backup/migration-notes.txt");
    expect(out("find /home -type d")).toContain("find: '/home/sam': Permission denied");
    expect(out("find . -type f -name .env")).toBe("./projects/website/.env");
  });
  it("wildcards expand", () => {
    expect(out("ls documents/*.txt")).toBe("documents/meeting-notes.txt  documents/todo.txt".replace("  ", "\n"));
    expect(out("cat documents/*.csv")).toContain("Priya");
  });
  it("quotes, variables and && / ;", () => {
    expect(out('echo "Hello $USER"')).toBe("Hello learner");
    expect(out("echo 'Hello $USER'")).toBe("Hello $USER");
    expect(out("echo $HOME")).toBe("/home/learner");
    expect(out("cd nope && echo yes")).toBe("bash: cd: nope: No such file or directory");
    expect(out("cd nope ; echo yes")).toBe("bash: cd: nope: No such file or directory\nyes");
    expect(out('echo "unclosed')).toContain("missing closing");
    expect(out("echo hi |")).toContain("syntax error");
  });
});

describe("identity and misc", () => {
  it("whoami/id/hostname/uname", () => {
    expect(out("whoami")).toBe("learner");
    expect(out("id")).toContain("uid=1000(learner)");
    expect(out("hostname")).toBe("presec-lab");
    expect(out("uname -a")).toContain("Linux presec-lab");
  });
  it("sudo is refused, unknown commands get a helpful message", () => {
    expect(out("sudo cat /etc/shadow")).toContain("is not in the sudoers file");
    expect(out("dir")).toBe("dir: command not found (on Linux, try: ls)");
    expect(sh.run("nope").code).toBe(127);
  });
  it("history, clear, chmod", () => {
    sh.run("pwd"); expect(out("history")).toContain("pwd");
    expect(sh.run("clear").clear).toBe(true);
    sh.run("touch secret.txt"); sh.run("chmod 600 secret.txt");
    expect(out("ls -l secret.txt")).toMatch(/^-rw------- 1 learner/);
    expect(out("chmod 600 /etc/hostname")).toContain("Operation not permitted");
  });
  it("tab completion", () => {
    expect(sh.complete("who").line).toBe("whoami ");
    expect(sh.complete("cd doc").line).toBe("cd documents/");
    expect(sh.complete("cat documents/t").line).toBe("cat documents/todo.txt ");
    expect(sh.complete("ls .ba").options).toEqual([".backup/", ".bash_history"]);
    expect(sh.complete("ls .bac").line).toBe("ls .backup/");
  });
});
