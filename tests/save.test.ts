import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import { prestige } from '../src/engine/actions.ts';
import { rngFor } from '../src/engine/rng.ts';
import { fromCode, migrate, SaveFolder, toCode } from '../src/engine/save.ts';
import { SAVE_VERSION, type GameState } from '../src/engine/state.ts';
import { tick } from '../src/engine/tick.ts';
import { FakeStore, game, N } from './helpers.ts';

/** A game that has been through a bit of everything. */
function busyGame(): GameState {
  const s = game((s) => {
    s.run.earned = 8e8;
    s.run.owned = s.run.owned.map((_, i) => (i < 8 ? 30 : 0));
    s.run.conquered = 8;
  });
  prestige(s, 'egypt', rngFor(s));
  s.run.loot = 1234.5;
  s.run.conquered = 3;
  s.run.wall = 2000;
  s.run.siege = { damage: 12.5, left: 10, total: 30, bonks: 3 };
  s.run.drop = { prize: 'fever', goose: true, clicks: 1, left: 9, age: 6 };
  s.progress.unlocked = { loot: true, shop: true };
  s.progress.notesDone = { shop: true };
  return s;
}

let store: FakeStore;
let folder: SaveFolder;
beforeEach(() => {
  store = new FakeStore();
  folder = new SaveFolder(store);
});
const keys = (kind: string): string[] => [...store.data.keys()].filter((key) => key.includes(`/${kind}/`));

describe('save folder', () => {
  it('gives back exactly what was saved', () => {
    const s = busyGame();
    folder.save(s, 1000);
    expect(new SaveFolder(store).load()).toEqual({ state: s, failed: 0 });
  });

  it('works at every moment of a real game, whatever is going on', () => {
    const s = game((s) => (s.run.owned = s.run.owned.map((_, i) => (i < 7 ? 26 : 0))));
    const rng = rngFor(s);
    for (let i = 0; i < 6000; i++) {
      tick(s, 0.5, rng);
      if (i % 20 === 0) expect(fromCode(toCode(s))).toEqual(s);
    }
  });

  it('starts empty', () => {
    expect(folder.load()).toEqual({ state: null, failed: 0 });
  });

  it('keeps the last 3 autosaves and 1 prestige save', () => {
    const s = busyGame();
    for (let i = 1; i <= 9; i++) folder.save(s, i * 15_000);
    folder.save(s, 136_000, 'prestige');
    folder.save(s, 137_000, 'prestige');
    expect(keys('auto')).toHaveLength(3);
    expect(keys('prestige')).toHaveLength(1);
    s.run.loot = 77;
    folder.save(s, 150_000);
    expect(new SaveFolder(store).load().state!.run.loot).toBe(77);
  });

  it('does not let quick saves push out older ones', () => {
    const s = busyGame();
    for (const at of [15_000, 30_000, 45_000, 45_001, 45_002, 46_000]) folder.save(s, at);
    expect(keys('auto').map((key) => Number(key.split('/').at(-1)))).toEqual([15_000, 30_000, 46_000]);
    // But a brand new game still gets several copies right away.
    const young = new SaveFolder((store = new FakeStore()));
    for (const at of [1, 2, 3]) young.save(s, at);
    expect(keys('auto')).toHaveLength(3);
  });

  it('falls back when the newest save is broken, and never overwrites the broken one', () => {
    const s = busyGame();
    folder.save(s, 1000);
    s.run.loot = 2;
    folder.save(s, 16_000);
    const newest = keys('auto').at(-1)!;
    const damaged = store.data.get(newest)!.slice(0, 200);
    store.data.set(newest, damaged);

    const fresh = new SaveFolder(store);
    const result = fresh.load();
    expect(result.failed).toBe(1);
    expect(result.state!.run.loot).toBe(1234.5);
    for (let i = 3; i < 12; i++) fresh.save(result.state!, i * 15_000);
    expect(store.data.get(newest)).toBe(damaged);
    expect(keys('auto')).toHaveLength(4);
  });

  it('falls back to the prestige save when every autosave is broken', () => {
    const s = busyGame();
    folder.save(s, 1000, 'prestige');
    for (let i = 2; i < 5; i++) folder.save(s, i * 15_000);
    for (const key of keys('auto')) store.data.set(key, 'nonsense');
    const result = new SaveFolder(store).load();
    expect(result.failed).toBe(3);
    expect(result.state).not.toBeNull();
  });

  it('catches a single changed character', () => {
    folder.save(busyGame(), 1000);
    const [key] = keys('auto');
    store.data.set(key, store.data.get(key)!.replace('1234.5', '9234.5'));
    expect(new SaveFolder(store).load()).toEqual({ state: null, failed: 1 });
  });

  it('keeps every old save when the browser is full', () => {
    folder.save(busyGame(), 1000);
    store.full = true;
    expect(() => folder.save(busyGame(), 2000)).toThrow();
    expect(new SaveFolder(store).load().state).not.toBeNull();
  });

  it('still loads the newest save after the clock went backwards', () => {
    const s = busyGame();
    folder.save(s, 50_000);
    s.run.loot = 5;
    new SaveFolder(store).save(s, 100);
    const loaded = new SaveFolder(store).load().state!;
    expect(loaded.run.loot).toBe(5);
    expect(loaded.savedAt).toBe(100);
  });

  it('goes on replacing the oldest copies after the clock was set back', () => {
    const s = busyGame();
    const year = 365 * 86400_000;
    for (let i = 1; i <= 3; i++) folder.save(s, year + i * 15_000);
    for (let i = 1; i <= 5; i++) {
      s.run.loot = i;
      folder.save(s, i * 15_000);
    }
    expect(folder.list().map(({ key }) => folder.open(key)!.run.loot)).toEqual([5, 4, 3]);
  });

  it('leaves a save from a newer version alone', () => {
    const s = busyGame();
    s.version = SAVE_VERSION + 1;
    folder.save(s, 1000);
    expect(new SaveFolder(store).load()).toEqual({ state: null, failed: 1 });
    expect(keys('auto')).toHaveLength(1);
  });

  it('erases everything but one backup', () => {
    const s = busyGame();
    folder.save(s, 1000);
    folder.save(s, 1500, 'prestige');
    folder.erase(s, 2000);
    expect(new SaveFolder(store).load().state).toBeNull();
    const list = folder.list();
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ kind: 'keep', ok: true, prestiges: 1, territories: 3 });
    expect(folder.open(list[0].key)!.run.loot).toBe(1234.5);
  });
});

