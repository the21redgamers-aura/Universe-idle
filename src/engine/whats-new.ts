/** Which news a save has not heard about yet. The entries are in data/whats-new.ts. */
import { showdownOpen } from './showdown.ts';
import { PARTS } from '../data/garage.ts';
import { NEWS_AT_ONCE, WHATS_NEW, type NewsDef } from '../data/whats-new.ts';
import { garageOpen, partKnown } from './garage.ts';
import { raceOn } from './race.ts';
import { STUNT } from '../data/stunts.ts';
import { buildOpen } from './builds.ts';
import type { GameState } from './state.ts';

/** Anything else would give away what is still to come. */
const MET: Record<NewsDef['id'], (state: GameState) => boolean> = {
  raid: (s) => s.stats.territoriesEver > 1,
  hide: (s) => s.stats.raids > 0,
  rock: (s) => s.stats.raids > 0,
  stunts: (s) => s.stats.territoriesEver >= STUNT.from,
  stickers: (s) => s.stickers.length > 0,
  showdown: showdownOpen,
  builds: buildOpen,
  race: raceOn,
  mega: (s) => Boolean(s.progress.unlocked.shop),
  march: (s) => Boolean(s.progress.unlocked.map),
  golden: (s) => s.run.owned.some((count) => count >= 100),
  souvenirs: (s) => s.progress.firstCapitalDone,
  garage: garageOpen,
  letters: (s) => s.stats.letters > 0 || s.stats.territoriesEver > 8,
  choose: (s) => s.progress.firstCapitalDone,
  weather: (s) => s.stats.territoriesEver > 1,
  captains: (s) => s.run.captains.some(Boolean),
  hats: (s) => s.stats.territoriesEver > 1,
  gadgets: (s) => PARTS.some((part) => part.slot === 'gadget' && partKnown(s, part)),
  flag: (s) => s.progress.firstCapitalDone,
};

/** Everything this save has not heard about yet. */
export const freshNews = (state: GameState): NewsDef[] =>
  WHATS_NEW.slice(state.settings.newsSeen).filter(({ id }) => MET[id](state)).slice(-NEWS_AT_ONCE);
