import type { LabId } from "../../content/types";
import { ALL_ROOMS } from "../../content/curriculum";
import { LABS } from "../../labs/index";
import type { AppCtx } from "../context";
import { h } from "../dom";
import { labHost } from "../lab-host";
import { crumbs } from "../widgets";
import { notFound } from "./misc";

const KIND_LABEL = { real: "Real", simulation: "Simulation", illustration: "Illustration" } as const;

export function labsView(): HTMLElement {
  const usedIn = (id: LabId) => ALL_ROOMS.filter((r) => r.tasks.some((t) => t.lab === id)).map((r) => r.title);
  const groups: [string, keyof typeof KIND_LABEL][] = [["Real tools (work on real data or the real internet)", "real"], ["Practice environments", "simulation"], ["Interactive illustrations", "illustration"]];
  const entries = Object.entries(LABS) as [LabId, (typeof LABS)[LabId]][];
  const row = (id: LabId, d: (typeof LABS)[LabId]) => h("li", null, h("a", { class: "row-link", href: `#/lab/${id}` },
    h("span", { class: "row-main" }, h("span", { class: "row-title" }, d.name), h("span", { class: "row-sub" }, d.blurb),
      h("span", { class: "row-sub faint" }, `${KIND_LABEL[d.kind]} · used in ${usedIn(id).join(", ")}`))));
  return h("div", { class: "page" }, h("p", { class: "label" }, "Hands-on"), h("h1", null, "Labs"),
    h("p", { class: "lead" }, "Every lab from the rooms, in one place. Each one says honestly what it is: real, a practice simulation, or an illustration."),
    groups.map(([title, kind]) => h("section", null, h("h2", null, title), h("ul", { class: "ruled-list" }, entries.filter(([, d]) => d.kind === kind).map(([id, d]) => row(id, d))))));
}

export function labView(ctx: AppCtx, id: string): { el: HTMLElement; destroy(): void } {
  if (!(id in LABS)) return { el: notFound("That lab doesn't exist."), destroy() {} };
  const host = labHost(ctx, id as LabId, "h2");
  host.mount();
  return { el: h("div", { class: "page" }, crumbs([["Labs", "#/labs"], [LABS[id as LabId].name, null]]), h("h1", null, LABS[id as LabId].name), h("p", { class: "lead" }, LABS[id as LabId].blurb), host.el), destroy: () => host.destroy() };
}
