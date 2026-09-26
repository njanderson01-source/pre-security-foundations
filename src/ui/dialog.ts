import { h } from "./dom";

/** Accessible confirm dialog using the native <dialog> (focus trap, Esc to cancel). Resolves true on confirm. */
export function confirmDialog(title: string, body: (Node | string)[], confirmLabel: string, danger = false): Promise<boolean> {
  return new Promise((resolve) => {
    const titleId = `dlg-${Date.now()}`;
    const cancel = h("button", { type: "button", class: "btn" }, "Cancel");
    const ok = h("button", { type: "button", class: `btn ${danger ? "btn-danger" : "btn-primary"}` }, confirmLabel);
    const dlg = h("dialog", { class: "dialog", "aria-labelledby": titleId }, h("h2", { id: titleId }, title), h("div", null, ...body), h("div", { class: "row" }, cancel, ok));
    const close = (v: boolean) => { dlg.close(); dlg.remove(); resolve(v); };
    cancel.addEventListener("click", () => close(false));
    ok.addEventListener("click", () => close(true));
    dlg.addEventListener("cancel", (e) => { e.preventDefault(); close(false); });
    document.body.append(dlg);
    dlg.showModal();
    cancel.focus();
  });
}
