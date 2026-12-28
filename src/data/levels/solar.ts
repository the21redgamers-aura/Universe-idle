import { SOLAR_POSTCARDS } from '../postcards.ts';
import { SOLAR_MOVES } from '../moves.ts';
import type { AchievementDef, LevelDef, PerkDef } from '../types.ts';

/** Section 19 of GAME_PLAN.md. Everything starts from zero again: own loot, weapons, medals and perks. */

const PERKS: PerkDef[] = [
  {
    id: 'moonRocks', name: 'Moon Rocks', cost: 3,
    text: 'Start each run with 25 Space Rocks, 10 Laser Pointers and 10 Ray Guns.',
    effect: { startOwned: [25, 10, 10] },
  },
  {
    id: 'autoDefend', name: 'Auto-Defend', cost: 5,
    text: 'Switches you to Defend when Blorbs are on the way, and back again after.',
    effect: { autoDefend: true },
  },
  {
    id: 'spaceBusiness', name: 'Family Space Business', cost: 6,
    text: 'You earn 1.5x loot in space, forever.',
    effect: { lootMult: 1.5 },
  },
  {
    id: 'frequentFlyers', name: 'Frequent Flyers', cost: 12,
    text: 'Every space captain you have ever hired stays hired after you retire.',
    effect: { loyalCaptains: true },
  },
  {
    id: 'longerTether', name: 'Longer Tether', cost: 20,
    text: 'Sieges last 10 seconds longer.',
    effect: { extraSiegeSeconds: 10 },
  },
  {
    id: 'cargoRobot', name: 'Cargo Robot', cost: 35,
    text: 'Buys upgrades, team-ups and captains for you when they cost a small part of your loot. You choose how small.',
    effect: { quartermaster: true },
  },
  {
    id: 'starChart', name: 'Star Chart', cost: 50,
    text: 'Start with the first 3 worlds already taken.',
    effect: { startTerritories: 3 },
    replacedBy: 'betterStarChart',
  },
  {
    id: 'spaceMail', name: 'Space Mail', cost: 80,
    text: 'Supply drops come 25% more often.',
    effect: { dropRateMult: 1.25 },
  },
  {
    id: 'zeroGravityDiscount', name: 'Zero Gravity Discount', cost: 120,
    text: 'Weapons cost 20% less.',
    effect: { weaponCostMult: 0.8 },
  },
  {
    id: 'famousOnTheMoon', name: 'Famous on the Moon', cost: 250,
    text: 'You earn 2x loot in space, forever.',
    effect: { lootMult: 2 },
  },
  {
    id: 'betterStarChart', name: 'Better Star Chart', cost: 600,
    text: 'Start with the first 7 worlds already taken. Replaces Star Chart.',
    effect: { startTerritories: 7 },
  },
  {
    id: 'moonFaceOfGuy', name: "Guy's Face on the Moon", cost: 2000,
    text: 'You earn 3x loot in space, forever.',
    effect: { lootMult: 3 },
  },
  {
    id: 'floatingNap', name: 'Floating Nap', cost: 8,
    text: 'Your space army works for 8 hours while you are away, up from 4.',
    effect: { offlineHours: 8 },
    replacedBy: 'cryoSleep',
  },
  {
    id: 'biggerNet', name: 'Bigger Net', cost: 15,
    text: 'Supply drops stay 10 seconds longer.',
    effect: { extraDropSeconds: 10 },
  },
  {
    id: 'cryoSleep', name: 'Cryo Sleep', cost: 60,
    text: 'Your space army works for 24 hours while you are away.',
    effect: { offlineHours: 24 },
  },
];

