/** Takes a picture of the drawing gallery: node scripts/gallery.mjs out.png */
import { createServer } from 'vite';
import { openChrome, watchErrors } from './browser.mjs';

const server = await createServer({ server: { port: 4180 }, logLevel: 'error' });
await server.listen();
const browser = await openChrome();
const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });
const errors = watchErrors(page);
await page.goto('http://localhost:4180/gallery.html' + (process.env.PAPER ? `?${process.env.PAPER}` : ''));
await page.waitForSelector('section svg');
await page.waitForTimeout(300);
const only = process.argv[3];
const target = only ? page.locator('section').nth(Number(only)) : page;
await target.screenshot({ path: process.argv[2] ?? '.shots/gallery.png', ...(only ? {} : { fullPage: true }) });
console.log(errors.length ? errors : 'no errors');
await browser.close();
await server.close();
