import { PARTS } from '../data/garage.ts';
import { SHOWDOWNS } from '../data/showdown.ts';
import { STICKERS, type StickerId } from '../data/stickers.ts';
import { WHATS_NEW } from '../data/whats-new.ts';
import { LETTERS } from '../data/letters.ts';
import { DARE_RULES } from '../data/dares.ts';
import type { Ending, Hand, LevelDef, Stance } from '../data/types.ts';
import type { NumberStyle } from './num.ts';
import { LEVELS } from '../data/levels/index.ts';
import { RULES } from '../data/rules.ts';
import { TRAINING } from '../data/training.ts';

export const SAVE_VERSION = 1;

/** Systems that stay completely hidden until they unlock (section 14). */
export const UNLOCKS = [
  'loot', 'shop', 'rates', 'upgrades', 'map', 'captains', 'siege', 'drops', 'legends', 'perks', 'world',
  'stance', 'friends', 'research', 'relics', 'hands', 'challenges', 'rebellions',
] as const;
export type UnlockId = (typeof UNLOCKS)[number];

export type DropPrize = 'frenzy' | 'crate' | 'fever';

export interface Drop {
  prize: DropPrize;
  goose: boolean;
  clicks: number;
  left: number;
  /** Seconds since it appeared. */
  age: number;
}

export interface Siege {
  /** Damage done to the wall in this attempt. */
  damage: number;
  left: number;
  total: number;
  bonks: number;
}

/** Everything that resets when Guy retires. */
export interface RunState {
  start: string;
  time: number;
  loot: number;
  earned: number;
  owned: number[];
  upgrades: number[];
  captains: boolean[];
  captainOn: boolean[];
  teamUps: boolean[];
  bonkUpgrades: number;
  armyUpgrades: number;
  /** How many territories are taken. Also the position of the current target. */
  conquered: number;
  territoryDamage: number;
  /** Wall health left at the current capital. Siege Camp wears it down. */
  wall: number;
  /** Seconds spent at the current capital. */
  capitalTime: number;
  /** Best share of the wall broken in a failed attempt at this capital. */
  bestTry: number;
  siege: Siege | null;
  /** The giant machine had its shot in this siege. */
  fired: boolean;
  frenzy: number;
  fever: number;
  /** Seconds until the next drop, or null while drops are still locked. */
  dropIn: number | null;
  drop: Drop | null;
  /** Seconds since the last stampede. */
  trampleTimer: number;
  /** Seconds until the Big Red Button works again. */
  nukeCooldown: number;
  /** Seconds until each of the level's Moves can be used again. */
  moves: number[];
  /** Seconds until the enemy drops their guard, and seconds left to hit that spot (0 means no spot). */
  chanceIn: number;
  chanceLeft: number;
  stance: Stance;
  /** What Guy throws at the guards of the last level. */
  hand: Hand;
  /** The stance to go back to after Auto-Defend, or '' when it did not step in. */
  stanceBefore: Stance | '';
  /** Seconds until the invaders set off, or -1 while nothing is planned. */
  landingIn: number;
  /** Seconds until they land on world `landingOn`. 0 means nobody is on the way. */
  landingLeft: number;
  landingOn: number;
  /** Bonks each saucer in the air can still take. */
  saucers: number[];
  /** Seconds until someone comes to look around (-1: nothing planned), and seconds they stay. */
  scoutIn: number;
  scoutLeft: number;
  /** The world they hold, or -1, and the damage done to get it back. */
  lost: number;
  retakeDamage: number;
  /** Topics the Lab has finished in this run. */
  research: string[];
  /** Unrest, the place that protests (-1: nobody), how long they stay, and the fight to send them home. */
  unrest: number;
  rebels: number;
  rebelsLeft: number;
  crushLeft: number;
  crushHits: number;
  /** The two roads to the current place (empty: no choice here), and the one taken or ''. */
  roads: string[];
  road: string;
  /** The order you chose for this run, by id, or empty for the usual one. */
  order: string[];
  /** The dare on the table ('' for none), and how far it is. A won one waits until a prize is picked. */
  dare: string;
  dareStage: 'offer' | 'on' | 'won';
  /** Seconds until the next dare, and seconds left to answer or to do it. */
  dareIn: number;
  dareLeft: number;
  /** What the count was when it started. */
  dareFrom: number;
  /** Which dare comes next. */
  dareNext: number;
  /** The letter that waits ('' for none), the place that wrote it, and seconds until the next one. */
  letter: string;
  letterFrom: string;
  letterIn: number;
  /** Souvenirs from the capitals of this run, oldest first. */
  souvenirs: string[];
  /** Seconds until the pantry can be raided again, and seconds left of the raid that is going on. */
  raidIn: number;
  raidLeft: number;
  /** Bonks on the thing in front of this place, and seconds until there is a new one. */
  stuntHits: number;
  stuntIn: number;
  /** Bonks without a break, and how long the next one can take. */
  combo: number;
  comboLeft: number;
  /** When each place of this run was taken, in seconds, and the high fives given by the last Guy. */
  marks: number[];
  fives: number;
  /** The challenge this run is, or '' for a normal one. */
  challenge: string;
}