const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'smallStep', name: 'One Small Bonk', text: 'Take the Moon.', need: { taken: 'moon' } },
  { id: 'spaceGeologist', name: 'Space Geologist', text: 'Own 100 Space Rocks.', need: { taken: 'moon', weapon: [0, 100] } },
  { id: 'catLover', name: 'Every Cat in Space', text: 'Own 100 Laser Pointers.', need: { taken: 'moon', weapon: [1, 100] } },
  { id: 'warmWelcome', name: 'Warm Welcome', text: 'Take Venus. Bring a hat.', need: { taken: 'venus' } },
  { id: 'redPlanet', name: 'It Really Is Red', text: 'Take Mars.', need: { taken: 'mars' } },
  { id: 'gasMoney', name: 'Gas Money', text: 'Take Jupiter.', need: { taken: 'jupiter' } },
  { id: 'putARing', name: 'Put a Ring on It', text: "Take Saturn's Rings.", need: { taken: 'saturn' } },
  { id: 'stillAPlanet', name: 'Still a Planet to Us', text: 'Take Pluto.', need: { taken: 'pluto' } },
  { id: 'noVacancy', name: 'No Vacancy', text: 'Block a Blorb landing.', need: { landingsBlocked: 1 } },
  { id: 'bouncer', name: 'Bouncer of the Solar System', text: 'Block 10 Blorb landings.', need: { landingsBlocked: 10 } },
  { id: 'lostAndFound', name: 'Lost and Found', text: 'Take back a world from the Blorbs.', need: { worldsRetaken: 1 } },
  { id: 'fullFleet', name: 'Full Fleet', text: 'Own at least 1 of all 10 space weapons.', need: { taken: 'moon', allWeapons: 1 } },
  { id: 'spaceDiet', name: 'Freeze-Dried Diet', text: 'Own 25 of all 10 space weapons.', need: { taken: 'moon', allWeapons: 25 } },
  { id: 'crewComplete', name: 'Crew Complete', text: 'Have all 10 space captains at once.', need: { taken: 'moon', captains: 10 } },
  { id: 'spaceRetiree', name: 'Retired in Orbit', text: 'Retire in space.', need: { taken: 'moon', prestiges: 1 } },
  { id: 'moonMedals', name: 'Heavy Pockets, No Gravity', text: 'Earn 1,000 Moon Medals.', need: { taken: 'moon', medals: 1000 } },
  { id: 'rush', name: 'Rush Hour in Space', text: 'Take Jupiter in the first 5 minutes of a run.', need: { taken: 'jupiter', within: 300 } },
  { id: 'spaceBoard', name: 'Corkboard in a Vacuum', text: 'Own 10 space perks.', need: { taken: 'moon', perks: 10 } },
  { id: 'politeSociety', name: 'Polite Society', text: '???', hint: 'The Blorbs keep trying. Keep saying no.', need: { landingsBlocked: 25 } },
  { id: 'savingsPlanet', name: 'Savings Planet', text: '???', hint: 'What if you just did not spend it?', need: { taken: 'venus', savedSeconds: 1800 } },
  { id: 'slingshotReady', name: 'Moon on a String', text: 'Finish the Moon Slingshot.', need: { buildPieces: 5 } },
  { id: 'plutoTalk', name: 'Small Planet, Big Feelings', text: 'Win the showdown with Pluto.', need: { showdownStars: 1 } },
  { id: 'plutoStars', name: 'Not Even Cold', text: 'Win the showdown with Pluto without getting hit.', need: { showdownStars: 3 } },
  { id: 'solarGold', name: 'Goldilocks Zone', text: 'Turn a weapon of the Solar System golden.', need: { golden: 1 } },
];

