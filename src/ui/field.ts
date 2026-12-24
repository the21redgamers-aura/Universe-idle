/** Everything that lies on top of the battlefield canvas: the target, the siege, notes and messages. */
import { createUnveil, createVersus, type Unveiling } from './unveil.ts';
import { toPicture } from './sprites.ts';
import { garageHasWork, garageLines } from './machine-words.ts';
import { SHOWDOWN } from '../data/showdown.ts';
import { showdownOf, showdownWaits } from '../engine/showdown.ts';
import { lookOf } from './art/looks.ts';
import { garageOpen } from '../engine/garage.ts';
import { BUILD } from '../data/builds.ts';
import { buildOf, canFire, fireBuild } from '../engine/builds.ts';
import { wholeMachine } from './art/machine.ts';
import { DARE_PRIZES, DARES } from '../data/dares.ts';
import { acceptDare, dareCount, dropDare, prizeGift, prizeHelps, takePrize } from '../engine/dares.ts';
import { canAnswer } from '../engine/letters.ts';
import { letterLines } from './letters.ts';
import { SOUVENIRS } from '../data/souvenirs.ts';
import { souvenirsDue } from '../engine/souvenirs.ts';
import { RAID } from '../data/raids.ts';
import { nextRaid, Raid, raidGift, raidPossible, snacksOf, startRaid } from '../engine/raids.ts';
import { RULES } from '../data/rules.ts';
import { frontArt } from './scrapbook.ts';
import { newPostcard, nuke, setStance, startSiege, takeRoad, bribe, crush } from '../engine/actions.ts';
import { HANDS, type DarePrizeDef, type Stance } from '../data/types.ts';
import { handsAreOn, throwMult } from '../engine/guards.ts';
import { levelOf, type GameState } from '../engine/state.ts';
import { newLevelWaiting } from '../engine/travel.ts';
import {
  armySiegeShare, atCapital, bribeCost, canCrush, challengeOf, crushGift, ruleOf, conquestMult, conquestOrder, currentTarget, enemyHand, handOf, landingGift, levelIsDone, lootPerSec, nukeReady, perkTotals, secondsToCapture, special, stanceOf,
} from '../engine/formulas.ts';
import { formatPercent, formatTime } from '../engine/num.ts';
import { icon, type IconName } from './art/icons.ts';
import type { Battlefield } from './battlefield.ts';
import { withCard } from './cards.ts';
import type { Coach } from './coach.ts';
import { Bar, button, el, setClass, setHidden, setHtml, setOff, setText } from './dom.ts';
import { bestHint } from './hint.ts';
import { handLines, pickHand } from './guys.ts';
import { createMoves } from './moves.ts';
import type { Part, Ui } from './ui.ts';
import { HAND_ICONS, HAND_NAMES, lostWorld, number, roadLine, siegeEstimate, times } from './words.ts';

const MESSAGE_MS = 5200;
/** With more messages waiting, each one still stays this long: enough to read a joke. */
const BUSY_MESSAGE_MS = 2600;
const MOST_WAITING = 4;
const STANCES: Stance[] = ['attack', 'defend', 'loot'];

export interface Field extends Part {
  say(text: string, kind?: 'good' | 'bad'): void;
  clearMessages(): void;
  /** The first of a new weapon, one that turned golden, or its captain, in big. */
  unveil(weapon: number, kind: Unveiling): void;
  /** Introduces whoever guards a capital the family never took. Once for each of them. */
  introduce(): void;
  /** This place was just taken, and holds out its postcard. */
  postcard(position: number): void;
  /** Stops the needle of a Move, if one is swinging. */
  stopNeedle(): boolean;
  /** The R key: kick the pantry open. */
  raid(): void;
  /** The number keys press the Moves. */
  pressMove(index: number): void;
}

/** Late in a run the elephants do more than half of the work. Say so, or the numbers look wrong. */
function stampedesHelp(state: GameState, seconds: number): boolean {
  const target = currentTarget(state);
  return target !== null && lootPerSec(state) * conquestMult(state) * seconds < (target.health - state.run.territoryDamage) / 2;
}

