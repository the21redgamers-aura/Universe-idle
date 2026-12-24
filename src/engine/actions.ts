/** Everything a player (or a captain) can do. Each action returns false or 0 if it was not possible. */
import { countBonk, megaDamage, megaLoot } from './combo.ts';
import { turnGolden } from './golden.ts';
import { cleanMarks } from './marks.ts';
import { STICKER } from '../data/stickers.ts';
import { stuckOn } from './stickers.ts';
import { GARAGE } from '../data/garage.ts';
import { addScrap, fitted, strikeWorth, trick } from './garage.ts';
import { HANDS, type Hand, type Stance } from '../data/types.ts';
import { doFeat } from './achievements.ts';
import { RULES } from '../data/rules.ts';
import { ignoreEvents, type EventSink } from './events.ts';
import {
  atCapital, bonkValue, bribeCost, canCrush, crushGift, buyCount, canPrestige, challengeOf, chanceHelps, conquestOrder, conquestMult, crateMult, currentTarget, feverMult, fullWall, ideasLeft, landingGift, landingTarget, levelIsDone, medalMult, ruleOf, scoutGift, trophyTotals,
  lootPerSec, medalsFor, medalsToSpend, might, moveReady, nextTopic, nukeReady, offers, perkTotals, pockets, retakeHealth, siegeSeconds, special, stanceOf, trainingCost, unitGains, weaponCost, weaponCostMult,
  weakSpotDamage, lunchDamage, weaponUnlocked, type BuyMode, type Offer,
} from './formulas.ts';
import { guardAt } from './guards.ts';
import { between, rngFor, type Rng } from './rng.ts';
import { generationOf, levelOf, newGame, newRun, type DropPrize, type GameState } from './state.ts';

// ---------------------------------------------------------------- loot and damage

/** Loot that did not come from fighting, such as a crate: it counts for medals but does no damage. */
export function gainLoot(state: GameState, amount: number): void {
  // Only the deepest pages of the notebook ever get near the ceiling.
  const { biggest } = RULES.endings;
  state.run.loot = Math.min(biggest, state.run.loot + amount);
  state.run.earned = Math.min(biggest, state.run.earned + amount);
  state.stats.lootEver = Math.min(biggest, state.stats.lootEver + amount);
}

/** Damage the current territory or wall. What is left over spills into the next normal territory. */
export function dealDamage(state: GameState, amount: number, emit: EventSink = ignoreEvents): void {
  const { run } = state;
  let left = amount;
  while (left > 0) {
    // First get the lost world back. A siege goes on.
    if (run.lost >= 0 && !run.siege) {
      const needed = retakeHealth(state) - run.retakeDamage;
      run.retakeDamage += Math.min(left, needed);
      if (left < needed) return;
      left -= needed;
      emit({ type: 'worldRetaken', position: run.lost });
      run.lost = -1;
      run.retakeDamage = 0;
      state.stats.worldsRetaken += 1;
      continue;
    }
    const target = currentTarget(state);
    if (!target) return;
    if (target.capital) {
      if (!run.siege) return;
      run.siege.damage += left;
      if (run.siege.damage < run.wall) return;
      left = run.siege.damage - run.wall;
      state.stats.siegesWon += 1;
      const { feats } = RULES.achievements;
      if (run.siege.bonks === 0) doFeat(state, 'noHands', emit);
      if (run.siege.left < feats.wireSeconds) doFeat(state, 'downToTheWire', emit);
      if (run.siege.left > feats.overkillSeconds) doFeat(state, 'overkill', emit);
      capture(state, 'siege', emit);
    } else {
      run.territoryDamage += left;
      if (run.territoryDamage < target.health) return;
      left = run.territoryDamage - target.health;
      capture(state, 'army', emit);
    }
  }
}

/** Get a capital ready for a siege, or clear the way for a normal territory. */
export function arriveAtTarget(state: GameState): void {
  const { run } = state;
  run.territoryDamage = 0;
  run.siege = null;
  run.capitalTime = 0;
  run.bestTry = 0;
  run.stuntHits = 0;
  run.stuntIn = 0;
  run.wall = atCapital(state) ? fullWall(state) : 0;
  run.road = '';
  run.roads = roadsHere(state);
}

/** Two different roads for a late place. The same place in the same life always has the same two. */
function roadsHere(state: GameState): string[] {
  const { roads } = levelOf(state);
  const { run, progress } = state;
  if (!roads || run.conquered < roads.from || atCapital(state) || levelIsDone(state)) return [];
  const rng = rngFor({ seed: progress.guySeed + run.conquered * 7919 });
  const left = [...roads.choices];
  return Array.from({ length: 2 }, () => left.splice(Math.floor(rng.next() * left.length), 1)[0].id);
}

