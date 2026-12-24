/** Dares: small things to do while a place takes long. The numbers are in data/dares.ts. */
import { GARAGE } from '../data/garage.ts';
import { addScrap } from './garage.ts';
import { DARE_PRIZES, DARE_RULES, DARES } from '../data/dares.ts';
import type { DareDef, DarePrizeDef } from '../data/types.ts';
import { dealDamage, gainLoot } from './actions.ts';
import { ignoreEvents, type EventSink } from './events.ts';
import { atCapital, chanceHelps, currentTarget, levelIsDone, might, moveUnlocked, offers, perkTotals, ruleOf, secondsToCapture, weaponAffordable } from './formulas.ts';
import { raidPossible } from './raids.ts';
import { levelOf, type GameState } from './state.ts';

const dareOf = (state: GameState): DareDef | undefined => DARES.find(({ id }) => id === state.run.dare);

/** Everything of this kind so far. Only the difference matters. */
function counted(state: GameState, kind: DareDef['kind']): number {
  const { run, stats } = state;
  switch (kind) {
    case 'bonks': case 'still': return stats.bonks;
    case 'perfect': return stats.perfectMoves;
    case 'recruits': return run.owned.reduce((sum, count) => sum + count, 0);
    case 'stars': return stats.starsWon;
    case 'spots': return stats.chancesHit;
    case 'news': return stats.headlinesSkipped;
    case 'snacks': return stats.snacksCaught;
    case 'upgrades': return run.bonkUpgrades + run.armyUpgrades + run.upgrades.reduce((sum, count) => sum + count, 0) + run.teamUps.filter(Boolean).length + run.captains.filter(Boolean).length;
  }
}

/** How far the dare is that is going on. */
export function dareCount(state: GameState): number {
  const def = dareOf(state);
  return def && state.run.dareStage !== 'offer' ? Math.max(0, counted(state, def.kind) - state.run.dareFrom) : 0;
}

/** Could you do it right now? */
function possible(state: GameState, { kind, goal, seconds }: DareDef): boolean {
  const { run, progress } = state;
  const { noBonking } = ruleOf(state);
  switch (kind) {
    case 'bonks': case 'still': return !noBonking;
    case 'perfect': return levelOf(state).moves.filter((_, i) => moveUnlocked(state, i) && run.moves[i] <= seconds / 2).length >= goal;
    case 'recruits': return run.owned.some((_, i) => weaponAffordable(state, i) >= goal);
    case 'stars': return progress.postcards.some((stars) => stars >= 0);
    case 'spots': return !noBonking && chanceHelps(state);
    case 'news': return true;
    case 'snacks': return run.raidIn <= 0 && raidPossible(state);
    // The Quartermaster would do it alone.
    case 'upgrades': return !(state.settings.quartermasterOn && perkTotals(state).quartermaster) && offers(state).filter(({ cost }) => cost <= run.loot).length >= goal;
  }
}

/** There is a place to wait for, and nothing more urgent. */
function quiet(state: GameState): boolean {
  const { run } = state;
  if (run.conquered < DARE_RULES.fromTaken || levelIsDone(state) || run.siege || run.lost >= 0 || run.rebels >= 0 || run.landingLeft > 0) return false;
  return atCapital(state) ? state.progress.firstCapitalDone : secondsToCapture(state) > DARE_RULES.minSecondsLeft;
}

export function dropDare(state: GameState): void {
  Object.assign(state.run, { dare: '', dareStage: 'offer', dareLeft: 0, dareIn: DARE_RULES.everySeconds });
}

/** Only while playing. */
export function tickDare(state: GameState, dt: number, emit: EventSink = ignoreEvents): void {
  const { run, stats } = state;
  const def = dareOf(state);
  if (!def) {
    run.dareIn = Math.max(0, run.dareIn - dt);
    if (run.dareIn > 0 || !quiet(state)) return;
    for (let i = 0; i < DARES.length; i++) {
      const at = (run.dareNext + i) % DARES.length;
      if (!possible(state, DARES[at])) continue;
      Object.assign(run, { dare: DARES[at].id, dareStage: 'offer', dareLeft: DARE_RULES.offerSeconds, dareNext: (at + 1) % DARES.length });
      emit({ type: 'dareOffered' });
      return;
    }
    return;
  }
  // A prize waits as long as it takes.
  if (run.dareStage === 'won') return;
  run.dareLeft -= dt;
  const out = run.dareLeft <= 1e-9;
  if (run.dareStage === 'offer') {
    if (out) dropDare(state);
    return;
  }
  const done = dareCount(state);
  const still = def.kind === 'still';
  if (still ? done > def.goal : out && done < def.goal) {
    dropDare(state);
    emit({ type: 'dareOver', id: def.id, won: false });
  } else if (still ? out : done >= def.goal) {
    run.dareStage = 'won';
    run.dareLeft = 0;
    stats.daresWon += 1;
    addScrap(state, GARAGE.scrap.dare);
    emit({ type: 'dareOver', id: def.id, won: true });
  }
}

export function acceptDare(state: GameState): boolean {
  const { run } = state;
  const def = dareOf(state);
  if (!def || run.dareStage !== 'offer') return false;
  Object.assign(run, { dareStage: 'on', dareLeft: def.seconds, dareFrom: counted(state, def.kind) });
  return true;
}

/** War Frenzy does not count, so there is no reason to keep a prize for later. */
export const prizeGift = (state: GameState, prize: DarePrizeDef): number => (prize.lootSeconds ?? 0) * might(state);

export function prizeHelps(state: GameState, prize: DarePrizeDef): boolean {
  if (prize.moves) return state.run.moves.some((left) => left > 0);
  if (prize.healthShare) return !levelIsDone(state) && !state.run.siege && state.run.lost < 0;
  return true;
}

export function takePrize(state: GameState, id: string, emit: EventSink = ignoreEvents): boolean {
  const { run } = state;
  const prize = DARE_PRIZES.find((p) => p.id === id);
  if (!prize || run.dare === '' || run.dareStage !== 'won' || !prizeHelps(state, prize)) return false;
  dropDare(state);
  if (prize.lootSeconds) gainLoot(state, prizeGift(state, prize));
  if (prize.moves) run.moves.fill(0);
  if (prize.healthShare) {
    if (atCapital(state)) run.wall *= 1 - prize.healthShare;
    else dealDamage(state, currentTarget(state)!.health * prize.healthShare, emit);
  }
  return true;
}
