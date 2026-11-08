import type { Database, SqlJsStatic } from "sql.js";
import initSqlJs from "sql.js/dist/sql-wasm-browser.js";
import wasmUrl from "sql.js/dist/sql-wasm-browser.wasm?url";
import { field, h, kindBadge, table } from "../ui/dom";
import type { LabMount } from "./index";

/** The bakery dataset the Software Basics questions are written against. */
export const SEED_SQL = `
CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL, price REAL NOT NULL, in_stock INTEGER NOT NULL);
INSERT INTO products VALUES
 (1,'Sourdough Loaf','bread',5.50,12),(2,'Baguette','bread',3.20,30),(3,'Croissant','pastry',2.40,48),(4,'Cinnamon Roll','pastry',3.10,20),
 (5,'Rye Bread','bread',4.80,0),(6,'Blueberry Muffin','pastry',2.75,15),(7,'Espresso','drink',2.20,100),(8,'Hot Chocolate','drink',3.00,60);
CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT NOT NULL UNIQUE, role TEXT NOT NULL, last_login TEXT);
INSERT INTO users VALUES (1,'alex','staff','2026-01-14'),(2,'priya','admin','2026-01-15'),(3,'sam','staff','2026-01-10'),(4,'jordan','manager','2026-01-12'),(5,'guest','customer',NULL);
`;

let SQL: Promise<SqlJsStatic> | null = null;
let db: Database | null = null;
export function loadSql() { return (SQL ??= initSqlJs({ locateFile: () => wasmUrl })); }
function freshDb(S: SqlJsStatic) { const d = new S.Database(); d.run(SEED_SQL); return d; }

function resultTables(d: Database, sql: string): (HTMLElement | string)[] {
  const res = d.exec(sql);
  const changed = d.getRowsModified();
  if (!res.length) return [h("p", { class: "ok" }, `OK. ${changed ? `${changed} row(s) changed.` : "No rows returned."}`)];
  return res.map((r) => table(r.columns, r.values.slice(0, 200).map((row) => row.map((v) => (v === null ? h("em", { class: "faint" }, "NULL") : String(v)))), `${r.values.length} row(s)`));
}

export const mountSql: LabMount = (el) => {
  const status = h("p", { class: "status", role: "status", "aria-live": "polite" }, "Loading SQLite (WebAssembly)…");
  const editor = h("textarea", { rows: 4, class: "mono", spellcheck: "false", autocapitalize: "off" });
  editor.value = "SELECT * FROM products;";
  const out = h("div", { class: "lab-result" });
  const run = h("button", { type: "submit", class: "btn btn-primary", disabled: true }, "Run query");
  const form = h("form", { class: "lab-form" }, field("SQL", editor, "Ctrl+Enter also runs. Multiple statements separated by ; are allowed."), h("div", { class: "row" }, run,
    h("button", { type: "button", class: "btn", onclick: (() => { editor.value = "SELECT name, sql FROM sqlite_master WHERE type = 'table';"; form.requestSubmit(); }) as EventListener }, "Show tables"),
    h("button", { type: "button", class: "btn btn-quiet", onclick: (async () => { const S = await loadSql(); db?.close(); db = freshDb(S); out.replaceChildren(h("p", { class: "ok" }, "Database reset to the original bakery data.")); }) as unknown as EventListener }, "Reset database")));
  const chips = h("div", { class: "chips", role: "group", "aria-label": "Example queries" }, [
    "SELECT COUNT(*) FROM products;", "SELECT name FROM products WHERE in_stock = 0;", "SELECT name, price FROM products ORDER BY price LIMIT 1;",
    "SELECT username, role FROM users;", "SELECT category, COUNT(*) FROM products GROUP BY category;",
  ].map((q) => h("button", { type: "button", class: "chip", onclick: (() => { editor.value = q; form.requestSubmit(); }) as EventListener }, q)));
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!db) return;
    const sql = editor.value.trim();
    if (!sql) { out.replaceChildren(h("p", { class: "bad" }, "Type a query first.")); return; }
    try { out.replaceChildren(...resultTables(db, sql)); }
    catch (err) { out.replaceChildren(h("p", { class: "bad", role: "alert" }, "SQL error: ", (err as Error).message)); }
  });
  editor.addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); form.requestSubmit(); } });

  // SQL injection demo: the same login lookup built two ways, run against the same real database.
  const uname = h("input", { type: "text", value: "' OR '1'='1", autocomplete: "off", spellcheck: "false", autocapitalize: "off" });
  const injOut = h("div", { class: "lab-result" });
  const inj = h("form", { class: "lab-form" }, field("Username typed into a login form", uname, "Try: sam   then   ' OR '1'='1"),
    h("button", { type: "submit", class: "btn" }, "Look up the user both ways"));
  inj.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!db) return;
    const input = uname.value.slice(0, 200);
    const unsafe = `SELECT id, username, role FROM users WHERE username = '${input}';`;
    const kids: (HTMLElement | string)[] = [h("p", { class: "label" }, "❌ Unsafe: input pasted into the SQL text"), h("pre", null, unsafe)];
    try { kids.push(...resultTables(db, unsafe)); } catch (err) { kids.push(h("p", { class: "bad" }, "SQL error: ", (err as Error).message, " (errors like this also tip attackers off)")); }
    kids.push(h("p", { class: "label" }, "✅ Safe: parameterised query (input sent separately as data)"), h("pre", null, "SELECT id, username, role FROM users WHERE username = ?;   -- parameter: " + JSON.stringify(input)));
    try {
      const st = db.prepare("SELECT id, username, role FROM users WHERE username = ?;");
      st.bind([input]);
      const rows: (string | number | null)[][] = [];
      while (st.step()) rows.push(st.get() as (string | number | null)[]);
      st.free();
      kids.push(rows.length ? table(["id", "username", "role"], rows.map((r) => r.map((v) => String(v))), "Parameterised result") : h("p", { class: "ok" }, "No rows: nobody is literally called that. The injection failed."));
    } catch (err) { kids.push(h("p", { class: "bad" }, (err as Error).message)); }
    injOut.replaceChildren(...kids);
  });

  el.append(kindBadge("real"), h("p", { class: "small" }, "A real SQLite database compiled to WebAssembly (sql.js), running entirely in this page. Tables: ", h("code", null, "products"), " and ", h("code", null, "users"), "."),
    status, form, chips, out, h("h4", null, "SQL injection, side by side"), inj, injOut);

  loadSql().then((S) => { db ??= freshDb(S); run.disabled = false; status.textContent = "SQLite is ready."; form.requestSubmit(); })
    .catch((err) => { status.textContent = ""; status.after(h("p", { class: "bad", role: "alert" }, `Couldn't start the database engine: ${(err as Error).message}. Reloading the page usually fixes this.`)); });
};
