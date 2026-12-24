/** What the 3D looks put around a fight. Colors and amounts only; `src/ui/three/land.ts` builds it. */
export type Biome = 'meadow' | 'desert' | 'snow' | 'jungle' | 'savanna' | 'moon' | 'crystal' | 'deep' | 'paper';

/** Small things in the air. Sizes and speeds in units of 1/400 of the screen, per second. */
export interface AirDef {
  color: string;
  count: number;
  size: number;
  /** Down, or up when it is below 0. */
  fall: number;
  drift: number;
  wobble: number;
  /** How high up they start. */
  tall: number;
  strength: number;
  /** Width for its height. Rain is thin. */
  thin?: number;
}

export interface LandDef {
  ground: string;
  /** A second ground color, for patches. */
  patch: string;
  hills: string;
  far: string;
  rock: string;
  /** Leaves and grass blades. No grass where it is 0. */
  leaf: string;
  grass: number;
  /** How high the mountains at the end of the world are. From 1 on they have snow. */
  peaks: number;
  tree: 'pine' | 'palm' | 'round' | 'cactus' | 'crystal' | 'none';
  trees: number;
  /** Sky from the top to the horizon, by day and by night. */
  day: [string, string];
  night: [string, string];
  stars?: true;
}

export const LANDS: Record<Biome, LandDef> = {
  meadow: { ground: '#7fae4e', patch: '#94bd58', hills: '#6a9c56', far: '#8fa6b4', rock: '#8c8f94', leaf: '#3f7a43', grass: 1, peaks: 1, tree: 'pine', trees: 60, day: ['#4f9be8', '#dcecf5'], night: ['#101a38', '#4c5a86'] },
  savanna: { ground: '#c9ad58', patch: '#b59a48', hills: '#b0934f', far: '#a79a92', rock: '#96826c', leaf: '#7e8d3c', grass: 0.8, peaks: 0.35, tree: 'round', trees: 24, day: ['#5aa7e6', '#f7e3bb'], night: ['#1a1a3a', '#7a5a70'] },
  desert: { ground: '#e2c07e', patch: '#d8b06a', hills: '#d3a662', far: '#c39a78', rock: '#b08a62', leaf: '#5d8a4a', grass: 0.06, peaks: 0.45, tree: 'cactus', trees: 18, day: ['#4c9ce0', '#fae6bd'], night: ['#141a3c', '#6d587c'] },
  snow: { ground: '#eef3f8', patch: '#dbe6f0', hills: '#d4e0ec', far: '#a9bccd', rock: '#8e9aa6', leaf: '#5e8a78', grass: 0.08, peaks: 1.25, tree: 'pine', trees: 60, day: ['#76b2e4', '#eaf4fb'], night: ['#0e1b3a', '#4c6f92'] },
  jungle: { ground: '#5f9a42', patch: '#75ab48', hills: '#3f7f42', far: '#6d9a8c', rock: '#7c8578', leaf: '#2f7d3d', grass: 1, peaks: 0.7, tree: 'palm', trees: 46, day: ['#3f9fd8', '#d8f2e4'], night: ['#0c2036', '#3c6a70'] },
  moon: { ground: '#a59a94', patch: '#948983', hills: '#857a78', far: '#6b6470', rock: '#7d7470', leaf: '#b8aca0', grass: 0, peaks: 0.6, tree: 'none', trees: 0, day: ['#080a18', '#2a2748'], night: ['#080a18', '#2a2748'], stars: true },
  crystal: { ground: '#7a5aa8', patch: '#8a68ba', hills: '#5d4590', far: '#4a3a7c', rock: '#8e6cc4', leaf: '#d46ac8', grass: 0.25, peaks: 0.9, tree: 'crystal', trees: 40, day: ['#120a2c', '#7a3a8c'], night: ['#120a2c', '#7a3a8c'], stars: true },
  deep: { ground: '#3f74ae', patch: '#4a82bc', hills: '#2f5c98', far: '#274c86', rock: '#6f9cd0', leaf: '#6fe0d0', grass: 0.2, peaks: 0.8, tree: 'crystal', trees: 26, day: ['#061838', '#2f7ab8'], night: ['#061838', '#2f7ab8'], stars: true },
  paper: { ground: '#d8bd8a', patch: '#e2ca9a', hills: '#c4a26c', far: '#b89a78', rock: '#a88a62', leaf: '#8a9a4e', grass: 0.35, peaks: 0.6, tree: 'round', trees: 26, day: ['#e8b87a', '#fbeccb'], night: ['#e8b87a', '#fbeccb'] },
};

