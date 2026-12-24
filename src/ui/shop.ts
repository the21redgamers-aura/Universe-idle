/** The Army tab: buy amounts, the upgrade row, and one card per weapon. */
import { isGolden } from '../engine/golden.ts';
import { buyAllOffers, buyOffer, buyWeaponMode } from '../engine/actions.ts';
import { RULES } from '../data/rules.ts';
import { BUILD } from '../data/builds.ts';
import { buildDone, buildOf, buildOpen, buyPiece, pieceCost } from '../engine/builds.ts';
import { buildArt } from './art/builds.ts';
import {
  buyCount, captainMult, goals, globalMult, mightGain, bestDeal, might, nextMilestone, offers, ruleOf, perkTotals, weaponCost, weaponMight, weaponUnlocked,
  type BuyMode, type Goal, type Offer,
} from '../engine/formulas.ts';
import { formatPercent } from '../engine/num.ts';
import { buyerName, levelOf } from '../engine/state.ts';
import { icon } from './art/icons.ts';
import { captainArt, teamUpArt, weaponArt } from './art/looks.ts';
import { type Doodle } from './art/pen.ts';
import { stickerArt } from './art/stickers.ts';
import { openStickers, stickerLine } from './stickers.ts';
import { stickerOf } from '../engine/stickers.ts';
import { toPicture } from './sprites.ts';
import { withCard } from './cards.ts';
import { Bar, button, el, holdToRepeat, setClass, setHidden, setHtml, setOff, setText } from './dom.ts';
import type { Part, Ui } from './ui.ts';
import { cost, number, offerLines, offerName, priceLine, weaponLines } from './words.ts';

const MODES: { mode: BuyMode; label: string }[] = [
  { mode: 1, label: '1' },
  { mode: 10, label: '10' },
  { mode: 100, label: '100' },
  { mode: 'max', label: 'Max' },
  { mode: 'next', label: 'To next upgrade' },
];
/** How many mystery weapons to show. */
const SILHOUETTES = 2;
/** After a finger leaves the upgrade row, wait this long before moving anything. */
const TOUCH_REST_MS = 1000;
/** A bought upgrade leaves its gap this long. Then the rest slides over, and clicks count again a moment later. */
const GAP_MS = 110;
const SLIDE_MS = 130;
const GUARD_MS = 170;

export function offerArt(ui: Ui, offer: Offer | { kind: Offer['kind']; index: number }): Doodle {
  const { numbers, id } = levelOf(ui.game.state);
  switch (offer.kind) {
    case 'weapon': return weaponArt(id, offer.index, 'item');
    case 'captain': return captainArt(id, offer.index);
    case 'teamUp': return teamUpArt(id, ...numbers.teamUps[offer.index]);
    case 'bonk': return icon('bonk');
    case 'army': return icon('army');
  }
}

/** Rest after the last press before new rows may appear above the weapons, and longer while the mouse is on them. */
const PRESS_REST_MS = 1500;
const HOVER_REST_MS = 7000;

