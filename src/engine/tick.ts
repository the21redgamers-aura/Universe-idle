import { tickCombo } from './combo.ts';
import { turnGolden } from './golden.ts';
import { RULES } from '../data/rules.ts';
import { autoBuy, claimDrop, dealDamage, dropWait, endRebellion, findPostcards, findRelics, gainLoot, land, meetFriends, scoutLeaves, sendScout, spawnDrop, startRebellion, startSiege, strike, warnOfLanding, winChallenge } from './actions.ts';
import { tickLetters } from './letters.ts';
import { dropDare, tickDare } from './dares.ts';
import { checkAchievements, doFeat } from './achievements.ts';
import { ignoreEvents, type EventSink } from './events.ts';
import { armySiegeShare, atCapital, bonkValue, canPrestige, capitalsTaken, chanceHelps, conquestMult, currentTarget, levelIsDone, might, offers, ownBonks, roadOf, ruleOf, special } from './formulas.ts';
import { findHats } from './hats.ts';
import { findStickers } from './stickers.ts';
import { strikeEvery } from './garage.ts';
import { gearMult } from './souvenirs.ts';
import { pow } from './num.ts';
import { between, type Rng } from './rng.ts';
import { levelOf, type GameState, type UnlockId } from './state.ts';

export interface TickOptions {
  /** Time away: no drops, and the first capital does not wait for a guided fight. */
  offline?: boolean;
  emit?: EventSink;
}

/**
 * Move the game forward by `dt` seconds. The order is fixed:
 * buffs, income, territory damage and captures, auto-buyers, drops, unlocks.
 */
export function tick(state: GameState, dt: number, rng: Rng, options: TickOptions = {}): void {
  if (!(dt > 0)) return;
  const { run, stats } = state;
  const emit = options.emit ?? ignoreEvents;
  run.time += dt;
  stats.playTime += dt;

  // Buffs expire. A buff that ends in the middle of a tick only counts for its own part of it.
  const frenzied = Math.min(run.frenzy, dt);
  run.frenzy = Math.max(0, run.frenzy - dt);
  run.fever = Math.max(0, run.fever - dt);
  const { postcardRest } = state.progress;
  for (let i = 0; i < postcardRest.length; i++) postcardRest[i] = Math.max(0, postcardRest[i] - dt);
  run.nukeCooldown = Math.max(0, run.nukeCooldown - dt);
  run.raidIn = Math.max(0, run.raidIn - dt * gearMult(state, 'refill'));
  run.raidLeft = Math.max(0, run.raidLeft - dt);
  run.stuntIn = Math.max(0, run.stuntIn - dt);
  tickCombo(state, dt);
  for (let i = 0; i < run.moves.length; i++) run.moves[i] = Math.max(0, run.moves[i] - dt * (roadOf(state).moves ?? 1) * gearMult(state, 'moves'));

  // Income.
  const strength = might(state);
  const income = strength * (dt + (RULES.drops.frenzyMult - 1) * frenzied);
  stats.bestMight = Math.max(stats.bestMight, strength);
  gainLoot(state, income);

  // Territory damage and captures.
  fight(state, dt, income, options.offline ?? false, emit);

  tickMachine(state, dt, rng, emit);

  autoBuy(state, emit);
  if (!options.offline) {
    tickDrops(state, dt, rng, emit);
    tickChance(state, dt);
    tickInvaders(state, dt, rng, emit);
    tickRebels(state, dt, rng, emit);
    tickDare(state, dt, emit);
    tickLetters(state, dt, emit);
  } else {
    // Nothing bad happens while you are away: they get bored and go home.
    endRebellion(state, 'ignored');
    // A prize that was won keeps waiting.
    if (state.run.dare && state.run.dareStage !== 'won') dropDare(state);
  }
  checkUnlocks(state, emit);
  // Not while away: the report should be about one run.
  if (state.run.challenge && !options.offline) winChallenge(state, emit);
  // Once a second is plenty.
  if (Math.floor(run.time) !== Math.floor(run.time - dt)) {
    checkAchievements(state, emit);
    findHats(state, emit);
    findStickers(state, emit);
    turnGolden(state, emit);
  }
}

