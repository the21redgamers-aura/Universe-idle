/** Letters from places you took. One waits at a time, for as long as it takes. The texts are in data/letters.ts. */
import { LETTERS, LETTER_TEXTS } from '../data/letters.ts';
import type { LetterAnswer, LetterDef } from '../data/types.ts';
import { dealDamage, gainLoot } from './actions.ts';
import { ignoreEvents, type EventSink } from './events.ts';
import { atCapital, conquestOrder, currentTarget, levelIsDone, might, moveUnlocked } from './formulas.ts';
import { addScrap } from './garage.ts';
import { rngFor, type Rng } from './rng.ts';
import { levelOf, type GameState } from './state.ts';

export const letterOf = (state: GameState): LetterDef | undefined => LETTER_TEXTS.find(({ id, level }) => id === state.run.letter && level === state.levelId);

/** The name of the place it comes from. */
export const letterPlace = (state: GameState): string => conquestOrder(state).find(({ id }) => id === state.run.letterFrom)?.name ?? levelOf(state).name;

const firstRun = (state: GameState): boolean => state.levelId === 'earth' && state.pages === 0 && state.progress.prestiges === 0;
const mailComes = (state: GameState): boolean =>
  state.run.conquered >= (firstRun(state) ? LETTERS.fromTakenFirst : LETTERS.fromTaken) && !levelIsDone(state);

/** Not in the middle of a siege or while something is on fire. */
export const canAnswer = (state: GameState): boolean => letterOf(state) !== undefined && !state.run.siege && state.run.lost < 0 && !levelIsDone(state);

/** The post office has its own luck, so a letter changes nothing else, and loading a save again does not change the letter. */
const postLuck = (state: GameState): Rng => rngFor({ seed: state.progress.guySeed + (state.progress.letters.length + 1) * 7919 + state.stats.letters * 104729 });

/** Only while playing. */
export function tickLetters(state: GameState, dt: number, emit: EventSink = ignoreEvents): void {
  const { run, progress } = state;
  if (run.letter !== '' || !mailComes(state)) return;
  run.letterIn = Math.max(0, run.letterIn - dt);
  if (run.letterIn > 0) return;
  const rng = postLuck(state);
  const hasMoves = levelOf(state).moves.some((_, i) => moveUnlocked(state, i));
  const possible = LETTER_TEXTS.filter(({ level, answers }) => level === state.levelId && (hasMoves || !answers.some(({ moves }) => moves)));
  let fresh = possible.filter(({ id }) => !progress.letters.includes(id));
  if (fresh.length === 0) {
    // All read. Start over, but not with the one that was just here.
    progress.letters = progress.letters.slice(-1);
    fresh = possible.filter(({ id }) => !progress.letters.includes(id));
  }
  const { id } = fresh[Math.floor(rng.next() * fresh.length)];
  const senders = conquestOrder(state).slice(0, run.conquered).filter(({ position }) => position !== run.rebels);
  run.letter = id;
  run.letterFrom = senders[Math.floor(rng.next() * senders.length)].id;
  run.letterIn = LETTERS.everySeconds;
  progress.letters.push(id);
  emit({ type: 'letterCame' });
}

/** War Frenzy does not count, so there is no reason to wait for one. */
export const letterLoot = (state: GameState, { loot = 0 }: LetterAnswer): number => loot * might(state);

/** Null when it could not be answered now. */
export function answerLetter(state: GameState, which: number, rng: Rng, emit: EventSink = ignoreEvents): { answer: LetterAnswer; good: boolean; loot: number } | null {
  const answer = letterOf(state)?.answers[which];
  if (!answer || !canAnswer(state)) return null;
  const { run } = state;
  run.letter = run.letterFrom = '';
  state.stats.letters += 1;
  const good = rng.next() < (answer.chance ?? 1);
  if (!good) return { answer, good, loot: 0 };
  const loot = letterLoot(state, answer);
  if (loot > 0) gainLoot(state, loot);
  if (answer.scrap) addScrap(state, answer.scrap);
  if (answer.frenzy) run.frenzy = Math.max(run.frenzy, answer.frenzy);
  if (answer.moves) run.moves.fill(0);
  if (answer.hit) {
    if (atCapital(state)) run.wall *= 1 - answer.hit;
    else dealDamage(state, currentTarget(state)!.health * answer.hit, emit);
  }
  return { answer, good, loot };
}
