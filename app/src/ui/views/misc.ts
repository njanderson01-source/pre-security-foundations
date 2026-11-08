import { h } from "../dom";
export function notFound(msg = "That page doesn't exist."): HTMLElement {
  return h("div", { class: "page" }, h("h1", null, "Not found"), h("p", null, msg), h("a", { class: "btn", href: "#/" }, "Go to the path"));
}
