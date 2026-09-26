import { h, kindBadge } from "../ui/dom";
import type { LabMount } from "./index";

interface Layer { n: number; name: string; pdu: string; job: string; examples: string; devices: string; header: string }
export const LAYERS: Layer[] = [
  { n: 7, name: "Application", pdu: "Data", job: "Where network-aware programs and protocols give users services: fetching web pages, sending email, looking up names.", examples: "HTTP/HTTPS, DNS, SMTP, FTP, SSH", devices: "Your browser and apps (the protocols, not the apps' buttons)", header: "HTTP request: GET / HTTP/1.1, Host: example.com" },
  { n: 6, name: "Presentation", pdu: "Data", job: "Translates data into a standard format: character encoding, compression and encryption/decryption.", examples: "TLS encryption, UTF-8, JPEG, gzip", devices: "Software on the endpoints", header: "TLS encrypts the HTTP data" },
  { n: 5, name: "Session", pdu: "Data", job: "Opens, manages and closes the conversation (session) between two programs, and can resume it.", examples: "Session setup, RPC, NetBIOS", devices: "Software on the endpoints", header: "A session between browser and server is kept open" },
  { n: 4, name: "Transport", pdu: "Segment (TCP) / Datagram (UDP)", job: "Delivers data between programs using port numbers. TCP is reliable (handshake, ordering, retransmission); UDP is fast without guarantees.", examples: "TCP, UDP", devices: "Firewalls that filter by port", header: "TCP header: source port 51514 → destination port 443" },
  { n: 3, name: "Network", pdu: "Packet", job: "Logical addressing and routing: chooses the path across networks using IP addresses.", examples: "IPv4, IPv6, ICMP (ping)", devices: "Routers", header: "IP header: 192.168.1.25 → 93.184.215.14, TTL 64" },
  { n: 2, name: "Data Link", pdu: "Frame", job: "Delivers frames on the local network using MAC addresses, and checks for transmission errors.", examples: "Ethernet, Wi-Fi (802.11), ARP", devices: "Switches, network cards", header: "Ethernet header: MAC 3c:22:fb:… → router MAC a4:5e:60:…" },
  { n: 1, name: "Physical", pdu: "Bits", job: "Moves raw bits as electrical signals, light or radio waves over cables and air.", examples: "Copper Ethernet cable, fibre, Wi-Fi radio", devices: "Cables, hubs, repeaters", header: "Bits on the wire: 10110010 01101…" },
];

const QUIZ: [string, number][] = [
  ["A router chooses the best path using IP addresses.", 3], ["A switch forwards a frame to the right port using a MAC address.", 2],
  ["Data is encrypted with TLS before it's sent.", 6], ["TCP makes sure lost segments are re-sent.", 4], ["Your browser sends an HTTP GET request.", 7],
  ["A fibre cable carries pulses of light.", 1], ["A conversation between two programs is set up and later closed.", 5], ["A firewall blocks traffic to port 3389.", 4],
  ["ARP asks which MAC address owns an IP.", 2], ["A DNS query asks for a website's IP address.", 7], ["A packet's TTL is decreased at each router hop.", 3],
  ["Text is converted to UTF-8 bytes.", 6],
];

