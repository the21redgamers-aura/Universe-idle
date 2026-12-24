/** npm run sim: plays the real engine with fake players and prints a pacing report. `npm run sim -- solar` does one level. */
import { LEVELS } from '../src/data/levels/index.ts';
import type { LevelDef } from '../src/data/types.ts';
import { PLAYERS, type Summary } from './players.ts';
import { simulate } from './pool.ts';

const table = (rows: string[][]): void => {
  const widths = rows[0].map((_, c) => Math.max(...rows.map((row) => row[c].length)));
  for (const row of rows) console.log('  ' + row.map((cell, c) => cell.padEnd(widths[c])).join('  '));
};
const yesNo = (value: boolean): string => (value ? 'yes' : 'NO');

async function report(level: LevelDef): Promise<void> {
  console.log(`\nONE GUY, ONE ROCK: pacing report for ${level.name}, average of 5 seeds\n`);
  const header = [
    'Player', 'Start', 'All taken', 'Hours', 'Runs', 'First prestige', 'Longest at a capital', 'Longest gap', 'Every run further',
  ];
  const startName = (id: string): string => level.starts.find((start) => start.id === id)!.name;
  const line = (s: Summary): string[] => [
    s.player, startName(s.start), yesNo(s.finished), s.hours.toFixed(2), s.runs.toFixed(1),
    `${s.firstPrestigeMinutes.toFixed(1)} min`, `${s.longestCapitalMinutes.toFixed(1)} min`,
    `${s.longestGapMinutes.toFixed(1)} min`, yesNo(s.everyRunGoesFurther),
  ];
  const summaries = await simulate(Object.values(PLAYERS), level.starts.map((start) => start.id), level.id);
  table([header, ...summaries.map(line)]);

  const sample = summaries[0].results[0];
  console.log(`\nOne active run-through from ${startName(sample.start)}\n`);
  table([
    ['Run', 'Minutes', 'Medal bonus', 'Taken', 'Best weapon'],
    ...sample.runs.map((run, i) => [
      String(i + 1), run.minutes.toFixed(0), `${run.medalMult.toFixed(1)}x`, String(run.territories),
      level.weapons[run.bestWeapon].name,
    ]),
  ]);
  console.log('\nFirst run, minute each weapon was first bought\n');
  table(sample.runs[0].firstOwned.flatMap((minute, i) => (minute == null ? [] : [[level.weapons[i].name, minute.toFixed(1)]])));
  console.log('');
}

const only = process.argv[2];
for (const level of Object.values(LEVELS)) if (!only || level.id === only) await report(level);
