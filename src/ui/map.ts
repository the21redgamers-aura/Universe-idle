/** The map, drawn by a kid from memory: one per level. Taken land gets scribbled in, the current target wiggles. */
import { conquestOrder, currentTarget, secondsToCapture, startOf, type Territory } from '../engine/formulas.ts';
import { formatPercent, formatTime } from '../engine/num.ts';
import { levelOf, type GameState } from '../engine/state.ts';
import { lookOf, type MapArt } from './art/looks.ts';
import { doodle, type Pen } from './art/pen.ts';
import { WORLD_SIZE } from './art/world.ts';
import { hideCard, withCard } from './cards.ts';
import { Bar, button, el, setClass, setHidden, setText } from './dom.ts';
import { icon, type IconName } from './art/icons.ts';
import { lookNow, toPicture } from './sprites.ts';
import { SPECIALTY_BONUS } from '../data/specialties.ts';
import type { SouvenirEffect } from '../data/types.ts';
import { attackNext, choices, specialtyOf } from '../engine/specialties.ts';
import type { Part, Ui } from './ui.ts';
import { lostWorld, number, ofAll, specialtyLine } from './words.ts';

/** Without an end, the map starts over after every last page. */
const pagesNow = (state: GameState): Territory[] => conquestOrder(state).slice(-levelOf(state).numbers.territoryHealth.length);

const pathOf = (draw: (p: Pen) => void): string => doodle(draw, 'gray', 2.2).frames[0].map((part) => part.d).join('');

function worldSvg({ title, backdrop, orbits, lands, details, flags }: MapArt): string {
  const [width, height] = WORLD_SIZE;
  const coasts = backdrop.map(({ draw, look }) => `<path class="${look}" d="${pathOf(draw)}"/>`).join('');
  const shapes = Object.entries(lands).map(([id, draw]) => {
    const [x, y] = flags[id];
    const d = pathOf(draw);
    return `<g class="land" id="land-${id}" tabindex="-1" role="img">
      <circle class="land-hit" cx="${x}" cy="${y}" r="30"/>
      <path class="land-shape" d="${d}"/><path class="land-scribble" d="${d}"/>
      ${details[id] ? `<path class="land-detail" d="${pathOf(details[id])}"/>` : ''}
      <path class="land-flag" d="M${x} ${y + 6}l-1-32c8-6 14 3 24-2l0 15c-9 4-15-4-23 1"/>
    </g>`;
  }).join('');
  return `<svg viewBox="0 0 ${width} ${height}" class="world" role="group" aria-label="${title}. Use the arrow keys to look around.">
    <defs><pattern id="scribble" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)">
      <path d="M0 3.5q3-2 5.5 0t5.5 0M0 9q3-1.6 5.5 0t5.5 0" class="scribble-line"/></pattern></defs>
    ${orbits ? `<path class="orbit" d="${pathOf(orbits)}"/>` : ''}${coasts}${shapes}</svg>`;
}

const SPECIAL_ICONS: Record<SouvenirEffect, IconName> = { loot: 'magnet', fight: 'boots', bonk: 'snowGlobe', raid: 'lunchbox', drops: 'postcardStamp', chance: 'binoculars', moves: 'whistle', refill: 'keychain' };
const SPECIAL_WORDS: Record<SouvenirEffect, string> = { loot: 'loot', fight: 'army', bonk: 'bonks', raid: 'raids', drops: 'drops', chance: 'open spots', moves: 'Moves', refill: 'pantry' };

