/** Every formula from section 4. Pure functions: nothing in here changes the state. */
import { goldenMult, isGolden } from './golden.ts';
import { gearMult } from './souvenirs.ts';
import { stuckOn, wallHelp } from './stickers.ts';
import { STICKER } from '../data/stickers.ts';
import { showdownMult } from './showdown.ts';
import { beaterOf, handsAreOn, throwMult, throwsAt } from './guards.ts';
import { CHALLENGES } from '../data/challenges.ts';
import type { Bonus, ChallengeDef, ChallengeRule, FriendDef, Hand, LevelDef, RelicDef, RelicEffect, SpecialDef, SpecialKind, StanceDef, RoadDef, StartDef, TerritoryDef, TopicDef, TrophyReward } from '../data/types.ts';
import { RULES } from '../data/rules.ts';
import { BUILD } from '../data/builds.ts';
import { TRAINING } from '../data/training.ts';
import { geometricAffordable, geometricCost, pow } from './num.ts';
import { levelOf, type GameState, type RunState } from './state.ts';

// ---------------------------------------------------------------- perks and starts

export interface PerkTotals extends Required<Bonus> {
  startOwned: number[];
  startTerritories: number;
  loyalCaptains: boolean;
  quartermaster: boolean;
  extraDropSeconds: number;
  offlineHours: number;
  autoDefend: boolean;
  autoHand: boolean;
  extraIdeas: number;
  extraPockets: number;
  /** What the relics in Guy's pockets do to the weapons. */
  relic: Omit<RelicEffect, keyof Bonus>;
}

/** Totals only change when something is bought, learned or joins, so remember them until then. */
interface Remembered {
  key: (string[] | number[])[];
  sizes: number;
  star: string;
  totals: PerkTotals;
}
const totalsCache = new WeakMap<string[], Remembered>();

/** Everything perks, training, friends and the Lab add up to. */
export function perkTotals(state: GameState): PerkTotals {
  const { perks, training, friends, starFriend, carried } = state.progress;
  const { research } = state.run;
  let sizes = perks.length + friends.length * 1e3 + research.length * 1e6;
  for (const count of training) sizes += count * 1e9;
  const cached = totalsCache.get(perks);
  if (cached && cached.sizes === sizes && cached.star === starFriend && cached.key[0] === research && cached.key[1] === training && cached.key[2] === carried) return cached.totals;
  const totals = addUpPerks(state);
  totalsCache.set(perks, { key: [research, training, carried], sizes, star: starFriend, totals });
  return totals;
}

const MULTS = ['lootMult', 'weaponCostMult', 'bonkMult', 'spotMult', 'conquestMult', 'wallMult', 'dropRateMult', 'crateMult', 'moveRestMult'] as const;

function addUpPerks(state: GameState): PerkTotals {
  const totals: PerkTotals = {
    lootMult: 1,
    weaponCostMult: 1,
    bonkMult: 1,
    spotMult: 1,
    conquestMult: 1,
    wallMult: 1,
    dropRateMult: 1,
    crateMult: 1,
    moveRestMult: 1,
    extraSiegeSeconds: 0,
    startOwned: [],
    startTerritories: 0,
    loyalCaptains: false,
    quartermaster: false,
    extraDropSeconds: 0,
    offlineHours: RULES.offline.baseHours,
    autoDefend: false,
    autoHand: false,
    extraIdeas: 0,
    extraPockets: 0,
    relic: {},
  };
  const add = (effect: Bonus, times = 1): void => {
    for (const name of MULTS) if (effect[name] !== undefined) totals[name] *= pow(effect[name], times);
    totals.extraSiegeSeconds += (effect.extraSiegeSeconds ?? 0) * times;
  };
  for (const { id, effect } of levelOf(state).perks) {
    if (!state.progress.perks.includes(id)) continue;
    add(effect);
    totals.extraDropSeconds += effect.extraDropSeconds ?? 0;
    totals.extraIdeas += effect.extraIdeas ?? 0;
    totals.extraPockets += effect.extraPockets ?? 0;
    totals.startTerritories = Math.max(totals.startTerritories, effect.startTerritories ?? 0);
    totals.offlineHours = Math.max(totals.offlineHours, effect.offlineHours ?? 0);
    totals.loyalCaptains ||= effect.loyalCaptains ?? false;
    totals.autoDefend ||= effect.autoDefend ?? false;
    totals.autoHand ||= effect.autoHand ?? false;
    totals.quartermaster ||= effect.quartermaster ?? false;
    effect.startOwned?.forEach((count, i) => {
      totals.startOwned[i] = Math.max(totals.startOwned[i] ?? 0, count);
    });
  }
  TRAINING.forEach(({ effect }, i) => add(effect, state.progress.training[i]));
  for (const friend of friendsHere(state)) add(friend.effect, friend.place === state.progress.starFriend ? 2 : 1);
  for (const topic of topics(state)) if (state.run.research.includes(topic.id)) add(topic.effect);
  for (const { effect } of relicsCarried(state)) {
    add(effect);
    Object.assign(totals.relic, effect);
  }
  return totals;
}

