/** Everything that lies on top of the battlefield canvas: the target, the siege, notes and messages. */
import { RULES } from '../data/rules.ts';
import { nuke, setStance, startSiege } from '../engine/actions.ts';
import type { Stance } from '../data/types.ts';
import { levelOf, type GameState } from '../engine/state.ts';
import { newLevelWaiting } from '../engine/travel.ts';
import {
  armySiegeShare, atCapital, conquestMult, conquestOrder, currentTarget, landingGift, lootPerSec, nukeReady, secondsToCapture, special, stanceOf,
} from '../engine/formulas.ts';
import { formatPercent, formatTime } from '../engine/num.ts';
import { icon } from './art/icons.ts';
import { toSvg } from './art/pen.ts';
import type { Battlefield } from './battlefield.ts';
import { withCard } from './cards.ts';
import type { Coach } from './coach.ts';
import { Bar, button, el, setClass, setHidden, setHtml, setOff, setText } from './dom.ts';
import { bestHint } from './hint.ts';
import { createMoves } from './moves.ts';
import type { Part, Ui } from './ui.ts';
import { lostWorld, number, siegeEstimate } from './words.ts';

const MESSAGE_MS = 5200;
/** With more messages waiting, each one still stays this long: enough to read a joke. */
const BUSY_MESSAGE_MS = 2600;
const MOST_WAITING = 4;
const STANCES: Stance[] = ['attack', 'defend', 'loot'];

export interface Field extends Part {
  say(text: string, kind?: 'good' | 'bad'): void;
  clearMessages(): void;
  /** Stops the needle of a Move, if one is swinging. */
  stopNeedle(): boolean;
}

