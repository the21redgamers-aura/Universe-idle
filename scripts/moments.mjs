/** Saved games to look at, and how to put one into a browser. */
import { codeFor, moment } from './states.ts';
import { arriveAtTarget, ruleNotebook } from '../src/engine/actions.ts';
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

const SPACE = { level: 'solar', weapons: [60, 45, 30, 15, 4], conquered: 5, loot: 5e5, captains: 3, upgrades: 2 };
const SPACE_LATE = { level: 'solar', weapons: [160, 150, 130, 110, 90, 70, 50, 32, 14, 3], conquered: 9, loot: 4e10, captains: 8, upgrades: 4, prestiges: 4, medals: 300, perks: ['moonRocks', 'spaceBusiness', 'autoDefend'] };

const GALAXY = { level: 'galaxy', weapons: [70, 55, 40, 28, 14, 4], conquered: 5, loot: 5e6, captains: 4, upgrades: 2 };
const GALAXY_LATE = { level: 'galaxy', weapons: [160, 150, 130, 110, 90, 70, 50, 32, 14, 3], conquered: 9, loot: 4e11, captains: 8, upgrades: 4, prestiges: 4, medals: 300, perks: ['starterSwarm', 'grant', 'galacticBusiness', 'shoppingOctopus'] };

const UNIVERSE = { level: 'universe', weapons: [75, 60, 45, 30, 16, 5], conquered: 5, loot: 5e6, captains: 4, upgrades: 2 };
const UNIVERSE_LATE = { level: 'universe', weapons: [160, 150, 130, 110, 90, 70, 50, 32, 14, 3], conquered: 9, loot: 4e11, captains: 8, upgrades: 4, prestiges: 4, medals: 300, perks: ['pebbleHandful', 'universalBusiness', 'fourthPocket', 'robotButler'] };

const MULTIVERSE = { level: 'multiverse', weapons: [75, 60, 45, 30, 16, 5], conquered: 5, loot: 5e6, captains: 4, upgrades: 2 };
const MULTIVERSE_LATE = { level: 'multiverse', weapons: [160, 150, 130, 110, 90, 70, 50, 32, 14, 3], conquered: 9, loot: 4e11, captains: 8, upgrades: 4, prestiges: 4, medals: 300, perks: ['paperStack', 'everyFamily', 'muscleMemory', 'ghostwriter'] };