/** Take one of the two roads. There is no way back until the place is yours. */
export function takeRoad(state: GameState, id: string): boolean {
  const { run } = state;
  if (run.road || !run.roads.includes(id)) return false;
  run.road = id;
  return true;
}

export function capture(state: GameState, how: 'army' | 'siege' | 'nuke', emit: EventSink = ignoreEvents): void {
  const { run, stats, progress } = state;
  const position = run.conquered;
  const capital = atCapital(state);
  run.conquered += 1;
  run.marks.push(Math.round(run.time));
  stats.territoriesEver += 1;
  if (capital) progress.firstCapitalDone = true;
  addScrap(state, capital ? GARAGE.scrap.capital : GARAGE.scrap.place);
  arriveAtTarget(state);
  addUnrest(state, 'perCapture');
  if (progress.unlocked.hands) progress.lessons[HANDS.indexOf(guardAt(state, position).favorite)] += 1;
  if (run.conquered === levelOf(state).numbers.territoryHealth.length && (progress.fastest === 0 || run.time < progress.fastest)) progress.fastest = run.time;
  emit({ type: 'captured', position, capital, how });
}

/** The machine does its thing, and its gadget may do something on top. */
export function strike(state: GameState, emit: EventSink = ignoreEvents): void {
  const { garage } = state;
  garage.strikes += 1;
  // Something that happens at 0.3 of all strikes happens at every third or fourth one. No dice needed.
  const often = (share: number): number => Math.floor(garage.strikes * share + 1e-9) - Math.floor((garage.strikes - 1) * share + 1e-9);
  addScrap(state, often(trick(state, 'scrap')));
  gainLoot(state, trick(state, 'find') * (fitted(state, 'engine').power ?? 1) * lootPerSec(state));
  const times = 1 + often(trick(state, 'again'));
  for (let i = 0; i < times; i++) swing(state, 1, emit);
}

function swing(state: GameState, size: number, emit: EventSink): void {
  const { garage, run } = state;
  const { bigEvery } = fitted(state, 'engine');
  const big = bigEvery !== undefined && garage.strikes % bigEvery === 0;
  const worth = strikeWorth(state, big) * size;
  const { does } = fitted(state, 'tool');
  let amount = worth;
  if (does === 'moves') run.moves = run.moves.map((rest) => Math.max(0, rest - worth));
  else {
    amount *= does === 'bonk' ? bonkValue(state) : lootPerSec(state);
    if (does === 'loot') gainLoot(state, amount);
    else dealDamage(state, amount * conquestMult(state), emit);
  }
  emit({ type: 'strike', does: does!, amount, big });
}

// ---------------------------------------------------------------- bonking and sieges

/** One bonk. Returns the loot it earned. */
export function bonk(state: GameState, weakSpot = false, emit: EventSink = ignoreEvents): number {
  if (ruleOf(state).noBonking) return 0;
  const loot = bonkValue(state) * feverMult(state);
  const { siege } = state.run;
  state.garage.strikeIn -= trick(state, 'wind');
  gainLoot(state, loot);
  state.stats.bonks += 1;
  state.stats.runBonks += 1;
  if (siege) siege.bonks += 1;
  if (state.run.crushLeft > 0) {
    state.run.crushHits += 1;
    if (state.run.crushHits >= levelOf(state).rebellions!.crushBonks) endRebellion(state, 'crushed', emit);
  }
  dealDamage(state, siege && weakSpot ? weakSpotDamage(state, feverMult(state)) : loot * conquestMult(state), emit);
  if (countBonk(state)) {
    const [more, damage] = [megaLoot(state), megaDamage(state)];
    state.stats.megaBonks += 1;
    gainLoot(state, more);
    emit({ type: 'megaBonk', damage });
    dealDamage(state, damage, emit);
  }
  return loot;
}

/** Guy bonked the ruler's lunch right back into the wall. Returns the damage. */
export function returnLunch(state: GameState, emit: EventSink = ignoreEvents): number {
  if (!state.run.siege || ruleOf(state).noBonking) return 0;
  const damage = lunchDamage(state);
  state.stats.lunches += 1;
  addScrap(state, GARAGE.scrap.lunch);
  dealDamage(state, damage, emit);
  return damage;
}

