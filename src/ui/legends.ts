/** Retiring, choosing where the next Guy starts, and the corkboard of perks. */
import { RULES } from '../data/rules.ts';
import { TRAINING } from '../data/training.ts';
import { buyPerk, canBuyPerk, train } from '../engine/actions.ts';
import { canPrestige, challengeOf, isGoodTimeToRetire, medalMult, medalsFor, medalsToSpend, trainingCost, trophyTotals } from '../engine/formulas.ts';
import { formatPercent, formatTime, guyName } from '../engine/num.ts';
import { generationOf, levelOf, wholeFamily, type Ancestor, type GameState } from '../engine/state.ts';
import { hasIcon, icon } from './art/icons.ts';
import { toSvg } from './art/pen.ts';
import { toPicture } from './sprites.ts';
import { looksOf, portraitArt } from './art/scene.ts';
import { withCard } from './cards.ts';
import { openDialog } from './dialog.ts';
import { button, el, setClass, setHidden, setOff, setText } from './dom.ts';
import type { Part, Ui } from './ui.ts';
import { capitalized, medals as medalText, number, perkShort, places, trainingLine } from './words.ts';

/** "2.3x", or "4%" when the step is too small to see as a multiplier. */
function stronger(state: GameState, ratio: number): string {
  return ratio < 1.1 ? formatPercent(ratio - 1) : `${number(state, ratio)}x`;
}

/** The newest ones hang on the wall, next to the Guy at work. */
const PORTRAITS = 23;

/** One stat for each portrait. Which one depends on the generation, so the wall stays varied. */
function familyFact(state: GameState, a: Ancestor): string {
  const facts = [
    `Bonked ${number(state, a.bonks)} times.`,
    `Took ${a.territories} ${a.territories === 1 ? 'place' : 'places'}.`,
    `Won ${medalText(state, a.medals)}.`,
    `Retired after ${formatTime(a.seconds)}.`,
  ];
  return facts[a.generation % facts.length];
}

