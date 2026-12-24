/** npm run sim: plays the real engine with fake players and prints a pacing report. */
import { EARTH } from '../src/data/levels/earth.ts';
import { PLAYERS, type Summary } from './players.ts';
import { simulate } from './pool.ts';

const table = (rows: string[][]): void => {
  const widths = rows[0].map((_, c) => Math.max(...rows.map((row) => row[c].length)));
  for (const row of rows) console.log('  ' + row.map((cell, c) => cell.padEnd(widths[c])).join('  '));
};
const yesNo = (value: boolean): string => (value ? 'yes' : 'NO');

console.log('\nONE GUY, ONE ROCK: pacing report for Earth, average of 5 seeds\n');
const header = [
  'Player', 'Start', 'All 25', 'Hours', 'Runs', 'First prestige', 'Longest at a capital', 'Longest gap', 'Every run further',
];
const startName = (id: string): string => EARTH.starts.find((start) => start.id === id)!.name;
const line = (s: Summary): string[] => [
  s.player, startName(s.start), yesNo(s.finished), s.hours.toFixed(2), s.runs.toFixed(1),
  `${s.firstPrestigeMinutes.toFixed(1)} min`, `${s.longestCapitalMinutes.toFixed(1)} min`,
  `${s.longestGapMinutes.toFixed(1)} min`, yesNo(s.everyRunGoesFurther),
];
const summaries = await simulate(Object.values(PLAYERS), EARTH.starts.map((start) => start.id));
table([header, ...summaries.map(line)]);

const sample = summaries[0].results[0];
console.log('\nOne active run-through from Rome\n');
table([
  ['Run', 'Minutes', 'Medal bonus', 'Territories', 'Best weapon'],
  ...sample.runs.map((run, i) => [
    String(i + 1), run.minutes.toFixed(0), `${run.medalMult.toFixed(1)}x`, String(run.territories),
    EARTH.weapons[run.bestWeapon].name,
  ]),
]);
console.log('\nFirst run, minute each weapon was first bought\n');
table(
  sample.runs[0].firstOwned.flatMap((minute, i) => (minute == null ? [] : [[EARTH.weapons[i].name, minute.toFixed(1)]])),
);
console.log('');