function fight(state: GameState, dt: number, income: number, offline: boolean, emit: EventSink): void {
  const { run } = state;
  if (atCapital(state)) {
    // Siege Camp: stickmen with spoons. This is what stops long stalls.
    run.capitalTime += dt;
    if (!ruleOf(state).noSiegeCamp) run.wall *= pow(levelOf(state).numbers.siegeCampKeepPerMinute, dt / 60);
  }
  trample(state, dt, emit);
  const { siege } = run;
  // Guy swings by himself, once there is a trophy for that.
  const byHand = ownBonks(state) * bonkValue(state) * dt;
  if (byHand > 0) gainLoot(state, byHand);
  dealDamage(state, (income + byHand) * conquestMult(state), emit);
  if (siege && run.siege === siege) {
    siege.left -= dt;
    if (siege.left <= 1e-9) loseSiege(state, emit);
  }
  if (atCapital(state) && !run.siege && shouldAutoSiege(state, offline)) startSiege(state, emit, true);
}

/** The machine works at night too. */
function tickMachine(state: GameState, dt: number, rng: Rng, emit: EventSink): void {
  const { garage } = state;
  if (!garage.built) return;
  garage.strikeIn -= dt;
  while (garage.strikeIn <= 0) {
    strike(state, emit);
    garage.strikeIn += between(rng, ...strikeEvery(state));
  }
}

/** War Elephants stampede every so often. At a capital they wait for the next normal territory. */
function trample(state: GameState, dt: number, emit: EventSink): void {
  const elephants = special(state, 'trample');
  if (!elephants) return;
  const { run } = state;
  run.trampleTimer = Math.min(run.trampleTimer + dt, elephants.everySeconds);
  const target = currentTarget(state);
  if (run.trampleTimer < elephants.everySeconds || !target || target.capital) return;
  run.trampleTimer = 0;
  emit({ type: 'trampled' });
  dealDamage(state, target.health * elephants.healthShare, emit);
}

function loseSiege(state: GameState, emit: EventSink): void {
  const { run, stats } = state;
  const share = run.siege!.damage / run.wall;
  run.bestTry = Math.max(run.bestTry, share);
  run.siege = null;
  stats.siegesLost += 1;
  if (share >= RULES.achievements.feats.soCloseShare) doFeat(state, 'soClose', emit);
  emit({ type: 'siegeLost', share });
}

function shouldAutoSiege(state: GameState, offline: boolean): boolean {
  if (!state.settings.autoSiege || armySiegeShare(state) < 1) return false;
  const guided = !state.progress.firstCapitalDone && !offline;
  return !guided || state.run.capitalTime >= RULES.siege.firstGuidedWaitSeconds;
}

function tickDrops(state: GameState, dt: number, rng: Rng, emit: EventSink): void {
  const { run } = state;
  if (run.dropIn === null) return;
  if (run.drop) {
    run.drop.age += dt;
    run.drop.left -= dt;
    const crew = special(state, 'pickupCrew');
    if (crew && run.drop.age >= crew.afterSeconds) {
      while (run.drop) claimDrop(state, rng, emit);
    } else if (run.drop.left <= 0) {
      run.drop = null;
      run.dropIn = dropWait(state, rng);
      emit({ type: 'dropMissed' });
    }
    return;
  }
  run.dropIn -= dt * (roadOf(state).drops ?? 1) * gearMult(state, 'drops');
  if (run.dropIn <= 1e-9) spawnDrop(state, rng, emit);
}

/** Only for someone who is watching, so playing always beats being away. */
function tickChance(state: GameState, dt: number): void {
  const { run } = state;
  if (run.chanceLeft > 0) {
    run.chanceLeft = chanceHelps(state) ? Math.max(0, run.chanceLeft - dt) : 0;
    if (run.chanceLeft === 0) run.chanceIn = RULES.chance.everySeconds;
    return;
  }
  run.chanceIn = Math.max(0, run.chanceIn - dt * (roadOf(state).chance ?? 1) * gearMult(state, 'chance'));
  if (run.chanceIn === 0 && chanceHelps(state)) run.chanceLeft = RULES.chance.staySeconds;
}

