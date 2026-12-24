/** The page only one level has: friends in the galaxy, relics in the universe, old Guys in the multiverse. */
import { levelOf, type GameState } from '../engine/state.ts';
import { el } from './dom.ts';
import { createFriends, labIsReady } from './friends.ts';
import { createGuys } from './guys.ts';
import { createRelics, pocketIsEmpty } from './relics.ts';
import type { Part, Ui } from './ui.ts';

export function createExtra(ui: Ui, decide: () => void): Part {
  const level = levelOf(ui.game.state);
  if (level.friends) return createFriends(ui);
  if (level.relics) return createRelics(ui);
  if (level.hands) return createGuys(ui, decide);
  return { root: el('section', 'panel extra'), update() {} };
}

/** There is something to choose there right now. */
export const extraIsReady = (state: GameState): boolean => labIsReady(state) || pocketIsEmpty(state);