function prizeLine(state: GameState, prize: DarePrizeDef): string {
  if (prize.lootSeconds) return `<b>${number(state, prizeGift(state, prize))}</b> loot, as much as your army makes in ${prize.lootSeconds} seconds.`;
  if (prize.moves) return 'Every Move can be used again right away.';
  return atCapital(state) ? `Breaks ${formatPercent(prize.healthShare!)} of what is left of the wall.` : `Takes ${formatPercent(prize.healthShare!)} of the full health of ${currentTarget(state)?.name}.`;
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
  const duel = el('div', 'duel');
  const raid = (): void => {
    const { state } = ui.game;
    const kind = nextRaid(state);
    if (battlefield.raid || !startRaid(state)) return;
    battlefield.raid = new Raid(snacksOf(state), ui.game.rng, kind);
    ui.sound.play('siege');
    ui.refresh();
  };
  const raidButton = button('mode raid-button', raid, 'Raid!');
  withCard(raidButton, () => {
    const { state } = ui.game;
    return {
      title: { throw: 'Raid the pantry', hide: 'They hide their snacks', rock: 'They run for it' }[nextRaid(state)],
      lines: [
        {
          throw: `Snacks fly out for ${RAID.seconds} seconds. Click them, or press Space for the lowest one. Not the boots!`,
          hide: `For ${RAID.seconds} seconds they peek out from behind boxes. Bonk them and the snack is yours, or press Space for whoever has been up the longest. Not the goose!`,
          rock: `They run off with everything. For ${RAID.seconds} seconds a huge rock follows your mouse and lands by itself, or press Space to send it to the biggest crowd. Every snack makes it bigger. The goose makes it small again.`,
        }[nextRaid(state)],
        `Each one pays <b>${number(state, raidGift(state))}</b> loot and ${atCapital(state) ? `breaks ${formatPercent(RAID.wallShare)} of the wall` : 'hits just as hard'}.${nextRaid(state) === 'rock' ? '' : ` ${RAID.streaks[0]} in a row count 2x, ${RAID.streaks[1]} in a row 3x.`}`,
        state.run.raidIn > 0 ? `The pantry is full again in ${formatTime(state.run.raidIn)}.` : 'The R key works too.',
      ],
    };
  }, false);
  const fireButton = button('mode fire-button ready', () => {
    if (fireBuild(ui.game.state, ui.game.emit)) ui.refresh();
  });
  withCard(fireButton, () => {
    const def = buildOf(ui.game.state);
    return def ? { title: def.name, lines: [`Breaks <b>${formatPercent(BUILD.wallShare)}</b> of the whole wall, once in every siege.`, 'The X key works too.'] } : null;
  }, false);
  const souvenirButton = button('mode souvenir-button ready', () => ui.openSouvenirs(), 'Pick a souvenir!');
  const letterButton = button('letter-button', () => ui.openLetter());
  withCard(letterButton, () => ({ title: 'A letter!', lines: letterLines(ui.game.state) }), false);
  // The place you just took sends its postcard: click it, and you play its small game.
  let card = -1;
  let cardUntil = 0;
  const cardButton = button('postcard-button', () => {
    const which = card;
    card = -1;
    ui.openPostcard(which);
    ui.refresh();
  });
  withCard(cardButton, () => {
    const def = levelOf(ui.game.state).postcards[card];
    return def ? { title: def.title, lines: [def.how, `Up to 3 stars, each worth +${formatPercent(RULES.postcards.starBonus)} loot, forever. Your army keeps fighting while you play.`, 'It also waits for you in the Scrapbook.'] } : null;
  }, false);
  const things = el('div', 'bag-things');
  const bag = el('div', 'bag', cardButton, letterButton, things);
  let bagKey = '';
  const raidBoard = el('div', 'raid-board');
  const unveil = createUnveil();
  const versus = createVersus();
  const met = new Set<string>();
  const target = el('div', 'target', name, bar.root, status, duel, el('div', 'target-buttons', souvenirButton, fireButton, raidButton, redButton));

  // ---- notes and messages, top left
  const messages = el('div', 'messages');
  messages.setAttribute('role', 'log');
  // Everything here is yours, so what is up there?
  const telescope = button('telescope-button big ready', () => ui.lookUp());
  telescope.innerHTML = `${toPicture(icon('telescope'))}<span>Telescope: free</span>`;
  // Somebody protests: three buttons, and no hurry.
  const protest = el('div', 'protest');
  const protestText = el('span', 'protest-text');
  const crushButton = button('mode', () => {
    if (crush(ui.game.state)) ui.sound.play('siege');
    ui.refresh();
  }, 'Bonk it out');
  const bribeButton = button('mode', () => {
    if (bribe(ui.game.state, ui.game.emit)) ui.refresh();
  }, 'Bribe them');
  withCard(crushButton, () => {
    const { state } = ui.game;
    const rules = levelOf(state).rebellions;
    return rules ? { title: 'Bonk it out', lines: [`Bonk <b>${rules.crushBonks} times</b> in ${rules.crushSeconds} seconds. Win, and you get <b>${number(state, crushGift(state))}</b> loot.`, 'Losing costs nothing, and you can try again. Or just ignore it: they go home by themselves.', ...(state.run.siege ? ['First finish the siege.'] : []), ...(ruleOf(state).noBonking ? ['Not with your hands in your pockets.'] : [])] } : null;
  }, false);
  withCard(bribeButton, () => {
    const { state } = ui.game;
    return { title: 'Bribe them', lines: ['Its bonus is paused until they stop.', `A pizza party for everyone. It costs <b>${number(state, bribeCost(state), 'up')}</b> loot, and they go home happy.`] };
  }, false);
  protest.append(protestText, crushButton, bribeButton);
  // How fed up everybody is, once it is worth knowing.
  const unrest = el('div', 'unrest');
  unrest.tabIndex = 0;
  withCard(unrest, () => {
    const { state } = ui.game;
    const rules = levelOf(state).rebellions;
    return rules ? { title: `Unrest: ${Math.floor(state.run.unrest)} of ${rules.full}`, lines: [`Every place you take adds ${rules.perCapture}, and the Big Red Button adds ${rules.perNuke}. It goes down by ${rules.calmPerMinute} a minute.`, `At ${rules.full}, one of your places starts to protest.`] } : null;
  });

  // Somebody dares you: yes or no, then the count, then the prizes.
  const dare = el('div', 'dare');
  const dareText = el('span', 'dare-text');
  const dareYes = button('mode ready', () => {
    if (acceptDare(ui.game.state)) ui.sound.play('siege');
    ui.refresh();
  }, 'Go!');
  const dareNo = button('mode', () => {
    dropDare(ui.game.state);
    ui.refresh();
  }, 'No thanks');
  const prizes = DARE_PRIZES.map((prize) => {
    const element = button('mode ready', () => {
      if (takePrize(ui.game.state, prize.id, ui.game.emit)) ui.sound.play('claim');
      ui.refresh();
    }, prize.name);
    withCard(element, () => ({ title: prize.name, lines: [prizeLine(ui.game.state, prize)] }), false);
    return { prize, element };
  });
  dare.append(dareText, dareYes, dareNo, ...prizes.map(({ element }) => element));

  const landing = el('div', 'landing');
  // After the last page, the pencil waits in the same corner.
  const pencil = button('pencil-button big ready', () => ui.decide());
  pencil.innerHTML = `${toPicture(icon('penPage'))}<span>Your pencil</span>`;
  // What a challenge run is about.
  const goal = button('goal', () => ui.openTab('extra'));
  const rematch = button('showdown-button big ready', () => ui.openShowdown());
  rematch.innerHTML = `${toPicture(lookOf(levelOf(ui.game.state).id).boss())}<span>Showdown!</span>`;
  withCard(rematch, () => {
    const { how } = showdownOf(ui.game.state);
    return { title: 'Showdown!', lines: [how, `Three rounds, up to three stars, and you can't lose anything. Each star makes loot and might ${formatPercent(SHOWDOWN.starBonus)} bigger on every level, forever.`] };
  }, false);
  const corner = el('div', 'corner', goal, unrest, rematch, telescope, pencil, landing, siegeButton, estimate, coach.note, messages);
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

  const hands = HANDS.map((hand) => {
    const element = button('mode', () => {
      pickHand(ui.game.state, hand);
      ui.refresh();
    });
    element.innerHTML = `${toPicture(icon(HAND_ICONS[hand]))}<span>${HAND_NAMES[hand]}</span>`;
    withCard(element, () => ({ title: `Throw ${HAND_NAMES[hand]}`, lines: handLines(ui.game.state, hand) }), false);
    return { hand, element };
  });
  const autoHand = button('mode', () => {
    const { state } = ui.game;
    // The hand stays where the perk left it.
    state.run.hand = handOf(state);
    state.settings.autoHand = !state.settings.autoHand;
    ui.refresh();
  }, 'Auto');
  withCard(autoHand, () => ({ title: 'Muscle Memory', lines: ['Guy always throws the winning hand by himself. Pick a hand yourself, and this switches off.'] }), false);
  const handBox = el('div', 'stances hands', ...hands.map((h) => h.element), autoHand);
  handBox.setAttribute('role', 'group');
  handBox.setAttribute('aria-label', 'What Guy throws');

  const hintButton = button('tool', () => {
    coach.hint(coach.current() === 'hint' ? null : bestHint(ui.game.state));
    ui.refresh();
  });
  hintButton.innerHTML = `${toPicture(icon('hint'))}<span>Hint</span>`;
  withCard(hintButton, () => ({ title: 'Hint', lines: ['Looks at your whole army and tells you the best next step.'] }), false);
  const fullButton = button('tool', () => ui.toggleFight());
  const garageButton = button('tool garage-button', () => ui.openGarage());
  withCard(garageButton, () => ({ title: 'The Garage', lines: garageLines(ui.game.state) }), false);
  hintButton.setAttribute('aria-label', 'Hint');
  const tools = el('div', 'tools', garageButton, hintButton, fullButton);

  const bigLoot = el('div', 'big-loot');

  const moves = createMoves(ui);
  // Late places have two roads. The box keeps its space at a capital, so nothing jumps.
  const roads = [0, 1].map((side) => {
    const element = button('mode', () => {
      const id = ui.game.state.run.roads[side];
      if (id && takeRoad(ui.game.state, id)) ui.sound.play('paper');
      ui.refresh();
    });
    withCard(element, () => {
      const { state } = ui.game;
      const { run } = state;
      const def = levelOf(state).roads?.choices.find(({ id }) => id === run.roads[side]);
      if (!def) return null;
      const last = run.road === def.id ? 'You are on this road until the place is yours.' : run.road ? 'You took the other road.' : 'You can pick one road for each place. Not picking is fine too.';
      return { title: def.name, lines: [def.text, `<i>${last}</i>`] };
    }, false);
    return element;
  });
  const roadBox = el('div', 'stances roads', ...roads);
  roadBox.setAttribute('role', 'group');
  roadBox.setAttribute('aria-label', 'Which road to take');

  const strip = el('div', 'strip', el('div', 'choices', stanceBox, roadBox, handBox), el('div', 'strip-start', moves.root), bonkButton, el('div', 'strip-end', tools));
  const root = el('section', 'field', el('div', 'stage', battlefield.canvas, bigLoot, target, corner, bag, buffs, protest, dare, raidBoard, unveil.root, versus.root, moves.needle), strip);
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
    postcard(position) {
      const { state } = ui.game;
      const next = newPostcard(state, position);
      if (next < 0) return;
      card = next;
      cardUntil = state.run.time + RULES.postcards.offerSeconds;
      const def = levelOf(state).postcards[card];
      const words = el('span', 'postcard-play', el('b', '', def.title), el('small', '', `Play for ${conquestOrder(state)[position].name}`));
      const art = el('span', 'postcard-pic');
      art.innerHTML = frontArt(def, state.levelId);
      cardButton.replaceChildren(art, words);
    },
    introduce() {
      const { state } = ui.game;
      const place = currentTarget(state);
      if (!place || state.run.conquered < state.progress.recordTerritories || met.has(`${state.levelId}-${place.id}`)) return;
      met.add(`${state.levelId}-${place.id}`);
      versus.show(...battlefield.rivals(place), place.name, place.wall ?? '');
    },
    unveil: (weapon, kind) => unveil.show(ui.game.state, weapon, kind),
    raid,
    pressMove: (index) => moves.press(index),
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
      const challenge = challengeOf(state);
      setHidden(goal, !challenge);
      if (challenge) setText(goal, `${challenge.name}: ${run.conquered} of ${challenge.goal}`);
      const { every, showFrom } = RULES.combo;
      const count = run.combo >= showFrom ? run.combo : 0;
      setText(bonkButton, challenge?.rule.noBonking ? 'No bonking.' : count ? `${count} of ${every}` : 'Bonk.');
      bonkButton.style.setProperty('--full', `${(count / every) * 100}%`);
      setOff(bonkButton, Boolean(challenge?.rule.noBonking));
      setHidden(tools, !unlocked.shop);
      const { garage } = state;
      setHidden(garageButton, !garageOpen(state));
      setClass(garageButton, 'ready', garageHasWork(state));
      if (garageOpen(state)) setHtml(garageButton, `${toPicture(wholeMachine(garage))}<span>Garage</span>`);
      const big = ui.fightIsBig();
      if (big) setText(bigLoot, `${number(state, run.loot, 'down')} loot`);
      setHtml(fullButton, toPicture(icon(big ? 'smaller' : 'bigger')));
      fullButton.setAttribute('aria-label', big ? 'Back to the whole page' : 'Watch the fight on the full screen');
      fullButton.title = big ? 'Back to the whole page (Escape)' : 'Watch the fight on the full screen';
      const red = special(state, 'bigRedButton');
      setHidden(redButton, !red || atCapital(state));

      const { rebellions } = levelOf(state);
      setHidden(protest, run.rebels < 0);
      if (rebellions && run.rebels >= 0) {
        const { name: where } = conquestOrder(state)[run.rebels];
        const fighting = run.crushLeft > 0;
        setText(protestText, fighting ? `Bonk! ${run.crushHits} of ${rebellions.crushBonks}, ${formatTime(run.crushLeft)} left` : `${where} is protesting! ${formatTime(run.rebelsLeft)}`);
        setHidden(crushButton, fighting);
        setHidden(bribeButton, fighting);
        setOff(crushButton, !canCrush(state));
        setOff(bribeButton, run.loot < bribeCost(state));
      }
      // Saucers fly right where these buttons are.
      const skyIsFull = run.landingLeft > 0 || run.scoutLeft > 0;
      setHidden(souvenirButton, skyIsFull || souvenirsDue(state) === 0 || battlefield.raid !== null || run.siege !== null);
      if (bagKey !== run.souvenirs.join()) {
        bagKey = run.souvenirs.join();
        things.replaceChildren(...run.souvenirs.flatMap((id) => {
          const def = SOUVENIRS.find((one) => one.id === id);
          if (!def) return [];
          const thing = el('span', 'bag-thing');
          thing.innerHTML = toPicture(icon(def.id as IconName));
          thing.setAttribute('aria-label', `${def.name}. ${def.text}`);
          withCard(thing, () => ({ title: def.name, lines: [def.text, `<i>${def.joke}</i>`, 'Yours until Guy retires.'] }));
          return [thing];
        }));
      }
      setHidden(letterButton, !canAnswer(state) || battlefield.raid !== null);
      if (!letterButton.hidden) setHtml(letterButton, `${toPicture(icon('letter'))}<span>Letter</span>`);
      if ((state.progress.postcards[card] ?? 1) > 0 || run.time > cardUntil) card = -1;
      setHidden(cardButton, card < 0 || battlefield.raid !== null || run.siege !== null);
      const going = battlefield.raid;
      setHidden(fireButton, !canFire(state));
      setText(fireButton, buildOf(state)?.fire ?? '');
      setHidden(raidButton, skyIsFull || !unlocked.map || !raidPossible(state));
      setClass(raidButton, 'ready', run.raidIn === 0);
      setOff(raidButton, run.raidIn > 0);
      setText(raidButton, going ? ({ throw: 'Catch!', hide: 'Bonk them!', rock: 'Move the rock!' }[going.kind]) : run.raidIn > 0 ? `Raid in ${formatTime(run.raidIn)}` : 'Raid!');
      setHidden(raidBoard, !going);
      if (going) setText(raidBoard, `${Math.ceil(going.left)} s, ${going.points} ${going.points === 1 ? 'point' : 'points'}${going.mult > 1 ? `, ${going.mult}x!` : ''}`);
      const { dare: open, dareStage } = run;
      const def = DARES.find(({ id }) => id === open);
      setHidden(dare, !def || battlefield.raid !== null || run.rebels >= 0 || run.siege !== null);
      if (def) {
        const count = def.goal > 1 ? ` ${Math.floor(dareCount(state))} of ${def.goal},` : '';
        setText(dareText, dareStage === 'offer' ? `Dare: ${def.text}` : dareStage === 'on' ? `${def.text}${count} ${formatTime(run.dareLeft)} left` : 'You did it! Pick a prize:');
        setHidden(dareYes, dareStage !== 'offer');
        setHidden(dareNo, dareStage !== 'offer');
        for (const { prize, element } of prizes) setHidden(element, dareStage !== 'won' || !prizeHelps(state, prize));
      }
      setHidden(unrest, !rebellions || !unlocked.rebellions || run.rebels >= 0 || run.unrest < rebellions.showFrom);
      if (rebellions) {
        setText(unrest, `Unrest ${Math.floor(run.unrest)}`);
        unrest.style.setProperty('--share', formatPercent(run.unrest / rebellions.full));
      }

      const signs = levelOf(state).roads;
      setHidden(roadBox, !signs || run.conquered < signs.from || levelIsDone(state));
      setClass(roadBox, 'empty', run.roads.length === 0);
      roads.forEach((element, side) => {
        const def = signs?.choices.find(({ id }) => id === run.roads[side]);
        if (!def) return;
        setHtml(element, `${toPicture(icon(def.id as IconName))}<span>${def.name}<small>${roadLine(def)}</small></span>`);
        element.setAttribute('aria-pressed', String(run.road === def.id));
        setOff(element, run.road !== '' && run.road !== def.id);
      });

      const stance = stanceOf(state);
      setHidden(stanceBox, !stance);
      if (stance) {
        const { invaders } = levelOf(state);
        for (const { stance: id, element } of stances) {
          setHtml(element, `${toPicture(icon(id))}<span>${invaders!.stances[id].name}</span>`);
          element.setAttribute('aria-pressed', String(run.stance === id));
        }
        const coming = run.landingLeft > 0;
        setHidden(landing, !coming);
        if (coming) {
          setText(landing, `${invaders!.name} land on ${conquestOrder(state)[run.landingOn].name} in ${formatTime(run.landingLeft)}. ${stance.blocks ? 'You are ready.' : 'Bonk their saucers, or switch to Defend!'}`);
          setClass(landing, 'ready', Boolean(stance.blocks));
        }
      } else {
        // Before that, one of them only comes to have a look.
        setHidden(landing, run.scoutLeft <= 0);
        setText(landing, 'Somebody is watching you. Bonk the saucer!');
        setClass(landing, 'ready', false);
      }
      const theirs = enemyHand(state);
      setHidden(handBox, !handsAreOn(state) || levelIsDone(state));
      setHidden(duel, !theirs);
      if (theirs) {
        const mine = handOf(state);
        const mult = throwMult(state, mine, theirs);
        setText(duel, `${HAND_NAMES[theirs]}! ${mult > 1 ? 'You win' : mult === 1 ? 'Same hand' : 'You lose'}: ${times(mult)} damage`);
        setClass(duel, 'won', mult > 1);
        const auto = perkTotals(state).autoHand;
        setHidden(autoHand, !auto);
        autoHand.setAttribute('aria-pressed', String(auto && state.settings.autoHand));
        for (const { hand, element } of hands) element.setAttribute('aria-pressed', String(hand === mine));
      }
      setHidden(pencil, !levelOf(state).hands || !levelIsDone(state));
      setHidden(rematch, !showdownWaits(state));
      setHidden(telescope, newLevelWaiting(state) === null);
      if (red) {
        setOff(redButton, !nukeReady(state));
        setHtml(redButton, `${toPicture(icon('nuke'))}<span>${run.nukeCooldown > 0 ? formatTime(run.nukeCooldown) : 'Press me'}</span>`);
        redButton.setAttribute('aria-label', red.name);
      }
    },
  };
}
