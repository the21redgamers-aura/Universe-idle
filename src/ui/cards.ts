/** Cards that explain things. With a mouse they show on hover, by keyboard on focus, by finger as a sheet after a tap. */
import { button, el, setHtml, setOff, setText } from './dom.ts';

export interface CardContent {
  title: string;
  /** Lines of simple HTML, made only from our own text. */
  lines: string[];
  action?: { label: string; ready: boolean; run: () => void };
}

export type CardSource = () => CardContent | null;

const card = el('div', 'card');
const title = el('h3');
const body = el('div', 'card-body');
const actionButton = button('card-action', () => {
  const action = source?.()?.action;
  if (action?.ready) action.run();
  refreshCard();
});
const closeButton = button('card-close', () => hideCard(), 'Close');
card.append(title, body, actionButton, closeButton);
card.hidden = true;
card.id = 'card';

let source: CardSource | null = null;
let anchor: HTMLElement | null = null;
let sheet = false;
let lastPointer = 'mouse';
window.addEventListener('pointerdown', (event) => {
  lastPointer = event.pointerType;
  if (!card.hidden && sheet && !card.contains(event.target as Node) && !anchor?.contains(event.target as Node)) hideCard();
}, true);

export function usesFinger(): boolean {
  return lastPointer !== 'mouse';
}

export function mountCards(root: HTMLElement): void {
  root.append(card);
}

function place(): void {
  if (!anchor || sheet) return;
  const at = anchor.getBoundingClientRect();
  const size = card.getBoundingClientRect();
  const gap = 10;
  // Next to the whole panel if there is room, so it hides none of the other buttons. Otherwise under or over the thing.
  const panel = anchor.closest('.panel')?.getBoundingClientRect();
  let x = (panel?.left ?? at.left) - size.width - gap;
  let y = at.top;
  if (x < 6) {
    x = at.left;
    y = at.bottom + gap;
    if (y + size.height > innerHeight - 6) y = at.top - size.height - gap;
  }
  card.style.left = `${Math.max(6, Math.min(x, innerWidth - size.width - 6))}px`;
  card.style.top = `${Math.max(6, Math.min(y, innerHeight - size.height - 6))}px`;
}

function show(element: HTMLElement, from: CardSource, asSheet: boolean): void {
  source = from;
  anchor = element;
  sheet = asSheet;
  card.hidden = false;
  card.classList.toggle('sheet', asSheet);
  card.style.left = card.style.top = '';
  refreshCard();
  place();
}

export function hideCard(): void {
  card.hidden = true;
  source = null;
  anchor = null;
}

/** Called with the rest of the screen, so the numbers on an open card stay true. */
export function refreshCard(): void {
  if (card.hidden || !source) return;
  const content = anchor?.isConnected ? source() : null;
  if (!content) return hideCard();
  setText(title, content.title);
  setHtml(body, content.lines.filter(Boolean).map((line) => `<p>${line}</p>`).join(''));
  const action = sheet ? content.action : undefined;
  actionButton.hidden = !action;
  closeButton.hidden = !sheet;
  if (action) {
    setText(actionButton, action.label);
    setOff(actionButton, !action.ready);
  }
}

/**
 * Give an element a card. With `tapOpens`, a finger tap opens the card as a sheet.
 * Leave it off for buttons where a tap should act right away.
 */
export function withCard(element: HTMLElement, from: CardSource, tapOpens = true): void {
  element.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') show(element, from, false);
  });
  element.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'mouse' && anchor === element && !sheet) hideCard();
  });
  element.addEventListener('focus', () => {
    if (element.matches(':focus-visible')) show(element, from, false);
  });
  element.addEventListener('blur', () => {
    if (anchor === element && !sheet) hideCard();
  });
  if (tapOpens) {
    element.addEventListener('click', (event) => {
      if (usesFinger() && event.detail > 0) show(element, from, true);
    });
  }
}
