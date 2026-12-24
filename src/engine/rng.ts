/** Small seeded generator (mulberry32). The seed lives in the save, so runs can be repeated. */

export interface Rng {
  /** A number from 0 up to, not including, 1. */
  next(): number;
}

export function between(rng: Rng, low: number, high: number): number {
  return low + rng.next() * (high - low);
}

/** Uses `holder.seed` as its memory and writes the new seed back after every draw. */
export function rngFor(holder: { seed: number }): Rng {
  return {
    next() {
      holder.seed = (holder.seed + 0x6d2b79f5) | 0;
      let t = holder.seed;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
  };
}
