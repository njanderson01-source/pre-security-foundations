import DOMPurify from "dompurify";
import { escapeHtml } from "../lib/sanitize";
import { DEFAULT_WORDLIST, getOrder, scan, SIEM_ALERTS, SIEM_EVENTS } from "../lib/sims";
import { field, h, kindBadge, select, table } from "../ui/dom";
import type { LabMount } from "./index";

export const mountDirscan: LabMount = (el) => {
  const words = h("textarea", { rows: 4, class: "mono", spellcheck: "false", autocapitalize: "off" });
  words.value = DEFAULT_WORDLIST.join("\n");
  const log = h("pre", { class: "term-out scan-log", role: "log", "aria-live": "polite", tabindex: 0 });
  const found = h("div", { class: "lab-result" });
  const page = h("div", { class: "pretend-page", hidden: true });
  const run = h("button", { type: "submit", class: "btn btn-primary" }, "Run scan");
  const form = h("form", { class: "lab-form" }, field("Wordlist (one word per line)", words), h("div", { class: "row" }, run));
  let timer: ReturnType<typeof setTimeout> | null = null;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (timer) clearTimeout(timer);
    const hits = scan(words.value.split(/\s+/).slice(0, 200));
    if (!hits.length) { log.textContent = "The wordlist is empty (use letters, digits, . _ -)."; return; }
    log.textContent = `$ dirscan -u http://pretend-bank.local -w wordlist.txt\n`;
    found.replaceChildren(); page.hidden = true;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "reduce";
    let i = 0;
    const step = () => {
      const x = hits[i];
      log.append(`${x.path.padEnd(18)} ${x.status}  ${x.note}\n`); log.scrollTop = log.scrollHeight;
      if (++i < hits.length) timer = setTimeout(step, reduce ? 0 : 90);
      else {
        log.append(`\nDone: ${hits.length} paths tried, ${hits.filter((x) => x.status !== 404).length} found.\n`);
        const good = hits.filter((x) => x.status !== 404);
        found.replaceChildren(h("p", { class: "label" }, "Paths that exist (anything that isn't 404)"),
          h("ul", { class: "ruled-list" }, good.map((x) => h("li", null, h("code", null, x.path), ` ${x.status} · ${x.note} `,
            x.path === "/bank-transfer" ? h("button", { type: "button", class: "btn btn-quiet", onclick: (() => openTransfer()) as EventListener }, "Open page") : ""))));
      }
    };
    step();
  });
  const openTransfer = () => {
    const to = h("input", { type: "text", value: "0042-7781", autocomplete: "off" });
    const amt = h("input", { type: "number", value: "2000", min: "1", inputmode: "decimal" });
    const msg = h("p", { role: "status", "aria-live": "polite" });
    const f = h("form", { class: "lab-form" }, h("p", { class: "label" }, "pretend-bank.local/bank-transfer"), h("h4", null, "Transfer money"),
      h("p", { class: "small" }, "From account: 1001-5520 (balance $8,940)"), field("To account", to), field("Amount ($)", amt), h("button", { type: "submit", class: "btn" }, "Send transfer"), msg);
    f.addEventListener("submit", (e) => { e.preventDefault(); msg.className = "bad"; msg.textContent = `Transfer of $${Number(amt.value) || 0} "completed", and nobody logged in. The page never checked who you are. That's broken access control, and hiding the page didn't help. (Nothing real happened: this pretend bank exists only in this page.)`; });
    page.replaceChildren(f); page.hidden = false; to.focus();
  };
  el.append(kindBadge("illustration"), h("p", { class: "small" }, "The 'server' is a small table inside this page; no requests leave your browser. A real tool (gobuster, ffuf) does the same thing over the network, and only against sites you have permission to test."), form, log, found, page);
};

export const mountSiem: LabMount = (el) => {
  const filter = select([["", "All sources"], ...[...new Set(SIEM_EVENTS.map((e) => e.src))].map((s) => [s, s] as [string, string])], "");
  const events = h("div", null);
  const renderEvents = () => {
    const list = SIEM_EVENTS.filter((e) => !filter.value || e.src === filter.value);
    events.replaceChildren(table(["Time", "Source IP", "User", "Event", "Result"], list.map((e) => [e.time, h("code", null, e.src), e.user, e.event, h("span", { class: e.result === "fail" ? "bad" : e.result === "success" ? "ok" : "" }, e.result)]), `${list.length} log events`));
  };
  filter.addEventListener("change", renderEvents);
  const alerts = h("ol", { class: "alerts" }, SIEM_ALERTS.map((a) => {
    const fb = h("p", { class: "small", "aria-live": "polite" });
    const verdict = (real: boolean) => { const ok = real === a.real; fb.className = ok ? "small ok" : "small bad"; fb.textContent = ok ? `✓ ${a.why}` : "✗ Look at the events for this source again (use the filter)."; };
    return h("li", { class: "alert-row" }, h("p", null, h("strong", null, a.title), " · source ", h("code", null, a.src)),
      h("div", { class: "row" }, h("button", { type: "button", class: "btn", onclick: (() => verdict(false)) as EventListener }, "False positive"), h("button", { type: "button", class: "btn", onclick: (() => verdict(true)) as EventListener }, "True positive: escalate")), fb);
  }));
  const ip = h("input", { type: "text", autocomplete: "off", spellcheck: "false", inputmode: "decimal", placeholder: "IP address to block" });
  const blockMsg = h("p", { role: "status", "aria-live": "polite" });
  const block = h("form", { class: "lab-form" }, field("Block an IP on the firewall", ip), h("button", { type: "submit", class: "btn btn-primary" }, "Block"), blockMsg);
  block.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = ip.value.trim();
    const real = SIEM_ALERTS.find((a) => a.real)!;
    if (v === real.src) { blockMsg.className = "ok"; blockMsg.textContent = `Blocked ${v}. Incident escalated: next steps are resetting jsmith's password, stopping the transfer and checking what else that IP touched.`; }
    else if (SIEM_ALERTS.some((a) => a.src === v)) { blockMsg.className = "bad"; blockMsg.textContent = `${v} is one of ours (an internal address). Blocking it would break legitimate work. Check which alert is the real attack.`; }
    else { blockMsg.className = "bad"; blockMsg.textContent = v ? `${v} doesn't appear in the logs.` : "Enter an IP address from the logs."; }
  });
  el.append(kindBadge("illustration"), h("p", { class: "small" }, "Made-up events from a pretend bank. Triage each alert, then block the attacker."),
    h("p", { class: "label" }, "Alerts"), alerts, h("p", { class: "label" }, "Log search"), field("Filter by source IP", filter), events, block);
  renderEvents();
};

