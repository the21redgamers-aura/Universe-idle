/** The page only one level has: friends in the galaxy. */
import { levelOf, type GameState } from '../engine/state.ts';
import { el } from './dom.ts';
import { createFriends, labIsReady } from './friends.ts';
import type { Part, Ui } from './ui.ts';

export function createExtra(ui: Ui): Part {
  if (levelOf(ui.game.state).friends) return createFriends(ui);
  return { root: el('section', 'panel extra'), update() {} };
}

/** There is something to choose there right now. */
export const extraIsReady = (state: GameState): boolean => labIsReady(state);