/** Hit the spot where the enemy dropped their guard. */
export function hitChance(state: GameState, emit: EventSink = ignoreEvents): boolean {
  const { run, stats } = state;
  if (run.chanceLeft <= 0 || ruleOf(state).noBonking) return false;
  run.chanceLeft = 0;
  run.chanceIn = RULES.chance.everySeconds;
  if (!chanceHelps(state)) return false;
  stats.chancesHit += 1;
  const capital = atCapital(state);
  emit({ type: 'chanceHit', share: capital ? RULES.chance.wallShare : RULES.chance.healthShare, capital });
  if (capital) run.wall *= 1 - RULES.chance.wallShare;
  else dealDamage(state, currentTarget(state)!.health * RULES.chance.healthShare, emit);
  return true;
}

export function startSiege(state: GameState, emit: EventSink = ignoreEvents, auto = false): boolean {
  if (!atCapital(state) || state.run.siege || state.run.crushLeft > 0) return false;
  const total = siegeSeconds(state);
  state.run.siege = { damage: 0, left: total, total, bonks: 0 };
  state.run.fired = false;
  emit({ type: 'siegeStarted', auto });
  return true;
}

/** The Big Red Button. */
export function nuke(state: GameState, emit: EventSink = ignoreEvents): boolean {
  if (!nukeReady(state)) return false;
  state.run.nukeCooldown = special(state, 'bigRedButton')!.cooldownSeconds;
  addUnrest(state, 'perNuke');
  capture(state, 'nuke', emit);
  doFeat(state, 'redHanded', emit);
  return true;
}

// ---------------------------------------------------------------- rebellions

/** Unrest only counts once rebellions exist, and never in a challenge: one odd rule at a time. */
function addUnrest(state: GameState, what: 'perCapture' | 'perNuke'): void {
  const { rebellions } = levelOf(state);
  const { run } = state;
  if (!rebellions || !state.progress.unlocked.rebellions || run.challenge || run.rebels >= 0) return;
  run.unrest = Math.min(rebellions.full, run.unrest + rebellions[what]);
}

/** One place has had enough. Never a capital, and its bonus pauses until it is over. */
export function startRebellion(state: GameState, rng: Rng, emit: EventSink = ignoreEvents): boolean {
  const { rebellions } = levelOf(state);
  const { run } = state;
  const places = conquestOrder(state).slice(0, run.conquered).filter((place) => !place.capital);
  if (!rebellions || run.rebels >= 0 || places.length === 0) return false;
  run.rebels = places[Math.floor(rng.next() * places.length)].position;
  run.rebelsLeft = rebellions.lastsSeconds;
  emit({ type: 'rebellion', position: run.rebels });
  return true;
}

export function endRebellion(state: GameState, how: 'crushed' | 'bribed' | 'ignored', emit: EventSink = ignoreEvents): void {
  const { run } = state;
  if (run.rebels < 0) return;
  const position = run.rebels;
  const loot = how === 'crushed' ? crushGift(state) : 0;
  run.unrest = run.rebelsLeft = run.crushLeft = run.crushHits = 0;
  run.rebels = -1;
  gainLoot(state, loot);
  emit({ type: 'rebellionOver', position, how, loot });
}

/** A bonk fight. Losing costs nothing: they are still there, and so are the other choices. */
export function crush(state: GameState): boolean {
  if (!canCrush(state)) return false;
  state.run.crushLeft = levelOf(state).rebellions!.crushSeconds;
  state.run.crushHits = 0;
  return true;
}

export function bribe(state: GameState, emit: EventSink = ignoreEvents): boolean {
  const cost = bribeCost(state);
  if (state.run.rebels < 0 || state.run.crushLeft > 0 || state.run.loot < cost) return false;
  state.run.loot -= cost;
  endRebellion(state, 'bribed', emit);
  return true;
}

// ---------------------------------------------------------------- invaders

export function setStance(state: GameState, stance: Stance): void {
  state.run.stance = stance;
  // Choosing by hand is final: Auto-Defend does not switch back.
  state.run.stanceBefore = '';
}

/** Someone set off towards the last world you took. */
export function warnOfLanding(state: GameState, emit: EventSink = ignoreEvents): void {
  const { run } = state;
  run.landingIn = -1;
  run.landingOn = landingTarget(state);
  const { warnSeconds, saucers, saucerBonks } = levelOf(state).invaders!;
  run.landingLeft = warnSeconds;
  run.saucers = Array<number>(saucers).fill(saucerBonks);
  emit({ type: 'landingWarning', position: run.landingOn });
  if (perkTotals(state).autoDefend && run.stance !== 'defend') {
    run.stanceBefore = run.stance;
    run.stance = 'defend';
  }
}

