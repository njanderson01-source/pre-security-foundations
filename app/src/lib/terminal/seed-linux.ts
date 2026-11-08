import type { Seed } from "./vfs";

/** Practice machine for the Linux terminal. All names, IPs (RFC 5737 documentation ranges) and "secrets" are fictional. */
export const LINUX_USER = "learner";
export const LINUX_HOST = "presec-lab";

export const AUTH_LOG = [
  "Jan 15 08:58:02 presec-lab sshd[1021]: Accepted password for learner from 192.0.2.10 port 51514 ssh2",
  "Jan 15 09:12:40 presec-lab sshd[1102]: Failed password for invalid user admin from 203.0.113.45 port 40022 ssh2",
  "Jan 15 09:12:43 presec-lab sshd[1102]: Failed password for invalid user admin from 203.0.113.45 port 40022 ssh2",
  "Jan 15 09:12:47 presec-lab sshd[1104]: Failed password for root from 203.0.113.45 port 40031 ssh2",
  "Jan 15 09:12:51 presec-lab sshd[1104]: Failed password for root from 203.0.113.45 port 40031 ssh2",
  "Jan 15 09:12:55 presec-lab sshd[1107]: Failed password for invalid user test from 203.0.113.45 port 40040 ssh2",
  "Jan 15 09:30:11 presec-lab sudo: learner : user NOT in sudoers ; TTY=pts/0 ; PWD=/home/learner ; COMMAND=/usr/bin/cat /etc/shadow",
  "Jan 15 10:02:19 presec-lab sshd[1250]: Accepted publickey for sam from 198.51.100.7 port 60200 ssh2",
].join("\n") + "\n";

export function linuxSeed(): Seed {
  return {
    home: {
      learner: {
        $dir: {
          "welcome.txt": "Welcome to your practice Linux machine!\n\nEverything here is a safe, pretend filesystem that lives in your browser.\nTry: ls, cd documents, cat todo.txt, pwd, ls -a\n\nMission: Sam left migration notes somewhere in your home folder.\nThey are hidden. Can you find the code word?\n",
          documents: {
            "todo.txt": "1. Read the onboarding guide\n2. Find Sam's migration notes (hint: hidden files start with a dot)\n3. Check /var/log/auth.log for suspicious logins\n",
            "meeting-notes.txt": "Weekly sync\n- Website move to the new server is next Friday\n- Sam will keep a backup of the migration notes\n- Reminder: never store passwords in plain text files\n",
            "phonebook.csv": "name,team,extension\nAlex,IT,201\nPriya,Security,305\nSam,IT,207\nJordan,Finance,410\n",
          },
          projects: {
            website: {
              "index.html": "<!DOCTYPE html>\n<html><head><title>Northwind Bakery</title></head>\n<body><h1>Fresh bread daily</h1></body></html>\n",
              ".env": "# Configuration file: hidden because its name starts with a dot\nDB_USER=bakery_app\nDB_PASSWORD=Pr@ctice-Only-123\n",
            },
          },
          downloads: {},
          ".backup": {
            "migration-notes.txt": "Migration notes (Sam)\n- Old server: 192.0.2.20\n- New server: 192.0.2.21\n- Code word for the team chat: LANTERN\n",
          },
          ".bash_history": "ls\ncd documents\ncat todo.txt\n",
        },
        owner: "learner",
      },
      sam: { $dir: { "private.txt": { $file: "Sam's private file. You should not be able to read this.\n", owner: "sam", mode: 0o600 } }, owner: "sam", mode: 0o750 },
    },
    etc: {
      "hostname": "presec-lab\n",
      "os-release": 'NAME="PreSec Practice Linux"\nVERSION="1.0"\nID=presec\nPRETTY_NAME="PreSec Practice Linux 1.0 (browser simulation)"\n',
      "passwd": "root:x:0:0:root:/root:/bin/bash\nlearner:x:1000:1000:Learner:/home/learner:/bin/bash\nsam:x:1001:1001:Sam:/home/sam:/bin/bash\n",
      "shadow": { $file: "root:$6$examplehash$...:19700:0:99999:7:::\nlearner:$6$examplehash$...:19700:0:99999:7:::\n", owner: "root", mode: 0o640 },
      "group": "root:x:0:\nlearner:x:1000:\nsam:x:1001:\n",
    },
    var: { log: { "auth.log": AUTH_LOG, "syslog": "Jan 15 08:55:00 presec-lab kernel: Linux version 6.x (practice)\nJan 15 08:55:03 presec-lab systemd[1]: Started OpenSSH server.\nJan 15 09:00:00 presec-lab CRON[900]: (root) CMD (backup.sh)\n" } },
    tmp: { $dir: {}, mode: 0o777 },
    root: { $dir: {}, owner: "root", mode: 0o700 },
    usr: { bin: {} },
  };
}