// ---------------------------------------------------------------- challenges and trophies

const NO_RULE: ChallengeRule = {};

/** The challenge going on right now, or null. */
export function challengeOf(state: GameState): ChallengeDef | null {
  return state.run.challenge ? levelOf(state).challenges?.find(({ id }) => id === state.run.challenge) ?? null : null;
}

export const ruleOf = (state: GameState): ChallengeRule => challengeOf(state)?.rule ?? NO_RULE;

const trophyCache = new Map<string, TrophyReward>();

/** Every reward from the trophies on the shelf. */
export function trophyTotals(state: GameState): TrophyReward {
  const key = state.trophies.join();
  let totals = trophyCache.get(key);
  if (!totals) {
    totals = Object.assign({}, ...CHALLENGES.filter(({ id }) => state.trophies.includes(id)).map(({ reward }) => reward)) as TrophyReward;
    trophyCache.set(key, totals);
  }
  return totals;
}

/** Bonks a second Guy does by himself, right now or in a siege. */
export function ownBonks(state: GameState, siege = state.run.siege !== null): number {
  if (state.trophies.length === 0 || ruleOf(state).noBonking) return 0;
  const { bonksPerSecond = 0, siegeBonksPerSecond = 0 } = trophyTotals(state);
  return bonksPerSecond + (siege ? siegeBonksPerSecond : 0);
}

/** What each weapon multiplies the next price by. */
export const costGrowth = (state: GameState): number => ruleOf(state).costGrowth ?? levelOf(state).numbers.costGrowth;

// ---------------------------------------------------------------- relics

export function relicsCarried(state: GameState): RelicDef[] {
  return (levelOf(state).relics ?? []).filter((relic) => state.progress.carried.includes(relic.place));
}

/** How many relics fit in Guy's pockets. Reads the perks directly, because the totals depend on what he carries. */
export function pockets(state: Pick<GameState, 'levelId' | 'progress'>): number {
  const { pockets: sewn = 0, perks } = levelOf(state);
  return perks.reduce((sum, { id, effect }) => sum + (state.progress.perks.includes(id) ? effect.extraPockets ?? 0 : 0), sewn);
}

/** How hard the army hits what is in front of it, with these relics. */
export function strengthWith(state: GameState, carried: string[]): number {
  const packed = { ...state, progress: { ...state.progress, carried } };
  return might(packed) * conquestMult(packed);
}

/** The relics that make the army hit hardest right now, picked one at a time. */
export function bestRelics(state: GameState): string[] {
  const { relics } = state.progress;
  const picked: string[] = [];
  while (picked.length < Math.min(pockets(state), relics.length)) {
    let best = '';
    let most = 0;
    for (const place of relics) {
      if (picked.includes(place)) continue;
      const strength = strengthWith(state, [...picked, place]);
      if (strength > most) [best, most] = [place, strength];
    }
    picked.push(best);
  }
  return picked;
}

// ---------------------------------------------------------------- friends and the Lab

/** Friends who have joined on this level. */
export function friendsHere(state: GameState): FriendDef[] {
  return (levelOf(state).friends ?? []).filter((friend) => state.progress.friends.includes(friend.place));
}

export function topics(state: GameState): TopicDef[] {
  return (levelOf(state).research ?? []).flatMap((branch) => branch.topics);
}

/** Ideas in this run: one for every place, two for a capital, and what the perks add. */
export function ideasFound(state: GameState): number {
  return state.run.conquered + capitalsTaken(state) + perkTotals(state).extraIdeas;
}

export function ideasLeft(state: GameState): number {
  return topics(state).reduce((left, { id, cost }) => (state.run.research.includes(id) ? left - cost : left), ideasFound(state));
}

/** The next topic of a branch, or null when the branch is finished. */
export function nextTopic(state: GameState, branch: number): TopicDef | null {
  return levelOf(state).research![branch].topics.find(({ id }) => !state.run.research.includes(id)) ?? null;
}

export function startOf(state: GameState): StartDef {
  const { starts } = levelOf(state);
  return starts.find((start) => start.id === state.run.start) ?? starts[0];
}

// ---------------------------------------------------------------- the map

export interface Territory extends TerritoryDef {
  position: number;
  continentId: string;
  continentName: string;
  capital: boolean;
  health: number;
}

const orderCache = new Map<string, Territory[]>();

