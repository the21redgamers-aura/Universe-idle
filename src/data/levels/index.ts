import type { LevelDef } from '../types.ts';
import { EARTH } from './earth.ts';
import { GALAXY } from './galaxy.ts';
import { UNIVERSE } from './universe.ts';
import { MULTIVERSE } from './multiverse.ts';
import { SOLAR } from './solar.ts';

/** Every level, in the order they are visited. */
export const LEVELS: Record<string, LevelDef> = { earth: EARTH, solar: SOLAR, galaxy: GALAXY, universe: UNIVERSE, multiverse: MULTIVERSE };