/** Protests start and end only while someone is playing. */
function tickRebels(state: GameState, dt: number, rng: Rng, emit: EventSink): void {
  const { rebellions } = levelOf(state);
  const { run } = state;
  if (!rebellions || !state.progress.unlocked.rebellions) return;
  if (run.rebels < 0) {
    if (run.unrest >= rebellions.full) startRebellion(state, rng, emit);
    else run.unrest = Math.max(0, run.unrest - (rebellions.calmPerMinute * dt) / 60);
    return;
  }
  if (run.crushLeft > 0) {
    run.crushLeft = Math.max(0, run.crushLeft - dt);
    if (run.crushLeft === 0) {
      run.crushHits = 0;
      emit({ type: 'crushFailed' });
    }
    return;
  }
  run.rebelsLeft -= dt;
  if (run.rebelsLeft <= 1e-9) endRebellion(state, 'ignored', emit);
}

/** Landings only happen while someone is playing, and never more than one world at a time. */
function tickInvaders(state: GameState, dt: number, rng: Rng, emit: EventSink): void {
  const { invaders, numbers } = levelOf(state);
  const { run } = state;
  if (!invaders) return;
  if (run.scoutLeft > 0) {
    run.scoutLeft -= dt;
    if (run.scoutLeft <= 1e-9) scoutLeaves(state, emit);
    return;
  }
  if (run.conquered > 0 && run.conquered <= numbers.capitals[0]) {
    if (run.scoutIn < 0) run.scoutIn = between(rng, ...invaders.scouts.everySeconds);
    run.scoutIn -= dt;
    if (run.scoutIn <= 0) sendScout(state, emit);
  }
  if (run.lost >= 0 || run.conquered <= numbers.capitals[0] || levelIsDone(state)) return;
  if (run.landingLeft > 0) {
    run.landingLeft -= dt;
    if (run.landingLeft <= 1e-9) land(state, emit);
    return;
  }
  if (run.landingIn < 0) run.landingIn = between(rng, ...invaders.everySeconds);
  run.landingIn -= dt;
  if (run.landingIn <= 0) warnOfLanding(state, emit);
}

function checkUnlocks(state: GameState, emit: EventSink): void {
  const { run, progress, stats } = state;
  const { numbers } = levelOf(state);
  const unlock = (id: UnlockId, ready: () => boolean): void => {
    if (progress.unlocked[id] || !ready()) return;
    progress.unlocked[id] = true;
    emit({ type: 'unlocked', id });
  };
  unlock('loot', () => stats.bonks > 0);
  unlock('shop', () => run.loot >= RULES.shopUnlocksAtLoot);
  unlock('rates', () => run.owned[1] > 0);
  unlock('upgrades', () => offers(state).length > 0);
  findPostcards(state);
  meetFriends(state, emit);
  findRelics(state, emit);
  unlock('map', () => run.conquered > 0);
  unlock('captains', () => {
    const ready = run.owned.some((count) => count >= numbers.captainAt);
    if (ready && run.dropIn === null) run.dropIn = RULES.drops.firstDelaySeconds;
    return ready;
  });
  unlock('siege', () => run.conquered >= numbers.capitals[0]);
  unlock('drops', () => run.drop !== null);
  unlock('rebellions', () => levelOf(state).rebellions !== undefined && !run.challenge && capitalsTaken(state) >= levelOf(state).rebellions!.afterCapitals);
  unlock('challenges', () => levelOf(state).challenges !== undefined && progress.prestiges >= RULES.challenges.afterPrestiges);
  unlock('legends', () => canPrestige(state));
  unlock('perks', () => progress.prestiges > 0);
  unlock('world', () => run.conquered >= numbers.territoryHealth.length);
  unlock('hands', () => levelOf(state).hands !== undefined && run.conquered > 0);
  unlock('friends', () => progress.friends.length > 0);
  unlock('relics', () => progress.relics.length > 0);
  unlock('research', () => levelOf(state).research !== undefined && run.conquered > numbers.capitals[0]);
  unlock('stance', () => levelOf(state).invaders !== undefined && run.conquered > numbers.capitals[0]);
}
