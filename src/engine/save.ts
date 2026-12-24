/**
 * Saving (section 13). The rules, in order of importance:
 *  - A save that failed to load is never overwritten or deleted.
 *  - Every save gets its own new key. Older good ones are only removed after the new one is written.
 *  - The last few good saves are kept, plus one from the last prestige, plus one from before anything risky.
 */
import { goldenId } from './golden.ts';
import { cleanMarks, isTime } from './marks.ts';
import { CHALLENGES } from '../data/challenges.ts';
import { checkOrder } from './specialties.ts';
import { LETTERS, LETTER_TEXTS } from '../data/letters.ts';
import { DARES } from '../data/dares.ts';
import { CLOTHS, HATS, SIGNS } from '../data/hats.ts';
import { SHOWDOWNS } from '../data/showdown.ts';
import { STICKERS } from '../data/stickers.ts';
import { SECRETS } from '../data/secrets.ts';
import { STUNT, STUNTS } from '../data/stunts.ts';
import { WHATS_NEW } from '../data/whats-new.ts';
import { GARAGE, PARTS, SLOTS } from '../data/garage.ts';
import { SOUVENIRS } from '../data/souvenirs.ts';
import { RAID } from '../data/raids.ts';
import { ENDINGS, HANDS } from '../data/types.ts';
import { RULES } from '../data/rules.ts';
import { BUILDS } from '../data/builds.ts';
import { LEVELS } from '../data/levels/index.ts';
import { atCapital, pockets } from './formulas.ts';
import { MAX_DROP_SECONDS, newGame, newRun, SAVE_VERSION, type GameState, type Parked, type Progress, type RunState } from './state.ts';

/** The part of localStorage we use. Tests pass a fake one. */
export interface KeyValueStore {
  readonly length: number;
  key(index: number): string | null;
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export type SaveKind = 'auto' | 'prestige' | 'keep';

export interface SaveInfo {
  key: string;
  kind: SaveKind;
  savedAt: number;
  prestiges: number;
  territories: number;
  /** Name of the level that was open. */
  level: string;
  ok: boolean;
}

const PREFIX = 'one-guy-one-rock/';
const CODE_PREFIX = 'GUY';

// ---------------------------------------------------------------- text and checksums

function checksum(text: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  return (hash >>> 0).toString(36);
}

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

/** Base64 for plain ASCII, written by hand because the engine may not use browser functions. */
function encodeBase64(ascii: string): string {
  let out = '';
  for (let i = 0; i < ascii.length; i += 3) {
    const left = ascii.length - i;
    const bits =
      (ascii.charCodeAt(i) << 16) |
      ((left > 1 ? ascii.charCodeAt(i + 1) : 0) << 8) |
      (left > 2 ? ascii.charCodeAt(i + 2) : 0);
    out += B64[bits >> 18] + B64[(bits >> 12) & 63];
    if (left > 1) out += B64[(bits >> 6) & 63];
    if (left > 2) out += B64[bits & 63];
  }
  return out;
}

function decodeBase64(text: string): string {
  let out = '';
  for (let i = 0; i < text.length; i += 4) {
    const chunk = [...text.slice(i, i + 4)].map((char) => B64.indexOf(char));
    if (chunk.includes(-1) || chunk.length === 1) throw new Error('not a backup code');
    const bits = (chunk[0] << 18) | (chunk[1] << 12) | ((chunk[2] ?? 0) << 6) | (chunk[3] ?? 0);
    out += String.fromCharCode(bits >> 16);
    if (chunk.length > 2) out += String.fromCharCode((bits >> 8) & 255);
    if (chunk.length > 3) out += String.fromCharCode(bits & 255);
  }
  return out;
}

/** JSON without any non-ASCII letters, so it survives base64 and copy-paste. */
function toJson(state: GameState): string {
  return JSON.stringify(state).replace(
    /[\u0080-\uffff]/g,
    (char) => `\\u${char.charCodeAt(0).toString(16).padStart(4, '0')}`,
  );
}

function withChecksum(json: string): string {
  return `${checksum(json)}:${json}`;
}

function withoutChecksum(text: string): string {
  const split = text.indexOf(':');
  const json = text.slice(split + 1);
  if (split < 1 || checksum(json) !== text.slice(0, split)) throw new Error('the save is damaged');
  return json;
}

// ---------------------------------------------------------------- versions

type RawSave = Record<string, unknown> & { version: number };

/** migrations[n] turns a version n save into version n + 1. Version 1 is the first, so there are none yet. */
const migrations: Record<number, (save: RawSave) => RawSave> = {};

/** Upgrade an old save to the current version, then check every field. Throws if it can't be trusted. */
export function migrate(raw: unknown): GameState {
  if (typeof raw !== 'object' || raw === null) throw new Error('the save is empty');
  let save = raw as RawSave;
  if (!Number.isInteger(save.version) || save.version < 1) throw new Error('the save has no version');
  if (save.version > SAVE_VERSION) throw new Error('the save is from a newer version of the game');
  while (save.version < SAVE_VERSION) {
    const version = save.version;
    save = migrations[version](save);
    save.version = version + 1;
  }
  return checked(save);
}

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };

