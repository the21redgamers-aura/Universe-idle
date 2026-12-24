/** Shapes of the data files. A level is one LevelDef and the engine can run any of them. */

export interface LevelNumbers {
  costGrowth: number;
  weaponBaseCost: number[];
  weaponOutput: number[];
  upgradeAt: number[];
  upgradeCostTimesBase: number[];
  captainAt: number;
  captainCostTimesBase: number;
  captainMult: number;
  /** [older weapon, newer weapon it boosts] */
  teamUps: [number, number][];
  teamUpPercentPerUnit: number;
  teamUpCostTimesBase: number;
  bonkUpgradeCosts: number[];
  armyUpgradeCosts: number[];
  armyUpgradeMult: number;
  territoryHealth: number[];
  /** Positions in conquest order that are capitals. */
  capitals: number[];
  wallTimesHealth: number;
  siegeSeconds: number;
  /** Share of a capital wall that is left after one minute of Siege Camp. */
  siegeCampKeepPerMinute: number;
  normalTerritoryBonus: number;
  capitalBonus: number;
  medalScale: number;
  medalPower: number;
  medalBonus: number;
  /** [shortest, longest] wait between supply drops. */
  dropSeconds: [number, number];
  startingOwned: number[];
}

/** Something only this weapon does. Active while you own at least one. */
export type SpecialDef = { name: string; text: string } & (
  | { kind: 'trample'; everySeconds: number; healthShare: number }
  | { kind: 'wallBreaker'; perUnit: number; max: number }
  | { kind: 'cargoHold'; perUnit: number; max: number }
  | { kind: 'pickupCrew'; afterSeconds: number }
  | { kind: 'bigRedButton'; cooldownSeconds: number }
);
export type SpecialKind = SpecialDef['kind'];

export interface WeaponDef {
  name: string;
  plural: string;
  shopLine: string;
  /** Shown while the weapon is still a silhouette. Never gives the name away. */
  hint: string;
  captain: string;
  captainNote?: string;
  upgrades: string[];
  special?: SpecialDef;
}

export interface TerritoryDef {
  id: string;
  name: string;
  captureLine: string;
  /** Capitals only: the name of the wall. */
  wall?: string;
}

export interface ContinentDef {
  id: string;
  name: string;
  territories: TerritoryDef[];
}

export interface StartDef {
  id: string;
  name: string;
  bonus: string;
  continentOrder: string[];
  weaponCostMult: number;
  conquestMult: number;
  lootMult: number;
}

/** What a perk does. Several perks can carry the same effect. */
export interface PerkEffect {
  lootMult?: number;
  weaponCostMult?: number;
  startOwned?: number[];
  startTerritories?: number;
  extraSiegeSeconds?: number;
  loyalCaptains?: boolean;
  quartermaster?: boolean;
  dropRateMult?: number;
  extraDropSeconds?: number;
  offlineHours?: number;
}

export interface PerkDef {
  id: string;
  name: string;
  cost: number;
  text: string;
  effect: PerkEffect;
  /** Buying that perk makes this one pointless, so it can no longer be bought. */
  replacedBy?: string;
}

export interface LevelDef {
  id: string;
  name: string;
  numbers: LevelNumbers;
  weapons: WeaponDef[];
  teamUpNames: string[];
  bonkUpgradeNames: string[];
  armyUpgradeNames: string[];
  continents: ContinentDef[];
  starts: StartDef[];
  perks: PerkDef[];
}