export function createShop(ui: Ui): Part {
  let mode: BuyMode = 1;
  const modeButtons = MODES.map(({ mode: value, label }) => ({
    value,
    element: button('mode', () => {
      mode = value;
      ui.refresh();
    }, label),
  }));
  const modes = el('div', 'modes', el('span', 'modes-label', 'Buy'), ...modeButtons.map((b) => b.element));
  modes.setAttribute('role', 'group');
  modes.setAttribute('aria-label', 'How many to buy');

  const switchButton = (label: string, key: 'captainsOn' | 'quartermasterOn', card: () => string[]): HTMLButtonElement => {
    const element = button('switch', () => {
      const { settings } = ui.game.state;
      settings[key] = !settings[key];
      ui.refresh();
    }, label);
    withCard(element, () => ({ title: label, lines: card() }), false);
    return element;
  };
  const captainsSwitch = switchButton('Captains', 'captainsOn', () => [
    `Turns all captains on or off at once. They buy when one weapon costs ${formatPercent(ui.game.state.settings.captainShare)} of your loot or less. You can change that on the Captains tab. The ${formatPercent(captainMult(ui.game.state) - 1)} strength they give stays either way.`,
  ]);
  const quartermasterSwitch = switchButton(buyerName(ui.game.state), 'quartermasterOn', () => [
    `Buys upgrades, team-ups and captains for you when they cost ${formatPercent(ui.game.state.settings.quartermasterShare)} of your loot or less. You can change that on the Captains tab.`,
  ]);
  const foldSwitch = button('mode', () => {
    const { settings } = ui.game.state;
    settings.foldSmall = !settings.foldSmall;
    ui.refresh();
  });
  withCard(foldSwitch, () => ({ title: 'Old weapons', lines: [`These make under ${formatPercent(RULES.smallWeapons.share)} of your might each. Hiding them only tidies the page: they keep fighting, and captains keep buying them.`] }), false);
  const switches = el('div', 'switches', captainsSwitch, quartermasterSwitch, foldSwitch);

  const offerRow = new OfferRow(ui);
  const giant = new BuildCard(ui);
  const list = el('div', 'weapons');
  const mystery = el('div', 'mysteries');
  const cards: (WeaponCard | undefined)[] = [];
  let lastPress = -HOVER_REST_MS;
  for (const type of ['pointerdown', 'pointerup']) list.addEventListener(type, () => (lastPress = performance.now()));
  const shadows = Array.from({ length: SILHOUETTES }, () => new Silhouette(ui));
  mystery.append(...shadows.map((s) => s.root));

  const root = el('section', 'panel army', el('div', 'shop-head', el('div', 'controls', modes, switches), offerRow.root), giant.root, list, mystery);
  root.setAttribute('aria-label', 'Army');

  return {
    root,
    update() {
      const { state } = ui.game;
      const { progress, settings, run } = state;
      const { weapons } = levelOf(state);
      // These rows sit above the weapons. They never push a Recruit button away while someone is using it.
      const idle = performance.now() - lastPress;
      const settled = idle > (list.matches(':hover') ? HOVER_REST_MS : PRESS_REST_MS);
      const appear = (element: HTMLElement, wanted: boolean): void => {
        if (!wanted || settled) setHidden(element, !wanted);
      };
      appear(modes, Boolean(progress.unlocked.rates));
      for (const { value, element } of modeButtons) {
        element.setAttribute('aria-pressed', String(mode === value));
      }
      const hired = run.captains.some(Boolean);
      const quartermaster = perkTotals(state).quartermaster;
      setHidden(captainsSwitch, !hired);
      setHidden(quartermasterSwitch, !quartermaster);
      appear(switches, hired || quartermaster || !foldSwitch.hidden);
      setSwitch(captainsSwitch, 'Captains', settings.captainsOn);
      setSwitch(quartermasterSwitch, buyerName(state), settings.quartermasterOn);

      offerRow.update(settled);
      appear(giant.root, buildOpen(state) && !buildDone(state));
      giant.update();
      const total = might(state);
      const best = progress.unlocked.rates && settings.showBestDeal ? bestDeal(state) : -1;
      const isSmall = weapons.map((_, i) => run.owned[i] > 0 && weaponMight(state, i) * globalMult(state) < total * RULES.smallWeapons.share);
      const small = isSmall.filter(Boolean).length;
      const foldable = small >= RULES.smallWeapons.from;
      setHidden(foldSwitch, !foldable);
      setText(foldSwitch, settings.foldSmall ? `Show ${small} old weapons` : `Hide ${small} old weapons`);
      let shown = 0;
      for (let i = 0; i < weapons.length; i++) {
        const visible = weaponUnlocked(state, i);
        if (visible) {
          shown = i + 1;
          if (!cards[i]) {
            cards[i] = new WeaponCard(ui, i, () => mode);
            list.append(cards[i]!.root);
          }
          cards[i]!.update(total, buyCount(state, i, mode), i === best);
        }
        if (cards[i]) setHidden(cards[i]!.root, !visible || (settings.foldSmall && foldable && isSmall[i]));
      }
      shadows.forEach((shadow, n) => shadow.show(progress.unlocked.rates && !ruleOf(state).onlyFirstWeapon && shown + n < weapons.length ? shown + n : -1));
    },
  };
}

function setSwitch(element: HTMLElement, label: string, on: boolean): void {
  element.setAttribute('aria-pressed', String(on));
  setText(element, `${label}: ${on ? 'on' : 'off'}`);
}

