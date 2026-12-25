/**
 * The tutorial: one short lesson for every new thing, shown one at a time and never skipped.
 * Only text and conditions live here. `coach.ts` puts them on the page, and "How to play" lists the ones you have met.
 */
import { SHOWDOWN } from '../data/showdown.ts';
import { showdownOf, showdownOpen, showdownWaits } from '../engine/showdown.ts';
import { STICKERS } from '../data/stickers.ts';
import { LETTERS } from '../data/letters.ts';
import { letterOf } from '../engine/letters.ts';
import { choices } from '../engine/specialties.ts';
import { HATS } from '../data/hats.ts';
import { GARAGE, PARTS } from '../data/garage.ts';
import { garageOpen, partKnown } from '../engine/garage.ts';
import { DARE_RULES } from '../data/dares.ts';
import { SOUVENIR_CHOICES } from '../data/souvenirs.ts';
import { souvenirsDue } from '../engine/souvenirs.ts';
import { RAID } from '../data/raids.ts';
import { raidPossible } from '../engine/raids.ts';
import { STUNT } from '../data/stunts.ts';
import { stuntHere } from '../engine/stunts.ts';
import { RULES } from '../data/rules.ts';
import { BUILD } from '../data/builds.ts';
import { RACE } from '../data/race.ts';
import { raceOn } from '../engine/race.ts';
import { buildOf, buildOpen } from '../engine/builds.ts';
import type { SpecialKind } from '../data/types.ts';
import { atCapital, canPrestige, captainMult, conquestOrder, enemyHand, handOf, landingGift, moveUnlocked, offers, perkTotals, pockets, stanceOf, teamUpPercent } from '../engine/formulas.ts';
import { newLevelWaiting } from '../engine/travel.ts';
import { beaterOf, handsAreOn } from '../engine/guards.ts';
import { format, formatPercent, formatTime } from '../engine/num.ts';
import { buyerName, levelOf, type GameState } from '../engine/state.ts';

import { HAND_NAMES, times } from './words.ts';

export interface LessonContext {
  /** There is a keyboard and a mouse, so talk about keys. */
  keyboard: boolean;
  tab: string;
}

export interface Lesson {
  id: string;
  title: string;
  /** What the note says, in one or two short sentences. */
  note: (state: GameState, context: LessonContext) => string;
  /** The longer version for the How to play page. */
  more: (state: GameState, context: LessonContext) => string;
  /** The new thing is there now. */
  ready: (state: GameState) => boolean;
  /** The player already did it, so there is nothing left to explain. */
  used?: (state: GameState, context: LessonContext) => boolean;
  /** What to point at: the first of these that is on the screen. */
  point?: string[];
  /** Can't wait for its turn, because the thing itself will not wait. */
  urgent?: boolean;
  /** Stays until it was used or closed. The others leave after a while. */
  stays?: boolean;
  /** Only listed on the How to play page. */
  quiet?: boolean;
  /** Left out on levels that do not have it at all. */
  exists?: (state: GameState) => boolean;
}

const owned = (state: GameState): number => state.run.owned.reduce((sum, count) => sum + count, 0);
const has = (state: GameState, id: keyof GameState['progress']['unlocked']): boolean => Boolean(state.progress.unlocked[id]);
const firstCaptain = (state: GameState): number => {
  const { captainAt } = levelOf(state).numbers;
  return Math.max(0, state.run.owned.findIndex((count, i) => count >= captainAt && !state.run.captains[i]));
};
const share = formatPercent(RULES.autoBuy.maxShareOfLoot);

/** Some weapons do something extra. The words come straight from the level data. */
function specialLesson(kind: SpecialKind, title: string, point: string[] = []): Lesson {
  const index = (state: GameState): number => levelOf(state).weapons.findIndex((w) => w.special?.kind === kind);
  const text = (state: GameState): string => {
    const { special, plural } = levelOf(state).weapons[index(state)];
    return `${plural} have a special trick. ${special!.name}: ${special!.text}`;
  };
  return {
    id: kind, title, note: text, more: text, exists: (s) => index(s) >= 0, ready: (s) => index(s) >= 0 && s.run.owned[index(s)] > 0,
    point: [...point, `.weapon[data-special="${kind}"]`, '.tab-army'],
  };
}