/**
 * Copy `value` into the shape of `model`. Fields that are missing get the model's value, so small additions
 * do not need a migration. Fields of the wrong type mean the save is broken.
 */
function fit(model: Json, value: Json | undefined, path: string): Json {
  if (value === undefined) return model;
  if (model === null) return value; // checked by hand in `checked`
  if (Array.isArray(model)) {
    if (!Array.isArray(value)) throw new Error(`${path} is not a list`);
    if (model.length === 0) return value;
    return model.map((item, i) => fit(item, value[i], `${path}[${i}]`));
  }
  if (typeof model === 'object' && model !== null) {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new Error(`${path} is missing`);
    const out: { [key: string]: Json } = {};
    for (const key of Object.keys(model)) out[key] = fit(model[key], value[key], `${path}.${key}`);
    return out;
  }
  if (typeof model === 'number') {
    if (typeof value !== 'number' || !Number.isFinite(value)) throw new Error(`${path} is not a number`);
    return value;
  }
  if (typeof value !== typeof model) throw new Error(`${path} has the wrong type`);
  return value;
}

function checked(raw: RawSave): GameState {
  const levelId = String(raw.levelId);
  const model = modelOf(levelId);
  const source = raw as unknown as GameState;
  const state = fit(model as unknown as Json, raw as unknown as Json, 'save') as unknown as GameState;
  finishLevel(levelId, state, source, 'save');

  // The levels the player is not looking at get the same checks.
  state.parked = {};
  for (const [id, away] of Object.entries(source.parked ?? {})) {
    if (id === levelId) continue;
    const { run, progress } = modelOf(id);
    const level = fit({ run, progress, since: 0 } as unknown as Json, away as unknown as Json, `parked.${id}`) as unknown as Parked;
    finishLevel(id, level, away, `parked.${id}`);
    state.parked[id] = level;
  }

  // Every id counts for loot, so only real ones, and each of them once.
  const real = Object.values(LEVELS).flatMap((level) => level.achievements.map((a) => a.id));
  state.achievements = [...new Set(state.achievements)].filter((id) => real.includes(id));
  for (const name of ['captainShare', 'quartermasterShare'] as const) {
    if (!(state.settings[name] > 0 && state.settings[name] <= 1)) state.settings[name] = RULES.autoBuy.maxShareOfLoot;
  }
  if (!RULES.challenges.autoRetireChoices.includes(state.settings.autoRetire)) state.settings.autoRetire = 0;
  state.hats = HATS.map(({ id }) => id).filter((id) => state.hats.includes(id));
  state.stickers = STICKERS.map(({ id }) => id).filter((id) => state.stickers.includes(id));
  for (const { progress } of [state, ...Object.values(state.parked)]) progress.stuck = progress.stuck.map((weapon, i) => (state.stickers.includes(STICKERS[i].id) ? weapon : -1));
  const gold = Object.values(LEVELS).flatMap(({ id, weapons }) => weapons.map((_, i) => goldenId(id, i)));
  state.golden = gold.filter((id) => state.golden.includes(id));
  state.secrets = SECRETS.map(({ id }) => id).filter((id) => state.secrets.includes(id));
  state.stats.secretsFound = state.secrets.length;
  state.stunts = Object.keys(STUNTS).filter((id) => state.stunts.includes(id));
  state.stats.stuntsSeen = state.stunts.length;
  state.showdowns = state.showdowns.slice(0, SHOWDOWNS.length).map((stars) => (Number.isInteger(stars) ? Math.min(3, Math.max(0, stars)) : 0));
  if (!state.hats.includes(state.settings.hat)) state.settings.hat = '';
  const { newsSeen = 0 } = source.settings;
  state.settings.newsSeen = Math.min(WHATS_NEW.length, Math.max(0, Math.floor(newsSeen)));
  if (!CLOTHS.some(({ id }) => id === state.settings.cloth)) state.settings.cloth = CLOTHS[0].id;
  if (!SIGNS.some(({ id }) => id === state.settings.sign)) state.settings.sign = SIGNS[0].id;
  const { garage } = state;
  if (!source.garage) garage.scrap = Math.min(GARAGE.scrap.head, state.stats.territoriesEver);
  garage.levels = garage.levels.map((level) => (Number.isInteger(level) ? Math.min(GARAGE.topLevel, Math.max(0, level)) : 0));
  garage.scrap = Math.max(0, garage.scrap);
  garage.strikeIn = Math.min(60, Math.max(0, garage.strikeIn));
  for (const slot of SLOTS) {
    const owned = PARTS.filter((part, i) => part.slot === slot && garage.levels[i] > 0);
    if (!owned.some(({ id }) => id === garage[slot])) garage[slot] = (owned[0] ?? PARTS.find((part) => part.slot === slot)!).id;
    if (owned.length === 0) garage.built = false;
  }
  if (!PARTS.some((part, i) => part.slot === 'gadget' && part.id === garage.gadget && garage.levels[i] > 0)) garage.gadget = '';
  state.trophies = CHALLENGES.map(({ id }) => id).filter((id) => state.trophies.includes(id));
  state.endings = ENDINGS.filter((ending) => state.endings.includes(ending));
  if (!Number.isInteger(state.pages) || state.pages < 0 || state.pages > 1000) throw new Error('save.pages is out of range');
  if (levelId === 'earth' && state.progress.fastest === 0) state.progress.fastest = state.stats.fastestLevel;
  return state;
}

