/** Uses the built game like a careful player would, and fails loudly when something is off: node scripts/check.mjs [part of a name] */
import { DARES } from '../src/data/dares.ts';
import { resolve } from 'node:path';
import { openChrome, servePreview, URL_BUILT, watchErrors } from './browser.mjs';
import { EARTH } from '../src/data/levels/earth.ts';
import { codeFor, moment, MOMENTS, startWith } from './moments.mjs';
import { TRAINING } from '../src/data/training.ts';

const EARLY = { weapons: [12, 4], conquered: 1, loot: 2000 };
const MIDDLE = { weapons: [60, 52, 45, 38, 30, 22, 12, 3], conquered: 6, loot: 5e6, captains: 4, upgrades: 2 };
const LATE = {
  weapons: [210, 200, 190, 180, 170, 160, 150, 140, 130, 120, 110, 100, 90, 80, 70, 60, 45, 32, 12, 2], conquered: 21, loot: 4e19,
  captains: 16, upgrades: 4, prestiges: 8, medals: 900, perks: ['rockCollection', 'loyalCaptains'],
};
const GALAXY = { level: 'galaxy', weapons: [70, 55, 40, 28, 14, 4], conquered: 5, loot: 5e6, captains: 4, upgrades: 2 };
const MULTIVERSE = { level: 'multiverse', weapons: [75, 60, 45, 30, 16, 5], conquered: 5, loot: 5e6, captains: 4, upgrades: 2 };
const MULTIVERSE_DONE = { level: 'multiverse', weapons: [160, 150, 130, 110, 90, 70, 50, 32, 14, 3], conquered: 12, loot: 4e11, captains: 8, upgrades: 4, prestiges: 4, medals: 300, perks: ['paperStack', 'muscleMemory'] };
const UNIVERSE = { level: 'universe', weapons: [75, 60, 45, 30, 16, 5], conquered: 5, loot: 5e6, captains: 4, upgrades: 2 };
const SPACE = { level: 'solar', weapons: [60, 45, 30, 15, 4], conquered: 5, loot: 5e5, captains: 3, upgrades: 2 };
const WIDE = { viewport: { width: 1366, height: 768 } };
const PHONE = { viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true };