export function land(state: GameState, emit: EventSink = ignoreEvents): void {
  if (stanceOf(state)?.blocks) return sendHome(state, false, emit);
  const { run } = state;
  run.lost = run.landingOn;
  run.retakeDamage = 0;
  emit({ type: 'worldLost', position: run.landingOn });
  landingOver(state);
}

function sendHome(state: GameState, bonked: boolean, emit: EventSink): void {
  const loot = landingGift(state);
  gainLoot(state, loot);
  state.stats.landingsBlocked += 1;
  emit({ type: 'landingBlocked', position: state.run.landingOn, loot, bonked });
  landingOver(state);
}

function landingOver({ run }: GameState): void {
  run.landingLeft = 0;
  run.landingOn = -1;
  run.saucers = [];
  if (run.stanceBefore) {
    run.stance = run.stanceBefore;
    run.stanceBefore = '';
  }
}

/** One of them flies over to look around. Harmless, and carries snacks. */
export function sendScout(state: GameState, emit: EventSink = ignoreEvents): void {
  const { scouts } = levelOf(state).invaders!;
  state.run.scoutIn = -1;
  state.run.scoutLeft = scouts.staySeconds;
  state.run.saucers = [scouts.bonks];
  emit({ type: 'scoutCame' });
}

export function scoutLeaves(state: GameState, emit: EventSink = ignoreEvents): void {
  state.run.scoutLeft = 0;
  state.run.saucers = [];
  emit({ type: 'scoutLeft' });
}

/** Bonk a saucer. With all of them down nobody lands, in any stance. */
export function hitSaucer(state: GameState, i: number, emit: EventSink = ignoreEvents): boolean {
  const { run } = state;
  if (!(run.saucers[i] > 0)) return false;
  run.saucers[i] -= 1;
  if (run.saucers[i] > 0) return true;
  const scout = run.scoutLeft > 0;
  const left = run.saucers.filter((bonks) => bonks > 0).length;
  emit({ type: 'saucerDown', left, scout });
  if (left > 0) return true;
  if (scout) {
    const loot = scoutGift(state);
    gainLoot(state, loot);
    run.scoutLeft = 0;
    run.saucers = [];
    emit({ type: 'scoutSentHome', loot });
  } else sendHome(state, true, emit);
  return true;
}

// ---------------------------------------------------------------- buying

export function buyWeapon(
  state: GameState, i: number, count: number, emit: EventSink = ignoreEvents, by: 'player' | 'captain' = 'player',
): boolean {
  if (count < 1 || !weaponUnlocked(state, i)) return false;
  const cost = weaponCost(state, i, count);
  if (cost > state.run.loot) return false;
  state.run.loot -= cost;
  state.run.owned[i] += count;
  const first = !state.progress.ownedEver[i];
  state.progress.ownedEver[i] = true;
  emit({ type: 'bought', weapon: i, count, first, by });
  turnGolden(state, emit);
  return true;
}

export function buyWeaponMode(state: GameState, i: number, mode: BuyMode, emit: EventSink = ignoreEvents): boolean {
  return buyWeapon(state, i, buyCount(state, i, mode), emit);
}

export function buyOffer(
  state: GameState, offer: Offer, emit: EventSink = ignoreEvents, by: 'player' | 'quartermaster' = 'player',
): boolean {
  const { run, progress } = state;
  if (offer.cost > run.loot || !offers(state).some((o) => o.id === offer.id)) return false;
  run.loot -= offer.cost;
  const newFace = offer.kind === 'captain' && !progress.hiredEver[offer.index];
  if (offer.kind === 'weapon') run.upgrades[offer.index] += 1;
  else if (offer.kind === 'teamUp') run.teamUps[offer.index] = true;
  else if (offer.kind === 'bonk') run.bonkUpgrades += 1;
  else if (offer.kind === 'army') run.armyUpgrades += 1;
  else {
    run.captains[offer.index] = true;
    progress.hiredEver[offer.index] = true;
  }
  if (offer.kind !== 'captain' && !progress.collection.includes(offer.id)) progress.collection.push(offer.id);
  emit({ type: 'upgraded', id: offer.id, newFace, by });
  return true;
}

/** Every upgrade you can pay for, cheapest first, so you get as many as possible. Returns how many. */
export function buyAllOffers(state: GameState, emit: EventSink = ignoreEvents): number {
  let count = 0;
  for (;;) {
    const cheapest = offers(state)[0];
    if (!cheapest || !buyOffer(state, cheapest, emit)) return count;
    count += 1;
  }
}

