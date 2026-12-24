/** Small helpers for plain DOM work. Text is only written when it changed. */

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K, className = '', ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.append(...children);
  return element;
}

export function button(className: string, onClick: () => void, ...children: (Node | string)[]): HTMLButtonElement {
  const element = el('button', className, ...children);
  element.type = 'button';
  element.addEventListener('click', onClick);
  return element;
}

export function fromHtml(html: string): HTMLElement {
  const holder = document.createElement('div');
  holder.innerHTML = html;
  return holder.firstElementChild as HTMLElement;
}

export function setText(element: Element, text: string): void {
  if (element.textContent !== text) element.textContent = text;
}

const htmlSet = new WeakMap<Element, string>();
export function setHtml(element: Element, html: string): void {
  if (htmlSet.get(element) === html) return;
  htmlSet.set(element, html);
  element.innerHTML = html;
}

export function setClass(element: Element, name: string, on: boolean): void {
  if (element.classList.contains(name) !== on) element.classList.toggle(name, on);
}

export function setHidden(element: HTMLElement, hidden: boolean): void {
  if (element.hidden !== hidden) element.hidden = hidden;
}

/** Off, but still focusable and hoverable, so its card can explain why. */
export function setOff(element: HTMLElement, off: boolean): void {
  const value = String(off);
  if (element.getAttribute('aria-disabled') !== value) element.setAttribute('aria-disabled', value);
}

/** A hand-drawn progress bar. */
export class Bar {
  readonly root = el('div', 'bar');
  private readonly fill = el('div', 'bar-fill');
  private shown = -1;

  constructor(className = '') {
    if (className) this.root.classList.add(className);
    this.root.append(this.fill);
  }

  set(share: number): void {
    const value = Math.round(Math.min(1, Math.max(0, share)) * 1000) / 1000;
    if (value === this.shown) return;
    // Going back to empty should not slide backwards.
    this.fill.style.transition = value < this.shown ? 'none' : '';
    this.shown = value;
    this.fill.style.transform = `scaleX(${value})`;
  }
}

/** Buy once on a click, and keep buying while held. A finger that starts scrolling buys nothing. */
export function holdToRepeat(element: HTMLElement, act: () => boolean): void {
  let timer = 0;
  let repeated = false;
  const stop = (): void => {
    clearTimeout(timer);
    timer = 0;
  };
  element.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    repeated = false;
    stop();
    let wait = 110;
    const again = (): void => {
      repeated = true;
      act();
      wait = Math.max(45, wait * 0.93);
      timer = window.setTimeout(again, wait);
    };
    timer = window.setTimeout(again, 380);
  });
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) element.addEventListener(type, stop);
  window.addEventListener('blur', stop);
  element.addEventListener('contextmenu', (event) => event.preventDefault());
  element.addEventListener('click', (event) => {
    if (repeated && event.detail > 0) {
      repeated = false;
      return;
    }
    act();
  });
}
