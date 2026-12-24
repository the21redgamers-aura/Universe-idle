import type { PerkDef } from './types.ts';

/** Section 12. The order matters: it is the order they are pinned to the corkboard. */
export const EARTH_PERKS: PerkDef[] = [
  {
    id: 'rockCollection', name: 'Rock Collection', cost: 3,
    text: 'Start each run with 25 Rocks, 10 Sticks and 10 Brass Knuckles.',
    effect: { startOwned: [25, 10, 10] },
  },
  {
    id: 'familyBusiness', name: 'Family Business', cost: 6,
    text: 'You earn 1.5x loot, forever.',
    effect: { lootMult: 1.5 },
  },
  {
    id: 'loyalCaptains', name: 'Loyal Captains', cost: 12,
    text: 'Every captain you have ever hired stays hired after you retire.',
    effect: { loyalCaptains: true },
  },
  {
    id: 'biggerLadder', name: 'Bigger Ladder', cost: 20,
    text: 'Sieges last 10 seconds longer.',
    effect: { extraSiegeSeconds: 10 },
  },
  {
    id: 'quartermaster', name: 'Quartermaster', cost: 35,
    text: 'Buys upgrades, team-ups and captains for you when they cost a small part of your loot. You choose how small.',
    effect: { quartermaster: true },
  },
  {
    id: 'oldMaps', name: 'Old Maps', cost: 50,
    text: 'Start with the first 3 territories already taken.',
    effect: { startTerritories: 3 },
    replacedBy: 'olderMaps',
  },
  {
    id: 'parachuteDiscount', name: 'Parachute Discount', cost: 80,
    text: 'Supply drops come 25% more often.',
    effect: { dropRateMult: 1.25 },
  },
  {
    id: 'bulkRocksCard', name: 'Bulk Rocks Card', cost: 120,
    text: 'Weapons cost 20% less.',
    effect: { weaponCostMult: 0.8 },
  },
  {
    id: 'famousLastName', name: 'Famous Last Name', cost: 250,
    text: 'You earn 2x loot, forever.',
    effect: { lootMult: 2 },
  },
  {
    id: 'olderMaps', name: 'Older Maps', cost: 600,
    text: 'Start with the first 7 territories already taken. Replaces Old Maps.',
    effect: { startTerritories: 7 },
  },
  {
    id: 'statueOfGuy', name: 'Statue of Guy', cost: 2000,
    text: 'You earn 3x loot, forever.',
    effect: { lootMult: 3 },
  },
  {
    id: 'powerNap', name: 'Power Nap', cost: 8,
    text: 'Your army works for 8 hours while you are away, up from 4.',
    effect: { offlineHours: 8 },
    replacedBy: 'hibernate',
  },
  {
    id: 'gooseWhistle', name: 'Goose Whistle', cost: 15,
    text: 'Supply drops stay 10 seconds longer.',
    effect: { extraDropSeconds: 10 },
  },
  {
    id: 'hibernate', name: 'Hibernate', cost: 60,
    text: 'Your army works for 24 hours while you are away.',
    effect: { offlineHours: 24 },
  },
];