/** Captains and the Quartermaster spend loot for you, but never more than a share of it on one thing. */
export function autoBuy(state: GameState, emit: EventSink = ignoreEvents): void {
  if (state.settings.captainsOn) captainsBuy(state, emit);
  if (state.settings.quartermasterOn && perkTotals(state).quartermaster) quartermasterBuys(state, emit);
}

/**
 * The captains agree on the best deal (might per loot) and wait until it costs no more than their share.
 * If each captain bought on their own, cheap old weapons would keep eating the savings: see PROGRESS.md.
 * They also know the rest of the shop. When something there is a far better deal, they leave the loot for you.
 */
function captainsBuy(state: GameState, emit: EventSink): void {
  if (ruleOf(state).noCaptains) return;
  const { run } = state;
  const { worstDeal } = RULES.autoBuy;
  const limit = state.settings.captainShare;
  const mult = weaponCostMult(state);
  const prices = run.owned.map((_, i) => (weaponUnlocked(state, i) ? weaponCost(state, i, 1, mult) : Infinity));
  const costs = prices.map((price, i) => (run.captains[i] && run.captainOn[i] ? price : Infinity));
  if (Math.min(...costs) > run.loot * limit) return;

  const bought = run.owned.map(() => 0);
  for (;;) {
    const gains = unitGains(state);
    let best = 0;
    for (let i = 1; i < costs.length; i++) {
      if (costs[i] / gains[i] < costs[best] / gains[best]) best = i;
    }
    if (costs[best] > run.loot * limit) break;
    // Worth saving for: a weapon you already use, that costs a real part of the loot, and that you could pay for soon.
    const deals = prices.map((price, i) =>
      (run.owned[i] > 0 && price > run.loot * limit && price * limit <= run.loot ? price / gains[i] : Infinity));
    if (costs[best] / gains[best] > Math.min(...deals) * worstDeal) break;
    run.loot -= costs[best];
    run.owned[best] += 1;
    bought[best] += 1;
    costs[best] = prices[best] = weaponCost(state, best, 1, mult);
  }
  bought.forEach((count, i) => {
    if (count > 0) emit({ type: 'bought', weapon: i, count, first: false, by: 'captain' });
  });
}

function quartermasterBuys(state: GameState, emit: EventSink): void {
  for (;;) {
    const cheapest = offers(state)[0];
    if (!cheapest || cheapest.cost > state.run.loot * state.settings.quartermasterShare) return;
    buyOffer(state, cheapest, emit, 'quartermaster');
  }
}

// ---------------------------------------------------------------- supply drops

export function dropWait(state: GameState, rng: Rng): number {
  const [low, high] = levelOf(state).numbers.dropSeconds;
  return between(rng, low, high) / perkTotals(state).dropRateMult;
}

export function dropStay(state: GameState): number {
  return RULES.drops.staySeconds + perkTotals(state).extraDropSeconds;
}

export function spawnDrop(state: GameState, rng: Rng, emit: EventSink = ignoreEvents): void {
  const { frenzyChance, crateChance, gooseChance } = RULES.drops;
  const first = !state.progress.firstDropDone;
  const roll = rng.next();
  let prize: DropPrize = roll < frenzyChance ? 'frenzy' : roll < frenzyChance + crateChance ? 'crate' : 'fever';
  let goose = rng.next() < gooseChance;
  if (first) {
    // The first one is always a plain War Frenzy, so people learn to love them.
    prize = 'frenzy';
    goose = false;
    state.progress.firstDropDone = true;
  }
  if (ruleOf(state).allGeese) goose = true;
  state.run.dropIn = 0;
  state.run.drop = { prize, goose, clicks: 0, left: first ? RULES.drops.firstStaySeconds : dropStay(state), age: 0 };
  emit({ type: 'dropAppeared', goose });
}

export function crateLoot(state: GameState): number {
  const { crateShareOfLoot, crateMaxIncomeSeconds, crateBonusIncomeSeconds } = RULES.drops;
  const income = might(state);
  const share = Math.min(state.run.loot * crateShareOfLoot, income * crateMaxIncomeSeconds);
  return (share + income * crateBonusIncomeSeconds) * crateMult(state);
}

export type ClaimResult = 'nothing' | 'almost' | 'claimed';

