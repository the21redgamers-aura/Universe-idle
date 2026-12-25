/** Shapes of the data files. A level is one LevelDef and the engine can run any of them. */

export interface LevelNumbers {
  costGrowth: number;
  weaponBaseCost: number[];
  weaponOutput: number[];
  upgradeAt: number[];
  upgradeCostTimesBase: number[];
  captainAt: number;
  captainCostTimesBase: number;
  captainMult: number;
  /** [older weapon, newer weapon it boosts] */
  teamUps: [number, number][];
  teamUpPercentPerUnit: number;
  teamUpCostTimesBase: number;
  bonkUpgradeCosts: number[];
  armyUpgradeCosts: number[];
  armyUpgradeMult: number;
  territoryHealth: number[];
  /** Positions in conquest order that are capitals. */
  capitals: number[];
  wallTimesHealth: number;
  siegeSeconds: number;
  /** Share of a capital wall that is left after one minute of Siege Camp. */
  siegeCampKeepPerMinute: number;
  normalTerritoryBonus: number;
  capitalBonus: number;
  medalScale: number;
  medalPower: number;
  medalBonus: number;
  /** [shortest, longest] wait between supply drops. */
  dropSeconds: [number, number];
  startingOwned: number[];
}

/** Something only this weapon does. Active while you own at least one. */
export type SpecialDef = { name: string; text: string } & (
  | { kind: 'trample'; everySeconds: number; healthShare: number }
  | { kind: 'wallBreaker'; perUnit: number; max: number }
  | { kind: 'cargoHold'; perUnit: number; max: number }
  | { kind: 'pickupCrew'; afterSeconds: number }
  | { kind: 'bigRedButton'; cooldownSeconds: number }
);
export type SpecialKind = SpecialDef['kind'];

export interface WeaponDef {
  name: string;
  plural: string;
  shopLine: string;
  /** Shown while the weapon is still a silhouette. Never gives the name away. */
  hint: string;
  captain: string;
  captainNote?: string;
  upgrades: string[];
  special?: SpecialDef;
}

/** Something a weapon does when you press its button. Exactly one effect each. */
export interface MoveDef {
  id: string;
  weapon: number;
  /** Shows up once you own this many. */
  owned: number;
  name: string;
  text: string;
  cooldown: number;
  effect: {
    /** Damage worth this many seconds of the whole army. */
    hitSeconds?: number;
    lootSeconds?: number;
    frenzySeconds?: number;
    feverSeconds?: number;
    drop?: boolean;
  };
  /** Said when it is used. */
  say: string;
}

/** One postcard in the Scrapbook, with a small game. Pictures are names in ui/art/bits.ts or the id of a place. */
export interface PostcardDef {
  title: string;
  how: string;
  /** You get it by taking this place, or by owning this many of a weapon. */
  place?: string;
  weapon?: number;
  owned?: number;
  kind: 'stop' | 'stack' | 'catch' | 'memory' | 'odd' | 'throw' | 'whack' | 'steer';
  /** The thing you control or watch. */
  hero?: string;
  good?: string[];
  bad?: string[];
  target?: string;
  /** stop: it slides on after the press, like a train. */
  slides?: boolean;
  /** throw: the target walks around. */
  moves?: boolean;
  gravity?: number;
  /** odd: the crowd lies on its side. */
  turned?: boolean;
}

/** Something to do within a few seconds. `kind` is what gets counted; `still` counts what should not happen. */
export interface DareDef {
  id: string;
  kind: 'bonks' | 'perfect' | 'recruits' | 'still' | 'stars' | 'spots' | 'news' | 'snacks' | 'upgrades';
  goal: number;
  seconds: number;
  text: string;
  won: string;
  lost: string;
}

export interface DarePrizeDef {
  id: string;
  name: string;
  /** Loot worth this many seconds of your army. */
  lootSeconds?: number;
  /** Share of a place's full health, or of what is left of a wall. */
  healthShare?: number;
  /** Every Move can be used again right away. */
  moves?: boolean;
}

/** A way to a place. Every number is a multiplier, and 1 when left out. It counts until the place is taken. */
export interface RoadDef {
  id: string;
  name: string;
  text: string;
  /** Damage to the place. */
  fight?: number;
  loot?: number;
  bonk?: number;
  /** How fast drops, glowing spots and Moves come back. */
  drops?: number;
  chance?: number;
  moves?: number;
}

