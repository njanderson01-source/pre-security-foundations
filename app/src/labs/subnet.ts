import { parseCidr, parseIPv4, sameSubnet, subnetInfo, formatIPv4 } from "../lib/net/subnet";
import { field, h, kindBadge, table } from "../ui/dom";
import type { LabMount } from "./index";

export const mountSubnet: LabMount = (el) => {
  const cidr = h("input", { type: "text", value: "192.168.1.25/24", autocomplete: "off", spellcheck: "false", inputmode: "decimal" });
  const out = h("div", { class: "lab-result", "aria-live": "polite" });
  const calc = () => {
    const p = parseCidr(cidr.value);
    if ("error" in p) { out.replaceChildren(h("p", { class: "bad", role: "alert" }, p.error)); return; }
    const i = subnetInfo(p.ip, p.prefix);
    out.replaceChildren(
      table(["Property", "Value"], [
        ["IP address", i.ip], ["Prefix / subnet mask", `/${i.prefix} = ${i.mask}`], ["Network address", i.network],
        ["Broadcast address", i.broadcast ?? "none (/31 and /32 have no broadcast)"],
        ["Usable host range", i.firstHost && i.lastHost ? `${i.firstHost} – ${i.lastHost}` : "—"],
        ["Total addresses", i.totalAddresses.toLocaleString("en-US")], ["Usable hosts", i.usableHosts.toLocaleString("en-US")],
        ["Wildcard mask", i.wildcard], ["Class (historic)", i.ipClass], ["Scope", i.scope],
      ], "Subnet details"),
      h("p", { class: "label" }, "Binary view (network bits | host bits)"),
      h("pre", { class: "binary" }, [["IP     ", i.binary.ip], ["Mask   ", i.binary.mask], ["Network", i.binary.network]].map(([l, b]) => `${l}  ${splitBits(b, i.prefix)}\n`).join("")),
      h("p", { class: "small muted" }, `The first ${i.prefix} bits are the network part; the remaining ${32 - i.prefix} bits number the hosts (2^${32 - i.prefix} = ${i.totalAddresses.toLocaleString("en-US")} addresses).`));
  };
  const f1 = h("form", { class: "lab-form" }, field("IPv4 address with prefix (CIDR)", cidr, "Examples: 10.0.0.200/26, 172.16.5.4/20, 192.168.1.25/24"), h("button", { type: "submit", class: "btn btn-primary" }, "Calculate"));
  f1.addEventListener("submit", (e) => { e.preventDefault(); calc(); });

  // Same subnet? (Does traffic go direct, or via the default gateway?)
  const a = h("input", { type: "text", value: "192.168.1.25/24", autocomplete: "off", spellcheck: "false", inputmode: "decimal" });
  const b = h("input", { type: "text", value: "192.168.2.10", autocomplete: "off", spellcheck: "false", inputmode: "decimal" });
  const out2 = h("div", { class: "lab-result", "aria-live": "polite" });
  const f2 = h("form", { class: "lab-form grid-2" }, field("Your device (IP/prefix)", a), field("Destination IP", b), h("div", { class: "row" }, h("button", { type: "submit", class: "btn" }, "Check route")));
  f2.addEventListener("submit", (e) => {
    e.preventDefault();
    const pa = parseCidr(a.value), ip = parseIPv4(b.value.trim());
    if ("error" in pa) { out2.replaceChildren(h("p", { class: "bad", role: "alert" }, pa.error)); return; }
    if (ip === null) { out2.replaceChildren(h("p", { class: "bad", role: "alert" }, "The destination must be a plain IPv4 address like 192.168.1.200.")); return; }
    const same = sameSubnet(pa.ip, ip, pa.prefix);
    const net = subnetInfo(pa.ip, pa.prefix).network;
    out2.replaceChildren(h("p", { class: same ? "ok" : "warn" }, same
      ? `${formatIPv4(ip)} is inside ${net}/${pa.prefix}: same subnet. The device finds its MAC address with ARP and sends the frame directly.`
      : `${formatIPv4(ip)} is outside ${net}/${pa.prefix}: different network. The device sends the frame to its default gateway (router), which routes it onward.`));
  });
  el.append(kindBadge("real"), f1, out, h("h4", null, "Same subnet or via the gateway?"), f2, out2);
  calc();
};

function splitBits(bits: string, prefix: number) {
  const flat = bits.replace(/\./g, "");
  const net = flat.slice(0, prefix), host = flat.slice(prefix);
  const dotted = (s: string, offset: number) => s.split("").map((c, i) => ((i + offset) % 8 === 0 && i + offset !== 0 ? "." : "") + c).join("");
  return dotted(net, 0) + " | " + dotted(host, prefix).replace(/^\./, "");
}
