/** Turns game state into sentences with real numbers. No DOM, so it can be tested in Node. */
import { isGolden } from '../engine/golden.ts';
import { SPECIALTIES, SPECIALTY_BONUS } from '../data/specialties.ts';
import type { AchievementDef, Bonus, Hand, PerkDef, RoadDef, TrainingDef } from '../data/types.ts';
import { hasAchievement, isSpoiler } from '../engine/achievements.ts';
import { RULES } from '../data/rules.ts';
import {
  armySiegeShare, atCapital, bestDeal, bonkValue, canPrestige, captainMult, conquestMult, conquestOrder, globalMult, levelIsDone, lootPerSec, medalMult, medalsFor, might, mightGain, nextMilestone, retakeHealth, runWithOffer, secondsToCapture,
  siegeSeconds, teamUpPercent, weakSpotDamage, weaponCost, weaponMight, type Offer, type OfferKind,
} from '../engine/formulas.ts';
import { format, formatPercent, formatTime, type Rounding } from '../engine/num.ts';
import { buyerName, levelOf, type GameState } from '../engine/state.ts';
import type { AwayReport } from '../engine/offline.ts';

export const number = (state: GameState, value: number, rounding: Rounding = 'round'): string =>
  format(value, state.settings.numberStyle, rounding);
export const cost = (state: GameState, value: number): string => number(state, value, 'up');

/** 74.9% shows as 74%, and 99.9% never shows as 100%. */
const percentDown = (share: number): string => formatPercent(share < 0.1 ? Math.floor(share * 1000) / 1000 : Math.floor(share * 100) / 100);

const bold = (text: string): string => `<b>${text}</b>`;
const change = (state: GameState, before: number, after: number): string =>
  `${number(state, before)} to ${bold(number(state, after))}`;

export interface OfferId {
  kind: OfferKind;
  index: number;
  tier: number;
}

/** What the Achievements page shows for one of them. */
export function achievementLines(state: GameState, def: AchievementDef): { name: string; text: string; done: boolean } {
  if (hasAchievement(state, def.id)) return { name: def.name, text: def.text, done: true };
  if (def.hint) return { name: '???', text: `Secret. ${def.hint}`, done: false };
  if (isSpoiler(state, def)) return { name: '???', text: `About ${def.need.weapon ? 'a weapon' : 'something'} you have not met yet.`, done: false };
  return { name: def.name, text: def.text, done: false };
}

/** "1 medal", "12 medals". */
export const count = (state: GameState, value: number, one: string, many = `${one}s`): string => `${number(state, value)} ${value === 1 ? one : many}`;

/** "3 territories" on Earth, "3 worlds" in space. */
export const places = (state: GameState, value: number): string => count(state, value, ...levelOf(state).placeWord);
/** "12 medals", or "12 Moon Medals". */
export const medals = (state: GameState, value: number): string => count(state, value, ...levelOf(state).medalWord);
export const capitalized = (text: string): string => text[0].toUpperCase() + text.slice(1);

/** What a friend's bonus is worth when it counts twice. */
export function bonusTwice(bonus: Bonus): string {
  const more = (mult: number): string => formatPercent(mult * mult - 1);
  const less = (mult: number): string => formatPercent(1 - mult * mult);
  if (bonus.lootMult) return `You earn ${more(bonus.lootMult)} more loot.`;
  if (bonus.weaponCostMult) return `Weapons cost ${less(bonus.weaponCostMult)} less.`;
  if (bonus.bonkMult) return `Bonks are ${more(bonus.bonkMult)} stronger.`;
  if (bonus.spotMult) return `Hits on the glowing spot are ${more(bonus.spotMult)} stronger.`;
  if (bonus.conquestMult) return `Planets and walls take ${more(bonus.conquestMult)} more damage.`;
  if (bonus.wallMult) return `Walls take ${more(bonus.wallMult)} more damage.`;
  if (bonus.dropRateMult) return `Supply drops come ${more(bonus.dropRateMult)} more often.`;
  if (bonus.crateMult) return `Crates hold ${more(bonus.crateMult)} more.`;
  if (bonus.moveRestMult) return `Moves rest ${less(bonus.moveRestMult)} shorter.`;
  return `Sieges last ${bonus.extraSiegeSeconds! * 2} seconds longer.`;
}

