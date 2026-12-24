/** Your army on the map: it marches from the place you took last to the one you attack, and leaves a trail. */
import { conquestOrder, currentTarget } from '../engine/formulas.ts';
import { generationOf, type GameState } from '../engine/state.ts';
import { lookOf, weaponArt } from './art/looks.ts';
import { guyArt, looksOf } from './art/scene.ts';
import { el } from './dom.ts';
import { lookNow, toPicture } from './sprites.ts';

type Spot = readonly [number, number];
const SVG = 'http://www.w3.org/2000/svg';
/** How many old legs of the trail stay visible, and how much each one bends. */
const LEGS = 6;
const BEND = 0.2;
/** Where on the way they are with nothing done, how far the damage brings them, and where they wait in front of a wall. */
const MARCH = { from: 0.1, to: 0.84, wall: 0.8 };
/** Nobody has walked anywhere yet: Guy lives a little south-west of the first place. */
const HOME: Spot = [-95, 62];

/** The top of the bend between two places. It always bends up, like something thrown. */
function top(from: Spot, to: Spot): Spot {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  return [(from[0] + to[0]) / 2 - dy * BEND * Math.sign(dx || 1) * 0.35, (from[1] + to[1]) / 2 - Math.hypot(dx, dy) * BEND];
}

export function onTheWay(from: Spot, to: Spot, t: number): Spot {
  const middle = top(from, to);
  const at = (i: 0 | 1): number => (1 - t) ** 2 * from[i] + 2 * t * (1 - t) * middle[i] + t ** 2 * to[i];
  return [at(0), at(1)];
}

/** Places on the trail, oldest first, ending with the one under attack. */
export function trailOf(state: GameState): string[] {
  const { conquered } = state.run;
  return conquestOrder(state).slice(Math.max(0, conquered - LEGS), conquered + 1).map(({ id }) => id);
}

export function createCampaign(svg: SVGSVGElement, flags: Record<string, [number, number]>): (state: GameState) => void {
  const root = document.createElementNS(SVG, 'g');
  root.setAttribute('class', 'campaign');
  root.setAttribute('aria-hidden', 'true');
  const legs = Array.from({ length: LEGS + 1 }, () => root.appendChild(document.createElementNS(SVG, 'path')));
  const army = document.createElementNS(SVG, 'g');
  army.setAttribute('class', 'campaign-army');
  const frame = document.createElementNS(SVG, 'foreignObject');
  for (const [name, value] of [['x', '-106'], ['y', '-114'], ['width', '162'], ['height', '124']]) frame.setAttribute(name, value);
  const friend = el('span', 'campaign-friend');
  const guy = el('span', 'campaign-guy');
  frame.append(el('div', 'campaign-crew', friend, guy));
  army.append(frame);
  root.append(army);
  svg.append(root);
  let drawn = '';
  let dressed = '';
  let stood = '';

  return (state) => {
    const target = currentTarget(state);
    root.toggleAttribute('hidden', !target);
    if (!target) return;
    const { run, progress, levelId } = state;

    const places = trailOf(state);
    const home: Spot = [flags[places[0]][0] + HOME[0], flags[places[0]][1] + HOME[1]];
    const stops: Spot[] = run.conquered === 0 ? [home, flags[target.id]] : places.map((id) => flags[id]);
    const key = places.join();
    if (key !== drawn) {
      drawn = key;
      const from = legs.length - (stops.length - 1);
      legs.forEach((leg, i) => {
        const [a, b] = [stops[i - from], stops[i - from + 1]];
        leg.toggleAttribute('hidden', !a);
        if (!a) return;
        const middle = top(a, b);
        leg.setAttribute('d', `M${a.join(' ')}Q${middle.map((v) => v.toFixed(1)).join(' ')} ${b.join(' ')}`);
        leg.setAttribute('class', i === legs.length - 1 ? 'campaign-leg now' : 'campaign-leg');
        leg.style.opacity = String((i + 2) / (legs.length + 1));
      });
    }

    const share = target.capital ? MARCH.wall : MARCH.from + (MARCH.to - MARCH.from) * Math.min(1, run.territoryDamage / target.health);
    // Somebody took a world back, so the army is over there.
    const away = run.lost >= 0 ? conquestOrder(state)[run.lost] : null;
    const [x, y] = away ? flags[away.id] : onTheWay(stops.at(-2)!, stops.at(-1)!, share);
    const place = `translate(${x.toFixed(0)}px, ${y.toFixed(0)}px)`;
    if (place !== stood) army.style.transform = stood = place;

    const best = run.owned.reduce((found, count, i) => (count > 0 ? i : found), -1);
    const dress = `${progress.guySeed}/${generationOf(state)}/${state.settings.hat}/${best}/${lookNow()}`;
    if (dress === dressed) return;
    dressed = dress;
    guy.innerHTML = toPicture(guyArt({ ...looksOf(generationOf(state), progress.guySeed), wear: state.settings.hat }, 'lift', lookOf(levelId).space));
    friend.innerHTML = best >= 0 ? toPicture(weaponArt(levelId, best, 'troop')) : '';
  };
}