export function createMap(ui: Ui): Part {
  const title = el('div', 'map-title');
  const bar = new Bar('red');
  const status = el('div', 'map-status');
  const world = el('div', 'map-world');
  world.innerHTML = worldSvg(lookOf(ui.game.state.levelId).map);
  const next = el('div', 'next-places');
  next.setAttribute('role', 'group');
  next.setAttribute('aria-label', 'Attack next');
  const diary = el('ol', 'diary');
  const attack = (id: string): void => {
    const { state } = ui.game;
    if (!attackNext(state, id)) return;
    ui.sound.play('siege');
    hideCard();
    ui.refresh();
  };
  const root = el('section', 'panel map', el('div', 'map-now', title, bar.root, status), next, world, diary);
  root.setAttribute('aria-label', 'Map');

  const lands = new Map([...world.querySelectorAll<SVGGElement>('.land')].map((node) => [node.id.slice(5), node]));
  const find = (id: string): Territory | undefined => pagesNow(ui.game.state).find((t) => t.id === id);
  for (const [id, node] of lands) {
    node.addEventListener('click', () => attack(id));
    node.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      attack(id);
    });
    withCard(node as unknown as HTMLElement, () => {
      const { state } = ui.game;
      const territory = find(id);
      if (!territory) return null;
      const { numbers } = levelOf(state);
      const gives = `Worth +${formatPercent(territory.capital ? numbers.capitalBonus : numbers.normalTerritoryBonus)} loot for the rest of this run.`;
      const title = `${territory.name}${territory.capital ? ' (capital)' : ''}`;
      if (territory.position === state.run.rebels) return { title, lines: ['There is a protest, so its loot bonus is paused until it is over.', gives] };
      if (territory.position === state.run.lost) return { title, lines: [`${levelOf(state).invaders!.name} are sitting on it, so its loot bonus is paused. Your army is taking it back.`, gives] };
      const special = state.progress.firstCapitalDone ? [specialtyLine(id)].filter(Boolean) : [];
      if (territory.position < state.run.conquered) return { title, lines: [`<i>${territory.captureLine}</i>`, gives, ...special] };
      if (territory.position === state.run.conquered) return { title, lines: ['You are fighting for this one right now.', targetLine(ui), gives, ...special] };
      if (choices(state).some((place) => place.id === id)) return { title, lines: [...special, gives, '<b>Click to attack it next.</b> What you have already done keeps counting, so it costs nothing.'] };
      return {
        title,
        lines: [
          `Number ${territory.position + 1} on the list. ${territory.wall ? `It hides behind ${territory.wall}.` : `${number(state, territory.health)} health.`}`, gives, ...special,
        ],
      };
    });
  }
  // One Tab stop for the whole map. The arrows walk through it in the order you conquer.
  world.addEventListener('keydown', (event) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const order = pagesNow(ui.game.state);
    const at = order.findIndex((t) => `land-${t.id}` === document.activeElement?.id);
    lands.get(order[(at + step + order.length) % order.length].id)?.focus();
  });

  let nextFor = '';
  /** The places you can choose from, as buttons. */
  function drawChoices(box: HTMLElement, open: Territory[], now: string): void {
    const key = `${open.map((place) => place.id).sort().join()}/${now}/${lookNow()}`;
    if (key === nextFor) return;
    nextFor = key;
    // Always in the same order, so a button never jumps away from the pointer.
    const usual = levelOf(ui.game.state).continents.flatMap((continent) => continent.territories.map(({ id }) => id));
    box.replaceChildren(el('span', 'next-label', 'Attack'), ...[...open].sort((a, b) => usual.indexOf(a.id) - usual.indexOf(b.id)).map((place) => {
      const effect = specialtyOf(place.id);
      const art = el('span', 'next-art');
      if (effect) art.innerHTML = toPicture(icon(SPECIAL_ICONS[effect]));
      const element = button('mode next-place', () => attack(place.id), art, el('span', '', el('b', '', place.name), effect ? el('small', '', `+${formatPercent(SPECIALTY_BONUS[effect])} ${SPECIAL_WORDS[effect]}`) : ''));
      element.setAttribute('aria-pressed', String(place.id === now));
      withCard(element, () => ({ title: place.name, lines: [specialtyLine(place.id), place.id === now ? 'Your army is there right now.' : 'Attack this one next. What you have already done keeps counting, so it costs nothing.'] }), false);
      return element;
    }));
  }
  let drawnFor = '';
  return {
    root,
    update() {
      const { state } = ui.game;
      const target = currentTarget(state);
      const total = conquestOrder(state).length;
      setText(title, target ? `${target.name}${target.capital ? ', a capital' : ''}` : `${levelOf(state).name} is all yours`);
      setText(status, target ? targetLine(ui) : `${total} of ${total} taken.`);
      bar.set(target ? (target.capital ? (state.run.siege?.damage ?? 0) / state.run.wall : state.run.territoryDamage / target.health) : 1);

      const open = choices(state);
      // Pointless with one left.
      setHidden(next, open.length < 2);
      drawChoices(next, open, target?.id ?? '');

      const known = drawnFor !== '';
      root.style.setProperty('--flag', `var(--cloth-${state.settings.cloth})`);
      const key = `${state.run.order.join()}/${state.progress.firstCapitalDone}/${state.run.start}/${state.run.conquered}/${state.run.lost}/${state.run.rebels}`;
      if (key === drawnFor) return;
      drawnFor = key;
      const order = conquestOrder(state);
      for (const territory of pagesNow(state)) {
        const node = lands.get(territory.id)!;
        const taken = territory.position < state.run.conquered;
        const now = territory === target;
        // Only one that was taken just now plops, not all of them when the page opens.
        setClass(node, 'fresh', known && taken && (territory.position === state.run.conquered - 1));
        setClass(node, 'taken', taken);
        setClass(node, 'target', now);
        setClass(node, 'open', !now && open.includes(territory));
        setClass(node, 'lost', territory.position === state.run.lost || territory.position === state.run.rebels);
        setClass(node, 'capital', territory.capital);
        node.setAttribute('tabindex', now || (!target && territory === order[0]) ? '0' : '-1');
        node.setAttribute('aria-label', `${territory.name}, ${territory.position === state.run.rebels ? 'protesting' : territory.position === state.run.lost ? 'lost for now' : taken ? 'yours' : now ? 'under attack' : 'not yours yet'}`);
      }
      // The target is drawn last, so its wiggle is never under a neighbor.
      if (target) lands.get(target.id)!.parentElement!.append(lands.get(target.id)!);
      diary.replaceChildren(...order.slice(0, state.run.conquered).reverse().map((t) =>
        el('li', '', el('b', '', `${t.name}. `), t.captureLine)));
    },
  };
}

function targetLine(ui: Ui): string {
  const { state } = ui.game;
  const { run } = state;
  const target = currentTarget(state);
  if (!target) return '';
  const lost = lostWorld(state);
  if (lost && !run.siege) return `${lost.name}: ${lost.status}.`;
  if (target.capital) {
    if (run.siege) return `Siege! ${formatTime(run.siege.left)} left.`;
    return `${target.wall}: ${number(state, run.wall)} wall health left. The guys with spoons are digging.`;
  }
  const left = `${number(state, target.health - run.territoryDamage, 'up')} health left`;
  const seconds = secondsToCapture(state);
  const place = ofAll(state, run.conquered + 1);
  return state.settings.showTimes && Number.isFinite(seconds) ? `${left}, about ${formatTime(seconds)}. Number ${place}${state.progress.prestiges > 0 ? `, starting from ${startOf(state).name}` : ''}.` : `${left}. Number ${place}.`;
}
