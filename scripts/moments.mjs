/** Saved games to look at, and how to put one into a browser. */
import { codeFor, moment } from './states.ts';
import { SaveFolder } from '../src/engine/save.ts';
import { URL_BUILT } from './browser.mjs';

/** Write a save the way the game itself does, then open the page with it. */
export async function startWith(page, state) {
  // An empty page on the same address, so no running game writes its own save in between.
  await page.route('**/blank', (route) => route.fulfill({ contentType: 'text/html', body: '<title>blank</title>' }));
  await page.goto(URL_BUILT + 'blank');
  if (state) {
    const data = new Map();
    const folder = new SaveFolder({
      get length() { return data.size; },
      key: (i) => [...data.keys()][i] ?? null,
      getItem: (k) => data.get(k) ?? null,
      setItem: (k, v) => data.set(k, v),
      removeItem: (k) => data.delete(k),
    });
    folder.save(state, state.savedAt);
    await page.evaluate((all) => {
      localStorage.clear();
      for (const [key, value] of all) localStorage.setItem(key, value);
    }, [...data]);
  }
  await page.goto(URL_BUILT);
}

const openTab = (name) => async (page) => page.getByRole('navigation').getByRole('button', { name }).click();
const EARLY = { weapons: [12, 4], conquered: 1, loot: 90 };
const MIDDLE = { weapons: [60, 52, 45, 38, 30, 22, 12, 3], conquered: 6, loot: 5e6, captains: 4, upgrades: 2 };
const LATE = {
  weapons: [210, 200, 190, 180, 170, 160, 150, 140, 130, 120, 110, 100, 90, 80, 70, 60, 45, 32, 12, 2],
  conquered: 21, loot: 4e19, captains: 16, upgrades: 4, prestiges: 8, medals: 900,
  perks: ['rockCollection', 'familyBusiness', 'loyalCaptains', 'quartermaster', 'biggerLadder'],
};

export { codeFor, moment };
export const MOMENTS = {
  start: {},
  bonked: { after: async (page) => { for (let i = 0; i < 4; i++) await page.locator('#bonk').click(); } },
  recruit: { after: async (page) => { for (let i = 0; i < 12; i++) { await page.locator('#bonk').click(); await page.waitForTimeout(80); } } },
  early: { state: () => moment(EARLY) },
  middle: { state: () => moment(MIDDLE) },
  capital: { state: () => moment({ ...MIDDLE, conquered: 7 }) },
  siege: { state: () => moment({ ...MIDDLE, conquered: 11 }), after: async (page) => { await page.locator('.siege-button').click(); await page.locator('canvas').click({ position: { x: 100, y: 120 } }); } },
  late: { state: () => moment(LATE) },
  goose: { state: () => moment({ ...LATE, drop: 'goose' }) },
  crate: { state: () => moment({ ...MIDDLE, drop: 'crate' }) },
  map: { state: () => moment(MIDDLE), after: async (page, width) => { if (width < 860) await openTab('Map')(page); } },
  legends: { state: () => moment(LATE), after: openTab('Legends') },
  legendsFirst: { state: () => moment({ ...MIDDLE, loot: 9e7 }), after: openTab('Legends') },
  retire: { state: () => moment({ ...LATE, conquered: 24 }), after: async (page) => { await openTab('Legends')(page); await page.locator('#retire').click(); } },
  collection: { state: () => moment(LATE), after: async (page) => { await openTab('More')(page); await page.getByRole('button', { name: 'Collection' }).click(); } },
  stats: { state: () => moment(LATE), after: async (page) => { await openTab('More')(page); await page.getByRole('button', { name: 'Stats' }).click(); } },
  settings: { state: () => moment(LATE), after: async (page) => { await openTab('More')(page); await page.getByRole('button', { name: 'Settings' }).click(); } },
  won: { state: () => { const state = moment({ ...LATE, conquered: 25 }); state.progress.notesDone.world = false; return state; } },
};
