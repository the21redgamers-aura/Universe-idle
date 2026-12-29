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
  /** Colors of the flowers between the blades. */
  flowers: readonly string[];
  /** How high the mountains at the end of the world are. From 1 on they have snow. */
  peaks: number;
  tree: 'pine' | 'palm' | 'round' | 'cactus' | 'crystal' | 'none';
  trees: number;
  /** Sky from the top to the horizon, by day and by night. */
  day: [string, string];
  night: [string, string];
  stars?: true;
  /** What hangs in the sky there: its color and that of its clouds. */
  planet?: [string, string];
}

export const LANDS: Record<Biome, LandDef> = {
  meadow: { ground: '#79bb47', patch: '#9bd158', hills: '#58a653', far: '#86a9c9', rock: '#8f96a3', leaf: '#2f8a45', flowers: ['#ffffff', '#ffd23f', '#ff7a8a'], grass: 1, peaks: 1, tree: 'pine', trees: 60, day: ['#2f8df0', '#d6efff'], night: ['#0c1740', '#46589c'] },
  savanna: { ground: '#dcb850', patch: '#c9a644', hills: '#c99d4c', far: '#b9938c', rock: '#a08368', leaf: '#8ba336', flowers: ['#ff9a3c', '#fff1b8'], grass: 0.8, peaks: 0.35, tree: 'round', trees: 24, day: ['#3d9cf0', '#ffe8ba'], night: ['#17183f', '#8a5a80'] },
  desert: { ground: '#f0c97c', patch: '#e6b96a', hills: '#dfa45e', far: '#cf9070', rock: '#c08c5c', leaf: '#4f9a52', flowers: ['#ff6fa0'], grass: 0.06, peaks: 0.45, tree: 'cactus', trees: 18, day: ['#2f94ec', '#ffebc2'], night: ['#111a44', '#76588c'] },
  snow: { ground: '#f2f7fd', patch: '#dbe9f7', hills: '#d0e0f0', far: '#9db8d4', rock: '#8a98aa', leaf: '#3f8a76', flowers: [], grass: 0.08, peaks: 1.25, tree: 'pine', trees: 60, day: ['#4fa3ee', '#e4f4ff'], night: ['#0a1944', '#4a78a6'] },
  jungle: { ground: '#5cae3e', patch: '#7cc446', hills: '#33924a', far: '#5fa59c', rock: '#7c8a80', leaf: '#239047', flowers: ['#ff5f8f', '#ffb02e', '#c86bff'], grass: 1, peaks: 0.7, tree: 'palm', trees: 46, day: ['#259ae6', '#d2f7ec'], night: ['#092238', '#36787c'] },
  moon: { ground: '#aba8bf', patch: '#9a96b0', hills: '#7f7b9c', far: '#5b5686', rock: '#8a86a4', leaf: '#b8aca0', flowers: [], grass: 0, peaks: 0.6, tree: 'none', trees: 0, day: ['#050818', '#2f2c62'], night: ['#050818', '#2f2c62'], stars: true, planet: ['#2f7fe0', '#eaf6ff'] },
  crystal: { ground: '#7c55c6', patch: '#9268da', hills: '#5c3dab', far: '#4a3292', rock: '#a176ea', leaf: '#ff70d2', flowers: ['#7af0ff', '#ffe27a'], grass: 0.25, peaks: 0.9, tree: 'crystal', trees: 40, day: ['#130a3a', '#a141ab'], night: ['#130a3a', '#a141ab'], stars: true, planet: ['#ff8a5c', '#ffd9a0'] },
  deep: { ground: '#317ac8', patch: '#3f90de', hills: '#2560ae', far: '#1f4f9c', rock: '#74abe6', leaf: '#62f0dc', flowers: ['#ffd75e', '#ff8fd0'], grass: 0.2, peaks: 0.8, tree: 'crystal', trees: 26, day: ['#04123a', '#2a8ad2'], night: ['#04123a', '#2a8ad2'], stars: true, planet: ['#8a5cf0', '#e6c8ff'] },
  paper: { ground: '#e4c583', patch: '#efd699', hills: '#cfa666', far: '#c39c78', rock: '#b08d62', leaf: '#93a648', flowers: ['#4f7be8', '#e85a4f'], grass: 0.35, peaks: 0.6, tree: 'round', trees: 26, day: ['#f0b56a', '#fff0cc'], night: ['#f0b56a', '#fff0cc'] },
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