/** Late in a run the elephants do more than half of the work. Say so, or the numbers look wrong. */
function stampedesHelp(state: GameState, seconds: number): boolean {
  const target = currentTarget(state);
  return target !== null && lootPerSec(state) * conquestMult(state) * seconds < (target.health - state.run.territoryDamage) / 2;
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
  // Everything here is yours, so what is up there?
  const telescope = button('telescope-button big ready', () => ui.lookUp());
  telescope.innerHTML = `${toSvg(icon('telescope'))}<span>Telescope: free</span>`;
  const landing = el('div', 'landing');
  const corner = el('div', 'corner', telescope, landing, siegeButton, estimate, coach.note, messages);
  const buffs = el('div', 'buffs');

  // ---- the one button on the first page
  const bonkButton = button('bonk-button big', (event) => {
    // A mouse or finger already bonked on the way down. This is for the keyboard.
    if (event.detail === 0) startBonk();
  }, 'Bonk.');
  // Bonks the moment it is pressed, and goes on while held, just like the battlefield itself.
  let holding = 0;
  const letGo = (): void => {
    clearInterval(holding);
    holding = 0;
  };
  bonkButton.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    letGo();
    startBonk();
    holding = window.setInterval(startBonk, 1000 / RULES.bonk.holdPerSecond);
  });
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) bonkButton.addEventListener(type, letGo);
  window.addEventListener('blur', letGo);
  bonkButton.id = 'bonk';

  const stances = STANCES.map((stance) => {
    const element = button('mode', () => {
      setStance(ui.game.state, stance);
      ui.refresh();
    });
    withCard(element, () => {
      const { state } = ui.game;
      const { invaders } = levelOf(state);
      if (!invaders) return null;
      const def = invaders.stances[stance];
      return {
        title: def.name,
        lines: [
          def.text,
          def.blocks ? `A blocked landing pays for the trouble: right now <b>${number(state, landingGift(state))}</b> loot.` : `Switch to Defend when ${invaders.name} are on their way.`,
        ],
      };
    }, false);
    return { stance, element };
  });
  const stanceBox = el('div', 'stances', ...stances.map((s) => s.element));
  stanceBox.setAttribute('role', 'group');
  stanceBox.setAttribute('aria-label', 'How your army fights');

  const hintButton = button('tool', () => {
    coach.hint(coach.current() === 'hint' ? null : bestHint(ui.game.state));
    ui.refresh();
  });
  hintButton.innerHTML = `${toSvg(icon('hint'))}<span>Hint</span>`;
  withCard(hintButton, () => ({ title: 'Hint', lines: ['Looks at your whole army and tells you the best next step.'] }), false);
  const fullButton = button('tool', () => ui.toggleFight());
  const tools = el('div', 'tools', hintButton, fullButton);

  const bigLoot = el('div', 'big-loot');

  const moves = createMoves(ui);
  const strip = el('div', 'strip', el('div', 'strip-start', stanceBox, moves.root), bonkButton, el('div', 'strip-end', buffs, tools));
  const root = el('section', 'field', el('div', 'stage', battlefield.canvas, bigLoot, target, corner, moves.needle), strip);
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
    stopNeedle: () => moves.stop(),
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
      const lost = run.siege ? null : lostWorld(state);
      if (lost) {
        setText(name, lost.name);
        bar.set(lost.share);
        setText(status, lost.status);
      }
      if (current && !lost) {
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
          setText(status, state.settings.showTimes && unlocked.rates && Number.isFinite(seconds) ? `falls in ${formatTime(seconds)}${stampedesHelp(state, seconds) ? ', mostly by stampede' : ''}` : `${number(state, current.health - run.territoryDamage, 'up')} health left`);
        }
      }
      if (current) {
        const waiting = current.capital && !run.siege;
        setHidden(siegeButton, !waiting);
        // The first capital has a lesson that explains sieges. One text at a time.
        setHidden(estimate, !waiting || coach.current() === 'siege');
        if (waiting) {
          setText(estimate, siegeEstimate(state));
          setClass(siegeButton, 'ready', armySiegeShare(state) >= 0.6);
        }
      }
      if (!current) for (const element of [siegeButton, estimate]) setHidden(element, true);
      setHtml(buffs, [
        run.frenzy > 0 ? `War Frenzy ${RULES.drops.frenzyMult}x: ${formatTime(run.frenzy)}` : '',
        run.fever > 0 ? `Bonk Fever ${RULES.drops.feverMult}x: ${formatTime(run.fever)}` : '',
      ].filter(Boolean).map((tag) => `<span class="tag">${tag}</span>`).join(''));
      moves.update();
      setHidden(tools, !unlocked.shop);
      const big = ui.fightIsBig();
      if (big) setText(bigLoot, `${number(state, run.loot, 'down')} loot`);
      setHtml(fullButton, toSvg(icon(big ? 'smaller' : 'bigger')));
      fullButton.setAttribute('aria-label', big ? 'Back to the whole page' : 'Watch the fight on the full screen');
      fullButton.title = big ? 'Back to the whole page (Escape)' : 'Watch the fight on the full screen';
      const red = special(state, 'bigRedButton');
      setHidden(redButton, !red || atCapital(state));

      const stance = stanceOf(state);
      setHidden(stanceBox, !stance);
      if (stance) {
        const { invaders } = levelOf(state);
        for (const { stance: id, element } of stances) {
          setHtml(element, `${toSvg(icon(id))}<span>${invaders!.stances[id].name}</span>`);
          element.setAttribute('aria-pressed', String(run.stance === id));
        }
        const coming = run.landingLeft > 0;
        setHidden(landing, !coming);
        if (coming) {
          setText(landing, `${invaders!.name} land on ${conquestOrder(state)[run.landingOn].name} in ${formatTime(run.landingLeft)}. ${stance.blocks ? 'You are ready.' : 'Switch to Defend!'}`);
          setClass(landing, 'ready', Boolean(stance.blocks));
        }
      } else {
        setHidden(landing, true);
      }
      setHidden(telescope, newLevelWaiting(state) === null);
      if (red) {
        setOff(redButton, !nukeReady(state));
        setHtml(redButton, `${toSvg(icon('nuke'))}<span>${run.nukeCooldown > 0 ? formatTime(run.nukeCooldown) : 'Press me'}</span>`);
        redButton.setAttribute('aria-label', red.name);
      }
    },
  };
}