/** All territories in the order this start conquers them. */
export function conquestOrder(state: GameState): Territory[] {
  const level = levelOf(state);
  const start = startOf(state);
  // Ruling the notebook means there is always another dozen pages.
  const count = level.numbers.territoryHealth.length;
  const rounds = state.progress.endless ? Math.floor(state.run.conquered / count) + 1 : 1;
  const chosen = state.run.order;
  const key = `${level.id}/${start.id}/${rounds}${chosen.length > 0 ? `/${chosen.join()}` : ''}`;
  let order = orderCache.get(key);
  if (!order) {
    const { territoryHealth } = level.numbers;
    const plain = start.continentOrder
      .flatMap((id) => {
        const continent = level.continents.find((c) => c.id === id)!;
        return continent.territories.map((t) => ({ ...t, continentId: id, continentName: continent.name }));
      });
    const once = chosen.length === count ? chosen.map((id) => plain.find((t) => t.id === id)!) : plain;
    order = Array.from({ length: rounds * count }, (_, position) => ({
      ...once[position % count],
      ...(position >= count && { name: `Page ${position + 1}`, captureLine: level.endlessLines![position % level.endlessLines!.length] }),
      position,
      capital: isCapital(level, position),
      health: position < count ? territoryHealth[position] : territoryHealth[count - 1] * pow(RULES.endings.pageStep, position - count + 1),
    }));
    // Every choice makes a new one, so do not keep them all.
    if (orderCache.size > 200) orderCache.clear();
    orderCache.set(key, order);
  }
  return order;
}

/** The territory under attack, or null once everything is taken. */
export function currentTarget(state: GameState): Territory | null {
  return levelIsDone(state) ? null : conquestOrder(state)[state.run.conquered];
}

export function levelIsDone(state: GameState): boolean {
  return state.run.conquered >= (state.progress.endless ? RULES.endings.lastPage : levelOf(state).numbers.territoryHealth.length);
}

export function atCapital(state: GameState): boolean {
  return !levelIsDone(state) && isCapital(levelOf(state), state.run.conquered);
}

function isCapital({ numbers }: LevelDef, position: number): boolean {
  return numbers.capitals.includes(position % numbers.territoryHealth.length);
}

export function fullWall(state: GameState, position = state.run.conquered): number {
  return conquestOrder(state)[position].health * levelOf(state).numbers.wallTimesHealth * (ruleOf(state).wallMult ?? 1);
}

export function capitalsTaken(state: GameState, conquered = state.run.conquered): number {
  const { capitals, territoryHealth: { length } } = levelOf(state).numbers;
  return Math.floor(conquered / length) * capitals.length + capitals.filter((position) => position < conquered % length).length;
}

export function territoryMult(state: GameState): number {
  const { normalTerritoryBonus, capitalBonus } = levelOf(state).numbers;
  const capitals = capitalsTaken(state);
  // A world the invaders hold gives nothing until you take it back. They never land on a capital.
  // The same goes for one that protests.
  const held = (state.run.lost >= 0 ? 1 : 0) + (state.run.rebels >= 0 ? 1 : 0);
  return 1 + normalTerritoryBonus * (state.run.conquered - capitals - held) + capitalBonus * capitals;
}

// ---------------------------------------------------------------- invaders and stances

/** The stance you fight in, or null on a level (or at a time) without invaders. */
export function stanceOf(state: GameState): StanceDef | null {
  const { invaders } = levelOf(state);
  return invaders && state.progress.unlocked.stance ? invaders.stances[state.run.stance] : null;
}

/** Damage it takes to get the lost world back. */
export function retakeHealth(state: GameState): number {
  const level = levelOf(state);
  return state.run.lost >= 0 ? level.numbers.territoryHealth[state.run.lost] * level.invaders!.retakeShare : 0;
}

/** The last normal world you took: that is where they land. -1 if there is none. */
export function landingTarget(state: GameState): number {
  const { capitals } = levelOf(state).numbers;
  for (let position = state.run.conquered - 1; position >= 0; position--) if (!capitals.includes(position)) return position;
  return -1;
}

/** What a blocked landing pays. */
export function landingGift(state: GameState): number {
  return might(state) * (levelOf(state).invaders?.giftIncomeSeconds ?? 0);
}

/** What the one who only came to look leaves behind. */
export function scoutGift(state: GameState): number {
  return might(state) * (levelOf(state).invaders?.scouts.giftIncomeSeconds ?? 0);
}

// ---------------------------------------------------------------- costs

export function weaponCostMult(state: GameState): number {
  return perkTotals(state).weaponCostMult * startOf(state).weaponCostMult * (trophyTotals(state).weaponCostMult ?? 1);
}

