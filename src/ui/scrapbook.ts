/** The Scrapbook tab: a postcard from every place, each with a small game on it. */
import { RULES } from '../data/rules.ts';
import type { PostcardDef } from '../data/types.ts';
import { scorePostcard } from '../engine/actions.ts';
import { conquestOrder, postcardMult, postcardStars } from '../engine/formulas.ts';
import { formatPercent, formatTime } from '../engine/num.ts';
import { levelOf, type GameState } from '../engine/state.ts';
import { bitArt } from './art/bits.ts';
import { SHOWDOWN } from '../data/showdown.ts';
import { showdownOf, showdownOpen, showdownStars } from '../engine/showdown.ts';
import { lookOf, weaponArt } from './art/looks.ts';
import { toPicture } from './sprites.ts';
import { stampArt } from './art/scene.ts';
import { closeDialog, openDialog } from './dialog.ts';
import { button, el, setClass, setHidden, setHtml, setText } from './dom.ts';
import { createPlaySheet } from './minigame.ts';
import type { Part, Ui } from './ui.ts';
import { number } from './words.ts';

export const starsHtml = (stars: number): string => [1, 2, 3].map((n) => toPicture(stampArt(n <= stars))).join('');

/** The picture on the front of a postcard. */
export function frontArt(card: PostcardDef, levelId: string): string {
  if (card.weapon !== undefined) return toPicture(weaponArt(levelId, card.weapon, 'item'));
  return toPicture(bitArt(card.hero ?? (card.kind === 'odd' || card.kind === 'whack' || card.kind === 'throw' ? card.place! : card.good![0])));
}
const placeName = (state: GameState, card: PostcardDef): string =>
  card.place ? conquestOrder(state).find((t) => t.id === card.place)!.name : levelOf(state).weapons[card.weapon!].name;

const CHEERS = ['No star this time. Happens to the best Guys.', 'One star! Not bad at all.', 'Two stars! So close.', 'Three stars! Hang it on the fridge.'];

export function openPostcard(ui: Ui, i: number): void {
  const { state } = ui.game;
  const card = levelOf(state).postcards[i];
  const words = el('p', 'play-words');
  const stars = el('div', 'play-stars');
  const again = button('big main', () => begin(), 'Play again');
  const result = el('div', 'play-result', stars, words, again);
  const still = (): boolean => document.documentElement.classList.contains('still');
  const sheet = createPlaySheet(state.levelId, card, ui.game.rng, ui.sound, still, (won) => {
    const before = state.progress.postcards[i];
    const loot = scorePostcard(state, i, won);
    ui.sound.play(won === 3 ? 'fanfare' : won > 0 ? 'claim' : 'lose');
    setHtml(stars, starsHtml(won));
    const gained = Math.max(0, won - before) * RULES.postcards.starBonus;
    setText(words, [
      CHEERS[won],
      gained > 0 ? `+${formatPercent(gained)} loot, forever.` : '',
      loot > 0 ? `This game paid ${number(state, loot)} loot.` : '',
    ].filter(Boolean).join(' '));
    setClass(result, 'off', false);
    ui.refresh();
  });
  const begin = (): void => {
    setClass(result, 'off', true);
    sheet.start();
    if (document.activeElement instanceof HTMLButtonElement) document.activeElement.blur();
  };
  openDialog(card.title, [el('p', 'play-how', card.how), el('div', 'play-stage', sheet.root, result)], [{ label: 'Put it back' }], {
    careful: true, closed: () => sheet.stop(),
  });
  document.querySelector('.dialog')!.classList.add('play-dialog');
  begin();
}

export function createScrapbook(ui: Ui): Part {
  const bonus = el('p', 'about');
  const grid = el('div', 'postcards');
  const missing = el('p', 'about');
  // The last round with the boss can be played again, for the missing stars or for fun.
  const def = showdownOf(ui.game.state);
  const bossArt = el('span', 'postcard-art');
  bossArt.innerHTML = toPicture(lookOf(def.level).boss());
  const bossStars = el('span', 'postcard-stars');
  const rematch = button('postcard showdown-card', () => {
    closeDialog();
    ui.openShowdown();
  }, bossArt, el('span', 'postcard-words', el('b', '', def.title), el('span', 'postcard-place', def.how), bossStars,
    el('span', 'postcard-rest', `Every star makes loot and might ${formatPercent(SHOWDOWN.starBonus)} bigger, on every level.`)));
  grid.append(rematch);
  const { levelId } = ui.game.state;
  const cards = levelOf(ui.game.state).postcards.map((card, i) => {
    const art = el('span', 'postcard-art');
    art.innerHTML = frontArt(card, levelId);
    const stars = el('span', 'postcard-stars');
    const rest = el('span', 'postcard-rest');
    const root = button('postcard', () => {
      closeDialog();
      openPostcard(ui, i);
    }, art, el('span', 'postcard-words', el('b', '', card.title), el('span', 'postcard-place', placeName(ui.game.state, card)), stars, rest));
    grid.append(root);
    return { root, stars, rest };
  });
  return {
    root: el('section', 'panel scrapbook', el('h2', '', 'Scrapbook'), bonus, grid, missing),
    update() {
      const { state } = ui.game;
      const { postcards, postcardRest } = state.progress;
      setText(bonus, `${postcardStars(state)} of ${cards.length * 3} stars. Each star is worth +${formatPercent(RULES.postcards.starBonus)} loot, forever: +${formatPercent(postcardMult(state) - 1)} so far. Every game with a star also pays loot, once every ${formatTime(RULES.postcards.restSeconds)}.`);
      setHidden(rematch, !showdownOpen(state));
      setHtml(bossStars, starsHtml(showdownStars(state)));
      let hidden = 0;
      cards.forEach(({ root, stars, rest }, i) => {
        const found = postcards[i] >= 0;
        if (!found) hidden += 1;
        setHidden(root, !found);
        if (!found) return;
        setHtml(stars, starsHtml(postcards[i]));
        const left = postcardRest[i];
        setClass(root, 'ready', left <= 0);
        setText(rest, left > 0 ? `just for fun, pays again in ${formatTime(left)}` : 'pays loot');
      });
      setHidden(missing, hidden === 0);
      setText(missing, `${hidden} more to find. Every new ${levelOf(state).placeWord[0]} sends one, and so does one of your weapons.`);
    },
  };
}