/** What a perk does, in three words, to read on its card. */
export function perkShort(state: GameState, { effect }: PerkDef): string {
  const { weapons } = levelOf(state);
  if (effect.lootMult) return `${effect.lootMult}x loot`;
  if (effect.weaponCostMult) return `weapons cost ${formatPercent(1 - effect.weaponCostMult)} less`;
  if (effect.startOwned) return `start with ${effect.startOwned[0]} ${weapons[0].plural}, and more`;
  if (effect.startTerritories) return `start with ${places(state, effect.startTerritories)}`;
  if (effect.extraSiegeSeconds) return `sieges +${effect.extraSiegeSeconds}s`;
  if (effect.loyalCaptains) return 'keep your captains';
  if (effect.extraPockets) return 'one more pocket';
  if (effect.quartermaster) return 'buys upgrades for you';
  if (effect.dropRateMult) return `drops ${formatPercent(effect.dropRateMult - 1)} more often`;
  if (effect.extraDropSeconds) return `drops stay +${effect.extraDropSeconds}s`;
  if (effect.autoHand) return 'always throws the right hand';
  if (effect.autoDefend) return 'blocks landings for you';
  if (effect.extraIdeas) return `+${count(state, effect.extraIdeas, 'Idea')} each run`;
  return `works ${effect.offlineHours}h while you're away`;
}

/** Offer ids are also what the Collection page remembers. */
export function parseOffer(id: string): OfferId {
  const [kind, index, tier] = id.split('-');
  return { kind: kind as OfferKind, index: Number(index), tier: Number(tier ?? 0) };
}

export function offerName(state: GameState, { kind, index, tier }: OfferId): string {
  const level = levelOf(state);
  switch (kind) {
    case 'weapon': return level.weapons[index].upgrades[tier];
    case 'captain': return level.weapons[index].captain;
    case 'teamUp': return level.teamUpNames[index];
    case 'bonk': return level.bonkUpgradeNames[index];
    case 'army': return level.armyUpgradeNames[index];
  }
}

/** What it does, in general. Used on the Collection page, where before and after no longer apply. */
export function offerEffect(state: GameState, { kind, index }: OfferId): string {
  const { weapons, numbers } = levelOf(state);
  switch (kind) {
    case 'weapon': return `${weapons[index].plural} hit 2x harder.`;
    case 'captain': return `${weapons[index].plural} are ${formatPercent(captainMult(state) - 1)} stronger and get bought for you.`;
    case 'teamUp': {
      const [older, newer] = numbers.teamUps[index];
      return `${weapons[newer].plural} get +${teamUpPercent(state)}% for each ${weapons[older].name} you own.`;
    }
    case 'bonk':
      return index < RULES.bonk.doublingUpgrades
        ? 'Bonks are 2x stronger.'
        : `Each bonk also earns ${formatPercent(RULES.bonk.lootShare)} of your loot per second.`;
    case 'army': return `Everything is ${numbers.armyUpgradeMult}x stronger.`;
  }
}

/** "Rocks hit 2x harder." and "Rocks: 4.2K to 8.4K might." */
export function offerLines(state: GameState, offer: Offer): string[] {
  const { run } = state;
  const { weapons, numbers } = levelOf(state);
  const next = runWithOffer(run, offer);
  const lines = [offerEffect(state, offer)];
  if (offer.kind === 'bonk') {
    lines.push(`One bonk: ${change(state, bonkValue(state), bonkValue(state, next))} loot.`);
  } else if (offer.kind === 'army') {
    lines.push(`Whole army: ${change(state, might(state), might(state, next))} might.`);
  } else {
    const weapon = offer.kind === 'teamUp' ? numbers.teamUps[offer.index][1] : offer.index;
    const all = globalMult(state);
    lines.push(`${weapons[weapon].plural}: ${change(state, weaponMight(state, weapon) * all, weaponMight(state, weapon, next) * all)} might.`);
  }
  if (offer.kind === 'teamUp') {
    const older = numbers.teamUps[offer.index][0];
    lines.push(`You own ${run.owned[older]} ${weapons[older].plural}.`);
  }
  if (offer.kind === 'captain') {
    const weapon = weapons[offer.index];
    lines.push(`${weapon.captain}${weapon.captainNote ? ` (${weapon.captainNote})` : ''} buys ${weapon.plural} for you when one costs ${formatPercent(state.settings.captainShare)} or less of your loot, even while you are away. Captains agree on the best deal first.`);
  }
  return lines;
}

/** "Costs 1.2K. You can pay for it in 2m 05s." */
export function priceLine(state: GameState, price: number): string {
  const missing = price - state.run.loot;
  const base = `Costs ${bold(cost(state, price))} loot.`;
  if (missing <= 0) return base;
  const income = lootPerSec(state);
  return income > 0 && state.settings.showTimes ? `${base} Your army earns that in ${formatTime(missing / income)}.` : base;
}