/** Cost of the next `count` of weapon `i`. */
export function weaponCost(state: GameState, i: number, count = 1, mult = weaponCostMult(state)): number {
  const growth = costGrowth(state);
  const next = levelOf(state).numbers.weaponBaseCost[i] * pow(growth, state.run.owned[i]) * mult;
  return geometricCost(next, growth, count);
}

export function weaponAffordable(state: GameState, i: number): number {
  return geometricAffordable(weaponCost(state, i), costGrowth(state), state.run.loot);
}

export type BuyMode = 1 | 10 | 100 | 'max' | 'next';

/** The next owned count that unlocks something for weapon `i`, or null after the last one. */
export function nextMilestone(state: GameState, i: number): number | null {
  const { upgradeAt, captainAt } = levelOf(state).numbers;
  const gold = isGolden(state, i) ? [] : [RULES.golden.at];
  const milestones = [...upgradeAt, captainAt, ...gold].filter((count) => count > state.run.owned[i]);
  return milestones.length > 0 ? Math.min(...milestones) : null;
}

/** How many a buy button would buy right now. Always at least 1. */
export function buyCount(state: GameState, i: number, mode: BuyMode): number {
  if (mode === 'max') return Math.max(1, weaponAffordable(state, i));
  if (mode === 'next') return (nextMilestone(state, i) ?? state.run.owned[i] + 1) - state.run.owned[i];
  return mode;
}

/** Is this purchase the very first one of that weapon in the family? The Collection remembers the others. */
export function isNewWeapon({ run, progress }: GameState, weapon: number, count: number): boolean {
  return run.owned[weapon] === count && !progress.hiredEver[weapon] && !progress.collection.some((id) => id.startsWith(`weapon-${weapon}-`));
}

export interface Goal {
  index: number;
  /** How many to recruit, and what they cost together. */
  missing: number;
  cost: number;
}

/** The weapons whose next upgrade or captain is the cheapest to reach, cheapest first. */
export function goals(state: GameState): Goal[] {
  const mult = weaponCostMult(state);
  return state.run.owned
    .map((owned, index) => ({ index, missing: (nextMilestone(state, index) ?? owned) - owned }))
    .filter(({ index, missing }) => missing > 0 && weaponUnlocked(state, index))
    .map(({ index, missing }) => ({ index, missing, cost: weaponCost(state, index, missing, mult) }))
    .sort((a, b) => a.cost - b.cost)
    .slice(0, RULES.goalsShown);
}

/** A weapon can be bought once you have recruited one of the weapon before it. Guy's own rock does not count. */
export function weaponUnlocked(state: GameState, i: number): boolean {
  const { owned } = state.run;
  if (i > 0 && ruleOf(state).onlyFirstWeapon) return false;
  return i === 0 || owned[i] > 0 || owned[i - 1] > (levelOf(state).numbers.startingOwned[i - 1] ?? 0);
}

// ---------------------------------------------------------------- might and loot

/** How much a captain multiplies their weapon. */
export const captainMult = (state: GameState): number => perkTotals(state).relic.captains ?? levelOf(state).numbers.captainMult;

/** Percent a team-up adds for each of the older weapon. */
export const teamUpPercent = (state: GameState): number => levelOf(state).numbers.teamUpPercentPerUnit * (perkTotals(state).relic.teamUps ?? 1);

/** Strength of one unit of weapon `i`, before the bonuses that apply to everything. */
export function unitMight(state: GameState, i: number, run: RunState = state.run): number {
  const { bestWeapon } = perkTotals(state).relic;
  return plainUnitMight(state, i, run) * (bestWeapon && i === strongestWeapon(state, run) ? bestWeapon : 1);
}

/** The weapon that brings in the most, before the relic that makes it even stronger. */
export function strongestWeapon(state: GameState, run: RunState = state.run): number {
  let best = 0;
  let most = 0;
  for (let i = 0; i < run.owned.length; i++) {
    const total = run.owned[i] && run.owned[i] * plainUnitMight(state, i, run);
    if (total > most) [best, most] = [i, total];
  }
  return best;
}

/** With the Paper Clip, each of them counts for more. */
const clipMult = (state: GameState, older: number): number => (stuckOn(state, 'clip') === older ? STICKER.clip : 1);

function plainUnitMight(state: GameState, i: number, run: RunState): number {
  const { numbers } = levelOf(state);
  const { firstWeapons, crowd } = perkTotals(state).relic;
  let might = numbers.weaponOutput[i] * (1 << run.upgrades[i]); // each upgrade doubles it
  if (run.captains[i]) might *= captainMult(state);
  for (let t = 0; t < numbers.teamUps.length; t++) {
    const [older, newer] = numbers.teamUps[t];
    if (newer === i && run.teamUps[t]) might *= 1 + (teamUpPercent(state) / 100) * run.owned[older] * clipMult(state, older);
  }
  if (stuckOn(state, 'star') === i) might *= STICKER.star;
  if (i === 0) might *= trophyTotals(state).firstWeaponMult ?? 1;
  if (firstWeapons && i < firstWeapons[0]) might *= firstWeapons[1];
  if (crowd && run.owned[i] >= crowd[0]) might *= crowd[1];
  return might;
}

