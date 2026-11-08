/** Curriculum data model: Path → Module → Room → Task → Question (mirrors the TryHackMe structure). */

export type LabId =
  | "terminal-linux" | "terminal-windows" | "dns" | "subnet" | "http" | "osi"
  | "seq-client-server" | "seq-arp" | "seq-dhcp" | "seq-tcp" | "seq-lan" | "seq-dns" | "seq-web"
  | "base-convert" | "color" | "encoding" | "caesar" | "webcrypto" | "sql" | "password"
  | "component-match" | "boot-order" | "cia-sort" | "firewall" | "dirscan" | "siem" | "idor" | "html-injection";

export const LAB_IDS: LabId[] = [
  "terminal-linux", "terminal-windows", "dns", "subnet", "http", "osi",
  "seq-client-server", "seq-arp", "seq-dhcp", "seq-tcp", "seq-lan", "seq-dns", "seq-web",
  "base-convert", "color", "encoding", "caesar", "webcrypto", "sql", "password",
  "component-match", "boot-order", "cia-sort", "firewall", "dirscan", "siem", "idor", "html-injection",
];

export interface TextQuestion {
  kind: "text";
  id: string;
  prompt: string;
  /** Accepted answers. Compared after normalisation (case, spaces, punctuation, leading articles). */
  accept: string[];
  /** Extra normalisation: "hex"/"binary" strip spaces & prefixes, "number" compares numeric value, "set" = comma list in any order. */
  mode?: "plain" | "hex" | "binary" | "number" | "set" | "exact";
  /** Shown as the input placeholder, e.g. "***.***" style answer format like THM. */
  format?: string;
  hint: string;
  explain: string;
}

export interface ChoiceQuestion {
  kind: "choice";
  id: string;
  prompt: string;
  options: string[];
  correct: number;
  hint: string;
  explain: string;
}

/** "No answer needed" confirmation, like THM's reading tasks. */
export interface ConfirmQuestion {
  kind: "confirm";
  id: string;
  prompt: string;
}

export type Question = TextQuestion | ChoiceQuestion | ConfirmQuestion;

export interface Task {
  id: string;
  title: string;
  /** Author-written HTML (sanitised with DOMPurify before rendering). */
  body: string;
  lab?: LabId;
  questions: Question[];
}

export interface Room {
  id: string;
  /** Official TryHackMe room code this room mirrors (structure only; text is original). */
  thmCode: string;
  title: string;
  summary: string;
  minutes: number;
  objectives: string[];
  tasks: Task[];
  /** Key takeaways shown as the room recap after completion. */
  recap: string[];
}

export interface Module {
  id: string;
  title: string;
  summary: string;
  rooms: Room[];
  /** "Topic Rewind Recap": a short review quiz over the module, shown after the rooms (as on the official path). */
  rewind: { intro: string; questions: (TextQuestion | ChoiceQuestion)[] };
}

export interface GlossaryEntry { term: string; def: string; room?: string }
