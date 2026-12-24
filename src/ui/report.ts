/** The War Report: what the army did while you were away. */
import { conquestOrder } from '../engine/formulas.ts';
import type { AwayReport } from '../engine/offline.ts';
import { formatTime } from '../engine/num.ts';
import { levelOf } from '../engine/state.ts';
import { openDialog } from './dialog.ts';
import { el } from './dom.ts';
import type { Ui } from './ui.ts';
import { number, reportLines } from './words.ts';

export function openReport(ui: Ui, report: AwayReport): void {
  const { state } = ui.game;
  const order = conquestOrder(state);
  const { weapons } = levelOf(state);
  const facts = el('ul', 'facts');
  const add = (text: string): void => void facts.append(el('li', '', text));
  add(`You were away for ${formatTime(report.secondsAway)}.`);
  if (report.secondsWorked < report.secondsAway) add(`The army worked for ${formatTime(report.secondsWorked)} of it, then took a nap.`);
  add(`Loot earned: ${number(state, report.loot, 'down')}.`);
  if (report.territories.length > 0) add(`Taken: ${report.territories.map((position) => order[position].name).join(', ')}.`);
  const bought = report.bought.map((count, i) => ({ count, weapon: weapons[i] })).filter(({ count }) => count > 0);
  if (bought.length > 0) {
    add(`Recruited: ${bought.map(({ count, weapon }) => `${count} ${count === 1 ? weapon.name : weapon.plural}`).join(', ')}.`);
  }
  if (report.upgrades.length > 0) add(`Upgrades bought: ${report.upgrades.length}.`);
  if (report.achievements.length > 0) {
    const names = levelOf(state).achievements.filter((a) => report.achievements.includes(a.id)).map((a) => a.name);
    add(`Achievements: ${names.join(', ')}.`);
  }
  openDialog('War Report', [facts, ...reportLines(state, report).map((line) => el('p', 'quote', line))], [
    { label: 'Back to work', main: true },
  ], { surprise: true });
}
