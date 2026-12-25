/** Fake players from section 21. They play the real engine, so this is how we know the game is not boring. */
import {
  bonk, buyOffer, buyPerk, buyWeapon, claimDrop, crush, hitChance, hitSaucer, nuke, prestige, setStance, scorePostcard, startChallenge, startSiege, study, takeRoad, throwHand, train, useMove,
} from '../src/engine/actions.ts';
import { RULES } from '../src/data/rules.ts';
import { LEVELS } from '../src/data/levels/index.ts';
import type { PerkDef } from '../src/data/types.ts';
import type { EventSink } from '../src/engine/events.ts';
import {
  armySiegeDamage, atCapital, bestRelics, bonkValue, canPrestige, conquestMult, enemyHand, isGoodTimeToRetire, levelIsDone,
  lootPerSec, might, moveReady, nextMilestone, offers, ruleOf, runWithOffer, siegeSeconds, trainingToBuy, unitGains, weaponCost, weaponCostMult, weaponUnlocked,
} from '../src/engine/formulas.ts';
import { answerLetter } from '../src/engine/letters.ts';
import { highFive } from '../src/engine/race.ts';
import { buyPiece, fireBuild } from '../src/engine/builds.ts';
import { buildMachine, buyPart } from '../src/engine/garage.ts';
import { raidCatch, startRaid } from '../src/engine/raids.ts';
import { nudgeStunt } from '../src/engine/stunts.ts';
import { souvenirShelf, takeSouvenir } from '../src/engine/souvenirs.ts';
import { STICKERS } from '../src/data/stickers.ts';
import { stick, stickerWorth, stuckOn } from '../src/engine/stickers.ts';
import { RAID } from '../src/data/raids.ts';
import { beaterOf } from '../src/engine/guards.ts';
import { rngFor } from '../src/engine/rng.ts';
import { levelOf, newGame, type GameState } from '../src/engine/state.ts';
import { tick } from '../src/engine/tick.ts';

export interface Player {
  name: string;
  /** Bonks per second at the start, and for how many seconds. */
  openingBonks: number;
  openingSeconds: number;
  laterBonks: number;
  siegeBonks: number;
  /** Share of drops this player catches, and of landings where they switch to Defend in time. */
  catchesDrops: number;
  /** Share of the open spots this player hits. */
  hitsChances: number;
  /** Share of the time this player presses a Move once it is ready, always with a good press. */
  usesMoves: number;
  /** Stars this player wins on a new postcard. */
  postcardStars: number;
  /**
   * Seconds between looks at the shop. 0 means always looking. Each look allows `buysPerLook` purchases, spent as
   * the loot comes in. Once they are used up, only captains and the Quartermaster buy until the next look.
   */
  looksEvery: number;
  buysPerLook: number;
  /** How many of one weapon a single purchase can be: one click, or one short hold on the button. */
  handful: number;
  /** Points in every raid, one after the other. Left out: never raids, and never takes a souvenir. */
  raidPoints?: number;
}

export const PLAYERS: Record<'active' | 'casual' | 'checkIn', Player> = {
  active: {
    name: 'Active', openingBonks: 5, openingSeconds: 300, laterBonks: 1, siegeBonks: 6,
    catchesDrops: 0.8, hitsChances: 0.6, usesMoves: 0.2, postcardStars: 2, looksEvery: 0, buysPerLook: Infinity, handful: 1,
  },
  casual: {
    name: 'Casual', openingBonks: 3, openingSeconds: 180, laterBonks: 0, siegeBonks: 4,
    catchesDrops: 0.35, hitsChances: 0.25, usesMoves: 0.07, postcardStars: 1, looksEvery: 45, buysPerLook: 15, handful: 1,
  },
  checkIn: {
    name: 'Check-in', openingBonks: 2, openingSeconds: 120, laterBonks: 0, siegeBonks: 0,
    catchesDrops: 0.05, hitsChances: 0, usesMoves: 0, postcardStars: 0, looksEvery: 1800, buysPerLook: 60, handful: 5,
  },
};

/** The active player who also raids every pantry, takes a souvenir from every capital, answers letters and builds a machine. */
export const KEEN: Player = { ...PLAYERS.active, name: 'Keen', raidPoints: 32 };