describe('backup codes', () => {
  it('drop a siege that has no wall in front of it, and keep a real one', () => {
    const siege = { damage: 5, left: 20, total: 60, bonks: 1 };
    const field = game((s) => { s.run.conquered = 1; s.run.siege = { ...siege }; });
    expect(fromCode(toCode(field)).run.siege).toBeNull();
    const wall = game((s) => { s.run.conquered = N.capitals[0]; s.run.siege = { ...siege }; });
    expect(fromCode(toCode(wall)).run.siege).toEqual(siege);
  });

  it('survive copy and paste, even with line breaks', () => {
    const s = busyGame();
    const code = toCode(s);
    expect(code).toMatch(/^GUY1\.[\w-]+$/);
    expect(fromCode(` ${code.slice(0, 50)}\n${code.slice(50)} \n`)).toEqual(s);
  });

  it('explain what is wrong with a bad one', () => {
    const code = toCode(busyGame());
    expect(() => fromCode('hello')).toThrow('does not look like a backup code');
    expect(() => fromCode(code.slice(0, -20))).toThrow('part of it is missing');
    expect(() => fromCode('')).toThrow();
  });
});

describe('migrate', () => {
  it('loads the version 1 file from the past', () => {
    const text = readFileSync(new URL('./fixtures/save-v1.json', import.meta.url), 'utf8');
    const s = migrate(JSON.parse(text));
    expect(s.version).toBe(SAVE_VERSION);
    expect(s.progress.medalsEarned).toBe(15);
    expect(s.progress.perks).toEqual(['rockCollection', 'familyBusiness']);
    expect(s.run).toMatchObject({ start: 'mongolia', conquered: 6 });
    tick(s, 1, rngFor(s));
    expect(s.run.loot).toBeGreaterThan(0);
  });

  it('fills in fields that were added later', () => {
    const raw = JSON.parse(JSON.stringify(busyGame()));
    delete raw.settings.bonkWords;
    delete raw.stats.geeseCaught;
    raw.run.owned.length = 10;
    const s = migrate(raw);
    expect(s.settings.bonkWords).toBe(true);
    expect(s.stats.geeseCaught).toBe(0);
    expect(s.run.owned).toHaveLength(20);
  });

  it('refuses saves it can not trust', () => {
    const broken = (change: (raw: Record<string, any>) => void) => () => {
      const raw = JSON.parse(JSON.stringify(busyGame()));
      change(raw);
      return migrate(raw);
    };
    expect(broken((raw) => (raw.run.loot = null))).toThrow();
    expect(broken((raw) => (raw.run.loot = -5))).toThrow();
    expect(broken((raw) => (raw.run.conquered = 99))).toThrow();
    expect(broken((raw) => (raw.run.owned[2] = 'lots'))).toThrow();
    expect(broken((raw) => delete raw.version)).toThrow();
    expect(broken((raw) => (raw.levelId = 'atlantis'))).toThrow();
    expect(() => migrate(null)).toThrow();
  });

  it('closes what a level does not have', () => {
    const s = game((x) => { x.progress.unlocked.research = x.progress.unlocked.relics = x.progress.unlocked.map = true; });
    const { unlocked } = fromCode(toCode(s)).progress;
    expect([unlocked.research, unlocked.relics, unlocked.map]).toEqual([undefined, undefined, true]);
  });
});

describe('a save from before the big cleanup', () => {
  it('loads with everything that still exists, and forgets the rest', () => {
    const state = game();
    state.run.loot = 1234;
    state.run.owned[0] = 60;
    state.progress.medalsEarned = 7;
    state.garage.scrap = 9;
    const old = JSON.parse(JSON.stringify(state));
    Object.assign(old.run, { dare: 'quick', letter: 'statueNose', souvenirs: ['boots'], chanceLeft: 4, chanceIn: 12 });
    Object.assign(old.stats, { headlinesSkipped: 50, chancesHit: 3, lunches: 2, letters: 4 });
    Object.assign(old.progress, { trail: [5], stuck: [1] });
    old.stickers = ['star'];
    old.achievements = ['geologist', 'newsHound', 'penPal'];
    const loaded = fromCode(toCode(old));
    expect(loaded.run.loot).toBe(1234);
    expect(loaded.run.owned[0]).toBe(60);
    expect(loaded.progress.medalsEarned).toBe(7);
    expect(loaded.garage.scrap).toBe(9);
    expect(loaded.achievements).toContain('geologist');
    expect(loaded).not.toHaveProperty('stickers');
    expect(loaded.run).not.toHaveProperty('dare');
  });
});
