import { GALAXY_POSTCARDS } from '../postcards.ts';
import { GALAXY_MOVES } from '../moves.ts';
import type { AchievementDef, FriendDef, LevelDef, PerkDef, ResearchBranch } from '../types.ts';

/** Section 20 of GAME_PLAN.md: the solar numbers, with 1.2x output. New here: friends who join you, and the Lab. */

/** Everyone you meet joins you, and stays when Guy retires. */
const FRIENDS: FriendDef[] = [
  { place: 'nextDoor', name: 'Nosy Neighbors', text: 'Supply drops come 10% more often.', effect: { dropRateMult: 1.1 }, joins: 'They saw everything. They always do.' },
  { place: 'dustLane', name: 'Dust Bunnies', text: 'Weapons cost 3% less.', effect: { weaponCostMult: 0.97 }, joins: 'They live under everything, so they find a lot of coins.' },
  { place: 'soupNebula', name: 'Noodlings', text: 'You earn 8% more loot.', effect: { lootMult: 1.08 }, joins: 'They slurped along behind you all day.' },
  { place: 'trafficJam', name: 'Honkers', text: 'Walls take 10% more damage.', effect: { wallMult: 1.1 }, joins: 'Walls do not like being honked at.' },
  { place: 'pillowNebula', name: 'Snoozers', text: 'Moves rest 10% shorter.', effect: { moveRestMult: 0.9 }, joins: 'Nobody knows more about resting.' },
  { place: 'planetDisco', name: 'Wigglers', text: 'Bonks are 30% stronger.', effect: { bonkMult: 1.3 }, joins: 'They bonk to the beat.' },
  { place: 'twoSunDesert', name: 'Prickles', text: 'Planets and walls take 5% more damage.', effect: { conquestMult: 1.05 }, joins: 'They give very careful hugs.' },
  { place: 'quietPlanet', name: 'Shushers', text: 'Hits on the glowing spot are 30% stronger.', effect: { spotMult: 1.3 }, joins: 'They point at things. Quietly.' },
  { place: 'planetPuddle', name: 'Blubs', text: 'Crates hold 30% more.', effect: { crateMult: 1.3 }, joins: 'They carry everything in their bowl.' },
  { place: 'cheeseMoons', name: 'Squeaks', text: 'You earn 10% more loot.', effect: { lootMult: 1.1 }, joins: 'They ate your map. They know the way anyway.' },
  { place: 'holeParking', name: 'Stretchies', text: 'Sieges last 3 seconds longer.', effect: { extraSiegeSeconds: 3 }, joins: 'Near them, everything takes a bit longer.' },
  { place: 'theMiddle', name: 'Old Maurice', text: 'You earn 25% more loot.', effect: { lootMult: 1.25 }, joins: 'He joins you for a short walk. In about nine years.' },
];

/** Every planet you hold is one Idea, a capital is two. Retiring gives them all back, so every run can go another way. */
const RESEARCH: ResearchBranch[] = [
  {
    name: 'Bonk Science',
    topics: [
      { id: 'betterGloves', name: 'Better Gloves', cost: 1, text: 'Bonks are 2x as strong.', effect: { bonkMult: 2 } },
      { id: 'soreSpots', name: 'Sore Spots', cost: 2, text: 'Hits on the glowing spot are 1.5x as strong.', effect: { spotMult: 1.5 } },
      { id: 'warmUp', name: 'Warm-Up Stretches', cost: 3, text: 'Moves rest 30% shorter.', effect: { moveRestMult: 0.7 } },
      { id: 'perfectBonk', name: 'The Perfect Bonk', cost: 4, text: 'Bonks are 6x as strong.', effect: { bonkMult: 6 } },
    ],
  },
  {
    name: 'Loot Science',
    topics: [
      { id: 'biggerPockets', name: 'Bigger Pockets', cost: 1, text: 'You earn 1.1x loot.', effect: { lootMult: 1.1 } },
      { id: 'coupons', name: 'Coupons', cost: 2, text: 'Weapons cost 10% less.', effect: { weaponCostMult: 0.9 } },
      { id: 'dropShipping', name: 'Drop Shipping', cost: 3, text: 'Supply drops come 30% more often.', effect: { dropRateMult: 1.3 } },
      { id: 'moneyTree', name: 'A Real Money Tree', cost: 4, text: 'You earn 1.4x loot.', effect: { lootMult: 1.4 } },
    ],
  },
  {
    name: 'Boom Science',
    topics: [
      { id: 'louderBoom', name: 'Louder Boom', cost: 1, text: 'Planets and walls take 1.1x damage.', effect: { conquestMult: 1.1 } },
      { id: 'wallMath', name: 'Wall Math', cost: 2, text: 'Walls take 1.3x damage.', effect: { wallMult: 1.3 } },
      { id: 'overtime', name: 'Overtime', cost: 3, text: 'Sieges last 8 seconds longer.', effect: { extraSiegeSeconds: 8 } },
      { id: 'allTheBoom', name: 'All the Boom', cost: 4, text: 'Planets and walls take 1.4x damage.', effect: { conquestMult: 1.4 } },
    ],
  },
];