/** Click the drop. A goose needs a few clicks before it lets go. */
export function claimDrop(state: GameState, rng: Rng, emit: EventSink = ignoreEvents): ClaimResult {
  const { run, stats } = state;
  const { drop } = run;
  if (!drop) return 'nothing';
  drop.clicks += 1;
  if (drop.goose && drop.clicks < RULES.drops.gooseClicks) return 'almost';

  const pay = drop.goose ? RULES.drops.goosePayMult : 1;
  let loot = 0;
  let seconds = 0;
  if (drop.prize === 'frenzy') {
    seconds = RULES.drops.frenzySeconds * pay;
    run.frenzy = Math.max(run.frenzy, seconds);
  } else if (drop.prize === 'fever') {
    seconds = RULES.drops.feverSeconds * pay;
    run.fever = Math.max(run.fever, seconds);
  } else {
    loot = crateLoot(state) * pay;
    gainLoot(state, loot);
  }
  stats.dropsCaught += 1;
  if (drop.goose) stats.geeseCaught += 1;
  run.drop = null;
  run.dropIn = dropWait(state, rng);
  emit({ type: 'dropClaimed', prize: drop.prize, goose: drop.goose, loot, seconds });
  return 'claimed';
}

// ---------------------------------------------------------------- moves

/** Use a weapon's Move. `power` comes from the needle: 1 is an ordinary press. */
export function useMove(state: GameState, i: number, power: number, rng: Rng, emit: EventSink = ignoreEvents): boolean {
  if (!moveReady(state, i)) return false;
  const { run, stats } = state;
  const move = levelOf(state).moves[i];
  const { hitSeconds, lootSeconds, frenzySeconds, feverSeconds, drop } = move.effect;
  // A supply drop can't be twice as big, so a good press makes the wait shorter instead.
  const rest = (move.cooldown * perkTotals(state).moveRestMult) / (stuckOn(state, 'bolt') === move.weapon ? STICKER.bolt : 1);
  run.moves[i] = drop ? rest / power : rest;
  stats.movesUsed += 1;
  if (power >= RULES.moves.perfectPower) stats.perfectMoves += 1;
  emit({ type: 'moveUsed', move: i, power });
  if (lootSeconds) gainLoot(state, lootSeconds * power * lootPerSec(state));
  if (frenzySeconds) run.frenzy = Math.max(run.frenzy, frenzySeconds * power);
  if (feverSeconds) run.fever = Math.max(run.fever, feverSeconds * power);
  if (drop) spawnDrop(state, rng, emit);
  if (hitSeconds) dealDamage(state, hitSeconds * power * lootPerSec(state) * conquestMult(state), emit);
  const answer = trick(state, 'answer');
  if (answer > 0) swing(state, answer, emit);
  return true;
}

// ---------------------------------------------------------------- the Scrapbook

/** Put a postcard in the Scrapbook for every place that was taken, and for the weapons that have one. */
export function findPostcards(state: GameState): void {
  const { run, progress } = state;
  const { postcards } = levelOf(state);
  const order = conquestOrder(state);
  postcards.forEach(({ place, weapon = 0, owned = 0 }, i) => {
    if (progress.postcards[i] >= 0) return;
    if (place ? order.findIndex((t) => t.id === place) < run.conquered : run.owned[weapon] >= owned) progress.postcards[i] = 0;
  });
}

/** The postcard of a place that was just taken, while nobody played it yet. -1 for none. */
export function newPostcard(state: GameState, position: number): number {
  const { progress, stats } = state;
  if (stats.territoriesEver < RULES.postcards.offerFrom) return -1;
  const place = conquestOrder(state)[position]?.id;
  const i = levelOf(state).postcards.findIndex((card) => card.place === place);
  // It may only be put into the Scrapbook at the end of this step.
  return (progress.postcards[i] ?? 1) <= 0 ? i : -1;
}

/** Write down the result of a small game. Returns the loot it paid. */
export function scorePostcard(state: GameState, i: number, stars: number): number {
  const { progress, stats } = state;
  if (!(progress.postcards[i] >= 0)) return 0;
  stats.postcardsPlayed += 1;
  stats.starsWon += stars;
  progress.postcards[i] = Math.max(progress.postcards[i], stars);
  if (stars === 0 || progress.postcardRest[i] > 0) return 0;
  progress.postcardRest[i] = RULES.postcards.restSeconds;
  const loot = RULES.postcards.paySeconds * stars * lootPerSec(state);
  gainLoot(state, loot);
  return loot;
}

// ---------------------------------------------------------------- friends and the Lab

