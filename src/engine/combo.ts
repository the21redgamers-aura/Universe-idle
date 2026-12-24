/** Bonk without a break, and every so many of them is a MEGA BONK. */
import { RULES } from '../data/rules.ts';
import { bonkValue, conquestMult, feverMult, lootPerSec, ruleOf } from './formulas.ts';
import type { GameState } from './state.ts';

/** On the first page there is one thing to learn at a time, and that is bonking. */
export const comboOn = (state: GameState): boolean => Boolean(state.progress.unlocked.shop) && !ruleOf(state).noBonking;

/** Counts a bonk. True when this one is a big one. */
export function countBonk(state: GameState): boolean {
  if (!comboOn(state)) return false;
  const { run } = state;
  run.combo += 1;
  run.comboLeft = RULES.combo.keepSeconds;
  if (run.combo < RULES.combo.every) return false;
  run.combo = 0;
  return true;
}

export function tickCombo({ run }: GameState, dt: number): void {
  run.comboLeft = Math.max(0, run.comboLeft - dt);
  if (run.comboLeft === 0) run.combo = 0;
}

export const megaLoot = (state: GameState): number => bonkValue(state) * feverMult(state) * RULES.combo.bonks;
export const megaDamage = (state: GameState): number => (megaLoot(state) + lootPerSec(state) * RULES.combo.armySeconds) * conquestMult(state);