export function weaponMight(state: GameState, i: number, run: RunState = state.run): number {
  return run.owned[i] === 0 ? 0 : run.owned[i] * unitMight(state, i, run);
}

export function medalMult(state: GameState, medalsEarned = state.progress.medalsEarned): number {
  return 1 + levelOf(state).numbers.medalBonus * medalsEarned;
}

/** Extra loot from achievements. */
export function moraleMult(state: GameState): number {
  return 1 + RULES.achievements.morale * state.achievements.length;
}

export function globalMult(state: GameState, run: RunState = state.run): number {
  return (
    medalMult(state) *
    territoryMult(state) *
    pow(levelOf(state).numbers.armyUpgradeMult, run.armyUpgrades) *
    perkTotals(state).lootMult *
    startOf(state).lootMult *
    (stanceOf(state)?.lootMult ?? 1) *
    moraleMult(state) *
    postcardMult(state) *
    showdownMult(state) *
    goldenMult(state) *
    kindsMult(state, run) *
    pagesMult(state) *
    rulerMult(state) *
    (ruleOf(state).lootMult ?? 1) *
    (roadOf(state).loot ?? 1) *
    gearMult(state, 'loot')
  );
}

/** Turning the page made every level easier, for good. */
export const pagesMult = (state: GameState): number => pow(RULES.endings.pageLoot, state.pages);

/** Pages past the end that this family has ever seen. */
export function extraPages(state: GameState): number {
  const { progress, run } = state;
  return progress.endless ? Math.max(0, Math.max(progress.recordTerritories, run.conquered) - levelOf(state).numbers.territoryHealth.length) : 0;
}
export const rulerMult = (state: GameState): number => pow(RULES.endings.newPageLoot, extraPages(state));

/** A relic that likes variety: a bonus for each kind of weapon you own. */
function kindsMult(state: GameState, run: RunState): number {
  const { perKind } = perkTotals(state).relic;
  return perKind ? 1 + perKind * run.owned.filter((count) => count > 0).length : 1;
}

/** All stars in the Scrapbook of this level. */
export function postcardStars(state: GameState): number {
  return state.progress.postcards.reduce((sum, stars) => sum + Math.max(0, stars), 0);
}
export function postcardMult(state: GameState): number {
  return 1 + RULES.postcards.starBonus * postcardStars(state);
}

/** Army strength. Loot per second is the same number, times War Frenzy. */
export function might(state: GameState, run: RunState = state.run): number {
  let sum = 0;
  for (let i = 0; i < run.owned.length; i++) sum += weaponMight(state, i, run);
  return Math.min(RULES.endings.biggest, sum * globalMult(state, run));
}

export function frenzyMult(state: GameState): number {
  return state.run.frenzy > 0 ? RULES.drops.frenzyMult : 1;
}

export function lootPerSec(state: GameState): number {
  return might(state) * frenzyMult(state);
}

/** What one bonk earns, without Bonk Fever or a weak spot. */
export function bonkValue(state: GameState, run: RunState = state.run): number {
  const { doublingUpgrades, lootShare } = RULES.bonk;
  const doubles = Math.min(run.bonkUpgrades, doublingUpgrades);
  const shares = Math.max(0, run.bonkUpgrades - doublingUpgrades);
  const share = lootShare * shares + (perkTotals(state).relic.bonkShare ?? 0);
  const smiley = stuckOn(state, 'smile');
  const cheer = smiley >= 0 ? STICKER.smile * weaponMight(state, smiley, run) * globalMult(state, run) : 0;
  const all = (pow(2, doubles) * globalMult(state, run) + (share * might(state, run) + cheer) * frenzyMult(state)) * perkTotals(state).bonkMult * (roadOf(state).bonk ?? 1) * gearMult(state, 'bonk');
  return Math.min(RULES.endings.biggest, all);
}

export function feverMult(state: GameState): number {
  return state.run.fever > 0 ? RULES.drops.feverMult : 1;
}

