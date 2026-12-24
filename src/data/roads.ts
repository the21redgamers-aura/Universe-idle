import type { RoadDef } from './types.ts';

/**
 * In the late game every place has two roads, and which one is better depends on how you play.
 * Each one gives something and costs something, so picking blindly takes about as long as not picking.
 */
export const ROADS: RoadDef[] = [
  {
    id: 'shortcut', name: 'Muddy Shortcut', text: 'Everything hits 3x as hard here, but you earn 10% less loot. Boots not included.',
    fight: 3, loot: 0.9,
  },
  {
    id: 'market', name: 'Market Street', text: 'You earn 1.2x loot, but everyone stops for snacks and hits 30% softer.',
    fight: 0.7, loot: 1.2,
  },
  {
    id: 'goose', name: 'Goose Lane', text: 'Supply drops come 2x as fast, but the geese eat 10% of your loot.',
    drops: 2, loot: 0.9,
  },
  {
    id: 'scenic', name: 'Scenic Route', text: 'The enemy looks at the view, so the glowing spot opens 3x as often. So does your army, and it hits 20% softer.',
    chance: 3, fight: 0.8,
  },
  {
    id: 'gravel', name: 'Gravel Road', text: 'So many good rocks. Your bonks are worth 3x as much, but your army trips over them and hits 20% softer.',
    bonk: 3, fight: 0.8,
  },
  {
    id: 'gym', name: 'Gym Hill', text: 'Everyone arrives warmed up. Your Moves rest 2x as fast, but the entrance fee is 5% of your loot.',
    moves: 2, loot: 0.95,
  },
];