export interface Ancestor {
  generation: number;
  seed: number;
  medals: number;
  territories: number;
  seconds: number;
  bonks: number;
}

/** What a level keeps after a prestige. */
export interface Progress {
  medalsEarned: number;
  medalsSpent: number;
  perks: string[];
  /** Levels of each skill in `data/training.ts`. */
  training: number[];
  /** Friends who joined, by the id of their place, and the one whose bonus counts twice. */
  friends: string[];
  starFriend: string;
  /** Relics found, by the id of their place, and the ones in Guy's pockets, longest carried first. */
  relics: string[];
  carried: string[];
  /** For every sticker the weapon it is on, or -1. */
  stuck: number[];
  /** Letters that came by already, so the same one does not come twice in a row. */
  letters: string[];
  /** How often a guard showed you their favorite: rock, paper, scissors. */
  lessons: number[];
  /** This level goes on without an end. */
  endless: boolean;
  /** The normal run, while a challenge is going on. */
  paused: RunState | null;
  /** The best result on each postcard: -1 is not found yet, then 0 to 3 stars. */
  postcards: number[];
  /** Seconds until each postcard pays again. */
  postcardRest: number[];
  hiredEver: boolean[];
  /** Weapons somebody in the family had at least one of. */
  ownedEver: boolean[];
  prestiges: number;
  /** Pieces of the giant machine of this level. */
  build: number;
  recordTerritories: number;
  family: Ancestor[];
  /** The marks of the last Guy who retired here. */
  trail: number[];
  /** Looks of the current Guy. */
  guySeed: number;
  /** One-time upgrades ever bought, so their jokes can be reread. */
  collection: string[];
  /** Weapons whose card was opened. */
  cardsRead: boolean[];
  unlocked: Partial<Record<UnlockId, boolean>>;
  /** Lessons of the tutorial the player has already used or closed. */
  notesDone: Record<string, boolean>;
  firstCapitalDone: boolean;
  firstDropDone: boolean;
  /** Shortest run that took the whole level, in seconds. 0 means not yet. */
  fastest: number;
}

/** A level the player is not looking at right now. It gets its missed time when they come back. */
export interface Parked {
  run: RunState;
  progress: Progress;
  /** When the player left, in milliseconds. */
  since: number;
}

export interface Stats {
  bonks: number;
  runBonks: number;
  playTime: number;
  lootEver: number;
  bestMight: number;
  /** Shortest run that took all of Earth, from before every level kept its own. */
  fastestLevel: number;
  territoriesEver: number;
  siegesWon: number;
  siegesLost: number;
  dropsCaught: number;
  geeseCaught: number;
  headlinesSkipped: number;
  chancesHit: number;
  landingsBlocked: number;
  worldsRetaken: number;
  /** Moves used, and how many of them with a perfect press. */
  movesUsed: number;
  perfectMoves: number;
  postcardsPlayed: number;
  /** Stars won in Scrapbook games, and dares won. */
  starsWon: number;
  daresWon: number;
  /** Levels whose showdown was won. */
  bossesBeaten: number;
  /** Letters answered. */
  letters: number;
  secretsFound: number;
  /** Things in front of a place that went off, and how many different ones. */
  stunts: number;
  stuntsSeen: number;
  stuntsPerfect: number;
  /** Raids started, the snacks caught in them, and the most points in one. */
  raids: number;
  snacksCaught: number;
  bestRaid: number;
  /** Runs of bonks that ended in a big one. */
  megaBonks: number;
  /** Lunches sent back to a ruler. */
  lunches: number;
}

export const LOOKS = ['notebook', 'blocks', 'poly', 'real'] as const;
export type Look = (typeof LOOKS)[number];