/** Everyone from the places you took joins you. The first one is the star until you choose. */
export function meetFriends(state: GameState, emit: EventSink = ignoreEvents): void {
  const { friends } = levelOf(state);
  const { run, progress } = state;
  if (!friends) return;
  for (const { id: place } of conquestOrder(state).slice(0, run.conquered)) {
    const position = friends.findIndex((friend) => friend.place === place);
    if (position < 0 || progress.friends.includes(place)) continue;
    progress.friends.push(place);
    if (!progress.starFriend) progress.starFriend = place;
    emit({ type: 'friendJoined', friend: position });
  }
}

/** The star walks next to Guy, and their bonus counts twice. */
export function chooseStar(state: GameState, place: string): boolean {
  if (!state.progress.friends.includes(place)) return false;
  state.progress.starFriend = place;
  return true;
}

/** Study the next topic of a branch. */
export function study(state: GameState, branch: number, emit: EventSink = ignoreEvents): boolean {
  if (!state.progress.unlocked.research) return false;
  const topic = nextTopic(state, branch);
  if (!topic || topic.cost > ideasLeft(state)) return false;
  state.run.research = [...state.run.research, topic.id];
  emit({ type: 'studied', topic: topic.id });
  return true;
}

/** Wipe the blackboard: every Idea comes back, except during a siege. */
export function forgetAll(state: GameState): boolean {
  if (state.run.research.length === 0 || state.run.siege) return false;
  state.run.research = [];
  return true;
}

// ---------------------------------------------------------------- the last level

/** Rock, paper or scissors. Any time, also in the middle of a siege. */
export function throwHand(state: GameState, hand: Hand): void {
  state.run.hand = hand;
}

/** The notebook goes on without an end. The army walks right on. */
export function ruleNotebook(state: GameState): boolean {
  if (!levelOf(state).hands || !state.progress.unlocked.world || state.progress.endless) return false;
  state.progress.endless = true;
  arriveAtTarget(state);
  return true;
}

/** Everything from the start with a new pen. What stays: achievements, hats, stickers, showdowns, golden weapons, little things from the maps, settings, endings, and one more turned page. */
export function turnedPage(state: GameState, seed: number, now: number, pen: string): GameState {
  const old = state.levelId === 'earth' ? state.progress : state.parked.earth?.progress;
  const next = newGame(seed, now);
  next.settings = state.settings;
  next.achievements = state.achievements;
  next.endings = state.endings;
  next.pages = state.pages + 1;
  next.pen = pen;
  next.garage = state.garage;
  next.hats = state.hats;
  next.stickers = state.stickers;
  next.showdowns = state.showdowns;
  next.golden = state.golden;
  next.secrets = state.secrets;
  next.stunts = state.stunts;
  // They know how all of it works by now.
  next.progress.notesDone = { ...old?.notesDone, world: false };
  next.progress.firstCapitalDone = true;
  return next;
}

// ---------------------------------------------------------------- relics

/** Every place you ever took had something lying around. It goes right into a pocket while there is room. */
export function findRelics(state: GameState, emit: EventSink = ignoreEvents): void {
  const { relics } = levelOf(state);
  const { run, progress } = state;
  if (!relics) return;
  for (const { id: place } of conquestOrder(state).slice(0, run.conquered)) {
    const position = relics.findIndex((relic) => relic.place === place);
    if (position < 0 || progress.relics.includes(place)) continue;
    progress.relics.push(place);
    if (progress.carried.length < pockets(state) && !run.siege) progress.carried = [...progress.carried, place];
    emit({ type: 'relicFound', relic: position });
  }
}

/** Put a relic in a pocket, or take it out. With full pockets it swaps with the one carried the longest. Not during a siege. */
export function carryRelic(state: GameState, place: string): boolean {
  const { progress, run } = state;
  if (!progress.relics.includes(place) || run.siege) return false;
  progress.carried = progress.carried.includes(place)
    ? progress.carried.filter((other) => other !== place)
    : [...progress.carried.slice(progress.carried.length < pockets(state) ? 0 : 1), place];
  return true;
}

// ---------------------------------------------------------------- prestige and perks

/** Give the current run everything its perks promise. Safe to call twice. */
export function applyStartPerks(state: GameState): void {
  const { run, progress } = state;
  // A challenge starts with a rock and a dream.
  if (run.challenge) return;
  const perks = perkTotals(state);
  for (let i = 0; i < (trophyTotals(state).freeCaptains ?? 0); i++) run.captains[i] = true;
  perks.startOwned.forEach((count, i) => {
    run.owned[i] = Math.max(run.owned[i], count);
  });
  if (perks.loyalCaptains) {
    progress.hiredEver.forEach((hired, i) => {
      if (hired) run.captains[i] = true;
    });
  }
  if (run.conquered < perks.startTerritories) {
    while (run.marks.length < perks.startTerritories) run.marks.push(Math.round(run.time));
    run.conquered = perks.startTerritories;
    arriveAtTarget(state);
  }
}

