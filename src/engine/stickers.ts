/** Stickers: which ones were found, where they stick, and what a spot is worth. Numbers are in data/stickers.ts. */
import { STICKER, STICKERS, type StickerDef, type StickerId } from '../data/stickers.ts';
import { ignoreEvents, type EventSink } from './events.ts';
import { bonkValue, globalMult, might, weaponMight } from './formulas.ts';
import { levelOf, type GameState } from './state.ts';

const PLACE = Object.fromEntries(STICKERS.map(({ id }, i) => [id, i])) as Record<StickerId, number>;

/** The weapon with this sticker, or -1. */
export const stuckOn = (state: Pick<GameState, 'progress'>, id: StickerId): number => state.progress.stuck[PLACE[id]];

/** The sticker on a weapon. */
export const stickerOf = (state: GameState, weapon: number): StickerDef | undefined => STICKERS[state.progress.stuck.indexOf(weapon)];

/** Looked at once a second. A level counts from the moment you were there. */
export function findStickers(state: GameState, emit: EventSink = ignoreEvents): void {
  for (const { id, owned = Infinity, level = '' } of STICKERS) {
    if (state.stickers.includes(id)) continue;
    const there = level === state.levelId || level in state.parked;
    if (!there && !state.run.owned.some((count) => count >= owned)) continue;
    state.stickers.push(id);
    emit({ type: 'stickerFound', id });
  }
}

/** Sticks it on a weapon, or on nothing with -1. The one that was there goes to where this one came from. */
export function stick(state: GameState, id: StickerId, weapon: number): boolean {
  const { stuck } = state.progress;
  if (!state.stickers.includes(id) || weapon >= state.run.owned.length) return false;
  const old = stuck[PLACE[id]];
  const other = weapon >= 0 ? stuck.indexOf(weapon) : -1;
  if (other >= 0) stuck[other] = old;
  stuck[PLACE[id]] = weapon;
  return true;
}

/** What it would multiply on this weapon: the army, the army at a wall, a bonk, or how fast the Move is back. 1 is nothing. */
export function stickerWorth(state: GameState, id: StickerId, weapon: number): number {
  const at = (spot: number): GameState => {
    const stuck = state.progress.stuck.map((old, i) => (i === PLACE[id] ? spot : old === spot ? -1 : old));
    return { ...state, progress: { ...state.progress, stuck } };
  };
  if (id === 'bolt') return levelOf(state).moves.some((move) => move.weapon === weapon) ? STICKER.bolt : 1;
  if (id === 'goose') return wallHelp(at(weapon));
  const value = id === 'smile' ? bonkValue : might;
  return value(at(weapon)) / value(at(-1));
}

/** How much the Angry Goose helps the whole army at a wall. */
export function wallHelp(state: GameState): number {
  const weapon = stuckOn(state, 'goose');
  if (weapon < 0 || !state.run.owned[weapon]) return 1;
  return 1 + (STICKER.goose - 1) * (weaponMight(state, weapon) * globalMult(state)) / might(state);
}
