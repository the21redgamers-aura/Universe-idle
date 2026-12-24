/**
 * Plays the built game to the very end through its real buttons, 50x faster, doing only what the page suggests.
 * Looks for broken numbers, sideways scrolling, errors and lost progress on the way.
 * node scripts/whole-game.mjs [outDir] [Rome|Mongolia|Egypt]   (takes a few minutes)
 * node scripts/whole-game.mjs [outDir] Volcano solar   starts right after the Telescope instead
 */
import { mkdirSync } from 'node:fs';
import { openChrome, servePreview, URL_BUILT, watchErrors } from './browser.mjs';
import { moment, startWith } from './moments.mjs';
import { LEVELS } from '../src/data/levels/index.ts';

const out = process.argv[2] ?? '.shots';
const start = process.argv[3] ?? 'Rome';
const level = process.argv[4] ?? 'earth';
const places = LEVELS[level].numbers.territoryHealth.length;
const SPEED = 50;
const GIVE_UP_HOURS = 6;
mkdirSync(out, { recursive: true });
const stop = process.env.SERVED ? () => {} : await servePreview();
const browser = await openChrome();
const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
const errors = watchErrors(page);
await page.addInitScript((speed) => {
  // Game time goes on where it was after a refresh.
  const before = Number(sessionStorage.getItem('test-clock') ?? 0);
  const realNow = Date.now.bind(Date);
  const began = realNow();
  Date.now = () => Math.round(began + before + (realNow() - began) * speed);
  addEventListener('pagehide', () => sessionStorage.setItem('test-clock', String(before + (realNow() - began) * (speed - 1))));
  const realPerformance = performance.now.bind(performance);
  performance.now = () => realPerformance() * speed;
  const realFrame = requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (run) => realFrame((at) => run(at * speed));
}, SPEED);
if (level === 'earth') await page.goto(URL_BUILT);
else await startWith(page, moment({ level }));

const step = () => page.evaluate(() => {
  const shown = (e) => e && e.offsetParent !== null;
  const press = (e) => e.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
  const all = (css) => [...document.querySelectorAll(css)].filter(shown);
  const key = (k) => ['keydown', 'keyup'].forEach((type) => window.dispatchEvent(new KeyboardEvent(type, { key: k, bubbles: true })));
  const text = document.body.innerText;
  const dialog = document.querySelector('.dialog-layer .dialog');
  const result = {
    odd: text.match(/.{0,30}\b(NaN|undefined|null|Infinity|\[object).{0,20}/)?.[0] ?? '',
    wide: document.documentElement.scrollWidth > innerWidth + 1,
    taken: document.querySelectorAll('.land.taken').length,
    dialog: dialog?.innerText ?? '',
    note: all('.note')[0]?.innerText ?? '',
    good: false,
  };
  if (dialog) return result;
  const siege = all('.siege-button')[0];
  const estimate = Number(all('.siege-estimate')[0]?.innerText.match(/([\d.]+)%/)?.[1] ?? 0);
  if (siege && (siege.classList.contains('ready') || estimate > 45)) press(siege);
  for (const letter of 'fjdkslag') key(letter);
  key('c');
  key(' ');
  all('.red-button').forEach(press);
  // The visitors: defend while they come, attack the rest of the time.
  const [attack, defend] = all('.stances:not(.hands) .mode');
  if (attack) press(all('.landing').length ? defend : attack);
  // The old Guys: throw what beats what they show.
  const hands = all('.hands .mode');
  const theirs = all('.duel')[0]?.innerText.split('!')[0];
  if (hands.length && theirs) press(hands[{ Rock: 1, Paper: 2, Scissors: 0 }[theirs]]);
  for (const offer of all('.offer.ready:not(.gone)')) press(offer);
  for (const buy of all('.buy[aria-disabled="false"]').reverse().slice(0, 3)) press(buy);
  // The star says it is a good time. It lives on the Legends page, so look there now and then, like a player.
  result.legends = all('.tab-legends').length > 0;
  return result;
});
const press = (css) => page.evaluate((c) => document.querySelector(c)?.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 })), css);
const playTime = async () => page.evaluate(() => {
  const keys = Object.keys(localStorage).filter((k) => /\/(auto|prestige)\/\d+$/.test(k)).sort((a, b) => Number(b.split('/').pop()) - Number(a.split('/').pop()));
  const text = localStorage.getItem(keys[0]) ?? ':{}';
  const s = JSON.parse(text.slice(text.indexOf(':') + 1));
  return s.stats ? { minutes: s.stats.playTime / 60, run: s.run.time / 60, conquered: s.run.conquered, medals: s.progress.medalsEarned, prestiges: s.progress.prestiges, perks: s.progress.perks.length } : null;
});

