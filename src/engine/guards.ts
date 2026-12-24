/** The last level: Guys from before guard every page, and you beat them at rock, paper, scissors. */
import { HANDS, type Hand } from '../data/types.ts';
import { RULES } from '../data/rules.ts';
import { levelOf, wholeFamily, type Ancestor, type GameState } from './state.ts';

export interface Guard extends Ancestor {
  /** The throw they start with, and come back to. */
  favorite: Hand;
  /** Nobody in your family: a Guy from someone else's notebook. */
  stranger: boolean;
}

const after = (hand: Hand, steps: number): Hand => HANDS[(HANDS.indexOf(hand) + steps) % HANDS.length];
/** Paper beats Rock, Scissors beats Paper, Rock beats Scissors. */
export const beaterOf = (hand: Hand): Hand => after(hand, 1);

/** The same numbers for the same save, from 0 up to 1. */
function fixed(seed: number, n: number): number {
  let t = Math.imul(seed ^ Math.imul(n + 1, 0x9e3779b1), 0x2c1b3c6d);
  t = Math.imul(t ^ (t >>> 13), 0x297a2d39);
  return ((t ^ (t >>> 15)) >>> 0) / 4294967296;
}

function stranger(created: number, i: number): Ancestor {
  const pick = (n: number, [low, high]: readonly [number, number]): number => Math.round(low + (high - low) * fixed(created, i * 10 + n));
  const { seconds, bonksPerSecond, medals } = RULES.strangers;
  const time = pick(1, seconds);
  return { generation: 0, seed: pick(2, [1, 2 ** 30]), medals: pick(3, medals), territories: pick(4, [3, 11]), seconds: time, bonks: Math.round((time * pick(5, bonksPerSecond)) / 100) };
}

/** What each of them was better at than the others decides the throw: hitting, collecting or hurrying. */
function withFavorites(guys: Ancestor[]): Guard[] {
  const rank = (of: (guy: Ancestor) => number) => (guy: Ancestor): number => guys.filter((other) => of(other) < of(guy)).length;
  const ranks = [rank((g) => g.bonks / Math.max(1, g.seconds)), rank((g) => g.medals), rank((g) => -g.seconds)];
  return guys.map((guy, i) => {
    const scores = ranks.map((of, h) => of(guy) + ((guy.seed + h) % 3) * 0.1);
    // The first Guy only ever had the one rock.
    const first = i === guys.length - 1;
    return { ...guy, stranger: guy.generation === 0, favorite: first ? 'rock' : HANDS[scores.indexOf(Math.max(...scores))] };
  });
}

const cache = new WeakMap<GameState, { key: string; guards: Guard[] }>();

/**
 * One for every page. It goes back through the family: the newest first, and on the last page the first Guy of all.
 * A small family gets help from strangers.
 */
export function guards(state: GameState): Guard[] {
  const count = levelOf(state).numbers.territoryHealth.length;
  const family = wholeFamily(state);
  const key = `${state.levelId}/${family.length}/${state.createdAt}/${count}`;
  const known = cache.get(state);
  if (known?.key === key) return known.guards;
  const first: Ancestor = family[0]?.generation === 1 ? family[0] : { ...stranger(state.createdAt, 99), generation: 1, seed: 0 };
  const others = family.filter((guy) => guy !== first).reverse();
  const places = count - 1;
  const chosen = others.length > places
    // Evenly spread, so every part of the family gets a turn.
    ? Array.from({ length: places }, (_, i) => others[Math.round((i * (others.length - 1)) / (places - 1))])
    : [...Array.from({ length: places - others.length }, (_, i) => stranger(state.createdAt, i)), ...others];
  const list = withFavorites([...chosen, first]);
  cache.set(state, { key, guards: list });
  return list;
}

export const guardAt = (state: GameState, position: number): Guard => {
  const all = guards(state);
  return all[position % all.length];
};

/** The rule is there, and known. */
export const handsAreOn = (state: GameState): boolean => levelOf(state).hands !== undefined && Boolean(state.progress.unlocked.hands);

/** What the guard of this page throws in each part of the fight. */
export function throwsAt(state: GameState, position: number): Hand[] {
  const { favorite, seed, generation } = guardAt(state, position);
  if (generation === 1) return [favorite, favorite, favorite];
  return [favorite, after(favorite, 1 + (Math.abs(seed + position) % 2)), favorite];
}

/** How much a win with this hand multiplies damage, with everything the family taught you. */
export function winMult(state: GameState, hand: Hand): number {
  const { win, perLesson, mostLessons } = levelOf(state).hands!;
  return win + perLesson * Math.min(mostLessons, state.progress.lessons[HANDS.indexOf(hand)]);
}

/** Damage for this throw against that one. */
export function throwMult(state: GameState, mine: Hand, theirs: Hand): number {
  const { tie, lose } = levelOf(state).hands!;
  return mine === theirs ? tie : beaterOf(theirs) === mine ? winMult(state, mine) : lose;
}