const PERKS: PerkDef[] = [
  { id: 'starterSwarm', name: 'Starter Swarm', cost: 3, text: 'Start each run with 25 Glow Rocks, 10 Glow Sticks and 10 Bubble Blasters.', effect: { startOwned: [25, 10, 10] } },
  { id: 'grant', name: 'Research Grant', cost: 5, text: 'Start each run with 2 extra Ideas for the Lab.', effect: { extraIdeas: 2 } },
  { id: 'galacticBusiness', name: 'Family Star Business', cost: 6, text: 'You earn 1.5x loot in the galaxy, forever.', effect: { lootMult: 1.5 } },
  { id: 'groupHug', name: 'Group Hug', cost: 12, text: 'Every galaxy captain you have ever hired stays hired after you retire.', effect: { loyalCaptains: true } },
  { id: 'slowClock', name: 'Very Slow Clock', cost: 20, text: 'Sieges last 10 seconds longer.', effect: { extraSiegeSeconds: 10 } },
  { id: 'shoppingOctopus', name: 'Shopping Octopus', cost: 35, text: 'Buys upgrades, team-ups and captains for you when they cost a small part of your loot. You choose how small.', effect: { quartermaster: true } },
  { id: 'shortcut', name: 'Shortcut', cost: 50, text: 'Start with the first 3 planets already taken.', effect: { startTerritories: 3 }, replacedBy: 'secretShortcut' },
  { id: 'carrierComet', name: 'Carrier Comet', cost: 80, text: 'Supply drops come 25% more often.', effect: { dropRateMult: 1.25 } },
  { id: 'loyaltyCard', name: 'Galactic Loyalty Card', cost: 120, text: 'Weapons cost 20% less.', effect: { weaponCostMult: 0.8 } },
  { id: 'constellation', name: 'A Constellation of Guy', cost: 250, text: 'You earn 2x loot in the galaxy, forever.', effect: { lootMult: 2 } },
  { id: 'secretShortcut', name: 'Secret Shortcut', cost: 600, text: 'Start with the first 7 planets already taken. Replaces Shortcut.', effect: { startTerritories: 7 } },
  { id: 'milkyBath', name: 'Bath in the Milky Way', cost: 2000, text: 'You earn 3x loot in the galaxy, forever.', effect: { lootMult: 3 } },
  { id: 'lightYearNap', name: 'Light-Year Nap', cost: 8, text: 'Your galaxy army works for 8 hours while you are away, up from 4.', effect: { offlineHours: 8 }, replacedBy: 'deepSleep' },
  { id: 'stickyTongs', name: 'Sticky Tongs', cost: 15, text: 'Supply drops stay 10 seconds longer.', effect: { extraDropSeconds: 10 } },
  { id: 'deepSleep', name: 'Deep Space Sleep', cost: 60, text: 'Your galaxy army works for 24 hours while you are away.', effect: { offlineHours: 24 } },
];