export function createLegends(ui: Ui): Part {
  const retireText = el('div', 'retire-text');
  const retireHint = el('div', 'retire-hint');
  const star = el('span', 'good-time');
  star.innerHTML = `${toSvg(icon('star'))}<span>Good time to retire</span>`;
  const retire = button('retire big', () => {
    if (canPrestige(ui.game.state)) ui.confirmRetire();
  }, 'Retire as a Legend');
  retire.id = 'retire';
  // The goose trophy: Guy retires when everything would get this much stronger.
  const auto = RULES.challenges.autoRetireChoices.map((times) => {
    const element = button('mode', () => {
      ui.game.state.settings.autoRetire = times;
      ui.game.save();
      ui.refresh();
    }, times === 0 ? 'Never' : `${times}x stronger`);
    return { times, element };
  });
  const autoRetire = el('div', 'auto-retire', el('span', '', 'Retire by himself at:'), ...auto.map((a) => a.element));
  autoRetire.setAttribute('role', 'group');
  autoRetire.setAttribute('aria-label', 'Retire by himself');
  const medalMath = el('div', 'retire-hint');
  const purse = el('div', 'purse');

  const board = el('div', 'corkboard');
  const strings = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  strings.setAttribute('class', 'strings');
  strings.setAttribute('aria-hidden', 'true');
  board.append(strings);
  const perks = levelOf(ui.game.state).perks;
  const pins = perks.map((perk, i) => {
    let byFinger = false;
    const buy = (): void => {
      if (!buyPerk(ui.game.state, perk.id)) return;
      ui.sound.play('upgrade');
      ui.game.save();
      ui.refresh();
    };
    const state = el('span', 'perk-price');
    const picture = el('span', 'perk-art');
    if (hasIcon(perk.id)) picture.innerHTML = toSvg(icon(perk.id));
    const element = button('perk', () => {
      if (!byFinger) buy();
    }, picture, el('span', 'perk-name', perk.name), el('span', 'perk-does', perkShort(ui.game.state, perk)), state);
    element.addEventListener('pointerdown', (event) => (byFinger = event.pointerType !== 'mouse'));
    element.addEventListener('keydown', () => (byFinger = false));
    element.id = `perk-${perk.id}`;
    element.style.setProperty('--tilt', `${((i * 37) % 7) - 3}deg`);
    withCard(element, () => {
      const { state: now } = ui.game;
      const has = now.progress.perks.includes(perk.id);
      const missing = perk.cost - medalsToSpend(now);
      const replaced = perk.replacedBy !== undefined && now.progress.perks.includes(perk.replacedBy);
      return {
        title: perk.name,
        lines: [
          perk.text,
          has ? 'Yours forever.' : replaced ? 'You own something better already.'
            : `Costs <b>${medalText(now, perk.cost)}</b>.${missing > 0 ? ` You need ${number(now, missing)} more.` : ` ${perk.effect.startTerritories && now.run.conquered >= perk.effect.startTerritories ? 'It helps from the next run on.' : 'It helps right away, in this run too.'}`}`,
        ],
        action: has || replaced ? undefined : { label: 'Pin it up', ready: canBuyPerk(now, perk.id), run: buy },
      };
    });
    board.append(element);
    return { perk, element, state };
  });
  const perksBox = el('div', 'perks-box', el('h2', '', 'Family perks'), purse, board);

  // Skills the family can train again and again.
  const skills = TRAINING.map((skill, i) => {
    const learn = (): void => {
      if (!train(ui.game.state, i)) return;
      ui.sound.play('upgrade');
      ui.game.save();
      ui.refresh();
    };
    const picture = el('span', 'skill-art');
    if (hasIcon(skill.icon)) picture.innerHTML = toSvg(icon(skill.icon));
    const level = el('span', 'skill-level');
    const now = el('div', 'about');
    const price = el('span');
    const buy = button('switch', learn, 'Train', price);
    buy.id = `train-${skill.id}`;
    const element = el('li', '', picture, el('div', 'skill-words', el('div', '', el('b', '', skill.name), ' ', level), now), buy);
    return { i, element, level, now, price, buy };
  });
  const trainingBox = el('div', 'training-box', el('h2', '', 'Family training'),
    el('p', 'about', 'Train as often as you like. Every level lasts forever and costs a bit more than the one before.'),
    el('ul', 'skills', ...skills.map((s) => s.element)));

  const wall = el('ol', 'family');
  const wallBox = el('div', 'family-box', el('h2', '', 'Family wall'), wall);
  let wallShows = '';
  const drawWall = (state: GameState): void => {
    const { guySeed } = state.progress;
    const generation = generationOf(state);
    const key = `${generation}/${guySeed}/${state.settings.numberStyle}`;
    if (key === wallShows) return;
    wallShows = key;
    const portrait = (generation: number, seed: number, fact: string): HTMLElement => {
      const frame = el('span', 'frame');
      frame.innerHTML = toPicture(portraitArt(looksOf(generation, seed), seed));
      const item = el('li', 'portrait', frame, el('b', '', guyName(generation)), el('span', '', fact));
      item.style.setProperty('--tilt', `${((generation * 5) % 7) - 3}deg`);
      return item;
    };
    wall.replaceChildren(
      portrait(generation, guySeed, 'Working on it.'),
      ...wholeFamily(state).slice(-PORTRAITS).reverse().map((a) => portrait(a.generation, a.seed, familyFact(state, a))));
  };

  const root = el('section', 'panel legends', el('div', 'retire-box', retire, star, retireText, retireHint, medalMath, autoRetire), perksBox, trainingBox, wallBox);
  root.setAttribute('aria-label', 'Legends');

  /** String from pin to pin. Between rows it runs around the outside and along the gap, so it never crosses the text. */
  const drawStrings = (): void => {
    const box = board.getBoundingClientRect();
    if (box.width === 0) return;
    const rows = new Map<number, [number, number][]>();
    for (const { element } of pins) {
      const row = rows.get(element.offsetTop) ?? [];
      rows.set(element.offsetTop, row);
      row.push([element.offsetLeft + element.offsetWidth / 2, element.offsetTop + 7]);
    }
    const points = [...rows.values()].flatMap((row, i) => (i % 2 ? row.reverse() : row));
    strings.setAttribute('viewBox', `0 0 ${board.clientWidth} ${board.scrollHeight}`);
    strings.innerHTML = `<path d="${points.map(([x, y], i) => {
      if (i === 0) return `M${x} ${y}`;
      const [px, py] = points[i - 1];
      if (py === y) return `Q${(px + x) / 2} ${y + 22} ${x} ${y}`;
      const side = px + (px > board.clientWidth / 2 ? 1 : -1) * pins[0].element.offsetWidth * 0.72;
      return `C${side} ${py + 10} ${side} ${y - 24} ${px} ${y - 14}L${x} ${y}`;
    }).join('')}"/>`;
  };
  new ResizeObserver(drawStrings).observe(board);

  return {
    root,
    update() {
      const { state } = ui.game;
      const { progress, run } = state;
      const medals = medalsFor(state);
      const ready = canPrestige(state);
      setOff(retire, !ready);
      setClass(retire, 'ready', ready);
      setHidden(star, !isGoodTimeToRetire(state));
      const challenge = challengeOf(state);
      setText(retireText, challenge ? `Nobody retires in the middle of ${challenge.name}. Win it or leave it first.` : ready
        ? `Retire now for ${medalText(state, medals)}. Everything gets ${stronger(state, medalMult(state, progress.medalsEarned + medals) / medalMult(state))} stronger, for good.`
        : `You would get ${medalText(state, medals)}. ${guyName(generationOf(state))} can retire at ${RULES.prestige.minMedals}.`);
      setText(retireHint, progress.prestiges > 0
        ? `This run: ${places(state, run.conquered)}. Most in one run so far: ${progress.recordTerritories}. Most ${levelOf(state).medalWord[1]} from one run: ${number(state, Math.max(0, ...progress.family.map((a) => a.medals)))}.`
        : `${capitalized(levelOf(state).medalWord[1])} grow with all the loot you earn in one run.`);
      setHidden(autoRetire, !trophyTotals(state).autoRetire);
      for (const { times, element } of auto) element.setAttribute('aria-pressed', String(state.settings.autoRetire === times));
      const { medalBonus } = levelOf(state).numbers;
      setText(medalMath, `Every ${levelOf(state).medalWord[0]} you ever earn adds ${formatPercent(medalBonus)}, and the next one adds just as much. ${number(state, progress.medalsEarned)} earned makes everything ${number(state, medalMult(state))}x stronger. Spending them never lowers that.`);
      setHidden(medalMath, progress.prestiges === 0);
      setHidden(trainingBox, progress.prestiges < RULES.prestige.trainingFrom);
      for (const { i, level, now, price, buy } of skills) {
        const count = progress.training[i];
        const cost = trainingCost(state, i);
        const can = medalsToSpend(state) >= cost;
        setText(level, count > 0 ? `level ${count}` : '');
        setText(now, trainingLine(TRAINING[i], count));
        setText(price, medalText(state, cost));
        setOff(buy, !can);
        setClass(buy, 'ready', can);
      }
      setHidden(perksBox, progress.prestiges === 0);
      setHidden(wallBox, progress.prestiges === 0);
      if (progress.prestiges > 0) drawWall(state);
      setText(purse, `${capitalized(levelOf(state).medalWord[1])} earned: ${number(state, progress.medalsEarned)}. To spend: ${number(state, medalsToSpend(state))}.`);
      for (const { perk, element, state: label } of pins) {
        const has = progress.perks.includes(perk.id);
        const replaced = perk.replacedBy !== undefined && progress.perks.includes(perk.replacedBy);
        const can = canBuyPerk(state, perk.id);
        setClass(element, 'has', has);
        setClass(element, 'ready', can);
        setOff(element, !can);
        setText(label, has ? 'yours' : replaced ? 'replaced' : medalText(state, perk.cost));
      }
    },
  };
}

