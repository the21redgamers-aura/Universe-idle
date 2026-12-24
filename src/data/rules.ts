/** Numbers shared by every level. */
export const RULES = {
  ticksPerSecond: 10,

  bonk: {
    /** The first few bonk upgrades double the bonk. The rest add a share of loot per second. */
    doublingUpgrades: 3,
    lootShare: 0.01,
    maxPerSecond: 15,
    holdPerSecond: 5,
    weakSpotMult: 5,
    weakSpotSeconds: 3,
    /** A hit on it also makes the whole army strike: worth this many seconds of army damage. */
    weakSpotArmySeconds: 0.15,
  },

  /** Bonks without a break. Every so many of them is a MEGA BONK: worth this many bonks, plus this many seconds of the army. */
  combo: { every: 50, keepSeconds: 0.7, bonks: 10, armySeconds: 0.6, showFrom: 10 },

  /** In a siege the ruler throws lunch at Guy. A bonk at the right moment sends it back into the wall. */
  lunch: {
    firstAfter: 3.5,
    everySeconds: 4.5,
    flightSeconds: 1.6,
    /** A bonk counts during this last part of the flight. */
    window: 0.32,
    armySeconds: 0.9,
    bonks: 8,
  },

  autoBuy: {
    /** Captains and the Quartermaster only spend up to this share of the loot, until the player picks another one. */
    maxShareOfLoot: 0.25,
    shares: [0.05, 0.1, 0.25, 0.5, 1],
    /** Captains also skip anything that gives less might per loot than the best deal in the shop, divided by this. */
    worstDeal: 10,
  },

  /** Weapons under this share of might can be folded away, once there are this many of them. */
  smallWeapons: { share: 0.001, from: 3 },

  /** The shop marks the best deal once there are this many weapons to choose from. */
  bestDealFrom: 3,
  /** A weapon you own this many of turns golden for good, and makes loot and might this much bigger on every level. */
  golden: { at: 250, bonus: 0.01 },
  /** With no upgrade for sale, the shop shows this many weapons that are close to one. */
  goalsShown: 6,

  teamUpNeedsOwned: 10,
  /** Bonk and army upgrades show up once a run has earned this share of their cost. */
  revealAtShareOfCost: 0.5,
  shopUnlocksAtLoot: 10,

  challenges: {
    /** They show up after this many retirements. */
    afterPrestiges: 3,
    /** "Retire by yourself once everything gets this much stronger." 0 is never. */
    autoRetireChoices: [0, 1.5, 2, 3, 5] as readonly number[],
  },

  siege: {
    /** The very first capital waits this long for the player before the normal auto-win rule applies. */
    firstGuidedWaitSeconds: 45,
  },

  /** While something takes long, the enemy drops their guard now and then. Being there to hit that spot saves time. */
  chance: {
    everySeconds: 18,
    staySeconds: 6,
    /** Share of a territory's full health, and of what is left of a wall. */
    healthShare: 0.04,
    wallShare: 0.03,
    /** Not worth it when the territory falls this soon anyway. */
    minSecondsLeft: 20,
  },

  /** Moves: press a weapon's button, then stop the needle. */
  moves: {
    swingSeconds: 0.95,
    /** It goes off by itself after this many swings. */
    swings: 4,
    /** Where the middle of the yellow can be, and how wide the zones are, in parts of the whole. */
    spot: [0.25, 0.85],
    goodWidth: 0.26,
    perfectWidth: 0.09,
    goodPower: 1.5,
    perfectPower: 2,
  },

  /** The Scrapbook. Stars are for keeps, and every game after that still pays a little. */
  postcards: {
    /** Loot bonus for each star. At 0.3% the Active and Casual players are through Earth too fast. */
    starBonus: 0.001,
    /** Seconds of income for each star of a game. */
    paySeconds: 8,
    /** Before a postcard pays again. Playing for fun is always fine. */
    restSeconds: 300,
    /** A place you just took holds its postcard out for this long, right next to the fight. After that it waits in the Scrapbook. */
    offerSeconds: 120,
    /** Not for the very first place: that one already opens the map. */
    offerFrom: 2,
  },

  achievements: {
    /** Extra loot for each one, added up. */
    morale: 0.01,
    /** Stickmen on the Morale banner. */
    cheerers: 12,
    feats: { wireSeconds: 1, overkillSeconds: 25, soCloseShare: 0.95, awayHours: 8 },
  },

  /** Waiting longer than this for a wall or a territory counts as stuck, if retiring makes you this much stronger. */
  goals: { stuckSeconds: 420, stuckRetireMult: 1.5 },

  /** Guys from other notebooks, for a small family. Bonks are for 100 seconds. */
  strangers: { seconds: [900, 5400], bonksPerSecond: [5, 90], medals: [3, 400] },

  endings: {
    /** Ruling the notebook: pages without an end, each this many times as tough as the one before. */
    pageStep: 4,
    /** Every page past the last one that you ever reached makes all loot this many times as much, for good. */
    newPageLoot: 2.25,
    /** The notebook does end, a very long way down. One page more and its health would be too big for a computer. */
    lastPage: 460,
    /** For the same reason, loot and might stop growing here. */
    biggest: 1e290,
    /** Turning the page: loot on every level, for each time. */
    pageLoot: 2,
    /** How long the last two scenes take. Both can be skipped. */
    finaleSeconds: 24,
    creditsSeconds: 75,
  },

  /** The Hint button. */
  hint: {
    /** A siege is worth trying with this many hits a second on the glowing spot. */
    easyHits: 2,
    /** Things that add less than this share of might are not worth a hint. */
    smallestGain: 0.004,
    /** Saving up makes sense for something this close, and this much better than what you could buy now. */
    saveSeconds: 150,
    worthSaving: 3,
    showSeconds: 20,
    /** Better relics are worth a hint from this much more strength. */
    relicGain: 0.1,
  },

  /** How long the retirement scene takes, the first time and later. */
  farewell: { firstSeconds: 6, laterSeconds: 1 },
  /** How long the zoom through the Telescope takes. */
  reveal: { seconds: 11 },

  /** The news ticker. */
  news: {
    everySeconds: 12,
    noRepeat: 10,
    /** How often a captain gets the word, and how often one of the odd ones runs. */
    captainShare: 0.25,
    rareShare: 0.03,
    /** How often the news is about something you own, took or did, when there is such news. */
    yoursShare: 0.75,
  },
  drops: {
    firstDelaySeconds: 90,
    staySeconds: 15,
    /** The very first one gives people time to wonder what it is. */
    firstStaySeconds: 40,
    frenzyMult: 7,
    frenzySeconds: 45,
    feverMult: 20,
    feverSeconds: 10,
    frenzyChance: 0.45,
    crateChance: 0.45,
    crateShareOfLoot: 0.15,
    crateMaxIncomeSeconds: 600,
    crateBonusIncomeSeconds: 30,
    gooseChance: 1 / 20,
    gooseClicks: 3,
    goosePayMult: 2,
  },

  prestige: {
    minMedals: 10,
    /** "Good time to retire" needs the total to grow at least this much. */
    goodTimeTotalMult: 2,
    /** Family training shows up after this many retirements, so perks come first. */
    trainingFrom: 2,
    /** The hint only suggests training that takes up to this share of the medals you can spend, while perks are left. */
    trainingShare: 0.25,
  },

  offline: {
    baseHours: 4,
    maxSteps: 3600,
    reportAfterSeconds: 60,
  },

  save: {
    everySeconds: 15,
    keep: 3,
    /** An autosave this soon after the last one replaces it, so the 3 kept saves are not all from one moment. */
    sameMomentSeconds: 10,
    /** Copies made before a restore or an erase. */
    keepBeforeRisky: 3,
    /** The question about a backup code goes away by itself after this long. */
    reminderSeconds: 90,
  },
} as const;
