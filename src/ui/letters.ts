/** A letter from a place you took: read it, pick one of two answers, see what happens. */
import { LETTERS } from '../data/letters.ts';
import type { LetterAnswer } from '../data/types.ts';
import { answerLetter, canAnswer, letterLoot, letterOf, letterPlace } from '../engine/letters.ts';
import { atCapital, currentTarget } from '../engine/formulas.ts';
import { formatPercent } from '../engine/num.ts';
import type { GameState } from '../engine/state.ts';
import { icon } from './art/icons.ts';
import { closeDialog, openDialog } from './dialog.ts';
import { button, el } from './dom.ts';
import { toPicture } from './sprites.ts';
import type { Ui } from './ui.ts';
import { inText, number, withPlace } from './words.ts';

/** What an answer gives, with real numbers. */
export function answerGives(state: GameState, answer: LetterAnswer): string {
  const { scrap, frenzy, hit, moves, chance = 1 } = answer;
  const gift = answer.loot ? `+${number(state, letterLoot(state, answer))} loot`
    : scrap ? `+${scrap} scrap for the Garage`
      : frenzy ? `War Frenzy for ${frenzy} s`
        : moves ? 'All your Moves are ready again'
          : atCapital(state) ? `${formatPercent(hit!)} of the wall gone`
            : `${formatPercent(hit!)} of ${inText(currentTarget(state)?.name ?? '')} taken at once`;
  return chance < 1 ? `${formatPercent(chance)} chance: ${gift}` : gift;
}

export function openLetter(ui: Ui): void {
  const { state, rng, emit } = ui.game;
  const letter = letterOf(state);
  if (!letter || !canAnswer(state)) return;
  const place = letterPlace(state);
  const answers = letter.answers.map((answer, i) => button('answer', () => {
    const done = answerLetter(state, i, rng, emit);
    if (!done) return closeDialog();
    ui.sound.play(done.good ? 'claim' : 'goose');
    ui.refresh();
    const won = done.good ? el('p', 'letter-gift', done.loot > 0 ? `+${number(state, done.loot)} loot` : gives[i].replace(/^.*chance: /, '')) : el('p', 'letter-gift nothing', 'Nothing this time.');
    openDialog(letter.title, [el('p', 'letter-text', withPlace(done.good ? answer.result : answer.bad!, place)), won], [{ label: done.good ? 'Nice' : 'Oh well', main: true }]);
  }, el('b', '', answer.label), el('span', '', '')));
  const gives = letter.answers.map((answer) => answerGives(state, answer));
  answers.forEach((element, i) => element.querySelector('span')!.append(gives[i]));
  const stamp = el('span', 'letter-stamp');
  stamp.innerHTML = toPicture(icon('letter'));
  openDialog(letter.title, [
    el('div', 'letter', stamp, el('p', 'letter-text', withPlace(letter.text, place)), el('p', 'letter-from', `Greetings from ${inText(place)}`)),
    el('div', 'answers', ...answers),
  ], [{ label: 'Answer later' }], { careful: true });
}

export const letterLines = (state: GameState): string[] => [
  `${letterPlace(state)} wrote to you. Pick one of two answers, and something happens.`,
  `The letter waits until you answer it. The next one comes about ${LETTERS.everySeconds / 60} minutes later.`,
];
