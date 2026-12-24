/** Going from one level to another. The one you leave waits, and gets its missed time when you come back. */
import { LEVELS } from '../data/levels/index.ts';
import { catchUp, type AwayReport } from './offline.ts';
import { levelOf, newProgress, newRun, type GameState } from './state.ts';

/** Ids of the levels this player can visit, in order. */
export function openLevels(state: GameState): string[] {
  const seen = new Set([state.levelId, ...Object.keys(state.parked)]);
  for (const id of [...seen]) {
    const progress = id === state.levelId ? state.progress : state.parked[id].progress;
    const { next } = LEVELS[id];
    if (next && progress.unlocked.world) seen.add(next);
  }
  return Object.keys(LEVELS).filter((id) => seen.has(id));
}

/** The next level is open but nobody has been there yet. */
export function newLevelWaiting(state: GameState): string | null {
  const { next } = levelOf(state);
  return next && state.progress.unlocked.world && !state.parked[next] ? next : null;
}

/** Returns what happened there while you were gone, or null on the first visit. */
export function travel(state: GameState, to: string, now: number): AwayReport | null {
  if (to === state.levelId || !openLevels(state).includes(to)) return null;
  const there = state.parked[to];
  const { progress } = state;
  state.parked[state.levelId] = { run: state.run, progress, since: now };
  delete state.parked[to];
  state.levelId = to;
  if (!there) {
    const level = LEVELS[to];
    state.run = newRun(level, level.starts[0].id);
    state.progress = {
      ...newProgress(level, progress.guySeed),
      // Someone who took a whole world knows how a shop works. Only what is new gets explained.
      notesDone: { ...progress.notesDone, world: false },
      firstCapitalDone: true,
      firstDropDone: true,
    };
    return null;
  }
  state.run = there.run;
  state.progress = there.progress;
  const { playTime } = state.stats;
  const report = catchUp(state, (now - there.since) / 1000);
  state.stats.playTime = playTime; // those hours were already counted on the other level
  return report;
}