export { codeFor, moment };
export const MOMENTS = {
  start: {},
  bonked: { after: async (page) => { for (let i = 0; i < 4; i++) await page.locator('#bonk').click(); } },
  recruit: { after: async (page) => { for (let i = 0; i < 12; i++) { await page.locator('#bonk').click(); await page.waitForTimeout(80); } } },
  early: { state: () => moment(EARLY) },
  middle: { state: () => moment(MIDDLE) },
  capital: { state: () => moment({ ...MIDDLE, conquered: 7 }) },
  siege: { state: () => moment({ ...MIDDLE, conquered: 11 }), after: async (page) => { await page.locator('.siege-button').click(); await page.locator('.battlefield').click({ position: { x: 100, y: 120 } }); } },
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
  telescope: { state: () => moment({ ...LATE, conquered: 25 }) },
  space: { state: () => moment({ level: 'solar' }) },
  spaceMiddle: { state: () => moment(SPACE) },
  spaceLate: { state: () => moment(SPACE_LATE) },
  spaceSiege: { state: () => { const state = moment({ ...SPACE_LATE, prestiges: 1, medals: 12, perks: [], weapons: [60, 45, 30, 20, 6], conquered: 7 }); state.settings.autoSiege = false; return state; }, after: async (page) => { await page.locator('.siege-button').click(); } },
  scout: { state: () => moment({ ...SPACE, conquered: 2, scout: true }) },
  landing: { state: () => moment({ ...SPACE, landingLeft: 24 }) },
  lost: { state: () => moment({ ...SPACE, lost: true }) },
  spaceLegends: { state: () => moment(SPACE_LATE), after: openTab('Legends') },
  spaceRetire: { state: () => moment({ ...SPACE_LATE, conquered: 10 }), after: async (page) => { await openTab('Legends')(page); await page.locator('#retire').click(); } },
  spaceHelp: { state: () => moment(SPACE_LATE), after: openTab('More') },
  whereTo: { state: () => moment(SPACE), after: async (page) => page.locator('.elsewhere').click() },
  spaceWon: { state: () => { const state = moment({ ...SPACE_LATE, conquered: 12 }); state.progress.notesDone.world = false; return state; } },
  galaxy: { state: () => moment({ level: 'galaxy' }) },
  galaxyMiddle: { state: () => moment(GALAXY) },
  galaxyLate: { state: () => moment(GALAXY_LATE) },
  galaxySiege: { state: () => { const state = moment({ ...GALAXY, conquered: 7 }); state.settings.autoSiege = false; return state; }, after: async (page) => { await page.locator('.siege-button').click(); } },
  galaxyBoss: { state: () => { const state = moment({ ...GALAXY_LATE, conquered: 11 }); state.settings.autoSiege = false; return state; }, after: async (page) => { await page.locator('.siege-button').click(); } },
  galaxyFriends: { state: () => moment(GALAXY), after: openTab('Friends') },
  galaxyLegends: { state: () => moment(GALAXY_LATE), after: openTab('Legends') },
  galaxyWon: { state: () => { const state = moment({ ...GALAXY_LATE, conquered: 12 }); state.progress.notesDone.world = false; return state; } },
  universe: { state: () => moment({ level: 'universe' }) },
  universeMiddle: { state: () => moment(UNIVERSE) },
  universeLate: { state: () => moment(UNIVERSE_LATE) },
  universeSiege: { state: () => { const state = moment({ ...UNIVERSE, conquered: 7 }); state.settings.autoSiege = false; return state; }, after: async (page) => { await page.locator('.siege-button').click(); } },
  universeBoss: { state: () => { const state = moment({ ...UNIVERSE_LATE, conquered: 11 }); state.settings.autoSiege = false; return state; }, after: async (page) => { await page.locator('.siege-button').click(); } },
  universeRelics: { state: () => moment(UNIVERSE_LATE), after: openTab('Relics') },
  universeLegends: { state: () => moment(UNIVERSE_LATE), after: openTab('Legends') },
  universeWon: { state: () => { const state = moment({ ...UNIVERSE_LATE, conquered: 12 }); state.progress.notesDone.world = false; return state; } },
  multiverse: { state: () => moment({ level: 'multiverse' }) },
  multiverseMiddle: { state: () => moment(MULTIVERSE) },
  multiverseLate: { state: () => moment(MULTIVERSE_LATE) },
  multiverseSiege: { state: () => { const state = moment({ ...MULTIVERSE, conquered: 7 }); state.settings.autoSiege = false; return state; }, after: async (page) => { await page.locator('.siege-button').click(); } },
  multiverseBoss: { state: () => { const state = moment({ ...MULTIVERSE_LATE, conquered: 11 }); state.settings.autoSiege = false; return state; }, after: async (page) => { await page.locator('.siege-button').click(); } },
  deepPage: { state: () => { const state = moment({ ...MULTIVERSE_LATE, conquered: 12 }); ruleNotebook(state); state.run.conquered = 82; state.progress.recordTerritories = 84; state.progress.medalsEarned = 3e14; state.run.owned = state.run.owned.map((n) => n + 520); state.run.loot = 2.4e55; arriveAtTarget(state); return state; }, after: openTab('Old Guys') },
  unrest: { state: () => moment({ ...LATE, unrest: 60 }) },
  protest: { state: () => moment({ ...LATE, unrest: 100 }) },
  crush: { state: () => moment({ ...LATE, unrest: 100 }), after: async (page) => { await page.waitForTimeout(300); await page.getByRole('button', { name: 'Bonk it out' }).click(); await page.waitForTimeout(1200); } },
  roads: { state: () => moment({ ...LATE, conquered: 20 }) },
  roadsCapital: { state: () => moment({ ...LATE, conquered: 19 }) },
  challenges: { state: () => moment({ ...LATE, trophies: ['rockBottom', 'noCaptains'] }), after: openTab('Challenges') },
  challengeOn: { state: () => moment({ ...LATE, trophies: ['noCaptains'], challenge: 'rockBottom' }), after: openTab('Challenges') },
  pacifist: { state: () => moment({ ...LATE, challenge: 'pacifist' }) },
  autoRetire: { state: () => moment({ ...LATE, trophies: ['gooseGovernment', 'pacifist'] }), after: openTab('Legends') },
  multiverseGuys: { state: () => moment(MULTIVERSE_LATE), after: openTab('Old Guys') },
  multiverseLegends: { state: () => moment(MULTIVERSE_LATE), after: openTab('Legends') },
  multiverseWon: { state: () => { const state = moment({ ...MULTIVERSE_LATE, conquered: 12 }); state.progress.notesDone.world = false; return state; } },
  multiverseDone: { state: () => moment({ ...MULTIVERSE_LATE, conquered: 12 }) },
  choices: { state: () => moment({ ...MULTIVERSE_LATE, conquered: 12 }), after: async (page) => { await page.getByRole('button', { name: 'Your pencil' }).click(); } },
  turnPage: { state: () => moment({ ...MULTIVERSE_LATE, conquered: 12 }), after: async (page) => { await page.getByRole('button', { name: 'Your pencil' }).click(); await page.locator('#ending-turn').click(); } },
  endless: { state: () => { const state = moment({ ...MULTIVERSE_LATE, conquered: 12 }); ruleNotebook(state); state.run.conquered = 16; arriveAtTarget(state); return state; } },
  purple: { state: () => { const state = moment(MIDDLE); state.pages = 1; state.pen = 'purple'; return state; }, after: async (page) => { await openTab('More')(page); await page.getByRole('button', { name: 'Settings' }).click(); } },
  won: { state: () => { const state = moment({ ...LATE, conquered: 25 }); state.progress.notesDone.world = false; return state; } },
};