export const SOLAR: LevelDef = {
  id: 'solar',
  name: 'The Solar System',
  placeWord: ['world', 'worlds'],
  medalWord: ['Moon Medal', 'Moon Medals'],
  next: 'galaxy',
  numbers: {
    costGrowth: 1.15,
    weaponBaseCost: [10, 51, 320, 2500, 22000, 2.2e5, 2.5e6, 3.1e7, 4.4e8, 6.6e9],
    weaponOutput: [0.2, 0.8, 3.2, 13, 51, 200, 820, 3300, 13000, 52000],
    upgradeAt: [10, 25, 50, 100, 150, 200],
    upgradeCostTimesBase: [20, 250, 10000, 1e7, 1e10, 1e13],
    captainAt: 25,
    captainCostTimesBase: 400,
    captainMult: 1.25,
    teamUps: [[0, 4], [1, 5], [2, 6], [3, 7], [5, 8], [6, 9]],
    teamUpPercentPerUnit: 1,
    teamUpCostTimesBase: 50,
    bonkUpgradeCosts: [50, 500, 5000, 1e5, 5e6, 5e8, 5e11, 5e15],
    armyUpgradeCosts: [10000, 1e6, 1e8, 1e10, 1e12, 1e14, 1e17, 1e20],
    armyUpgradeMult: 1.2,
    territoryHealth: [60, 290, 1600, 9800, 70000, 5.7e5, 5.2e6, 5.5e7, 6.6e8, 9.1e9, 1.4e11, 2.5e12],
    capitals: [3, 7, 11],
    wallTimesHealth: 0.25,
    siegeSeconds: 30,
    siegeCampKeepPerMinute: 0.85,
    normalTerritoryBonus: 0.08,
    capitalBonus: 0.2,
    medalScale: 6.7e5,
    medalPower: 0.29,
    medalBonus: 0.1,
    dropSeconds: [180, 360],
    startingOwned: [1],
  },

  invaders: {
    name: 'Blorbs',
    everySeconds: [300, 480],
    warnSeconds: 60,
    retakeShare: 0.25,
    giftIncomeSeconds: 120,
    saucers: 3,
    saucerBonks: 6,
    scouts: { everySeconds: [45, 75], staySeconds: 22, bonks: 8, giftIncomeSeconds: 30 },
    stances: {
      attack: { name: 'Attack', text: '25% more damage to worlds and walls. Blorbs can land.', conquestMult: 1.25, lootMult: 1 },
      defend: { name: 'Defend', text: 'Blorbs can\'t land. 25% less damage to worlds and walls.', conquestMult: 0.75, lootMult: 1, blocks: true },
      // Loot does the damage, so 1.25x loot times 0.6 comes out at 25% less.
      loot: { name: 'Loot', text: '25% more loot. 25% less damage to worlds and walls. Blorbs can land.', conquestMult: 0.6, lootMult: 1.25 },
    },
  },

  weapons: [
    {
      name: 'Space Rock', plural: 'Space Rocks', captain: "Gary's Cousin Larry",
      shopLine: "It's a rock. It's in space. It's floating away.",
      hint: 'You brought one from home. This one is from here.',
      upgrades: ['Rock on a String', 'Moon Dust Coating', 'A Rock With a Flag', 'It Has a Tail Now', 'Rock in a Tiny Helmet', 'Meteor Energy'],
    },
    {
      name: 'Laser Pointer', plural: 'Laser Pointers', captain: 'Professor Whiskers',
      shopLine: 'Annoying at any distance. Now at every distance.',
      hint: 'Cats hate it. Cats love it.',
      upgrades: ['Fresh Batteries', 'Two Dots', 'Aiming for the Eyes', 'Cat on Board', 'Presentation Mode', 'Dot Visible From Pluto'],
    },
    {
      name: 'Ray Gun', plural: 'Ray Guns', captain: 'Ray',
      shopLine: 'Goes "pew." You have to say it yourself.',
      hint: 'It makes a noise. Actually, you make the noise.',
      upgrades: ['Louder Pew', 'Setting: Tickle', 'Setting: Toast', 'Chrome Fins', 'Double Pew', 'The Warranty Is Void'],
    },
    {
      name: 'Jetpack Trooper', plural: 'Jetpack Troopers', captain: 'Captain Up',
      shopLine: 'Steering costs extra.',
      hint: 'A backpack with strong opinions.',
      upgrades: ['Fireproof Pants', 'A Second Strap', 'Left Turns', 'Snack Compartment', 'Landing Lessons', 'Afterburrito'],
    },
    {
      name: 'Laser Ship', plural: 'Laser Ships', captain: 'Kevin',
      captainNote: 'Same Kevin. He says the elephants are fine.',
      shopLine: 'A ship. With lasers. We got the good one.',
      hint: 'Finally, somewhere to sit.',
      upgrades: ['Cup Holders', 'Lasers on Both Sides', 'Racing Stripe', 'Shields (Mostly)', 'Captain Chair That Spins', 'Lasers on the Lasers'],
    },
    {
      name: 'Moon Cannon', plural: 'Moon Cannons', captain: 'Big Luna',
      shopLine: 'Fires moons. Please return them after.',
      hint: 'It goes boom, but rounder.',
      upgrades: ['Smaller Moons, More of Them', 'Cheese Filling', 'Moon Polish', 'Full Moon', 'Werewolf Crew', 'Two Full Moons'],
      special: { kind: 'wallBreaker', perUnit: 0.01, max: 0.5, name: 'Moon Breaker', text: 'Walls take 1% more damage for each one you own, up to 50%.' },
    },
    {
      name: 'Asteroid Slingshot', plural: 'Asteroid Slingshots', captain: 'Stretch',
      shopLine: 'The rubber band took three years to knit.',
      hint: 'A school classic, only much, much bigger.',
      upgrades: ['Stretchier Band', 'Rounder Asteroids', 'Aim With Your Tongue Out', 'Pull It With a Ship', 'Rubber Band Drawer', 'Snaps Back Politely'],
    },
    {
      name: 'Tractor Beam Truck', plural: 'Tractor Beam Trucks', captain: 'Farmer Jo',
      shopLine: 'Mostly used on cows. Ethically.',
      hint: 'Somewhere a cow is looking up.',
      upgrades: ['Wider Beam', 'Beam Goes Both Ways', 'Cow Return Policy', 'Four-Moon Drive', 'Mood Lighting', 'Pulls Small Towns'],
      special: { kind: 'pickupCrew', afterSeconds: 3, name: 'Beam Me the Box', text: 'Pulls in every supply drop for you after 3 seconds.' },
    },
    {
      name: 'Plasma Carrier', plural: 'Plasma Carriers', captain: 'Admiral Glow',
      shopLine: 'Nobody aboard can explain plasma. Everybody nods.',
      hint: 'Please do not touch what it is carrying.',
      upgrades: ['Oven Mitts', 'Spill-Proof Lids', 'Extra Glow', 'Plasma, but Chilled', 'A Bigger Bucket', 'Now in Purple'],
    },
    {
      name: 'Planet Cracker', plural: 'Planet Crackers', captain: 'BOLT-ON 3000',
      captainNote: 'Built from a dream, a rock, and one more dream.',
      shopLine: 'Cracks planets. Also pistachios.',
      hint: 'You will not need a second one. You will want one.',
      upgrades: ['Safety Goggles', 'Shell Catcher', 'Extra Crunch', 'Precision Mode', 'Extremely Not Precision Mode', "It's Holding a Rock"],
    },
  ],

  teamUpNames: ['Rocks With Lasers', 'Point at the Moon', 'Pew and Twang', 'Hitch a Ride', 'Glow in the Moonlight', 'Crack It Then Fling It'],
  bonkUpgradeNames: ['Magnetic Boots', 'Heavier Glove', 'Bonk in Slow Motion', 'Helmet Headbutt', 'Echo (Somehow)', 'Gravity Assist', 'Bonk With a Tail', 'The Big Little Bang'],
  armyUpgradeNames: ['Matching Helmets', 'Freeze-Dried Lunch', 'Windows That Open (Do Not)', 'Group Photo in Orbit', 'Zero Gravity Dance Class', 'Anti-Gravity Socks', 'Space Union', 'Everyone Gets a Moon'],

  continents: [
    {
      id: 'innerWorlds', name: 'The Inner Worlds',
      territories: [
        { id: 'moon', name: 'The Moon', captureLine: "Not cheese. You checked. Twice." },
        { id: 'station', name: 'The Space Station', captureLine: 'You knocked. They let you in. Awkward.' },
        { id: 'mercury', name: 'Mercury', captureLine: 'Too hot on the left. Too cold on the right.' },
        { id: 'venus', name: 'Venus', captureLine: 'Your umbrella melted, but your spirit did not.', wall: 'The Pressure Cooker' },
        { id: 'mars', name: 'Mars', captureLine: 'A small robot has been waiting here for you.' },
      ],
    },
    {
      id: 'middleWorlds', name: 'The Middle Worlds',
      territories: [
        { id: 'belt', name: 'The Asteroid Belt', captureLine: 'So many rocks. Guy had to sit down.' },
        { id: 'ceres', name: 'Ceres', captureLine: 'Small planet, big handshake.' },
        { id: 'jupiter', name: 'Jupiter', captureLine: 'There was no ground. You won anyway.', wall: 'The Great Red Spot Remover' },
        { id: 'saturn', name: "Saturn's Rings", captureLine: 'You skated all the way around. Took a while.' },
      ],
    },
    {
      id: 'outerWorlds', name: 'The Outer Worlds',
      territories: [
        { id: 'uranus', name: 'Uranus', captureLine: 'Nobody made the joke. Everybody thought it.' },
        { id: 'neptune', name: 'Neptune', captureLine: 'Your hat is now a moon.' },
        { id: 'pluto', name: 'Pluto', captureLine: 'It just wanted to be called a planet. You signed the form.', wall: 'The Appeal Against the Demotion' },
      ],
    },
  ],

  starts: [
    { id: 'trampoline', name: 'The Trampoline', bonus: 'Weapons cost 15% less', weaponCostMult: 0.85, conquestMult: 1, lootMult: 1, continentOrder: ['innerWorlds', 'middleWorlds', 'outerWorlds'] },
    { id: 'volcano', name: 'The Volcano', bonus: '1.5x damage to worlds and walls', weaponCostMult: 1, conquestMult: 1.5, lootMult: 1, continentOrder: ['innerWorlds', 'middleWorlds', 'outerWorlds'] },
    { id: 'verytallstairs', name: 'Very Tall Stairs', bonus: '10% more loot', weaponCostMult: 1, conquestMult: 1, lootMult: 1.1, continentOrder: ['innerWorlds', 'middleWorlds', 'outerWorlds'] },
  ],

  moves: SOLAR_MOVES,
  postcards: SOLAR_POSTCARDS,
  perks: PERKS,
  achievements: ACHIEVEMENTS,
  captainLines: [
    ['Gary says hi. He also says duck.', 'Rocks are lighter here. So is my schedule.', 'I named one Gary Junior.'],
    ['Meow.', 'Meow, but with a chart.', 'The dot is the enemy. The dot is also the plan.'],
    ['Pew. See? You have to mean it.', 'Yes, that is my real name.', 'I set mine to toast. Anyone want toast?'],
    ['I can go up. I am working on down.', 'My pants are only a little on fire.', 'Wave if you see me. I can\'t stop.'],
    ['The elephants could not come. They sent a card.', 'I parked next to a star. Is that okay?', 'My mom says hi. From very far away.'],
    ['Every shot is a full moon.', 'I owe Jupiter two moons. Do not tell.', 'It is not loud up here. I shout "boom" myself.'],
    ['Pull back. Farther. Farther. Okay, Tuesday.', 'It is all in the wrist. And the winch.', 'Do not stand behind it. Or in front.'],
    ['The cow is fine. She got a window seat.', 'She pulls to the left. So does the truck.', 'You call it space. I call it a big field.'],
    ['Do not ask what plasma is. Please.', 'It is warm in here. Extremely.', 'I spilled some. We have a second sun now.'],
    ['BOLT-ON 3000 HAS SEEN THE STARS. THEY ARE BOLTS.', 'CRACKING. PLEASE HOLD.', 'THE PISTACHIO DID NOTHING WRONG.'],
  ],
  quietLines: [
    'Someone opened a window. We do not open windows anymore.',
    'The soup floated off. The crew followed it with spoons.',
    'Nobody could agree which way is up, so they voted. Up won.',
    'A comet went by. Everyone waved. It did not wave back.',
    'The cow learned to steer. She is better at it.',
    'Guy dropped the rock. It took two hours to come back.',
  ],
  goodbye: '{guy} floats off toward the sun with {medals}. Not too close.',
  ending: {
    start: 'It started with one guy, one rock and one free telescope.',
    text: 'Pluto is a planet again. You signed the form. The Blorbs sent a gift basket, a thank-you note, and a bill for the parking.',
    button: 'I own the solar system',
  },
};
