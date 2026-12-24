/** Achievements: each one makes all loot a little bigger, forever. That bonus is called Morale. */
import type { AchievementDef, Feat } from '../data/types.ts';
import type { EventSink } from './events.ts';
import { ignoreEvents } from './events.ts';
import { conquestOrder, ideasLeft, lootPerSec, nextTopic, postcardStars, weaponUnlocked } from './formulas.ts';
import { buildOpen } from './builds.ts';
import { goldenHere } from './golden.ts';
import { showdownOpen, showdownStars } from './showdown.ts';
import { levelOf, type GameState } from './state.ts';

export const hasAchievement = (state: GameState, id: string): boolean => state.achievements.includes(id);

function award(state: GameState, def: AchievementDef, emit: EventSink): void {
  if (hasAchievement(state, def.id)) return;
  state.achievements.push(def.id);
  emit({ type: 'achieved', id: def.id });
}

/** Something special just happened that no counter remembers. */
export function doFeat(state: GameState, feat: Feat, emit: EventSink = ignoreEvents): void {
  for (const def of levelOf(state).achievements) if (def.need.feat === feat) award(state, def, emit);
}

/** Some weapons in a row that all have the same count. */
function hasMatchingRow(owned: number[], inARow: number, atLeast: number): boolean {
  let row = 1;
  for (let i = 1; i < owned.length; i++) {
    row = owned[i] === owned[i - 1] && owned[i] >= atLeast ? row + 1 : 1;
    if (row >= inARow) return true;
  }
  return false;
}

export function isEarned(state: GameState, { need }: AchievementDef): boolean {
  if (need.feat) return false;
  const { run, stats, progress, settings } = state;
  const resting = run.captains.filter((hired, i) => hired && !(settings.captainsOn && run.captainOn[i])).length;
  return stats.bonks >= (need.bonks ?? 0)
    && (!need.weapon || run.owned[need.weapon[0]] >= need.weapon[1])
    && (!need.allWeapons || run.owned.every((count) => count >= need.allWeapons!))
    && (!need.matching || hasMatchingRow(run.owned, ...need.matching))
    && (!need.captains || run.captains.filter(Boolean).length >= need.captains)
    && (!need.captainsResting || resting >= need.captainsResting)
    && progress.collection.length >= (need.collection ?? 0)
    && (!need.allCardsRead || progress.cardsRead.every(Boolean))
    && (!need.taken || conquestOrder(state).slice(0, run.conquered).some((t) => t.id === need.taken))
    && run.conquered >= (need.conquered ?? 0)
    && run.time <= (need.within ?? Infinity)
    && stats.siegesWon >= (need.siegesWon ?? 0)
    && stats.siegesLost >= (need.siegesLost ?? 0)
    && stats.dropsCaught >= (need.drops ?? 0)
    && stats.geeseCaught >= (need.geese ?? 0)
    && progress.prestiges >= (need.prestiges ?? 0)
    && progress.medalsEarned >= (need.medals ?? 0)
    && progress.perks.length >= (need.perks ?? 0)
    && (!need.dark || settings.dark)
    && stats.headlinesSkipped >= (need.headlinesSkipped ?? 0)
    && stats.landingsBlocked >= (need.landingsBlocked ?? 0)
    && stats.worldsRetaken >= (need.worldsRetaken ?? 0)
    && progress.friends.length >= (need.friends ?? 0)
    && run.research.length >= (need.research ?? 0)
    && (!need.researchBranch || Boolean(levelOf(state).research?.some((_, i) => nextTopic(state, i) === null)))
    && (!need.unusedIdeas || (Boolean(progress.unlocked.research) && ideasLeft(state) >= need.unusedIdeas))
    && progress.lessons.reduce((sum, count) => sum + count, 0) >= (need.lessons ?? 0)
    && (!need.ending || state.endings.includes(need.ending))
    && progress.relics.length >= (need.relics ?? 0)
    && progress.carried.length >= (need.carried ?? 0)
    && progress.carried.length <= (need.carriedAtMost ?? Infinity)
    && (!need.postcardStars || postcardStars(state) >= need.postcardStars)
    && state.garage.levels.reduce((sum, level) => sum + level, 0) >= (need.machineLevels ?? 0)
    && state.garage.levels.filter(Boolean).length >= (need.machineParts ?? 0)
    && goldenHere(state) >= (need.golden ?? 0)
    && progress.build >= (need.buildPieces ?? 0)
    && (!need.showdownStars || showdownStars(state) >= need.showdownStars)
    && (!need.count || stats[need.count[0]] >= need.count[1])
    && (!need.savedSeconds || (Boolean(progress.unlocked.rates) && run.loot >= lootPerSec(state) * need.savedSeconds));
}

/** Hand out everything that was earned by now. */
export function checkAchievements(state: GameState, emit: EventSink = ignoreEvents): void {
  for (const def of levelOf(state).achievements) {
    if (!hasAchievement(state, def.id) && isEarned(state, def)) award(state, def, emit);
  }
}

/** An achievement about something the player has never seen would give the surprise away. */
export function isSpoiler(state: GameState, { need }: AchievementDef): boolean {
  if (need.buildPieces) return state.progress.build === 0 && !buildOpen(state);
  if (need.showdownStars) return showdownStars(state) === 0 && !showdownOpen(state);
  if (!need.weapon) return false;
  const [i] = need.weapon;
  return !weaponUnlocked(state, i) && !state.progress.collection.some((id) => id.startsWith(`weapon-${i}-`));
}
