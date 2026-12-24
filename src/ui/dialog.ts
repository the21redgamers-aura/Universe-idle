/** Dialogs built into the page. One at a time, closes with Escape, keeps keyboard focus inside. */
import { button, el } from './dom.ts';

interface Choice {
  label: string;
  main?: boolean;
  /** Return false to keep the dialog open. */
  run?: () => boolean | void;
}

const layer = el('div', 'dialog-layer');
layer.hidden = true;
let restoreFocus: Element | null = null;
let onClose: (() => void) | undefined;

export function mountDialogs(root: HTMLElement): void {
  root.append(layer);
  window.addEventListener('keydown', (event) => {
    if (layer.hidden) return;
    if (event.key === 'Escape') {
      closeDialog();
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

export function openDialog(title: string, content: (Node | string)[], choices: Choice[], closed?: () => void): void {
  closeDialog();
  restoreFocus = document.activeElement;
  onClose = closed;
  const heading = el('h2', '', title);
  heading.id = 'dialog-title';
  const buttons = choices.map((choice) =>
    button(choice.main ? 'big main' : 'big', () => {
      if (choice.run?.() !== false) closeDialog();
    }, choice.label));
  const box = el('div', 'dialog', heading, ...content, el('div', 'dialog-buttons', ...buttons));
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-labelledby', 'dialog-title');
  layer.replaceChildren(box);
  layer.hidden = false;
  (box.querySelector<HTMLElement>('.main') ?? box.querySelector<HTMLElement>('button'))?.focus({ preventScroll: true });
}