export function weaponLines(state: GameState, i: number, count: number): string[] {
  const { run } = state;
  const { weapons, numbers } = levelOf(state);
  const weapon = weapons[i];
  const total = might(state);
  const mine = weaponMight(state, i) * globalMult(state);
  const lines = [`<i>${weapon.shopLine}</i>`];
  if (run.owned[i] > 0) {
    lines.push(`Your ${run.owned[i]} make ${bold(number(state, mine))} might, ${formatPercent(total > 0 ? mine / total : 0)} of the army.`);
  }
  lines.push(`${count} more ${count === 1 ? 'adds' : 'add'} ${bold(number(state, mightGain(state, i, count)))} might. Each might earns 1 loot a second.`);
  const at = nextMilestone(state, i);
  if (at !== null) {
    const tier = numbers.upgradeAt.indexOf(at);
    const things: string[] = [];
    if (tier >= 0) things.push(`the upgrade "${weapon.upgrades[tier]}"`);
    if (at === RULES.golden.at) things.push(`it turns golden: +${formatPercent(RULES.golden.bonus)} loot and might on every level, forever`);
    if (at === numbers.captainAt && !run.captains[i] && state.progress.unlocked.captains) things.push(`the captain ${weapon.captain}`);
    lines.push(`At ${at} owned: ${things.join(' and ') || 'something new'}.`);
  }
  if (isGolden(state, i)) lines.push(`${bold('Golden:')} +${formatPercent(RULES.golden.bonus)} loot and might on every level, forever.`);
  if (weapon.special) lines.push(`${bold(`${weapon.special.name}:`)} ${weapon.special.text}`);
  if (bestDeal(state) === i) lines.push('Best deal: right now, nothing else gives you more might for your loot. The B key buys one.');
  lines.push(priceLine(state, weaponCost(state, i, count)));
  return lines;
}

// ---------------------------------------------------------------- sieges

/** An honest guess at whether a siege works out, with the real number of bonks it would take. */
/** Seconds until the army breaks the wall alone at today's strength, thanks to the crew with the spoons. */
export function secondsToWall(state: GameState): number {
  const share = armySiegeShare(state);
  if (share >= 1) return 0;
  return share > 0 ? (Math.log(share) / Math.log(levelOf(state).numbers.siegeCampKeepPerMinute)) * 60 : Infinity;
}

/** Retiring is the way out when the next territory is far off and it would make you a lot stronger. */
export function stuckLine(state: GameState): string | null {
  const wait = atCapital(state) ? secondsToWall(state) : secondsToCapture(state);
  if (levelIsDone(state) || wait < RULES.goals.stuckSeconds || !canPrestige(state)) return null;
  const ratio = medalMult(state, state.progress.medalsEarned + medalsFor(state)) / medalMult(state);
  return ratio >= RULES.goals.stuckRetireMult ? `Stuck? Retiring makes everything ${number(state, ratio)}x stronger. See Legends.` : null;
}

export function siegeEstimate(state: GameState): string {
  const { run, settings } = state;
  const share = armySiegeShare(state);
  if (share >= 1) {
    return settings.autoSiege && state.progress.firstCapitalDone
      ? 'Your army can do this alone.'
      : 'Your army can do this alone. Go on, start it.';
  }
  const start = percentDown(share) === '0%' ? 'Your army alone barely scratches it.' : `Your army can do ${percentDown(share)} alone.`;
  const needed = ((1 - share) * run.wall) / weakSpotDamage(state) / siegeSeconds(state);
  if (needed <= 2) return `${start} Hit the glowing spot and you can win this!`;
  if (needed <= 5) return `${start} You'd need to bonk hard: about ${Math.ceil(needed)} hits a second on the glowing spot.`;
  const wait = secondsToWall(state);
  const stronger = `Get ${number(state, 1 / share, 'up')}x stronger`;
  if (!Number.isFinite(wait)) return start;
  return state.settings.showTimes ? `${start} ${stronger}, or wait about ${formatTime(wait)}: the guys with spoons are digging.` : `${start} ${stronger}. The guys with spoons are digging, so it gets easier.`;
}

/** The invaders are sitting on a world: which one, how far along, and how long until it is back. */
export function lostWorld(state: GameState): { name: string; share: number; status: string } | null {
  const { run } = state;
  const { invaders } = levelOf(state);
  if (run.lost < 0 || !invaders) return null;
  const health = retakeHealth(state);
  const perSecond = lootPerSec(state) * conquestMult(state);
  const left = health - run.retakeDamage;
  return {
    name: `${invaders.name} on ${conquestOrder(state)[run.lost].name}`,
    share: left / health,
    status: perSecond > 0 ? `back in ${formatTime(left / perSecond)}` : `${number(state, left, 'up')} health left`,
  };
}

export function siegeLostLine(share: number): string {
  const percent = percentDown(Math.min(share, 0.999));
  if (share >= 0.9) return `So close! ${percent} of the wall was gone. You lost nothing.`;
  if (share >= 0.5) return `${percent} of the wall was gone. You lost nothing, and the guys with spoons keep digging.`;
  return `${percent} of the wall was gone. Nothing lost. Come back with more friends.`;
}