/** Shows what you get, and asks where the next Guy should start. */
export function openRetireDialog(ui: Ui, retire: (start: string) => void): void {
  const { state } = ui.game;
  const { progress, run } = state;
  const level = levelOf(state);
  const medals = medalsFor(state);
  const now = medalMult(state);
  const after = medalMult(state, progress.medalsEarned + medals);
  const kid = guyName(generationOf(state) + 1);
  let start = run.start;

  const facts = el('ul', 'facts',
    el('li', '', `${capitalized(level.medalWord[1])}: +${number(state, medals)}, for ${number(state, progress.medalsEarned + medals)} in total.`),
    el('li', '', `Family bonus: ${number(state, now)}x now, ${number(state, after)}x after.`),
    el('li', '', `This run took ${formatTime(run.time)} and ${places(state, run.conquered)}.`));
  const starts = el('div', 'starts');
  starts.setAttribute('role', 'radiogroup');
  starts.setAttribute('aria-label', `Where ${kid} starts`);
  const options = level.starts.map((choice) => {
    const picture = el('span', 'start-art');
    if (hasIcon(choice.id)) picture.innerHTML = toSvg(icon(choice.id));
    const option = button('start', () => {
      start = choice.id;
      mark();
    }, picture, el('b', '', choice.name), el('span', '', choice.bonus));
    option.setAttribute('role', 'radio');
    return { id: choice.id, option };
  });
  const mark = (): void => {
    for (const { id, option } of options) option.setAttribute('aria-checked', String(id === start));
  };
  mark();
  starts.append(...options.map((o) => o.option));

  openDialog('Retire as a Legend?', [
    el('p', '', `${guyName(generationOf(state))} retires with a pocket full of medals, and ${kid} picks up a rock.`),
    facts,
    el('p', '', progress.prestiges > 0
      ? `Loot, weapons, upgrades, captains and ${level.placeWord[1]} start over. Medals, perks, achievements, stats and the Collection stay.`
      : `Loot, weapons, upgrades, captains and ${level.placeWord[1]} start over. Medals stay forever, and you can spend them on perks.`),
    el('h3', '', `Where does ${kid} start?`),
    starts,
  ], [
    { label: 'Retire', main: true, run: () => retire(start) },
    { label: 'Not yet' },
  ], { careful: true });
}