export const AIR: Record<Biome | 'rain', AirDef> = {
  meadow: { color: '#ffffff', count: 46, size: 6, fall: 7, drift: 26, wobble: 16, tall: 330, strength: 0.85 },
  savanna: { color: '#f6e6a8', count: 60, size: 5, fall: 4, drift: 40, wobble: 12, tall: 240, strength: 0.8 },
  desert: { color: '#fbe3ae', count: 170, size: 5, fall: 5, drift: 150, wobble: 8, tall: 150, strength: 0.75 },
  snow: { color: '#ffffff', count: 460, size: 7, fall: 46, drift: 16, wobble: 13, tall: 560, strength: 0.95 },
  jungle: { color: '#f4ff9a', count: 60, size: 6, fall: -7, drift: 5, wobble: 26, tall: 260, strength: 0.9 },
  moon: { color: '#d9d4f4', count: 46, size: 4, fall: -3, drift: 5, wobble: 8, tall: 260, strength: 0.6 },
  crystal: { color: '#ffb6f2', count: 120, size: 6, fall: -12, drift: 4, wobble: 10, tall: 380, strength: 0.85 },
  deep: { color: '#a8f4ff', count: 110, size: 7, fall: -24, drift: 0, wobble: 7, tall: 460, strength: 0.6 },
  paper: { color: '#fffaf0', count: 70, size: 9, fall: 16, drift: 34, wobble: 24, tall: 420, strength: 0.95 },
  rain: { color: '#dcebfa', count: 520, size: 26, fall: 520, drift: 26, wobble: 0, tall: 560, strength: 0.6, thin: 0.06 },
};
/** Waffles taste better indoors. */
export const RAINY: readonly string[] = ['belgium', 'chile', 'thailand', 'unitedStates'];

export const airOf = (level: string, place: string): AirDef => AIR[RAINY.includes(place) ? 'rain' : LAND_OF_PLACE[place] ?? LAND_OF_LEVEL[level] ?? 'meadow'];
/** Pen strokes take more room than dots, so the drawn looks show this share of them. */
export const DRAWN_AIR = 0.14;

/** What time it is at a place. The colors are mixed into the sky, `amount` says how much. */
export interface HourDef {
  high: string;
  low: string;
  amount: number;
  sun: string;
  strength: number;
  /** Where the light comes from, in heights of the stage. */
  from: [number, number, number];
}
export const HOURS: Record<'noon' | 'morning' | 'evening' | 'gray', HourDef> = {
  noon: { high: '#ffffff', low: '#ffffff', amount: 0, sun: '#ffffff', strength: 1, from: [-0.95, 1.7, 1.05] },
  morning: { high: '#8fb4ea', low: '#ffd9c4', amount: 0.55, sun: '#ffe2c4', strength: 0.96, from: [-1.35, 1.1, 0.95] },
  evening: { high: '#6b78c4', low: '#ffbe85', amount: 0.62, sun: '#ffc78e', strength: 1.02, from: [1.35, 1, 0.95] },
  gray: { high: '#7f8fa3', low: '#c3cdd6', amount: 0.8, sun: '#dfe8f2', strength: 0.62, from: [-0.6, 1.8, 0.9] },
};
/** Every next place is a bit later in the day. */
export const DAY: readonly (keyof typeof HOURS)[] = ['noon', 'morning', 'noon', 'evening'];

/** Per level, and for single places that look different. */
export const LAND_OF_LEVEL: Record<string, Biome> = { earth: 'meadow', solar: 'moon', galaxy: 'crystal', universe: 'deep', multiverse: 'paper' };
export const LAND_OF_PLACE: Record<string, Biome> = {
  egypt: 'desert',
  mars: 'desert',
  venus: 'desert',
  mercury: 'desert',
  twoSunDesert: 'desert',
  lastTuesday: 'desert',
  kenya: 'savanna',
  southAfrica: 'savanna',
  australia: 'savanna',
  mongolia: 'savanna',
  madagascar: 'jungle',
  thailand: 'jungle',
  brazil: 'jungle',
  jamaica: 'jungle',
  fiji: 'jungle',
  tonga: 'jungle',
  echoCanyon: 'jungle',
  norway: 'snow',
  canada: 'snow',
  penguinEmpire: 'snow',
  uranus: 'snow',
  pluto: 'snow',
  cloudStorage: 'snow',
  homework: 'meadow',
};
export const landOf = (level: string, place = ''): LandDef => LANDS[LAND_OF_PLACE[place] ?? LAND_OF_LEVEL[level] ?? 'meadow'];
/** The evening a Guy retires. */
const SUNSET: LandDef['day'] = ['#5a4a92', '#ffb066'];
export const sunsetOf = (level: string): LandDef => {
  const land = landOf(level);
  return { ...land, peaks: 0.3, trees: Math.min(14, land.trees), day: SUNSET };
};