export interface RunReport {
  minutes: number;
  medalMult: number;
  territories: number;
  bestWeapon: number;
  /** Minute at which each weapon was first owned. */
  firstOwned: (number | null)[];
}

export interface SimResult {
  player: string;
  start: string;
  finished: boolean;
  hours: number;
  runs: RunReport[];
  firstPrestigeMinutes: number;
  longestCapitalMinutes: number;
  longestGapMinutes: number;
  /** How long the challenge took, if there was one. */
  challengeMinutes: number;
}

/** Perks the reference model leaves out: they only help real people. */
const inModel = ({ effect }: PerkDef): boolean => !effect.offlineHours && !effect.extraDropSeconds;
/** Achievements a player has from a level by the time they leave it. */
const ACHIEVEMENTS_BY_THEN: Record<string, number> = { earth: 35, solar: 12, galaxy: 12, universe: 12, multiverse: 12 };
const ORDER = Object.keys(LEVELS);
/** Opening it, playing it, reading the result. */
const SECONDS_PER_POSTCARD = 30;
const STEP = 0.25;
const GIVE_UP_HOURS = 40;

type Choice = { cost: number; gain: number; buy: () => boolean };

/** Everything that can be bought, with the loot per second it would add. */
function choices(state: GameState, player: Player, bonksPerSecond: number, emit: EventSink): Choice[] {
  const { run } = state;
  const list: Choice[] = [];
  const mult = weaponCostMult(state);
  const income = (r = run): number => might(state, r) + bonksPerSecond * bonkValue(state, r);
  const now = income();
  const gains = unitGains(state);
  for (let i = 0; i < run.owned.length && weaponUnlocked(state, i); i++) {
    // A handful never goes past the next unlock, and a brand new weapon starts with one.
    const toNext = (nextMilestone(state, i) ?? Infinity) - run.owned[i];
    const count = run.owned[i] === 0 ? 1 : Math.min(player.handful, toNext);
    list.push({
      cost: weaponCost(state, i, count, mult),
      gain: gains[i] * count,
      buy: () => buyWeapon(state, i, count, emit),
    });
  }
  for (const offer of offers(state)) {
    const gain = income(runWithOffer(run, offer)) - now;
    list.push({ cost: offer.cost, gain, buy: () => buyOffer(state, offer, emit) });
  }
  return list;
}

function best(state: GameState, player: Player, bonksPerSecond: number, emit: EventSink): Choice | null {
  const income = lootPerSec(state) + bonksPerSecond * bonkValue(state);
  let pick: Choice | null = null;
  let lowest = Infinity;
  for (const choice of choices(state, player, bonksPerSecond, emit)) {
    if (choice.gain <= 0) continue;
    const wait = Math.max(0, choice.cost - state.run.loot) / income;
    const score = wait + choice.cost / choice.gain;
    if (score < lowest) {
      lowest = score;
      pick = choice;
    }
  }
  return pick;
}

