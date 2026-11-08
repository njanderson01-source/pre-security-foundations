import { field, h, kindBadge } from "../ui/dom";
import type { LabMount } from "./index";

export interface SeqStep { from: string; to: string; label: string; detail: string; broadcast?: boolean }
export interface Seq { title: string; actors: string[]; steps: (p: { x: number; y: number }) => SeqStep[]; params?: boolean }

export const SEQS: Record<string, Seq> = {
  "seq-client-server": {
    title: "A browser asks a web server for a page", actors: ["Browser (client)", "Web server"],
    steps: () => [
      { from: "Browser (client)", to: "Web server", label: "Connect to port 443", detail: "The client starts the conversation. It already knows the server's IP address (from DNS) and opens a TCP connection to port 443 (HTTPS)." },
      { from: "Browser (client)", to: "Web server", label: "GET /books/42 HTTP/1.1", detail: "The request says what the client wants, following the HTTP protocol: method GET, path /books/42, plus headers like Host and User-Agent." },
      { from: "Web server", to: "Web server", label: "Look it up", detail: "The server runs its back-end code, perhaps asks a database for book 42, and builds a response." },
      { from: "Web server", to: "Browser (client)", label: "HTTP/1.1 200 OK + HTML", detail: "The response has a status code (200 means success), headers such as Content-Type: text/html, and the body (the page)." },
      { from: "Browser (client)", to: "Web server", label: "GET /style.css, /cover.jpg …", detail: "The page references more files, so the client sends more requests. One server answers thousands of clients like this." },
    ],
  },
  "seq-arp": {
    title: "ARP: who has 192.168.1.1?", actors: ["Laptop 192.168.1.25", "Everyone on the LAN", "Router 192.168.1.1"],
    steps: () => [
      { from: "Laptop 192.168.1.25", to: "Laptop 192.168.1.25", label: "Check ARP cache", detail: "The laptop wants to send to 192.168.1.1 but has no MAC address for it in its ARP cache." },
      { from: "Laptop 192.168.1.25", to: "Everyone on the LAN", label: "ARP request (broadcast): Who has 192.168.1.1? Tell 192.168.1.25", detail: "Sent to the broadcast MAC ff:ff:ff:ff:ff:ff, so every device on the local network receives it.", broadcast: true },
      { from: "Router 192.168.1.1", to: "Laptop 192.168.1.25", label: "ARP reply: 192.168.1.1 is at a4:5e:60:c2:19:0b", detail: "Only the owner of that IP answers, directly (unicast) to the laptop." },
      { from: "Laptop 192.168.1.25", to: "Laptop 192.168.1.25", label: "Save in ARP cache", detail: "The laptop stores the IP→MAC pair for a while and can now build Ethernet frames addressed to the router. (ARP has no authentication, which is what ARP spoofing attacks abuse.)" },
    ],
  },
  "seq-dhcp": {
    title: "DHCP: getting an address (DORA)", actors: ["New phone", "DHCP server (router)"],
    steps: () => [
      { from: "New phone", to: "DHCP server (router)", label: "DHCP Discover (broadcast)", detail: "The phone has no IP yet, so it broadcasts: is there a DHCP server here?", broadcast: true },
      { from: "DHCP server (router)", to: "New phone", label: "DHCP Offer: 192.168.1.42", detail: "The server offers a free address plus settings: subnet mask 255.255.255.0, default gateway 192.168.1.1, DNS server, and a lease time." },
      { from: "New phone", to: "DHCP server (router)", label: "DHCP Request: I'd like 192.168.1.42", detail: "The phone formally asks for the offered address (other servers that made offers learn they weren't chosen)." },
      { from: "DHCP server (router)", to: "New phone", label: "DHCP ACK", detail: "The server confirms. The phone configures 192.168.1.42 and must renew before the lease expires." },
    ],
  },
  "seq-tcp": {
    title: "TCP: handshake, data and a graceful close", actors: ["Client", "Server"], params: true,
    steps: ({ x, y }) => [
      { from: "Client", to: "Server", label: `SYN  seq=${x}`, detail: `The client picks a random initial sequence number (${x}) and asks to connect.` },
      { from: "Server", to: "Client", label: `SYN/ACK  seq=${y} ack=${x + 1}`, detail: `The server acknowledges by expecting the next number (${x} + 1 = ${x + 1}) and sends its own initial number ${y}.` },
      { from: "Client", to: "Server", label: `ACK  seq=${x + 1} ack=${y + 1}`, detail: `The client acknowledges the server's number (${y} + 1). The connection is established.` },
      { from: "Client", to: "Server", label: `Data (100 bytes)  seq=${x + 1}`, detail: `Data flows. Each byte is numbered, so the server can put segments in order and spot gaps.` },
      { from: "Server", to: "Client", label: `ACK  ack=${x + 101}`, detail: `The server confirms it received everything up to byte ${x + 100}, so it expects ${x + 101} next. Anything unacknowledged gets re-sent.` },
      { from: "Client", to: "Server", label: "FIN", detail: "The client has finished sending and asks to close its direction." },
      { from: "Server", to: "Client", label: "ACK, then FIN", detail: "The server acknowledges, then closes its own direction with FIN." },
      { from: "Client", to: "Server", label: "ACK", detail: "The final acknowledgement: graceful close. (An RST flag would instead abort the connection immediately.)" },
    ],
  },
  "seq-lan": {
    title: "From a laptop on the LAN to a website", actors: ["Laptop 192.168.1.25", "Switch", "Router (NAT) 203.0.113.7", "Web server 93.184.215.14"],
    steps: () => [
      { from: "Laptop 192.168.1.25", to: "Switch", label: "Frame to the router's MAC", detail: "93.184.215.14 is outside 192.168.1.0/24, so the laptop addresses the Ethernet frame to its default gateway's MAC (found with ARP). The IP packet inside is still addressed to 93.184.215.14." },
      { from: "Switch", to: "Router (NAT) 203.0.113.7", label: "Forward by MAC address", detail: "The switch (layer 2) looks up which port the router's MAC is on and forwards the frame only there." },
      { from: "Router (NAT) 203.0.113.7", to: "Web server 93.184.215.14", label: "NAT: source 192.168.1.25 → 203.0.113.7", detail: "Private addresses can't be used on the internet, so the router swaps the private source IP for its public one and remembers the mapping. Then it routes the packet (layer 3) toward the destination." },
      { from: "Web server 93.184.215.14", to: "Router (NAT) 203.0.113.7", label: "Reply to 203.0.113.7", detail: "The server only ever sees the router's public address." },
      { from: "Router (NAT) 203.0.113.7", to: "Laptop 192.168.1.25", label: "NAT back: destination → 192.168.1.25", detail: "The router looks up its translation table and forwards the reply to the laptop through the switch. Unsolicited traffic from outside has no mapping, which is why NAT also acts as a basic barrier." },
    ],
  },
  "seq-dns": {
    title: "Resolving www.example.com", actors: ["Your device", "Recursive resolver", "Root server", ".com TLD server", "Authoritative server"],
    steps: () => [
      { from: "Your device", to: "Your device", label: "Check local cache", detail: "The OS and browser check whether they looked this name up recently and its TTL hasn't expired." },
      { from: "Your device", to: "Recursive resolver", label: "What is www.example.com?", detail: "Cache miss: ask the configured resolver (your ISP's, or a public one like 1.1.1.1). It checks its own cache too." },
      { from: "Recursive resolver", to: "Root server", label: "www.example.com?", detail: "The root doesn't know, but refers the resolver to the .com TLD servers." },
      { from: "Recursive resolver", to: ".com TLD server", label: "www.example.com?", detail: "The TLD server refers the resolver to example.com's authoritative name servers (from its NS records)." },
      { from: "Recursive resolver", to: "Authoritative server", label: "www.example.com?", detail: "The authoritative server holds the zone's records and answers: A 93.184.215.14, TTL 3600 (for example)." },
      { from: "Recursive resolver", to: "Your device", label: "Answer: 93.184.215.14", detail: "The resolver returns the answer and caches it for the TTL, so the next person gets it instantly." },
    ],
  },
  "seq-web": {
    title: "Typing https://shop.example.com and pressing Enter", actors: ["Browser", "DNS resolver", "Web server"],
    steps: () => [
      { from: "Browser", to: "DNS resolver", label: "1. DNS: shop.example.com → IP", detail: "No IP, no connection: the name is resolved first (cache → resolver → root → TLD → authoritative)." },
      { from: "Browser", to: "Web server", label: "2. TCP handshake to port 443", detail: "SYN, SYN/ACK, ACK: a reliable connection is set up. Packets are routed across the internet by IP." },
      { from: "Browser", to: "Web server", label: "3. TLS handshake", detail: "The server proves its identity with a certificate; the two sides agree a symmetric session key. From now on everything is encrypted." },
      { from: "Browser", to: "Web server", label: "4. HTTP request: GET / (Host: shop.example.com)", detail: "The Host header tells the server which website (virtual host) you want." },
      { from: "Web server", to: "Web server", label: "5. Server-side work", detail: "Maybe via a load balancer and WAF; back-end code runs and may query a database." },
      { from: "Web server", to: "Browser", label: "6. HTTP/1.1 200 OK + HTML", detail: "The page arrives, and it references CSS, JavaScript and images (often from a CDN), each fetched with more requests." },
      { from: "Browser", to: "Browser", label: "7. Render the page", detail: "The browser builds the page from HTML and CSS and runs the JavaScript. You see the site." },
    ],
  },
};