/** The giant machine of this level, until it is done. After that it stands on the battlefield. */
class BuildCard {
  readonly root: HTMLElement;
  private readonly picture = el('div', 'build-art');
  private readonly plan = el('div', 'build-art build-plan');
  private readonly name = el('div', 'build-name');
  private readonly count = el('span', 'build-count');
  private readonly next = el('div', 'weapon-share');
  private readonly buy = button('buy', () => {
    if (buyPiece(this.ui.game.state, this.ui.game.emit)) this.ui.refresh();
  });
  private readonly price = el('span', 'buy-cost');
  private shown = '';
  private readonly ui: Ui;

  constructor(ui: Ui) {
    this.ui = ui;
    this.buy.append(el('span', 'buy-count', 'Build'), this.price, el('span', 'buy-gain', `+${formatPercent(BUILD.damage)} damage`));
    const about = el('div', 'build-about', el('div', 'build-both', this.plan, this.picture), el('div', 'weapon-info', this.name, this.count, this.next));
    about.tabIndex = 0;
    about.setAttribute('role', 'group');
    const card = () => {
      const { state } = ui.game;
      const def = buildOf(state);
      const cost = pieceCost(state);
      if (!def || cost === null) return null;
      const piece = def.pieces[state.progress.build];
      return {
        title: def.name,
        lines: [
          `<i>${def.about}</i>`,
          `Next: <b>${piece.name}</b>. ${piece.text}`,
          `Every piece makes places and walls take <b>${formatPercent(BUILD.damage)}</b> more damage on this level. It stays yours when Guy retires.`,
          `With all ${def.pieces.length} pieces, it can break <b>${formatPercent(BUILD.wallShare)}</b> of a wall once in every siege.`,
        ],
        action: { label: 'Build', ready: state.run.loot >= cost, run: () => { if (buyPiece(state, ui.game.emit)) ui.refresh(); } },
      };
    };
    withCard(about, card);
    withCard(this.buy, card, false);
    this.root = el('div', 'build-card', about, this.buy);
    this.root.hidden = true;
  }

  update(): void {
    const { state } = this.ui.game;
    const def = buildOf(state);
    const price = pieceCost(state);
    if (this.root.hidden || !def || price === null) return;
    const { build } = state.progress;
    const key = `${state.levelId}/${build}/${state.settings.look}`;
    if (key !== this.shown) {
      this.shown = key;
      // The plan shows what it will be, the picture on top what is there already. Both have the same corners.
      const all = buildArt(state.levelId, def.pieces.length);
      this.plan.innerHTML = toPicture(all);
      this.picture.innerHTML = build > 0 ? toPicture({ ...buildArt(state.levelId, build), box: all.box }) : '';
    }
    setText(this.name, def.name);
    setText(this.count, `${build} of ${def.pieces.length} pieces`);
    setText(this.next, `Next: ${def.pieces[build].name}`);
    setText(this.price, `${cost(state, price)} loot`);
    setOff(this.buy, state.run.loot < price);
  }
}

class WeaponCard {
  readonly root: HTMLElement;
  private readonly owned = el('span', 'owned');
  private readonly best = el('span', 'best-deal', 'best deal');
  private readonly share = el('div', 'weapon-share');
  private readonly buy: HTMLButtonElement;
  private readonly buyCountText = el('span', 'buy-count');
  private readonly buyCost = el('span', 'buy-cost');
  private readonly buyGain = el('span', 'buy-gain');
  private readonly bar = new Bar();
  private readonly barText = el('span', 'bar-text');
  private readonly captain: HTMLButtonElement;
  private readonly spot: HTMLButtonElement;
  private spotKey = '';
  private readonly captainState = el('span', 'captain-state');
  private readonly ui: Ui;
  private readonly i: number;