function modelOf(levelId: string): GameState {
  if (!LEVELS[levelId]) throw new Error('the save is from an unknown level');
  return newGame(0, 0, levelId);
}

type PlayedLevel = Pick<GameState, 'run' | 'progress'>;

/** The parts of a level that can be null or have free-form keys, so `fit` can't check them. */
function finishLevel(levelId: string, state: PlayedLevel, source: PlayedLevel, path: string): void {
  const { numbers, invaders, friends = [], research = [], relics = [], hands } = LEVELS[levelId];
  const { run, progress } = state;
  const numberOrNull = (value: unknown, name: string): number | null => {
    if (value === null || value === undefined) return null;
    if (typeof value !== 'number' || !Number.isFinite(value)) throw new Error(`${path}.${name} is not a number`);
    return value;
  };
  run.dropIn = numberOrNull(source.run.dropIn, 'run.dropIn');
  run.siege = source.run.siege
    ? (fit({ damage: 0, left: 0, total: 1, bonks: 0 }, source.run.siege as unknown as Json, 'siege') as unknown as typeof run.siege)
    : null;
  run.drop = source.run.drop
    ? (fit({ prize: 'crate', goose: false, clicks: 0, left: 0, age: 0 }, source.run.drop as unknown as Json, 'drop') as unknown as typeof run.drop)
    : null;
  if (run.drop && run.drop.left > MAX_DROP_SECONDS) run.drop = null;
  progress.unlocked = { ...source.progress.unlocked };
  progress.notesDone = { ...source.progress.notesDone };
  // Something this level does not have can't be open here: its page would look for it.
  const { challenges, rebellions: protests } = LEVELS[levelId];
  const has = { research: research.length > 0, friends: friends.length > 0, relics: relics.length > 0, hands: Boolean(hands), stance: Boolean(invaders), challenges: Boolean(challenges), rebellions: Boolean(protests) };
  for (const id of Object.keys(has) as (keyof typeof has)[]) if (!has[id]) delete progress.unlocked[id];

  const wholeInRange = (value: number, max: number, name: string, min = 0): void => {
    if (!Number.isInteger(value) || value < min || value > max) throw new Error(`${path}.${name} is out of range`);
  };
  if (!hands) progress.endless = false;
  progress.build = Number.isInteger(progress.build) ? Math.min(BUILDS[levelId]?.pieces.length ?? 0, Math.max(0, progress.build)) : 0;
  wholeInRange(run.conquered, progress.endless ? RULES.endings.lastPage : numbers.territoryHealth.length, 'run.conquered');
  progress.lessons.forEach((count, i) => wholeInRange(count, 1e6, `progress.lessons[${i}]`));
  if (!HANDS.includes(run.hand)) run.hand = 'rock';
  wholeInRange(run.bonkUpgrades, numbers.bonkUpgradeCosts.length, 'run.bonkUpgrades');
  wholeInRange(run.armyUpgrades, numbers.armyUpgradeCosts.length, 'run.armyUpgrades');
  progress.postcards.forEach((stars, i) => wholeInRange(stars, 3, `progress.postcards[${i}]`, -1));
  // One sticker for each weapon, and only on weapons that exist.
  progress.stuck = progress.stuck.map((weapon, i) => (Number.isInteger(weapon) && weapon >= 0 && weapon < run.owned.length && progress.stuck.indexOf(weapon) === i ? weapon : -1));
  progress.training.forEach((count, i) => wholeInRange(count, 1e4, `progress.training[${i}]`));
  run.owned.forEach((count, i) => wholeInRange(count, 1e6, `run.owned[${i}]`));
  run.upgrades.forEach((count, i) => wholeInRange(count, numbers.upgradeAt.length, `run.upgrades[${i}]`));
  // Every friend and topic counts for loot, so only real ones, and each of them once.
  const topics = research.flatMap((branch) => branch.topics.map((topic) => topic.id));
  run.research = topics.filter((id) => run.research.includes(id));
  progress.friends = friends.map((friend) => friend.place).filter((place) => progress.friends.includes(place));
  if (!progress.friends.includes(progress.starFriend)) progress.starFriend = progress.friends[0] ?? '';
  progress.relics = relics.map((relic) => relic.place).filter((place) => progress.relics.includes(place));
  progress.carried = [...new Set(progress.carried)].filter((place) => progress.relics.includes(place)).slice(0, pockets({ ...state, levelId }));
  if (run.loot < 0 || run.earned < 0) throw new Error(`${path}.run.loot is negative`);
  // No wall, no siege: the picture would look for one.
  if (!atCapital({ ...state, levelId } as GameState)) run.siege = null;
  checkOrder({ ...state, levelId } as GameState);
  const stances = ['attack', 'defend', 'loot'];
  const { rebellions } = LEVELS[levelId];
  if (!rebellions || !Number.isInteger(run.rebels) || run.rebels >= run.conquered || numbers.capitals.includes(run.rebels)) run.rebels = -1;
  if (!DARES.some(({ id }) => id === run.dare) || !['offer', 'on', 'won'].includes(run.dareStage)) Object.assign(run, { dare: '', dareStage: 'offer', dareLeft: 0 });
  const mail = LETTER_TEXTS.filter(({ level }) => level === levelId).map(({ id }) => id);
  progress.letters = Array.isArray(progress.letters) ? [...new Set(progress.letters)].filter((id) => mail.includes(id)) : [];
  if (!mail.includes(run.letter)) run.letter = run.letterFrom = '';
  run.letterIn = Math.min(LETTERS.everySeconds, Math.max(0, run.letterIn));
  run.souvenirs = Array.isArray(run.souvenirs) ? [...new Set(run.souvenirs)].filter((id) => SOUVENIRS.some((one) => one.id === id)).slice(0, numbers.capitals.filter((at) => at < run.conquered).length) : [];
  run.combo = Number.isInteger(run.combo) ? Math.min(RULES.combo.every - 1, Math.max(0, run.combo)) : 0;
  run.comboLeft = Math.min(RULES.combo.keepSeconds, Math.max(0, run.comboLeft));
  run.raidLeft = Math.min(RAID.seconds, Math.max(0, run.raidLeft));
  run.raidIn = Math.min(RAID.restSeconds, Math.max(0, run.raidIn));
  run.stuntIn = Math.min(STUNT.restSeconds, Math.max(0, run.stuntIn));
  run.stuntHits = Number.isInteger(run.stuntHits) ? Math.min(STUNT.bonks - 1, Math.max(0, run.stuntHits)) : 0;
  if (run.rebels < 0) run.rebelsLeft = run.crushLeft = run.crushHits = 0;
  if (rebellions) {
    run.unrest = Math.min(rebellions.full, Math.max(0, run.unrest));
    run.rebelsLeft = Math.min(rebellions.lastsSeconds, run.rebelsLeft);
    run.crushLeft = Math.min(rebellions.crushSeconds, run.crushLeft);
  }
  run.marks = run.marks.filter(isTime);
  run.fives = Number.isInteger(run.fives) ? Math.max(0, run.fives) : 0;
  // A family from before the race still has somebody to race.
  const last = progress.family.at(-1);
  if (last && !source.progress.trail) progress.trail = cleanMarks([], last.territories, last.seconds);
  progress.trail = progress.trail.filter(isTime);
  // Older saves only know what there is now, who was hired, and what was upgraded.
  if (!source.progress.ownedEver) {
    progress.ownedEver = progress.hiredEver.map((hired, i) => hired || run.owned[i] > 0 || progress.collection.some((id) => id.startsWith(`weapon-${i}-`)));
  }
  const known = LEVELS[levelId].roads?.choices.map(({ id }) => id) ?? [];
  run.roads = Array.isArray(run.roads) ? run.roads.filter((id) => known.includes(id)).slice(0, 2) : [];
  if (!run.roads.includes(run.road)) run.road = '';
  if (!stances.includes(run.stance)) run.stance = 'attack';
  if (!stances.includes(run.stanceBefore)) run.stanceBefore = '';
  for (const name of ['lost', 'landingOn'] as const) {
    wholeInRange(run[name], run.conquered - 1, `run.${name}`, -1);
    if (!invaders) run[name] = -1;
  }
  // A challenge always has a normal run waiting behind it.
  const { paused } = source.progress;
  progress.paused = null;
  if (paused) {
    const level = LEVELS[levelId];
    const waiting = {
      run: fit(newRun(level, level.starts[0].id) as unknown as Json, { ...paused, challenge: '' } as unknown as Json, `${path}.paused`) as unknown as RunState,
      progress: JSON.parse(JSON.stringify(progress)) as Progress,
    };
    finishLevel(levelId, waiting, { run: paused, progress: { ...source.progress, paused: null } }, `${path}.paused`);
    if (level.challenges?.some(({ id }) => id === run.challenge)) progress.paused = waiting.run;
    else Object.assign(run, waiting.run);
  }
  if (!progress.paused) run.challenge = '';
  // Saucers belong to someone who is on the way. A save from before saucers gets them now.
  const flying = !invaders ? 0 : run.landingLeft > 0 ? invaders.saucers : run.scoutLeft > 0 ? 1 : 0;
  const bonks = run.scoutLeft > 0 ? invaders?.scouts.bonks ?? 0 : invaders?.saucerBonks ?? 0;
  if (run.saucers.length !== flying) run.saucers = Array<number>(flying).fill(bonks);
  run.saucers.forEach((left, i) => wholeInRange(left, bonks, `run.saucers[${i}]`));
}