export interface Settings {
  sound: boolean;
  volume: number;
  /** How loud the band plays. 0 sends it home. The sound switch turns it off too. */
  music: number;
  numberStyle: NumberStyle;
  reducedMotion: boolean;
  screenShake: boolean;
  bonkWords: boolean;
  dark: boolean;
  /** Doodles, little low-poly models, or models made of cubes. */
  look: Look;
  /** What Guy wears. Empty is whatever runs in the family. */
  hat: string;
  /** The flag: a cloth and a sign from `data/hats.ts`. */
  cloth: string;
  sign: string;
  tutorial: boolean;
  autoSiege: boolean;
  captainsOn: boolean;
  quartermasterOn: boolean;
  /** The share of the loot one thing may cost before captains or the Quartermaster leave it alone. */
  captainShare: number;
  quartermasterShare: number;
  /** Show how long things take: "falls in 2m". */
  showTimes: boolean;
  /** Let the perk pick the hand. */
  autoHand: boolean;
  /** Retire by itself once everything gets this much stronger. 0 is never. */
  autoRetire: number;
  /** Tag the best deal in the shop. */
  showBestDeal: boolean;
  /** Hide weapons that hardly matter anymore. */
  foldSmall: boolean;
  backupReminderDone: boolean;
  /** How many entries of `data/whats-new.ts` this save knows. Somebody who starts today knows them all. */
  newsSeen: number;
}

/** The machine. It stays through retirements, new levels and even a turned page. */
export interface GarageState {
  built: boolean;
  scrap: number;
  body: string;
  engine: string;
  tool: string;
  /** Empty until one was bought. */
  gadget: string;
  /** The level of every part in `data/garage.ts`, 0 for one that is still at the shop. */
  levels: number[];
  /** Seconds until the next strike, and how many there were. */
  strikeIn: number;
  strikes: number;
}

export const newGarage = (scrap = 0): GarageState => ({ built: false, scrap, body: 'cart', engine: 'hamster', tool: 'boot', gadget: '', levels: PARTS.map(() => 0), strikeIn: 5, strikes: 0 });

export interface GameState {
  version: number;
  levelId: string;
  seed: number;
  createdAt: number;
  savedAt: number;
  run: RunState;
  progress: Progress;
  stats: Stats;
  settings: Settings;
  /** Ids of everything achieved, in order. Kept through everything. */
  achievements: string[];
  /** Endings seen, times the page was turned, and the color of the pen. All three stay through a new page. */
  endings: Ending[];
  pages: number;
  pen: string;
  garage: GarageState;
  /** Hats that were earned, by id. For good. */
  hats: string[];
  /** Stickers that were found, by id. For good, on every level. */
  stickers: StickerId[];
  /** Best stars in the showdown of every level, in the order of the list. For good, on every level. */
  showdowns: number[];
  /** Golden weapons, as 'earth-0'. For good, on every level. */
  golden: string[];
  /** Little things found on the maps. */
  secrets: string[];
  /** Places whose own thing went off at least once. */
  stunts: string[];
  /** Challenges won, by id. */
  trophies: string[];
  /** The other levels, by id. */
  parked: Record<string, Parked>;
}

export function levelOf(state: Pick<GameState, 'levelId'>): LevelDef {
  return LEVELS[state.levelId];
}

/** The perk that buys upgrades has another name on every level. */
export function buyerName(state: Pick<GameState, 'levelId'>): string {
  return levelOf(state).perks.find((perk) => perk.effect.quartermaster)!.name;
}

export function newRun(level: LevelDef, start: string): RunState {
  const weapons = level.weapons.length;
  return {
    start,
    time: 0,
    loot: 0,
    earned: 0,
    owned: Array.from({ length: weapons }, (_, i) => level.numbers.startingOwned[i] ?? 0),
    upgrades: Array(weapons).fill(0),
    captains: Array(weapons).fill(false),
    captainOn: Array(weapons).fill(true),
    teamUps: Array(level.numbers.teamUps.length).fill(false),
    bonkUpgrades: 0,
    armyUpgrades: 0,
    conquered: 0,
    territoryDamage: 0,
    wall: 0,
    capitalTime: 0,
    bestTry: 0,
    siege: null,
    fired: false,
    frenzy: 0,
    fever: 0,
    dropIn: null,
    drop: null,
    trampleTimer: 0,
    nukeCooldown: 0,
    moves: level.moves.map(() => 0),
    chanceIn: RULES.chance.everySeconds,
    chanceLeft: 0,
    stance: 'attack',
    hand: 'rock',
    stanceBefore: '',
    landingIn: -1,
    landingLeft: 0,
    landingOn: -1,
    saucers: [],
    scoutIn: -1,
    scoutLeft: 0,
    lost: -1,
    retakeDamage: 0,
    research: [],
    unrest: 0,
    rebels: -1,
    rebelsLeft: 0,
    crushLeft: 0,
    crushHits: 0,
    order: [],
    dare: '',
    dareStage: 'offer',
    dareIn: DARE_RULES.everySeconds,
    dareLeft: 0,
    dareFrom: 0,
    dareNext: 0,
    letter: '',
    letterFrom: '',
    letterIn: LETTERS.firstSeconds,
    souvenirs: [],
    raidIn: 0,
    stuntHits: 0,
    stuntIn: 0,
    raidLeft: 0,
    combo: 0,
    comboLeft: 0,
    roads: [],
    road: '',
    marks: [],
    fives: 0,
    challenge: '',
  };
}