const is = (value, message) => {
  if (!value) throw new Error(message);
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
/** The game exactly as it is now, read back from its own newest save. */
/** How full the bar of the current place is, 0 to 1. */
const barLeft = (page) => page.evaluate(() => document.querySelector('.target .bar-fill').getBoundingClientRect().width / document.querySelector('.target .bar').getBoundingClientRect().width);
const saved = (page) => page.evaluate(() => {
  document.dispatchEvent(new Event('visibilitychange'));
  const keys = Object.keys(localStorage).filter((k) => /\/(auto|prestige)\/\d+$/.test(k)).sort((a, b) => Number(b.split('/').pop()) - Number(a.split('/').pop()));
  const text = localStorage.getItem(keys[0]);
  return JSON.parse(text.slice(text.indexOf(':') + 1));
});
const hideThen = async (page) => { // Saving happens when the tab is hidden, so pretend it is for a moment.
  await page.evaluate(() => Object.defineProperty(document, 'hidden', { value: true, configurable: true }));
  const state = await saved(page);
  await page.evaluate(() => delete document.hidden);
  return state;
};
const tab = (page, name) => page.getByRole('navigation').getByRole('button', { name }).click();
const settings = async (page) => {
  await tab(page, 'More');
  await page.getByRole('button', { name: 'Settings' }).click();
};

const CHECKS = {
  'keyboard only: bonk, recruit, open a card': [WIDE, null, async (page) => {
    is((await page.locator('.page').innerText()).trim() === 'Bonk.', 'the first page shows more than the button');
    for (let i = 0; i < 12; i++) { await page.keyboard.press('Space'); await wait(75); }
    await page.waitForSelector('.has-shop');
    await page.keyboard.press('Tab');
    for (let i = 0; i < 12 && !(await page.locator('#buy-0').evaluate((e) => e === document.activeElement)); i++) await page.keyboard.press('Tab');
    is(await page.locator('#card').isVisible(), 'focusing the buy button shows no card');
    is((await page.locator('#buy-0').evaluate((e) => getComputedStyle(e).outlineStyle)) === 'solid', 'no focus ring');
    await page.keyboard.press('Space');
    await wait(150);
    is(/^2 owned/.test(await page.locator('.owned').first().innerText()), 'Space on a focused button did not press it');
  }],
  'after a mouse click Space still bonks': [WIDE, EARLY, async (page) => {
    await page.locator('#buy-0').click();
    const before = await hideThen(page);
    await page.keyboard.press('Space');
    await wait(150);
    const after = await hideThen(page);
    is(after.stats.bonks === before.stats.bonks + 1, 'Space did not bonk');
    is(after.run.owned[0] === before.run.owned[0], 'Space bought something');
  }],
  'holding bonks 5 times a second, 15 at most': [WIDE, EARLY, async (page) => {
    const before = await hideThen(page);
    await page.mouse.move(300, 300);
    await page.mouse.down();
    await wait(2000);
    await page.mouse.up();
    const held = (await hideThen(page)).stats.bonks - before.stats.bonks;
    is(held >= 9 && held <= 12, `held for 2 seconds: ${held} bonks`);
    await wait(1100);
    const start = await hideThen(page);
    await page.evaluate(() => { for (let i = 0; i < 60; i++) for (const type of ['keydown', 'keyup']) window.dispatchEvent(new KeyboardEvent(type, { key: ' ' })); });
    is((await hideThen(page)).stats.bonks - start.stats.bonks === 15, 'more than 15 bonks in a second');
  }],
  'hold to buy, and buy amounts': [WIDE, { ...EARLY, loot: 1e6 }, async (page) => {
    const box = await page.locator('#buy-0').boundingBox();
    await page.mouse.move(box.x + 20, box.y + 20);
    await page.mouse.down();
    await wait(1500);
    await page.mouse.up();
    await wait(150);
    const many = (await hideThen(page)).run.owned[0];
    is(many > 18, `holding bought only up to ${many}`);
    await wait(300);
    is((await hideThen(page)).run.owned[0] === many, 'it kept buying after letting go');
    await page.getByRole('button', { name: 'To next upgrade' }).click();
    await page.locator('#buy-1').click();
    await wait(150);
    is((await hideThen(page)).run.owned[1] === 10, '"To next upgrade" did not buy up to 10');
    // Max is there from the start (asked for by the player).
    await page.getByRole('button', { name: 'Max', exact: true }).click();
    await page.locator('#buy-1').click();
    await wait(150);
    is((await hideThen(page)).run.owned[1] > 12, 'Max did not buy as many as it could');
  }],
  'a bought upgrade leaves at once, and a stray double click buys only one': [WIDE, { ...MIDDLE, loot: 6e6 }, async (page) => {
    const chips = page.locator('.offer:not(.gone)');
    const first = await chips.nth(0).getAttribute('id');
    const second = await chips.nth(1).getAttribute('id');
    const at = await chips.nth(1).boundingBox();
    await page.mouse.move(400, 100);
    await chips.nth(0).hover();
    is(/2x stronger.*One bonk/s.test(await page.locator('#card').innerText()), 'the card has no real numbers');
    const owned = (await hideThen(page)).run;
    await page.mouse.down(); await page.mouse.up(); await wait(60); await page.mouse.down(); await page.mouse.up();
    await wait(450);
    const after = (await hideThen(page)).run;
    is(after.bonkUpgrades === owned.bonkUpgrades + 1 && after.armyUpgrades === owned.armyUpgrades, 'a double click bought something else too');
    is((await page.locator(`#${first}`).count()) === 0, 'the gap did not close');
    const now = await page.locator(`#${second}`).boundingBox();
    is(now.x < at.x - 40, 'the next upgrade did not move up');
    await tab(page, 'More');
    await page.getByRole('button', { name: 'Collection' }).click();
    is((await page.locator('.collection li').first().innerText()).startsWith('Firm Grip'), 'Firm Grip is not in the Collection');
  }],
  'by finger: a tap opens a card, its button buys': [PHONE, { ...MIDDLE, loot: 6e6 }, async (page) => {
    await page.locator('.offer').first().tap();
    is(await page.locator('.card.sheet').isVisible(), 'no card');
    is((await hideThen(page)).run.bonkUpgrades === 0, 'the first tap already bought it');
    await page.locator('.card-action').tap();
    await wait(200);
    is((await hideThen(page)).run.bonkUpgrades === 1, 'the Buy button did nothing');
    await page.locator('.weapon-about').first().tap();
    is(/It's a rock/.test(await page.locator('#card').innerText()), 'no weapon card');
    await page.locator('.card-close').tap();
    is(!(await page.locator('#card').isVisible()), 'the card does not close');
  }],
  'captain switches': [WIDE, MIDDLE, async (page) => {
    await page.locator('.captain').first().click();
    await page.getByRole('button', { name: 'Captains: on' }).click();
    const state = await hideThen(page);
    is(state.run.captainOn[0] === false && state.settings.captainsOn === false, 'the switches did nothing');
  }],
  'losing a siege costs nothing': [WIDE, { weapons: [60, 40, 10, 2], conquered: 7, loot: 10 }, async (page) => {
    is(/Your army can do [\d.]+% alone/.test(await page.locator('.siege-estimate').innerText()), 'no honest estimate');
    const before = await hideThen(page);
    await page.locator('.siege-button').click();
    await wait(300);
    is(!(await page.locator('.siege-button').isVisible()), 'the siege button is still there');
    await page.waitForSelector('.message.bad', { timeout: 32_000 });
    is(/lost/i.test(await page.locator('.message.bad').innerText()), 'it does not say how close it was');
    const after = await hideThen(page);
    is(after.stats.siegesLost === 1 && after.run.loot > before.run.loot && after.run.conquered === 7, 'losing took something');
  }],
  'winning a siege by hitting the weak spot': [WIDE, () => { const s = moment({ weapons: [60, 20], conquered: 3, loot: 0 }); s.progress.notesDone.siege = false; return s; }, async (page) => {
    is(/press Siege!/.test(await page.locator('.note').innerText()), 'the first capital explains nothing');
    await page.locator('.siege-button').click();
    // Press every letter. Only the one on the glowing spot counts.
    await page.evaluate(() => (window.keys = setInterval(() => {
      for (const key of 'fjdkslag') window.dispatchEvent(new KeyboardEvent('keydown', { key }));
    }, 90)));
    await page.waitForSelector('#land-france.taken', { timeout: 25_000 });
    await page.evaluate(() => clearInterval(window.keys));
    const { stats } = await hideThen(page);
    is(stats.siegesWon === 1, 'the win was not counted');
  }],
  'open spots during a long wait': [WIDE, () => { const s = moment({ weapons: [60, 52, 45, 38, 12], conquered: 6, captains: 2, loot: 10 }); s.run.chanceIn = 1; return s; }, async (page) => {
    await wait(1800);
    for (const key of 'fjdkslag') await page.keyboard.press(key);
    await wait(200);
    const state = await hideThen(page);
    is(state.stats.chancesHit === 1, `hit ${state.stats.chancesHit} open spots instead of 1`);
    const share = state.run.territoryDamage / EARTH.numbers.territoryHealth[6];
    is(share > 0.04 && share < 0.06, `the hit and 2 seconds of army took ${share} instead of a bit over 4%`);
  }],
  'the end of Earth waits for its button': [WIDE, () => { const s = moment({ ...LATE, conquered: 25 }); s.progress.notesDone.world = false; return s; }, async (page) => {
    const dialog = page.locator('.dialog');
    await dialog.waitFor();
    for (const key of ['Space', 'Enter', 'Escape']) await page.keyboard.press(key);
    await wait(2300);
    await page.keyboard.press('Escape');
    is(/is yours!/.test(await dialog.innerText()), 'the ending was closed by accident');
    await page.getByRole('button', { name: 'I own the world' }).click();
    is(await dialog.count() === 0, 'the button does not close it');
    // Weapons that do nothing anymore can be folded away.
    const cards = () => page.locator('.weapon:visible').count();
    const all = await cards();
    await page.getByRole('button', { name: /^Hide \d+ old weapons/ }).click();
    is(await cards() < all, 'old weapons are still there');
    await page.getByRole('button', { name: /^Show \d+ old weapons/ }).click();
    is(await cards() === all, 'old weapons did not come back');
  }],
  'supply drops by mouse and by key': [WIDE, { ...MIDDLE, drop: 'goose' }, async (page) => {
    for (let i = 0; i < 3; i++) { await page.keyboard.press('c'); await wait(80); }
    const state = await hideThen(page);
    is(state.stats.geeseCaught === 1, 'three presses of C did not catch the goose');
  }],
  'Big Red Button': [WIDE, LATE, async (page) => {
    await page.locator('.red-button').click();
    await wait(200);
    const state = await hideThen(page);
    is(state.run.conquered === 22 && state.run.nukeCooldown > 590, 'the Big Red Button did nothing');
    // An achievement may get the word first.
    await page.waitForFunction(() => /yours!/.test(document.querySelector('.messages').innerText), null, { timeout: 6000 }).catch(() => is(false, 'no capture line'));
  }],
  'the tutorial shows one lesson at a time, points at it, and can be replayed': [WIDE, null, async (page) => {
    for (let i = 0; i < 12; i++) { await page.keyboard.press('Space'); await wait(75); }
    const note = page.locator('.note');
    is(/Click Recruit/.test(await note.innerText()), `the first lesson says: ${await note.innerText()}`);
    const [spot, buy] = [await page.locator('.spot').boundingBox(), await page.locator('#buy-0').boundingBox()];
    is(Math.abs(spot.x + spot.width / 2 - buy.x - buy.width / 2) < 4 && Math.abs(spot.y + spot.height / 2 - buy.y - buy.height / 2) < 4, 'the marker is not on the Recruit button');
    await page.locator('#buy-0').click();
    await wait(200);
    is(!(await note.isVisible()), 'the lesson is still there after doing it');
    await tab(page, 'More');
    await page.getByRole('button', { name: 'How to play' }).click();
    const help = await page.locator('.help').innerText();
    is(/Recruiting/.test(help) && !/Retiring|Captains/.test(help), 'How to play misses something, or gives a surprise away');
    await page.getByRole('button', { name: 'Show me the tutorial again' }).click();
    await wait(200);
    await settings(page);
    await page.getByRole('button', { name: /^Tutorial/ }).click();
    await wait(200);
    is(!(await note.isVisible()) && !(await page.locator('.spot').isVisible()), 'the tutorial can not be switched off');
  }],
  'time in a background tab is not lost when it is closed': [WIDE, MIDDLE, async (page) => {
    const before = await hideThen(page);
    // Three hours pass in a hidden tab, and then the tab closes.
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { value: true, configurable: true });
      window.requestAnimationFrame = () => 0;
      const real = Date.now.bind(Date);
      setTimeout(() => { Date.now = () => real() + 3 * 3600 * 1000; window.dispatchEvent(new Event('pagehide')); window.closed3h = true; }, 300);
    });
    await page.waitForFunction(() => window.closed3h, null, { polling: 100 });
    const after = await page.evaluate(() => {
      const keys = Object.keys(localStorage).filter((k) => /\/auto\/\d+$/.test(k)).sort((a, b) => Number(b.split('/').pop()) - Number(a.split('/').pop()));
      const text = localStorage.getItem(keys[0]);
      return JSON.parse(text.slice(text.indexOf(':') + 1));
    });
    is(after.savedAt - before.savedAt < 60_000, `the save claims ${Math.round((after.savedAt - before.savedAt) / 60000)} minutes were played`);
  }],
  'a full browser never costs the old game': [WIDE, LATE, async (page) => {
    await settings(page);
    await page.evaluate(() => { for (let size = 1 << 20; size > 0; size >>= 1) for (;;) try { localStorage.setItem(`junk${Math.random()}`, 'x'.repeat(size)); } catch { break; } });
    await page.getByRole('button', { name: 'Restore from a code' }).click();
    await page.locator('.code').fill(codeFor(EARLY));
    await page.getByRole('button', { name: 'Check it' }).click();
    await page.getByRole('button', { name: 'Restore it' }).click();
    is(/no room for a backup/.test(await page.locator('.dialog').innerText()), 'it swapped the game without a backup');
    await page.getByRole('button', { name: 'Keep my game' }).click();
    await page.getByRole('button', { name: 'Erase everything' }).click();
    await page.locator('.erase-word').fill('ERASE');
    await page.getByRole('button', { name: 'Erase', exact: true }).click();
    is(/Nothing was erased/.test(await page.locator('.dialog').innerText()), 'Erase says nothing');
  }],
  'Recruit buttons stay put while you use them': [WIDE, null, async (page) => {
    for (let i = 0; i < 12; i++) { await page.keyboard.press('Space'); await wait(75); }
    const top = () => page.locator('#buy-0').evaluate((e) => e.getBoundingClientRect().top);
    const before = await top();
    const spot = await page.locator('#buy-0').boundingBox();
    for (let i = 0; i < 90; i++) {
      // Like a real finger: always the same spot, also when there is not enough loot yet.
      await page.mouse.click(spot.x + 40, spot.y + 30);
      await page.keyboard.press('Space');
      await wait(75);
      const moved = (await top()) - before;
      is(Math.abs(moved) < 1, `the Recruit button jumped ${moved}px after ${i + 1} presses`);
    }
    await page.mouse.move(300, 400);
    await wait(2200);
    is(await page.locator('.offers-box').isVisible(), 'the upgrades never came');
  }],
  'the first retirement plays a scene that can be skipped, and hangs a portrait': [WIDE, { weapons: [120, 110, 100, 90, 70, 50], conquered: 8, loot: 1e9 }, async (page) => {
    await tab(page, 'Legends');
    await page.locator('#retire').click();
    await page.getByRole('button', { name: 'Retire', exact: true }).click();
    await wait(1500);
    is(/walks into the sunset/.test(await page.locator('.scene-text').innerText()), 'no scene');
    await wait(3300);
    is(/Guy II picks up a rock/.test(await page.locator('.scene-text').innerText()), 'the kid never came');
    await page.keyboard.press('Space');
    await wait(150);
    is((await page.locator('.scene').count()) === 0, 'Space does not skip the scene');
    await tab(page, 'Legends');
    const wall = await page.locator('.family').innerText();
    is(/Guy II\s+Working on it/.test(wall) && /Guy\s+Took 8/.test(wall), `the family wall says: ${wall}`);
    is((await hideThen(page)).stats.bonks === 321, 'skipping the scene bonked');
  }],
  'the news changes with a click and never moves the page': [WIDE, MIDDLE, async (page) => {
    const news = page.locator('.news');
    const seen = new Set();
    for (let i = 0; i < 15; i++) {
      seen.add(await page.locator('.news-text').innerText());
      const box = await news.boundingBox();
      is(box.y + box.height <= 769, 'the news is below the page');
      await news.click();
      await wait(40);
    }
    is(seen.size > 10, `only ${seen.size} different headlines in 15`);
  }],
  'War Report after a break': [WIDE, () => { const s = moment(MIDDLE); s.savedAt -= 2 * 3600 * 1000; return s; }, async (page) => {
    const text = await page.locator('.dialog').innerText();
    is(/War Report/.test(text) && /away for 2h 00m/.test(text) && /Loot earned/.test(text), `odd report: ${text}`);
    is((await page.locator('.quote').count()) >= 2, 'fewer than 2 lines');
    await page.keyboard.press('Escape');
    is(!(await page.locator('.dialog').isVisible()), 'Escape does not close it');
  }],
  'no War Report after a short break': [WIDE, () => { const s = moment(MIDDLE); s.savedAt -= 30_000; return s; }, async (page) => {
    is(!(await page.locator('.dialog').isVisible()), 'a report after 30 seconds');
  }],
  'backup code: copy, erase, restore': [WIDE, LATE, async (page) => {
    await settings(page);
    await page.getByRole('button', { name: 'Copy a backup code' }).click();
    const code = await page.locator('.code').inputValue();
    is(code.startsWith('GUY1.'), 'no code');
    await page.getByRole('button', { name: 'Copy it' }).click();
    await page.waitForFunction(() => /Copied/.test(document.querySelector('.result').textContent));
    await page.getByRole('button', { name: 'Done' }).click();

    await page.getByRole('button', { name: 'Erase everything' }).click();
    await page.getByRole('button', { name: 'Erase', exact: true }).click();
    is(/Type the word/.test(await page.locator('.result').innerText()), 'erased without the word');
    await page.locator('.erase-word').fill('ERASE');
    await page.getByRole('button', { name: 'Erase', exact: true }).click();
    await wait(300);
    is((await page.locator('.page').innerText()).trim() === 'Bonk.', 'not back at the first page');
    await page.reload();
    await wait(300);
    is((await page.locator('.page').innerText()).trim() === 'Bonk.', 'the old game came back after erasing');

    for (let i = 0; i < 12; i++) { await page.keyboard.press('Space'); await wait(75); }
    await settings(page);
    await page.getByRole('button', { name: 'See saves' }).click();
    is(/Kept from before/.test(await page.locator('.saves').innerText()), 'erasing kept no backup');
    await page.getByRole('button', { name: 'Close', exact: true }).last().click();
    await page.getByRole('button', { name: 'Restore from a code' }).click();
    await page.locator('.code').fill(code.slice(0, -40));
    await page.getByRole('button', { name: 'Check it' }).click();
    is(/does not work/.test(await page.locator('.result').innerText()), 'a cut off code was accepted');
    await page.locator('.code').fill(code);
    await page.getByRole('button', { name: 'Check it' }).click();
    await page.getByRole('button', { name: 'Restore it' }).click();
    await wait(300);
    is((await hideThen(page)).progress.prestiges === 8, 'the code did not bring the game back');
  }],
  'open an older save from the list': [WIDE, MIDDLE, async (page) => {
    await settings(page);
    await page.getByRole('button', { name: 'See saves' }).click();
    await page.locator('.saves button').first().click();
    is(/kept as a backup/.test(await page.locator('.dialog').innerText()), 'it does not ask first');
    await page.getByRole('button', { name: 'Restore it' }).click();
    await wait(200);
    is((await page.evaluate(() => Object.keys(localStorage).filter((k) => k.includes('/keep/')).length)) === 1, 'the old game was not kept');
  }],
  'a damaged save falls back and says so': [WIDE, MIDDLE, async (page) => {
    await page.evaluate(() => localStorage.setItem(`one-guy-one-rock/auto/${Date.now() + 1e6}`, 'zz:{"version":1,"run":'));
    // Leave without saving, the way a crash would.
    await page.evaluate(() => (Storage.prototype.setItem = () => { throw new Error('off'); }));
    await page.reload();
    await wait(300);
    is(/damaged/.test(await page.locator('.banner').innerText()), 'it does not say anything');
    is((await page.evaluate(() => Object.values(localStorage).filter((v) => v.startsWith('zz:')).length)) === 1, 'the damaged save was touched');
    is((await hideThen(page)).run.owned[0] >= 60, 'the older save did not load');
  }],
  'blocked storage is said out loud, and the game still runs': [WIDE, null, async (page) => {
    is(/blocking saves/.test(await page.locator('.banner').innerText()), 'no warning');
    await page.locator('#bonk').click();
    await wait(200);
    is(await page.locator('.top-loot').isVisible(), 'it does not play');
  }, { init: () => Object.defineProperty(window, 'localStorage', { get() { throw new Error('denied'); } }) }],
  'a second tab takes over': [WIDE, MIDDLE, async (page, context) => {
    const other = await context.newPage();
    await other.goto(URL_BUILT);
    await wait(400);
    is(/another tab/.test(await page.locator('.handed-over').innerText()), 'the first tab keeps playing');
    await other.close();
    await page.getByRole('button', { name: 'Play here instead' }).click();
    await wait(400);
    is((await page.locator('.handed-over').count()) === 0 && (await page.locator('.weapon').count()) > 5, 'can not play on');
  }],
  'reduced motion stops everything that moves': [WIDE, LATE, async (page) => {
    is(await page.evaluate(() => document.getAnimations().length === 0), 'something is still animated');
  }, { context: { reducedMotion: 'reduce' } }],
  'settings do what they say': [WIDE, LATE, async (page) => {
    await settings(page);
    await page.getByRole('button', { name: '1.23e6' }).click();
    is(/e\d+/.test(await page.locator('.big-number').innerText()), 'number style did not change');
    for (const name of ['Sound', 'Reduced motion', 'Screen shake', 'Bonk words', 'Auto-siege']) await page.locator('.setting').getByRole('button', { name, exact: true }).click();
    const { settings: now } = await hideThen(page);
    is(!now.sound && now.reducedMotion && !now.screenShake && !now.bonkWords && !now.autoSiege, 'a switch did nothing');
    is(await page.evaluate(() => document.documentElement.classList.contains('still')), 'reduced motion is not used');
  }],
  'opened from a file, with a double click': [WIDE, null, async (page) => {
    const requests = [];
    page.on('request', (request) => !/^(file|data|blob):/.test(request.url()) && requests.push(request.url()));
    await page.goto(`file://${resolve('dist/index.html')}`);
    for (let i = 0; i < 12; i++) { await page.keyboard.press('Space'); await wait(75); }
    is(await page.locator('.has-shop').count(), 'it does not play');
    is(await page.evaluate(() => document.fonts.check("17px 'Patrick Hand'") && [...document.fonts].some((f) => f.status === 'loaded')), 'the font is missing');
    await page.reload();
    await wait(300);
    is(await page.locator('.has-shop').count(), 'it does not save');
    is(requests.length === 0, `it uses the network: ${requests}`);
  }],
  'achievements and the best deal': [WIDE, { weapons: [60, 52, 45, 38, 30, 22, 12, 3], conquered: 6, captains: 4, loot: 1e5 }, async (page) => {
    await wait(1500);
    is((await page.locator('.messages').innerText()).includes('achievements at once'), 'a pile of achievements is not announced');
    is(await page.locator('.best-deal:visible').count() === 1, 'the best deal is not marked once');
    await tab(page, 'More');
    await page.getByRole('button', { name: 'Achievements' }).click();
    await wait(200);
    const { length } = EARTH.achievements;
    is(await page.locator('.achievements li').count() === length, `there are not ${length} achievements`);
    const before = await page.locator('.achievements .done').count();
    is(before > 0 && (await page.locator('.morale-words').innerText()).includes(`+${before}% loot`), 'Morale does not match');
    is((await page.locator('.achievements').innerText()).includes('Some doodles look nice in chalk.'), 'a secret has no hint');
    // Find that secret one, and see that it lasts.
    await page.getByRole('button', { name: 'Settings' }).click();
    await page.getByRole('button', { name: /^Dark mode/ }).click();
    await wait(1300);
    await page.getByRole('button', { name: 'Achievements' }).click();
    await wait(200);
    is((await page.locator('.achievements .done').allInnerTexts()).some((t) => t.includes('Lights Out')), 'dark mode earned nothing');
    await page.reload();
    await wait(500);
    await tab(page, 'More');
    await page.getByRole('button', { name: 'Achievements' }).click();
    await wait(200);
    is(await page.locator('.achievements .done').count() > before, 'achievements are not saved');
  }],
  'bonking fast looks calm: one word at a time, nothing selected, nothing moves': [WIDE, MIDDLE, async (page) => {
    const before = await hideThen(page);
    const box = await page.locator('#bonk').boundingBox();
    await page.mouse.move(box.x + 60, box.y + 20);
    const at = () => page.evaluate(() => ['.stage', '.weapons', '.strip'].map((s) => JSON.stringify(document.querySelector(s).getBoundingClientRect())).join());
    const start = await at();
    for (let i = 0; i < 30; i++) { await page.mouse.down(); await wait(25); await page.mouse.up(); await wait(50); }
    is(await at() === start, 'the page moved');
    is(await page.evaluate(() => getSelection().toString()) === '', 'text got selected');
    is((await hideThen(page)).stats.bonks - before.stats.bonks >= 28, 'clicks got lost');
    await page.mouse.down(); await wait(1000); await page.mouse.up();
    const held = (await hideThen(page)).stats.bonks;
    await wait(400);
    is((await hideThen(page)).stats.bonks === held, 'it goes on after letting go');
  }],
  'the Hint button names a next step and points at it': [WIDE, MIDDLE, async (page) => {
    await page.getByRole('button', { name: 'Hint' }).click();
    await wait(200);
    is(/^(Buy|Save up for)/.test(await page.locator('.note-text').innerText()), `it says: ${await page.locator('.note-text').innerText()}`);
    is(await page.locator('.spot').isVisible(), 'nothing is marked');
    await page.getByRole('button', { name: 'Got it' }).click();
    is(!/^(Buy|Save up for)/.test(await page.locator('.note').isVisible() ? await page.locator('.note-text').innerText() : ''), 'the hint stays');
  }],
  'the fight on the full screen, and back with Escape': [WIDE, MIDDLE, async (page) => {
    await page.getByRole('button', { name: /full screen/ }).click();
    await wait(300);
    const size = await page.locator('.battlefield').boundingBox();
    is(size.width > 1200 && size.height > 600, `the fight is only ${size.width} by ${size.height}`);
    const before = (await hideThen(page)).stats.bonks;
    await page.keyboard.press('Space');
    is((await hideThen(page)).stats.bonks > before, 'no bonk in there');
    await page.getByRole('button', { name: /whole page/ }).click();
    await wait(300);
    is(await page.locator('.weapons').isVisible() && (await page.locator('.battlefield').boundingBox()).width < 800, 'no way back');
  }],
  'the Captains tab: see them, and choose what they may spend': [WIDE, { ...LATE, perks: ['quartermaster'] }, async (page) => {
    await tab(page, 'Captains');
    is(await page.locator('.crew li:visible').count() >= 16, 'captains are missing');
    await page.locator('.boss').first().getByRole('button', { name: '50%' }).click();
    await page.locator('.boss').nth(1).getByRole('button', { name: '100%' }).click();
    is((await page.locator('.boss').nth(1).innerText()).includes('as soon as you can afford it'), 'no words for 100%');
    await page.locator('.crew li').first().getByRole('button').click();
    const state = await hideThen(page);
    is(state.settings.captainShare === 0.5 && state.settings.quartermasterShare === 1, 'the shares were not saved');
    is(state.run.captainOn[0] === false, 'Gary still shops');
  }],
  'family training: spend medals again and again': [WIDE, LATE, async (page) => {
    await tab(page, 'Legends');
    const before = (await hideThen(page)).progress;
    const arms = page.locator('#train-arms');
    await arms.click(); await arms.click(); await arms.click();
    is((await page.locator('.skills li').first().innerText()).includes('level 3'), 'the level does not show');
    const after = (await hideThen(page)).progress;
    is(after.training[0] === 3 && after.medalsSpent - before.medalsSpent === [0, 1, 2].reduce((sum, i) => sum + Math.ceil(TRAINING[0].cost * TRAINING[0].growth ** i), 0), `paid ${after.medalsSpent - before.medalsSpent}`);
  }],
  'Scrapbook: open a postcard, play it and get paid': [WIDE, MIDDLE, async (page) => {
    await page.click('.tab-scrapbook');
    is(await page.locator('.postcard:visible').count() === 6, 'not one postcard for each place');
    const before = await hideThen(page);
    await page.locator('.postcard').nth(1).click();
    const sheet = page.locator('.play-sheet');
    await sheet.click();
    for (let i = 0; i < 40 && !(await page.locator('.play-result:visible').count()); i++) {
      await page.keyboard.press(' ');
      await wait(650);
    }
    is(await page.locator('.play-result').isVisible(), 'the game never ended');
    const after = await hideThen(page);
    is(after.stats.postcardsPlayed === before.stats.postcardsPlayed + 1, 'the game was not counted');
    is(after.stats.bonks === before.stats.bonks, 'Space bonked behind the postcard');
    is((after.progress.postcardRest[1] > 0) === (after.progress.postcards[1] > 0), 'stars and rest do not match');
    await page.getByRole('button', { name: 'Play again' }).click();
    is(!(await page.locator('.play-result').isVisible()), 'it did not start again');
    await page.keyboard.press('Escape');
    is(!(await sheet.isVisible()), 'Escape did not put it back');
  }],
  'Moves: press, stop the needle, watch it rest': [WIDE, MIDDLE, async (page) => {
    const before = await hideThen(page);
    const move = page.locator('#move-everybodyThrow');
    is(await move.isVisible(), 'no Move with 60 Rocks');
    await move.click();
    is(await page.locator('.needle').isVisible(), 'no needle');
    await page.waitForFunction(() => {
      const pin = document.querySelector('.needle-pin').getBoundingClientRect();
      const green = document.querySelector('.needle-perfect').getBoundingClientRect();
      if (pin.left < green.left || pin.right > green.right) return false;
      document.querySelector('.needle').click();
      return true;
    }, null, { polling: 'raf' });
    await wait(200);
    const after = await hideThen(page);
    is(after.stats.movesUsed === before.stats.movesUsed + 1 && after.stats.perfectMoves === before.stats.perfectMoves + 1, 'the perfect press did not count');
    is(after.run.moves[0] > 70, 'it does not rest');
    is(!(await page.locator('.needle').isVisible()), 'the needle is still there');
    await page.locator('#move-freeSandwiches').click();
    await wait(4300);
    is((await hideThen(page)).run.fever > 0, 'it did not go off by itself');
  }],
  'Space never retires anyone by accident': [WIDE, LATE, async (page) => {
    await tab(page, 'Legends');
    await page.locator('#retire').click();
    await page.keyboard.press('Space');
    await page.keyboard.press('Enter');
    await wait(200);
    is(await page.locator('.dialog').isVisible(), 'a stray key closed the question');
    is((await hideThen(page)).progress.prestiges === 8, 'a stray key retired Guy');
  }],
  'the Telescope: zoom out, land in space, and nothing on Earth is lost': [WIDE, { ...LATE, conquered: 25 }, async (page) => {
    const before = await hideThen(page);
    await page.locator('.telescope-button').click();
    is((await page.locator('.dialog').innerText()).includes('Earth stays yours'), 'it does not say that Earth is safe');
    await page.getByRole('button', { name: 'Look up' }).click();
    await wait(300);
    // The trip is saved before the show starts.
    is((await hideThen(page)).levelId === 'solar', 'the trip was not saved first');
    is(await page.locator('.reveal').isVisible(), 'no zoom');
    await page.keyboard.press('Space');
    is(await page.locator('.reveal').isVisible(), 'Space skipped the best part');
    await page.getByRole('button', { name: 'Skip' }).click();
    await wait(1000);
    await page.getByRole('button', { name: 'Bonk (in space).' }).click();
    await wait(300);
    is(!(await page.locator('.reveal').count()), 'the scene stays');
    is(await page.evaluate(() => document.documentElement.classList.contains('space')), 'the paper is not black');
    is(await page.locator('.telescope-button').isHidden(), 'the Telescope is still there');
    for (let i = 0; i < 12; i++) { await page.keyboard.press('Space'); await wait(75); }
    is(await page.locator('.weapon b, .weapon .weapon-name').first().innerText() === 'Space Rock', 'the shop still sells Earth weapons');
    // Straight back home.
    await page.locator('.elsewhere').click();
    await page.locator('.dialog .start', { hasText: 'Earth' }).click();
    await wait(300);
    const after = await hideThen(page);
    is(after.levelId === 'earth' && after.run.conquered === 25, 'Earth was lost');
    is(after.progress.medalsEarned === before.progress.medalsEarned && after.progress.perks.length === before.progress.perks.length, 'medals or perks were lost');
    is(after.run.owned.every((count, i) => count >= before.run.owned[i]), 'the army shrank');
    is(after.parked.solar.run.owned.length === 10, 'the solar system was not kept');
    is(!(await page.evaluate(() => document.documentElement.classList.contains('space'))), 'Earth is still on black paper');
    await page.reload();
    await wait(500);
    is(await page.locator('.elsewhere').isVisible(), 'the way back to space is gone after a refresh');
  }],
  'a landing: warned, blocked, paid': [WIDE, { ...SPACE, landingLeft: 6 }, async (page) => {
    is(/Blorbs land on Mars in \ds/.test(await page.locator('.landing').innerText()), 'no warning');
    await page.getByRole('button', { name: 'Defend' }).click();
    await wait(150);
    is((await page.locator('.landing').innerText()).includes('You are ready'), 'Defend does not show');
    await page.waitForFunction(() => document.querySelector('.messages')?.innerText.includes('gift'), null, { timeout: 9000 });
    const state = await hideThen(page);
    is(state.stats.landingsBlocked === 1 && state.run.lost === -1, 'the landing was not blocked');
  }],
  'saucers: bonk all three and nobody lands': [WIDE, { ...SPACE, landingLeft: 50 }, async (page) => {
    const field = await page.locator('canvas.battlefield').boundingBox();
    // Sweep over the sky, like somebody hammering at everything that flies.
    for (let round = 0; round < 60 && (await page.locator('.landing').isVisible()); round++) {
      for (const [x, y] of [[0.57, 0.37], [0.73, 0.42], [0.89, 0.37]]) await page.mouse.click(field.x + field.width * x, field.y + field.height * y);
      await wait(80);
    }
    const state = await hideThen(page);
    is(state.stats.landingsBlocked === 1 && state.run.lost === -1 && state.run.stance === 'attack', 'they did not go home');
    // Messages take turns, so it may have to wait for the ones before it.
    await page.locator('.messages').getByText('dents').waitFor({ timeout: 6000 });
  }],
  'protest: win the bonk fight': [WIDE, { weapons: [150, 140, 130, 120, 110], conquered: 13, prestiges: 3, medals: 40, unrest: 100 }, async (page) => {
    await page.locator('.protest').waitFor();
    const before = await hideThen(page);
    is(before.run.rebels >= 0, 'nobody protests');
    await page.getByRole('button', { name: 'Bonk it out' }).click();
    await page.keyboard.down('Space');
    await page.waitForFunction(() => document.querySelector('.protest').hidden, null, { timeout: 17000 });
    await page.keyboard.up('Space');
    const after = await hideThen(page);
    is(after.run.rebels === -1 && after.run.unrest < 10 && after.run.loot > before.run.loot, 'the fight was not won');
  }],
  'protest: pizza ends it': [WIDE, { weapons: [150, 140, 130, 120, 110], conquered: 13, prestiges: 3, medals: 40, loot: 1e14, unrest: 100 }, async (page) => {
    await page.getByRole('button', { name: 'Bribe them' }).click();
    await wait(200);
    is((await hideThen(page)).run.rebels === -1, 'they are still there');
  }],
  'roads: pick one, and the other one closes': [WIDE, { weapons: [150, 140, 130, 120, 110], conquered: 13, prestiges: 3, medals: 40 }, async (page) => {
    const signs = page.locator('.roads .mode');
    is((await signs.count()) === 2 && (await signs.first().isVisible()), 'no two roads');
    await signs.first().click();
    await wait(200);
    await signs.nth(1).click({ force: true });
    const { run } = await hideThen(page);
    is(run.road === run.roads[0], 'the first pick does not stick');
    is((await signs.first().getAttribute('aria-pressed')) === 'true' && (await signs.nth(1).getAttribute('aria-disabled')) === 'true', 'the signs do not show it');
  }],
  'challenge: start one, leave it, and the normal run is back': [WIDE, { weapons: [90, 80, 70, 60, 50, 40, 30], conquered: 9, loot: 1e8, captains: 5, prestiges: 3, medals: 40 }, async (page) => {
    const before = await hideThen(page);
    await page.locator('.tab-extra').click();
    await page.locator('#challenge-rockBottom').click();
    await page.getByRole('button', { name: 'Start', exact: true }).click();
    await wait(400);
    is((await page.locator('.goal').innerText()).includes('0 of 7'), 'the goal is not shown');
    is((await page.locator('.weapon:not(.mystery):visible').count()) === 1, 'more than one weapon for sale');
    is((await page.locator('.weapon.mystery:visible').count()) === 0, 'it promises weapons that never come');
    const during = await hideThen(page);
    is(during.run.challenge === 'rockBottom' && during.progress.paused.owned[6] === before.run.owned[6], 'the normal run is not safe');
    await page.reload();
    await wait(600);
    await page.locator('.goal').click();
    await page.getByRole('button', { name: 'Leave the challenge' }).click();
    await page.getByRole('button', { name: 'Back to my normal run' }).click();
    await wait(400);
    const after = await hideThen(page);
    is(after.run.challenge === '' && after.run.conquered >= 9 && after.run.owned[6] >= 30 && after.progress.paused === null, 'the normal run did not come back');
    is(!(await page.locator('.goal').isVisible()), 'the goal stays');
  }],
  'challenge: no bonking means no bonking': [WIDE, { weapons: [40], conquered: 3, prestiges: 3, medals: 40, challenge: 'pacifist' }, async (page) => {
    const before = (await hideThen(page)).stats.bonks;
    await page.keyboard.press('Space');
    const field = await page.locator('canvas.battlefield').boundingBox();
    await page.mouse.click(field.x + field.width * 0.7, field.y + field.height * 0.6);
    await wait(200);
    is((await hideThen(page)).stats.bonks === before, 'he bonked anyway');
    is(await page.locator('.bonk, #bonk').first().isDisabled().catch(() => false) || (await page.locator('#bonk').getAttribute('aria-disabled')) === 'true', 'the button looks normal');
  }],
  'challenge: the last place wins the trophy': [WIDE, { weapons: [400], conquered: 6, prestiges: 3, medals: 40000, challenge: 'rockBottom', challengeAt: 6 }, async (page) => {
    await page.waitForFunction(() => document.querySelector('.dialog')?.innerText.includes('You won Rock Bottom'), null, { timeout: 25000 });
    await wait(1100);
    await page.getByRole('button', { name: 'Nice' }).click();
    const state = await hideThen(page);
    is(state.trophies.includes('rockBottom') && state.run.challenge === '', 'no trophy');
  }],
  'a lost world comes back by itself': [WIDE, { ...SPACE, lost: true }, async (page) => {
    is((await page.locator('.land.lost').count()) === 1, 'the map does not show the lost world');
    is((await page.locator('.target-name, .target b').first().innerText()).includes('Blorbs on Mars'), 'the enemy box does not say who is there');
    await page.waitForFunction(() => document.querySelector('.messages')?.innerText.includes('yours again'), null, { timeout: 12000 });
    const state = await hideThen(page);
    is(state.run.lost === -1 && state.run.conquered === 5, 'the world did not come back');
  }],
  'on to the galaxy: the zoom, and both old levels are kept': [WIDE, { ...SPACE, conquered: 12 }, async (page) => {
    await page.locator('.telescope-button').click();
    await page.getByRole('button', { name: 'Look up' }).click();
    await wait(300);
    const after = await hideThen(page);
    is(after.levelId === 'galaxy' && after.parked.solar && after.parked.earth, 'a level went missing');
    await page.getByRole('button', { name: 'Skip' }).click();
    await wait(1000);
    await page.getByRole('button', { name: 'Say hi. Then bonk.' }).click();
    await wait(200);
    is(!(await page.locator('.reveal').count()), 'the scene stays');
    is(await page.evaluate(() => document.documentElement.classList.contains('galaxy')), 'the paper is not purple');
    for (let i = 0; i < 12; i++) { await page.keyboard.press('Space'); await wait(75); }
    await page.locator('.elsewhere').click();
    is((await page.locator('.dialog .start').count()) === 3, 'not every level can be visited');
  }],
  'the Lab and the friend next to Guy': [WIDE, GALAXY, async (page) => {
    await tab(page, 'Friends');
    await page.locator('#topic-betterGloves').click();
    await page.locator('#topic-soreSpots').click();
    is((await page.locator('.ideas').innerText()).includes('3 Ideas left of 6'), 'the Ideas are wrong');
    is((await hideThen(page)).run.research.join() === 'betterGloves,soreSpots', 'it did not study');
    await page.locator('#friend-soupNebula').click();
    is((await hideThen(page)).progress.starFriend === 'soupNebula', 'the friend stays behind');
    is((await page.locator('#friend-soupNebula').innerText()).includes('17%'), 'the card does not show the double bonus');
    await page.getByRole('button', { name: 'Wipe the blackboard' }).click();
    is((await page.locator('.ideas').innerText()).includes('6 Ideas left'), 'the Ideas did not come back');
    // One that was not met cannot be picked.
    await page.locator('#friend-theMiddle').click({ force: true });
    is((await hideThen(page)).progress.starFriend === 'soupNebula', 'a stranger walks next to Guy');
  }],
  'on to the universe: the zoom, and all three old levels are kept': [WIDE, { ...GALAXY, conquered: 12 }, async (page) => {
    await page.locator('.telescope-button').click();
    await page.getByRole('button', { name: 'Look up' }).click();
    await wait(300);
    const after = await hideThen(page);
    is(after.levelId === 'universe' && after.parked.galaxy && after.parked.solar && after.parked.earth, 'a level went missing');
    await page.getByRole('button', { name: 'Skip' }).click();
    await wait(1000);
    await page.getByRole('button', { name: 'Bonk on every door.' }).click();
    await wait(200);
    is(await page.evaluate(() => document.documentElement.classList.contains('universe') && !document.documentElement.classList.contains('galaxy')), 'the paper is not blue');
    await page.locator('.elsewhere').click();
    is((await page.locator('.dialog .start').count()) === 4, 'not every level can be visited');
  }],
  'relics: pockets, swapping, and no swapping in a siege': [WIDE, { ...UNIVERSE, conquered: 7 }, async (page) => {
    await tab(page, 'Relics');
    const strength = () => page.locator('.siege-estimate').innerText();
    const before = await strength();
    is((await page.locator('.pocket:visible').count()) === 3, 'there are not 3 pockets');
    await page.locator('#relic-frontDesk').click();
    is((await hideThen(page)).progress.carried.join() === 'sockCluster,waitingRoom,frontDesk', 'it did not swap with the first one');
    is((await strength()) !== before, 'the wall does not notice the stamp');
    await page.locator('.pocket').nth(0).click();
    is((await page.locator('.pocket').nth(2).innerText()).includes('Empty'), 'the pocket is not empty');
    is(await page.locator('.tab-extra').evaluate((e) => e.classList.contains('good')), 'no star for an empty pocket');
    await page.locator('#relic-theEdge').click({ force: true });
    is((await hideThen(page)).progress.carried.length === 2, 'he carries something he never found');
    await page.locator('.siege-button').click();
    await page.locator('#relic-bigEmpty').click({ force: true });
    is((await hideThen(page)).progress.carried.length === 2, 'swapped during a siege');
  }],
  'on to the multiverse: the zoom to brown paper': [WIDE, { ...UNIVERSE, conquered: 12 }, async (page) => {
    await page.locator('.telescope-button').click();
    await page.getByRole('button', { name: 'Look up' }).click();
    await wait(300);
    const after = await hideThen(page);
    is(after.levelId === 'multiverse' && Object.keys(after.parked).length === 4, 'a level went missing');
    await page.getByRole('button', { name: 'Skip' }).click();
    await wait(1000);
    await page.getByRole('button', { name: 'Hello, me.' }).click();
    await wait(200);
    is(await page.evaluate(() => { const c = document.documentElement.classList; return c.contains('multiverse') && !c.contains('space') && !c.contains('universe'); }), 'the paper is not brown');
    is((await page.locator('.hands:visible').count()) === 0, 'the hands are there before the first old Guy');
  }],
  'rock, paper, scissors: the right hand wins, and the page says so': [WIDE, MULTIVERSE, async (page) => {
    const theirs = (await page.locator('.duel').innerText()).split('!')[0];
    const best = { Rock: 'Paper', Paper: 'Scissors', Scissors: 'Rock' }[theirs];
    const hands = page.locator('.hands');
    await hands.getByRole('button', { name: theirs }).click();
    is((await page.locator('.duel').innerText()).includes('Same hand: 1x'), 'the same hand is not a tie');
    await hands.getByRole('button', { name: best }).click();
    is(/You win: 1.\d+x/.test(await page.locator('.duel').innerText()), 'the winning hand does not win');
    is((await hideThen(page)).run.hand === best.toLowerCase(), 'the hand was not saved');
    await tab(page, 'Old Guys');
    is((await page.locator('.friend.guard').count()) === 12, 'not 12 guards');
    is((await page.locator('.friend.guard.unknown').count()) === 6, 'the ones ahead are not a surprise');
    is((await page.locator('.friend.guard').nth(0).innerText()).includes('Guy XVI'), 'the newest Guy is not on the first page');
    is(!(await page.locator('.desk').isVisible()), 'the ending is given away');
    await page.locator('.friends.three .friend').nth(0).click();
    is((await hideThen(page)).run.hand === 'rock', 'the cards do not throw');
  }],
  'Muscle Memory throws by itself until you pick a hand': [WIDE, { ...MULTIVERSE_DONE, conquered: 9 }, async (page) => {
    is((await page.locator('.duel').innerText()).includes('You win'), 'it does not win by itself');
    await page.locator('.hands').getByRole('button', { name: 'Rock' }).click();
    is((await page.getByRole('button', { name: 'Auto', exact: true }).getAttribute('aria-pressed')) === 'false', 'a press does not switch it off');
    await page.getByRole('button', { name: 'Auto', exact: true }).click();
    is((await page.locator('.duel').innerText()).includes('You win'), 'it does not come back');
  }],
  'the ending: look up, draw, and rule the notebook': [WIDE, MULTIVERSE_DONE, async (page) => {
    await page.locator('.pencil-button').click();
    await page.getByRole('button', { name: 'Look up again' }).click();
    await page.getByRole('button', { name: 'Skip' }).click();
    await wait(900);
    const picture = () => page.evaluate(() => { const c = document.querySelector('.finale canvas'); return [...c.getContext('2d').getImageData(c.width * 0.58, c.height * 0.2, 60, 60).data].reduce((a, b) => a + b, 0); });
    const box = page.viewportSize();
    await page.mouse.move(box.width * 0.4, box.height * 0.8);
    await wait(100);
    const before = await picture();
    await page.mouse.move(box.width * 0.57, box.height * 0.18);
    await page.mouse.down();
    await page.mouse.move(box.width * 0.64, box.height * 0.32, { steps: 8 });
    await page.mouse.up();
    await page.mouse.move(box.width * 0.4, box.height * 0.8);
    await wait(100);
    is((await picture()) !== before, 'the pencil does not draw');
    await page.locator('.reveal-go').click();
    await page.locator('#ending-rule').click();
    await wait(200);
    is((await page.locator('.target-name').innerText()) === 'Page 13', 'there is no page 13');
    const after = await hideThen(page);
    is(after.progress.endless && after.endings.join() === 'rule', 'ruling was not saved');
    await page.reload();
    await wait(300);
    is((await page.locator('.target-name').innerText()) === 'Page 13', 'page 13 is gone after a refresh');
  }],
  'the ending: free everybody': [WIDE, MULTIVERSE_DONE, async (page) => {
    await page.locator('.pencil-button').click();
    await page.locator('#ending-free').click();
    is((await page.locator('.credit-list li').count()) > 60, 'somebody is missing in the credits');
    await wait(700);
    is((await page.locator('.credit-roll').evaluate((e) => e.scrollTop)) > 5, 'the credits do not roll');
    await page.getByRole('button', { name: 'Back to the notebook' }).click();
    is((await hideThen(page)).endings.join() === 'free', 'it was not saved');
  }],
  'the ending: turn the page, with a backup of the old one': [WIDE, MULTIVERSE_DONE, async (page) => {
    await page.locator('.pencil-button').click();
    await page.locator('#ending-turn').click();
    await page.getByRole('button', { name: 'Green' }).click();
    await page.getByRole('button', { name: 'Turn the page' }).click();
    await wait(300);
    const after = await hideThen(page);
    is(after.levelId === 'earth' && after.pages === 1 && after.pen === 'green' && after.endings.join() === 'turn', 'the new page is wrong');
    is(await page.evaluate(() => Object.entries(localStorage).some(([k, v]) => k.includes('/keep/') && v.includes('"levelId":"multiverse"'))), 'the old game is not kept');
    is((await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--blue').trim())) === '#0f6133', 'the pen is not green');
    is((await page.locator('#bonk').isVisible()) && !(await page.locator('.tabs').isVisible()), 'it does not start with one rock');
  }],
  'every look changes everything, without a reload, and stays on after one': [WIDE, LATE, async (page) => {
    const settings = async () => { await tab(page, 'More'); await page.getByRole('button', { name: 'Settings', exact: true }).click(); };
    const seen = () => page.evaluate(() => {
      const style = getComputedStyle(document.body);
      const shows = document.querySelector('.stage-3d');
      return {
        font: style.fontFamily, paper: getComputedStyle(document.documentElement).getPropertyValue('--paper').trim(), page: getComputedStyle(document.querySelector('.page')).backgroundImage,
        picture: document.querySelector('.move-art image')?.getAttribute('href') ?? '', scene: Boolean(shows) && shows.getBoundingClientRect().height > 200,
        flat: [...document.querySelectorAll('.page svg.doodle[data-art]')].filter((svg) => !svg.querySelector('image')).length,
      };
    });
    const looks = [await seen()];
    is(!looks[0].scene, 'the notebook has a 3D scene');
    await settings();
    for (const name of ['Blocky', 'Low-poly', 'Realistic']) {
      await page.getByRole('button', { name, exact: true }).click();
      await wait(900);
      is(await page.getByRole('button', { name, exact: true }).isVisible(), 'the settings closed');
      const now = await seen();
      is(now.scene, `${name} has no scene`);
      is(now.flat === 0, `${name} left ${now.flat} doodles on the page`);
      for (const old of looks) for (const part of ['font', 'paper', 'page', 'picture']) is(now[part] !== old[part], `${name} has the same ${part} as another look`);
      looks.push(now);
    }
    is((await hideThen(page)).settings.look === 'real', 'not in the save');
    await page.reload();
    await wait(1200);
    is((await seen()).scene, 'gone after a reload');
    // Fullscreen: the land fills every corner.
    await page.locator('.tools .tool').last().click();
    await wait(600);
    const box = await page.locator('.stage-3d').boundingBox();
    is(box.x <= 0 && box.y <= 0 && box.x + box.width >= WIDE.viewport.width && box.y + box.height >= WIDE.viewport.height, `the fullscreen scene is ${JSON.stringify(box)}`);
    await page.locator('.tools .tool').last().click();
    await settings();
    await page.getByRole('button', { name: 'Notebook', exact: true }).click();
    await wait(400);
    const back = await seen();
    is(!back.scene && back.font === looks[0].font && back.picture === looks[0].picture, 'the notebook did not come back');
  }],
  'number keys start a Move, and Bonk stays where it is': [WIDE, () => MOMENTS.roads.state(), async (page) => {
    const bonk = () => page.locator('#bonk').boundingBox();
    const before = await bonk();
    await page.locator('.roads .mode').first().click();
    await page.evaluate(() => document.activeElement?.blur());
    await page.keyboard.press('1');
    is(await page.locator('.needle').isVisible(), 'key 1 did not start the first Move');
    await page.keyboard.press(' ');
    is(!(await page.locator('.needle').isVisible()), 'Space did not stop the needle');
    const after = await bonk();
    is(before.x === after.x && before.y === after.y, 'the Bonk button moved');
  }],
  'a raid: catch snacks for loot, then the pantry rests': [WIDE, () => {
    const s = MOMENTS.middle.state();
    s.run.owned = s.run.owned.map((count) => Math.ceil(count / 9));
    return s;
  }, async (page) => {
    await page.locator('.raid-button').click();
    await page.evaluate(() => document.activeElement?.blur());
    for (let i = 0; i < 40 && !/[1-9]\d* points/.test(await page.locator('.raid-board').innerText()); i++) {
      await page.keyboard.press(' ');
      await wait(200);
    }
    is(/[1-9]\d* points/.test(await page.locator('.raid-board').innerText()), 'Space caught nothing');
    await page.getByText(/Raid over: \d+ snack/).waitFor({ timeout: 20000 });
    is((await page.locator('.raid-button').getAttribute('aria-disabled')) === 'true', 'the pantry did not rest');
  }],
  'the other raid: bonk who peeks out from behind a box': [WIDE, () => {
    const s = MOMENTS.middle.state();
    s.run.owned = s.run.owned.map((count) => Math.ceil(count / 9));
    s.settings.tutorial = false;
    s.stats.raids = 1;
    return s;
  }, async (page) => {
    await page.locator('.raid-button').click();
    await page.getByText('Bonk them!').waitFor();
    const { x, y, width, height } = await page.locator('.battlefield').boundingBox();
    const points = async () => Number(/(\d+) points/.exec(await page.locator('.raid-board').innerText())[1]);
    for (let i = 0; i < 60 && !(await points()); i++) {
      await page.mouse.click(x + width * [0.1, 0.29, 0.48, 0.67, 0.86][i % 5], y + height * 0.72);
      await wait(60);
    }
    is(await points() > 0, 'bonking them brought no points');
    await page.getByText(/Raid over: \d+ snack/).waitFor({ timeout: 20000 });
  }],
  'the third raid: a big rock follows the mouse and lands by itself': [WIDE, () => {
    const s = MOMENTS.middle.state();
    s.run.owned = s.run.owned.map((count) => Math.ceil(count / 9));
    s.settings.tutorial = false;
    s.stats.raids = 2;
    return s;
  }, async (page) => {
    await page.locator('.raid-button').click();
    await page.getByText('Move the rock!').waitFor();
    const { x, y, width, height } = await page.locator('.battlefield').boundingBox();
    const points = async () => Number(/(\d+) point/.exec(await page.locator('.raid-board').innerText())[1]);
    for (let i = 0; i < 60 && !(await points()); i++) {
      await page.mouse.move(x + width * (0.5 + 0.35 * Math.sin(i / 3)), y + height * 0.5);
      await wait(100);
    }
    is(await points() > 0, 'the rock landed on nobody');
    await page.getByText(/Raid over: \d+ snack/).waitFor({ timeout: 20000 });
  }],
  'a souvenir after a capital, and it is still there after a reload': [WIDE, () => {
    const s = MOMENTS.late.state();
    s.settings.tutorial = false;
    return s;
  }, async (page) => {
    await page.locator('.souvenir-button').click();
    await wait(1000);
    is((await page.locator('.souvenir').count()) === 3, 'there are not three souvenirs');
    await page.locator('.souvenir').first().click();
    await page.locator('.bag-thing').first().waitFor();
    await page.reload();
    await wait(800);
    is((await page.locator('.bag-thing').count()) === 1, 'the souvenir is gone');
  }],
  'the ruler throws lunch, and a bonk sends it back': [WIDE, () => {
    const s = MOMENTS.middle.state();
    Object.assign(s.run, { conquered: 7, wall: 5e7 });
    s.progress.firstCapitalDone = true;
    return s;
  }, async (page) => {
    await page.locator('.siege-button').click();
    for (let i = 0; i < 110; i++) {
      await page.keyboard.press(' ');
      await wait(100);
    }
    is((await hideThen(page)).stats.lunches > 0, 'no lunch went back');
  }],
  'the music slider is kept, and the band plays without errors': [WIDE, () => MOMENTS.late.state(), async (page) => {
    await tab(page, 'More');
    await page.getByRole('button', { name: 'Settings', exact: true }).click();
    await page.locator('.volume.music').fill('70');
    await wait(1500);
    is((await hideThen(page)).settings.music === 0.7, 'the slider did not stick');
  }],
  'the Garage: build a machine, make it better, and see it strike': [WIDE, () => {
    const s = MOMENTS.middle.state();
    s.garage.scrap = 20;
    return s;
  }, async (page) => {
    const open = async () => { await page.locator('.garage-button').click(); await wait(1000); };
    await open();
    await page.getByRole('button', { name: 'Build it!' }).click();
    await page.locator('.part').nth(6).click();
    await page.locator('.garage-up').first().click();
    is((await page.locator('.garage-name').innerText()) === 'The Steam Shopping Cart', 'the kettle is not on');
    await page.getByRole('button', { name: 'Back to work' }).click();
    const box = await page.locator('.tools').boundingBox();
    const side = await page.locator('.field').boundingBox();
    is(box.x + box.width <= side.x + side.width + 1, 'the buttons stick out');
    await wait(6000);
    const { garage } = await hideThen(page);
    is(garage.scrap >= 7 && garage.engine === 'kettle' && garage.levels[0] === 2 && garage.strikes > 0, `wrong machine: ${JSON.stringify(garage)}`);
  }],
  'the Garage: gadgets are sold in space, and one can be put on': [WIDE, () => {
    const s = MOMENTS.spaceLate.state();
    s.settings.tutorial = false;
    Object.assign(s.garage, { built: true, scrap: 40 });
    s.garage.levels = s.garage.levels.map((_, i) => (i === 0 || i === 5 || i === 10 ? 1 : 0));
    return s;
  }, async (page) => {
    await wait(800);
    await page.locator('.garage-button').click();
    is(await page.locator('.garage-row').count() === 4, 'there is no row for gadgets');
    const crank = page.locator('.part', { hasText: 'Bonk Crank' });
    is(await page.locator('.part', { hasText: 'Alarm Clock' }).count() === 0, 'the shop shows a gadget from a later level');
    await crank.click();
    is(await crank.getAttribute('aria-pressed') === 'true', 'the crank is not on the machine');
    is((await page.locator('.garage-row').last().innerText()).includes('Every bonk makes the machine 0.02 s faster'), 'the crank does not say what it does');
    const dialog = await page.locator('.dialog').boundingBox();
    is(dialog.y >= 0 && dialog.y + dialog.height <= WIDE.viewport.height, 'the Garage does not fit on the screen');
    is((await hideThen(page)).garage.gadget === 'crank', 'the crank is not saved');
  }],
  'a sticker goes on a weapon, helps, and is still there after a reload': [WIDE, () => {
    const s = MOMENTS.spaceLate.state();
    s.settings.tutorial = false;
    return s;
  }, async (page) => {
    await page.locator('.sticker-spot').nth(1).click({ timeout: 8000 });
    await page.locator('.start.sticker', { hasText: 'Gold Star' }).click();
    is((await page.locator('.sticker-spot').nth(1).getAttribute('aria-label')) === 'Gold Star on Laser Pointers', 'the star is not on the weapon');
    is((await hideThen(page)).progress.stuck[0] === 1, 'the sticker was not saved');
    await page.locator('.sticker-spot').nth(2).click();
    await page.locator('.start.sticker', { hasText: 'Gold Star' }).click();
    is(await page.locator('.sticker-spot:not(.empty)').count() === 1, 'the star is on two weapons');
  }],
  'a dare about the news: skip six headlines and pick a prize': [WIDE, () => {
    const s = moment({ level: 'galaxy', weapons: [70, 55, 40, 28, 14, 4], conquered: 5, loot: 5e6, captains: 4 });
    Object.assign(s.run, { dareIn: 0.5, dareNext: DARES.findIndex(({ id }) => id === 'news') });
    return s;
  }, async (page) => {
    await page.locator('.dare').getByRole('button', { name: 'Go!' }).click();
    for (let i = 0; i < 6; i++) await page.getByRole('button', { name: /^News/ }).click();
    await page.getByText('You did it! Pick a prize:').waitFor();
  }],
  'the keyboard shops too: B recruits the best deal, U buys the upgrades': [WIDE, () => {
    const s = MOMENTS.middle.state();
    s.settings.tutorial = false;
    s.settings.newsSeen = 99;
    s.run.loot = 1e12;
    // They would unlock new upgrades while we count.
    s.settings.captainsOn = false;
    return s;
  }, async (page) => {
    const owned = () => page.locator('.weapon:has(.best-deal:not([hidden])) .owned').innerText().then((text) => parseInt(text, 10));
    const before = await owned();
    const name = await page.locator('.weapon:has(.best-deal:not([hidden])) .weapon-name').innerText();
    await page.keyboard.press('b');
    const after = parseInt(await page.locator('.weapon', { hasText: name }).first().locator('.owned').innerText(), 10);
    is(after >= before + 1, `${name}: ${before} and then ${after}`);
    const ready = () => page.locator('.offer.ready:not(.goal-chip)').count();
    is(await ready() > 2, 'nothing to buy');
    await page.keyboard.press('u');
    await page.waitForTimeout(400);
    is(await ready() === 0, `${await ready()} upgrades left`);
  }],
  'no upgrades left: the shop shows what is close, and a press recruits what is missing': [WIDE, () => {
    const s = MOMENTS.middle.state();
    s.settings.tutorial = false;
    s.settings.newsSeen = 99;
    s.settings.captainsOn = false;
    s.run.loot = 1e13;
    return s;
  }, async (page) => {
    await page.keyboard.press('u');
    const goal = page.locator('.goal-chip:visible').first();
    await goal.waitFor();
    is(await page.locator('.goal-chip:visible').count() > 3, 'too few');
    const label = await goal.getAttribute('aria-label');
    const [, missing, name] = /^Recruit (\d+) of (.+)$/.exec(label);
    const owned = async () => parseInt(await page.locator('.weapon', { has: page.getByText(name, { exact: true }) }).locator('.owned').innerText(), 10);
    const before = await owned();
    await page.waitForTimeout(300);
    await goal.click();
    is(await owned() === before + Number(missing), `${label}: ${before} and then ${await owned()}`);
    await page.locator('.offer:not(.goal-chip):visible').first().waitFor();
    is(await page.locator('.goal-chip:visible').count() === 0, 'both rows at once');
  }],
  'the first of a new weapon drops onto the fight, and never catches a click': [WIDE, () => {
    const s = MOMENTS.middle.state();
    s.settings.tutorial = false;
    s.settings.newsSeen = 99;
    s.run.loot = 1e12;
    s.run.owned[8] = 0;
    s.progress.ownedEver.fill(true);
    s.progress.ownedEver[8] = false;
    return s;
  }, async (page) => {
    const reveal = page.locator('.unveil');
    is(await reveal.isHidden(), 'it shows before anything was bought');
    await page.locator('#buy-8').click();
    await reveal.waitFor();
    is(/War Elephant/.test(await reveal.innerText()), await reveal.innerText());
    is(await reveal.evaluate((node) => getComputedStyle(node).pointerEvents) === 'none', 'it catches clicks');
    await reveal.waitFor({ state: 'hidden' });
    await page.locator('#buy-8').click();
    await page.waitForTimeout(300);
    is(await reveal.isHidden(), 'the second one is news too');
  }],
  'a place you just took holds out its postcard, and one click plays it': [WIDE, () => {
    const s = MOMENTS.middle.state();
    s.settings.tutorial = false;
    s.settings.newsSeen = 99;
    s.progress.postcards.fill(0);
    s.run.territoryDamage = 1e300;
    return s;
  }, async (page) => {
    const card = page.locator('.postcard-button');
    await page.keyboard.press('Space');
    await card.waitFor();
    const title = await card.locator('b').textContent();
    await page.waitForTimeout(700);
    await card.click();
    is(await page.locator('.dialog h2').first().textContent() === title, 'another game opened');
    is(await page.locator('.play-stage').isVisible(), 'no game');
    await page.getByRole('button', { name: 'Put it back' }).click();
    is(await card.isHidden(), 'the postcard is still there');
    // A country of yours on the map does the same.
    await page.locator('#land-norway').click();
    is(await page.locator('.dialog h2').first().textContent() === 'Fish Delivery', 'the map does not open the game of Norway');
  }],
  'the thing in front of a place: a few bonks right on it, and it goes off': [WIDE, () => {
    const s = MOMENTS.middle.state();
    s.settings.tutorial = false;
    s.settings.newsSeen = 99;
    s.stats.territoriesEver = 20;
    s.run.conquered = 12;
    s.run.territoryDamage = 0;
    return s;
  }, async (page) => {
    const { x, y, width, height } = await page.locator('.battlefield').boundingBox();
    const said = page.getByText('It was very small at the top of the hill.').first();
    for (let i = 0; i < 25 && !(await said.isVisible()); i++) {
      await page.mouse.click(x + width * 0.585, y + height * 0.8);
      await wait(90);
    }
    is(await said.isVisible(), 'the snowball did not roll');
    is((await hideThen(page)).stats.stunts === 1, 'it went off more than once');
  }],
  'little things on the map: one click finds one, and it pays once': [WIDE, () => {
    const s = MOMENTS.middle.state();
    s.settings.tutorial = false;
    s.settings.newsSeen = 99;
    return s;
  }, async (page) => {
    await page.locator('#secret-bottle').click();
    is(/bigger bottle/.test(await page.locator('.dialog').textContent()), 'no story');
    is(/are 4 more on this map/.test(await page.locator('.dialog').textContent()), 'wrong count');
    await page.getByRole('button', { name: 'Nice' }).click();
    is(await page.locator('.secret.found').count() === 1, 'it does not stay found');
    await page.locator('#secret-bottle').click();
    is(await page.locator('.dialog-layer').isHidden(), 'it pays again');
  }],
  'the army marches over the map while the health drops, and never catches a click': [WIDE, () => {
    const s = MOMENTS.middle.state();
    s.settings.tutorial = false;
    s.settings.newsSeen = 99;
    s.run.territoryDamage = 0;
    // A place that takes them minutes: they walk all the time, and nobody gets to a wall meanwhile.
    s.run.conquered = 8;
    return s;
  }, async (page) => {
    const army = page.locator('.campaign-army');
    await page.locator('.campaign-guy').locator('svg, img').first().waitFor();
    const legs = await page.locator('.campaign-leg:not([hidden])').count();
    is(legs >= 4 && legs <= 7, `${legs} legs`);
    is(await page.locator('.campaign-leg.now').count() === 1, 'no way to the target');
    is(await page.locator('.campaign').evaluate((node) => getComputedStyle(node).pointerEvents) === 'none', 'it catches clicks');
    const from = await army.getAttribute('style');
    for (let i = 0; i < 60 && await army.getAttribute('style') === from; i++) await page.waitForTimeout(200);
    is(await army.getAttribute('style') !== from, 'nobody marches');
  }],
  'a captain nobody ever hired gets a big entrance, and an old friend does not': [WIDE, () => {
    const s = MOMENTS.middle.state();
    s.settings.tutorial = false;
    s.settings.newsSeen = 99;
    s.run.loot = 1e14;
    s.run.owned[0] = s.run.owned[1] = 60;
    s.run.captains[0] = s.run.captains[1] = false;
    s.progress.hiredEver[0] = false;
    s.progress.hiredEver[1] = true;
    s.progress.unlocked.captains = true;
    return s;
  }, async (page) => {
    const reveal = page.locator('.unveil');
    await page.locator('[id="offer-captain-1"]').click();
    await page.getByText('joins:', { exact: false }).first().waitFor();
    is(await reveal.isHidden(), 'an old friend makes a big entrance');
    // The row slides together first, and does not take a click meanwhile.
    await page.locator('[id="offer-captain-1"]').waitFor({ state: 'detached' });
    await page.waitForTimeout(500);
    await page.locator('[id="offer-captain-0"]').click();
    await reveal.waitFor();
    is(/New captain!\s*Gary/.test(await reveal.innerText()), await reveal.innerText());
  }],
  'fifty bonks without a break land a MEGA BONK, and a pause starts the count over': [WIDE, () => {
    const s = MOMENTS.middle.state();
    s.settings.tutorial = false;
    s.settings.newsSeen = 99;
    return s;
  }, async (page) => {
    const bonk = page.locator('#bonk');
    const spot = await bonk.boundingBox();
    await page.mouse.move(spot.x + 20, spot.y + 20);
    await page.mouse.down();
    await page.getByText(/^\d\d of 50$/).waitFor();
    await page.mouse.up();
    await bonk.getByText('Bonk.').waitFor();
    await page.mouse.down();
    await page.getByText('MEGA BONK! Every 50 bonks', { exact: false }).waitFor();
    await page.mouse.up();
    is((await hideThen(page)).stats.megaBonks === 1, 'it was not counted');
  }],
  'a new capital: Guy and its ruler are introduced once, and the siege goes on underneath': [WIDE, () => {
    const s = MOMENTS.siege.state();
    s.settings.tutorial = false;
    s.settings.newsSeen = 99;
    s.settings.autoSiege = false;
    s.progress.recordTerritories = s.run.conquered;
    return s;
  }, async (page) => {
    const card = page.locator('.versus');
    is(await card.isHidden(), 'it shows before the siege');
    await page.locator('.siege-button').click();
    await card.waitFor();
    is(/VS/.test(await card.innerText()) && /China/.test(await card.innerText()), await card.innerText());
    is(await card.evaluate((node) => getComputedStyle(node).pointerEvents) === 'none', 'it catches clicks');
    is(await card.locator('svg, img').count() === 2, 'somebody is missing');
    await card.waitFor({ state: 'hidden' });
    is(Boolean((await hideThen(page)).run.siege), 'no siege');
  }],
  'a weapon turns golden at 250: big news, a golden card, and it stays after a reload': [WIDE, () => {
    const s = MOMENTS.late.state();
    s.settings.tutorial = false;
    s.settings.newsSeen = 99;
    s.settings.captainsOn = false;
    s.run.loot = 1e40;
    s.run.owned[0] = 249;
    return s;
  }, async (page) => {
    const card = page.locator('.weapon', { has: page.locator('#buy-0') });
    is(/249 \/ 250/.test(await card.innerText()), await card.innerText());
    await page.locator('#buy-0').click();
    await page.locator('.unveil.golden').waitFor();
    is(/Solid gold!\s*Rock/.test(await page.locator('.unveil').innerText()), await page.locator('.unveil').innerText());
    await page.locator('.weapon.golden').waitFor();
    await page.waitForTimeout(1200);
    await page.reload();
    await page.locator('.weapon.golden').waitFor();
  }],
  'the race: the last Guy stands on the map, and gives a high five to whoever is ahead': [WIDE, () => {
    const s = MOMENTS.middle.state();
    s.settings.tutorial = false;
    s.settings.newsSeen = 99;
    s.run.time = 250;
    s.progress.prestiges = 1;
    s.progress.family = [{ generation: 1, seed: 12345, medals: 5, territories: 7, seconds: 1500, bonks: 3 }];
    s.progress.trail = [30, 100, 300, 600, 900, 1200, 1500];
    return s;
  }, async (page) => {
    const rival = page.locator('.rival');
    // He walks to his place first. A pointer that got there before him would miss him.
    let before = '';
    for (let now = JSON.stringify(await rival.boundingBox()); now !== before; now = JSON.stringify(await rival.boundingBox())) {
      before = now;
      await page.waitForTimeout(250);
    }
    // The page moves a little when a siege starts, so a pointer can miss him once.
    const wish = page.getByText('He wants to give you a high five.');
    for (let i = 0; i < 8 && !(await wish.isVisible()); i++) {
      await rival.hover({ force: true });
      await page.waitForTimeout(400);
    }
    await wish.waitFor({ timeout: 2000 });
    await rival.click({ force: true });
    await page.getByText('High five!', { exact: false }).first().waitFor();
    const { fives } = (await hideThen(page)).run;
    is(fives === 1, `${fives} high fives`);
    is(!(await rival.evaluate((node) => node.classList.contains('ready'))), 'he wants another one');
  }],
  'the giant machine: hidden at first, built piece by piece, and fired once in a siege': [WIDE, () => {
    const s = MOMENTS.spaceLate.state();
    s.settings.tutorial = false;
    s.settings.newsSeen = 99;
    s.progress.prestiges = 2;
    s.progress.build = 0;
    s.run.conquered = 7;
    s.run.siege = null;
    s.run.capitalTime = 0;
    s.run.wall = 1e30;
    s.run.loot = 1e25;
    return s;
  }, async (page) => {
    const build = page.locator('.build-card .buy');
    for (let i = 0; i < 5; i++) {
      await page.getByText(`${i} of 5 pieces`).waitFor();
      is(await page.locator('.fire-button').isHidden(), 'it fires before it is done');
      await build.click();
    }
    await page.getByText('The Moon Slingshot is ready!', { exact: false }).waitFor();
    await page.locator('.build-card').waitFor({ state: 'hidden' });
    await page.getByRole('button', { name: 'Siege!' }).click();
    await page.getByRole('button', { name: 'Throw the moon!' }).click();
    await page.getByText('20% broken', { exact: false }).waitFor();
    is(await page.locator('.fire-button').isHidden(), 'it can fire twice');
    const state = await hideThen(page);
    is(state.progress.build === 5 && state.run.fired, `pieces ${state.progress.build}`);
  }],
  'the showdown: lose one, fight again, win it, and get the stars': [WIDE, () => {
    const s = MOMENTS.telescope.state();
    s.settings.tutorial = false;
    s.progress.notesDone.world = true;
    return s;
  }, async (page) => {
    await page.getByRole('button', { name: 'Showdown!' }).click();
    await page.keyboard.press('Space');
    await page.getByText('Nothing lost. Try again!').waitFor({ timeout: 60000 });
    await page.getByRole('button', { name: 'Fight again' }).click();
    // Looks at the picture like a player: something low, something high, or something yellow comes close.
    await page.evaluate(() => {
      const canvas = document.querySelector('.play-sheet');
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      const one = canvas.width / 640;
      const key = (type, name) => window.dispatchEvent(new KeyboardEvent(type, { key: name, bubbles: true }));
      const count = (y, tall, like) => {
        const { data } = ctx.getImageData(212 * one, y * one, 34 * one, tall * one);
        let n = 0;
        for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 200 && like(data[i], data[i + 1], data[i + 2])) n += 1;
        return n / one / one;
      };
      const ink = (r, g, b) => b > r + 70 && b > 90;
      const yellow = (r, g, b) => r > 200 && b < r - 60 && g > 150;
      let rest = 0;
      let last = 0;
      const look = (now) => {
        if (!canvas.isConnected) return;
        requestAnimationFrame(look);
        if (now - last > 160 && document.querySelector('.play-status').textContent) { last = now; if (now > rest) key('keydown', ' '); }
        if (now < rest) return;
        const what = count(230, 55, yellow) > 150 ? ' ' : count(276, 38, ink) > 25 ? 'ArrowUp' : count(198, 45, ink) > 25 ? 'ArrowDown' : '';
        if (!what) return;
        rest = now + 420;
        if (what !== ' ') key('keydown', what);
        setTimeout(() => key('keyup', what), 300);
        if (what === ' ') for (const wait of [0, 60, 120, 180, 240]) setTimeout(() => key('keydown', ' '), wait);
      };
      requestAnimationFrame(look);
    });
    await page.getByText('Gregory bows.').waitFor({ timeout: 120000 });
    await page.getByRole('button', { name: 'Leave' }).click();
    is(await page.locator('.showdown-button').isHidden(), 'the button is still there');
    const state = await hideThen(page);
    is(state.showdowns[0] > 0 && state.stats.bossesBeaten === 1 && state.hats.includes('fish'), `stars ${state.showdowns}`);
  }],
  'an older save hears what is new, once': [WIDE, () => {
    const s = MOMENTS.late.state();
    s.settings.tutorial = false;
    s.settings.newsSeen = 0;
    s.stats.territoriesEver = 30;
    return s;
  }, async (page) => {
    await page.locator('.news-list').waitFor();
    is(await page.locator('.news-list li').count() === 6, 'there are not six things in the news');
    await wait(1000);
    await page.getByRole('button', { name: 'Show me' }).click();
    is((await hideThen(page)).settings.newsSeen > 5, 'the news will come again');
  }],
  'hats: earn one, put it on, and it is still there after a reload': [WIDE, () => {
    const s = MOMENTS.middle.state();
    s.stats.siegesWon = 3;
    s.stats.letters = 3;
    s.settings.tutorial = false;
    return s;
  }, async (page) => {
    await wait(1500);
    is((await page.locator('.messages').innerText()).includes('New hat: Cooking Pot'), 'nobody said there is a new hat');
    await tab(page, 'More');
    await page.getByRole('button', { name: 'Dress up', exact: true }).click();
    await page.getByRole('button', { name: 'Goose', exact: true }).click();
    await page.getByRole('button', { name: 'Green', exact: true }).click();
    const pot = page.locator('.hat', { hasText: 'Cooking Pot' });
    await pot.click();
    is(await pot.getAttribute('aria-pressed') === 'true', 'the pot is not on');
    is((await page.locator('.hat', { hasText: 'Paper Boat' }).innerText()).includes('3 of 4'), 'the boat does not say how far it is');
    await page.locator('.hat', { hasText: 'Paper Boat' }).click({ force: true });
    is(await pot.getAttribute('aria-pressed') === 'true', 'a hat that was not earned can be worn');
    const { settings } = await hideThen(page);
    is(settings.hat === 'pot', 'the pot is not saved');
    is(settings.sign === 'goose' && settings.cloth === 'green', 'the flag is not saved');
  }],
  'the map: attack the place you pick': [WIDE, () => {
    const s = MOMENTS.middle.state();
    s.run.conquered = 4;
    s.run.territoryDamage = 0;
    s.run.owned.fill(0);
    s.run.owned[0] = 1;
    s.run.captains.fill(false);
    s.progress.firstCapitalDone = true;
    return s;
  }, async (page) => {
    is((await page.locator('.next-place').count()) === 3, 'there are not three places to pick from');
    await page.locator('.next-place', { hasText: 'Madagascar' }).click();
    is((await page.locator('.target-name').innerText()).includes('Madagascar'), 'the button does not work');
    await page.locator('#land-kenya .land-hit').click({ force: true });
    is((await page.locator('.target-name').innerText()).includes('Kenya'), 'the map does not work');
    const { run } = await hideThen(page);
    is(run.order[4] === 'kenya', `wrong order: ${run.order}`);
  }],
  'a letter: read it, answer it, get the loot': [WIDE, () => {
    const s = MOMENTS.late.state();
    Object.assign(s.run, { letter: 'statueNose', letterFrom: 'egypt', drop: null });
    return s;
  }, async (page) => {
    await page.locator('.letter-button').click();
    await wait(300);
    is((await page.locator('.letter-text').innerText()).includes('in Egypt.'), 'the letter does not say who wrote it');
    await page.getByRole('button', { name: 'Big nose' }).click();
    is((await page.locator('.letter-gift').innerText()).includes('loot'), 'no gift');
    await page.getByRole('button', { name: 'Nice' }).click();
    is(await page.locator('.letter-button').isHidden(), 'the letter is still there');
    is((await hideThen(page)).stats.letters === 1, 'the letter was not counted');
  }],
  'Buy all buys every yellow upgrade': [WIDE, () => MOMENTS.spaceLate.state(), async (page) => {
    const ready = page.locator('.offer.ready:not(.gone)');
    is((await ready.count()) > 2, 'too little to buy for this check');
    await page.locator('.offers-all').click();
    await wait(1200);
    is((await ready.count()) < 2, 'yellow upgrades are left');
    is(!(await page.locator('.offers-all').isVisible()), 'the button stayed');
  }],
  'a dare: say go, do it, pick a prize': [WIDE, () => {
    const s = moment({ level: 'galaxy', weapons: [70, 55, 40, 28, 14, 4], conquered: 5, loot: 5e6, captains: 4 });
    s.run.dareIn = 0.5;
    return s;
  }, async (page) => {
    await page.getByText('Dare: Bonk 45 times').waitFor();
    await page.getByRole('button', { name: 'Go!' }).click();
    // As fast as a quick hand, not faster: more than 15 bonks a second do not count.
    await page.evaluate(() => { const hand = setInterval(() => document.querySelector('#bonk').click(), 90); setTimeout(() => clearInterval(hand), 7000); });
    await page.getByText('You did it! Pick a prize:').waitFor();
    const before = await barLeft(page);
    await page.getByRole('button', { name: 'One big bonk' }).click();
    is(await page.locator('.dare').isHidden(), 'the note stays after the prize');
    await page.waitForTimeout(600);
    const after = await barLeft(page);
    is(after < before - 0.04, `the prize did nothing: ${before} to ${after}`);
  }],
  ...Object.fromEntries(['earth', 'solar', 'galaxy', 'universe', 'multiverse'].map((level) => [`two bonuses at once cover no button: ${level}`, [WIDE, () => {
    const s = moment({ level, weapons: [160, 150, 130, 110, 90, 70, 50, 32, 14, 3], conquered: 9, loot: 4e11, captains: 8, upgrades: 4, prestiges: 4, medals: 300, perks: level === 'multiverse' ? ['paperStack', 'everyFamily', 'muscleMemory', 'ghostwriter'] : [] });
    s.run.frenzy = 60;
    s.run.fever = 60;
    return s;
  }, async (page) => {
    if (level === 'multiverse') is(await page.locator('.strip').getByText('Auto', { exact: true }).isVisible(), 'the Auto button is not there, so this tests nothing');
    is(await page.getByText('War Frenzy').first().isVisible() && await page.getByText('Bonk Fever').first().isVisible(), 'no bonus on the page');
    const bad = await page.evaluate(() => {
      const box = (e) => e.getBoundingClientRect();
      const hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
      const edge = box(document.querySelector('.field')).right + 1;
      const buttons = [...document.querySelectorAll('.strip button')].filter((e) => e.offsetParent);
      const tags = [...document.querySelectorAll('.buffs .tag')];
      return [
        ...buttons.filter((e) => box(e).right > edge).map((e) => `sticks out: ${e.className}`),
        ...buttons.filter((e) => [...tags, ...buttons].some((t) => t !== e && hit(box(t), box(e)))).map((e) => `covered: ${e.className}`),
      ];
    });
    is(bad.length === 0, bad.join(', '));
  }]])),
  'text and button sizes on a phone': [PHONE, LATE, async (page) => {
    for (const name of ['Army', 'Map', 'Legends', 'More']) {
      await tab(page, name);
      await wait(150);
      const bad = await page.evaluate(() => {
        const found = [];
        for (const e of document.querySelectorAll('.page *')) {
          if (e.closest('svg') || !e.getClientRects().length) continue;
          const box = e.getBoundingClientRect();
          if ([...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 15) found.push(`small text: ${e.className}`);
          if (e.tagName === 'BUTTON' && (box.height < 43.5 || box.width < 43.5)) found.push(`small button: ${e.className} ${box.width | 0}x${box.height | 0}`);
        }
        return [...new Set(found)];
      });
      is(bad.length === 0, `${name}: ${bad.join(', ')}`);
    }
  }],
};

const only = process.argv[2];
const stop = await servePreview();
const browser = await openChrome();
const queue = Object.entries(CHECKS).filter(([name]) => !only || name.includes(only));
let failed = 0;
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let job = queue.shift(); job; job = queue.shift()) {
    const [name, [view, state, run, extra = {}]] = job;
    const context = await browser.newContext({ ...view, ...extra.context, permissions: ['clipboard-read', 'clipboard-write'] });
    const page = await context.newPage();
    const errors = watchErrors(page);
    try {
      if (extra.init) await page.addInitScript(extra.init);
      if (extra.init) await page.goto(URL_BUILT);
      else await startWith(page, typeof state === 'function' ? state() : state ? moment(state) : null);
      await wait(400);
      await run(page, context);
      is(errors.length === 0, `errors on the page: ${errors}`);
      console.log(`ok    ${name}`);
    } catch (error) {
      failed += 1;
      console.log(`FAIL  ${name}\n      ${String(error.message).split('\n').slice(0, 4).join('\n      ')}`);
    }
    await context.close();
  }
}));
await browser.close();
stop();
console.log(failed ? `${failed} failed` : 'everything works');
process.exit(failed ? 1 : 0);
