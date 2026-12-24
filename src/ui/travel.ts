/** Where to? Every level you have been to, and how it is doing. */
import { toPicture } from './sprites.ts';
import { conquestOrder } from '../engine/formulas.ts';
import { openLevels } from '../engine/travel.ts';
import { levelOf, type GameState } from '../engine/state.ts';
import { icon } from './art/icons.ts';
import { lookOf } from './art/looks.ts';
import { closeDialog, openDialog } from './dialog.ts';
import { button, el } from './dom.ts';
import type { Ui } from './ui.ts';
import { places } from './words.ts';

export function openTravelDialog(ui: Ui, go: (levelId: string) => void, watchAgain: () => void): void {
  const { state } = ui.game;
  const cards = openLevels(state).filter((id) => id === state.levelId || state.parked[id]).map((id) => {
    const here = id === state.levelId;
    const there: GameState = here ? state : { ...state, levelId: id, run: state.parked[id].run, progress: state.parked[id].progress };
    const total = conquestOrder(there).length;
    const picture = el('span', 'start-art');
    picture.innerHTML = toPicture(icon(lookOf(id).icon));
    const card = button('start', () => {
      closeDialog();
      if (!here) go(id);
    }, picture, el('b', '', levelOf(there).name),
    el('span', '', there.progress.endless ? `${places(there, there.run.conquered)}, and no end` : there.run.conquered >= total ? 'All yours' : `${there.run.conquered} of ${places(there, total)}`),
    el('span', '', here ? 'You are here' : 'Click to visit'));
    card.setAttribute('aria-current', String(here));
    return card;
  });
  openDialog('Where to?', [
    el('p', '', 'Each place has its own army, loot, medals and perks. The one you leave keeps going by itself, and tells you what it did when you come back. Achievements count everywhere.'),
    el('div', 'starts two', ...cards),
  ], [
    { label: 'Stay here', main: true },
    { label: 'Watch the zoom again', run: watchAgain },
  ]);
}
