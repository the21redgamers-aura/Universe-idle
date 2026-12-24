/** Frame rate with a full 150 figure army, while bonking: node scripts/fps.mjs */
import { openChrome, servePreview, watchErrors } from './browser.mjs';
import { moment, startWith } from './moments.mjs';
import { figureCounts } from '../src/ui/formation.ts';

const state = () => moment({ weapons: Array(20).fill(300), conquered: 21, loot: 1e20, prestiges: 5, medals: 100, captains: 20, upgrades: 6 });
const figures = figureCounts(Array(20).fill(300)).reduce((a, b) => a + b);
const stop = await servePreview();
const browser = await openChrome();
for (const [name, view, slow] of [['laptop 1366', { viewport: { width: 1366, height: 768 } }, 1], ['laptop, processor 4x slower', { viewport: { width: 1366, height: 768 } }, 4], ['phone 360, processor 4x slower', { viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, 4]]) {
  const context = await browser.newContext(view);
  const page = await context.newPage();
  const errors = watchErrors(page);
  await startWith(page, state());
  await (await context.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: slow });
  await page.waitForTimeout(1500);
  const result = await page.evaluate(() => new Promise((done) => {
    const gaps = [];
    const work = [];
    const channel = new MessageChannel();
    const bonk = setInterval(() => ['keydown', 'keyup'].forEach((t) => window.dispatchEvent(new KeyboardEvent(t, { key: ' ' }))), 80);
    let last = 0;
    const end = performance.now() + 6000;
    requestAnimationFrame(function step(now) {
      if (last) gaps.push(now - last);
      last = now;
      const began = performance.now();
      requestAnimationFrame(step);
      channel.port1.onmessage = () => work.push(performance.now() - began);
      channel.port2.postMessage(0);
      if (now > end) {
        clearInterval(bonk);
        gaps.sort((a, b) => a - b);
        work.sort((a, b) => a - b);
        done({ fps: (1000 * gaps.length) / gaps.reduce((a, b) => a + b), slowest1percent: gaps[Math.floor(gaps.length * 0.99)], work: work[work.length >> 1], work99: work[Math.floor(work.length * 0.99)] });
      }
    });
  }));
  console.log(`${name}, ${figures} figures: ${result.fps.toFixed(1)} fps, 99% of frames within ${result.slowest1percent.toFixed(1)} ms, work per frame ${result.work.toFixed(1)} ms (99%: ${result.work99.toFixed(1)} ms)`, errors.length ? errors : '');
  await context.close();
}
await browser.close();
stop();