// ---------------------------------------------------------------- backup codes

export function toCode(state: GameState): string {
  return `${CODE_PREFIX}${state.version}.${encodeBase64(withChecksum(toJson(state)))}`;
}

/** Read a backup code. Throws a readable error if it is not a good one. */
export function fromCode(code: string): GameState {
  const clean = code.replace(/\s+/g, '');
  const match = /^GUY\d+\.([A-Za-z0-9_-]+)$/.exec(clean);
  if (!match) throw new Error('That does not look like a backup code.');
  try {
    return migrate(JSON.parse(withoutChecksum(decodeBase64(match[1]))));
  } catch (error) {
    const reason = error instanceof Error && error.message.includes('newer') ? error.message : 'part of it is missing';
    throw new Error(`That code does not work: ${reason}.`);
  }
}

// ---------------------------------------------------------------- the save folder

export interface LoadResult {
  state: GameState | null;
  /** Saves that were tried and did not load. They are left alone. */
  failed: number;
}

interface Entry {
  key: string;
  kind: SaveKind;
  order: number;
}

export class SaveFolder {
  private readonly store: KeyValueStore;
  /** Keys that failed to load. They are never touched. */
  private readonly broken = new Set<string>();
  private lastOrder = 0;

  constructor(store: KeyValueStore) {
    this.store = store;
  }