  constructor(ui: Ui, i: number, mode: () => BuyMode) {
    this.ui = ui;
    this.i = i;
    const weapon = levelOf(ui.game.state).weapons[i];
    const picture = el('div', 'weapon-icon');
    picture.innerHTML = toPicture(weaponArt(ui.game.state.levelId, i, 'item'));
    const info = el('div', 'weapon-info', el('div', 'weapon-name', weapon.name), this.owned, this.best, this.share);
    const about = el('div', 'weapon-about', picture, info);
    about.tabIndex = 0;
    about.setAttribute('role', 'group');
    about.setAttribute('aria-label', weapon.name);

    this.captain = button('captain', () => {
      const { captainOn } = ui.game.state.run;
      captainOn[i] = !captainOn[i];
      ui.refresh();
    });
    const face = el('span', 'captain-face');
    face.innerHTML = toPicture(captainArt(ui.game.state.levelId, i));
    this.captain.append(face, this.captainState);
    withCard(this.captain, () => ({
      title: weapon.captain,
      lines: [
        weapon.captainNote ? `(${weapon.captainNote})` : '',
        `Makes ${weapon.plural} ${formatPercent(captainMult(ui.game.state) - 1)} stronger and buys them for you, even while you are away.`,
        ui.game.state.settings.captainsOn ? '' : 'All captains are on a break right now. The Captains button wakes them up.',
        `Click to turn the shopping ${ui.game.state.run.captainOn[i] ? 'off' : 'on'}. The strength stays either way.`,
      ],
    }), false);

    this.buy = el('button', 'buy');
    this.buy.type = 'button';
    this.buy.id = `buy-${i}`;
    this.buy.append(this.buyCountText, this.buyCost, this.buyGain);
    holdToRepeat(this.buy, () => {
      const done = buyWeaponMode(ui.game.state, i, mode(), ui.game.emit);
      if (done) ui.refresh();
      return done;
    });

    this.spot = button('sticker-spot', () => openStickers(ui, i));
    withCard(this.spot, () => {
      const def = stickerOf(ui.game.state, i);
      return def ? { title: def.name, lines: [def.text, stickerLine(ui.game.state, def, i), 'Click to change it.'] }
        : { title: 'A spot for a sticker', lines: [`Click to stick one on your ${weapon.plural}.`] };
    }, false);
    this.root = el('div', 'weapon', about, this.spot, this.buy, el('div', 'weapon-bar', this.bar.root, this.barText), this.captain);
    if (weapon.special) this.root.dataset.special = weapon.special.kind;
    const content = () => ({
      title: weapon.name,
      lines: weaponLines(ui.game.state, i, buyCount(ui.game.state, i, mode())),
    });
    const read = () => {
      ui.game.state.progress.cardsRead[i] = true;
      return content();
    };
    withCard(about, read);
    withCard(this.buy, read, false);
  }

  update(total: number, count: number, best: boolean): void {
    const { state } = this.ui.game;
    const { run } = state;
    const { i } = this;
    const price = weaponCost(state, i, count);
    const owned = run.owned[i];
    setText(this.owned, `${owned} owned`);
    setHidden(this.spot, state.stickers.length === 0 || owned === 0);
    const sticker = stickerOf(state, i);
    const spotKey = `${sticker?.id ?? ''}/${state.settings.look}`;
    if (spotKey !== this.spotKey) {
      this.spotKey = spotKey;
      this.spot.innerHTML = sticker ? toPicture(stickerArt(sticker.id)) : '';
      setClass(this.spot, 'empty', !sticker);
      this.spot.setAttribute('aria-label', sticker ? `${sticker.name} on ${levelOf(state).weapons[i].plural}` : `Stick something on ${levelOf(state).weapons[i].plural}`);
    }
    setHidden(this.best, !best);
    const mine = weaponMight(state, i) * globalMult(state);
    setText(this.share, state.progress.unlocked.rates && owned > 0 && total > 0 ? `${formatPercent(mine / total)} of might` : '');
    setText(this.buyCountText, `Recruit${count > 1 ? ` ${count}` : ''}`);
    setText(this.buyCost, `${cost(state, price)} loot`);
    setText(this.buyGain, state.progress.unlocked.rates ? `+${number(state, mightGain(state, i, count))} might` : '');
    setOff(this.buy, price > run.loot);

    setClass(this.root, 'golden', isGolden(state, i));
    const next = nextMilestone(state, i);
    const { upgradeAt, captainAt } = levelOf(state).numbers;
    const before = Math.max(0, ...[...upgradeAt, captainAt, RULES.golden.at].filter((at) => at <= owned));
    this.bar.set(next === null ? 1 : (owned - before) / (next - before));
    setText(this.barText, next === null ? 'golden' : `${owned} / ${next}`);

    setHidden(this.captain, !run.captains[i]);
    const working = run.captainOn[i] && state.settings.captainsOn;
    setClass(this.captain, 'resting', !working);
    this.captain.setAttribute('aria-pressed', String(run.captainOn[i]));
    setText(this.captainState, working ? 'on' : 'off');
    this.captain.setAttribute('aria-label', `${levelOf(state).weapons[i].captain}, shopping ${run.captainOn[i] ? 'on' : 'off'}`);
  }
}

