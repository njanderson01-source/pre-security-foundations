import type { Question } from "../content/types";
import { checkAnswer } from "../lib/answer";
import { recordAnswer, revealHint } from "../lib/engine";
import type { AppCtx } from "./context";
import { h, newId } from "./dom";

export interface QuestionOpts {
  ctx: AppCtx; q: Question; key: string; number?: number;
  gradable?: boolean;
  /** Called after any submission (so the task/room can refresh its completion state). */
  onChange?: (correct: boolean) => void;
  /** Review mode: don't record in answers, report the outcome instead. */
  onReview?: (correct: boolean) => void;
  onFocusQuestion?: (q: Question, lastAnswer?: string, wrong?: boolean) => void;
}

/** A THM-style question row: prompt, answer box (or options), Submit, Hint, feedback. */
export function questionView(o: QuestionOpts): HTMLElement {
  const { ctx, q, key } = o;
  const id = newId("q");
  const state = () => ctx.repo.state;
  const rec = () => (o.onReview ? undefined : state().answers[key]);
  const feedback = h("div", { class: "feedback", role: "status", "aria-live": "polite", id: id + "-fb" });
  const wrap = h("div", { class: "question", "data-qkey": key });
  let lastAnswer = "";
  let wrongCount = 0;

  const promptEl = h("p", { class: "q-prompt", id: id + "-p" }, o.number ? h("span", { class: "q-num" }, `${o.number}. `) : null, q.kind === "confirm" ? q.prompt : q.prompt);

  const showDone = () => {
    wrap.classList.add("is-correct");
    feedback.replaceChildren(h("p", { class: "ok" }, "✓ Correct"), q.kind !== "confirm" ? h("p", { class: "explain" }, q.explain) : "");
  };

  if (q.kind === "confirm") {
    const btn = h("button", { type: "button", class: "btn", "aria-describedby": id + "-p" }, "Complete");
    btn.addEventListener("click", () => {
      ctx.update((s) => recordAnswer(s, key, true, new Date(), false));
      btn.disabled = true; btn.textContent = "Completed"; showDone(); o.onChange?.(true);
    });
    wrap.append(promptEl, h("p", { class: "small faint" }, "No answer needed"), btn, feedback);
    if (rec()?.correct) { btn.disabled = true; btn.textContent = "Completed"; wrap.classList.add("is-correct"); }
    return wrap;
  }

  const hintBox = h("p", { class: "hint", hidden: true, id: id + "-hint" }, "Hint: " + q.hint);
  const hintBtn = h("button", { type: "button", class: "btn btn-quiet", "aria-controls": id + "-hint", "aria-expanded": "false" }, "Hint");
  hintBtn.addEventListener("click", () => {
    hintBox.hidden = false; hintBtn.setAttribute("aria-expanded", "true"); hintBtn.disabled = true;
    if (!o.onReview) ctx.update((s) => revealHint(s, key));
  });
  if (!o.onReview && state().hints[key]) { hintBox.hidden = false; hintBtn.disabled = true; hintBtn.setAttribute("aria-expanded", "true"); }

  const submit = (given: string | number, display: string, controls: HTMLElement[]) => {
    const ok = checkAnswer(q, given);
    lastAnswer = display;
    if (o.onReview) {
      o.onReview(ok);
    } else {
      ctx.update((s) => recordAnswer(s, key, ok, new Date(), o.gradable !== false));
    }
    if (ok) {
      showDone();
      if (!o.onReview) controls.forEach((c) => ((c as HTMLInputElement).disabled = true));
    } else {
      wrongCount++;
      wrap.classList.remove("is-correct");
      const kids: (HTMLElement | string)[] = [h("p", { class: "bad" }, "✗ Not quite. Try again.")];
      if (hintBox.hidden) kids.push(h("p", { class: "small" }, "Tip: the Hint button can help."));
      if (wrongCount >= 3) {
        const reveal = h("button", { type: "button", class: "btn btn-quiet" }, "Show the answer");
        reveal.addEventListener("click", () => {
          const ans = q.kind === "text" ? q.accept[0] : q.options[q.correct];
          reveal.replaceWith(h("p", { class: "reveal" }, "Answer: ", h("strong", null, ans), ". ", q.explain, " (It stays on your review list so you can practise it later.)"));
        });
        kids.push(reveal);
      }
      feedback.replaceChildren(...kids);
    }
    o.onFocusQuestion?.(q, display, !ok);
    o.onChange?.(ok);
  };

  let body: HTMLElement;
  if (q.kind === "text") {
    const input = h("input", { type: "text", id: id + "-in", class: "answer", autocomplete: "off", autocapitalize: "off", spellcheck: "false", enterkeyhint: "done", placeholder: q.format ?? "Answer", "aria-labelledby": id + "-p", "aria-describedby": id + "-fb" });
    const btn = h("button", { type: "submit", class: "btn btn-primary" }, "Submit");
    const form = h("form", { class: "answer-row", novalidate: true }, input, btn);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const v = input.value.trim();
      if (!v) { feedback.replaceChildren(h("p", { class: "bad" }, "Type an answer first.")); input.focus(); return; }
      if (v.length > 500) { feedback.replaceChildren(h("p", { class: "bad" }, "That answer is too long.")); return; }
      submit(v, v, [input, btn]);
    });
    input.addEventListener("focus", () => o.onFocusQuestion?.(q, lastAnswer, false));
    body = form;
    const r = rec();
    if (r?.correct) { input.value = q.accept[0]; input.disabled = true; btn.disabled = true; wrap.classList.add("is-correct"); }
  } else {
    const name = id + "-opt";
    const fs = h("fieldset", { class: "options" }, h("legend", { class: "sr-only" }, q.prompt));
    const radios = q.options.map((opt, i) => {
      const r = h("input", { type: "radio", name, value: String(i), id: `${name}-${i}` });
      r.addEventListener("focus", () => o.onFocusQuestion?.(q, lastAnswer, false));
      fs.append(h("label", { class: "option", for: `${name}-${i}` }, r, h("span", null, opt)));
      return r;
    });
    const btn = h("button", { type: "submit", class: "btn btn-primary" }, "Submit");
    const form = h("form", { class: "choice-form", novalidate: true }, fs, btn);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const i = radios.findIndex((r) => r.checked);
      if (i < 0) { feedback.replaceChildren(h("p", { class: "bad" }, "Choose an option first.")); radios[0].focus(); return; }
      submit(i, q.options[i], [...radios, btn]);
    });
    body = form;
    const r = rec();
    if (r?.correct) { radios[q.correct].checked = true; radios.forEach((x) => (x.disabled = true)); btn.disabled = true; wrap.classList.add("is-correct"); }
  }

  wrap.append(promptEl, body, h("div", { class: "q-tools" }, hintBtn), hintBox, feedback);
  if (rec()?.correct) feedback.replaceChildren(h("p", { class: "ok" }, "✓ Correct"), h("p", { class: "explain" }, q.explain));
  return wrap;
}