const problems = new Set();
const began = Date.now();
const hours = () => ((Date.now() - began) * SPEED) / 3600e3;
let looks = 0;
let runs = 0;
let done = false;
let most = 0;
let lastCapture = 0;
let longest = { minutes: 0, at: 0 };
while (!done && hours() < GIVE_UP_HOURS) {
  const look = await step();
  looks += 1;
  if (look.odd) problems.add(`odd text: ${look.odd}`);
  if (look.wide) problems.add('sideways scrolling');
  if (look.taken !== most) {
    const waited = (hours() - lastCapture) * 60;
    if (look.taken > most && waited > longest.minutes) longest = { minutes: waited, at: most };
    most = look.taken;
    lastCapture = hours();
  }
  if (look.dialog) {
    if (/is yours/.test(look.dialog)) {
      done = true;
      await page.screenshot({ path: `${out}/whole-end.png` });
      console.log(look.dialog.replace(/\n+/g, ' | '));
    } else problems.add(`unexpected dialog: ${look.dialog.slice(0, 60)}`);
    await press('.dialog .main');
  }
  if (look.legends && looks % 40 === 0) {
    await press('.tab-legends');
    await page.waitForTimeout(30);
    const good = await page.evaluate(() => document.querySelector('.good-time')?.offsetParent !== null && document.querySelector('#retire').getAttribute('aria-disabled') !== 'true');
    if (good && !(await page.evaluate(() => document.querySelector('.dialog-layer .dialog')))) {
      await press('#retire');
      await page.waitForTimeout(30);
      await page.evaluate((name) => [...document.querySelectorAll('.start')].find((e) => e.innerText.includes(name))?.click(), start);
      await press('.dialog .main');
      await page.waitForTimeout(150);
      await page.evaluate(() => { for (let i = 0; i < 20; i++) document.querySelectorAll('.perk.ready').forEach((e) => e.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))); });
      await page.waitForTimeout(150);
      runs += 1;
      const before = await playTime();
      await page.screenshot({ path: `${out}/whole-run-${runs}.png` });
      await page.reload();
      await page.waitForTimeout(150);
      const after = await playTime();
      if (after.prestiges !== runs || after.medals < before.medals || after.perks < before.perks) problems.add(`a refresh after retirement ${runs} lost something: ${JSON.stringify({ before, after })}`);
      console.log(`Guy ${runs} retired at ${before.minutes.toFixed(0)} min with ${most} taken. Medals ${Math.round(before.medals)}, perks ${before.perks}.`);
      most = 0;
      lastCapture = hours();
    }
    if (await page.evaluate(() => document.querySelector('.tab-extra').classList.contains('good'))) {
      await press('.tab-extra');
      await page.waitForTimeout(30);
      await press('.topic.ready');
      await press('.friend:not(.unknown)');
    }
    await press('.tab-army');
  }
  await page.waitForTimeout(25);
}
if (done) {
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/whole-after.png` });
  await page.reload();
  await page.waitForTimeout(400);
  const after = await playTime();
  if (after.conquered < places) problems.add('the finished level was lost after a refresh');
  if (await page.locator('.dialog').isVisible()) problems.add(`the end dialog comes back: ${(await page.locator('.dialog').innerText()).slice(0, 80)}`);
  console.log(`Everything taken after ${after.minutes.toFixed(0)} minutes of play and ${runs} retirements. Longest wait for a territory: ${longest.minutes.toFixed(1)} min, with ${longest.at} taken.`);
} else problems.add(`not finished after ${GIVE_UP_HOURS} hours of game time, ${most} taken`);
for (const error of errors) problems.add(error);
console.log(problems.size ? [...problems].join('\n') : 'no problems');
await browser.close();
stop();
process.exit(problems.size ? 1 : 0);
