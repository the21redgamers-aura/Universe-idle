/** The Hint button: looks at the whole game and names the best next step. No DOM, so it can be tested in Node. */
import { RULES } from '../data/rules.ts';
import { TRAINING } from '../data/training.ts';
import { canBuyPerk } from '../engine/actions.ts';
import {
  armySiegeShare, atCapital, bestRelics, canPrestige, currentTarget, enemyHand, handOf, ideasLeft, isGoodTimeToRetire, levelIsDone, lootPerSec, medalMult, medalsFor, medalsToSpend, might, mightGain, nextTopic,
  offers, runWithOffer, siegeSeconds, stanceOf, strengthWith, trainingCost, trainingToBuy, weakSpotDamage, weaponCost, weaponUnlocked,
} from '../engine/formulas.ts';
import { beaterOf, throwMult } from '../engine/guards.ts';
import { formatPercent, formatTime } from '../engine/num.ts';
import { levelOf, type GameState } from '../engine/state.ts';
import { newLevelWaiting } from '../engine/travel.ts';
import { cost, count, HAND_NAMES, medals, number, offerName, stuckLine, times } from './words.ts';

export interface Hint {
  text: string;
  /** What to point at: the first of these that is on the screen. */
  point: string[];
}

interface Purchase {
  name: string;
  price: number;
  /** Extra might, as a share of the might you have. */
  gain: number;
  point: string[];
}

function purchases(state: GameState): Purchase[] {
  const total = Math.max(might(state), 1e-9);
  const { weapons } = levelOf(state);
  const list: Purchase[] = offers(state).map((offer) => ({
    name: `the upgrade "${offerName(state, offer)}"`, price: offer.cost,
    gain: might(state, runWithOffer(state.run, offer)) / total - 1, point: [`#offer-${offer.id}`, '.tab-army'],
  }));
  offers(state).forEach((offer, i) => {
    if (offer.kind === 'captain') list[i].name = `the captain ${offerName(state, offer)}`;
    if (offer.kind === 'teamUp') list[i].name = `the team-up "${offerName(state, offer)}"`;
  });
  weapons.forEach((weapon, i) => {
    if (!weaponUnlocked(state, i)) return;
    list.push({
      name: state.run.owned[i] === 0 ? `your first ${weapon.name}` : `another ${weapon.name}`,
      price: weaponCost(state, i, 1), gain: mightGain(state, i, 1) / total, point: [`#buy-${i}`, '.tab-army'],
    });
  });
  return list;
}