export function play(player: Player, seed: number, start = 'rome', levelId = 'earth', challenge = ''): SimResult {
  const state = newGame(seed, 0, levelId);
  if (levelId !== 'earth') {
    state.achievements = ORDER.slice(0, ORDER.indexOf(levelId)).flatMap((id) => LEVELS[id].achievements.slice(0, ACHIEVEMENTS_BY_THEN[id]).map((a) => a.id));
    state.progress.firstCapitalDone = state.progress.firstDropDone = true;
  }
  state.run.start = start;
  const rng = rngFor(state);
  // The player's own luck is separate, so it does not change what the game rolls.
  const luck = rngFor({ seed: seed ^ 0x5bd1e995 });

  const result: SimResult = {
    player: player.name, start, finished: false, hours: 0, runs: [],
    firstPrestigeMinutes: 0, longestCapitalMinutes: 0, longestGapMinutes: 0, challengeMinutes: 0,
  };
  let now = 0;
  let lastPurchase = 60;
  let nextLook = 0;
  let purchasesLeft = 0;
  let bonkDebt = 0;
  let started = -1;
  let playingUntil = 0;
  let willCatch: boolean | null = null;
  let willHit: boolean | null = null;
  let willShoot: boolean | null = null;
  let willDefend: boolean | null = null;
  let firstOwned: (number | null)[] = [];

  const emit: EventSink = (event) => {
    if (event.type === 'bought' || event.type === 'upgraded') {
      if (now > 60) result.longestGapMinutes = Math.max(result.longestGapMinutes, (now - lastPurchase) / 60);
      lastPurchase = Math.max(60, now);
    }
  };
  const closeRun = (): void => {
    const { owned } = state.run;
    result.runs.push({
      minutes: state.run.time / 60,
      medalMult: 1 + levelOf(state).numbers.medalBonus * state.progress.medalsEarned,
      territories: state.run.conquered,
      bestWeapon: owned.reduce((top, count, i) => (count > 0 ? i : top), 0),
      firstOwned,
    });
    firstOwned = [];
  };

  while (now < GIVE_UP_HOURS * 3600) {
    const { run } = state;
    const opening = now < player.openingSeconds;
    // Nobody shops or bonks with a postcard in their hands.
    const playing = now < playingUntil;
    const idleBonks = playing || ruleOf(state).noBonking ? 0 : opening ? player.openingBonks : player.laterBonks;
    if (now >= nextLook) {
      purchasesLeft = player.buysPerLook;
      nextLook = now + player.looksEvery;
    }

    if (purchasesLeft > 0 && !playing) {
      if (isGoodTimeToRetire(state) && canPrestige(state)) {
        closeRun();
        if (state.progress.prestiges === 0) result.firstPrestigeMinutes = now / 60;
        prestige(state, start, rng);
        for (const perk of levelOf(state).perks) {
          if (inModel(perk)) buyPerk(state, perk.id);
        }
        for (let skill = trainingToBuy(state); skill !== null; skill = trainingToBuy(state)) train(state, skill);
        // Six side trips, not part of the way through the level: only when somebody asks for one.
        if (challenge && state.progress.prestiges === RULES.challenges.afterPrestiges) {
          tick(state, STEP, rng);
          startChallenge(state, challenge, rng);
          started = now;
        }
        continue;
      }
      while (purchasesLeft > 0) {
        const choice = best(state, player, idleBonks, emit);
        if (!choice || choice.cost > run.loot || !choice.buy()) break;
        purchasesLeft -= 1;
      }
      nuke(state, emit);
      // Loot first, then damage, then bonks.
      if (state.progress.unlocked.research) for (const branch of [1, 2, 0]) while (study(state, branch, emit));
      if (state.progress.unlocked.relics && !run.siege) state.progress.carried = bestRelics(state);
      const theirs = enemyHand(state);
      if (theirs) throwHand(state, beaterOf(theirs));
      if (atCapital(state) && !run.siege) {
        const byHand = player.siegeBonks * bonkValue(state) * siegeSeconds(state) * conquestMult(state);
        if (armySiegeDamage(state) + byHand >= run.wall) startSiege(state, emit);
      }
    }

    const bonksPerSecond = run.siege || run.crushLeft > 0 ? Math.max(player.siegeBonks, idleBonks) : idleBonks;
    bonkDebt += bonksPerSecond * STEP;
    while (bonkDebt >= 1) {
      bonk(state, false, emit);
      bonkDebt -= 1;
    }

    if (player.raidPoints) {
      startRaid(state);
      if (now % 0.25 < STEP) nudgeStunt(state, emit, 1);
      if (run.raidLeft > 0 && now % 1 < STEP) raidCatch(state, player.raidPoints / RAID.seconds, emit);
      buildMachine(state);
      if (now % 1 < STEP) buyPiece(state, emit);
      fireBuild(state, emit);
      highFive(state, emit);
      if (now % 10 < STEP) for (const slot of ['tool', 'engine', 'body'] as const) buyPart(state, state.garage[slot]);
      if (now % 10 < STEP) buyPart(state, state.garage.gadget || 'dish');
      if (now % 30 < STEP) for (const id of state.stickers) {
        const worth = run.owned.map((count, i) => (count > 0 && !STICKERS.some((other) => other.id !== id && stuckOn(state, other.id) === i) ? stickerWorth(state, id, i) : 0));
        stick(state, id, worth.indexOf(Math.max(...worth)));
      }
      if (run.letter) answerLetter(state, luck.next() < 0.5 ? 0 : 1, rng, emit);
      const [gift] = souvenirShelf(state);
      if (gift) takeSouvenir(state, gift.id);
    }

    if (run.drop) {
      willCatch ??= luck.next() < player.catchesDrops;
      // Two seconds to notice it. A goose takes a few more clicks.
      if (willCatch && run.drop.age >= 2) claimDrop(state, rng, emit);
    } else willCatch = null;
    if (run.chanceLeft > 0) {
      willHit ??= luck.next() < player.hitsChances;
      if (willHit) hitChance(state, emit);
    } else willHit = null;
    // A saucer flies past, and the ones who aim at open spots aim at that too. A few bonks a second.
    if (run.scoutLeft > 0) {
      willShoot ??= luck.next() < player.hitsChances;
      if (willShoot && now % 0.3 < STEP) hitSaucer(state, 0, emit);
    } else willShoot = null;

    // A protest: the ones who fight sieges by hand win this fight too, the others wait until it is over.
    if (run.rebels >= 0 && run.crushLeft <= 0 && player.siegeBonks > 0) crush(state);

    // Looks at each button about every ten seconds.
    if (player.usesMoves > 0 && now % 10 < STEP) {
      if (run.roads.length > 0 && !run.road) takeRoad(state, run.roads[Math.floor(luck.next() * run.roads.length)]);
      for (let i = 0; i < run.moves.length; i++) {
        if (moveReady(state, i) && luck.next() < player.usesMoves) useMove(state, i, RULES.moves.goodPower, rng, emit);
      }
    }

    if (player.postcardStars > 0 && purchasesLeft > 0 && !playing && !run.siege) {
      const fresh = state.progress.postcards.indexOf(0);
      if (fresh >= 0) {
        scorePostcard(state, fresh, player.postcardStars);
        playingUntil = now + SECONDS_PER_POSTCARD;
      }
    }

    if (run.landingLeft > 0) {
      willDefend ??= luck.next() < player.catchesDrops;
      if (willDefend) setStance(state, 'defend');
    } else {
      if (willDefend) setStance(state, 'attack');
      willDefend = null;
    }

    tick(state, STEP, rng, { emit });
    now += STEP;
    state.run.owned.forEach((count, i) => {
      if (count > (levelOf(state).numbers.startingOwned[i] ?? 0) && firstOwned[i] == null) {
        firstOwned[i] = state.run.time / 60;
      }
    });
    result.longestCapitalMinutes = Math.max(result.longestCapitalMinutes, state.run.capitalTime / 60);
    if (started >= 0 && !state.run.challenge) {
      result.challengeMinutes = (now - started) / 60;
      break;
    }
    if (levelIsDone(state)) {
      result.finished = true;
      break;
    }
  }
  closeRun();
  result.hours = now / 3600;
  return result;
}

export interface Summary {
  player: string;
  start: string;
  finished: boolean;
  hours: number;
  runs: number;
  firstPrestigeMinutes: number;
  longestCapitalMinutes: number;
  longestGapMinutes: number;
  everyRunGoesFurther: boolean;
  results: SimResult[];
}

export const SEEDS = [1, 2, 3, 4, 5].map((n) => n * 7919);

/** The average over several seeds. */
export function summarize(results: SimResult[]): Summary {
  const mean = (read: (r: SimResult) => number): number =>
    results.reduce((sum, r) => sum + read(r), 0) / results.length;
  return {
    player: results[0].player,
    start: results[0].start,
    finished: results.every((r) => r.finished),
    hours: mean((r) => r.hours),
    runs: mean((r) => r.runs.length),
    firstPrestigeMinutes: mean((r) => r.firstPrestigeMinutes),
    longestCapitalMinutes: mean((r) => r.longestCapitalMinutes),
    longestGapMinutes: mean((r) => r.longestGapMinutes),
    everyRunGoesFurther: results.every((r) =>
      r.runs.every((run, i) => i === 0 || run.territories > r.runs[i - 1].territories)),
    results,
  };
}
