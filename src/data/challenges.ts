/** Six runs with an odd rule. Each one can be won once, and its trophy helps on every level. */
import type { ChallengeDef } from './types.ts';

export const CHALLENGES: ChallengeDef[] = [
  {
    id: 'rockBottom', name: 'Rock Bottom', goal: 7,
    text: 'Only rocks. No other weapon, no team-ups, no army upgrades.',
    rule: { onlyFirstWeapon: true },
    prize: 'The first weapon of every level hits 10x harder.',
    won: 'Seven places with nothing but rocks. Geologists are crying.',
    reward: { firstWeaponMult: 10 },
  },
  {
    id: 'budgetCuts', name: 'Budget Cuts', goal: 14,
    text: 'Every weapon you buy raises the next price by 20%, not 15%.',
    rule: { costGrowth: 1.2 },
    prize: 'All weapons cost 10% less.',
    won: 'The accountant smiled. Nobody knew they could.',
    reward: { weaponCostMult: 0.9 },
  },
  {
    id: 'pacifist', name: 'Pacifist-ish', goal: 13,
    text: 'Guy keeps his hands in his pockets. No bonking at all.',
    rule: { noBonking: true },
    prize: 'Guy bonks 2 times a second by himself, even while you are away.',
    won: 'He never touched anyone. His army did, a lot.',
    reward: { bonksPerSecond: 2 },
  },
  {
    id: 'noCaptains', name: 'No Captains', goal: 15,
    text: 'The captains are on strike. You buy everything yourself.',
    rule: { noCaptains: true },
    prize: 'The first 5 captains work for free from the start of every run.',
    won: 'The captains came back. They missed the snacks.',
    reward: { freeCaptains: 5 },
  },
  {
    id: 'speedBump', name: 'Speed Bump', goal: 14,
    text: 'Walls are 3x tougher, and the guys with spoons have the day off.',
    rule: { wallMult: 3, noSiegeCamp: true },
    prize: 'In every siege Guy also bonks the wall 5 times a second by himself.',
    won: 'Three times the wall. Same number of spoons as before: none.',
    reward: { siegeBonksPerSecond: 5 },
  },
  {
    id: 'gooseGovernment', name: 'Goose Government', goal: 14,
    text: 'Geese run the country. Every supply drop is a goose, and everything you do pays 20% less.',
    rule: { allGeese: true, lootMult: 0.8 },
    prize: 'Guy can retire by himself. You set when, under Legends.',
    won: 'The geese resigned. They kept the office chairs.',
    reward: { autoRetire: true },
  },
];