const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'meetNeighbors', name: 'Good Fences', text: 'Take Next Door.', need: { taken: 'nextDoor' } },
  { id: 'soupOfDay', name: 'Soup of the Day', text: 'Take the Soup Nebula.', need: { taken: 'soupNebula' } },
  { id: 'greenLight', name: 'Green Light', text: 'Take the Great Traffic Jam.', need: { taken: 'trafficJam' } },
  { id: 'staying', name: 'Stayin\' a While', text: 'Take Planet Disco.', need: { taken: 'planetDisco' } },
  { id: 'indoorVoice', name: 'Indoor Voice', text: 'Take the Quiet Planet.', need: { taken: 'quietPlanet' } },
  { id: 'freeParking', name: 'Free Parking', text: 'Take the Black Hole Parking Lot.', need: { taken: 'holeParking' } },
  { id: 'goodNightMaurice', name: 'Good Night, Maurice', text: 'Take the Middle of the galaxy.', need: { taken: 'theMiddle' } },
  { id: 'popular', name: 'Popular', text: 'Make 6 galaxy friends.', need: { taken: 'nextDoor', friends: 6 } },
  { id: 'partyOfTwelve', name: 'Table for Twelve', text: 'Make all 12 galaxy friends.', need: { friends: 12 } },
  { id: 'firstIdea', name: 'I Have an Idea', text: 'Study something in the Lab.', need: { research: 1 } },
  { id: 'branchManager', name: 'Branch Manager', text: 'Finish a whole branch in the Lab.', need: { researchBranch: true } },
  { id: 'labRat', name: 'Lab Regular', text: 'Know 7 topics in one run.', need: { research: 7 } },
  { id: 'glowUp', name: 'Glow Up', text: 'Own 100 Glow Rocks.', need: { taken: 'nextDoor', weapon: [0, 100] } },
  { id: 'crowdOfGuys', name: 'Me, Myself and Guy', text: 'Own 50 Clone Vats.', need: { taken: 'nextDoor', weapon: [3, 50] } },
  { id: 'wholeKitchen', name: 'The Whole Kitchen', text: 'Own at least 1 of all 10 galaxy weapons.', need: { taken: 'nextDoor', allWeapons: 1 } },
  { id: 'galacticCrew', name: 'Room for One More', text: 'Have all 10 galaxy captains at once.', need: { taken: 'nextDoor', captains: 10 } },
  { id: 'lightYearRetiree', name: 'Light-Years Off Work', text: 'Retire in the galaxy.', need: { taken: 'nextDoor', prestiges: 1 } },
  { id: 'starMedals', name: 'Star Student', text: 'Earn 1,000 Star Medals.', need: { taken: 'nextDoor', medals: 1000 } },
  { id: 'fullPotOfIdeas', name: 'Too Many Thoughts', text: '???', hint: 'Think of everything. Study nothing.', need: { unusedIdeas: 10 } },
  { id: 'fastLane', name: 'Fast Lane', text: '???', hint: 'Some traffic jams take minutes. Be quicker.', need: { taken: 'trafficJam', within: 120 } },
  { id: 'discoReady', name: 'Turn It Up', text: 'Finish the Disco Cannon.', need: { buildPieces: 5 } },
  { id: 'mauriceTalk', name: 'Five More Minutes', text: 'Win the showdown with Maurice.', need: { showdownStars: 1 } },
  { id: 'mauriceStars', name: 'Not a Single Pillow', text: 'Win the showdown with Maurice without getting hit.', need: { showdownStars: 3 } },
  { id: 'galaxyGold', name: 'Golden Nap', text: 'Turn a weapon of the Galaxy golden.', need: { golden: 1 } },
];