/** Might added by one more of each weapon, team-ups included. */
export function unitGains(state: GameState): number[] {
  const { run } = state;
  const { teamUps } = levelOf(state).numbers;
  const global = globalMult(state);
  const each = run.owned.map((_, i) => unitMight(state, i));
  const gains = each.slice();
  teamUps.forEach(([older, newer], t) => {
    if (!run.teamUps[t] || run.owned[newer] === 0) return;
    const step = (teamUpPercent(state) / 100) * clipMult(state, older);
    gains[older] += ((run.owned[newer] * each[newer]) / (1 + step * run.owned[older])) * step;
  });
  return gains.map((gain) => gain * global);
}

/** The weapon that gives the most might for its price, or -1 while there is nothing to compare. */
export function bestDeal(state: GameState): number {
  const gains = unitGains(state);
  const mult = weaponCostMult(state);
  let best = -1;
  let bestPrice = Infinity;
  let choices = 0;
  gains.forEach((gain, i) => {
    if (!weaponUnlocked(state, i)) return;
    choices += 1;
    const price = weaponCost(state, i, 1, mult) / gain;
    if (price < bestPrice) [best, bestPrice] = [i, price];
  });
  return choices >= RULES.bestDealFrom ? best : -1;
}

/** How much more might you would have after buying `count` of weapon `i`. */
export function mightGain(state: GameState, i: number, count = 1): number {
  const owned = state.run.owned.slice();
  owned[i] += count;
  return might(state, { ...state.run, owned }) - might(state);
}

// ---------------------------------------------------------------- weapon specials

/** The special of this kind, or null while you own none of its weapon. */
export function special<K extends SpecialKind>(
  state: GameState, kind: K,
): (Extract<SpecialDef, { kind: K }> & { owned: number }) | null {
  const { weapons } = levelOf(state);
  for (let i = 0; i < weapons.length; i++) {
    const def = weapons[i].special;
    if (def?.kind === kind) {
      const owned = state.run.owned[i];
      return owned > 0 ? { ...(def as Extract<SpecialDef, { kind: K }>), owned } : null;
    }
  }
  return null;
}

function stackingBonus(state: GameState, kind: 'wallBreaker' | 'cargoHold'): number {
  const found = special(state, kind);
  return found ? 1 + Math.min(found.max, found.perUnit * found.owned) : 1;
}

/** Catapults hit walls harder. */
export function wallMult(state: GameState): number {
  return atCapital(state) ? stackingBonus(state, 'wallBreaker') * perkTotals(state).wallMult * wallHelp(state) : 1;
}

/** Battleships carry bigger crates. */
export function crateMult(state: GameState): number {
  return stackingBonus(state, 'cargoHold') * perkTotals(state).crateMult;
}

export function nukeReady(state: GameState): boolean {
  const target = currentTarget(state);
  return target !== null && !target.capital && state.run.nukeCooldown <= 0 && special(state, 'bigRedButton') !== null;
}

// ---------------------------------------------------------------- conquest

/** Damage done to the current territory or wall by each bit of loot earned. */
/** What it costs to send the protesters home with pizza, and what a won bonk fight pays. */
export function bribeCost(state: GameState): number {
  return (levelOf(state).rebellions?.bribeIncomeSeconds ?? 0) * lootPerSec(state);
}
export function crushGift(state: GameState): number {
  return (levelOf(state).rebellions?.winIncomeSeconds ?? 0) * lootPerSec(state);
}
/** Not in the middle of a siege, and not with your hands in your pockets. */
export function canCrush(state: GameState): boolean {
  const { run } = state;
  return run.rebels >= 0 && run.crushLeft <= 0 && !run.siege && !ruleOf(state).noBonking;
}

/** The road you took to the current place, or an empty one. */
export function roadOf(state: GameState): Partial<RoadDef> {
  const { road } = state.run;
  return (road && levelOf(state).roads?.choices.find(({ id }) => id === road)) || {};
}

export function conquestMult(state: GameState): number {
  // The loot of the road is already in the income, so it is taken out here again.
  const { fight = 1, loot = 1 } = roadOf(state);
  return (fight / loot) * (1 + BUILD.damage * state.progress.build) * gearMult(state, 'fight') * startOf(state).conquestMult * perkTotals(state).conquestMult * wallMult(state) * handMult(state) * (stanceOf(state)?.conquestMult ?? 1);
}

// ---------------------------------------------------------------- rock, paper, scissors

/** What Guy throws: your pick, or the perk's. */
export function handOf(state: GameState): Hand {
  const theirs = enemyHand(state);
  return theirs && perkTotals(state).autoHand && state.settings.autoHand ? beaterOf(theirs) : state.run.hand;
}

/** What the guard throws right now, or null where nobody plays. They change it twice in every fight. */
export function enemyHand(state: GameState): Hand | null {
  const target = handsAreOn(state) ? currentTarget(state) : null;
  if (!target) return null;
  const { siege, territoryDamage } = state.run;
  const throws = throwsAt(state, target.position);
  const done = target.capital ? (siege ? 1 - siege.left / siege.total : 0) : territoryDamage / target.health;
  return throws[Math.min(throws.length - 1, Math.floor(done * throws.length + 1e-9))];
}