  private entries(): Entry[] {
    const found: Entry[] = [];
    for (let i = 0; i < this.store.length; i++) {
      const key = this.store.key(i);
      const match = key?.startsWith(PREFIX) ? /^(auto|prestige|keep)\/(\d+)$/.exec(key.slice(PREFIX.length)) : null;
      if (key && match) found.push({ key, kind: match[1] as SaveKind, order: Number(match[2]) });
    }
    return found.sort((a, b) => b.order - a.order);
  }

  private read(key: string): GameState | null {
    try {
      const text = this.store.getItem(key);
      if (text === null) return null;
      return migrate(JSON.parse(withoutChecksum(text)));
    } catch {
      this.broken.add(key);
      return null;
    }
  }

  /** Newest save that works. Broken ones are skipped, counted and kept. */
  load(): LoadResult {
    let failed = 0;
    // Normal saves first. A "keep" copy is from before a restore or an erase, so it is never loaded by itself.
    for (const entry of this.entries().filter((e) => e.kind !== 'keep')) {
      const state = this.read(entry.key);
      if (state) return { state, failed };
      failed += 1;
    }
    return { state: null, failed };
  }

  /**
   * Write a new save. Throws if the browser refuses, and then every older save is still there.
   * `playedUntil` is the moment the state belongs to. Time after that still counts as time away on the next visit.
   */
  save(state: GameState, now: number, kind: SaveKind = 'auto', playedUntil = now): void {
    const known = this.entries();
    state.savedAt = playedUntil;
    // Always a newer number than every save in the folder, even if the clock went backwards.
    this.lastOrder = Math.max(Math.floor(now), this.lastOrder + 1, (known[0]?.order ?? 0) + 1);
    const key = `${PREFIX}${kind}/${this.lastOrder}`;
    const text = withChecksum(toJson(state));
    this.store.setItem(key, text);
    if (this.store.getItem(key) !== text) throw new Error('the browser did not keep the save');

    const keep = { auto: RULES.save.keep, prestige: 1, keep: RULES.save.keepBeforeRisky }[kind];
    const older = known.filter((entry) => entry.kind === kind);
    // Broken saves do not count towards the limit and are never removed.
    const good = older.filter((entry) => !this.broken.has(entry.key) && this.isReadable(entry.key));
    const sameMoment = kind === 'auto' && now - (good[0]?.order ?? 0) < RULES.save.sameMomentSeconds * 1000;
    // Only once all slots are full: then a save from the same moment goes, not the oldest one.
    if (sameMoment && good.length >= keep) this.store.removeItem(good.shift()!.key);
    for (const entry of good.slice(keep - 1)) this.store.removeItem(entry.key);
  }

  private isReadable(key: string): boolean {
    return this.broken.has(key) ? false : this.read(key) !== null;
  }

  list(): SaveInfo[] {
    return this.entries().map(({ key, kind, order }) => {
      const state = this.read(key);
      return {
        key,
        kind,
        savedAt: state?.savedAt ?? order,
        prestiges: state?.progress.prestiges ?? 0,
        territories: state?.run.conquered ?? 0,
        level: state ? LEVELS[state.levelId].name : '',
        ok: state !== null,
      };
    });
  }

  open(key: string): GameState | null {
    return this.read(key);
  }

  /** Start over. The current game is kept as a backup, and every other good save goes away. */
  erase(current: GameState, now: number): void {
    this.save(current, now, 'keep');
    for (const entry of this.entries()) {
      if (entry.kind !== 'keep' && !this.broken.has(entry.key)) this.store.removeItem(entry.key);
    }
  }
}
