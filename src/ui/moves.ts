/** The buttons for the weapons' Moves, and the needle: press once to start it, again to stop it on the green. */
import { RULES } from '../data/rules.ts';
import type { MoveDef } from '../data/types.ts';
import { useMove } from '../engine/actions.ts';
import { lootPerSec, moveReady, moveUnlocked } from '../engine/formulas.ts';
import { needleAt, needlePower } from '../engine/needle.ts';
import { formatTime } from '../engine/num.ts';
import { levelOf, type GameState } from '../engine/state.ts';
import { weaponArt } from './art/looks.ts';
import { lookNow, toPicture } from './sprites.ts';
import { withCard } from './cards.ts';
import { button, el, setClass, setHidden, setOff, setText } from './dom.ts';
import type { Part, Ui } from './ui.ts';
import { number } from './words.ts';

export function moveDoes(state: GameState, move: MoveDef, power = 1): string {
  const { hitSeconds, lootSeconds, frenzySeconds, feverSeconds, drop } = move.effect;
  const { goodPower, perfectPower } = RULES.moves;
  const range = (value: (power: number) => string): string => (power > 1 ? value(power) : `${value(1)}, up to ${value(perfectPower)}`);
  if (hitSeconds) return `Hits like ${range((p) => `${number(state, hitSeconds * p)} seconds`)} of your whole army.`;
  if (lootSeconds) return `Finds ${range((p) => number(state, lootSeconds * p * lootPerSec(state)))} loot.`;
  if (frenzySeconds) return `War Frenzy, ${RULES.drops.frenzyMult}x loot and damage, for ${range((p) => `${frenzySeconds * p} seconds`)}.`;
  if (feverSeconds) return `Bonk Fever, ${RULES.drops.feverMult}x bonks, for ${range((p) => `${feverSeconds * p} seconds`)}.`;
  return drop ? `Calls a supply drop. With a good press (${goodPower}x) it is ready again sooner.` : '';
}

export interface Moves extends Part {
  /** The needle, for the middle of the battlefield. */
  needle: HTMLElement;
  /** The number keys. */
  press(index: number): void;
  /** Stop the needle, if it is swinging. True if it was. */
  stop(): boolean;
}

export function createMoves(ui: Ui): Moves {
  const root = el('div', 'moves');
  root.setAttribute('role', 'group');
  root.setAttribute('aria-label', 'Moves');
  const title = el('b');
  const pin = el('i', 'needle-pin');
  const good = el('i', 'needle-good');
  const perfect = el('i', 'needle-perfect');
  const needle = button('needle', () => stop(), title, el('span', 'needle-track', good, perfect, pin), el('span', '', 'Press again on the green!'));
  needle.hidden = true;

  let swinging: { index: number; since: number; spot: number } | null = null;
  const place = (element: HTMLElement, width: number, spot: number): void => {
    element.style.left = `${(spot - width / 2) * 100}%`;
    element.style.width = `${width * 100}%`;
  };
  const at = (): number => needleAt((performance.now() - swinging!.since) / 1000);

  function finish(power: number): void {
    const { index } = swinging!;
    swinging = null;
    needle.hidden = true;
    useMove(ui.game.state, index, power, ui.game.rng, ui.game.emit);
    ui.refresh();
  }
  function stop(): boolean {
    if (!swinging) return false;
    finish(needlePower(at(), swinging.spot));
    return true;
  }
  function swing(): void {
    if (!swinging) return;
    if ((performance.now() - swinging.since) / 1000 > RULES.moves.swingSeconds * RULES.moves.swings) return finish(1);
    pin.style.left = `${at() * 100}%`;
    requestAnimationFrame(swing);
  }
  function start(index: number): void {
    if (stop() || !moveReady(ui.game.state, index)) return;
    const [low, high] = RULES.moves.spot;
    swinging = { index, since: performance.now(), spot: low + Math.random() * (high - low) };
    setText(title, levelOf(ui.game.state).moves[index].name);
    place(good, RULES.moves.goodWidth, swinging.spot);
    place(perfect, RULES.moves.perfectWidth, swinging.spot);
    needle.hidden = false;
    swing();
  }

  let level = '';
  let models = lookNow();
  let buttons: { element: HTMLButtonElement; time: HTMLElement; shade: HTMLElement }[] = [];
  const build = (): void => {
    const { state } = ui.game;
    level = state.levelId;
    models = lookNow();
    swinging = null;
    needle.hidden = true;
    buttons = levelOf(state).moves.map((move, i) => {
      const art = el('span', 'move-art');
      art.innerHTML = toPicture(weaponArt(level, move.weapon, 'item'));
      const time = el('span', 'move-time');
      const shade = el('span', 'move-shade');
      const element = button('move', () => start(i), shade, art, el('span', 'move-name', move.name), el('kbd', 'move-key', String(i + 1)), time);
      element.id = `move-${move.id}`;
      element.setAttribute('aria-label', move.name);
      withCard(element, () => {
        const { state: now } = ui.game;
        const left = now.run.moves[i];
        return {
          title: move.name,
          lines: [
            `<i>${move.text}</i>`, moveDoes(now, move),
            left > 0 ? `Ready again in ${formatTime(left)}.` : `Ready! Then it rests for ${formatTime(move.cooldown)}.`,
            `Press it, then press again when the needle is on the green. Key ${i + 1} works too.`,
          ],
        };
      }, false);
      return { element, time, shade };
    });
    root.replaceChildren(...buttons.map((b) => b.element));
  };

  return {
    root, needle, stop,
    press: (index) => buttons[index] && !buttons[index].element.hidden ? start(index) : undefined,
    update() {
      const { state } = ui.game;
      if (state.levelId !== level || lookNow() !== models) build();
      let any = false;
      buttons.forEach(({ element, time, shade }, i) => {
        const open = moveUnlocked(state, i);
        any ||= open;
        setHidden(element, !open);
        if (!open) return;
        const left = state.run.moves[i];
        const ready = moveReady(state, i);
        setClass(element, 'ready', ready);
        setClass(element, 'on', swinging?.index === i);
        setOff(element, !ready);
        setText(time, left > 0 ? formatTime(left) : '');
        shade.style.transform = `scaleY(${Math.min(1, left / levelOf(state).moves[i].cooldown).toFixed(3)})`;
      });
      setHidden(root, !any);
    },
  };
}
