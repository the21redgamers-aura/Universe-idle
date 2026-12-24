/** Dialogs built into the page. One at a time, closes with Escape, keeps keyboard focus inside. */
import { button, el } from './dom.ts';

interface Choice {
  label: string;
  main?: boolean;
  /** Return false to keep the dialog open. */
  run?: () => boolean | void;
}

/** A dialog that opens by itself ignores clicks for this long. */
const SURPRISE_MS = 900;
/** The biggest moments wait longer, and only their button closes them. */
const BIG_MS = 2000;
let onlyButtons = false;

const layer = el('div', 'dialog-layer');
layer.hidden = true;
let restoreFocus: Element | null = null;
let onClose: (() => void) | undefined;

export function mountDialogs(root: HTMLElement): void {
  root.append(layer);
  window.addEventListener('keydown', (event) => {
    if (layer.hidden) return;
    if (event.key === 'Escape') {
      if (!onlyButtons) closeDialog();
    } else if (event.key === 'Tab') {
      const stops = [...layer.querySelectorAll<HTMLElement>('button, input, textarea, [tabindex="0"]')];
      const first = stops[0];
      const last = stops[stops.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
  });
}

export function dialogOpen(): boolean {
  return !layer.hidden;
}

export function closeDialog(): void {
  if (layer.hidden) return;
  layer.hidden = true;
  layer.replaceChildren();
  const after = onClose;
  onClose = undefined;
  if (restoreFocus instanceof HTMLElement && restoreFocus.isConnected) restoreFocus.focus({ preventScroll: true });
  after?.();
}

export function openDialog(title: string, content: (Node | string)[], choices: Choice[], options: { closed?: () => void; surprise?: boolean; big?: boolean; careful?: boolean } = {}): void {
  closeDialog();
  restoreFocus = document.activeElement;
  onClose = options.closed;
  onlyButtons = options.big ?? false;
  const ready = performance.now() + (options.big ? BIG_MS : options.surprise ? SURPRISE_MS : 0);
  const heading = el('h2', '', title);
  heading.id = 'dialog-title';
  const buttons = choices.map((choice) =>
    button(choice.main ? 'big main' : 'big', () => {
      if (performance.now() < ready) return;
      if (choice.run?.() !== false) closeDialog();
    }, choice.label));
  const box = el('div', `dialog${options.big ? ' big-moment' : ''}`, heading, ...content, el('div', 'dialog-buttons', ...buttons));
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-labelledby', 'dialog-title');
  layer.replaceChildren(box);
  layer.hidden = false;
  if (options.surprise || options.big || options.careful) {
    // The player may be hammering Space, so no button gets the focus. Nothing big should happen from one stray key.
    box.tabIndex = -1;
    box.focus({ preventScroll: true });
    return;
  }
  (box.querySelector<HTMLElement>('.main') ?? box.querySelector<HTMLElement>('button'))?.focus({ preventScroll: true });
}
