/** Shared by the browser checks: serves the built game and opens the installed Chrome. */
import { spawn } from 'node:child_process';
import { chromium } from 'playwright-core';

export const URL_BUILT = 'http://localhost:4173/';

export async function servePreview() {
  const child = spawn('npx', ['vite', 'preview', '--port', '4173', '--strictPort'], { stdio: 'ignore', detached: true });
  for (let i = 0; i < 100; i++) {
    try {
      if ((await fetch(URL_BUILT)).ok) return () => {
        try {
          process.kill(-child.pid);
        } catch {
          // Another check was serving the game already, so ours never started.
        }
      };
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
  throw new Error('the preview server did not start');
}

export function openChrome() {
  if (!process.env.CHROME_PATH) throw new Error('Set CHROME_PATH to an installed Chrome.');
  return chromium.launch({ executablePath: process.env.CHROME_PATH, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
}

/** Fails loudly on any page error or console error. */
export function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  return errors;
}
