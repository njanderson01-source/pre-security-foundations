/** A small POSIX-like command-line parser: quotes, escapes, $VARS, pipes (|), redirects (> >>), ; and &&. */
export interface Word { text: string; glob: boolean }
export interface SimpleCommand { argv: Word[]; redirect?: { append: boolean; target: Word } }
export interface Pipeline { commands: SimpleCommand[]; joiner: ";" | "&&" | null }

export class ParseError extends Error {}

type Tok = { kind: "word"; word: Word } | { kind: "op"; op: "|" | ">" | ">>" | ";" | "&&" };

export function tokenize(line: string, env: Record<string, string>, opts: { windows?: boolean } = {}): Tok[] {
  const toks: Tok[] = [];
  let i = 0;
  let cur = "", has = false, glob = false;
  const push = () => { if (has) toks.push({ kind: "word", word: { text: cur, glob } }); cur = ""; has = false; glob = false; };
  const expandVar = (): string => {
    // $NAME or ${NAME}
    let name = "";
    if (line[i] === "{") { const end = line.indexOf("}", i); if (end < 0) throw new ParseError("bad substitution"); name = line.slice(i + 1, end); i = end + 1; }
    else { while (i < line.length && /[A-Za-z0-9_?]/.test(line[i])) name += line[i++]; }
    if (!name) return "$";
    return env[name] ?? "";
  };
  while (i < line.length) {
    const c = line[i];
    if (c === " " || c === "\t") { push(); i++; continue; }
    if (c === "|" ) { push(); toks.push({ kind: "op", op: "|" }); i++; continue; }
    if (c === ";") { push(); toks.push({ kind: "op", op: ";" }); i++; continue; }
    if (c === "&" && line[i + 1] === "&") { push(); toks.push({ kind: "op", op: "&&" }); i += 2; continue; }
    if (c === ">") { push(); if (line[i + 1] === ">") { toks.push({ kind: "op", op: ">>" }); i += 2; } else { toks.push({ kind: "op", op: ">" }); i++; } continue; }
    if (c === "'") {
      const end = line.indexOf("'", i + 1);
      if (end < 0) throw new ParseError("unexpected end of input: missing closing '");
      cur += line.slice(i + 1, end); has = true; i = end + 1; continue;
    }
    if (c === '"') {
      i++; has = true;
      while (i < line.length && line[i] !== '"') {
        if (line[i] === "\\" && !opts.windows && /["\\$`]/.test(line[i + 1] ?? "")) { cur += line[i + 1]; i += 2; continue; }
        if (line[i] === "$" && !opts.windows) { i++; cur += expandVar(); continue; }
        cur += line[i++];
      }
      if (line[i] !== '"') throw new ParseError('unexpected end of input: missing closing "');
      i++; continue;
    }
    if (c === "\\" && !opts.windows) { if (i + 1 < line.length) { cur += line[i + 1]; has = true; } i += 2; continue; }
    if (c === "$" && !opts.windows) { i++; cur += expandVar(); has = true; continue; }
    if (c === "~" && !has && !opts.windows && (i + 1 === line.length || /[\s/]/.test(line[i + 1]))) { cur += env.HOME ?? "~"; has = true; i++; continue; }
    if (c === "*" || c === "?") glob = true;
    cur += c; has = true; i++;
  }
  push();
  return toks;
}

export function parse(line: string, env: Record<string, string>, opts: { windows?: boolean } = {}): Pipeline[] {
  const toks = tokenize(line, env, opts);
  const last = toks[toks.length - 1];
  if (last && last.kind === "op" && (last.op === "|" || last.op === "&&")) throw new ParseError(`syntax error: unexpected end after \`${last.op}'`);
  const pipelines: Pipeline[] = [];
  let commands: SimpleCommand[] = [];
  let cmd: SimpleCommand = { argv: [] };
  const endCmd = () => {
    if (!cmd.argv.length) { if (cmd.redirect) throw new ParseError("syntax error: missing command"); return false; }
    commands.push(cmd); cmd = { argv: [] }; return true;
  };
  for (let k = 0; k < toks.length; k++) {
    const t = toks[k];
    if (t.kind === "word") { cmd.argv.push(t.word); continue; }
    if (t.op === ">" || t.op === ">>") {
      const next = toks[k + 1];
      if (!next || next.kind !== "word") throw new ParseError(`syntax error near unexpected token \`${next && next.kind === "op" ? next.op : "newline"}'`);
      cmd.redirect = { append: t.op === ">>", target: next.word }; k++; continue;
    }
    if (t.op === "|") { if (!endCmd()) throw new ParseError("syntax error near unexpected token `|'"); continue; }
    // ; or &&
    const had = endCmd();
    if (!had && !commands.length) throw new ParseError(`syntax error near unexpected token \`${t.op}'`);
    pipelines.push({ commands, joiner: t.op }); commands = [];
  }
  endCmd();
  if (commands.length) pipelines.push({ commands, joiner: null });
  return pipelines;
}
