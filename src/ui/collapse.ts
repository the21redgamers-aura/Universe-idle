/** How a capital wall comes down. Everything follows from the time since the last bonk, so there is nothing to keep. */

/** Milliseconds: it shivers, drops into the ground, and the ruler sits there for a moment before running. */
export const FALL = { shiverMs: 260, dropMs: 800, runMs: 2050, endMs: 3000, stones: 15, gags: 4, lean: 0.13 };
/** For stones, in units of the drawing (a wall is 170 tall) and seconds. */
const THROW = { gravity: 900, up: [130, 330], out: 250, back: 0.32 };

const own = (i: number, salt: number): number => Math.abs(Math.sin(i * 12.9898 + salt * 4.1) * 43758.5453) % 1;

/** How far the wall is gone, from 0 to 1. It starts slowly, the way heavy things do. */
export const gone = (ms: number): number => Math.min(1, Math.max(0, (ms - FALL.shiverMs) / FALL.dropMs)) ** 2;

export interface Stone {
  /** Units from the middle of the wall, and above the ground. */
  x: number;
  y: number;
  turn: number;
  size: number;
  /** Units towards you, or away. */
  near: number;
}

/** Stone `i`, or null before it breaks off and after it was cleared away. */
export function stoneAt(i: number, ms: number, wide: number, tall: number): Stone | null {
  const start = FALL.shiverMs + own(i, 1) * FALL.dropMs * 0.6;
  const t = (ms - start) / 1000;
  if (t < 0 || ms >= FALL.endMs) return null;
  const from = tall * (0.2 + own(i, 2) * 0.7) * (1 - gone(start));
  const up = THROW.up[0] + own(i, 3) * (THROW.up[1] - THROW.up[0]);
  const out = (own(i, 4) - 0.5) * 2 * THROW.out;
  const lands = (up + Math.sqrt(up * up + 2 * THROW.gravity * from)) / THROW.gravity;
  const hop = up * THROW.back;
  const hops = (2 * hop) / THROW.gravity;
  const later = Math.min(hops, Math.max(0, t - lands));
  const flown = Math.min(t, lands);
  return {
    x: (own(i, 5) - 0.5) * wide * 0.8 + out * (flown + later * 0.4),
    y: Math.max(0, t < lands ? from + up * t - (THROW.gravity * t * t) / 2 : hop * later - (THROW.gravity * later * later) / 2),
    turn: (own(i, 6) - 0.5) * 9 * (flown + later * 0.5),
    size: (0.55 + own(i, 7) * 0.75) * Math.min(1, (FALL.endMs - ms) / 350),
    near: (own(i, 8) - 0.35) * 70,
  };
}
