/** The moment you recruit the first of a weapon you never had: it drops onto the fight, as big as it feels. */
import type { GameState } from '../engine/state.ts';
import { levelOf } from '../engine/state.ts';
import { weaponArt } from './art/looks.ts';
import { el, setClass, setHidden } from './dom.ts';
import { toPicture } from './sprites.ts';

const SHOWN_MS = 2300;
const RAYS = 14;

function rays(): string {
  const wedge = (i: number): string => {
    const point = (angle: number): string => `${(Math.cos(angle) * 100).toFixed(1)} ${(Math.sin(angle) * 100).toFixed(1)}`;
    const from = (i / RAYS) * Math.PI * 2;
    return `M0 0L${point(from)}L${point(from + Math.PI / RAYS)}Z`;
  };
  return `<svg viewBox="-100 -100 200 200"><path d="${Array.from({ length: RAYS }, (_, i) => wedge(i)).join('')}"/></svg>`;
}

export function createUnveil(): { root: HTMLElement; show(state: GameState, weapon: number, golden?: boolean): void } {
  const picture = el('div', 'unveil-art');
  const name = el('b', 'unveil-name');
  const what = el('span', '');
  const shine = el('div', 'unveil-rays');
  shine.innerHTML = rays();
  const root = el('div', 'unveil', shine, picture, el('div', 'unveil-text', what, name));
  root.hidden = true;
  let timer = 0;
  return {
    root,
    show(state, weapon, golden = false) {
      clearTimeout(timer);
      picture.innerHTML = toPicture(weaponArt(state.levelId, weapon, 'item'));
      name.textContent = levelOf(state).weapons[weapon].name;
      what.textContent = golden ? 'Solid gold!' : 'New weapon!';
      setClass(root, 'golden', golden);
      // Out and in again, so the next one drops from the top too.
      root.hidden = true;
      void root.offsetWidth;
      setHidden(root, false);
      timer = window.setTimeout(() => setHidden(root, true), SHOWN_MS);
    },
  };
}