export const LESSONS: Lesson[] = [
  {
    id: 'goal', title: 'The goal', quiet: true,
    ready: (s) => has(s, 'map'),
    note: () => '',
    more: (s) => `Take over all ${levelOf(s).numbers.territoryHealth.length} ${levelOf(s).placeWord[1]} with one guy, one rock and a growing pile of helpers. You will not do it in one go. Guys retire, and their kids start over much stronger.`,
  },
  {
    id: 'bonk', title: 'Bonking', quiet: true,
    ready: (s) => s.stats.bonks > 0,
    note: () => '',
    more: (_, c) => `${c.keyboard ? 'Click anywhere on the battlefield or press Space' : 'Tap anywhere on the battlefield'}. Holding it down bonks ${RULES.bonk.holdPerSecond} times a second. Every bonk earns loot and hurts whoever is in front of Guy.`,
  },
  {
    id: 'loot', title: 'Loot',
    ready: (s) => has(s, 'loot'), used: (s) => has(s, 'shop'), point: ['.top-loot'], stays: true,
    note: () => `That is your loot. Keep bonking: ${RULES.shopUnlocksAtLoot} loot buys you a friend.`,
    more: () => 'Loot pays for everything. You get it by bonking, and from your army, even while you are away.',
  },
  {
    id: 'shop', title: 'Recruiting',
    ready: (s) => has(s, 'shop'), used: (s) => owned(s) > 1, point: ['#buy-0', '.tab-army'], stays: true,
    note: (_, c) => `Your first helper! ${c.keyboard ? 'Click' : 'Tap'} Recruit, and a rock person joins the fight.`,
    more: () => 'A yellow button means you can afford it. Each recruit costs a bit more than the last one. Hold the button down to keep buying.',
  },
  {
    id: 'upgrades', title: 'Upgrades',
    ready: (s) => has(s, 'upgrades'), used: (s) => s.progress.collection.length > 0, point: ['.offer.ready:not(.goal-chip)', '.offers', '.tab-army'], stays: true,
    note: (_, c) => `Upgrades make you stronger right away. ${c.keyboard ? 'Point at one to see what it does, and click a yellow one to buy it.' : 'Tap one to see what it does.'}`,
    more: (s) => `Owning ${levelOf(s).numbers.upgradeAt.slice(0, 3).join(', ')} and more of a weapon unlocks an upgrade that doubles it. The bar on each weapon shows how close the next one is.`,
  },
  {
    id: 'rates', title: 'Might',
    ready: (s) => has(s, 'rates'), point: ['.top-might'],
    note: () => 'This is your might. Your army now fights and earns loot by itself, every second.',
    more: () => 'Each point of might earns 1 loot a second and does the same damage to the enemy. More might means faster everything. Bonking still helps.',
  },
  {
    id: 'buyModes', title: 'Buying more at once',
    ready: (s) => has(s, 'rates') && s.run.owned.some((count) => count >= 10), point: ['.controls .modes', '.tab-army'],
    note: () => 'These choose how many you recruit at once. "To next upgrade" stops right when a new upgrade unlocks.',
    more: () => 'Pick one above the weapons, and the Recruit buttons show the price for that many. "To next upgrade" buys just enough to unlock the next upgrade of that weapon. "Max" spends everything you have.',
  },
  {
    id: 'mystery', title: 'The ??? cards',
    ready: (s) => has(s, 'rates') && s.run.owned[1] > 0, point: ['.mystery'], used: (s) => s.run.owned[3] > 0,
    note: () => 'The ??? cards below are better weapons. Recruit your newest weapon to reveal the next.',
    more: (s) => `There are ${levelOf(s).weapons.length} weapons. Each new one is far stronger than the one before, so getting the next one is nearly always a good plan.`,
  },
  {
    id: 'map', title: 'The map',
    ready: (s) => has(s, 'map'), used: (_, c) => c.tab === 'map', point: ['.land.target', '.tab-map'],
    note: (s) => `You took a whole ${s.levelId === 'earth' ? 'country' : levelOf(s).placeWord[0]}! Take all ${levelOf(s).numbers.territoryHealth.length} to win. The red one is next.`,
    more: (s) => `Each ${levelOf(s).placeWord[0]} you hold gives ${formatPercent(levelOf(s).numbers.normalTerritoryBonus)} more loot, and each capital gives ${formatPercent(levelOf(s).numbers.capitalBonus)}. Your army moves on to the next one by itself.`,
  },
  {
    id: 'siege', title: 'Sieges',
    ready: (s) => has(s, 'siege'), used: (s) => s.progress.firstCapitalDone || s.run.siege !== null, point: ['.siege-button'], stays: true, urgent: true,
    note: (s) => `This is a capital, and it has a wall. Break it in ${levelOf(s).numbers.siegeSeconds} seconds: press Siege! when you are ready.`,
    more: (s) => `A capital has a wall instead of a health bar. Your army and your bonks have ${levelOf(s).numbers.siegeSeconds} seconds to break it. If your army can win alone, it starts by itself. You can switch that off in Settings.`,
  },
  {
    id: 'lunch', title: 'Flying lunch',
    ready: (s) => s.run.siege !== null && s.progress.firstCapitalDone, used: (s) => s.stats.lunches > 0, stays: true,
    note: () => 'The ruler throws lunch at Guy! Bonk just when the ring around it turns yellow, and it flies right back.',
    more: () => `During a siege the ruler throws something about every ${RULES.lunch.everySeconds} seconds. A bonk while the ring is yellow sends it back into the wall for ${RULES.lunch.bonks} bonks plus ${RULES.lunch.armySeconds} seconds of your whole army. Holding the button down does not count, you need a fresh press. If you miss, only your hat gets dirty.`,
  },
  {
    id: 'weakSpot', title: 'The glowing spot',
    ready: (s) => s.run.siege !== null, used: (s) => s.progress.firstCapitalDone, urgent: true, stays: true,
    note: (_, c) => `Hit the glowing circle on the wall! It does ${RULES.bonk.weakSpotMult}x damage and the whole army joins in${c.keyboard ? ', and its letter works too' : ''}.`,
    more: (_, c) => `During a siege a glowing circle moves around the wall every ${RULES.bonk.weakSpotSeconds} seconds. Hitting it does ${RULES.bonk.weakSpotMult}x bonk damage, plus ${RULES.bonk.weakSpotArmySeconds} seconds of your whole army. Good aim can win a siege your army would lose.${c.keyboard ? ' Pressing the letter on it counts as a hit.' : ''}`,
  },
  {
    id: 'chance', title: 'Open spots',
    ready: (s) => s.run.chanceLeft > 0 || s.stats.chancesHit > 0, used: (s) => s.stats.chancesHit > 0, urgent: true, stays: true,
    note: (_, c) => `They dropped their guard! Hit the glowing spot${c.keyboard ? ', or press its letter,' : ''} for a huge hit.`,
    more: (s) => `When something takes a while, a glowing spot shows up every ${RULES.chance.everySeconds} seconds or so. A hit takes ${formatPercent(RULES.chance.healthShare)} off a ${levelOf(s).placeWord[0]} at once, or ${formatPercent(RULES.chance.wallShare)} off a wall. It only happens while you are here.`,
  },
  {
    id: 'siegeCamp', title: 'Lost a siege?',
    ready: (s) => s.stats.siegesLost > 0, used: (s) => !atCapital(s), point: ['.siege-estimate', '.siege-button'],
    note: () => 'Losing a siege costs nothing. The crew with the spoons digs all day, so the wall keeps getting weaker.',
    more: (s) => `The two guys with spoons take ${formatPercent(1 - levelOf(s).numbers.siegeCampKeepPerMinute)} off the wall every minute, even while you are away. Recruit, upgrade, and try again when the button turns yellow.`,
  },
  {
    id: 'captains', title: 'Captains',
    ready: (s) => has(s, 'captains'), used: (s) => s.run.captains.some(Boolean), point: ['.offer[id^="offer-captain"]', '.offers', '.tab-army'], stays: true,
    note: (s) => {
      const { captainAt } = levelOf(s).numbers;
      const weapon = levelOf(s).weapons[firstCaptain(s)];
      return `You have ${captainAt} ${weapon.plural}, so you can hire their captain, ${weapon.captain}. Captains do the shopping for you.`;
    },
    more: (s) => `Own ${levelOf(s).numbers.captainAt} of a weapon to unlock its captain, in the upgrade row. The captain makes that weapon ${formatPercent(captainMult(s) - 1)} stronger and keeps buying it, even while you are away.`,
  },
  {
    id: 'captainWorks', title: 'Captains at work',
    ready: (s) => s.run.captains.some(Boolean), point: ['.switches', '.captain:not([hidden])', '.tab-army'],
    note: () => 'Your captain now shops for you, even while you are away. This button gives them a break.',
    more: () => `Captains only spend ${share} of your loot at a time, and skip bad deals, so there is always something left for you. Turn one off with the portrait, or all of them with the Captains button.`,
  },
  {
    id: 'teamUps', title: 'Team-ups',
    ready: (s) => s.run.teamUps.some(Boolean) || offers(s).some((o) => o.kind === 'teamUp'), used: (s) => s.run.teamUps.some(Boolean), point: ['.offer[id^="offer-teamUp"]', '.offers', '.tab-army'],
    note: () => 'A team-up! It makes a strong weapon even stronger for every old one you own.',
    more: (s) => `A team-up joins two weapons. The newer one gets ${teamUpPercent(s)}% stronger for each of the older one you own, so your old Rocks still matter.`,
  },
  {
    id: 'drops', title: 'Supply drops',
    ready: (s) => s.run.drop !== null, used: (s) => s.stats.dropsCaught > 0, urgent: true, stays: true,
    note: (_, c) => `A supply drop! ${c.keyboard ? 'Click it, or press C,' : 'Tap it'} before it floats away.`,
    more: (s) => `A crate floats by every ${levelOf(s).numbers.dropSeconds.map((t) => t / 60).join(' to ')} minutes. It holds ${RULES.drops.frenzyMult}x loot for ${formatTime(RULES.drops.frenzySeconds)}, a pile of loot, or super strong bonks. If a goose is carrying it, catch it ${RULES.drops.gooseClicks} times.`,
  },
  {
    id: 'buffs', title: 'War Frenzy and Bonk Fever',
    ready: (s) => s.run.frenzy > 0 || s.run.fever > 0 || s.stats.dropsCaught > 1, used: (s) => s.run.frenzy <= 0 && s.run.fever <= 0 && s.stats.dropsCaught > 3, urgent: true, point: ['.buffs .tag'],
    note: (s) => (s.run.fever > 0 ? `Bonk Fever! Your bonks count ${RULES.drops.feverMult}x until the timer runs out.` : `War Frenzy! Your army earns and fights ${RULES.drops.frenzyMult}x as fast until the timer runs out.`),
    more: () => `War Frenzy makes your army ${RULES.drops.frenzyMult}x as fast for a while. Bonk Fever makes every bonk count ${RULES.drops.feverMult}x, so bonk like mad. Both come from supply drops.`,
  },
  {
    id: 'dares', title: 'Dares',
    ready: (s) => s.run.dare !== '', used: (s) => s.stats.daresWon > 0 || (s.run.dare !== '' && s.run.dareStage !== 'offer'), point: ['.dare'],
    note: () => 'Somebody dares you! Win and you pick a prize. Saying no or failing costs nothing.',
    more: () => `While a place takes long, a new dare comes by about every ${formatTime(DARE_RULES.everySeconds)}. Say "Go!" and do what it asks before the time is up. Then pick your prize: loot, a big hit on the place in front of you, or all your Moves back at once.`,
  },
  {
    id: 'raid', title: 'Raids',
    ready: (s) => s.stats.raids > 0 || (raidPossible(s) && s.run.raidIn === 0), used: (s) => s.stats.raids > 0, point: ['.raid-button'],
    note: (_, c) => `This one takes a while. Raid the pantry! ${c.keyboard ? 'Click' : 'Tap'} the snacks out of the air, but not the boots.`,
    more: (_, c) => `Kick the pantry open and catch what flies out for ${RAID.seconds} seconds${c.keyboard ? ': click a snack, or press Space for the lowest one' : ''}. Every snack is loot and a hit on the place, both worth ${formatTime(RAID.pointSeconds)} of your army, and a coin counts ${RAID.goldPoints}x. ${RAID.streaks[0]} catches in a row make everything count 2x, ${RAID.streaks[1]} make it 3x. A boot or a miss starts your row again. The pantry needs ${RAID.restSeconds} seconds to fill up. The next time it is locked: then they hide behind boxes, and you bonk whoever peeks out with a snack. The time after that they all run, and you move a very big rock. Leave the goose alone.`,
  },
  {
    id: 'stunts', title: 'The thing in front of a place',
    ready: (s) => stuntHere(s) !== null || s.stats.stunts > 0, used: (s) => s.stats.stunts > 0, stays: true,
    note: () => `Something is standing between you and them. Some want to be bonked, some shaken, some pulled back. Give it a try!`,
    more: (_, c) => `In front of every place without a wall stands something that is easy to set off. Hold it and let go when it is full, pull it back like a slingshot, shake it or bonk it: the words above it say which. ${STUNT.bonks} plain bonks${c.keyboard ? ', or the T key,' : ''} always work too. It is a hit worth ${formatTime(STUNT.armySeconds)} of your whole army, and ${formatTime(STUNT.armySeconds * STUNT.best)} when it is done perfectly. After ${formatTime(STUNT.restSeconds)} there is a new one. Every place has its own.`,
  },
  {
    id: 'souvenirs', title: 'Souvenirs',
    ready: (s) => s.run.souvenirs.length > 0 || souvenirsDue(s) > 0, used: (s) => s.run.souvenirs.length > 0, point: ['.souvenir-button'],
    note: () => 'This capital has a gift shop. Pick one of three things to keep, and it helps you until Guy retires.',
    more: () => `Every capital you take lets you pick one of ${SOUVENIR_CHOICES} souvenirs. They all work at the same time, so pick things that fit together: bonk things for a busy hand, or loot and army things when you like to watch. Guy leaves them behind when he retires, and the next shelf looks different.`,
  },
  {
    id: 'choose', title: 'What to attack next',
    ready: (s) => choices(s).length > 1 || s.run.order.length > 0, used: (s) => s.run.order.length > 0, point: ['.next-places', '.map'],
    note: (_, c) => `Now you are the one with the map. ${c.keyboard ? 'Click' : 'Tap'} the place you want to attack next!`,
    more: () => 'Every place is good at something, and it helps you for as long as you hold it. Between two capitals you choose the order: use the buttons above the map, or pick a place with a dashed line. Changing your mind is free, because what you have already done keeps counting. A capital always comes last.',
  },
  {
    id: 'letters', title: 'Letters',
    ready: (s) => letterOf(s) !== undefined, used: (s) => s.stats.letters > 0, point: ['.letter-button'],
    note: () => 'A place you took wrote you a letter. Open it and pick an answer!',
    more: () => `About every ${formatTime(LETTERS.everySeconds)} one of your places writes. Each letter has two answers, and both show what they give: loot, scrap, War Frenzy, a hit on the place you attack, or fresh Moves. Some answers are a gamble. A letter never runs away, and there is no wrong answer.`,
  },
  {
    id: 'hats', title: 'Hats',
    ready: (s) => s.hats.length > 0, used: (s) => s.settings.hat !== '', point: ['.tab-more'],
    note: () => 'Guy earned a hat! Look under More, then Dress up, and put it on him.',
    more: () => `There are ${HATS.length} hats, each for something you did. They change nothing except how good Guy looks, and they stay through retirements, new levels and even a new notebook.`,
  },
  {
    id: 'stickers', title: 'Stickers',
    ready: (s) => s.stickers.length > 0, used: (s) => s.progress.stuck.some((weapon) => weapon >= 0) || Object.values(s.parked).some((level) => level.progress.stuck.some((weapon) => weapon >= 0)), point: ['.sticker-spot'],
    note: () => 'You found a sticker! Put it on a weapon with the little round spot, and that weapon gets better.',
    more: () => `There are ${STICKERS.length} stickers, and each weapon has room for one. ${STICKERS.map(({ name, text }) => `${name}: ${text}`).join(' ')} The dialog shows what each one would do on that weapon right now. You can move them as often as you like, and they stay on through retirements.`,
  },
  {
    id: 'garage', title: 'The Garage',
    ready: (s) => garageOpen(s), used: (s) => s.garage.built, point: ['.garage-button'],
    note: (_, c) => `Guy found a shopping cart and a very big boot. ${c.keyboard ? 'Click' : 'Tap'} Garage and build a machine that fights by itself!`,
    more: () => `Your machine has a body, an engine and a tool. The engine decides how often it does something, the tool decides what, and the body helps all the time. You pay with scrap, which lies around in every place you take (${GARAGE.scrap.place}, or ${GARAGE.scrap.capital} in a capital). Dares and raids have some too. The machine stays yours when Guy retires, and it comes along to every level.`,
  },
  {
    id: 'gadget', title: 'Gadgets',
    ready: (s) => s.garage.built && PARTS.some((part) => part.slot === 'gadget' && partKnown(s, part)), used: (s) => s.garage.gadget !== '', point: ['.garage-button'],
    note: () => 'They sell gadgets for the machine out here! Look in the Garage, all the way down.',
    more: () => 'A gadget is the fourth part of the machine, and it only holds one. Each knows a different trick: one likes it when you bonk a lot, one wakes up when you use a Move, one finds scrap. Every new level sells more of them.',
  },
  {
    id: 'autoSiege', title: 'Sieges that start alone',
    ready: (s) => s.progress.firstCapitalDone && s.stats.siegesWon > 0, used: (s) => !s.settings.autoSiege,
    note: () => 'Wall down! From now on, a siege your army can win alone starts by itself.',
    more: () => 'When your army is strong enough to break a wall alone, it goes ahead without asking. Want to press Siege! yourself? Switch off "Auto-siege" under More, Settings.',
  },
  {
    id: 'morale', title: 'Achievements and Morale',
    ready: (s) => s.achievements.length > 0 && has(s, 'captains'), used: (_, c) => c.tab === 'more', point: ['.tab-more'],
    note: () => 'You earned an achievement! Each one makes all loot a bit bigger, forever. See them all under More.',
    more: (s) => `There are ${levelOf(s).achievements.length}, and each gives ${formatPercent(RULES.achievements.morale)} more loot, even after you retire. That bonus is called Morale. The secret ones only give you a hint.`,
  },
  {
    id: 'legends', title: 'Retiring',
    ready: (s) => canPrestige(s) || s.progress.prestiges > 0, used: (s, c) => s.progress.prestiges > 0 || c.tab === 'legends', point: ['.tab-legends'], stays: true,
    note: () => 'Guy can retire! You start over, but his medals make every future Guy stronger. Have a look under Legends.',
    more: (s) => `Retiring starts a new run, and you keep your medals and perks. Every medal ever earned makes everything ${formatPercent(levelOf(s).numbers.medalBonus)} stronger. The yellow "Good time to retire" star tells you when it is worth it.`,
  },
  {
    id: 'perks', title: 'Perks',
    ready: (s) => s.progress.prestiges > 0, used: (s) => s.progress.perks.length > 0, point: ['.perk.ready', '.corkboard', '.tab-legends'], stays: true,
    note: () => 'Spend medals on perks: the family keeps them forever. Spending never makes you weaker.',
    more: () => 'Perks are on the corkboard under Legends. They work right away and last through every retirement. Medals you spend still count for your strength.',
  },
  {
    id: 'training', title: 'Family training',
    ready: (s) => s.progress.prestiges >= RULES.prestige.trainingFrom, used: (s) => s.progress.training.some((n) => n > 0), point: ['.training-box', '.tab-legends'],
    note: () => 'New: family training! Spend medals on a skill as often as you like. Every level lasts forever.',
    more: () => 'Training is under Legends, below the perks. Perks are bought once. Skills can be trained again and again, and each level costs a bit more.',
  },
  {
    id: 'scrapbook', title: 'The Scrapbook',
    ready: (s) => s.stats.territoriesEver >= 4 && s.progress.postcards.some((stars) => stars >= 0), used: (s) => s.stats.postcardsPlayed > 0, point: ['.tab-scrapbook'],
    note: () => 'You got a postcard! Every place sends one, and each has a small game on it.',
    more: () => `Each star you win is worth +${RULES.postcards.starBonus * 100}% loot, forever. Games also pay some loot. Your army keeps fighting while you play, and nothing happens if you never open it.`,
  },
  {
    id: 'friends', title: 'Friends',
    exists: (s) => levelOf(s).friends !== undefined,
    ready: (s) => has(s, 'friends'), used: (_, c) => c.tab === 'extra', point: ['.tab-extra'], stays: true,
    note: (s) => `The ${levelOf(s).friends![0].name} want to come along! Everyone from a place you take joins you, for good.`,
    more: () => 'Each friend gives you a bonus that stays when Guy retires. One of them walks next to Guy, and that bonus counts twice. Pick who on the Friends page. You can swap any time.',
  },
  {
    id: 'research', title: 'The Lab',
    exists: (s) => levelOf(s).research !== undefined,
    ready: (s) => has(s, 'research'), used: (s) => s.run.research.length > 0, point: ['.topic.ready', '.tab-extra'], stays: true,
    note: () => 'Your friends built a Lab! You get an Idea for every place you take. Pick what to study.',
    more: () => 'Every place is one Idea, and a capital is two. There are never enough Ideas for everything, so choose: stronger bonks, more loot, or bigger booms. Wiping the blackboard gives them all back, for free. Retiring does too.',
  },
  {
    id: 'relics', title: 'Relics',
    exists: (s) => levelOf(s).relics !== undefined,
    ready: (s) => has(s, 'relics'), used: (_, c) => c.tab === 'extra', point: ['.tab-extra'], stays: true,
    note: (s) => `You found ${levelOf(s).relics![0].name}! Relics change how your weapons work, and they stay yours for good.`,
    more: (s) => `Every place has one relic. Guy can carry ${pockets(s)} at a time, and only those do something. Swap them any time, except during a siege. Some are best for walls, some for a new run, and some for one huge weapon.`,
  },
  {
    id: 'hands', title: 'Rock, paper, scissors',
    exists: (s) => levelOf(s).hands !== undefined,
    ready: (s) => handsAreOn(s), used: (s) => { const theirs = enemyHand(s); return theirs !== null && handOf(s) === beaterOf(theirs) && s.run.hand !== 'rock'; }, point: ['.hands'], stays: true, urgent: true,
    note: (s) => { const theirs = enemyHand(s); return `That is an old Guy! He guards this page, and he plays rock, paper, scissors.${theirs ? ` He throws ${HAND_NAMES[theirs]}, so throw ${HAND_NAMES[beaterOf(theirs)]}.` : ''} Winning hits ${times(levelOf(s).hands!.win)} as hard.`; },
    more: (s) => { const { win, tie, lose, perLesson } = levelOf(s).hands!; return `Every page is guarded by a Guy who retired. Win for ${times(win)} damage, the same hand is ${times(tie)}, and losing is ${times(lose)}. He changes his hand twice, so keep looking. Every Guy you beat teaches you his favorite hand: +${formatPercent(perLesson)} for good.`; },
  },
  {
    id: 'roads', title: 'Two roads',
    exists: (s) => levelOf(s).roads !== undefined,
    ready: (s) => s.run.roads.length > 0, used: (s) => s.run.road !== '', point: ['.roads'],
    note: () => 'A fork in the road! Pick a way to this place. Point at the signs to see what each road does.',
    more: () => 'From the 13th place on, every normal place has two of six roads. Which one is better depends on you: some help people who bonk, some help people who wait. A road counts until the place is yours.',
  },
  {
    id: 'moves', title: 'Moves',
    ready: (s) => levelOf(s).moves.some((_, i) => moveUnlocked(s, i)), used: (s) => s.stats.movesUsed > 0, point: ['.moves'],
    note: () => 'New: a Move! Press its button, then press again when the needle is on the green. A perfect press counts double.',
    more: () => `Some weapons can do a Move once you own enough of them. Then it rests for a while. Stop the needle on the yellow for ${RULES.moves.goodPower}x, or on the green for ${RULES.moves.perfectPower}x. If you do nothing, it still goes off by itself.`,
  },
  {
    id: 'quartermaster', title: 'Upgrades that buy themselves',
    ready: (s) => perkTotals(s).quartermaster, point: ['.switches', '.tab-army'],
    note: (s) => `The ${buyerName(s)} now buys cheap upgrades for you. This button turns that off.`,
    more: (s) => `The ${buyerName(s)} buys upgrades, team-ups and captains whenever they cost ${share} of your loot or less, even while you are away.`,
  },
  specialLesson('trample', 'Stampedes'),
  specialLesson('wallBreaker', 'Wall Breakers'),
  specialLesson('cargoHold', 'Bigger crates'),
  specialLesson('pickupCrew', 'Pickup Crew'),
  specialLesson('bigRedButton', 'The Big Red Button', ['.red-button']),
  {
    id: 'builds', title: 'Big Builds',
    exists: (s) => buildOf(s) !== undefined,
    ready: buildOpen, used: (s) => s.progress.build > 0, point: ['.build-card'],
    note: (s) => `Somebody found old plans: ${buildOf(s)!.name}! Build it piece by piece. It stays yours when Guy retires.`,
    more: (s) => `A giant machine for this level. Each piece costs loot once and makes places and walls take ${formatPercent(BUILD.damage)} more damage, forever. With all ${buildOf(s)!.pieces.length} pieces it gets a button of its own: once in every siege it breaks ${formatPercent(BUILD.wallShare)} of the wall.`,
  },
  {
    id: 'race', title: 'Race the last Guy',
    ready: raceOn, used: (s) => s.run.fives > 0, point: ['.rival'],
    note: () => 'Look who is on the map! The last Guy stands where he was at this moment of his own run. Can you beat him?',
    more: () => `The Guy who retired last stands on the map where he was at this time of his run. Every ${RACE.every} places you are ahead of him, he gives you a high five: press him for ${formatTime(RACE.loot)} of income. He is never in your way, and nothing happens if he is faster.`,
  },
  {
    id: 'showdown', title: 'The Showdown',
    ready: showdownOpen, used: (s) => !showdownWaits(s), point: ['.showdown-button'],
    note: (s) => `${showdownOf(s).boss} wants one last round! Jump, duck, and bonk back whatever glows. You can't lose anything.`,
    more: () => `Every level has one, against whoever ran it. Three rounds, and the fewer hits you take, the more stars you get. Each star makes loot and might ${formatPercent(SHOWDOWN.starBonus)} bigger, on every level, forever. The Scrapbook keeps the fight, so you can try again for the missing stars.`,
  },
  {
    id: 'telescope', title: 'The Telescope',
    exists: (s) => levelOf(s).next !== undefined,
    ready: (s) => levelOf(s).next !== undefined && has(s, 'world'), used: (s) => newLevelWaiting(s) === null, point: ['.telescope-button'], stays: true, urgent: true,
    note: () => 'Everything here is yours. So, what else is out there? The Telescope is free. Have a look.',
    more: (s) => `Taking all of ${levelOf(s).name} opens the next place, with new weapons, new captains and new trouble. This one stays yours and keeps running.`,
  },
  {
    id: 'travel', title: 'Going back and forth',
    exists: (s) => Object.keys(s.parked).length > 0,
    ready: (s) => Object.keys(s.parked).length > 0 && has(s, 'shop'), point: ['.elsewhere'],
    note: () => 'Your old home keeps running while you are here. This button takes you back for a visit.',
    more: () => 'Each place has its own army, loot, medals and perks. The one you leave works on, just like when the game is closed, and reports to you when you return.',
  },
  {
    id: 'scout', title: 'Somebody is watching',
    exists: (s) => levelOf(s).invaders !== undefined,
    ready: (s) => s.run.scoutLeft > 0 || s.stats.landingsBlocked > 0, urgent: true, used: (s) => s.run.scoutLeft <= 0,
    note: () => 'A saucer! It only came to look, but it has snacks on board. Bonk it a few times before it leaves.',
    more: (s) => {
      const { scouts } = levelOf(s).invaders!;
      return `Before your first wall falls, a saucer flies past now and then. ${scouts.bonks} bonks send it home, and it drops ${scouts.giftIncomeSeconds} seconds of loot. If you miss it, nothing happens.`;
    },
  },
  {
    id: 'stance', title: 'Attack, Defend or Loot',
    exists: (s) => levelOf(s).invaders !== undefined,
    ready: (s) => has(s, 'stance'), point: ['.stances'], used: (s) => s.run.stance !== 'attack',
    note: (s) => `${levelOf(s).invaders!.name} are in the area! Attack hits harder. Defend keeps them out, and they pay for it. Loot earns more but hits softer. Switch any time.`,
    more: (s) => {
      const { attack, defend, loot } = levelOf(s).invaders!.stances;
      return `Attack: ${attack.text} Defend: ${defend.text} Loot: ${loot.text}`;
    },
  },
  {
    id: 'landing', title: 'Uninvited guests',
    exists: (s) => levelOf(s).invaders !== undefined,
    ready: (s) => s.run.landingLeft > 0 || s.stats.landingsBlocked > 0, urgent: true, stays: true, point: ['.stances'],
    used: (s) => s.run.landingLeft <= 0 || Boolean(stanceOf(s)?.blocks),
    note: (s) => `${levelOf(s).invaders!.name} want to land on ${conquestOrder(s)[Math.max(0, s.run.landingOn)].name}! Bonk all their saucers, or switch to Defend before the timer runs out.`,
    more: (s) => {
      const { name, everySeconds, warnSeconds } = levelOf(s).invaders!;
      return `${name} show up every ${everySeconds.map((t) => t / 60).join(' to ')} minutes, with ${warnSeconds} seconds of warning. Bonk every saucer ${levelOf(s).invaders!.saucerBonks} times, or be on Defend when they land. Either way they leave a gift, right now ${format(landingGift(s), s.settings.numberStyle)} loot. They never come while you are away.`;
    },
  },
  {
    id: 'lostWorld', title: 'Taking a world back',
    exists: (s) => levelOf(s).invaders !== undefined,
    ready: (s) => s.run.lost >= 0 || s.stats.worldsRetaken > 0, urgent: true, used: (s) => s.run.lost < 0,
    note: () => 'They moved in on one of your worlds. Your army takes it back first. Next time, bonk their saucers or switch to Defend.',
    more: (s) => `A lost world stops giving its loot bonus until you take it back. That takes ${formatPercent(levelOf(s).invaders!.retakeShare)} of the damage it took the first time, and your army does it by itself.`,
  },
  {
    id: 'rebellions', title: 'Protests',
    exists: (s) => levelOf(s).rebellions !== undefined,
    ready: (s) => s.run.rebels >= 0, used: (s) => s.run.rebels < 0 || s.run.crushLeft > 0, point: ['.protest'], urgent: true,
    note: () => 'One of your places is protesting! Win a quick bonk fight, buy them pizza, or just wait. It always ends.',
    more: (s) => { const r = levelOf(s).rebellions!; return `Taking places fast adds unrest: ${r.perCapture} for each place, ${r.perNuke} for the Big Red Button, minus ${r.calmPerMinute} a minute. At ${r.full} somebody protests, and the bonus of that place is paused. Win the bonk fight for ${formatTime(r.winIncomeSeconds)} of loot, pay ${formatTime(r.bribeIncomeSeconds)} of loot for pizza, or wait ${formatTime(r.lastsSeconds)}.`; },
  },
  {
    id: 'challenges', title: 'Challenges',
    exists: (s) => levelOf(s).challenges !== undefined,
    ready: (s) => has(s, 'challenges'), used: (_, c) => c.tab === 'extra', point: ['.tab-extra'], stays: true,
    note: () => 'Challenges are open! Short runs with an odd rule. Each one you win makes every level easier, for good.',
    more: () => 'A challenge starts with one rock and has a goal. Your normal run waits and its army keeps earning. You can leave any time, and every trophy helps on all levels.',
  },
  {
    id: 'away', title: 'Closing the game', quiet: true,
    ready: (s) => has(s, 'rates'),
    note: () => '',
    more: (s) => `Your army works for up to ${perkTotals(s).offlineHours} hours while the game is closed, and nothing bad ever happens while you are away. It saves by itself. For safety, copy a backup code under Settings now and then.`,
  },
];

