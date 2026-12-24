/** Everything that lies on top of the battlefield canvas: the target, the siege, notes and messages. */
import { RULES } from '../data/rules.ts';
import { nuke, startSiege } from '../engine/actions.ts';
import {
  armySiegeShare, atCapital, currentTarget, nukeReady, secondsToCapture, special,
} from '../engine/formulas.ts';
import { formatPercent, formatTime } from '../engine/num.ts';
import { icon } from './art/icons.ts';
import { toSvg } from './art/pen.ts';
import type { Battlefield } from './battlefield.ts';
import { withCard } from './cards.ts';
import type { Coach } from './coach.ts';
import { Bar, button, el, setClass, setHidden, setHtml, setOff, setText } from './dom.ts';
import type { Part, Ui } from './ui.ts';
import { nextGoal, number, siegeEstimate } from './words.ts';

const MESSAGE_MS = 5200;
/** With more messages waiting, each one still stays this long: enough to read a joke. */
const BUSY_MESSAGE_MS = 2600;
const MOST_WAITING = 4;

export interface Field extends Part {
  say(text: string, kind?: 'good' | 'bad'): void;
  clearMessages(): void;
}

export function createField(ui: Ui, battlefield: Battlefield, coach: Coach, startBonk: () => void): Field {
  // ---- target, top right
  const name = el('div', 'target-name');
  const bar = new Bar('red');
  const status = el('div', 'target-status');
  const siegeButton = button('siege-button big', () => {
    if (startSiege(ui.game.state, ui.game.emit)) ui.refresh();
  }, 'Siege!');
  const estimate = el('div', 'siege-estimate');
  const goalText = el('span');
  const goal = el('div', 'goal', goalText);
  const redButton = button('red-button', () => {
    if (nuke(ui.game.state, ui.game.emit)) ui.refresh();
  });
  withCard(redButton, () => {
    const { state } = ui.game;
    const button = special(state, 'bigRedButton');
    if (!button) return null;
    const target = currentTarget(state);
    return {
      title: button.name,
      lines: [
        button.text,
        state.run.nukeCooldown > 0 ? `Ready again in ${formatTime(state.run.nukeCooldown)}.`
          : target?.capital ? 'It does nothing to capitals.' : target ? `Ready. Click to take ${target.name}.` : 'Nothing left to press it for.',
      ],
    };
  }, false);
  const target = el('div', 'target', name, bar.root, status, redButton);

  // ---- notes and messages, top left
  const messages = el('div', 'messages');
  messages.setAttribute('role', 'log');
  const corner = el('div', 'corner', siegeButton, estimate, goal, coach.note, messages);
  const buffs = el('div', 'buffs');

  // ---- the one button on the first page
  const bonkButton = button('bonk-button big', startBonk, 'Bonk.');
  bonkButton.id = 'bonk';

  const strip = el('div', 'strip', bonkButton, buffs);
  const root = el('section', 'field', el('div', 'stage', battlefield.canvas, target, corner), strip);
  root.setAttribute('aria-label', 'Battlefield');

  const waiting: { text: string; kind: string }[] = [];
  const shown: { element: HTMLElement; since: number }[] = [];
  function showMessages(): void {
    const now = performance.now();
    const room = root.clientWidth < 480 ? 1 : 2;
    while (shown.length > 0 && now - shown[0].since > (waiting.length > 0 && shown.length >= room ? BUSY_MESSAGE_MS : MESSAGE_MS)) {
      shown.shift()!.element.remove();
    }
    while (waiting.length > 0 && shown.length < room) {
      const { text, kind } = waiting.shift()!;
      const element = el('div', `message ${kind}`, text);
      shown.push({ element, since: now });
      messages.append(element);
    }
  }

  return {
    root,
    say(text, kind = 'good') {
      waiting.push({ text, kind });
      if (waiting.length > MOST_WAITING) waiting.shift();
      showMessages();
    },
    clearMessages() {
      waiting.length = shown.length = 0;
      messages.replaceChildren();
    },
    update() {
      showMessages();
      const { state } = ui.game;
      const { run, progress } = state;
      const { unlocked } = progress;
      const current = currentTarget(state);
      setHidden(target, !unlocked.shop || !current);
      setClass(root, 'in-siege', run.siege !== null);
      if (current) {
        const capital = current.capital;
        setText(name, capital ? current.wall! : current.name);
        if (capital) {
          bar.set(run.siege ? run.siege.damage / run.wall : 0);
          setText(status, run.siege
            ? `${formatTime(run.siege.left)} left, ${formatPercent(Math.floor((run.siege.damage / run.wall) * 100) / 100)} broken`
            : `Wall: ${number(state, run.wall)}${run.bestTry > 0 ? `. Best try: ${formatPercent(Math.floor(run.bestTry * 100) / 100)}` : ''}`);
        } else {
          bar.set(1 - run.territoryDamage / current.health);
          const seconds = secondsToCapture(state);
          setText(status, unlocked.rates && Number.isFinite(seconds) ? `falls in ${formatTime(seconds)}` : `${number(state, current.health - run.territoryDamage, 'up')} health left`);
        }
        const waiting = capital && !run.siege;
        setHidden(siegeButton, !waiting);
        // The first capital has a lesson that explains sieges. One text at a time.
        setHidden(estimate, !waiting || coach.current() === 'siege');
        if (waiting) {
          setText(estimate, siegeEstimate(state));
          setClass(siegeButton, 'ready', armySiegeShare(state) >= 0.6);
        }
      }
      // One text at a time: a lesson goes first.
      const next = coach.current() || run.siege ? null : nextGoal(state);
      setHidden(goal, next === null);
      if (next) setText(goalText, next);
      if (!current) for (const element of [siegeButton, estimate]) setHidden(element, true);
      setHtml(buffs, [
        run.frenzy > 0 ? `War Frenzy ${RULES.drops.frenzyMult}x: ${formatTime(run.frenzy)}` : '',
        run.fever > 0 ? `Bonk Fever ${RULES.drops.feverMult}x: ${formatTime(run.fever)}` : '',
      ].filter(Boolean).map((tag) => `<span class="tag">${tag}</span>`).join(''));
      const red = special(state, 'bigRedButton');
      setHidden(redButton, !red || atCapital(state));
      if (red) {
        setOff(redButton, !nukeReady(state));
        setHtml(redButton, `${toSvg(icon('nuke'))}<span>${run.nukeCooldown > 0 ? formatTime(run.nukeCooldown) : 'Press me'}</span>`);
        redButton.setAttribute('aria-label', red.name);
      }
    },
  };
}
