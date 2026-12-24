/** Family training: skills bought with medals, as often as you like. Every level of a skill costs more than the last. */
import type { TrainingDef } from './types.ts';

export const TRAINING: TrainingDef[] = [
  { id: 'arms', icon: 'bonk', name: 'Arm Day', what: 'bonks', cost: 12, growth: 1.5, effect: { bonkMult: 1.25 },
    text: 'Every Guy in the family lifts rocks before breakfast. Then breakfast. Then more rocks.' },
  { id: 'drill', icon: 'army', name: 'Marching Practice', what: 'all loot and might', cost: 45, growth: 1.5, effect: { lootMult: 1.05 },
    text: 'Left, right, left, other left.' },
  { id: 'haggle', icon: 'bulkRocksCard', name: 'Haggling Lessons', what: 'weapon prices', cost: 36, growth: 1.5, effect: { weaponCostMult: 0.97 },
    text: 'Lesson one: look at the price, then look very sad.' },
  { id: 'eyes', icon: 'star', name: 'Carrot Diet', what: 'hits on glowing spots in a siege', cost: 18, growth: 1.5, effect: { spotMult: 1.1 },
    text: 'Guy can now see the weak spot in any wall. And in the dark. And also more carrots.' },
  { id: 'gifts', icon: 'gooseWhistle', name: 'Waving at the Sky', what: 'supply drops', cost: 18, growth: 1.5, effect: { dropRateMult: 1.06 },
    text: 'If you wave long enough, someone drops something.' },
];