// ---------------------------------------------------------------- the War Report

/** Two or three silly but true lines about the time away. */
export function reportLines(state: GameState, report: AwayReport, random: () => number = Math.random): string[] {
  const level = levelOf(state);
  const pick = (options: string[]): string => options[Math.floor(random() * options.length)];
  const lines: string[] = [];
  const busiest = report.bought.indexOf(Math.max(...report.bought));
  if (report.bought[busiest] > 0) {
    const count = report.bought[busiest];
    const weapon = level.weapons[busiest];
    const what = `${count} ${count === 1 ? weapon.name : weapon.plural}`;
    lines.push(pick([
      `${weapon.captain} bought ${what} and says they were on sale.`,
      `${weapon.captain} bought ${what}. The receipt is very long.`,
      `${weapon.captain} came back from the shop with ${what} and no snacks.`,
    ]));
  }
  if (report.territories.length > 1) {
    lines.push(pick([
      `The army took ${report.territories.length} places and only got lost twice.`,
      `${report.territories.length} places were taken. Somebody forgot to bring enough flags.`,
    ]));
  }
  if (report.upgrades.length > 0) {
    lines.push(`The ${buyerName(state)} signed for ${report.upgrades.length} ${report.upgrades.length === 1 ? 'upgrade' : 'upgrades'}, including "${offerName(state, parseOffer(report.upgrades[report.upgrades.length - 1]))}".`);
  }
  const quiet = [...level.quietLines];
  while (lines.length < 2) lines.push(...quiet.splice(Math.floor(random() * quiet.length), 1));
  return lines.slice(0, 3);
}

/** "Bonks: +25% now, +56% after the next level." */
export function trainingLine(skill: TrainingDef, count: number): string {
  const { bonkMult, lootMult, weaponCostMult, spotMult, dropRateMult } = skill.effect;
  const mult = bonkMult ?? lootMult ?? weaponCostMult ?? spotMult ?? dropRateMult ?? 1;
  const at = (levels: number): string => `${mult < 1 ? '-' : '+'}${formatPercent(Math.abs(mult ** levels - 1))}`;
  return `${capitalized(skill.what)}: ${count > 0 ? `${at(count)} now, ` : ''}${at(count + 1)} after the next level.`;
}

export const HAND_NAMES: Record<Hand, string> = { rock: 'Rock', paper: 'Paper', scissors: 'Scissors' };
export const HAND_ICONS = { rock: 'handRock', paper: 'handPaper', scissors: 'handScissors' } as const;
/** 1.5x, 0.7x, 1.53x. */
export const times = (mult: number): string => `${Number(mult.toFixed(2))}x`;

/** "4 of 12", or just "14" once there is no end. */
export function ofAll(state: GameState, many: number): string {
  return state.progress.endless ? String(many) : `${many} of ${conquestOrder(state).length}`;
}

/** What a place is good at, in numbers. */
export function specialtyLine(id: string): string {
  const special = SPECIALTIES[id];
  if (!special) return '';
  const [effect, why] = special;
  const much = formatPercent(SPECIALTY_BONUS[effect]);
  const what = {
    loot: `+${much} loot`, fight: `Your army hits ${much} harder`, bonk: `Bonks are worth ${much} more`, raid: `Raids pay ${much} more`,
    drops: `Supply drops come ${much} faster`, chance: `Open spots come ${much} more often`, moves: `Moves rest ${much} faster`, refill: `The pantry fills ${much} faster`,
  }[effect];
  return `<b>${what}</b> while you hold it. <i>${why}</i>`;
}

export const inText = (place: string): string => place.replace(/^The /, 'the ');
/** "The Moon" is "the Moon" in the middle of a sentence. */
export const withPlace = (text: string, place: string): string =>
  text.replace(/\{place\}/g, (_, at: number) => /(^|[.?!] )$/.test(text.slice(0, at)) ? place : inText(place));

const ROAD_WORDS = { fight: 'army', loot: 'loot', bonk: 'bonks', drops: 'drops', chance: 'spots', moves: 'Moves' } as const;
/** "3x bonks, -20% army": what a road gives and costs, short enough for its button. */
export function roadLine(road: RoadDef): string {
  return (Object.keys(ROAD_WORDS) as (keyof typeof ROAD_WORDS)[])
    .filter((effect) => road[effect] !== undefined)
    .sort((a, b) => road[b]! - road[a]!)
    .map((effect) => `${road[effect]! >= 2 ? `${road[effect]}x` : `${road[effect]! > 1 ? '+' : '-'}${formatPercent(Math.abs(road[effect]! - 1))}`} ${ROAD_WORDS[effect]}`)
    .join(', ');
}