/** Damage for the hand Guy throws. Before a siege it is what the whole siege would give without touching anything. */
export function handMult(state: GameState): number {
  const theirs = enemyHand(state);
  if (!theirs) return 1;
  if (!atCapital(state) || state.run.siege) return throwMult(state, handOf(state), theirs);
  const auto = perkTotals(state).autoHand && state.settings.autoHand;
  const throws = throwsAt(state, state.run.conquered);
  return throws.reduce((sum, one) => sum + throwMult(state, auto ? beaterOf(one) : state.run.hand, one), 0) / throws.length;
}

export function siegeSeconds(state: GameState): number {
  return levelOf(state).numbers.siegeSeconds + perkTotals(state).extraSiegeSeconds;
}

/** Damage your side does by itself: the army, and Guy where a trophy lets him. Same as it to a wall in a full siege that starts now. */
export function armySiegeDamage(state: GameState): number {
  const seconds = siegeSeconds(state);
  const frenzied = Math.min(state.run.frenzy, seconds);
  const byHand = ownBonks(state, true) * bonkValue(state) * seconds;
  return conquestMult(state) * (might(state) * (seconds + (RULES.drops.frenzyMult - 1) * frenzied) + byHand);
}

/** Honest estimate: the share of the wall the army can break without any bonking. */
export function armySiegeShare(state: GameState): number {
  return state.run.wall > 0 ? armySiegeDamage(state) / state.run.wall : 1;
}

/** Damage of one hit on the weak spot in a siege. `fever` makes only the bonk part bigger, not the army's part. */
export function weakSpotDamage(state: GameState, fever = 1): number {
  const { weakSpotMult, weakSpotArmySeconds } = RULES.bonk;
  return (bonkValue(state) * weakSpotMult * fever + lootPerSec(state) * weakSpotArmySeconds) * conquestMult(state) * perkTotals(state).spotMult;
}

/** What the ruler's lunch does to their own wall. */
export function lunchDamage(state: GameState): number {
  const { bonks, armySeconds } = RULES.lunch;
  return (bonkValue(state) * bonks + lootPerSec(state) * armySeconds) * conquestMult(state);
}

/** True while there is a wait that a player on the page can shorten by hitting an open spot. */
export function chanceHelps(state: GameState): boolean {
  const { run, progress } = state;
  if (!progress.unlocked.map || run.siege || run.lost >= 0 || levelIsDone(state)) return false;
  return atCapital(state) ? progress.firstCapitalDone : secondsToCapture(state) > RULES.chance.minSecondsLeft;
}

/** Seconds until the current normal territory falls at today's strength. */
export function secondsToCapture(state: GameState): number {
  const target = currentTarget(state);
  if (!target || target.capital) return Infinity;
  const perSecond = (lootPerSec(state) + ownBonks(state) * bonkValue(state)) * conquestMult(state);
  let left = target.health - state.run.territoryDamage;
  const elephants = special(state, 'trample');
  if (!elephants) return perSecond > 0 ? left / perSecond : Infinity;
  // Stampedes take a bite of the full health every so often, and late in a run they do most of the work.
  let time = 0;
  let next = elephants.everySeconds - state.run.trampleTimer;
  for (;;) {
    if (left <= perSecond * (next - time)) return time + left / perSecond;
    left -= perSecond * (next - time) + target.health * elephants.healthShare;
    time = next;
    if (left <= 0) return time;
    next += elephants.everySeconds;
  }
}

// ---------------------------------------------------------------- one-time upgrades

export type OfferKind = 'weapon' | 'captain' | 'teamUp' | 'bonk' | 'army';

/** Something in the upgrade row: bought once per run. */
export interface Offer {
  id: string;
  kind: OfferKind;
  /** Weapon index, team-up index, or tier for bonk and army upgrades. */
  index: number;
  /** Which of the weapon's six upgrades this is. */
  tier: number;
  cost: number;
}

