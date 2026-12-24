/** The shelf after a capital: three souvenirs, and Guy can carry one of them. */
import { souvenirShelf, takeSouvenir } from '../engine/souvenirs.ts';
import { icon, type IconName } from './art/icons.ts';
import { closeDialog, openDialog } from './dialog.ts';
import { button, el } from './dom.ts';
import { toPicture } from './sprites.ts';
import type { Ui } from './ui.ts';

export function openSouvenirDialog(ui: Ui): void {
  const shelf = souvenirShelf(ui.game.state);
  if (shelf.length === 0) return;
  const cards = shelf.map((def) => {
    const picture = el('span', 'start-art');
    picture.innerHTML = toPicture(icon(def.id as IconName));
    return button('start souvenir', () => {
      if (!takeSouvenir(ui.game.state, def.id)) return;
      closeDialog();
      ui.sound.play('claim');
      ui.say(`${def.name} packed. ${def.joke}`);
      ui.refresh();
    }, picture, el('b', '', def.name), el('span', '', def.text), el('i', '', def.joke));
  });
  openDialog('Pick a souvenir', [
    el('p', '', 'Every capital has a gift shop. Guy keeps one thing, and it helps until he retires.'),
    el('div', 'starts', ...cards),
  ], [{ label: 'Decide later' }], { careful: true });
}