/** What a souvenir can make bigger: loot, damage to the place, bonks, snacks, or how fast things come back. */
export type SouvenirEffect = 'loot' | 'fight' | 'bonk' | 'raid' | 'drops' | 'chance' | 'moves' | 'refill';
export interface SouvenirDef extends Partial<Record<SouvenirEffect, number>> {
  id: string;
  name: string;
  text: string;
  joke: string;
}

export type PartSlot = 'body' | 'engine' | 'tool' | 'gadget';
/** A part of the machine in the Garage. Which of the numbers it has depends on the slot. */
export interface PartDef {
  id: string;
  slot: PartSlot;
  name: string;
  /** Pieces of scrap. */
  cost: number;
  text: string;
  /** Body: what it makes bigger, and by how much for every level. */
  helps?: SouvenirEffect | 'engine';
  per?: number;
  /** Engine: seconds between two strikes, how strong they are, and which ones are special. */
  every?: [number, number];
  power?: number;
  bigEvery?: number;
  bigPower?: number;
  /** Tool: what a strike does, and how many seconds of the army, bonks or seconds of rest it is worth. */
  does?: 'hit' | 'loot' | 'moves' | 'bonk';
  worth?: number;
  siege?: number;
  /** Gadget: the trick it knows, with `per` for every level, and the level of the game where the shop has it. */
  trick?: 'find' | 'wind' | 'answer' | 'scrap' | 'again';
  from?: string;
}

/** A level where a conquered place can get fed up with you. Only while playing, one at a time, and it always ends. */
export interface RebellionDef {
  /** Capitals in one run before the first one ever. */
  afterCapitals: number;
  /** Unrest: what adds to it, what calms it down, and when somebody has had enough. */
  perCapture: number;
  perNuke: number;
  calmPerMinute: number;
  full: number;
  /** The bar shows up from here. */
  showFrom: number;
  /** Crush: this many bonks in this many seconds. */
  crushSeconds: number;
  crushBonks: number;
  winIncomeSeconds: number;
  bribeIncomeSeconds: number;
  /** It ends by itself after this long. */
  lastsSeconds: number;
  /** On the tiny signs. */
  signs: string[];
}

export type Stance = 'attack' | 'defend' | 'loot';

export interface StanceDef {
  name: string;
  text: string;
  /** Damage to worlds and walls for each bit of loot earned. */
  conquestMult: number;
  lootMult: number;
  /** Stops landings. */
  blocks?: boolean;
}

/** A level where the other side fights back: now and then they land on a world you took. */
export interface InvaderDef {
  name: string;
  /** [shortest, longest] time between landings while someone is playing. */
  everySeconds: [number, number];
  warnSeconds: number;
  /** Share of the world's health it takes to get it back. */
  retakeShare: number;
  /** A blocked landing pays this many seconds of income. */
  giftIncomeSeconds: number;
  /** They come in saucers, and each one goes home after this many bonks. All of them down means no landing. */
  saucers: number;
  saucerBonks: number;
  /** Before the first capital one of them only comes to look around. */
  scouts: { everySeconds: [number, number]; staySeconds: number; bonks: number; giftIncomeSeconds: number };
  stances: Record<Stance, StanceDef>;
}

export interface TerritoryDef {
  id: string;
  name: string;
  captureLine: string;
  /** Capitals only: the name of the wall. */
  wall?: string;
}

export interface ContinentDef {
  id: string;
  name: string;
  territories: TerritoryDef[];
}

export interface StartDef {
  id: string;
  name: string;
  bonus: string;
  continentOrder: string[];
  weaponCostMult: number;
  conquestMult: number;
  lootMult: number;
}

export const HANDS = ['rock', 'paper', 'scissors'] as const;
export type Hand = (typeof HANDS)[number];

/** Rock, paper, scissors against whoever guards a place: damage for each result. */
export interface HandsDef {
  win: number;
  tie: number;
  lose: number;
  /** Every guard you beat makes winning with their favorite hand this much better, up to so many times. */
  perLesson: number;
  mostLessons: number;
}

/** What a perk, a friend or a finished topic adds. */
export interface Bonus {
  lootMult?: number;
  weaponCostMult?: number;
  bonkMult?: number;
  spotMult?: number;
  /** Damage to places and walls for each bit of loot earned. */
  conquestMult?: number;
  wallMult?: number;
  dropRateMult?: number;
  crateMult?: number;
  /** How long Moves rest. */
  moveRestMult?: number;
  extraSiegeSeconds?: number;
}

