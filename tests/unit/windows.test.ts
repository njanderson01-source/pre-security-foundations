import { beforeEach, describe, expect, it } from "vitest";
import { WindowsShell } from "../../src/lib/terminal/windows";

let sh: WindowsShell;
beforeEach(() => { sh = new WindowsShell(); });
const out = (c: string) => sh.run(c).out;

describe("windows cmd simulation", () => {
  it("prompt and cd", () => {
    expect(sh.prompt()).toBe("C:\\Users\\learner>");
    expect(out("cd")).toBe("C:\\Users\\learner");
    sh.run("cd documents"); expect(sh.prompt()).toBe("C:\\Users\\learner\\Documents>");
    sh.run("cd.."); expect(out("cd")).toBe("C:\\Users\\learner");
    sh.run("cd \\"); expect(out("cd")).toBe("C:\\");
    sh.run('cd "Program Files"'); expect(out("cd")).toBe("C:\\Program Files");
    expect(out("cd nowhere")).toBe("The system cannot find the path specified.");
    expect(out("cd D:\\")).toBe("The system cannot find the drive specified.");
  });
  it("dir lists with summary; /b and /s", () => {
    const d = out("dir");
    expect(d).toContain(" Directory of C:\\Users\\learner");
    expect(d).toMatch(/<DIR>\s+Documents/);
    expect(d).toMatch(/File\(s\)/);
    expect(out("dir /b Documents")).toBe("budget.csv\nOnboarding\nreport.txt");
    expect(out("dir /s /b first-file.txt")).toBe("C:\\Users\\learner\\Documents\\Onboarding\\Week1\\first-file.txt");
    expect(out("dir *.zip")).toBe("File Not Found");
  });
  it("type, echo, redirect, del, mkdir, ren, copy, move", () => {
    expect(out("type Documents\\Onboarding\\Week1\\first-file.txt")).toContain("Code: SUNRISE");
    expect(out("type nope.txt")).toBe("The system cannot find the file specified.");
    sh.run("echo hello > note.txt"); sh.run("echo more >> note.txt");
    expect(out("type note.txt")).toBe("hello\nmore");
    sh.run("mkdir Lab\\Sub"); expect(out("dir /b Lab")).toBe("Sub");
    expect(out("mkdir Lab")).toBe("A subdirectory or file Lab already exists.");
    expect(out("rmdir Lab")).toBe("The directory is not empty.");
    sh.run("rmdir /s /q Lab"); expect(out("dir /b Lab")).toBe("File Not Found");
    expect(out("copy note.txt Downloads")).toContain("1 file(s) copied.");
    sh.run("ren note.txt renamed.txt"); expect(out("type renamed.txt")).toContain("hello");
    sh.run("move renamed.txt Documents"); expect(out("dir /b Documents")).toContain("renamed.txt");
    sh.run("del Documents\\renamed.txt"); expect(out("dir /b Documents")).not.toContain("renamed.txt");
    expect(out("del ghost.txt")).toBe("Could Not Find C:\\Users\\learner\\ghost.txt");
    sh.run("type nul > empty.txt"); expect(out("type empty.txt")).toBe("");
  });
  it("case-insensitive paths and access denied in system folders", () => {
    expect(out("type DOCUMENTS\\REPORT.TXT")).toContain("Quarterly");
    expect(out("mkdir C:\\Windows\\Hack")).toBe("Access is denied.");
    expect(out("echo x > C:\\Windows\\win.ini")).toBe("Access is denied.");
  });
  it("findstr and pipes, identity, sample data is labelled", () => {
    expect(out('findstr /i "code" Documents\\Onboarding\\Week1\\first-file.txt')).toBe("Code: SUNRISE");
    expect(out("tasklist | findstr chrome")).toContain("chrome.exe");
    expect(out("whoami")).toBe("presec-win\\learner");
    expect(out("hostname")).toBe("PRESEC-WIN");
    expect(out("systeminfo")).toContain("sample data");
    expect(out("ipconfig")).toContain("192.168.1.50");
    expect(out("echo %USERNAME%")).toBe("learner");
  });
  it("unknown and Linux commands", () => {
    expect(out("ls")).toContain("is not recognized as an internal or external command");
    expect(out("ls")).toContain("dir");
    expect(out("foo")).toBe("'foo' is not recognized as an internal or external command,\noperable program or batch file.");
    expect(sh.run("cls").clear).toBe(true);
  });
});
