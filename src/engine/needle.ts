/** The needle of a Move: where it is, and what stopping it there is worth. */
import { RULES } from '../data/rules.ts';

/** Where the needle is, from 0 to 1, after `seconds`: a swing to the right, a swing back. */
export function needleAt(seconds: number): number {
  const lap = (seconds / RULES.moves.swingSeconds) % 2;
  return lap < 1 ? lap : 2 - lap;
}

/** How strong the move gets for stopping at `at` when the middle of the yellow is at `spot`. */
export function needlePower(at: number, spot: number): number {
  const off = Math.abs(at - spot);
  const { perfectWidth, goodWidth, perfectPower, goodPower } = RULES.moves;
  return off <= perfectWidth / 2 ? perfectPower : off <= goodWidth / 2 ? goodPower : 1;
}
