/** Shows the tutorial: a note taped to the battlefield, and a hand-drawn marker around the thing it talks about. */
import { toPicture } from './sprites.ts';
import { LESSONS, lessonsWaiting, nextLesson, type Lesson, type LessonContext } from './lessons.ts';
import { doodle } from './art/pen.ts';
import { RULES } from '../data/rules.ts';
import type { Hint } from './hint.ts';
import { button, el, setClass, setHidden, setText } from './dom.ts';
import { dialogOpen } from './dialog.ts';
import type { Ui } from './ui.ts';

/** Lessons that ask for nothing leave by themselves. A bit sooner when the next one is waiting. */
const READING_SECONDS = 30;
const READING_SECONDS_BUSY = 14;
const EDGE = 5;
const ARROW = 46;

const mouse = matchMedia('(hover: hover)');

export interface Coach {
  note: HTMLElement;
  /** Id of the lesson on the page. */
  current(): string | null;
  /** Show the answer of the Hint button, with the same note and marker as a lesson. */
  hint(hint: Hint | null): void;
  update(): void;
}

export function lessonContext(ui: Ui): LessonContext {
  return { keyboard: mouse.matches, tab: ui.currentTab() };
}

export function createCoach(ui: Ui, layer: HTMLElement): Coach {
  const text = el('span', 'note-text');
  let lesson: Lesson | null = null;
  let shownFor = 0;
  let last = performance.now();

  let asked: Hint | null = null;
  let askedAt = 0;

  const finish = (): void => {
    if (asked) asked = null;
    else if (lesson) ui.game.state.progress.notesDone[lesson.id] = true;
  };
  const close = button('note-close', () => {
    finish();
    ui.refresh();
  }, 'Got it');
  const note = el('div', 'note', el('span', 'tape'), text, close);
  note.setAttribute('role', 'status');

  const arrow = el('span', 'spot-arrow');
  arrow.innerHTML = toPicture(doodle((p) => p.curve([4, 30, 20, 38, 42, 30, 62, 32], { width: 5 }).line([48, 18, 64, 32, 48, 45], { width: 5 }), 'red'));
  const spot = el('div', 'spot', arrow);
  spot.setAttribute('aria-hidden', 'true');
  spot.hidden = true;
  layer.append(spot);

  /** The first thing to point at that can really be seen, not scrolled away or on another tab. */
  /** Things in a row point down from above, so the arrow never covers a neighbor. */
  let inRow = false;
  function findTarget(): DOMRect | null {
    for (const selector of (asked ?? lesson)?.point ?? []) {
      if (selector === `.tab-${ui.currentTab()}`) continue;
      const element = document.querySelector(selector);
      if (!element || (ui.fightIsBig() && !element.closest('.field'))) continue;
      const box = element.getBoundingClientRect();
      if (box.width === 0 || box.height === 0) continue;
      const frame = element.closest('.panel')?.getBoundingClientRect();
      const top = Math.max(0, frame?.top ?? 0);
      const bottom = Math.min(innerHeight, frame?.bottom ?? innerHeight);
      if (box.top + box.height / 2 > top && box.top + box.height / 2 < bottom) {
        inRow = selector.startsWith('.tab-') || selector === '.switches' || element.closest('.strip-top, .strip-start') !== null;
        return box;
      }
    }
    return null;
  }

  function moveSpot(): void {
    const box = dialogOpen() ? null : findTarget();
    setHidden(spot, box === null);
    if (!box) return;
    spot.style.transform = `translate(${Math.round(box.left - EDGE)}px, ${Math.round(box.top - EDGE)}px)`;
    spot.style.width = `${Math.round(box.width + EDGE * 2)}px`;
    spot.style.height = `${Math.round(box.height + EDGE * 2)}px`;
    // The arrow comes from a side with room for it.
    const above = box.top > ARROW + 14;
    arrow.dataset.from = inRow && above ? 'top' : box.left > ARROW + 14 ? 'left' : innerWidth - box.right > ARROW + 14 ? 'right' : above ? 'top' : 'bottom';
  }

  /** Play the little pop again for the new note. */
  function pop(): void {
    note.style.animation = 'none';
    void note.offsetWidth;
    note.style.animation = '';
  }

  return {
    note,
    current: () => (asked ? 'hint' : lesson?.id ?? null),
    hint(hint) {
      asked = hint;
      askedAt = performance.now();
      pop();
    },
    update() {
      const { state } = ui.game;
      const context = lessonContext(ui);
      const now = performance.now();
      const passed = Math.min(1, (now - last) / 1000);
      last = now;
      if (lesson && !asked && !lesson.stays && !dialogOpen()) {
        shownFor += passed;
        if (shownFor > (lessonsWaiting(state, context) > 1 ? READING_SECONDS_BUSY : READING_SECONDS)) finish();
      }
      const next = state.settings.tutorial ? nextLesson(state, lesson?.id ?? null, context) : null;
      if (next !== lesson) {
        lesson = next;
        shownFor = 0;
        pop();
      }
      if (asked && now - askedAt > RULES.hint.showSeconds * 1000) asked = null;
      setHidden(note, asked === null && lesson === null);
      setClass(note, 'hint', asked !== null);
      if (asked) setText(text, asked.text);
      else if (lesson) setText(text, lesson.note(state, context));
      moveSpot();
    },
  };
}

/** Start the whole tutorial again, for a friend or after a long break. */
export function replayTutorial(ui: Ui): void {
  const { state } = ui.game;
  for (const { id } of LESSONS) delete state.progress.notesDone[id];
  state.settings.tutorial = true;
}
