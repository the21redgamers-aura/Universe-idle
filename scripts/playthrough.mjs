/**
 * Plays the built game through its real buttons from the first bonk to the first retirement, with the clock sped up.
 * node scripts/playthrough.mjs [width] [outDir]
 */
import { mkdirSync } from 'node:fs';
import { openChrome, servePreview, URL_BUILT, watchErrors } from './browser.mjs';

const width = Number(process.argv[2] ?? 1366);
const out = process.argv[3] ?? '.shots';
const SPEED = 40;
mkdirSync(out, { recursive: true });
const stop = process.env.SERVED ? () => {} : await servePreview();
const browser = await openChrome();
const phone = width < 800;
const page = await browser.newPage({ viewport: { width, height: phone ? 640 : 768 }, hasTouch: phone, isMobile: phone });
const errors = watchErrors(page);
await page.addInitScript((speed) => {
  const realNow = Date.now.bind(Date);
  const began = realNow();
  Date.now = () => began + (realNow() - began) * speed;
  const realPerformance = performance.now.bind(performance);
  performance.now = () => realPerformance() * speed;
  const realFrame = requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (run) => realFrame((at) => run(at * speed));
}, SPEED);
await page.goto(URL_BUILT);

const log = [];
const started = Date.now();
const minutes = () => (((Date.now() - started) * SPEED) / 60000).toFixed(1);
const seen = async (what) => {
  log.push(`${minutes()} min: ${what}`);
  await page.screenshot({ path: `${out}/play-${width}-${String(log.length).padStart(2, '0')}.png` });
};
const visibleText = async () => page.evaluate(() => document.querySelector('.page').innerText.replace(/\s+/g, ' ').trim());
console.log('first page says:', JSON.stringify(await visibleText()));

/** One look at the page by a player who only knows what the page shows. */
const step = () => page.evaluate(() => {
  const shown = (e) => e && e.offsetParent !== null;
  const press = (e) => e.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
  const note = document.querySelector('.note');
  const result = { note: shown(note) ? note.querySelector('span:nth-child(2)').textContent : '', retire: false, dialog: '' };
  const dialog = document.querySelector('.dialog-layer .dialog');
  if (dialog) result.dialog = dialog.innerText;
  const siege = document.querySelector('.siege-button');
  if (shown(siege) && siege.classList.contains('ready')) press(siege);
  const hold = { key: ' ', bubbles: true };
  for (let i = 0; i < 3; i++) {
    window.dispatchEvent(new KeyboardEvent('keydown', hold));
    window.dispatchEvent(new KeyboardEvent('keyup', hold));
  }
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'c' }));
  const offer = [...document.querySelectorAll('.offer.ready:not(.gone)')].filter(shown)[0];
  if (offer) press(offer);
  const buys = [...document.querySelectorAll('.buy[aria-disabled="false"]')].filter(shown);
  if (buys.length) press(buys[buys.length - 1]);
  const retire = [...document.querySelectorAll('.tab-legends')].find(shown);
  result.retire = Boolean(retire);
  result.taken = document.querySelectorAll('.land.taken').length;
  return result;
});

let lastNote = '';
let lastTaken = 0;
let reached = false;
let noteSince = 0;
while (Date.now() - started < 170_000 && !reached) {
  const look = await step();
  if (look.note && look.note !== lastNote) {
    noteSince = Date.now();
    await seen(`note "${(lastNote = look.note)}"`);
  } else if (look.note && Date.now() - noteSince > 1500) await page.evaluate(() => document.querySelector('.note-close').click());
  if (look.taken > lastTaken) log.push(`${minutes()} min: ${(lastTaken = look.taken)} taken`);
  if (look.dialog) throw new Error(`unexpected dialog: ${look.dialog}`);
  reached = look.retire;
  await page.waitForTimeout(40);
}
if (!reached) throw new Error(`never got to retire\n${log.join('\n')}`);
await page.locator('.tab-legends').click();
await seen('Legends page');
await page.locator('#retire').click();
await seen('retire dialog');
await page.locator('.start', { hasText: 'Egypt' }).click();
await page.locator('.dialog .main').click();
await page.waitForTimeout(500);
await seen('retired');
await page.waitForTimeout(900);
await seen('Guy II, choosing perks');
if (phone) {
  await page.locator('#perk-familyBusiness').tap();
  await page.locator('.card-action').tap();
} else await page.locator('#perk-familyBusiness').click();
await page.waitForTimeout(300);
const perk = await page.locator('#perk-familyBusiness').getAttribute('class');
await seen(`perk bought: ${perk}`);
if (!perk.includes('has')) throw new Error('the perk was not bought');
await page.reload();
await page.waitForTimeout(400);
if (!(await page.locator('.top-medals').isVisible())) throw new Error('medals are gone after a refresh');
console.log(log.join('\n'));
console.log(errors.length ? errors : 'no errors');
await browser.close();
stop();
if (errors.length) process.exit(1);
