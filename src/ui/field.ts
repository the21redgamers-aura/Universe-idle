/** Everything that lies on top of the battlefield canvas: the target, the siege, notes and messages. */
import { RULES } from '../data/rules.ts';
import { nuke, startSiege } from '../engine/actions.ts';
import {
  armySiegeShare, atCapital, currentTarget, nukeReady, secondsToCapture, special,
} from '../engine/formulas.ts';
import { formatPercent, formatTime } from '../engine/num.ts';
import { UNLOCKS, type GameState, type UnlockId } from '../engine/state.ts';
import { icon } from './art/icons.ts';
import { toSvg } from './art/pen.ts';
import type { Battlefield } from './battlefield.ts';
import { withCard } from './cards.ts';
import { Bar, button, el, setClass, setHidden, setHtml, setOff, setText } from './dom.ts';
import type { Part, Ui } from './ui.ts';
import { number, siegeEstimate } from './words.ts';

/** Notes that are only information go away by themselves after this long on screen. */
const READING_SECONDS = 22;
const MESSAGE_MS = 5200;

interface Note {
  text: (state: GameState, keyboard: boolean) => string;
  /** True once the player used the new thing. */
  used: (state: GameState, ui: Ui) => boolean;
  /** Stays until it is used or closed. */
  stays?: boolean;
}

const owned = (state: GameState): number => state.run.owned.reduce((sum, count) => sum + count, 0);

/** Taking the whole world gets a proper dialog instead of a note, see main.ts. */
const NOTES: Record<Exclude<UnlockId, 'world'>, Note> = {
  loot: { text: () => 'That is loot. Ten of them buys you a friend.', used: (s) => Boolean(s.progress.unlocked.shop) },
  shop: { text: () => 'Recruit a rock person: they fight and earn loot for you.', used: (s) => owned(s) > 1, stays: true },
  rates: { text: () => 'Your army now earns loot by itself, but bonking anywhere here still helps.', used: () => false },
  upgrades: { text: () => 'Upgrades sit above your weapons, and the yellow ones are the ones you can afford.', used: (s) => s.progress.collection.length > 0, stays: true },
  map: { text: () => 'You took a whole country, so here is a map of all the other ones.', used: (_, ui) => ui.currentTab() === 'map' },
  captains: { text: () => 'Own 25 of a weapon and you can hire its captain, who does the shopping for you.', used: (s) => s.run.captains.some(Boolean), stays: true },
  siege: { text: (_, keyboard) => `Capitals have a wall: press Siege!, then hit the glowing spot for ${RULES.bonk.weakSpotMult}x damage${keyboard ? ' (or press its letter)' : ''}.`, used: (s) => s.progress.firstCapitalDone, stays: true },
  drops: { text: (_, keyboard) => `A supply drop! Catch it before it floats away${keyboard ? ', or press C' : ''}.`, used: (s) => !s.run.drop, stays: true },
  legends: { text: () => 'Guy can now retire as a Legend, and his kid starts over much stronger.', used: (s, ui) => s.progress.prestiges > 0 || ui.currentTab() === 'legends', stays: true },
  perks: { text: () => 'Spend your medals on perks: they stay in the family forever.', used: (s) => s.progress.perks.length > 0, stays: true },
};

export interface Field extends Part {
  say(text: string, kind?: 'good' | 'bad'): void;
}

export function createField(ui: Ui, battlefield: Battlefield, startBonk: () => void): Field {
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
  const noteText = el('span');
  const noteClose = button('note-close', () => {
    if (shownNote) ui.game.state.progress.notesDone[shownNote] = true;
    ui.refresh();
  }, 'Got it');
  const note = el('div', 'note', el('span', 'tape'), noteText, noteClose);
  note.setAttribute('role', 'status');
  const messages = el('div', 'messages');
  messages.setAttribute('role', 'log');
  const corner = el('div', 'corner', siegeButton, estimate, note, messages);
  const buffs = el('div', 'buffs');

  // ---- the one button on the first page
  const bonkButton = button('bonk-button big', startBonk, 'Bonk.');
  bonkButton.id = 'bonk';

  const root = el('section', 'field', battlefield.canvas, target, corner, buffs, bonkButton);
  root.setAttribute('aria-label', 'Battlefield');

  let shownNote: keyof typeof NOTES | null = null;
  let shownFor = 0;
  let lastUpdate = performance.now();

  function updateNotes(): void {
    const { state } = ui.game;
    const { unlocked, notesDone } = state.progress;
    const now = performance.now();
    const passed = Math.min(1, (now - lastUpdate) / 1000);
    lastUpdate = now;
    let next: keyof typeof NOTES | null = null;
    for (const id of UNLOCKS) {
      if (id === 'world' || !unlocked[id] || notesDone[id]) continue;
      if (NOTES[id].used(state, ui)) notesDone[id] = true;
      else next = id; // the newest one wins
    }
    if (next !== shownNote) {
      shownNote = next;
      shownFor = 0;
    } else if (next) {
      shownFor += passed;
      if (!NOTES[next].stays && shownFor > READING_SECONDS) notesDone[next] = true;
    }
    setHidden(note, next === null);
    if (next) setText(noteText, NOTES[next].text(state, matchMedia('(hover: hover)').matches));
  }

  return {
    root,
    say(text, kind = 'good') {
      const message = el('div', `message ${kind}`, text);
      messages.append(message);
      while (messages.children.length > 2) messages.firstElementChild!.remove();
      setTimeout(() => message.remove(), MESSAGE_MS);
    },
    update() {
      const { state } = ui.game;
      const { run, progress } = state;
      const { unlocked } = progress;
      const current = currentTarget(state);
      setHidden(target, !unlocked.shop || !current);
      setHidden(bonkButton, Boolean(unlocked.rates));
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
          bar.set(run.territoryDamage / current.health);
          const seconds = secondsToCapture(state);
          setText(status, unlocked.rates && Number.isFinite(seconds) ? `falls in ${formatTime(seconds)}` : `${number(state, current.health - run.territoryDamage, 'up')} health left`);
        }
        const waiting = capital && !run.siege;
        setHidden(siegeButton, !waiting);
        // The first capital has a note that explains sieges. One text at a time.
        setHidden(estimate, !waiting || shownNote === 'siege');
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
      const red = special(state, 'bigRedButton');
      setHidden(redButton, !red || atCapital(state));
      if (red) {
        setOff(redButton, !nukeReady(state));
        setHtml(redButton, `${toSvg(icon('nuke'))}<span>${run.nukeCooldown > 0 ? formatTime(run.nukeCooldown) : 'Press me'}</span>`);
        redButton.setAttribute('aria-label', red.name);
      }
      updateNotes();
    },
  };
}

/** The bonk button's label for people who can not see the canvas. */
export function describeTarget(state: GameState): string {
  const target = currentTarget(state);
  return target ? `Bonk ${target.name}` : 'Bonk';
}