export const GALAXY: LevelDef = {
  id: 'galaxy',
  name: 'The Galaxy',
  placeWord: ['planet', 'planets'],
  medalWord: ['Star Medal', 'Star Medals'],
  friends: FRIENDS,
  research: RESEARCH,
  extraTab: 'Friends',
  next: 'universe',
  arrival: {
    captions: ['The whole solar system. All yours.', 'Wait. Keep going.', 'That dot in the corner? That was everything.', 'Next Door already saw you coming.'],
    button: 'Say hi. Then bonk.',
  },
  numbers: {
    costGrowth: 1.15,
    weaponBaseCost: [10, 51, 320, 2500, 22000, 2.2e5, 2.5e6, 3.1e7, 4.4e8, 6.6e9],
    weaponOutput: [0.24, 0.96, 3.84, 15.6, 61.2, 240, 984, 3960, 15600, 62400],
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
    territoryHealth: [72, 450, 3200, 26000, 2.4e5, 2.5e6, 3e7, 4.1e8, 6.5e9, 1.2e11, 2.3e12, 5.4e13],
    capitals: [3, 7, 11],
    wallTimesHealth: 0.25,
    siegeSeconds: 30,
    siegeCampKeepPerMinute: 0.85,
    normalTerritoryBonus: 0.08,
    capitalBonus: 0.2,
    medalScale: 2.6e6,
    medalPower: 0.29,
    medalBonus: 0.1,
    dropSeconds: [180, 360],
    startingOwned: [1],
  },

  weapons: [
    {
      name: 'Glow Rock', plural: 'Glow Rocks', captain: 'Aunt Pebble',
      shopLine: 'Like a rock, but you can find it at night.',
      hint: 'Of course it starts with one of these.',
      upgrades: ['Freshly Charged', 'Glows Both Ways', 'Two-Tone Glow', 'Rock With a Dimmer', 'Glows Through Pockets', 'Tiny Sunglasses for Everyone'],
    },
    {
      name: 'Glow Stick', plural: 'Glow Sticks', captain: 'DJ Crackle',
      shopLine: 'Crack it, shake it, bonk with it.',
      hint: 'You have to break it before it works.',
      upgrades: ['Second Color', 'Glow Necklace', 'Longer Stick', 'Makes a Whoosh', 'Party Size', 'Never Goes Out (Sorry, Neighbors)'],
    },
    {
      name: 'Bubble Blaster', plural: 'Bubble Blasters', captain: 'Miss Suds',
      shopLine: 'The cleanest weapon in the galaxy.',
      hint: 'It pops. Politely.',
      upgrades: ['Extra Soap', 'Lemon Scent', 'Bubble in a Bubble', 'Bubbles With Opinions', 'Industrial Dish Soap', 'The One You Can Stand In'],
    },
    {
      name: 'Clone Vat', plural: 'Clone Vats', captain: 'Guy, Also',
      captainNote: 'He says he was here first.',
      shopLine: 'Put in one Guy. Take out two. Do not ask which.',
      hint: 'You will see yourself in this one.',
      upgrades: ['Warm Water', 'Name Tags', 'Clones That Knock', 'Express Rinse', 'Buy One Guy, Get One Guy', 'The Clones Have Clones'],
    },
    {
      name: 'Robot Dog', plural: 'Robot Dogs', captain: 'Biscuit',
      shopLine: 'Fetches. Does not always bring back the same thing.',
      hint: 'A very good one. Yes, it is.',
      upgrades: ['Fresh Batteries for Biscuit', 'Real Drool', 'Magnetic Bark', 'Digs in Three Dimensions', 'Laser Whiskers', 'Best in Every Show'],
    },
    {
      name: 'Star Slingshot', plural: 'Star Slingshots', captain: 'Twang',
      shopLine: 'Runs on one small star. Batteries not needed. Mittens needed.',
      hint: 'It is powered by something you can see at night.',
      upgrades: ['Oven Mittens', 'Hotter Star', 'Star on Both Ends', 'Sunscreen Included', 'Double Twang', 'Borrowed a Bigger Star'],
      special: { kind: 'wallBreaker', perUnit: 0.01, max: 0.5, name: 'Star Breaker', text: 'Walls take 1% more damage for each one you own, up to 50%.' },
    },
    {
      name: 'Black Hole Net', plural: 'Black Hole Nets', captain: 'Uncle Gulp',
      shopLine: 'Catches anything. Returns nothing.',
      hint: 'What goes in stays in.',
      upgrades: ['A Longer Handle', 'Smaller Holes in the Hole', 'Do Not Look Inside', 'Holds a Whole Lunch', 'Event Horizon Trim', 'Now It Hums'],
      special: { kind: 'pickupCrew', afterSeconds: 3, name: 'Gulp the Box', text: 'Pulls in every supply drop for you after 3 seconds.' },
    },
    {
      name: 'Comet Cowboy', plural: 'Comet Cowboys', captain: 'Dusty Tail',
      shopLine: 'Rides an ice ball. Backwards, sometimes.',
      hint: 'Yee-haw, but colder.',
      upgrades: ['Heated Saddle', 'Rope Made of Tail', 'Spurs (for Looks)', 'Ice-Proof Beans', 'Steers Left Now', 'Two Comets, One Cowboy'],
    },
    {
      name: 'Death Ray', plural: 'Death Rays', captain: 'Professor Nap',
      shopLine: 'It mostly makes things very sleepy. The name was already on the box.',
      hint: 'Sounds worse than it is.',
      upgrades: ['Setting: Yawn', 'Setting: Warm Milk', 'Bedtime Story Mode', 'Snore Amplifier', 'Setting: Eleven More Minutes', 'It Has a Blanket'],
    },
    {
      name: 'Galaxy Whisk', plural: 'Galaxy Whisks', captain: 'Chef Spiral',
      captainNote: 'Mix gently. He never does.',
      shopLine: 'The galaxy was already spiral. Now it is whipped.',
      hint: 'You have one at home. Not this size.',
      upgrades: ['Non-Stick Stars', 'Second Speed', 'Splash Guard', 'Folds in Black Holes', 'Stiff Peaks', 'Licked the Whisk'],
    },
  ],

  teamUpNames: ['Fetch the Rock', 'Glow Then Throw', 'Bubbles for the Net', 'A Posse of Guys', 'Starlight, Sleep Tight', 'Scoop and Whisk'],
  bonkUpgradeNames: ['Glow-in-the-Dark Glove', 'Bonk With a Sparkle', 'Bonk Heard Next Door', 'Elbow of the Stars', 'Bonk at Light Speed', 'Bonk Before You Think', 'Bonk in a Spiral', 'The Biggest Little Bang'],
  armyUpgradeNames: ['Reflective Vests', 'A Really Big Tent', 'Snacks From Every Star', 'Learn to Say Hello', 'Group Photo (Takes 9 Years)', 'Matching Tentacle Warmers', 'Galactic Dental Plan', 'Everyone Gets a Star'],

  continents: [
    {
      id: 'outerArm', name: 'The Outer Arm',
      territories: [
        { id: 'nextDoor', name: 'Next Door', captureLine: 'They already knew your name, your shoe size and what you had for lunch.' },
        { id: 'dustLane', name: 'The Dust Lane', captureLine: 'You sneezed. The lane moved.' },
        { id: 'soupNebula', name: 'The Soup Nebula', captureLine: 'It needed salt. You are a hero here now.' },
        { id: 'trafficJam', name: 'The Great Traffic Jam', captureLine: 'You pressed the button for the crossing. Nobody had tried that.', wall: 'The Endless Red Light' },
        { id: 'pillowNebula', name: 'The Pillow Nebula', captureLine: 'You won in your sleep. So did they.' },
      ],
    },
    {
      id: 'innerArm', name: 'The Inner Arm',
      territories: [
        { id: 'planetDisco', name: 'Planet Disco', captureLine: 'They surrendered on the beat.' },
        { id: 'twoSunDesert', name: 'The Two-Sun Desert', captureLine: 'You have two shadows now. One of them is tired.' },
        { id: 'quietPlanet', name: 'The Quiet Planet', captureLine: 'You won. Please clap softly.', wall: 'The Big Shush' },
        { id: 'planetPuddle', name: 'Planet Puddle', captureLine: 'It is only up to your ankles. All of it.' },
      ],
    },
    {
      id: 'bulge', name: 'The Bright Bit',
      territories: [
        { id: 'cheeseMoons', name: 'The Cheese Moons', captureLine: 'So this is where the cheese was.' },
        { id: 'holeParking', name: 'The Black Hole Parking Lot', captureLine: 'Easy to park. Impossible to leave. You left anyway.' },
        { id: 'theMiddle', name: 'The Middle', captureLine: 'The whale said five more minutes. That was a while ago.', wall: 'The Warmest Blanket in the Galaxy' },
      ],
    },
  ],

  starts: [
    { id: 'signpost', name: 'The Signpost', bonus: 'Weapons cost 15% less', weaponCostMult: 0.85, conquestMult: 1, lootMult: 1, continentOrder: ['outerArm', 'innerArm', 'bulge'] },
    { id: 'gasStation', name: 'The Last Gas Station', bonus: '1.5x damage to planets and walls', weaponCostMult: 1, conquestMult: 1.5, lootMult: 1, continentOrder: ['outerArm', 'innerArm', 'bulge'] },
    { id: 'campfire', name: 'A Campfire on a Comet', bonus: '10% more loot', weaponCostMult: 1, conquestMult: 1, lootMult: 1.1, continentOrder: ['outerArm', 'innerArm', 'bulge'] },
  ],

  moves: GALAXY_MOVES,
  postcards: GALAXY_POSTCARDS,
  perks: PERKS,
  achievements: ACHIEVEMENTS,
  captainLines: [
    ['Gary is my nephew. He gets it from me.', 'This one glows. I am so proud.', 'Never lost a rock at night. Not one.'],
    ['Crack. Shake. Wave. That is the whole job.', 'I can\'t hear you. I can see you, though.', 'The neighbors asked for lights out. They got green.'],
    ['Wash behind your ears, soldier.', 'I popped one. I said sorry.', 'War is messy. Not mine.'],
    ['I am Guy. No, the other one. No, the other one.', 'We voted for a leader. It was a tie. With me.', 'I had this idea first. We all did.'],
    ['Beep. Woof. Beep.', 'Biscuit has fetched: one planet.', 'Biscuit is a good boy. This is a fact in his memory.'],
    ['Twang. Hot. Twang. Hot.', 'Somebody left a star on overnight.', 'My mittens have mittens.'],
    ['It was in the net a second ago. It still is. That is the issue.', 'I put my sandwich down near it. Once.', 'Gulp. Not me. The net.'],
    ['This here comet is called Snowflake. Do not laugh.', 'My beans are frozen. My coffee is frozen. I am fine.', 'Round up them stars. Easy now.'],
    ['Death Ray is a strong word. Two words.', 'I tested it on mys... zzz.', 'They are not gone. They are very, very cozy.'],
    ['Whisk until it looks like a galaxy. It does already? Whisk more.', 'I taste stars. It needs lemon.', 'Do not open the galaxy early. It will sink.'],
  ],
  quietLines: [
    'Two clones shook hands for an hour. Neither wanted to stop first.',
    'Biscuit chased his own tail. He caught it. He is still thinking about that.',
    'The Neighbors watched your army sleep. They took notes. It was sweet, mostly.',
    'Somebody asked how far it is. Everybody laughed, then stopped.',
    'The Lab had an idea. They lost it. They found a different one under the couch.',
    'Guy counted the stars. He got to nine and saw a nicer one.',
  ],
  goodbye: '{guy} takes the slow road home with {medals}. Only nine million years.',
  ending: {
    start: 'It started with one guy, one rock and one free telescope. It got out of hand.',
    text: 'Old Maurice is awake. He looked at the galaxy, looked at you, said "fine," and moved over a little. The galaxy is yours, and there is a warm spot.',
    button: 'I own the galaxy',
  },
};
