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
/** Loose dots, always in the same places, and never on a world. */
const stars: Draw = (p) => {
  for (let i = 1; i <= 90; i++) {
    const x = (i * 377.7) % 1000;
    const y = (i * i * 53.3 + i * 91) % 620;
    if (Math.hypot(x - SUN[0], y - SUN[1]) < 200 || Object.values(WORLD_SPOTS).some(([wx, wy, r]) => Math.hypot(x - wx, y - wy) < r * 1.9 + 8)) continue;
    p.circle(x, y, i % 9 === 0 ? 2.6 : 1.4);
  }
};
/** Star pictures: a spoon, and of course a goose. */
const constellations: Draw = (p) => {
  p.line([600, 40, 638, 52, 672, 48, 694, 30, 720, 36, 718, 58, 694, 66, 672, 48]);
  p.line([660, 568, 702, 590, 750, 586, 766, 564, 750, 528, 764, 512, 784, 520]).line([660, 568, 712, 556, 766, 564]);
  for (const [x, y] of [[600, 40], [638, 52], [672, 48], [694, 30], [720, 36], [718, 58], [694, 66], [660, 568], [702, 590], [750, 586], [766, 564], [750, 528], [764, 512], [784, 520], [712, 556]]) p.circle(x, y, 3.4);
};
/** Things that float around because nobody tidied up. */
const lostThings: Draw = (p) => {
  // A comet, a satellite that listens, a sock, and a rocket that took a wrong turn.
  p.circle(640, 214, 7).curve([633, 210, 606, 196, 574, 190]).curve([634, 216, 604, 212, 570, 214]).curve([637, 220, 610, 226, 584, 238]);
  p.rect(318, 552, 18, 14).rect(292, 554, 20, 10).rect(342, 554, 20, 10).line([327, 552, 327, 540]).arc(327, 534, 9, 20, 160);
  p.shape([608, 516, 622, 514, 625, 536, 642, 546, 638, 556, 620, 554, 610, 542]).line([609, 523, 623, 521]);
  p.shape([446, 158, 472, 150, 482, 156, 474, 164, 448, 168]).line([446, 158, 438, 152, 442, 164, 436, 172, 448, 168]).circle(468, 157, 2.6);
};
const sunglasses: Draw = (p) => {
  p.rect(-38, 268, 36, 24).rect(8, 268, 34, 24).line([-2, 276, 8, 276]).line([42, 274, 62, 268]);
};
const sunSmile: Draw = (p) => { p.curve([-32, 332, -12, 352, 16, 350, 34, 326]); };
const jupiterMoons: Draw = (p) => { p.circle(742, 330, 5).circle(756, 398, 6).circle(560, 420, 4.5).circle(610, 474, 5); };

export const SPACE_BACKDROP: { draw: Draw; look: string }[] = [
  { look: 'space-dots', draw: stars },
  { look: 'space-lines', draw: constellations },
  { look: 'space-things', draw: lostThings },
  { look: 'space-things', draw: jupiterMoons },
  { look: 'sun', draw: (p) => p.circle(SUN[0], SUN[1], 165) },
  { look: 'sun-glasses', draw: sunglasses },
  { look: 'sun-smile', draw: sunSmile },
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
