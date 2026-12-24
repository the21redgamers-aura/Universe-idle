/** Pick a sticker for a weapon, with what it would really do there. */
import { STICKERS, type StickerDef } from '../data/stickers.ts';
import { bonkValue } from '../engine/formulas.ts';
import { formatPercent } from '../engine/num.ts';
import { stick, stickerOf, stickerWorth, stuckOn } from '../engine/stickers.ts';
import { levelOf, type GameState } from '../engine/state.ts';
import { LEVELS } from '../data/levels/index.ts';
import { stickerArt } from './art/stickers.ts';
import { closeDialog, openDialog } from './dialog.ts';
import { button, el } from './dom.ts';
import { toPicture } from './sprites.ts';
import type { Ui } from './ui.ts';
import { number } from './words.ts';

/** "Your army: +12%." with the numbers of right now. */
export function stickerLine(state: GameState, { id }: StickerDef, weapon: number): string {
  const { plural } = levelOf(state).weapons[weapon];
  const worth = stickerWorth(state, id, weapon);
  if (id === 'bolt') {
    const move = levelOf(state).moves.find((one) => one.weapon === weapon);
    return move ? `"${move.name}" is ready ${worth}x as fast.` : `${plural} have no Move, so nothing.`;
  }
  if (id === 'smile') {
    const plain = bonkValue({ ...state, progress: { ...state.progress, stuck: state.progress.stuck.map((at, i) => (STICKERS[i].id === id ? -1 : at)) } });
    return `One bonk: ${number(state, plain, 'down')} to ${number(state, plain * worth, 'down')} loot.`;
  }
  const what = { star: 'Your army', clip: 'Your army', goose: 'Against walls' }[id];
  if (worth <= 1) return `${what}: nothing yet.`;
  return `${what}: +${formatPercent(worth - 1)}${worth < 1.001 ? ', so close to nothing' : ''}.`;
}

/** How to get the ones that are still missing on the sheet. */
const howTo = ({ owned, level }: StickerDef): string => (owned ? `Own ${owned} of one weapon to find another one.` : `Another one waits in ${LEVELS[level!].name.replace(/^The /, 'the ')}.`);

export function openStickers(ui: Ui, weapon: number): void {
  const { state } = ui.game;
  const { weapons } = levelOf(state);
  const here = stickerOf(state, weapon);
  const put = (def: StickerDef, spot: number): void => {
    if (!stick(state, def.id, spot)) return;
    closeDialog();
    ui.sound.play('paper');
    ui.refresh();
  };
  const cards = STICKERS.filter(({ id }) => state.stickers.includes(id)).map((def) => {
    const picture = el('span', 'sticker-art');
    picture.innerHTML = toPicture(stickerArt(def.id));
    const at = stuckOn(state, def.id);
    const where = at === weapon ? 'Sticks here' : at >= 0 ? `Now on the ${weapons[at].plural}` : 'Still on the sheet';
    const card = button('start sticker', () => put(def, at === weapon ? -1 : weapon), picture, el('div', '',
      el('b', '', def.name), el('span', 'sticker-where', where),
      el('div', '', def.text), el('div', 'sticker-worth', at === weapon ? `${stickerLine(state, def, weapon)} Click to peel it off.` : stickerLine(state, def, weapon)), el('i', '', def.joke)));
    card.setAttribute('aria-pressed', String(at === weapon));
    return card;
  });
  const [next] = STICKERS.filter(({ id }) => !state.stickers.includes(id));
  openDialog(`A sticker for the ${weapons[weapon].plural}`, [
    el('p', '', `One sticker for each weapon. Move them around as often as you like, they stick again every time.${here ? ' A new one swaps places with the old one.' : ''}`),
    el('div', 'sticker-list', ...cards),
    ...(next ? [el('p', 'sticker-next', howTo(next))] : []),
  ], [{ label: 'Done' }], { careful: true });
}