export function canBuyPerk(state: GameState, id: string): boolean {
  const { perks } = state.progress;
  const perk = levelOf(state).perks.find((p) => p.id === id);
  if (!perk || perks.includes(id)) return false;
  if (perk.replacedBy && perks.includes(perk.replacedBy)) return false;
  return medalsToSpend(state) >= perk.cost;
}

/** Perks help the current run right away, so buying one never means waiting for the next reset. */
export function buyPerk(state: GameState, id: string): boolean {
  if (!canBuyPerk(state, id)) return false;
  const perk = levelOf(state).perks.find((p) => p.id === id)!;
  state.progress.medalsSpent += perk.cost;
  state.progress.perks.push(id);
  applyStartPerks(state);
  return true;
}

// ---------------------------------------------------------------- challenges

/** A run with an odd rule. The normal one waits, and nothing about it is lost. */
export function startChallenge(state: GameState, id: string, rng: Rng): boolean {
  const { run, progress } = state;
  if (!progress.unlocked.challenges || run.challenge || state.trophies.includes(id)) return false;
  if (!levelOf(state).challenges?.some((challenge) => challenge.id === id)) return false;
  progress.paused = run;
  state.run = { ...newRun(levelOf(state), run.start), challenge: id, captainOn: run.captainOn };
  state.run.dropIn = dropWait(state, rng);
  arriveAtTarget(state);
  return true;
}

/** Back to the normal run. It kept earning in the meantime. Returns that loot. */
export function endChallenge(state: GameState): number {
  const { run, progress } = state;
  if (!run.challenge || !progress.paused) return 0;
  state.run = progress.paused;
  progress.paused = null;
  const loot = might(state) * run.time;
  gainLoot(state, loot);
  return loot;
}

/** The goal is reached: a trophy, and back to normal. */
export function winChallenge(state: GameState, emit: EventSink = ignoreEvents): boolean {
  const challenge = challengeOf(state);
  if (!challenge || state.run.conquered < challenge.goal) return false;
  if (!state.trophies.includes(challenge.id)) state.trophies.push(challenge.id);
  const loot = endChallenge(state);
  applyStartPerks(state);
  emit({ type: 'challengeWon', id: challenge.id, loot });
  return true;
}

/** Where the trophy is on the shelf and the player set a rule: is it time? */
export function wantsToRetire(state: GameState): boolean {
  const { autoRetire } = state.settings;
  if (autoRetire <= 0 || !trophyTotals(state).autoRetire || !canPrestige(state) || levelIsDone(state) || state.run.siege) return false;
  return medalMult(state, state.progress.medalsEarned + medalsFor(state)) >= medalMult(state) * autoRetire;
}

/** One more level of a family skill. Works right away and lasts forever, like a perk. */
export function train(state: GameState, i: number): boolean {
  const cost = trainingCost(state, i);
  if (state.progress.prestiges < RULES.prestige.trainingFrom || medalsToSpend(state) < cost) return false;
  state.progress.medalsSpent += cost;
  state.progress.training[i] += 1;
  return true;
}

/** Retire as a Legend. Returns the medals earned, or 0 if it is too early. */
export function prestige(state: GameState, start: string, rng: Rng): number {
  if (!canPrestige(state)) return 0;
  const level = levelOf(state);
  const { progress, run, stats } = state;
  const medals = medalsFor(state);
  progress.family.push({
    generation: generationOf(state),
    seed: progress.guySeed,
    medals,
    territories: run.conquered,
    seconds: run.time,
    bonks: stats.runBonks,
  });
  progress.trail = cleanMarks(run.marks, run.conquered, run.time);
  progress.medalsEarned += medals;
  progress.prestiges += 1;
  progress.recordTerritories = Math.max(progress.recordTerritories, run.conquered);
  progress.guySeed = Math.floor(rng.next() * 2 ** 31);
  stats.runBonks = 0;

  const { captainOn, stance, stanceBefore } = run;
  state.run = newRun(level, level.starts.some((s) => s.id === start) ? start : level.starts[0].id);
  state.run.captainOn = captainOn;
  state.run.stance = stanceBefore || stance;
  if (progress.firstDropDone || progress.unlocked.captains) {
    state.run.dropIn = progress.firstDropDone ? dropWait(state, rng) : RULES.drops.firstDelaySeconds;
  }
  applyStartPerks(state);
  return medals;
}