export const mountOsi: LabMount = (el) => {
  const tabs = h("div", { class: "tabs", role: "tablist", "aria-label": "OSI lab" });
  const panels = h("div", null);
  const mk = (id: string, label: string, panel: HTMLElement) => {
    const tab = h("button", { type: "button", role: "tab", id: `osi-tab-${id}`, "aria-controls": `osi-panel-${id}`, class: "tab" }, label);
    panel.id = `osi-panel-${id}`; panel.setAttribute("role", "tabpanel"); panel.setAttribute("aria-labelledby", tab.id);
    tab.addEventListener("click", () => select(id));
    tab.addEventListener("keydown", (e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { const ids = ["layers", "encap", "quiz"]; const i = (ids.indexOf(id) + (e.key === "ArrowRight" ? 1 : 2)) % 3; select(ids[i]); (tabs.querySelector(`#osi-tab-${ids[i]}`) as HTMLElement).focus(); } });
    tabs.append(tab); panels.append(panel);
  };
  const select = (id: string) => {
    tabs.querySelectorAll("[role=tab]").forEach((t) => { const on = t.id === `osi-tab-${id}`; t.setAttribute("aria-selected", String(on)); t.setAttribute("tabindex", on ? "0" : "-1"); });
    panels.querySelectorAll("[role=tabpanel]").forEach((p) => ((p as HTMLElement).hidden = p.id !== `osi-panel-${id}`));
  };

  // 1. Layers: accordion list.
  const layers = h("div", { class: "ruled" }, LAYERS.map((l) => h("details", { class: "layer" },
    h("summary", null, h("span", { class: "layer-n" }, `Layer ${l.n}`), " ", l.name),
    h("p", null, l.job), h("p", { class: "small" }, h("strong", null, "Unit of data: "), l.pdu), h("p", { class: "small" }, h("strong", null, "Examples: "), l.examples), h("p", { class: "small" }, h("strong", null, "Where you'll meet it: "), l.devices))));

  // 2. Encapsulation stepper.
  let step = 0;
  const stack = h("ol", { class: "encap", reversed: true });
  const caption = h("p", { class: "status", role: "status", "aria-live": "polite" });
  const renderEncap = () => {
    stack.replaceChildren(...LAYERS.slice(0, step + 1).map((l) => h("li", { class: "encap-row" }, h("strong", null, `L${l.n} ${l.name}: `), l.header)));
    caption.textContent = step < 6 ? `Step ${step + 1} of 7: layer ${LAYERS[step].n} adds its part. Press Next to go down a layer.` : "Done: the bits leave on the wire. The receiver unwraps the layers in reverse (decapsulation).";
  };
  const encap = h("div", null, h("p", null, "Sending a web request: each layer wraps the data from the layer above with its own information (encapsulation)."), stack, caption,
    h("div", { class: "row" },
      h("button", { type: "button", class: "btn", onclick: (() => { step = Math.max(0, step - 1); renderEncap(); }) as EventListener }, "Back"),
      h("button", { type: "button", class: "btn btn-primary", onclick: (() => { step = Math.min(6, step + 1); renderEncap(); }) as EventListener }, "Next"),
      h("button", { type: "button", class: "btn btn-quiet", onclick: (() => { step = 0; renderEncap(); }) as EventListener }, "Restart")));

  // 3. Quiz: which layer?
  let qi = 0, score = 0, answered = 0;
  const order = [...QUIZ].sort(() => Math.random() - 0.5);
  const qText = h("p", { class: "q-prompt" });
  const qFb = h("p", { class: "feedback", role: "status", "aria-live": "polite" });
  const qScore = h("p", { class: "small muted" });
  const btns = h("div", { class: "layer-btns", role: "group", "aria-label": "Choose a layer" }, LAYERS.map((l) => h("button", { type: "button", class: "btn", onclick: (() => {
    const [text, ans] = order[qi];
    answered++;
    if (l.n === ans) { score++; qFb.className = "feedback ok"; qFb.textContent = `✓ Layer ${ans} (${LAYERS[7 - ans].name}).`; }
    else { qFb.className = "feedback bad"; qFb.textContent = `✗ Not layer ${l.n}. "${text}" happens at layer ${ans} (${LAYERS[7 - ans].name}).`; }
    qi = (qi + 1) % order.length; renderQ();
  }) as EventListener }, `${l.n} ${l.name}`)));
  const renderQ = () => { qText.textContent = `Which layer? ${order[qi][0]}`; qScore.textContent = `Score: ${score} / ${answered}`; };
  const quiz = h("div", null, qText, btns, qFb, qScore);

  mk("layers", "Layers", layers); mk("encap", "Encapsulation", encap); mk("quiz", "Quiz", quiz);
  el.append(kindBadge("illustration"), h("p", { class: "small" }, "Memory aid, top to bottom (7→1): ", h("em", null, "All People Seem To Need Data Processing"), "."), tabs, panels);
  select("layers"); renderEncap(); renderQ();
};
