/** Picks the next headline. Uses its own random numbers, so reading the news never changes the game. */
import type { NewsDef } from '../data/types.ts';
import { RULES } from '../data/rules.ts';
import { conquestOrder } from './formulas.ts';
import type { Rng } from './rng.ts';
import { levelOf, type GameState } from './state.ts';

export interface Headline {
  text: string;
  /** Weapon number of the captain who says it. */
  captain?: number;
  rare?: boolean;
}

export function newsFits(state: GameState, news: NewsDef): boolean {
  const { run, stats, progress } = state;
  return (news.weapon === undefined || run.owned[news.weapon[0]] >= news.weapon[1])
    && (news.taken === undefined || conquestOrder(state).slice(0, run.conquered).some((t) => t.id === news.taken))
    && run.conquered >= (news.from ?? 0)
    && run.conquered <= (news.upTo ?? Infinity)
    && stats.bonks >= (news.bonks ?? 0)
    && progress.prestiges >= (news.prestiges ?? 0)
    && stats.siegesLost >= (news.siegesLost ?? 0)
    && stats.geeseCaught >= (news.geese ?? 0)
    && stats.landingsBlocked >= (news.landingsBlocked ?? 0);
}

const pick = <T>(rng: Rng, list: T[]): T => list[Math.min(list.length - 1, Math.floor(rng.next() * list.length))];

/** The next headline: never one of the last ten, and what is about your own army comes up more often. */
export function nextHeadline(state: GameState, recent: string[], rng: Rng): Headline {
  const { news, captainLines } = levelOf(state);
  const fresh = (text: string): boolean => !recent.slice(-RULES.news.noRepeat).includes(text);
  const said = captainLines.flatMap((lines, captain) => (state.run.captains[captain] ? lines.filter(fresh).map((text) => ({ text, captain })) : []));
  if (said.length > 0 && rng.next() < RULES.news.captainShare) return pick(rng, said);
  const fitting = news.filter((n) => fresh(n.text) && newsFits(state, n));
  const rare = fitting.filter((n) => n.rare);
  if (rare.length > 0 && rng.next() < RULES.news.rareShare) return { text: pick(rng, rare).text, rare: true };
  const common = fitting.filter((n) => !n.rare);
  const yours = common.filter((n) => Object.keys(n).length > 1);
  return pick(rng, yours.length > 0 && rng.next() < RULES.news.yoursShare ? yours : common);
}
