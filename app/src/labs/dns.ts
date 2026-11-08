import { lookup, RECORD_TYPES, RESOLVERS, type RecordType, type ResolverId } from "../lib/net/dns";
import { field, h, kindBadge, select, table } from "../ui/dom";
import type { LabMount } from "./index";

const EXPLAIN: Partial<Record<RecordType, string>> = {
  A: "IPv4 address(es) for the name.", AAAA: "IPv6 address(es).", CNAME: "This name is an alias for another name.",
  MX: "Mail servers: the number is the priority (lower is tried first).", TXT: "Free text, often SPF/DMARC email-security policies or ownership proofs.",
  NS: "The authoritative name servers for the domain.", SOA: "Start of Authority: the primary name server, admin contact and timers for the zone.",
  PTR: "Reverse lookup: the name for an IP (query names like 1.1.1.1.in-addr.arpa).", CAA: "Which certificate authorities may issue HTTPS certificates for the domain.",
};

export const mountDns: LabMount = (el) => {
  const name = h("input", { type: "text", value: "www.github.com", autocomplete: "off", autocapitalize: "off", spellcheck: "false", inputmode: "url" });
  const type = select(Object.keys(RECORD_TYPES), "CNAME");
  const resolver = select(Object.entries(RESOLVERS).map(([k, v]) => [k, v.label] as [string, string]), "cloudflare");
  const go = h("button", { type: "submit", class: "btn btn-primary" }, "Look up");
  const status = h("p", { class: "status", role: "status", "aria-live": "polite" });
  const result = h("div", { class: "lab-result" });
  const form = h("form", { class: "lab-form grid-3" }, field("Domain name", name), field("Record type", type), field("Resolver", resolver), h("div", { class: "row" }, go));
  const examples = h("div", { class: "chips", role: "group", "aria-label": "Examples" },
    ([["www.github.com", "CNAME"], ["gmail.com", "MX"], ["dns.google", "A"], ["_dmarc.google.com", "TXT"], ["one.one.one.one", "AAAA"], ["example.com", "NS"]] as [string, RecordType][])
      .map(([n, t]) => h("button", { type: "button", class: "chip", onclick: (() => { name.value = n; type.value = t; form.requestSubmit(); }) as EventListener }, `${n} ${t}`)));

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    go.disabled = true; status.textContent = "Asking the resolver…"; result.replaceChildren();
    try {
      const r = await lookup(name.value, type.value as RecordType, resolver.value as ResolverId);
      const cmd = `nslookup -type=${r.type} ${r.name}   or   dig ${r.name} ${r.type}`;
      status.textContent = `${r.status} · ${r.answers.length} answer${r.answers.length === 1 ? "" : "s"} · ${r.ms} ms via ${RESOLVERS[r.resolver].label}`;
      const kids: HTMLElement[] = [];
      if (r.status === "NXDOMAIN") kids.push(h("p", { class: "bad" }, "NXDOMAIN: this name doesn't exist."));
      else if (!r.answers.length) kids.push(h("p", null, `The name exists but has no ${r.type} records.`, r.authority.length ? ` (The resolver returned the zone's SOA record instead.)` : ""));
      if (r.answers.length) kids.push(table(["Name", "Type", "TTL (s)", "Value"], r.answers.map((a) => [a.name, a.type, String(a.ttl), h("code", null, a.data)]), `${r.type} records for ${r.name}`));
      if (EXPLAIN[r.type]) kids.push(h("p", { class: "small" }, h("strong", null, r.type + ": "), EXPLAIN[r.type]!));
      kids.push(h("p", { class: "small muted" }, "DNSSEC validated by resolver: ", r.ad ? "yes" : "no", ". Same lookup on a command line: ", h("code", null, cmd)));
      kids.push(h("details", { class: "small" }, h("summary", null, "Show the real HTTPS request that was sent"), h("code", { class: "wrap" }, "GET " + r.url)));
      result.replaceChildren(...kids);
    } catch (err) {
      status.textContent = "";
      result.replaceChildren(h("p", { class: "bad", role: "alert" }, (err as Error).message));
    } finally { go.disabled = false; }
  });
  el.append(kindBadge("real"), form, examples, status, result,
    h("p", { class: "small faint" }, "Queries go directly from your browser to the resolver you pick, over encrypted DNS-over-HTTPS. Results are live and can change over time."));
};