export function mountSeq(id: string): LabMount {
  return (el) => {
    const seq = SEQS[id];
    let x = 1000, y = 5000;
    let i = 0;
    const list = h("ol", { class: "seq" });
    const detail = h("p", { class: "seq-detail", role: "status", "aria-live": "polite" });
    const back = h("button", { type: "button", class: "btn" }, "Back");
    const next = h("button", { type: "button", class: "btn btn-primary" }, "Next step");
    const render = () => {
      const steps = seq.steps({ x, y });
      list.replaceChildren(...steps.map((s, n) => h("li", { class: `seq-step${n === i ? " current" : ""}${n > i ? " future" : ""}`, "aria-current": n === i ? "step" : null },
        h("span", { class: "seq-who" }, s.from === s.to ? s.from : `${s.from} → ${s.broadcast ? "everyone" : s.to}`), h("span", { class: "seq-msg" }, s.label))));
      detail.textContent = `Step ${i + 1} of ${steps.length}. ${steps[i].detail}`;
      back.disabled = i === 0; next.disabled = i === steps.length - 1;
    };
    back.addEventListener("click", () => { i = Math.max(0, i - 1); render(); });
    next.addEventListener("click", () => { i = Math.min(seq.steps({ x, y }).length - 1, i + 1); render(); });
    const controls = h("div", { class: "row" }, back, next, h("button", { type: "button", class: "btn btn-quiet", onclick: (() => { i = 0; render(); }) as EventListener }, "Restart"));
    el.append(kindBadge("illustration"), h("p", { class: "label" }, seq.title), h("p", { class: "small muted" }, "Actors: ", seq.actors.join(" · ")));
    if (seq.params) {
      const xi = h("input", { type: "number", value: String(x), min: "0", max: "4294967000", inputmode: "numeric" });
      const yi = h("input", { type: "number", value: String(y), min: "0", max: "4294967000", inputmode: "numeric" });
      const upd = () => { const nx = Number(xi.value), ny = Number(yi.value); if (Number.isFinite(nx) && nx >= 0) x = Math.floor(nx); if (Number.isFinite(ny) && ny >= 0) y = Math.floor(ny); render(); };
      xi.addEventListener("input", upd); yi.addEventListener("input", upd);
      el.append(h("div", { class: "grid-2" }, field("Client's starting sequence number", xi), field("Server's starting sequence number", yi)));
    }
    el.append(list, detail, controls);
    render();
  };
}
