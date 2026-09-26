import { dueCards, reviewCard, REVIEW_DAYS } from "../../lib/engine";
import { aiButtons } from "../ai-buttons";
import type { AppCtx } from "../context";
import { h } from "../dom";
import { gradableKeys, questionIndex } from "../qindex";
import { questionView } from "../question";

export function reviewView(ctx: AppCtx): HTMLElement {
  const wrap = h("div", { class: "page" }, h("p", { class: "label" }, "Spaced review"), h("h1", null, "Review"),
    h("p", { class: "lead" }, "Questions you missed come back here. Each correct review pushes a question further out (1, 3, 7, 16, then 35 days); a miss brings it back in 10 minutes."));
  const area = h("div", { "aria-live": "polite" });
  wrap.append(area);
  let session = 0;
  const show = () => {
    const idx = questionIndex();
    const due = dueCards(ctx.repo.state, new Date(), gradableKeys());
    const allCards = Object.entries(ctx.repo.state.review).filter(([k, c]) => c.box < 6 && idx.has(k));
    if (!due.length) {
      const nextDue = allCards.map(([, c]) => Date.parse(c.due)).sort((a, b) => a - b)[0];
      area.replaceChildren(h("section", { class: "recap" },
        h("h2", { tabindex: -1 }, session ? "Review session done" : "Nothing due right now"),
        h("p", null, allCards.length ? `${allCards.length} question${allCards.length === 1 ? "" : "s"} on your review deck. Next one is due ${new Date(nextDue).toLocaleString()}.` : "Your review deck is empty. Questions you get wrong will appear here."),
        session ? h("p", null, `You reviewed ${session} question${session === 1 ? "" : "s"}.`) : null,
        h("a", { class: "btn", href: "#/" }, "Back to the path")));
      if (session) (area.querySelector("h2") as HTMLElement).focus();
      return;
    }
    const key = due[0];
    const ref = idx.get(key)!;
    const card = ctx.repo.state.review[key];
    let graded = false;
    const next = h("button", { type: "button", class: "btn btn-primary", hidden: true, onclick: (() => { session++; show(); (area.querySelector(".q-prompt") as HTMLElement | null)?.focus(); }) as EventListener }, "Next question");
    const outcome = h("p", { class: "small", role: "status" });
    const qv = questionView({
      ctx, q: ref.q, key,
      onReview: (ok) => {
        if (graded) return;
        graded = true;
        ctx.update((s) => reviewCard(s, key, ok));
        const c = ctx.repo.state.review[key];
        outcome.textContent = ok ? (c.box >= 6 ? "Mastered: retired from the deck." : `Next review in ${REVIEW_DAYS[c.box]} day${REVIEW_DAYS[c.box] === 1 ? "" : "s"}.`) : "It'll come back in 10 minutes. Read the explanation, then carry on.";
        next.hidden = false;
      },
    });
    qv.querySelector(".q-prompt")?.setAttribute("tabindex", "-1");
    area.replaceChildren(h("p", { class: "small muted" }, `${due.length} due · box ${card.box} · from `, h("a", { href: ref.href }, `${ref.moduleTitle} › ${ref.roomTitle}`)),
      qv, outcome, h("div", { class: "row" }, next), aiButtons(() => ({ moduleTitle: ref.moduleTitle, roomTitle: ref.roomTitle, taskTitle: ref.taskTitle, question: ref.q.kind !== "confirm" ? ref.q.prompt : undefined, options: ref.q.kind === "choice" ? ref.q.options : undefined }), "Still unsure? Ask an AI tutor"));
  };
  show();
  return wrap;
}