/** Someone who joins you when you take their place, for good. */
export interface FriendDef {
  place: string;
  name: string;
  text: string;
  effect: Bonus;
  joins: string;
}

/** Something the Lab can study. Topics in a branch open one after another. */
export interface TopicDef {
  id: string;
  name: string;
  /** In Ideas. */
  cost: number;
  text: string;
  effect: Bonus;
}
export interface ResearchBranch {
  name: string;
  topics: TopicDef[];
}

/** What a relic does. The first ones change how weapons add up, the rest is the same as anywhere. */
export interface RelicEffect extends Bonus {
  /** The first so many weapons are so many times as strong. */
  firstWeapons?: [count: number, mult: number];
  /** Team-ups count this many times. */
  teamUps?: number;
  /** Captains make their weapons this strong, instead of the usual. */
  captains?: number;
  /** The whole army, for each kind of weapon you own. */
  perKind?: number;
  /** Weapons with at least so many owned are so many times as strong. */
  crowd?: [owned: number, mult: number];
  /** The weapon that brings in the most. */
  bestWeapon?: number;
  /** Each bonk also earns this share of a second of loot. */
  bonkShare?: number;
}

/** A thing you find in a place and keep. Only a few fit in your pockets at a time. */
export interface RelicDef {
  place: string;
  name: string;
  text: string;
  effect: RelicEffect;
  story: string;
}

/** What a perk does. Several perks can carry the same effect. */
export interface PerkEffect extends Bonus {
  startOwned?: number[];
  startTerritories?: number;
  loyalCaptains?: boolean;
  quartermaster?: boolean;
  extraIdeas?: number;
  extraPockets?: number;
  extraDropSeconds?: number;
  offlineHours?: number;
  autoDefend?: boolean;
  /** Throws the winning hand by itself. */
  autoHand?: boolean;
}

export interface PerkDef {
  id: string;
  name: string;
  cost: number;
  text: string;
  effect: PerkEffect;
  /** Buying that perk makes this one pointless, so it can no longer be bought. */
  replacedBy?: string;
}

/** A skill the family can train again and again. */
export interface TrainingDef {
  id: string;
  /** The name of a drawing in `ui/art/icons.ts`. */
  icon: string;
  name: string;
  /** What gets better. */
  what: string;
  text: string;
  /** Medals for the first level, and how much more each next one costs. */
  cost: number;
  growth: number;
  /** Multiplied in once per level. */
  effect: { bonkMult?: number; lootMult?: number; weaponCostMult?: number; spotMult?: number; dropRateMult?: number };
}

/** A headline for the news ticker. Every condition it has must be true. */
export interface NewsDef {
  text: string;
  /** Weapon number, and how many of it the player owns at least. */
  weapon?: [number, number];
  /** A territory taken in this run. */
  taken?: string;
  /** From this many territories on, and up to this many. */
  from?: number;
  upTo?: number;
  bonks?: number;
  prestiges?: number;
  siegesLost?: number;
  geese?: number;
  landingsBlocked?: number;
  /** Shows up far less often. */
  rare?: boolean;
}

/** Things that count the moment they happen. */
/** One of the two answers to a letter. With a chance below 1 it can also go wrong, and then nothing happens. */
export interface LetterAnswer {
  label: string;
  result: string;
  /** Seconds of loot, pieces of scrap, seconds of War Frenzy, or a share of the health of the place under attack. */
  loot?: number;
  scrap?: number;
  frenzy?: number;
  hit?: number;
  /** Every Move is ready again. */
  moves?: boolean;
  chance?: number;
  bad?: string;
}
export interface LetterDef { id: string; level: string; title: string; text: string; answers: [LetterAnswer, LetterAnswer] }

export type Feat = 'noHands' | 'downToTheWire' | 'overkill' | 'soClose' | 'redHanded' | 'goOutside' | 'slowNewsDay';

