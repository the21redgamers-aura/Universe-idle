/** "New in the notebook": what was added since this save was last opened, but only what the player has met already. */
import { buildArt } from './art/builds.ts';
import { WHATS_NEW, type NewsDef } from '../data/whats-new.ts';
import type { GameState } from '../engine/state.ts';
import { freshNews } from '../engine/whats-new.ts';
import { icon } from './art/icons.ts';
import { captainOnFoot, lookOf, weaponArt } from './art/looks.ts';
import { partArt, wholeMachine } from './art/machine.ts';
import type { Doodle } from './art/pen.ts';
import { stickerArt } from './art/stickers.ts';
import { bitArt } from './art/bits.ts';
import { boxArt, ourFlagArt, portraitArt, rockArt } from './art/scene.ts';
import { openDialog } from './dialog.ts';
import { el } from './dom.ts';
import { toPicture } from './sprites.ts';

const ART: Record<NewsDef['id'], (state: GameState) => Doodle> = {
  raid: () => icon('lunchbox'),
  hide: () => boxArt(),
  rock: () => rockArt(),
  stunts: () => bitArt('meatball'),
  stickers: () => stickerArt('star'),
  showdown: (s) => lookOf(s.levelId).boss(),
  builds: (s) => buildArt(s.levelId, 5),
  mega: () => rockArt(),
  march: () => icon('boots'),
  golden: (s) => weaponArt(s.levelId, 0, 'item'),
  race: () => portraitArt({ hair: 1, hat: 1 }, 13),
  souvenirs: () => icon('snowGlobe'),
  garage: (s) => wholeMachine(s.garage),
  letters: () => icon('letter'),
  choose: () => icon('binoculars'),
  weather: () => icon('umbrella'),
  captains: (s) => captainOnFoot(s.levelId, Math.max(0, s.run.captains.findIndex(Boolean))),
  hats: () => portraitArt({ hair: 0, hat: 0, wear: 'duck' }, 13),
  gadgets: () => partArt('alarm'),
  flag: (s) => ourFlagArt(s.settings.cloth, s.settings.sign),
};

/** Says what is new, once. */
export function openNews(state: GameState): boolean {
  const fresh = freshNews(state);
  state.settings.newsSeen = WHATS_NEW.length;
  if (fresh.length === 0) return false;
  const list = el('ul', 'news-list');
  list.append(...fresh.map(({ id, title, text }) => {
    const picture = el('span', 'news-art');
    picture.innerHTML = toPicture(ART[id](state));
    return el('li', '', picture, el('div', '', el('b', '', title), el('div', '', text)));
  }));
  openDialog('New in the notebook', [list], [{ label: 'Show me', main: true }], { surprise: true });
  return true;
}