export const mountIdor: LabMount = (el) => {
  const id = h("input", { type: "text", value: "1043", inputmode: "numeric", autocomplete: "off" });
  const fixed = h("input", { type: "checkbox", id: "idor-fix" });
  const out = h("div", { class: "lab-result", "aria-live": "polite" });
  const f = h("form", { class: "lab-form" }, h("p", { class: "small" }, "Logged in as ", h("strong", null, "learner"), " · pretend-shop.local"),
    h("div", { class: "grid-url" }, h("div", { class: "field" }, h("span", { class: "label" }, "Request"), h("code", null, "GET /api/orders/")), field("Order ID", id)),
    h("div", { class: "row" }, h("button", { type: "submit", class: "btn btn-primary" }, "Send request")),
    h("div", { class: "row" }, fixed, h("label", { for: "idor-fix" }, "Apply the fix (server checks the order belongs to you)")));
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    const r = getOrder(id.value, "learner", fixed.checked);
    out.replaceChildren(h("pre", null, `GET /api/orders/${id.value.trim().slice(0, 12)} HTTP/1.1\nHost: pretend-shop.local\nCookie: session=learner-session\n\nHTTP/1.1 ${r.status} ${({ 200: "OK", 400: "Bad Request", 403: "Forbidden", 404: "Not Found" } as Record<number, string>)[r.status]}\nContent-Type: application/json\n\n${JSON.stringify(r.body, null, 2)}`),
      r.status === 200 && (r.body as { customer: string }).customer !== "learner" ? h("p", { class: "bad" }, "⚠ This order isn't yours: IDOR! The server trusted the ID in the URL without checking ownership.") : "",
      r.status === 403 ? h("p", { class: "ok" }, "The fix works: the server checks ownership and refuses.") : "");
  });
  fixed.addEventListener("change", () => f.requestSubmit());
  el.append(kindBadge("illustration"), h("p", { class: "small" }, "A pretend shop API running inside this page with made-up customers. Change the ID and send again."), f, out);
  f.requestSubmit();
};

/** Only harmless formatting survives on the "unsafe" side: no scripts, handlers, styles, forms or images. */
const DEMO_TAGS = ["b", "i", "u", "em", "strong", "h1", "h2", "h3", "p", "a", "mark", "s", "big", "small", "br", "ul", "li"];

export const mountHtmlInjection: LabMount = (el) => {
  const input = h("input", { type: "text", value: "<u>test</u>", autocomplete: "off", spellcheck: "false", autocapitalize: "off" });
  const unsafe = h("div", { class: "preview unsafe", "aria-live": "polite" });
  const safe = h("div", { class: "preview safe", "aria-live": "polite" });
  const source = h("code", { class: "wrap" });
  const render = () => {
    const v = input.value.slice(0, 500);
    unsafe.replaceChildren(document.createTextNode("Welcome, "));
    const frag = DOMPurify.sanitize(v, { ALLOWED_TAGS: DEMO_TAGS, ALLOWED_ATTR: ["href"], RETURN_DOM_FRAGMENT: true });
    frag.querySelectorAll("a").forEach((a) => { a.setAttribute("rel", "noopener noreferrer"); a.setAttribute("target", "_blank"); if (!/^https:\/\//i.test(a.getAttribute("href") ?? "")) a.removeAttribute("href"); });
    unsafe.append(frag, "!");
    safe.textContent = `Welcome, ${v}!`;
    source.textContent = `Welcome, ${escapeHtml(v)}!`;
  };
  input.addEventListener("input", render);
  const chips = h("div", { class: "chips", role: "group", "aria-label": "Examples" }, ["<u>test</u>", "<h1>HACKED</h1>", "<b>Admin</b> <i>says</i> hi", '<a href="https://example.com">Click to verify your account</a>', "<img src=x onerror=alert(1)>"]
    .map((x) => h("button", { type: "button", class: "chip", onclick: (() => { input.value = x; render(); }) as EventListener }, x)));
  el.append(kindBadge("illustration"), field("Your name (as a website would ask)", input), chips,
    h("div", { class: "grid-2" }, h("div", null, h("p", { class: "label" }, "❌ Unsafe: input treated as HTML"), unsafe), h("div", null, h("p", { class: "label" }, "✅ Safe: input escaped, shown as text"), safe)),
    h("p", { class: "label" }, "What the safe page actually sends (escaped HTML)"), h("p", null, source),
    h("p", { class: "small faint" }, "For your safety the 'unsafe' side still strips scripts, event handlers (like onerror), images and styles, so the last example does nothing here. On a truly vulnerable site it would run JavaScript: that's cross-site scripting (XSS)."));
  render();
};
