import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Game } from '../src/game.ts';
import { SaveFolder } from '../src/engine/save.ts';
import { FakeStore } from './helpers.ts';

/** Two pages of one browser. Nobody passes on storage events, like for a page that sleeps in the history. */
let store: FakeStore;
beforeEach(() => {
  store = new FakeStore();
  const quiet = { addEventListener: () => {}, hidden: false };
  vi.stubGlobal('localStorage', store);
  vi.stubGlobal('document', quiet);
  vi.stubGlobal('window', quiet);
});
afterEach(() => vi.unstubAllGlobals());

describe('two tabs', () => {
  it('an old page that wakes up never saves over the tab that played on', () => {
    const old = new Game();
    old.state.run.loot = 5;
    expect(old.save()).toBe(true);
    const next = new Game();
    next.state.run.loot = 9000;
    expect(next.save()).toBe(true);
    expect(old.save()).toBe(false);
    expect(old.handedOver).toBe(true);
    expect(new SaveFolder(store).load().state!.run.loot).toBe(9000);
    expect(next.save()).toBe(true);
  });

  it('starting over takes off a hat that nobody earned yet', () => {
    const game = new Game();
    game.state.hats = ['pot'];
    game.state.settings.hat = 'pot';
    game.state.settings.dark = true;
    expect(game.erase()).toBe(true);
    expect(game.state.settings).toMatchObject({ hat: '', dark: true });
  });
});