export function bestHint(state: GameState): Hint {
  const { run, progress } = state;
  const level = levelOf(state);
  if (!progress.unlocked.shop) return { text: 'Bonk! Every hit earns loot, and with 10 loot the shop opens.', point: ['#bonk'] };
  if (newLevelWaiting(state)) return { text: 'Everything here is yours. The Telescope shows what comes next, and it is free.', point: ['.telescope-button'] };
  if (run.drop) return { text: 'Quick, a supply drop is floating by! Click it, or press C.', point: [] };
  if (run.landingLeft > 0 && !stanceOf(state)?.blocks) return { text: `${level.invaders!.name} are about to land. Bonk their saucers, or switch to Defend, and they pay you instead.`, point: ['.stances'] };
  const theirs = enemyHand(state);
  if (theirs && handOf(state) !== beaterOf(theirs)) {
    const best = beaterOf(theirs);
    const gain = throwMult(state, best, theirs) / throwMult(state, handOf(state), theirs);
    return { text: `They throw ${HAND_NAMES[theirs]}. Throw ${HAND_NAMES[best]}, and everything hits ${times(gain)} as hard.`, point: ['.hands'] };
  }
  if (run.siege) return { text: 'Hit the glowing spot as fast as you can. Your whole army strikes with you.', point: [] };

  if (run.roads.length > 0 && !run.road) return { text: 'There are two roads to this place, and you have not picked one. Point at the signs to compare them.', point: ['.roads'] };

  const perk = level.perks.find((p) => canBuyPerk(state, p.id));
  if (perk) return { text: `You have ${medals(state, medalsToSpend(state))} to spend. "${perk.name}" costs ${number(state, perk.cost)} and lasts forever.`, point: [`#perk-${perk.id}`, '.tab-legends'] };

  const skill = trainingToBuy(state);
  if (skill !== null) return { text: `Train "${TRAINING[skill].name}" for ${medals(state, trainingCost(state, skill))}. It makes ${TRAINING[skill].what} better, forever.`, point: [`#train-${TRAINING[skill].id}`, '.tab-legends'] };

  if (progress.unlocked.research) {
    const left = ideasLeft(state);
    const branch = level.research!.findIndex((_, b) => (nextTopic(state, b)?.cost ?? Infinity) <= left);
    if (branch >= 0) {
      const topic = nextTopic(state, branch)!;
      return { text: `You have ${count(state, left, 'Idea')} for the Lab. For example "${topic.name}": ${topic.text}`, point: [`#topic-${topic.id}`, '.tab-extra'] };
    }
  }

  if (progress.unlocked.relics) {
    const best = bestRelics(state);
    const gain = strengthWith(state, best) / strengthWith(state, progress.carried) - 1;
    const missing = best.find((place) => !progress.carried.includes(place));
    if (missing && gain >= RULES.hint.relicGain) {
      const nameOf = (place: string): string => level.relics!.find((relic) => relic.place === place)!.name;
      return { text: `Guy's pockets could be better. ${best.map(nameOf).join(', ')}: together they make your army hit ${formatPercent(gain)} harder ${atCapital(state) ? 'against this wall' : 'right now'}.`, point: [`#relic-${missing}`, '.tab-extra'] };
    }
  }

  if (atCapital(state)) {
    const share = armySiegeShare(state);
    const hits = ((1 - share) * run.wall) / weakSpotDamage(state) / siegeSeconds(state);
    if (share >= 1 || hits <= RULES.hint.easyHits) {
      return { text: share >= 1 ? `Your army can break ${currentTarget(state)!.wall} alone. Start the siege!` : 'You can win this siege if you keep hitting the glowing spot. Try it: losing costs nothing.', point: ['.siege-button'] };
    }
  }

  const income = lootPerSec(state);
  const worth = (p: Purchase): number => p.gain / p.price;
  const useful = purchases(state).filter((p) => p.gain >= RULES.hint.smallestGain).sort((a, b) => worth(b) - worth(a));
  const now = useful.find((p) => p.price <= run.loot);
  const soon = useful.find((p) => p.price > run.loot && income > 0 && (p.price - run.loot) / income <= RULES.hint.saveSeconds);
  const gain = (p: Purchase): string => (might(state) > 0 ? ` It makes your army ${formatPercent(p.gain)} stronger.` : '');
  const stuck = stuckLine(state);
  if (soon && (!now || worth(soon) > worth(now) * RULES.hint.worthSaving)) {
    return { text: `Save up for ${soon.name}. It costs ${cost(state, soon.price)} loot, about ${formatTime((soon.price - run.loot) / income)} away.${gain(soon)}`, point: soon.point };
  }
  if (now) return { text: `Buy ${now.name} for ${cost(state, now.price)} loot.${gain(now)}`, point: now.point };
  if (canPrestige(state) && (stuck || isGoodTimeToRetire(state))) {
    const ratio = medalMult(state, progress.medalsEarned + medalsFor(state)) / medalMult(state);
    return { text: `Retire! You get ${medals(state, medalsFor(state))}, and everything becomes ${number(state, ratio)}x stronger.`, point: ['#retire', '.tab-legends'] };
  }
  if (levelIsDone(state)) return { text: 'You own everything here. Try for a faster run, the last perks, or the achievements you are missing.', point: ['.tab-legends'] };
  if (useful.length > 0) return { text: `Nothing useful to buy yet. The best thing to save for is ${useful[0].name}, at ${cost(state, useful[0].price)} loot. Bonk along, and hit every glowing spot.`, point: ['#bonk'] };
  return { text: 'Buy a few of each new weapon. At certain numbers they unlock upgrades that double their strength.', point: ['.tab-army'] };
}
