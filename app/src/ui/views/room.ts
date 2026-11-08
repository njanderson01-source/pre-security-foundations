import { findRoom, MODULES, ALL_ROOMS } from "../../content/curriculum";
import type { Question } from "../../content/types";
import { plainText, type PromptContext } from "../../lib/ai";
import { moduleProgress, qKey, roomProgress, taskDone } from "../../lib/engine";
import { htmlToFragment } from "../../lib/sanitize";
import { LABS } from "../../labs/index";
import { aiButtons } from "../ai-buttons";
import type { AppCtx } from "../context";
import { h } from "../dom";
import { labHost } from "../lab-host";
import { questionView } from "../question";
import { crumbs, progressBar } from "../widgets";
import { notFound } from "./misc";

export function roomView(ctx: AppCtx, roomId: string, taskParam?: string): { el: HTMLElement; destroy(): void; afterMount(): void } {
  const found = findRoom(roomId);
  if (!found) return { el: notFound("That room doesn't exist."), destroy() {}, afterMount() {} };
  const { mod, room } = found;
  const destroyers: (() => void)[] = [];
  const firstOpen = (() => {
    const n = Number(taskParam);
    if (Number.isInteger(n) && n >= 1 && n <= room.tasks.length) return n - 1;
    const i = room.tasks.findIndex((_, t) => !taskDone(ctx.repo.state, room, t));
    return i < 0 ? 0 : i;
  })();

  const progWrap = h("div");
  const completion = h("div", { "aria-live": "polite" });
  const renderProgress = () => {
    const rp = roomProgress(ctx.repo.state, room);
    progWrap.replaceChildren(progressBar(rp.pct, `${room.title} progress`), h("p", { class: "small muted" }, `${rp.tasksDone} of ${room.tasks.length} tasks complete · ${rp.done}/${rp.total} questions${rp.mastery ? ` · mastery ${rp.mastery}%` : ""}`));
    return rp;
  };

  const renderCompletion = (justNow: boolean) => {
    const rp = roomProgress(ctx.repo.state, room);
    if (!rp.complete) { completion.replaceChildren(); return; }
    const mp = moduleProgress(ctx.repo.state, mod);
    const ri = ALL_ROOMS.indexOf(room);
    const nextRoom = ALL_ROOMS[ri + 1];
    const nextInModule = mod.rooms[mod.rooms.indexOf(room) + 1];
    completion.replaceChildren(h("section", { class: "recap", "aria-labelledby": "recap-h" },
      h("p", { class: "label" }, justNow ? "Room complete 🎉" : "Room complete"),
      h("h2", { id: "recap-h", tabindex: -1 }, "Room recap"),
      h("ul", null, room.recap.map((r) => h("li", null, r))),
      h("p", { class: "small muted" }, `Mastery ${rp.mastery}%: full credit for right-first-time answers without hints. Missed questions return in Review.`),
      mp.complete ? h("p", { class: "banner ok" }, `Module complete: ${mod.title}!`) : !nextInModule ? h("p", { class: "small" }, `Last room of ${mod.title}. Finish the module with its Topic Rewind Recap.`) : null,
      h("div", { class: "row" },
        nextInModule ? h("a", { class: "btn btn-primary", href: `#/room/${nextInModule.id}` }, `Next room: ${nextInModule.title}`)
          : !mp.rewind.complete ? h("a", { class: "btn btn-primary", href: `#/rewind/${mod.id}` }, "Topic Rewind Recap")
          : nextRoom ? h("a", { class: "btn btn-primary", href: `#/room/${nextRoom.id}` }, `Next module: ${findRoom(nextRoom.id)!.mod.title}`) : null,
        h("a", { class: "btn", href: `#/module/${mod.id}` }, "Back to module"))));
    if (justNow) (completion.querySelector("#recap-h") as HTMLElement | null)?.focus();
  };

  const tasks = room.tasks.map((t, i) => {
    const sectionId = `task-${i + 1}`;
    const panelId = `${sectionId}-panel`;
    const mark = h("span", { class: "mark", "aria-hidden": "true" });
    const srState = h("span", { class: "sr-only" });
    const toggle = h("button", { type: "button", class: "task-toggle", "aria-expanded": "false", "aria-controls": panelId, id: `${sectionId}-btn` },
      h("span", { class: "task-num" }, `Task ${i + 1}`), h("span", { class: "task-title" }, t.title), mark, srState);
    const panel = h("div", { class: "task-panel", id: panelId, role: "region", "aria-labelledby": `${sectionId}-btn`, hidden: true });
    const section = h("section", { class: "task", id: sectionId }, h("h2", { class: "task-h" }, toggle), panel);
    let built = false;
    let lab: ReturnType<typeof labHost> | null = null;
    let focusQ: { q: Question; last?: string; wrong?: boolean } | null = null;

    const setMark = () => {
      const done = taskDone(ctx.repo.state, room, i);
      mark.textContent = done ? "✓" : "";
      mark.className = `mark ${done ? "mark-done" : ""}`;
      srState.textContent = done ? " (complete)" : "";
      section.classList.toggle("done", done);
    };
    const build = () => {
      if (built) return; built = true;
      const lesson = h("div", { class: "lesson" });
      lesson.append(htmlToFragment(t.body));
      panel.append(lesson);
      if (t.lab) { lab = labHost(ctx, t.lab); panel.append(lab.el); lab.mount(); destroyers.push(() => lab?.destroy()); }
      const qs = h("div", { class: "questions" }, h("h3", { class: "label" }, "Answer the questions below"));
      t.questions.forEach((q, qi) => {
        qs.append(questionView({
          ctx, q, key: qKey(room.id, t.id, q.id), number: qi + 1,
          onFocusQuestion: (qq, last, wrong) => { focusQ = { q: qq, last, wrong }; },
          onChange: () => {
            const wasComplete = completion.childElementCount > 0;
            setMark(); const rp = renderProgress();
            if (rp.complete && !wasComplete) renderCompletion(true);
          },
        }));
      });
      panel.append(qs);
      const ctxFn = (): PromptContext => {
        const unanswered = t.questions.find((q) => q.kind !== "confirm" && !ctx.repo.state.answers[qKey(room.id, t.id, q.id)]?.correct);
        const q = focusQ?.q ?? unanswered;
        const key = q ? qKey(room.id, t.id, q.id) : "";
        return {
          moduleTitle: mod.title, roomTitle: room.title, taskTitle: t.title, taskNumber: i + 1, taskCount: room.tasks.length,
          question: q && q.kind !== "confirm" ? q.prompt : undefined, options: q?.kind === "choice" ? q.options : undefined,
          lastAnswer: focusQ?.last, wasWrong: focusQ?.wrong, hintSeen: !!(key && ctx.repo.state.hints[key]),
          lessonExcerpt: plainText(t.body), labName: t.lab ? LABS[t.lab].name : undefined,
        };
      };
      panel.append(aiButtons(ctxFn));
      const nav = h("div", { class: "row task-nav" },
        i < room.tasks.length - 1 ? h("button", { type: "button", class: "btn", onclick: (() => { open(i + 1, true); }) as EventListener }, `Next: Task ${i + 2}`) : null);
      panel.append(nav);
    };
    const setOpen = (on: boolean) => {
      if (on) build();
      panel.hidden = !on;
      toggle.setAttribute("aria-expanded", String(on));
      section.classList.toggle("open", on);
    };
    toggle.addEventListener("click", () => {
      const on = panel.hidden === true;
      setOpen(on);
      if (on) { history.replaceState(null, "", `#/room/${room.id}/${i + 1}`); ctx.update((s) => ({ ...s, last: { roomId: room.id, task: i }, visited: { ...s.visited, [room.id]: new Date().toISOString() } })); }
    });
    setMark();
    return { section, setOpen, toggle };
  });

  function open(i: number, scroll: boolean) {
    tasks[i].setOpen(true);
    history.replaceState(null, "", `#/room/${room.id}/${i + 1}`);
    if (scroll) { tasks[i].section.scrollIntoView({ block: "start" }); tasks[i].toggle.focus({ preventScroll: true }); }
  }

  const mi = MODULES.indexOf(mod);
  const ri = mod.rooms.indexOf(room);
  const el = h("div", { class: "page room" },
    crumbs([["Path", "#/"], [mod.title, `#/module/${mod.id}`], [room.title, null]]),
    h("p", { class: "label" }, `Module ${mi + 1} · Room ${ri + 1} of ${mod.rooms.length}`),
    h("h1", null, room.title),
    h("p", { class: "lead" }, room.summary),
    h("p", { class: "small faint" }, `${room.tasks.length} tasks · about ${room.minutes} minutes`),
    progWrap,
    h("details", { class: "objectives" }, h("summary", null, "What you'll learn"), h("ul", null, room.objectives.map((o) => h("li", null, o)))),
    h("div", { class: "tasks" }, tasks.map((t) => t.section)),
    completion,
    h("nav", { class: "pager", "aria-label": "Rooms" },
      ri > 0 ? h("a", { class: "btn", href: `#/room/${mod.rooms[ri - 1].id}` }, `← ${mod.rooms[ri - 1].title}`) : h("a", { class: "btn", href: `#/module/${mod.id}` }, `← ${mod.title}`),
      ri < mod.rooms.length - 1 ? h("a", { class: "btn", href: `#/room/${mod.rooms[ri + 1].id}` }, `${mod.rooms[ri + 1].title} →`) : h("a", { class: "btn", href: `#/rewind/${mod.id}` }, "Topic Rewind →")));

  renderProgress();
  renderCompletion(false);
  tasks[firstOpen].setOpen(true);
  ctx.update((s) => ({ ...s, last: { roomId: room.id, task: firstOpen }, visited: { ...s.visited, [room.id]: new Date().toISOString() } }));
  return {
    el,
    destroy() { destroyers.forEach((d) => d()); },
    afterMount() { if (taskParam) tasks[firstOpen].section.scrollIntoView({ block: "start" }); },
  };
}
