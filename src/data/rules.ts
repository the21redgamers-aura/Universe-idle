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

  autoBuy: {
    /** Captains and the Quartermaster only spend up to this share of the loot. */
    maxShareOfLoot: 0.25,
    /** Captains also skip anything that gives less might per loot than the best deal in the shop, divided by this. */
    worstDeal: 10,
  },

  /** Weapons under this share of might can be folded away, once there are this many of them. */
  smallWeapons: { share: 0.001, from: 3 },

  /** The shop marks the best deal once there are this many weapons to choose from. */
  bestDealFrom: 3,

  teamUpNeedsOwned: 10,
  /** Bonk and army upgrades show up once a run has earned this share of their cost. */
  revealAtShareOfCost: 0.5,
  shopUnlocksAtLoot: 10,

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

  achievements: {
    /** Extra loot for each one, added up. */
    morale: 0.01,
    /** Stickmen on the Morale banner. */
    cheerers: 12,
    feats: { wireSeconds: 1, overkillSeconds: 25, soCloseShare: 0.95, awayHours: 8 },
  },

  /** When the "Next up" line starts to mention something. */
  goals: {
    /** Owning this many of a weapon. */
    captainNear: 14,
    /** Things further away than this are not worth saving for yet. */
    farSeconds: 900,
    /** A new weapon this close is mentioned even when it is a good time to retire. */
    soonSeconds: 180,
    medalsNear: 4,
    /** Waiting longer than this for a wall or a territory counts as stuck, if retiring makes you this much stronger. */
    stuckSeconds: 420,
    stuckRetireMult: 1.5,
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
