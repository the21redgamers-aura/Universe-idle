/** The solar system, not to scale. Not even close. Coordinates fit a 1000 x 620 page, the sun is on the left. */
import type { Pen } from './pen.ts';

type Draw = (p: Pen) => void;
const SUN = [-70, 310] as const;

/** Where every world hangs, and how big it is. */
export const WORLD_SPOTS: Record<string, [number, number, number]> = {
  mercury: [150, 210, 20], venus: [222, 440, 36], moon: [382, 118, 18], station: [402, 238, 20], mars: [402, 480, 29],
  belt: [512, 330, 30], ceres: [560, 96, 16], jupiter: [650, 372, 78], saturn: [780, 150, 45], uranus: [842, 470, 36],
  neptune: [925, 300, 33], pluto: [930, 566, 17],
};
const EARTH = [305, 178, 30] as const;

/** Orbits, the sun, and home. Nothing here can be taken: it is all yours already. */
export const SPACE_BACKDROP: { draw: Draw; look: string }[] = [
  { look: 'sun', draw: (p) => p.circle(SUN[0], SUN[1], 165) },
  { look: 'home', draw: (p) => p.circle(EARTH[0], EARTH[1], EARTH[2]) },
  { look: 'home-land', draw: (p) => p.blob([285, 168, 299, 153, 313, 162, 304, 178, 292, 182]).blob([310, 188, 326, 178, 332, 190, 316, 204]) },
];
export const ORBITS: Draw = (p) => {
  for (const id of ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto']) {
    const [x, y] = WORLD_SPOTS[id];
    p.arc(SUN[0], SUN[1], Math.hypot(x - SUN[0], y - SUN[1]), -62, 62);
  }
  p.arc(SUN[0], SUN[1], Math.hypot(EARTH[0] - SUN[0], EARTH[1] - SUN[1]), -62, 62);
};

const round = (id: string): Draw => (p) => { const [x, y, r] = WORLD_SPOTS[id]; p.circle(x, y, r); };
const bumpy = (p: Pen, x: number, y: number, r: number): void => { p.shape([x - r, y + r * 0.3, x - r * 0.6, y - r * 0.8, x + r * 0.4, y - r, x + r, y - r * 0.1, x + r * 0.5, y + r * 0.8, x - r * 0.4, y + r]); };

export const SPACE_LANDS: Record<string, Draw> = {
  moon: round('moon'), mercury: round('mercury'), venus: round('venus'), mars: round('mars'), ceres: round('ceres'), jupiter: round('jupiter'),
  saturn: round('saturn'), uranus: round('uranus'), neptune: round('neptune'), pluto: round('pluto'),
  station: (p) => { p.rect(390, 230, 26, 17).rect(364, 226, 20, 25).rect(422, 226, 20, 25); },
  belt: (p) => { for (const [x, y, r] of [[498, 60, 8], [530, 140, 11], [520, 196, 7], [548, 232, 12], [526, 282, 10], [510, 330, 15], [545, 350, 9], [520, 398, 12], [536, 452, 8], [505, 506, 13], [524, 560, 9]]) bumpy(p, x, y, r); },
};

/** Stripes, spots and rings, drawn on top. */
export const SPACE_DETAILS: Record<string, Draw> = {
  moon: (p) => { p.oval(376, 112, 5, 4).oval(389, 124, 4, 3); },
  station: (p) => { p.line([384, 238, 390, 238]).line([416, 238, 422, 238]).line([374, 226, 374, 251]).line([432, 226, 432, 251]).line([403, 230, 403, 214]); },
  mercury: (p) => { p.oval(145, 205, 5, 4).oval(157, 217, 4, 3); },
  venus: (p) => { p.curve([194, 428, 212, 436, 232, 426, 250, 432]).curve([192, 448, 214, 456, 236, 446, 253, 452]); },
  mars: (p) => { p.curve([380, 474, 396, 482, 408, 476, 424, 482]).oval(394, 494, 6, 4).oval(408, 460, 8, 3); },
  jupiter: (p) => { p.curve([580, 340, 620, 350, 680, 340, 722, 348]).curve([573, 366, 620, 376, 690, 364, 727, 372]).curve([578, 398, 630, 408, 690, 398, 720, 402]).oval(684, 386, 17, 10); },
  saturn: (p) => { p.oval(780, 150, 84, 17).oval(780, 150, 66, 11); },
  uranus: (p) => { p.oval(842, 470, 11, 60); },
  neptune: (p) => { p.curve([896, 292, 912, 300, 930, 290, 952, 296]).oval(934, 312, 8, 5); },
  pluto: (p) => { p.blob([922, 562, 926, 556, 931, 561, 936, 557, 938, 565, 929, 574]); },
};
