import { ALLOWED_HOSTS, buildRequest, HTTP_METHODS, PRESETS, rawRequestPreview, sendRequest, statusMeaning } from "../lib/net/http";
import { field, h, kindBadge, select, table } from "../ui/dom";
import type { LabMount } from "./index";

function pretty(body: string, headers: [string, string][]) {
  const ct = headers.find(([k]) => k === "content-type")?.[1] ?? "";
  if (ct.includes("json") || /^\s*[[{]/.test(body)) { try { return JSON.stringify(JSON.parse(body), null, 2); } catch { /* not JSON */ } }
  return body;
}

export const mountHttp: LabMount = (el) => {
  const method = select([...HTTP_METHODS], "GET");
  const url = h("input", { type: "url", value: PRESETS[0].url, autocomplete: "off", spellcheck: "false", inputmode: "url" });
  const headerRows = h("div", { class: "header-rows" });
  const body = h("textarea", { rows: 3, class: "mono", spellcheck: "false", placeholder: '{"key": "value"}' });
  const status = h("p", { class: "status", role: "status", "aria-live": "polite" });
  const result = h("div", { class: "lab-result" });
  const preview = h("pre", { class: "raw", "aria-label": "Raw request preview" });

  const addHeader = (k = "", v = "") => {
    const kI = h("input", { type: "text", value: k, placeholder: "Header name", "aria-label": "Header name", autocomplete: "off", spellcheck: "false" });
    const vI = h("input", { type: "text", value: v, placeholder: "Value", "aria-label": "Header value", autocomplete: "off", spellcheck: "false" });
    const row = h("div", { class: "header-row" }, kI, vI, h("button", { type: "button", class: "btn btn-quiet", "aria-label": "Remove header", onclick: (() => { row.remove(); updatePreview(); }) as EventListener }, "✕"));
    kI.addEventListener("input", updatePreview); vI.addEventListener("input", updatePreview);
    headerRows.append(row);
  };
  const headers = (): [string, string][] => [...headerRows.querySelectorAll(".header-row")].map((r) => { const [k, v] = r.querySelectorAll("input"); return [k.value, v.value] as [string, string]; });
  function updatePreview() {
    const r = buildRequest(method.value, url.value, headers(), body.value);
    preview.textContent = "error" in r ? `(${r.error})` : rawRequestPreview(r);
  }
  [method, url, body].forEach((x) => x.addEventListener("input", updatePreview));

  const presets = h("div", { class: "chips", role: "group", "aria-label": "Presets" }, PRESETS.map((p) => h("button", { type: "button", class: "chip", onclick: (() => {
    method.value = p.method; url.value = p.url; body.value = p.body ?? ""; headerRows.replaceChildren(); (p.headers ?? []).forEach(([k, v]) => addHeader(k, v)); updatePreview(); result.replaceChildren(); status.textContent = `Preset loaded: ${p.label}. Press Send.`;
  }) as EventListener }, p.label)));

  const send = h("button", { type: "submit", class: "btn btn-primary" }, "Send");
  const form = h("form", { class: "lab-form" },
    h("div", { class: "grid-url" }, field("Method", method), field("URL", url)),
    h("p", { class: "label" }, "Request headers"), headerRows,
    h("button", { type: "button", class: "btn btn-quiet", onclick: (() => addHeader()) as EventListener }, "+ Add header"),
    field("Body (POST/PUT/PATCH)", body), h("div", { class: "row" }, send));

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const r = buildRequest(method.value, url.value, headers(), body.value);
    if ("error" in r) { status.textContent = ""; result.replaceChildren(h("p", { class: "bad", role: "alert" }, r.error)); return; }
    send.disabled = true; status.textContent = `Sending ${r.method} to ${r.url.host}…`; result.replaceChildren();
    const warn = r.warnings.map((w) => h("li", null, w));
    try {
      const res = await sendRequest(r);
      status.textContent = `${res.status} ${res.statusText || ""} in ${res.ms} ms`;
      result.replaceChildren(
        warn.length ? h("ul", { class: "small warn-list" }, warn) : "",
        h("p", { class: "status-line" }, h("strong", { class: res.ok ? "ok" : "bad" }, `${res.status} ${res.statusText}`), " — ", statusMeaning(res.status)),
        res.redirected ? h("p", { class: "small" }, `The browser followed a redirect to ${res.url}`) : "",
        h("p", { class: "label" }, `Response headers the browser let this page read (${res.headers.length})`),
        table(["Header", "Value"], res.headers.map(([k, v]) => [h("code", null, k), v]), "Response headers"),
        h("p", { class: "small faint" }, "Browsers only expose a few 'safe' response headers to web pages unless the server lists more in Access-Control-Expose-Headers. curl or Burp Suite would show all of them."),
        h("p", { class: "label" }, "Response body" + (res.truncated ? " (first 20,000 characters)" : "")),
        h("pre", { class: "body", tabindex: 0 }, pretty(res.body, res.headers) || "(empty body)"));
    } catch (err) {
      status.textContent = "";
      result.replaceChildren(warn.length ? h("ul", { class: "small warn-list" }, warn) : "", h("p", { class: "bad", role: "alert" }, (err as Error).message));
    } finally { send.disabled = false; }
  });

  el.append(kindBadge("real"),
    h("p", { class: "small" }, "Sends real requests with fetch() to an allow-list of test servers: ", Object.keys(ALLOWED_HOSTS).map((k, i) => [i ? ", " : "", h("code", null, k)])),
    presets, form, h("details", null, h("summary", null, "Raw request preview (approximate)"), preview,
      h("p", { class: "small faint" }, "The browser adds its own headers too (User-Agent, Accept-Encoding, Origin…), and it may send an OPTIONS preflight first.")),
    status, result,
    h("details", { class: "small" }, h("summary", null, "Honest limitations: what CORS means here"),
      h("p", null, "A web page may only read a response from another site if that site allows it with an Access-Control-Allow-Origin header. The browser also refuses to let pages set some headers (Host, Cookie, User-Agent, Origin). No cookies or credentials are ever sent. That's why this builder can only talk to CORS-friendly servers, and why the 'Blocked by CORS' preset fails even though example.com is online.")));
  updatePreview();
};
