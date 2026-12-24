/** The Relics tab: what is in Guy's pockets, and everything he found so far. */
import { carryRelic } from '../engine/actions.ts';
import { pockets } from '../engine/formulas.ts';
import { levelOf, type GameState } from '../engine/state.ts';
import { toPicture } from './sprites.ts';
import { relicArt } from './art/relics.ts';
import { withCard } from './cards.ts';
import { button, el, setClass, setHidden, setOff, setText } from './dom.ts';
import type { Part, Ui } from './ui.ts';

const MOST_POCKETS = 4;

export function createRelics(ui: Ui): Part {
  const relics = levelOf(ui.game.state).relics ?? [];
  const nameOf = (place: string): string => relics.find((relic) => relic.place === place)!.name;
  const move = (place: string): void => {
    if (carryRelic(ui.game.state, place)) ui.sound.play('upgrade');
    ui.refresh();
  };

  // ---- the pockets
  const slots = Array.from({ length: MOST_POCKETS }, (_, i) => {
    const art = el('span', 'friend-art');
    const name = el('b');
    const element = button('pocket', () => { const place = ui.game.state.progress.carried[i]; if (place) move(place); }, art, name);
    withCard(element, () => {
      const place = ui.game.state.progress.carried[i];
      const relic = relics.find((r) => r.place === place);
      if (!relic) return { title: 'An empty pocket', lines: ['Click a relic below to put it in here.'] };
      return {
        title: relic.name, lines: [relic.text, ui.game.state.run.siege ? 'Not during a siege. Both hands are busy.' : ''],
        action: { label: 'Take it out', ready: !ui.game.state.run.siege, run: () => move(relic.place) },
      };
    });
    return { element, art, name, shown: '' };
  });
  const about = el('p', 'about');

  // ---- everything found
  const found = el('p', 'about');
  const list = el('ul', 'friends');
  const cards = relics.map((relic) => {
    const art = el('span', 'friend-art');
    art.innerHTML = toPicture(relicArt(relic.place));
    const name = el('b');
    const does = el('span', 'about');
    const card = button('friend', () => move(relic.place), art, name, does);
    card.id = `relic-${relic.place}`;
    withCard(card, () => {
      const { state } = ui.game;
      const { carried } = state.progress;
      if (!state.progress.relics.includes(relic.place)) return { title: '???', lines: ['Something you have not found yet. Every place you take has a relic in it.'] };
      const inside = carried.includes(relic.place);
      const full = carried.length >= pockets(state);
      return {
        title: relic.name,
        lines: [`<i>${relic.story}</i>`, relic.text, state.run.siege ? 'You can swap again after the siege.'
          : inside ? 'In a pocket. Click to take it out.' : full ? `Click to carry it. It swaps with ${nameOf(carried[0])}, which you carried the longest.` : 'Click to put it in an empty pocket.'],
        action: { label: inside ? 'Take it out' : 'Carry it', ready: !state.run.siege, run: () => move(relic.place) },
      };
    });
    list.append(el('li', '', card));
    return { relic, card, name, does };
  });
  const root = el('section', 'panel extra', el('h2', '', 'Guy\'s pockets'), about, el('div', 'pockets', ...slots.map((slot) => slot.element)), el('h2', '', 'Your relics'), found, list);
  root.setAttribute('aria-label', levelOf(ui.game.state).extraTab ?? 'Relics');

  return {
    root,
    update() {
      const { progress, run } = ui.game.state;
      const room = pockets(ui.game.state);
      setText(about, `Only the ${room} relics in his pockets do something. ${run.siege ? 'No swapping during a siege.' : 'Swap them any time, but not during a siege.'}`);
      slots.forEach((slot, i) => {
        const place = progress.carried[i] ?? '';
        setHidden(slot.element, i >= room);
        setClass(slot.element, 'full', place !== '');
        setOff(slot.element, place === '' || run.siege !== null);
        if (slot.shown !== place) {
          slot.shown = place;
          slot.art.innerHTML = place ? toPicture(relicArt(place)) : '';
        }
        setText(slot.name, place ? nameOf(place) : 'Empty');
      });
      setText(found, `${progress.relics.length} of ${relics.length} found. They stay yours, even when Guy retires.`);
      for (const { relic, card, name, does } of cards) {
        const has = progress.relics.includes(relic.place);
        const inside = progress.carried.includes(relic.place);
        setClass(card, 'unknown', !has);
        setClass(card, 'star', inside);
        card.setAttribute('aria-pressed', String(inside));
        setText(name, has ? relic.name : '???');
        setText(does, has ? relic.text : 'Not found yet');
        setOff(card, !has || run.siege !== null);
      }
    },
  };
}

/** There is an empty pocket, and something to put in it. */
export const pocketIsEmpty = (state: GameState): boolean =>
  !state.run.siege && state.progress.carried.length < Math.min(pockets(state), state.progress.relics.length);
