/** The Old Guys tab: your three hands, who guards the pages, and at the very end what to do with the notebook. */
import { throwHand } from '../engine/actions.ts';
import { RULES } from '../data/rules.ts';
import { HANDS, type Hand } from '../data/types.ts';
import { conquestOrder, enemyHand, extraPages, handOf, rulerMult } from '../engine/formulas.ts';
import { beaterOf, guardAt, winMult, type Guard } from '../engine/guards.ts';
import { formatTime, guyName } from '../engine/num.ts';
import { levelOf, type GameState } from '../engine/state.ts';
import { guardArt } from './art/defenders.ts';
import { icon } from './art/icons.ts';
import { toSvg } from './art/pen.ts';
import { toPicture } from './sprites.ts';
import { looksOf } from './art/scene.ts';
import { withCard } from './cards.ts';
import { button, el, setClass, setHidden, setHtml, setText } from './dom.ts';
import type { Part, Ui } from './ui.ts';
import { count, HAND_ICONS, HAND_NAMES, medals, number, times } from './words.ts';

export const guardName = (guard: Guard): string => (guard.stranger ? 'A Guy from another notebook' : guard.generation === 1 ? 'Guy, the first one' : guyName(guard.generation));

/** What you know about a hand, for its card here and on the battlefield. */
export function handLines(state: GameState, hand: Hand): string[] {
  const { tie, lose, mostLessons } = levelOf(state).hands!;
  const lessons = state.progress.lessons[HANDS.indexOf(hand)];
  const theirs = enemyHand(state);
  return [
    `Beats ${HAND_NAMES[beaten(hand)]} for <b>${times(winMult(state, hand))}</b> damage. The same hand is ${times(tie)}, and losing is ${times(lose)}.`,
    `${lessons === 0 ? 'Beat a Guy who likes this hand, and he teaches you a trick.' : `${count(state, lessons, 'trick')} learned from old Guys${lessons >= mostLessons ? '. That is all there is to know.' : '.'}`}`,
    theirs ? `Right now they throw ${HAND_NAMES[theirs]}.` : '',
  ];
}
const beaten = (hand: Hand): Hand => HANDS.find((other) => beaterOf(other) === hand)!;

export function createGuys(ui: Ui, decide: () => void): Part {
  const hands = HANDS.map((hand) => {
    const art = el('span', 'friend-art');
    art.innerHTML = toSvg(icon(HAND_ICONS[hand]));
    const does = el('span', 'about');
    const element = button('friend', () => {
      pickHand(ui.game.state, hand);
      ui.refresh();
    }, art, el('b', '', HAND_NAMES[hand]), does);
    withCard(element, () => ({ title: HAND_NAMES[hand], lines: handLines(ui.game.state, hand) }), false);
    return { hand, element, does };
  });

  const { territoryHealth } = levelOf(ui.game.state).numbers;
  const cards = territoryHealth.map((_, i) => {
    const art = el('span', 'friend-art');
    const name = el('b');
    const where = el('span', 'about');
    const element = el('div', 'friend guard', art, name, where);
    element.tabIndex = 0;
    withCard(element, () => {
      const { state } = ui.game;
      const guard = guardAt(state, i);
      if (!met(state, i)) return { title: '???', lines: ['Somebody stands on that page. You will know him when you see him.'] };
      return {
        title: guardName(guard),
        lines: [
          guard.stranger ? 'He looks just like you, but somebody else drew him.' : `Retired after ${formatTime(guard.seconds)} with ${medals(state, guard.medals)} and ${number(state, guard.bonks)} bonks.`,
          guard.generation === 1 ? 'He only has the one rock, so he always throws Rock.' : `He likes ${HAND_NAMES[guard.favorite]}, but halfway through he tries something else. Beat him, and he teaches you his ${HAND_NAMES[guard.favorite]}.`,
        ],
      };
    });
    return { element, art, name, where, shown: '' };
  });

  const deskText = el('p', 'about');
  const box = el('div', 'desk', el('h2', '', 'Your notebook'), deskText, button('big main', decide, 'Decide what happens now'));
  const root = el('section', 'panel extra', box, el('h2', '', 'Your hands'),
    el('p', 'about', 'Paper beats Rock, Scissors beats Paper, Rock beats Scissors. Switch any time, even during a siege.'), el('div', 'friends three', ...hands.map((h) => h.element)),
    el('h2', '', 'Who guards the pages'), el('div', 'friends', ...cards.map((c) => c.element)));
  root.setAttribute('aria-label', levelOf(ui.game.state).extraTab ?? 'Old Guys');

  return {
    root,
    update() {
      const { state } = ui.game;
      const { progress, run } = state;
      const now = handOf(state);
      setHidden(box, !progress.unlocked.world);
      const extra = extraPages(state);
      setText(deskText, extra > 0
        ? `Furthest page so far: ${extra + cards.length} of ${RULES.endings.lastPage}. Every new page gives ${times(RULES.endings.newPageLoot)} loot for good, and together that is ${number(state, rulerMult(state))} times as much.`
        : 'You drew all of it, so you decide what happens.');
      for (const { hand, element, does } of hands) {
        setClass(element, 'star', hand === now);
        element.setAttribute('aria-pressed', String(hand === now));
        setText(does, `Beats ${HAND_NAMES[beaten(hand)]}: ${times(winMult(state, hand))} damage`);
      }
      const pages = conquestOrder(state).slice(-cards.length);
      cards.forEach((card, i) => {
        const page = pages[i];
        const guard = guardAt(state, i);
        const known = met(state, i);
        const key = `${page.id}/${guard.generation}/${guard.seed}/${known}`;
        if (card.shown !== key) {
          card.shown = key;
          setHtml(card.art, toPicture(guardArt(page.id, looksOf(guard.stranger ? 2 : guard.generation, guard.seed))));
        }
        setClass(card.element, 'unknown', !known);
        setClass(card.element, 'star', page.position === run.conquered);
        setText(card.name, known ? guardName(guard) : '???');
        setText(card.where, !known ? page.name : page.position < run.conquered ? `${page.name}: beaten` : page.position === run.conquered ? `${page.name}: right now` : page.name);
      });
    },
  };
}

/** You saw this one, in this run or an earlier one. */
const met = (state: GameState, position: number): boolean => position <= Math.max(state.run.conquered, state.progress.recordTerritories);

/** A press always wins from the perk that throws by itself. */
export function pickHand(state: GameState, hand: Hand): void {
  state.settings.autoHand = false;
  throwHand(state, hand);
}
