/** The Challenges tab: six runs with an odd rule, and the trophies they leave on the shelf. */
import { toPicture } from './sprites.ts';
import type { ChallengeDef } from '../data/types.ts';
import { challengeOf } from '../engine/formulas.ts';
import { levelOf, type GameState } from '../engine/state.ts';
import { icon, type IconName } from './art/icons.ts';
import { withCard } from './cards.ts';
import { openDialog } from './dialog.ts';
import { button, el, setClass, setHidden, setText } from './dom.ts';
import type { Part, Ui } from './ui.ts';

/** Starts one, or with '' goes back to the normal run. */
export type ChangeRun = (id: string) => void;

export const goalOf = (state: GameState, { goal }: ChallengeDef): string => `Take ${goal} ${levelOf(state).placeWord[1]}`;

export function createChallenges(ui: Ui, change: ChangeRun): Part {
  const challenges = levelOf(ui.game.state).challenges ?? [];

  const ask = (def: ChallengeDef): void => openDialog(`Start ${def.name}?`, [
    el('p', '', def.text),
    el('ul', 'facts',
      el('li', '', `Goal: ${goalOf(ui.game.state, def).toLowerCase()}.`),
      el('li', '', `Prize: ${def.prize}`),
      el('li', '', 'You start with one rock. Your medals, perks and morale still count, but nothing is given to you at the start.'),
      el('li', '', 'Your normal run waits, and its army keeps earning. Go back to it any time.')),
  ], [
    { label: 'Start', main: true, run: () => change(def.id) },
    { label: 'Not now' },
  ], { careful: true });

  const now = el('div', 'desk');
  const nowName = el('h2');
  const nowText = el('p', 'about');
  now.append(nowName, nowText, button('big', () => openDialog('Give up this challenge?', [
    el('p', '', 'You go back to your normal run. You can try the challenge again later, from the start.'),
  ], [
    { label: 'Back to my normal run', main: true, run: () => change('') },
    { label: 'Keep going' },
  ], { careful: true }), 'Leave the challenge'));

  const cards = challenges.map((def) => {
    const art = el('span', 'friend-art');
    art.innerHTML = toPicture(icon(def.id as IconName));
    const does = el('span', 'about');
    const card = button('friend', () => {
      const { state } = ui.game;
      if (!challengeOf(state) && !state.trophies.includes(def.id)) ask(def);
    }, art, el('b', '', def.name), does);
    card.id = `challenge-${def.id}`;
    withCard(card, () => {
      const { state } = ui.game;
      const won = state.trophies.includes(def.id);
      const running = challengeOf(state);
      return {
        title: def.name,
        lines: [def.text, `<b>Goal:</b> ${goalOf(state, def).toLowerCase()}.`, `<b>Prize:</b> ${def.prize}`,
          won ? `<i>${def.won}</i>` : running === def ? 'This is what you are doing right now.' : running ? 'One challenge at a time.' : 'Click to start.'],
      };
    });
    return { def, card, does };
  });
  const about = el('p', 'about');
  const root = el('section', 'panel extra', now, el('h2', '', 'Challenges'), about, el('div', 'friends three', ...cards.map((c) => c.card)));
  root.setAttribute('aria-label', 'Challenges');

  return {
    root,
    update() {
      const { state } = ui.game;
      const running = challengeOf(state);
      setHidden(now, !running);
      if (running) {
        setText(nowName, `${running.name}: ${state.run.conquered} of ${running.goal}`);
        setText(nowText, `${running.text} Prize: ${running.prize}`);
      }
      setText(about, `Odd rules, one rock, and a prize that helps on every level. ${state.trophies.length} of ${challenges.length} won.`);
      for (const { def, card, does } of cards) {
        const won = state.trophies.includes(def.id);
        setClass(card, 'star', won);
        setClass(card, 'busy', running !== null && running !== def && !won);
        setText(does, won ? `Won! ${def.prize}` : def.text);
      }
    },
  };
}