class Silhouette {
  readonly root = el('div', 'weapon mystery');
  private readonly picture = el('div', 'weapon-icon shadow');
  private index = -1;
  private readonly ui: Ui;

  constructor(ui: Ui) {
    this.ui = ui;
    this.root.append(this.picture, el('div', 'weapon-name', '???'));
    this.root.hidden = true;
    this.root.tabIndex = 0;
    withCard(this.root, () => this.index < 0 ? null
      : { title: '???', lines: [levelOf(ui.game.state).weapons[this.index].hint] });
  }

  show(index: number): void {
    this.index = index;
    setHidden(this.root, index < 0);
    if (index >= 0) setHtml(this.picture, toPicture(weaponArt(this.ui.game.state.levelId, index, 'item')));
  }
}

/** While no upgrade is for sale: the weapons that are close to one. A press recruits exactly what is missing. */
class GoalRow {
  readonly root = el('div', 'offers goals');
  private readonly chips: { root: HTMLButtonElement; art: HTMLElement; badge: HTMLElement; price: HTMLElement; goal: Goal | null }[] = [];
  private pointing = false;
  private shownAt = 0;
  private readonly ui: Ui;

  constructor(ui: Ui) {
    this.ui = ui;
    this.root.hidden = true;
    this.root.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') this.pointing = true;
    });
    this.root.addEventListener('pointerleave', () => (this.pointing = false));
    for (let i = 0; i < RULES.goalsShown; i++) this.chips.push(this.makeChip());
    this.root.append(...this.chips.map((chip) => chip.root));
  }

  private makeChip(): (typeof this.chips)[number] {
    const { ui } = this;
    const buy = (): void => {
      // It just took the place of the upgrades, so this click was meant for one of those.
      if (!chip.goal || performance.now() - this.shownAt < GUARD_MS) return;
      if (buyWeaponMode(ui.game.state, chip.goal.index, 'next', ui.game.emit)) ui.refresh();
    };
    let byFinger = false;
    const root = button('offer goal-chip', () => {
      if (!byFinger) buy();
    });
    root.addEventListener('pointerdown', (event) => (byFinger = event.pointerType !== 'mouse'));
    root.addEventListener('keydown', () => (byFinger = false));
    const chip = { root, art: el('span', 'offer-art'), badge: el('span', 'offer-badge'), price: el('span', 'offer-price'), goal: null as Goal | null };
    root.append(chip.art, chip.badge, chip.price);
    withCard(root, () => {
      if (!chip.goal) return null;
      const { state } = ui.game;
      const { index, missing, cost: price } = chip.goal;
      const { name } = levelOf(state).weapons[index];
      return {
        title: `${name}: ${missing} to go`,
        lines: [state.run.owned[index] + missing === RULES.golden.at ? `Recruit ${missing} more, and it turns golden.` : `Recruit ${missing} more, and something new is for sale.`, priceLine(state, price)],
        action: { label: `Recruit ${missing}`, ready: state.run.loot >= price, run: buy },
      };
    });
    return chip;
  }

  update(show: boolean): void {
    const { state } = this.ui.game;
    if (show === this.root.hidden) {
      this.root.hidden = !show;
      this.shownAt = performance.now();
      if (!show) this.pointing = false;
    }
    if (!show) return;
    const now = goals(state);
    // Under the pointer every chip keeps its weapon for as long as that weapon has something to reach.
    const kept = this.pointing ? this.chips.map(({ goal }) => now.find(({ index }) => index === goal?.index) ?? null) : [];
    this.chips.forEach((chip, i) => {
      const goal = this.pointing ? kept[i] : now[i] ?? null;
      setClass(chip.root, 'gone', !goal);
      if (!goal) {
        chip.goal = null;
        return;
      }
      if (goal.index !== chip.goal?.index || chip.root.dataset.level !== state.levelId + state.settings.look) {
        chip.root.dataset.level = state.levelId + state.settings.look;
        setHtml(chip.art, toPicture(weaponArt(state.levelId, goal.index, 'item')));
      }
      chip.goal = goal;
      setText(chip.badge, `+${goal.missing}`);
      setText(chip.price, cost(state, goal.cost));
      chip.root.setAttribute('aria-label', `Recruit ${goal.missing} of ${levelOf(state).weapons[goal.index].name}`);
      const ready = goal.cost <= state.run.loot;
      setClass(chip.root, 'ready', ready);
      setOff(chip.root, !ready);
    });
  }
}

