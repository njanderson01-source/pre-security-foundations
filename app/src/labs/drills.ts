import { h, kindBadge, newId } from "../ui/dom";
import type { LabMount } from "./index";

/** Shared "match each item to a category" drill with real checking and per-item feedback. */
function matchDrill(el: HTMLElement, items: { text: string; answer: string; why: string }[], choices: string[], prompt: string) {
  const rows = items.map((it) => {
    const id = newId("m");
    const sel = h("select", { id }, h("option", { value: "" }, "Choose…"), choices.map((c) => h("option", { value: c }, c)));
    const fb = h("p", { class: "small", "aria-live": "polite" });
    return { it, sel, fb, row: h("li", { class: "match-row" }, h("label", { for: id }, it.text), sel, fb) };
  });
  // Show items in a shuffled order so the list isn't in the same order as the lesson table.
  const shuffled = [...rows].sort(() => Math.random() - 0.5);
  const score = h("p", { class: "status", role: "status", "aria-live": "polite" });
  const check = h("button", { type: "button", class: "btn btn-primary" }, "Check answers");
  check.addEventListener("click", () => {
    let right = 0, blank = 0;
    for (const r of rows) {
      if (!r.sel.value) { blank++; r.fb.textContent = ""; r.row.classList.remove("ok-row", "bad-row"); continue; }
      const ok = r.sel.value === r.it.answer;
      if (ok) right++;
      r.row.classList.toggle("ok-row", ok); r.row.classList.toggle("bad-row", !ok);
      r.fb.textContent = ok ? `✓ ${r.it.why}` : "✗ Not quite. Try another option.";
    }
    score.textContent = right === rows.length ? `All ${rows.length} correct! 🎉` : `${right} of ${rows.length} correct${blank ? `, ${blank} not answered yet` : ""}.`;
  });
  const reset = h("button", { type: "button", class: "btn btn-quiet", onclick: (() => { rows.forEach((r) => { r.sel.value = ""; r.fb.textContent = ""; r.row.classList.remove("ok-row", "bad-row"); }); score.textContent = ""; }) as EventListener }, "Start again");
  el.append(kindBadge("illustration"), h("p", null, prompt), h("ol", { class: "match" }, shuffled.map((r) => r.row)), h("div", { class: "row" }, check, reset), score);
}

export const mountComponentMatch: LabMount = (el) => matchDrill(el, [
  { text: "Carries out program instructions, billions of steps per second", answer: "CPU", why: "The CPU executes instructions." },
  { text: "Fast temporary workspace that forgets everything without power", answer: "RAM", why: "RAM is volatile working memory." },
  { text: "Keeps files and the OS permanently, even when switched off", answer: "Storage (SSD/HDD)", why: "Storage is non-volatile." },
  { text: "Main circuit board that every other part plugs into", answer: "Motherboard", why: "The motherboard connects everything." },
  { text: "Converts mains electricity into low voltages", answer: "PSU", why: "The Power Supply Unit powers the components." },
  { text: "Thousands of small cores working in parallel: graphics, AI, password cracking", answer: "GPU", why: "GPUs excel at parallel work." },
  { text: "Connects the computer to a network by cable or Wi-Fi", answer: "NIC", why: "The Network Interface Card handles networking." },
], ["CPU", "RAM", "Storage (SSD/HDD)", "Motherboard", "PSU", "GPU", "NIC"], "Match each job to the component that does it.");

export const mountCiaSort: LabMount = (el) => matchDrill(el, [
  { text: "A stolen laptop exposes unencrypted customer records", answer: "Confidentiality", why: "Unauthorised people can see the data." },
  { text: "Malware quietly changes the bank account number on invoices", answer: "Integrity", why: "Data was altered without authorisation." },
  { text: "A DDoS flood takes the online shop offline for hours", answer: "Availability", why: "Customers can't reach the service." },
  { text: "An employee reads salary files they have no reason to see", answer: "Confidentiality", why: "Access beyond need-to-know." },
  { text: "A disk fails and there's no backup", answer: "Availability", why: "The data can't be used when needed." },
  { text: "A tampered software download contains a hidden backdoor", answer: "Integrity", why: "The software was modified; hashes and signatures detect this." },
  { text: "Someone on café Wi-Fi reads your unencrypted messages", answer: "Confidentiality", why: "Eavesdropping breaks confidentiality; encryption (HTTPS) prevents it." },
  { text: "Ransomware encrypts every file on the file server", answer: "Availability", why: "Files are unusable (and data theft often hits confidentiality too)." },
], ["Confidentiality", "Integrity", "Availability"], "Which pillar of the CIA Triad does each incident hurt most?");

const BOOT = [
  "Press the power button: the PSU powers the motherboard",
  "Firmware (UEFI/BIOS) starts from a chip on the motherboard",
  "POST checks CPU, RAM, storage and graphics",
  "Firmware picks a boot device from the boot order",
  "Bootloader loads the OS kernel into RAM",
  "The OS starts services and drivers, then shows the login screen",
];

export const mountBootOrder: LabMount = (el) => {
  let order = [...BOOT].sort(() => Math.random() - 0.5);
  if (order.every((s, i) => s === BOOT[i])) order.reverse();
  const list = h("ol", { class: "order-list" });
  const status = h("p", { class: "status", role: "status", "aria-live": "polite" });
  const render = (focus?: { idx: number; dir: "up" | "down" }) => {
    list.replaceChildren(...order.map((s, i) => h("li", { class: "order-row" }, h("span", null, s), h("span", { class: "order-btns" },
      h("button", { type: "button", class: "btn btn-key", "aria-label": `Move up: ${s}`, disabled: i === 0, "data-dir": "up", onclick: (() => move(i, -1)) as EventListener }, "↑"),
      h("button", { type: "button", class: "btn btn-key", "aria-label": `Move down: ${s}`, disabled: i === order.length - 1, "data-dir": "down", onclick: (() => move(i, 1)) as EventListener }, "↓")))));
    if (focus) { const b = list.children[focus.idx]?.querySelector(`[data-dir=${focus.dir}]`) as HTMLButtonElement | null; (b && !b.disabled ? b : list.children[focus.idx]?.querySelector("button:not([disabled])") as HTMLButtonElement | null)?.focus(); }
  };
  const move = (i: number, d: -1 | 1) => {
    const j = i + d; if (j < 0 || j >= order.length) return;
    [order[i], order[j]] = [order[j], order[i]];
    status.textContent = `Moved to position ${j + 1}.`;
    render({ idx: j, dir: d === -1 ? "up" : "down" });
  };
  const check = h("button", { type: "button", class: "btn btn-primary", onclick: (() => {
    const right = order.filter((s, i) => s === BOOT[i]).length;
    [...list.children].forEach((li, i) => { li.classList.toggle("ok-row", order[i] === BOOT[i]); li.classList.toggle("bad-row", order[i] !== BOOT[i]); });
    status.textContent = right === BOOT.length ? "Perfect order! Power → firmware → POST → boot device → bootloader → OS." : `${right} of ${BOOT.length} steps are in the right place. Keep going.`;
  }) as EventListener }, "Check order");
  el.append(kindBadge("illustration"), h("p", null, "Use the arrows to put the start-up steps in order, first to last."), list, h("div", { class: "row" }, check,
    h("button", { type: "button", class: "btn btn-quiet", onclick: (() => { order = [...BOOT].sort(() => Math.random() - 0.5); status.textContent = "Shuffled."; render(); }) as EventListener }, "Shuffle")), status);
  render();
};