export function newSettings(): Settings {
  return {
    sound: true,
    volume: 0.4,
    music: 0.35,
    numberStyle: 'short',
    reducedMotion: false,
    screenShake: true,
    bonkWords: true,
    dark: false,
    look: 'notebook',
    hat: '',
    cloth: 'yellow',
    sign: 'rock',
    tutorial: true,
    autoSiege: true,
    captainsOn: true,
    quartermasterOn: true,
    captainShare: RULES.autoBuy.maxShareOfLoot,
    quartermasterShare: RULES.autoBuy.maxShareOfLoot,
    showTimes: false,
    autoHand: true,
    autoRetire: 0,
    showBestDeal: true,
    foldSmall: false,
    backupReminderDone: false,
    newsSeen: WHATS_NEW.length,
  };
}

export function newProgress(level: LevelDef, guySeed: number): Progress {
  return {
    medalsEarned: 0,
    medalsSpent: 0,
    perks: [],
    postcards: level.postcards.map(() => -1),
    postcardRest: level.postcards.map(() => 0),
    training: TRAINING.map(() => 0),
    friends: [],
    starFriend: '',
    relics: [],
    letters: [],
    carried: [],
    stuck: STICKERS.map(() => -1),
    lessons: [0, 0, 0],
    endless: false,
    paused: null,
    hiredEver: Array(level.weapons.length).fill(false),
    ownedEver: level.weapons.map((_, i) => (level.numbers.startingOwned[i] ?? 0) > 0),
    prestiges: 0,
    build: 0,
    recordTerritories: 0,
    family: [],
    trail: [],
    guySeed,
    collection: [],
    cardsRead: Array(level.weapons.length).fill(false),
    unlocked: {},
    notesDone: {},
    firstCapitalDone: false,
    firstDropDone: false,
    fastest: 0,
  };
}

/** Every Guy who ever retired, on any level, oldest first. */
export function wholeFamily(state: GameState): Ancestor[] {
  return [state, ...Object.values(state.parked)].flatMap((level) => level.progress.family).sort((a, b) => a.generation - b.generation);
}

/** Which Guy this is: the first one is 1. */
export function generationOf(state: GameState): number {
  return [state, ...Object.values(state.parked)].reduce((sum, level) => sum + level.progress.prestiges, 0) + 1;
}

export function newGame(seed: number, now = 0, levelId = 'earth'): GameState {
  const level = LEVELS[levelId];
  return {
    version: SAVE_VERSION,
    levelId,
    seed,
    createdAt: now,
    savedAt: now,
    run: newRun(level, level.starts[0].id),
    progress: newProgress(level, seed),
    stats: {
      bonks: 0,
      runBonks: 0,
      playTime: 0,
      lootEver: 0,
      bestMight: 0,
      fastestLevel: 0,
      territoriesEver: 0,
      siegesWon: 0,
      siegesLost: 0,
      dropsCaught: 0,
      geeseCaught: 0,
      headlinesSkipped: 0,
      chancesHit: 0,
      landingsBlocked: 0,
      worldsRetaken: 0,
      movesUsed: 0,
      perfectMoves: 0,
      postcardsPlayed: 0,
      starsWon: 0,
      daresWon: 0,
      bossesBeaten: 0,
      letters: 0,
      secretsFound: 0,
      stunts: 0,
      stuntsSeen: 0,
      stuntsPerfect: 0,
      raids: 0,
      snacksCaught: 0,
      bestRaid: 0,
      megaBonks: 0,
      lunches: 0,
    },
    settings: newSettings(),
    achievements: [],
    endings: [],
    pages: 0,
    pen: '',
    garage: newGarage(),
    hats: [],
    stickers: [],
    showdowns: SHOWDOWNS.map(() => 0),
    golden: [],
    secrets: [],
    stunts: [],
    trophies: [],
    parked: {},
  };
}

/** Longest time a drop can stay on the page, used to spot nonsense in a save. */
export const MAX_DROP_SECONDS = RULES.drops.staySeconds + 60;
