/** Big moments on top of the fight: a new weapon, one that turns golden, a new captain, and a new ruler. None of them catches a click. */
import type { GameState } from '../engine/state.ts';
import { levelOf } from '../engine/state.ts';
import { captainArt, weaponArt } from './art/looks.ts';
import type { Doodle } from './art/pen.ts';
import { el, setClass, setHidden } from './dom.ts';
import { toPicture } from './sprites.ts';

const SHOWN_MS = 2300;
const VERSUS_MS = 2000;
const RAYS = 14;

export type Unveiling = 'weapon' | 'golden' | 'captain';
const WORDS: Record<Unveiling, string> = { weapon: 'New weapon!', golden: 'Solid gold!', captain: 'New captain!' };

function rays(): string {
  const wedge = (i: number): string => {
    const point = (angle: number): string => `${(Math.cos(angle) * 100).toFixed(1)} ${(Math.sin(angle) * 100).toFixed(1)}`;
    const from = (i / RAYS) * Math.PI * 2;
    return `M0 0L${point(from)}L${point(from + Math.PI / RAYS)}Z`;
  };
  return `<svg viewBox="-100 -100 200 200"><path d="${Array.from({ length: RAYS }, (_, i) => wedge(i)).join('')}"/></svg>`;
}

/** Plays the animation of a card from its start, and puts the card away after it. */
function player(root: HTMLElement, shownMs: number): () => void {
  let timer = 0;
  root.hidden = true;
  return () => {
    clearTimeout(timer);
    // Out and in again, so the next one starts at the beginning too.
    root.hidden = true;
    void root.offsetWidth;
    setHidden(root, false);
    timer = window.setTimeout(() => setHidden(root, true), shownMs);
  };
}

/** Guy against whoever guards a capital, before the first try at it. */
export function createVersus(): { root: HTMLElement; show(guy: Doodle, ruler: Doodle, place: string, wall: string): void } {
  const left = el('div', 'versus-guy');
  const right = el('div', 'versus-ruler');
  const where = el('b', '');
  const wallName = el('span', '');
  const root = el('div', 'versus', left, el('div', 'versus-vs', 'VS'), right, el('div', 'versus-text', where, wallName));
  const play = player(root, VERSUS_MS);
  return {
    root,
    show(guy, ruler, place, wall) {
      left.innerHTML = toPicture(guy);
      right.innerHTML = toPicture(ruler);
      where.textContent = place;
      wallName.textContent = wall;
      play();
    },
  };
}

export function createUnveil(): { root: HTMLElement; show(state: GameState, index: number, kind: Unveiling): void } {
  const picture = el('div', 'unveil-art');
  const name = el('b', 'unveil-name');
  const what = el('span', '');
  const shine = el('div', 'unveil-rays');
  shine.innerHTML = rays();
  const root = el('div', 'unveil', shine, picture, el('div', 'unveil-text', what, name));
  const play = player(root, SHOWN_MS);
  return {
    root,
    show(state, index, kind) {
      const { name: weapon, captain } = levelOf(state).weapons[index];
      const { levelId } = state;
      picture.innerHTML = toPicture(kind === 'captain' ? captainArt(levelId, index) : weaponArt(levelId, index, 'item'));
      name.textContent = kind === 'captain' ? captain : weapon;
      what.textContent = WORDS[kind];
      setClass(root, 'golden', kind === 'golden');
      setClass(root, 'person', kind === 'captain');
      play();
    },
  };
}