/** Everything in the upgrade row right now, cheapest first. */
export function offers(state: GameState): Offer[] {
  const { numbers } = levelOf(state);
  const { run } = state;
  const { onlyFirstWeapon, noCaptains } = ruleOf(state);
  const list: Offer[] = [];
  for (let i = 0; i < run.owned.length; i++) {
    const tier = run.upgrades[i];
    if (tier < numbers.upgradeAt.length && run.owned[i] >= numbers.upgradeAt[tier]) {
      const cost = numbers.weaponBaseCost[i] * numbers.upgradeCostTimesBase[tier];
      list.push({ id: `weapon-${i}-${tier}`, kind: 'weapon', index: i, tier, cost });
    }
    if (!noCaptains && !run.captains[i] && run.owned[i] >= numbers.captainAt) {
      const cost = numbers.weaponBaseCost[i] * numbers.captainCostTimesBase;
      list.push({ id: `captain-${i}`, kind: 'captain', index: i, tier: 0, cost });
    }
  }
  numbers.teamUps.forEach(([older, newer], t) => {
    const needed = RULES.teamUpNeedsOwned;
    if (!run.teamUps[t] && run.owned[older] >= needed && run.owned[newer] >= needed) {
      const cost = numbers.weaponBaseCost[newer] * numbers.teamUpCostTimesBase;
      list.push({ id: `teamUp-${t}`, kind: 'teamUp', index: t, tier: 0, cost });
    }
  });
  const nextInLine = (kind: 'bonk' | 'army', bought: number, costs: number[]): void => {
    const cost = costs[bought];
    if (cost !== undefined && run.earned >= cost * RULES.revealAtShareOfCost) {
      list.push({ id: `${kind}-${bought}`, kind, index: bought, tier: 0, cost });
    }
  };
  nextInLine('bonk', run.bonkUpgrades, numbers.bonkUpgradeCosts);
  if (!onlyFirstWeapon) nextInLine('army', run.armyUpgrades, numbers.armyUpgradeCosts);
  return list.sort((a, b) => a.cost - b.cost || a.id.localeCompare(b.id));
}

/** The run as it would look with this offer bought. Loot is not taken off. */
export function runWithOffer(run: RunState, offer: Offer): RunState {
  const next = { ...run };
  if (offer.kind === 'weapon') {
    next.upgrades = run.upgrades.slice();
    next.upgrades[offer.index] += 1;
  } else if (offer.kind === 'captain') {
    next.captains = run.captains.slice();
    next.captains[offer.index] = true;
  } else if (offer.kind === 'teamUp') {
    next.teamUps = run.teamUps.slice();
    next.teamUps[offer.index] = true;
  } else if (offer.kind === 'bonk') {
    next.bonkUpgrades += 1;
  } else {
    next.armyUpgrades += 1;
  }
  return next;
}

// ---------------------------------------------------------------- prestige

export function medalsFor(state: GameState, earned = state.run.earned): number {
  const { medalScale, medalPower } = levelOf(state).numbers;
  // The nudge keeps exactly 10 medals from being cut to 9 by rounding error.
  return Math.floor(10 * pow(earned / medalScale, medalPower) + 1e-9);
}

export function canPrestige(state: GameState): boolean {
  return !state.run.challenge && medalsFor(state) >= RULES.prestige.minMedals;
}

export function isGoodTimeToRetire(state: GameState): boolean {
  const { medalsEarned, recordTerritories } = state.progress;
  return (
    canPrestige(state) &&
    medalsEarned + medalsFor(state) >= medalsEarned * RULES.prestige.goodTimeTotalMult &&
    state.run.conquered > recordTerritories
  );
}

/** A weapon's Move shows up once you own enough of it. */
export function moveUnlocked(state: GameState, i: number): boolean {
  const { weapon, owned } = levelOf(state).moves[i];
  return state.run.owned[weapon] >= owned;
}

/** Hits wait for someone to hit, and a second supply drop would only push away the first. */
export function moveReady(state: GameState, i: number): boolean {
  const { effect } = levelOf(state).moves[i];
  if (!moveUnlocked(state, i) || state.run.moves[i] > 0) return false;
  if (effect.drop) return state.run.drop === null;
  if (effect.hitSeconds) return !levelIsDone(state) && (!atCapital(state) || state.run.siege !== null || state.run.lost >= 0);
  return true;
}

/** Medals for the next level of skill `i`. */
export function trainingCost(state: GameState, i: number): number {
  const { cost, growth } = TRAINING[i];
  return Math.round(cost * pow(growth, state.progress.training[i]));
}

/** The cheapest skill worth training now. While perks are left to save for, only small steps count. */
export function trainingToBuy(state: GameState): number | null {
  if (state.progress.prestiges < RULES.prestige.trainingFrom) return null;
  const cheapest = TRAINING.map((_, i) => i).sort((a, b) => trainingCost(state, a) - trainingCost(state, b))[0];
  const saving = levelOf(state).perks.some((p) => !state.progress.perks.includes(p.id) && !(p.replacedBy && state.progress.perks.includes(p.replacedBy)));
  return trainingCost(state, cheapest) <= medalsToSpend(state) * (saving ? RULES.prestige.trainingShare : 1) ? cheapest : null;
}

export function medalsToSpend(state: GameState): number {
  return state.progress.medalsEarned - state.progress.medalsSpent;
}