/** What an achievement asks for. Everything it lists must be true at the same time. */
export interface AchievementNeed {
  feat?: Feat;
  bonks?: number;
  /** Weapon number, and how many to own. */
  weapon?: [number, number];
  allWeapons?: number;
  /** This many weapons in a row with the same count, of at least that many. */
  matching?: [number, number];
  captains?: number;
  captainsResting?: number;
  collection?: number;
  allCardsRead?: boolean;
  taken?: string;
  conquered?: number;
  /** Seconds since the run began, at most. */
  within?: number;
  siegesWon?: number;
  siegesLost?: number;
  drops?: number;
  geese?: number;
  prestiges?: number;
  medals?: number;
  perks?: number;
  dark?: boolean;
  headlinesSkipped?: number;
  landingsBlocked?: number;
  worldsRetaken?: number;
  friends?: number;
  /** Topics known in this run. */
  research?: number;
  researchBranch?: boolean;
  unusedIdeas?: number;
  /** Lessons learned from the guards, in total. */
  lessons?: number;
  /** Endings chosen, by name, and pages turned. */
  ending?: Ending;
  relics?: number;
  /** Relics in your pockets right now. */
  carried?: number;
  carriedAtMost?: number;
  /** Any other counter in the stats, and how high it has to be. */
  count?: ['stunts' | 'stuntsSeen' | 'stuntsPerfect' | 'megaBonks' | 'movesUsed' | 'perfectMoves' | 'postcardsPlayed' | 'snacksCaught' | 'bestRaid' | 'lunches' | 'daresWon' | 'letters', number];
  /** Levels of all parts in the Garage together, and how many different parts. */
  machineLevels?: number;
  machineParts?: number;
  /** Pieces of this level's giant machine, and the best stars in its showdown. */
  buildPieces?: number;
  showdownStars?: number;
  /** Golden weapons of this level. */
  golden?: number;
  /** Stars in this level's Scrapbook. */
  postcardStars?: number;
  /** Loot in hand, in seconds of income. */
  savedSeconds?: number;
}

export interface AchievementDef {
  id: string;
  name: string;
  text: string;
  /** Secret ones show only this until they are earned. */
  hint?: string;
  need: AchievementNeed;
}

/** What you can do with the notebook once you know whose it is. */
export const ENDINGS = ['rule', 'free', 'turn'] as const;
export type Ending = (typeof ENDINGS)[number];

/** What is different in a challenge run. Everything left out works as always. */
export interface ChallengeRule {
  onlyFirstWeapon?: boolean;
  costGrowth?: number;
  noBonking?: boolean;
  noCaptains?: boolean;
  wallMult?: number;
  noSiegeCamp?: boolean;
  allGeese?: boolean;
  lootMult?: number;
}

/** What a trophy does, on every level and for good. */
export interface TrophyReward {
  firstWeaponMult?: number;
  weaponCostMult?: number;
  bonksPerSecond?: number;
  freeCaptains?: number;
  siegeBonksPerSecond?: number;
  autoRetire?: boolean;
}

export interface ChallengeDef {
  id: string;
  name: string;
  /** Places to take. */
  goal: number;
  text: string;
  rule: ChallengeRule;
  prize: string;
  /** Said when it is won. */
  won: string;
  reward: TrophyReward;
}

export interface LevelDef {
  id: string;
  name: string;
  /** What one place on the map is called, and what medals are called: [one, many]. */
  placeWord: [string, string];
  medalWord: [string, string];
  /** The level that opens once this one is done. */
  next?: string;
  /** The zoom out to this level: four captions, and the button at the end. */
  arrival?: { captions: string[]; button: string };
  invaders?: InvaderDef;
  /** Who joins you, one for every place, in the order of the places. */
  friends?: FriendDef[];
  /** What you find, one in every place, in the order of the places. */
  relics?: RelicDef[];
  /** How many relics fit at a time. */
  pockets?: number;
  research?: ResearchBranch[];
  /** The last level: your own old Guys guard the places. */
  hands?: HandsDef;
  /** What the diary says about the pages after the last one, over and over. */
  endlessLines?: string[];
  /** Special runs with a rule and a goal. */
  challenges?: ChallengeDef[];
  rebellions?: RebellionDef;
  /** From position `from` on, every normal place can be reached by two of these roads. */
  roads?: { from: number; choices: RoadDef[] };
  /** What the tab for this level's own rule is called. */
  extraTab?: string;
  numbers: LevelNumbers;
  weapons: WeaponDef[];
  moves: MoveDef[];
  postcards: PostcardDef[];
  teamUpNames: string[];
  bonkUpgradeNames: string[];
  armyUpgradeNames: string[];
  continents: ContinentDef[];
  starts: StartDef[];
  perks: PerkDef[];
  achievements: AchievementDef[];
  news: NewsDef[];
  /** Three short lines for each captain, in weapon order. */
  captainLines: [string, string, string][];
  /** Fillers for the War Report, when nothing much happened. */
  quietLines: string[];
  /** How a retired Guy leaves. {guy} and {medals} get filled in. */
  goodbye: string;
  ending: { start: string; text: string; button: string };
}
