# One Guy, One Rock

A browser idle game. **The full design is in GAME_PLAN.md. Read the matching section before building each part.**
Progress, decisions and known problems live in PROGRESS.md. If you lose track, read that and `git log` first.

**Earth, the Solar System, the Galaxy and the Universe are built.** The user allowed finishing the game. The Multiverse and the ending are next.

## Commands
- `npm install` install
- `npm run dev` play while building
- `npm test` unit and pacing tests
- `npm run typecheck` strict TypeScript (the engine is checked without DOM types)
- `npm run sim` fake players and a pacing report
- `npm run build` makes the single file `dist/index.html`
- `npm run release` builds and renews `PLAY-ME.html`, the file the user downloads and plays. Run it before every push that changes the game
- `npm run preview` serves the built file on port 4173
- `node scripts/check.mjs` uses the built game in a browser (needs `CHROME_PATH`). More checks are listed in PROGRESS.md

## Rules that always apply (GAME_PLAN.md section 2)
1. Never lose a save. This matters more than any feature.
2. Never make the player wait with nothing to do. Pacing targets are tests: fix the numbers, never the test.
3. Every number lives in `src/data`, never inside logic or UI code.
4. `src/engine` never touches the DOM. The simulator runs it in plain Node.
5. One new thing at a time. A system stays hidden until it unlocks.
6. Explain everything in the game, with real numbers on hover or tap cards.
7. No flashing or strobing. Shake is small and optional. Respect `prefers-reduced-motion`.
8. No ads, purchases, fake timers or guilt.
9. Original art and text only, drawn in code.
10. Jokes are about food, geography, animals, weather and Guy being underqualified. Never nationality, religion, race, real wars or politicians.
11. Works at 360px wide and at 1366x768 with no sideways scrolling.

## Working habits
- One feature at a time: read its section, build, test, update PROGRESS.md, commit, push.
- No placeholders, TODOs, stub buttons or half-finished features.
- Never special-case, delete, skip or loosen a test to make it pass.
- A feature passes only after it was used in a real browser (Playwright with `CHROME_PATH`).
- Import with `.ts` extensions: Node runs the simulator directly from source.
- No browser `alert()` or `confirm()`. New shop items go at the end, never under the cursor.