export const lessonDone = (state: GameState, id: string): boolean => Boolean(state.progress.notesDone[id]);

/** Lessons for the How to play page. Things you have not met stay a surprise. */
export function knownLessons(state: GameState): Lesson[] {
  return LESSONS.filter((lesson) => (lesson.exists?.(state) ?? true) && (lessonDone(state, lesson.id) || lesson.ready(state)));
}

/**
 * What to teach right now. The one on the page stays until it is done, and only something urgent may cut in.
 * Things the player figured out alone are ticked off without a word.
 */
export function nextLesson(state: GameState, current: string | null, context: LessonContext): Lesson | null {
  const waiting = LESSONS.filter((lesson) => {
    if (lesson.quiet || lessonDone(state, lesson.id) || !lesson.ready(state)) return false;
    if (!lesson.used?.(state, context)) return true;
    state.progress.notesDone[lesson.id] = true;
    return false;
  });
  return waiting.find((lesson) => lesson.urgent) ?? waiting.find((lesson) => lesson.id === current) ?? waiting[0] ?? null;
}

/** How many more lessons are waiting behind the one on the page. */
export function lessonsWaiting(state: GameState, context: LessonContext): number {
  return LESSONS.filter((l) => !l.quiet && !lessonDone(state, l.id) && l.ready(state) && !l.used?.(state, context)).length;
}