/**
 * The upgrade row, cheapest first. While you point at it, new ones join at the end and a bought one leaves a gap
 * for a blink before the rest slide over. Clicks right after such a move do nothing, so you never buy by accident.
 */
class OfferRow {
  readonly root: HTMLElement;
  private readonly row = el('div', 'offers');
  private readonly goals: GoalRow;
  private readonly heading = el('span', 'offers-title');
  private readonly more: HTMLButtonElement;
  private readonly all: HTMLButtonElement;
  private readonly chips = new Map<string, { element: HTMLButtonElement; price: HTMLElement; offer: Offer }>();
  private order: string[] = [];
  private pointing = false;
  private restUntil = 0;
  private open = false;
  /** When each bought upgrade left, and when the row last moved. */
  private readonly goneAt = new Map<string, number>();
  private movedAt = -1e9;
  private readonly ui: Ui;

  constructor(ui: Ui) {
    this.ui = ui;
    this.more = button('offers-more', () => {
      this.open = !this.open;
      ui.refresh();
    });
    this.all = button('mode ready offers-all', () => {
      if (buyAllOffers(ui.game.state, ui.game.emit) > 0) ui.refresh();
    }, 'Buy all');
    withCard(this.all, () => {
      const { state } = ui.game;
      const payable = offers(state).filter((offer) => offer.cost <= state.run.loot).length;
      return { title: 'Buy all', lines: [`Buys every upgrade and captain you can pay for, the cheapest first. Right now ${payable === 1 ? 'one is' : `${payable} are`} yellow.`, 'The U key works too.'] };
    }, false);
    this.goals = new GoalRow(ui);
    this.root = el('div', 'offers-box', el('div', 'offers-head', this.heading, this.all, this.more), this.row, this.goals.root);
    this.row.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') this.pointing = true;
    });
    this.row.addEventListener('pointerleave', () => (this.pointing = false));
    // Tabbing scrolls the row. Go back to the cheapest ones afterwards.
    this.row.addEventListener('focusout', () => requestAnimationFrame(() => {
      if (!this.row.contains(document.activeElement)) this.row.scrollTop = 0;
    }));
    this.row.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'mouse') this.restUntil = performance.now() + TOUCH_REST_MS;
    });
  }

  private frozen(): boolean {
    const focus = document.activeElement;
    return this.pointing || performance.now() < this.restUntil || (this.row.contains(focus) && focus!.matches(':focus-visible'));
  }

  private makeChip(offer: Offer): HTMLButtonElement {
    const { ui } = this;
    const buy = (): void => {
      // The row just moved under the pointer, so this click was meant for the one before.
      if (performance.now() - this.movedAt < GUARD_MS) return;
      const chip = this.chips.get(offer.id);
      if (chip && buyOffer(ui.game.state, chip.offer, ui.game.emit)) ui.refresh();
    };
    let byFinger = false;
    const element = button('offer', () => {
      // With a finger there is no hover, so a tap opens the card first and its button buys.
      if (!byFinger) buy();
    });
    element.addEventListener('pointerdown', (event) => (byFinger = event.pointerType !== 'mouse'));
    element.addEventListener('keydown', () => (byFinger = false));
    element.id = `offer-${offer.id}`;
    const { state } = ui.game;
    const level = levelOf(state);
    const picture = el('span', 'offer-art');
    picture.innerHTML = toPicture(offerArt(ui, offer));
    const badge = offer.kind === 'army' ? `${level.numbers.armyUpgradeMult}x` : offer.kind === 'captain' ? 'hire' : offer.kind === 'teamUp' ? 'team' : offer.kind === 'weapon' ? '2x' : '';
    const price = el('span', 'offer-price', cost(state, offer.cost));
    element.append(picture, ...(badge ? [el('span', 'offer-badge', badge)] : []), price);
    element.setAttribute('aria-label', offerName(state, offer));
    withCard(element, () => {
      const { state: now } = ui.game;
      const current = this.chips.get(offer.id)?.offer;
      if (!current || element.classList.contains('gone')) return null;
      return {
        title: offerName(now, current),
        lines: [
          offer.kind === 'captain' ? `Captain of the ${level.weapons[offer.index].plural}.` : '',
          ...offerLines(now, current), priceLine(now, current.cost),
        ],
        action: { label: offer.kind === 'captain' ? 'Hire' : 'Buy', ready: now.run.loot >= current.cost, run: buy },
      };
    });
    this.chips.set(offer.id, { element, price, offer });
    return element;
  }

  /** Let the others glide to their new place instead of jumping. */
  private slide(now: number): void {
    this.movedAt = now;
    if (document.documentElement.classList.contains('still')) return;
    const before = new Map([...this.chips].map(([id, { element }]) => [id, element.getBoundingClientRect()]));
    queueMicrotask(() => {
      for (const [id, { element }] of this.chips) {
        const from = before.get(id);
        const to = element.getBoundingClientRect();
        if (!from || (from.left === to.left && from.top === to.top)) continue;
        element.animate([{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` }, { transform: 'none' }], { duration: SLIDE_MS, easing: 'ease-out' });
      }
    });
  }

  update(mayAppear: boolean): void {
    const { state } = this.ui.game;
    const current = offers(state);
    if (!state.progress.unlocked.upgrades) setHidden(this.root, true);
    else if (mayAppear) setHidden(this.root, false);
    if (this.root.hidden) return;
    const live = new Map(current.map((offer) => [offer.id, offer]));
    const wanted = current.map((offer) => offer.id);
    if (this.frozen()) {
      const now = performance.now();
      for (const id of this.order) if (!live.has(id) && !this.goneAt.has(id)) this.goneAt.set(id, now);
      const stays = this.order.filter((id) => live.has(id) || now - this.goneAt.get(id)! < GAP_MS);
      if (stays.length < this.order.length) this.slide(now);
      this.order = [...stays, ...wanted.filter((id) => !stays.includes(id))];
    } else if (wanted.join() !== this.order.join()) {
      this.order = wanted;
    }
    for (const id of [...this.chips.keys()]) {
      if (this.order.includes(id)) continue;
      this.chips.get(id)!.element.remove();
      this.chips.delete(id);
      this.goneAt.delete(id);
    }
    this.order.forEach((id, at) => {
      const offer = live.get(id);
      let chip = this.chips.get(id);
      if (!chip) {
        if (!offer) return;
        this.makeChip(offer);
        chip = this.chips.get(id)!;
      }
      if (this.row.children[at] !== chip.element) this.row.insertBefore(chip.element, this.row.children[at] ?? null);
      setClass(chip.element, 'gone', !offer);
      const affordable = offer !== undefined && offer.cost <= state.run.loot;
      setClass(chip.element, 'ready', affordable);
      setOff(chip.element, !affordable);
      if (offer) {
        chip.offer = offer;
        setText(chip.price, cost(state, offer.cost));
      }
    });
    // A bought one may still be leaving its gap, so the row goes by what is on it.
    const empty = this.order.length === 0;
    setHidden(this.row, empty);
    if (empty) this.pointing = false;
    this.goals.update(empty && goals(state).length > 0);
    setText(this.heading, current.length > 0 ? `Upgrades (${current.length})` : goals(state).length > 0 ? 'No upgrades right now. These are close:' : 'You have every upgrade there is!');
    // It keeps its space while there is little to buy, so nothing jumps.
    setClass(this.all, 'asleep', current.filter((offer) => offer.cost <= state.run.loot).length < 2);
    // Only offer to unfold the row when something is hidden.
    const hidden = this.row.scrollHeight > this.row.clientHeight + 8;
    setClass(this.row, 'open', this.open);
    setHidden(this.more, !this.open && !hidden);
    setText(this.more, this.open ? 'Show less' : 'Show all');
  }
}
