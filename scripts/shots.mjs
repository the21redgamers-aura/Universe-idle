/** Screenshots of the built game at several moments and widths: node scripts/shots.mjs outDir [moment,...] [width,...] */
import { mkdirSync } from 'node:fs';
import { openChrome, servePreview, URL_BUILT, watchErrors } from './browser.mjs';
import { MOMENTS, startWith } from './moments.mjs';

const [out = '.shots', only, widths = '360,768,1366'] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const HEIGHTS = { 360: 640, 768: 1024, 1366: 768 };
const stop = await servePreview();
const browser = await openChrome();
try {
  const jobs = Object.entries(MOMENTS).filter(([name]) => !only || only === 'all' || only.split(',').includes(name));
  const queue = widths.split(',').flatMap((width) => jobs.map(([name, moment]) => ({ width, name, ...moment })));
  // A few pages at a time keeps it quick without overloading the machine.
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      const { width, name, state, after } = job;
      const context = await browser.newContext({ viewport: { width: Number(width), height: HEIGHTS[width] ?? 800 }, hasTouch: Number(width) < 800, isMobile: Number(width) < 800 });
      const page = await context.newPage();
      const errors = watchErrors(page);
      await startWith(page, state?.());
      await page.waitForTimeout(500);
      if (after) await after(page, Number(width));
      await page.waitForTimeout(400);
      await page.screenshot({ path: `${out}/${name}-${width}.png` });
      const wide = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth || [...document.querySelectorAll('.page *')].some((e) => e.getBoundingClientRect().right > innerWidth + 1 && getComputedStyle(e).visibility !== 'hidden' && !e.closest('svg, .offers')));
      console.log(name, width, wide ? 'TOO WIDE' : 'ok', errors.length ? errors : '');
      await context.close();
    }
  }));
} finally {
  await browser.close();
  stop();
}
