/** Earth, drawn by a kid from memory. Taken land gets scribbled in, the current target wiggles. */
import { conquestOrder, currentTarget, secondsToCapture, startOf, type Territory } from '../engine/formulas.ts';
import { formatPercent, formatTime } from '../engine/num.ts';
import { levelOf } from '../engine/state.ts';
import { doodle, type Doodle } from './art/pen.ts';
import { COASTLINES, FLAG_SPOTS, LANDS, WORLD_SIZE } from './art/world.ts';
import { withCard } from './cards.ts';
import { Bar, el, setClass, setText } from './dom.ts';
import type { Part, Ui } from './ui.ts';
import { number } from './words.ts';

const pathOf = (art: Doodle): string => art.frames[0].map((part) => part.d).join('');
const land = (points: number[], ink: 'gray' | 'blue'): Doodle => doodle((p) => p.blob(points, { ink }), ink, 2.2);

function middle(points: number[]): [number, number] {
  let x = 0;
  let y = 0;
  for (let i = 0; i < points.length; i += 2) {
    x += points[i];
    y += points[i + 1];
  }
  return [(x * 2) / points.length, (y * 2) / points.length];
}

function worldSvg(): string {
  const [width, height] = WORLD_SIZE;
  const coasts = COASTLINES.map((points) => `<path class="coast" d="${pathOf(land(points, 'gray'))}"/>`).join('');
  const lands = Object.entries(LANDS).map(([id, points]) => {
    const [x, y] = FLAG_SPOTS[id] ?? middle(points);
    const d = pathOf(land(points, 'blue'));
    return `<g class="land" id="land-${id}" tabindex="-1" role="img">
      <circle class="land-hit" cx="${x}" cy="${y}" r="30"/>
      <path class="land-shape" d="${d}"/><path class="land-scribble" d="${d}"/>
      <path class="land-flag" d="M${x} ${y + 6}l-1-32c8-6 14 3 24-2l0 15c-9 4-15-4-23 1"/>
    </g>`;
  }).join('');
  return `<svg viewBox="0 0 ${width} ${height}" class="world" role="group" aria-label="Map of the world. Use the arrow keys to look around.">
    <defs><pattern id="scribble" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)">
      <path d="M0 3.5q3-2 5.5 0t5.5 0M0 9q3-1.6 5.5 0t5.5 0" class="scribble-line"/></pattern></defs>
    ${coasts}${lands}</svg>`;
}

export function createMap(ui: Ui): Part {
  const title = el('div', 'map-title');
  const bar = new Bar('red');
  const status = el('div', 'map-status');
  const world = el('div', 'map-world');
  world.innerHTML = worldSvg();
  const diary = el('ol', 'diary');
  const root = el('section', 'panel map', el('div', 'map-now', title, bar.root, status), world, diary);
  root.setAttribute('aria-label', 'Map');

  const lands = new Map([...world.querySelectorAll<SVGGElement>('.land')].map((node) => [node.id.slice(5), node]));
  const find = (id: string): Territory | undefined => conquestOrder(ui.game.state).find((t) => t.id === id);
  for (const [id, node] of lands) {
    withCard(node as unknown as HTMLElement, () => {
      const { state } = ui.game;
      const territory = find(id);
      if (!territory) return null;
      const { numbers } = levelOf(state);
      const gives = `Worth +${formatPercent(territory.capital ? numbers.capitalBonus : numbers.normalTerritoryBonus)} loot for the rest of this run.`;
      const title = `${territory.name}${territory.capital ? ' (capital)' : ''}`;
      if (territory.position < state.run.conquered) return { title, lines: [`<i>${territory.captureLine}</i>`, gives] };
      if (territory.position === state.run.conquered) return { title, lines: ['You are fighting for this one right now.', targetLine(ui), gives] };
      return {
        title,
        lines: [
          `Number ${territory.position + 1} on the list. ${territory.wall ? `It hides behind ${territory.wall}.` : `${number(state, territory.health)} health.`}`, gives,
        ],
      };
    });
  }
  // One Tab stop for the whole map. The arrows walk through it in the order you conquer.
  world.addEventListener('keydown', (event) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const order = conquestOrder(ui.game.state);
    const at = order.findIndex((t) => `land-${t.id}` === document.activeElement?.id);
    lands.get(order[(at + step + order.length) % order.length].id)?.focus();
  });

  let drawnFor = '';
  return {
    root,
    update() {
      const { state } = ui.game;
      const target = currentTarget(state);
      const total = conquestOrder(state).length;
      setText(title, target ? `${target.name}${target.capital ? ', a capital' : ''}` : 'The whole world is yours');
      setText(status, target ? targetLine(ui) : `${total} of ${total} taken.`);
      bar.set(target ? (target.capital ? (state.run.siege?.damage ?? 0) / state.run.wall : state.run.territoryDamage / target.health) : 1);

      const key = `${state.run.start}/${state.run.conquered}`;
      if (key === drawnFor) return;
      drawnFor = key;
      const order = conquestOrder(state);
      for (const territory of order) {
        const node = lands.get(territory.id)!;
        const taken = territory.position < state.run.conquered;
        const now = territory === target;
        setClass(node, 'taken', taken);
        setClass(node, 'target', now);
        setClass(node, 'capital', territory.capital);
        node.setAttribute('tabindex', now || (!target && territory.position === 0) ? '0' : '-1');
        node.setAttribute('aria-label', `${territory.name}, ${taken ? 'yours' : now ? 'under attack' : 'not yours yet'}`);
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
  if (target.capital) {
    if (run.siege) return `Siege! ${formatTime(run.siege.left)} left.`;
    return `${target.wall}: ${number(state, run.wall)} wall health left. The guys with spoons are digging.`;
  }
  const left = `${number(state, target.health - run.territoryDamage, 'up')} health left`;
  const seconds = secondsToCapture(state);
  const place = `${run.conquered + 1} of ${conquestOrder(state).length}`;
  return Number.isFinite(seconds) ? `${left}, about ${formatTime(seconds)}. Number ${place}${state.progress.prestiges > 0 ? `, starting from ${startOf(state).name}` : ''}.` : `${left}. Number ${place}.`;
}
