import type { Module } from "./types";
import { choice, done, text } from "./q";

export const m3: Module = {
  id: "os",
  title: "Operating Systems Basics",
  summary: "What an operating system does, how to find your way around Windows and Linux (graphically and on the command line), and the basics of keeping an OS secure.",
  rooms: [
    {
      id: "operating-systems-introduction", thmCode: "operatingsystemsintroduction", title: "Operating Systems: Introduction", minutes: 45,
      summary: "How the operating system sits between you, your apps, and the hardware.",
      objectives: ["List the main jobs of an operating system", "Explain kernel space vs user space", "Compare GUI and CLI, and name the major OS families"],
      tasks: [
        {
          id: "intro", title: "Introduction",
          body: `<p>You tap an app and it opens; you save a file and it's there tomorrow; music plays while you browse. Something is coordinating all of that: the <strong>operating system (OS)</strong>. In the last module you met the hardware. Now you'll meet the software that runs it.</p>
<p>This room covers the jobs an OS does, why the kernel has more power than ordinary apps, and the two main ways people control a computer: windows and typed commands.</p>`,
          questions: [done("I've read the goals for this operating systems room.")],
        },
        {
          id: "manager", title: "The Invisible Manager",
          body: `<p>An operating system is the core software that manages the hardware and provides services to every app. Picture a <strong>hotel manager</strong>: guests (apps) don't rewire rooms or run the laundry themselves. They ask the front desk, and the manager allocates rooms, keeps guests out of each other's rooms and makes sure the lights stay on.</p>
<h3>Main responsibilities</h3>
<ul>
<li><strong>Process management</strong>: a <em>process</em> is a running program. The OS schedules which process gets the CPU, switching between them thousands of times a second so they all appear to run at once.</li>
<li><strong>Memory management</strong>: gives each process its own section of RAM and stops processes reading each other's memory.</li>
<li><strong>File system management</strong>: organises storage into files and folders, and tracks names, sizes, dates and permissions.</li>
<li><strong>Device management</strong>: talks to hardware (keyboard, disk, Wi-Fi, printer) through small programs called <strong>drivers</strong>.</li>
<li><strong>User management and security</strong>: user accounts, authentication (logging in) and permissions (who can do what).</li>
</ul>
<h3>Kernel space and user space</h3>
<p>The heart of the OS is the <strong>kernel</strong>. It runs in <strong>kernel space</strong> (also called kernel mode) with unrestricted access to the hardware and all memory. Normal apps run in <strong>user space</strong> with limited rights. When an app needs something privileged, like reading a file or sending network data, it asks the kernel through a <em>system call</em>. This separation is a key security boundary: a crashing or malicious app shouldn't be able to take over the whole machine. That's why attackers prize bugs that let them run code in the kernel.</p>`,
          questions: [
            text("q1", "Which OS space has unrestricted access to the computer's hardware?", ["kernel space", "kernel mode", "kernel", "the kernel"], "Apps run in user space; the core runs in…", "Kernel space (kernel mode) has full hardware access; user space is restricted."),
            choice("q2", "Which OS responsibility covers user accounts, authentication and permissions?", ["Process management", "Memory management", "User management and security", "Device management"], 2, "Who can log in and do what.", "User management and security handles accounts, logins and permissions."),
            text("q3", "What do we call the small programs the OS uses to talk to a specific piece of hardware?", ["drivers", "driver", "device drivers", "device driver"], "Your printer needs one installed.", "Drivers translate between the OS and specific hardware."),
            text("q4", "What is a running program called?", ["process", "a process"], "You can see them in Task Manager.", "A running instance of a program is a process."),
          ],
        },
        {
          id: "landscape", title: "OS Interaction and Landscape",
          lab: "terminal-linux",
          body: `<h3>Two ways to interact</h3>
<ul><li><strong>GUI (Graphical User Interface)</strong>: windows, icons, menus and a pointer or touch. Easy to learn and discover.</li><li><strong>CLI (Command-Line Interface)</strong>: you type text commands into a <em>shell</em> (Bash on Linux, Command Prompt or PowerShell on Windows). Faster for repetitive work, easy to automate with scripts, and works over remote connections. Many servers have no GUI at all.</li></ul>
<p>Security professionals use both, but the CLI is essential: most servers, tools and logs are text-based.</p>
<h3>The OS landscape</h3>
<ul><li><strong>Windows</strong> (Microsoft): most common on business and home desktops and laptops; Windows Server runs many corporate networks.</li><li><strong>macOS</strong> (Apple): Macs; built on a Unix foundation.</li><li><strong>Linux</strong>: free and open source; runs most web servers, cloud instances, supercomputers and many embedded/IoT devices. Distributions ("distros") include Ubuntu, Debian, Fedora and Kali (used by security testers).</li><li><strong>Android</strong> (built on the Linux kernel) and <strong>iOS</strong> (Apple) run phones and tablets.</li></ul>
<h3>Try it</h3>
<p>The terminal below is a real practice shell running in your browser on a pretend Linux machine. Type <code>whoami</code>, then <code>ls</code> to list your home folder, then <code>cat /etc/os-release</code> to see which OS it claims to be.</p>`,
          questions: [
            choice("q1", "Which interface lets you control the OS by typing text commands?", ["GUI", "CLI", "BIOS", "NIC"], 1, "Command-Line…", "The CLI (command-line interface) accepts typed commands through a shell."),
            text("q2", "In the practice terminal, run whoami. What user are you logged in as?", ["learner"], "Type whoami and press Enter.", "whoami prints the current user name: learner."),
            text("q3", "In the terminal, run cat /etc/os-release. What is the NAME value?", ["PreSec Practice Linux", "presec practice linux"], "Look for the line starting NAME=", "The practice machine reports NAME=\"PreSec Practice Linux\"."),
            choice("q4", "Which OS family runs the majority of web servers and cloud instances?", ["Windows", "macOS", "Linux", "iOS"], 2, "Free, open source, and a penguin mascot.", "Linux dominates servers and the cloud."),
          ],
        },
        {
          id: "conclusion", title: "Conclusion",
          body: `<p>The OS manages processes, memory, files, devices and users. The kernel runs with full privileges in kernel space, while apps run restricted in user space and ask the kernel for help. You interact through a GUI or a CLI, and the main families are Windows, macOS, Linux, Android and iOS. Next up: a closer look at Windows.</p>`,
          questions: [done("I've finished this operating systems overview.")],
        },
      ],
      recap: ["The OS manages processes, memory, files, devices (via drivers) and users/security.", "Kernel space = full hardware access; user space = restricted apps that use system calls.", "GUI for discoverability, CLI for speed, automation and servers.", "Main OS families: Windows, macOS, Linux, Android, iOS."],
    },
    {
      id: "windows-basics", thmCode: "windowsbasics", title: "Windows Basics", minutes: 45,
      summary: "Find your way around Windows and its key system and security tools.",
      objectives: ["Name the main parts of the Windows desktop", "Know where to install, update and remove apps", "Use Task Manager and Windows Security, and explain UAC"],
      tasks: [
        {
          id: "intro", title: "Introduction",
          body: `<p>Microsoft Windows is the operating system you're most likely to meet at school, at work and in corporate networks, so security teams defend it every day. This room is a guided tour of the parts that matter most.</p>
<p><em>Note:</em> this app can't run real Windows in your browser, and it doesn't fake a Windows desktop. Instead, each task explains where things are and why they matter. If you have a Windows PC, follow along on it: every path mentioned here is real.</p>`,
          questions: [done("I've read the goals for this Windows tour.")],
        },
        {
          id: "workspace", title: "Exploring the Windows Workspace",
          body: `<p>Windows began in 1985 as a graphical layer on top of <strong>MS-DOS</strong>, a text-only system. Today's Windows 10 and 11 (and Windows Server for servers) are built on the <strong>Windows NT</strong> kernel.</p>
<ul>
<li><strong>Desktop</strong>: the main screen where windows open.</li>
<li><strong>Taskbar</strong>: the bar along the bottom with pinned and open apps, the <strong>Start</strong> button, search, and the notification area (clock, Wi-Fi, volume).</li>
<li><strong>Start menu</strong>: launch apps, find settings and power options.</li>
<li><strong>File Explorer</strong> (<kbd>Win</kbd>+<kbd>E</kbd>): browse drives and folders. The main drive is usually <code>C:</code>. Your personal folders live in <code>C:\\Users\\&lt;your name&gt;</code> (Desktop, Documents, Downloads…), Windows itself lives in <code>C:\\Windows</code>, and installed programs go in <code>C:\\Program Files</code>.</li>
<li><strong>System information</strong>: Settings → System → About (or <kbd>Win</kbd>+<kbd>Pause</kbd>) shows the Windows edition and version, the device name, the processor and installed RAM.</li>
</ul>
<p>Windows hides file extensions by default, so <code>invoice.pdf.exe</code> can look like <code>invoice.pdf</code>. Attackers use this trick. Turn on <em>View → Show → File name extensions</em> in File Explorer.</p>`,
          questions: [
            text("q1", "In which folder does Windows keep each user's personal folders (Desktop, Documents, Downloads)? Give the full path for a user named sam.", ["C:\\Users\\sam", "c:\\users\\sam\\", "C:/Users/sam", "\\Users\\sam"], "Starts with C:\\ then a folder whose name means the people using the PC.", "User profiles live under C:\\Users\\<name>."),
            text("q2", "Which built-in Windows app do you use to browse drives, folders and files?", ["file explorer", "explorer", "windows explorer", "explorer.exe"], "Win+E opens it.", "File Explorer (explorer.exe) browses the file system."),
            choice("q3", "Why should you turn on 'Show file name extensions'?", ["It makes files smaller", "So disguised files like report.pdf.exe are visible for what they are", "It's required to open PDFs", "It speeds up Windows"], 1, "What does the .exe on the end mean?", "Visible extensions help you spot executables disguised as documents."),
          ],
        },
        {
          id: "configuring", title: "Configuring and Securing Windows",
          body: `<h3>Apps</h3>
<p>Install apps from trusted sources: the Microsoft Store or the developer's official website. Remove them in <strong>Settings → Apps → Installed apps</strong>. Unused software is extra attack surface, so uninstall what you don't need.</p>
<h3>Settings and Control Panel</h3>
<p>The <strong>Settings</strong> app is the modern place for configuration (accounts, network, privacy, time &amp; language, updates). The older <strong>Control Panel</strong> still exists for some advanced options.</p>
<h3>Windows Update</h3>
<p><strong>Settings → Windows Update</strong>. Updates fix security vulnerabilities. Many real-world attacks exploit bugs that already had a patch available, but the patch was never installed.</p>
<h3>Task Manager</h3>
<p><kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Esc</kbd> opens <strong>Task Manager</strong>: running processes and their CPU/memory use, start-up apps, performance graphs, and a <em>Users</em> tab showing who is signed in. It's often the first place to look when a PC behaves strangely.</p>
<h3>Accounts and UAC</h3>
<p>Windows has <strong>standard</strong> and <strong>administrator</strong> accounts. Administrators can change system settings and install software for everyone. Good practice (the <em>principle of least privilege</em>) is to use a standard account day-to-day. <strong>User Account Control (UAC)</strong> is the prompt asking "Do you want to allow this app to make changes to your device?". It stops programs silently gaining admin rights. Read it before clicking Yes.</p>
<h3>Windows Security</h3>
<p><strong>Windows Security</strong> includes <strong>Microsoft Defender Antivirus</strong> (real-time and on-demand scans: quick, full or custom), the firewall, and more. Security teams test antivirus with the <strong>EICAR test file</strong>, a harmless standard text string that every antivirus agrees to detect as if it were a virus.</p>`,
          questions: [
            choice("q1", "Which keyboard shortcut opens Task Manager directly?", ["Ctrl+Alt+T", "Ctrl+Shift+Esc", "Win+E", "Alt+F4"], 1, "Control, Shift and the key in the top-left corner.", "Ctrl+Shift+Esc opens Task Manager. (Win+E opens File Explorer.)"),
            text("q2", "What is the Windows feature that asks 'Do you want to allow this app to make changes to your device?'", ["user account control", "uac"], "Three letters: U... A... C...", "User Account Control (UAC) prompts before a program gets administrator rights."),
            text("q3", "What is the name of the harmless standard file used to check that antivirus is working?", ["eicar", "eicar test file", "the eicar test file"], "Five letters, named after the European Institute for Computer Antivirus Research.", "The EICAR test file is a harmless string antivirus products detect on purpose."),
            choice("q4", "Following the principle of least privilege, what kind of account should you use for everyday work?", ["Administrator", "Standard user", "Guest with no password", "The built-in SYSTEM account"], 1, "Least privilege = only the rights you need.", "Use a standard account day-to-day and elevate only when needed."),
          ],
        },
        {
          id: "conclusion", title: "Conclusion",
          body: `<p>You toured the Windows desktop, File Explorer and its folder layout, app management, Settings, Windows Update, Task Manager, account types with UAC, and Windows Security with Defender. Next you'll control an operating system without a mouse: the Linux command line.</p>`,
          questions: [done("I've finished the Windows desktop tour.")],
        },
      ],
      recap: ["Key places: taskbar, Start, File Explorer (C:\\Users, C:\\Windows, C:\\Program Files), Settings → System → About.", "Keep Windows updated; uninstall unused apps; show file extensions.", "Task Manager (Ctrl+Shift+Esc) shows processes, performance and signed-in users.", "Use a standard account; UAC prompts before admin changes; Defender scans for malware (test with EICAR)."],
    },
    {
      id: "linux-cli-basics", thmCode: "linuxclibasics", title: "Linux CLI Basics", minutes: 45,
      summary: "Navigate a Linux machine with the command line and investigate it like an analyst.",
      objectives: ["Navigate with pwd, ls, cd and read files with cat", "Find hidden files and search with find and grep", "Chain commands with pipes to answer questions from logs"],
      tasks: [
        {
          id: "intro", title: "Introduction",
          lab: "terminal-linux",
          body: `<p>Linux runs most servers on the internet, so knowing its command line is a core security skill. The command line is a program called a <strong>shell</strong> (usually <strong>Bash</strong>) that reads what you type, runs it and prints the result.</p>
<p>The terminal in this room is a practice shell that runs entirely in your browser on a pretend machine called <code>presec-lab</code>. Its files and folders are real in the sense that commands genuinely create, change and delete them, and your changes are saved on this device. It supports the everyday commands (type <code>help</code> to see them). It isn't a full Linux system, though: there's no networking and no software installation.</p>
<p>The prompt <code>learner@presec-lab:~$</code> tells you <em>who</em> you are (learner), <em>which machine</em> (presec-lab) and <em>where</em> you are (<code>~</code> is short for your home folder, <code>/home/learner</code>). The <code>$</code> means a normal user; root's prompt ends in <code>#</code>.</p>
<p>Handy keys: <kbd>Tab</kbd> completes names, <kbd>↑</kbd>/<kbd>↓</kbd> recall earlier commands.</p>`,
          questions: [
            text("q1", "In the prompt learner@presec-lab:~$, what does the ~ stand for?", ["home directory", "home folder", "the home directory", "home", "/home/learner", "my home directory"], "Type pwd while you're at ~.", "~ is shorthand for the current user's home directory (/home/learner)."),
          ],
        },
        {
          id: "mission", title: "Navigation Mission: Find the Missing Notes",
          lab: "terminal-linux",
          body: `<p>Your colleague Sam hid some migration notes somewhere in your home folder. Use these commands to find them:</p>
<table><thead><tr><th scope="col">Command</th><th scope="col">What it does</th><th scope="col">Example</th></tr></thead><tbody>
<tr><td><code>pwd</code></td><td>Print working directory: where am I?</td><td><code>pwd</code></td></tr>
<tr><td><code>ls</code></td><td>List what's in a folder. <code>-a</code> shows hidden items; <code>-l</code> shows details.</td><td><code>ls -la</code></td></tr>
<tr><td><code>cd</code></td><td>Change directory. <code>cd ..</code> goes up one level; <code>cd</code> alone goes home.</td><td><code>cd documents</code></td></tr>
<tr><td><code>cat</code></td><td>Print a file's contents.</td><td><code>cat todo.txt</code></td></tr>
</tbody></table>
<p>On Linux, any file or folder whose name <strong>starts with a dot</strong> is hidden from a plain <code>ls</code>. That's a convention, not real protection. Configuration files like <code>.bashrc</code> or a website's <code>.env</code> are hidden this way, and attackers always look for them.</p>
<p><strong>Paths:</strong> an <em>absolute</em> path starts from the root <code>/</code> (like <code>/home/learner/documents</code>). A <em>relative</em> path starts from where you are (like <code>documents/todo.txt</code>). Use <code>/</code> between folders.</p>
<p>Mission steps: read <code>welcome.txt</code> and <code>documents/todo.txt</code>, list hidden items with <code>ls -a</code>, go into the hidden folder and read the notes.</p>`,
          questions: [
            text("q1", "What is the name of the hidden folder in your home directory where Sam kept the notes?", [".backup", "backup", "~/.backup", "/home/learner/.backup"], "Run ls -a in your home folder and look for a folder starting with a dot.", "The notes are in the hidden folder .backup (hidden because it starts with a dot)."),
            text("q2", "What is the code word in Sam's migration notes?", ["LANTERN"], "cat .backup/migration-notes.txt", "The notes say: Code word for the team chat: LANTERN.", { mode: "plain" }),
            text("q3", "Which ls option shows hidden (dot) files?", ["-a", "a", "ls -a", "--all"], "Short for 'all'.", "ls -a lists all entries, including those starting with a dot."),
            text("q4", "Find the hidden configuration file in ~/projects/website. What database password does it expose?", ["Pr@ctice-Only-123"], "cd projects/website, then ls -a, then cat the dot file.", "The .env file contains DB_PASSWORD=Pr@ctice-Only-123. Secrets in plain-text config files are a common real-world leak.", { mode: "exact" }),
          ],
        },
        {
          id: "investigate", title: "Investigating the System",
          lab: "terminal-linux",
          body: `<p>Now investigate like an analyst. Login attempts on Linux are recorded in <code>/var/log/auth.log</code>.</p>
<table><thead><tr><th scope="col">Command</th><th scope="col">What it does</th></tr></thead><tbody>
<tr><td><code>grep PATTERN FILE</code></td><td>Print lines containing PATTERN. <code>-i</code> ignores case, <code>-c</code> counts matches, <code>-n</code> shows line numbers, <code>-r</code> searches folders.</td></tr>
<tr><td><code>find PATH -name "*.txt"</code></td><td>Search for files by name (<code>*</code> matches anything).</td></tr>
<tr><td><code>head</code> / <code>tail</code></td><td>First or last lines of a file (<code>-n 5</code> for five).</td></tr>
<tr><td><code>wc -l</code></td><td>Count lines.</td></tr>
<tr><td><code>A | B</code></td><td>A <strong>pipe</strong>: send A's output into B. For example <code>grep Failed /var/log/auth.log | wc -l</code></td></tr>
<tr><td><code>whoami</code>, <code>hostname</code>, <code>uname -a</code></td><td>Who am I, what's this machine, what kernel?</td></tr>
</tbody></table>
<p>Also try creating things: <code>mkdir evidence</code>, <code>echo "notes" &gt; evidence/case.txt</code> (<code>&gt;</code> writes to a file, <code>&gt;&gt;</code> appends), <code>touch</code>, <code>cp</code>, <code>mv</code> and <code>rm</code>. <strong>Careful:</strong> on a real system <code>rm</code> has no recycle bin.</p>`,
          questions: [
            text("q1", "How many failed password attempts are recorded in /var/log/auth.log?", ["5"], "grep Failed /var/log/auth.log | wc -l (or grep -c Failed …)", "Five lines contain 'Failed password'.", { mode: "number" }),
            text("q2", "Which IP address made all of those failed attempts?", ["203.0.113.45"], "grep Failed /var/log/auth.log and read the 'from' part.", "Every failed attempt came from 203.0.113.45, which looks like password guessing."),
            text("q3", "Which user logged in successfully with a public key?", ["sam"], "grep Accepted /var/log/auth.log", "sam logged in with 'Accepted publickey'."),
            text("q4", "What is the machine's hostname?", ["presec-lab"], "There's a command with exactly that name.", "hostname prints presec-lab."),
          ],
        },
        {
          id: "conclusion", title: "Conclusion",
          body: `<p>You navigated with <code>pwd</code>, <code>ls</code> and <code>cd</code>, read files with <code>cat</code>, uncovered hidden dot-files, searched with <code>find</code> and <code>grep</code>, and chained tools with pipes to investigate a log. That's the daily toolkit of many security jobs. Next: the Windows command line.</p>`,
          questions: [done("I've finished the Linux command-line practice.")],
        },
      ],
      recap: ["pwd (where am I), ls -la (list, incl. hidden + details), cd (move), cat (read).", "Dot-files are hidden by convention only: always check with ls -a.", "grep searches text, find searches names, | pipes output into the next command, > writes to a file.", "/var/log/auth.log records logins: failed attempts from one IP suggest password guessing."],
    },
    {
      id: "windows-cli-basics", thmCode: "windowsclibasics", title: "Windows CLI Basics", minutes: 60,
      summary: "Use the Windows Command Prompt to navigate, find files and gather system information.",
      objectives: ["Navigate with cd and dir, read files with type", "Search for files with dir /s and text with findstr", "Gather system information with whoami, hostname, systeminfo and ipconfig"],
      tasks: [
        {
          id: "intro", title: "Introduction",
          lab: "terminal-windows",
          body: `<p>Windows has two built-in command lines: the classic <strong>Command Prompt</strong> (<code>cmd.exe</code>) and the more powerful <strong>PowerShell</strong>. We'll use Command Prompt's commands because they're short and appear everywhere in documentation and attack reports.</p>
<p>The terminal in this room is an honest <strong>simulation</strong> of Command Prompt. It follows real cmd.exe syntax, error messages and output style for a subset of commands, on a practice drive that lives in your browser. Commands that would need your real computer (<code>systeminfo</code>, <code>ipconfig</code>, <code>tasklist</code>) print clearly labelled <em>sample</em> data. On a Windows PC you can open the real thing: press <kbd>Win</kbd>, type <code>cmd</code>, press Enter.</p>
<p>Differences from Linux: paths use backslashes (<code>C:\\Users\\learner</code>), drive letters (<code>C:</code>) come first, and names are <strong>not case-sensitive</strong> (<code>DOCUMENTS</code> = <code>documents</code>).</p>`,
          questions: [
            choice("q1", "Which character separates folders in a Windows path?", ["/ (forward slash)", "\\ (backslash)", ": (colon)", "| (pipe)"], 1, "Look at the prompt: C:\\Users\\learner>", "Windows paths use backslashes; Linux uses forward slashes."),
          ],
        },
        {
          id: "navigating", title: "Windows CLI: Navigating Files and Finding Your First File",
          lab: "terminal-windows",
          body: `<table><thead><tr><th scope="col">Command</th><th scope="col">What it does</th><th scope="col">Linux equivalent</th></tr></thead><tbody>
<tr><td><code>cd</code></td><td>Show the current folder, or change it (<code>cd Documents</code>, <code>cd ..</code>, <code>cd \\</code>)</td><td><code>pwd</code> / <code>cd</code></td></tr>
<tr><td><code>dir</code></td><td>List a folder. <code>dir /b</code> shows bare names; <code>dir /s name</code> searches all subfolders.</td><td><code>ls</code> / <code>find</code></td></tr>
<tr><td><code>type</code></td><td>Print a text file</td><td><code>cat</code></td></tr>
<tr><td><code>mkdir</code>, <code>rmdir</code>, <code>del</code>, <code>copy</code>, <code>move</code>, <code>ren</code></td><td>Create/remove folders, delete/copy/move/rename files</td><td><code>mkdir</code>, <code>rmdir</code>, <code>rm</code>, <code>cp</code>, <code>mv</code></td></tr>
<tr><td><code>findstr</code></td><td>Search for text in files (<code>/i</code> ignores case)</td><td><code>grep</code></td></tr>
<tr><td><code>cls</code></td><td>Clear the screen</td><td><code>clear</code></td></tr>
</tbody></table>
<p>Names with spaces need quotes: <code>cd "Program Files"</code>.</p>
<p><strong>Mission:</strong> read the onboarding note on your Desktop, then find a file called <code>first-file.txt</code> somewhere in Documents without clicking through folders. <code>dir /s first-file.txt</code> searches from where you are.</p>`,
          questions: [
            text("q1", "What is the full path of first-file.txt?", ["C:\\Users\\learner\\Documents\\Onboarding\\Week1\\first-file.txt"], "cd to C:\\Users\\learner, then run: dir /s /b first-file.txt", "dir /s /b searched every subfolder and printed the full path.", { mode: "plain" }),
            text("q2", "What code is written inside first-file.txt?", ["SUNRISE"], "type the full path (or cd there and type first-file.txt).", "The file contains Code: SUNRISE."),
            text("q3", "Which cmd command prints a text file's contents (like cat on Linux)?", ["type"], "Four letters.", "type prints a file's contents in cmd."),
          ],
        },
        {
          id: "sysinfo", title: "Gathering System Information on Windows",
          lab: "terminal-windows",
          body: `<p>When an analyst lands on a Windows machine (or an attacker does), the first questions are the same: who am I, what machine is this, what is it running, and what network is it on?</p>
<ul><li><code>whoami</code>: the current user, as <code>computername\\username</code>.</li><li><code>hostname</code>: the computer's name on the network.</li><li><code>ver</code>: the Windows version.</li><li><code>systeminfo</code>: OS name and version, installed updates (hotfixes), memory, network cards.</li><li><code>ipconfig</code>: IP address, subnet mask and default gateway for each network adapter (<code>ipconfig /all</code> adds more, including MAC addresses and DNS servers).</li><li><code>tasklist</code>: running processes, like a text version of Task Manager. Pipe it into <code>findstr</code> to filter: <code>tasklist | findstr chrome</code>.</li><li><code>set</code>: environment variables like <code>%USERNAME%</code> and <code>%COMPUTERNAME%</code>.</li></ul>
<p>In this simulation, <code>systeminfo</code>, <code>ipconfig</code> and <code>tasklist</code> show fixed sample values, not your real PC's.</p>`,
          questions: [
            text("q1", "What is the practice computer's hostname?", ["PRESEC-WIN"], "Run hostname.", "hostname prints PRESEC-WIN."),
            text("q2", "What does whoami print on the practice computer?", ["presec-win\\learner"], "Format: computer\\user", "whoami shows presec-win\\learner (computer name, backslash, user name)."),
            text("q3", "According to the (sample) ipconfig output, what is the default gateway?", ["192.168.1.1"], "Run ipconfig and read the Default Gateway line.", "The sample default gateway is 192.168.1.1, the router on that network."),
            choice("q4", "Which command lists running processes in cmd?", ["dir", "tasklist", "ipconfig", "ver"], 1, "A list of tasks.", "tasklist lists running processes."),
          ],
        },
        {
          id: "conclusion", title: "Conclusion",
          body: `<p>You navigated Windows from the command line (<code>cd</code>, <code>dir</code>, <code>type</code>), searched subfolders with <code>dir /s</code> and text with <code>findstr</code>, and gathered system information with <code>whoami</code>, <code>hostname</code>, <code>systeminfo</code>, <code>ipconfig</code> and <code>tasklist</code>. Try the same commands in a real Command Prompt on your Windows laptop to see your real values.</p>`,
          questions: [done("I've finished the Windows command-line practice.")],
        },
      ],
      recap: ["cd shows/changes folder, dir lists (/b bare, /s search subfolders), type prints files.", "Windows paths use backslashes and aren't case-sensitive; quote names with spaces.", "whoami, hostname, ver, systeminfo, ipconfig, tasklist answer 'who, what, where'.", "findstr searches text; | pipes output between commands (tasklist | findstr chrome)."],
    },
    {
      id: "operating-system-security", thmCode: "operatingsystemsecurity", title: "Operating System Security", minutes: 60,
      summary: "Authentication, permissions, least privilege and updates, with hands-on checks in the Linux terminal.",
      objectives: ["Explain the three authentication factors", "Read Linux file permissions", "Explain least privilege and why updates matter"],
      tasks: [
        {
          id: "intro", title: "Introduction to Operating System Security",
          body: `<p>The operating system controls everything on a computer, so it's a prime target. If an attacker controls the OS, they control your files, passwords, camera and network traffic. OS security rests on the CIA ideas you'll meet later: keep data <strong>confidential</strong>, keep it <strong>accurate</strong> (integrity), and keep the system <strong>available</strong>.</p>
<p>Three pillars do most of the work: <strong>authentication</strong> (proving who you are), <strong>authorisation</strong> (what you're allowed to do: permissions and privileges) and <strong>keeping software up to date</strong>.</p>`,
          questions: [
            choice("q1", "Proving who you are (for example by logging in) is called…", ["Authorisation", "Authentication", "Encryption", "Virtualisation"], 1, "Authenticate = prove identity.", "Authentication proves identity; authorisation decides what that identity may do."),
          ],
        },
        {
          id: "examples", title: "Common Examples of OS Security",
          lab: "password",
          body: `<h3>Authentication factors</h3>
<ul><li>Something you <strong>know</strong>: password, PIN.</li><li>Something you <strong>have</strong>: phone with an authenticator app, security key.</li><li>Something you <strong>are</strong>: fingerprint, face.</li></ul>
<p>Using two or more different factors is <strong>multi-factor authentication (MFA)</strong>. A stolen password alone is no longer enough.</p>
<h3>Weak passwords</h3>
<p>Attackers try leaked password lists and common patterns first (<code>123456</code>, <code>password</code>, <code>qwerty</code>, a name plus a year). Length matters most: a long passphrase of several random words is both stronger and easier to remember than a short jumble. Use a password manager so every account has a unique password.</p>
<h3>File permissions</h3>
<p>On Linux, <code>ls -l</code> shows permissions like <code>-rw-r-----</code>: the first character is the type (<code>-</code> file, <code>d</code> directory), then three sets of <code>r</code>ead / <code>w</code>rite / e<code>x</code>ecute for the <strong>owner</strong>, the <strong>group</strong> and <strong>everyone else</strong>. <code>chmod 600 file</code> means owner read+write, nobody else anything. Windows uses Access Control Lists (ACLs) for the same purpose.</p>
<h3>Least privilege</h3>
<p>Give every user and program only the access it needs. Day-to-day work happens as a normal user. Admin (Windows) or <strong>root</strong> (Linux) power is used briefly and deliberately, for example through <code>sudo</code> on Linux or a UAC prompt on Windows.</p>
<h3>Updates</h3>
<p>Patching closes known holes. Unpatched systems are the easiest way in.</p>
<p>The password lab estimates how long a password would survive guessing. It runs locally and sends nothing anywhere.</p>`,
          questions: [
            choice("q1", "A password plus a code from an authenticator app on your phone is an example of…", ["Single sign-on", "Multi-factor authentication", "Least privilege", "Encryption at rest"], 1, "Two different factors: know + have.", "Combining factors (know + have) is MFA."),
            text("q2", "A fingerprint is which authentication factor? (something you ___)", ["are", "something you are"], "Know / have / …", "Biometrics are 'something you are'."),
            text("q3", "On Linux, what is the all-powerful administrator account called?", ["root"], "Four letters, like the base of a tree.", "root is the Linux superuser."),
            choice("q4", "Which permission string means 'the owner can read and write; nobody else can do anything'?", ["-rwxrwxrwx", "-rw-------", "-r--r--r--", "drwxr-xr-x"], 1, "Owner rw, group ---, other ---.", "-rw------- is chmod 600."),
          ],
        },
        {
          id: "practical", title: "Practical Example of OS Security",
          lab: "terminal-linux",
          body: `<p>Use the practice terminal to see OS security working:</p>
<ol><li><code>cat /etc/shadow</code>: this file holds password <em>hashes</em> on Linux, so only root may read it. What happens?</li><li><code>ls -l /etc</code>: compare the permissions of <code>passwd</code> (readable by everyone; it holds account names, not passwords) and <code>shadow</code>.</li><li><code>sudo cat /etc/shadow</code>: you're not an administrator here, so this is refused (and the attempt gets logged).</li><li><code>ls /home/sam</code>: another user's home folder is off-limits.</li><li>Make a private file: <code>echo secret &gt; mine.txt</code>, then <code>chmod 600 mine.txt</code> and check with <code>ls -l mine.txt</code>.</li></ol>
<p><strong>SSH</strong> (Secure Shell) is how admins log in to Linux servers remotely over an encrypted connection. It supports passwords, but <strong>key-based authentication</strong> is safer: the server stores your <em>public</em> key, and you prove you hold the matching <em>private</em> key without ever sending a password. In <code>/var/log/auth.log</code> you saw both kinds: <em>Failed password</em> from an attacker and <em>Accepted publickey</em> for sam. (This browser terminal can't open real SSH connections.)</p>`,
          questions: [
            text("q1", "What error do you get when you run cat /etc/shadow as learner?", ["Permission denied", "permission denied", "cat: /etc/shadow: Permission denied"], "Run it in the terminal.", "Only root can read /etc/shadow, so a normal user gets 'Permission denied'."),
            text("q2", "What does ls -l show as the permission string for /etc/shadow?", ["-rw-r-----"], "ls -l /etc and look at the shadow line.", "-rw-r----- : owner (root) read/write, group read, others nothing.", { mode: "exact" }),
            choice("q3", "Why is SSH key-based authentication safer than a password?", ["Keys are shorter", "The private key never leaves your computer and can't be guessed like a password", "It doesn't use encryption", "It turns off logging"], 1, "What gets sent over the network?", "With keys, you prove possession of the private key; nothing guessable is sent."),
          ],
        },
      ],
      recap: ["Authentication = who you are (know / have / are; MFA combines them). Authorisation = what you may do.", "Linux permissions: type + owner/group/other rwx (chmod 600 = owner-only).", "Least privilege: normal account daily, root/admin briefly via sudo or UAC.", "Keep systems patched; prefer SSH keys over passwords; check auth logs for guessing."],
    },
  ],
  rewind: {
    intro: "Topic Rewind: Operating Systems Basics.",
    questions: [
      text("r1", "What is the core of the OS that runs with full hardware access?", ["kernel", "the kernel"], "Six letters.", "The kernel."),
      text("r2", "Which Linux command prints your current directory?", ["pwd"], "Print working directory.", "pwd."),
      text("r3", "Which cmd command lists files in a folder?", ["dir"], "Three letters.", "dir."),
      choice("r4", "Files whose names start with a dot on Linux are…", ["Encrypted", "Hidden from a plain ls", "Deleted", "Executable"], 1, "ls -a shows them.", "Hidden by convention."),
      text("r5", "Which Windows feature prompts before an app gets admin rights?", ["uac", "user account control"], "Three letters.", "UAC."),
      choice("r6", "Password + fingerprint is…", ["MFA", "SSO", "UAC", "POST"], 0, "Two factors.", "Multi-factor authentication."),
    ],
  },
};
