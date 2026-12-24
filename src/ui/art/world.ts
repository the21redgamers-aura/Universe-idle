/** Earth, the way a kid would draw it with an atlas next to it. Coordinates fit a 1000 x 620 page. The outlines are in world-shapes.ts. */

import type { Pen } from './pen.ts';

export const WORLD_SIZE = [1000, 620] as const;

/** Where the flag goes. */
export const FLAG_SPOTS: Record<string, [number, number]> = {
  canada: [232, 96], unitedStates: [220, 182], mexico: [216, 268], jamaica: [308, 273], peru: [286, 380], brazil: [346, 390], chile: [306, 470], argentina: [333, 466], norway: [538, 80], belgium: [522, 139], france: [496, 164], italy: [556, 182], egypt: [585, 259], kenya: [622, 336], madagascar: [676, 402], southAfrica: [581, 436], mongolia: [789, 136], china: [801, 186], thailand: [817, 271], japan: [919, 158], australia: [866, 426], newZealand: [970, 488], fiji: [954, 378], tonga: [983, 418], penguinEmpire: [520, 598],
};

/** What is not in any atlas. */
export const PENGUIN_EMPIRE = [120, 612, 158, 590, 214, 584, 262, 578, 276, 562, 290, 548, 302, 552, 294, 566, 298, 580, 330, 594, 384, 592, 420, 582, 470, 576, 520, 570, 580, 578, 640, 576, 700, 568, 760, 566, 800, 574, 862, 578, 884, 592, 906, 612, 700, 618, 400, 619];

type Draw = (p: Pen) => void;
/** A row of little mountains, each [x, y]. */
const hills = (p: Pen, ...tops: number[]): void => {
  for (let i = 0; i < tops.length; i += 2) p.line([tops[i] - 7, tops[i + 1] + 8, tops[i], tops[i + 1], tops[i] + 7, tops[i + 1] + 8]);
};
/** Little pine trees, and palms for warm places. */
const pines = (p: Pen, ...at: number[]): void => {
  for (let i = 0; i < at.length; i += 2) p.line([at[i], at[i + 1] + 11, at[i], at[i + 1] + 6]).line([at[i] - 5, at[i + 1] + 6, at[i], at[i + 1] - 5, at[i] + 5, at[i + 1] + 6, at[i] - 5, at[i + 1] + 6]);
};
const palms = (p: Pen, ...at: number[]): void => {
  for (let i = 0; i < at.length; i += 2) p.curve([at[i], at[i + 1] + 11, at[i] + 2, at[i + 1] + 4, at[i], at[i + 1]]).curve([at[i] - 8, at[i + 1] + 3, at[i] - 4, at[i + 1] - 3, at[i], at[i + 1], at[i] + 4, at[i + 1] - 3, at[i] + 8, at[i + 1] + 3]);
};

/** Mountains, rivers, lakes and forests on land that nobody fights over. */
export const LAND_MARKS: Draw = (p) => {
  hills(p, 82, 76, 98, 66, 88, 100, 594, 184, 604, 178, 690, 76, 704, 68, 700, 88, 766, 238, 780, 232, 794, 238, 462, 246, 476, 242, 296, 366, 292, 386);
  pines(p, 724, 66, 742, 58, 762, 68, 800, 62, 822, 54, 846, 66, 600, 70, 616, 78, 604, 96, 878, 84, 902, 70);
  palms(p, 486, 306, 510, 318, 560, 330, 574, 350);
  // Rivers and lakes.
  p.curve([608, 104, 616, 126, 606, 144, 618, 166]).curve([740, 84, 734, 104, 744, 124]).curve([776, 90, 784, 74, 780, 50]).curve([740, 236, 748, 256, 762, 262]);
  p.curve([560, 350, 574, 362, 566, 384, 580, 398]).curve([470, 316, 492, 300, 508, 304, 520, 322]);
  p.oval(640, 194, 5, 12).oval(628, 350, 4, 6);
  // Sand.
  for (const [x, y] of [[470, 270], [496, 262], [520, 276], [488, 284], [654, 268], [668, 276]]) p.curve([x - 8, y, x - 3, y - 4, x + 3, y, x + 8, y - 4]);
};

/** The sea: waves, a compass, a whale and one very lost boat. */
export const SEA_MARKS: Draw = (p) => {
  for (const [x, y] of [[60, 260], [110, 330], [60, 420], [170, 470], [400, 150], [396, 230], [420, 470], [470, 520], [700, 470], [740, 380], [690, 350], [930, 250], [900, 530], [780, 530], [212, 380], [34, 180], [356, 294], [970, 330], [980, 200], [600, 520]]) {
    p.curve([x - 12, y, x - 6, y - 4, x, y, x + 6, y - 4, x + 12, y]);
  }
  p.at(96, 510, () => p.circle(0, 0, 25).shape([0, -34, 6, -6, 34, 0, 6, 6, 0, 34, -6, 6, -34, 0, -6, -6]).line([-5, -40, -5, -52, 5, -40, 5, -52]));
  p.at(396, 330, () => p.line([0, 0, 0, -26, 16, -6, 0, -6]).shape([-16, 0, 18, 0, 11, 9, -10, 9]), -6);
  p.at(720, 420, () => p.curve([-24, 6, -14, -8, 6, -9, 18, 0, 24, -10]).curve([24, -10, 32, -12]).curve([24, -10, 20, -18]).curve([-24, 6, 0, 10, 18, 0]).curve([-8, -12, -12, -20, -18, -20]).curve([-8, -12, -6, -21, 0, -21]));
};

/** What a kid remembers about each country. */
export const LAND_DETAILS: Record<string, Draw> = {
  canada: (p) => { pines(p, 160, 74, 178, 84, 270, 72, 288, 84, 304, 104, 200, 108); p.curve([232, 58, 224, 74, 236, 84]); hills(p, 128, 92, 140, 104); p.oval(226, 122, 9, 4); },
  unitedStates: (p) => { hills(p, 152, 158, 164, 168, 158, 184); p.curve([240, 148, 234, 172, 242, 192, 234, 222]).oval(256, 150, 6, 4).oval(270, 154, 5, 4); pines(p, 286, 158, 278, 176); },
  mexico: (p) => { hills(p, 196, 252, 206, 266); p.line([240, 288, 240, 276]).line([235, 282, 235, 278]).line([245, 281, 245, 277]); },
  jamaica: (p) => palms(p, 296, 270),
  peru: (p) => hills(p, 280, 358, 286, 374, 294, 392),
  brazil: (p) => { p.curve([310, 356, 332, 350, 352, 356, 376, 350]).curve([340, 352, 346, 366]); palms(p, 384, 374, 326, 382, 374, 406, 344, 412); },
  chile: (p) => hills(p, 304, 442, 310, 500),
  argentina: (p) => { p.curve([334, 498, 342, 492, 350, 496]); for (const [x, y] of [[334, 438], [352, 462], [336, 512]]) p.line([x - 4, y, x - 2, y - 6]).line([x, y, x + 1, y - 7]).line([x + 4, y, x + 5, y - 5]); },
  norway: (p) => { hills(p, 514, 76, 530, 58, 518, 96); pines(p, 556, 48); },
  belgium: (p) => p.line([508, 134, 534, 134]).line([508, 144, 534, 144]).line([514, 129, 514, 149]).line([526, 129, 526, 149]),
  france: (p) => { p.line([480, 178, 484, 162, 488, 178]).line([481, 172, 487, 172]); p.curve([466, 164, 474, 160, 480, 152]); hills(p, 516, 172); },
  italy: (p) => { hills(p, 550, 168); p.curve([574, 196, 578, 202, 584, 204]); },
  egypt: (p) => { p.curve([600, 238, 594, 252, 602, 266, 596, 284]); p.line([566, 262, 574, 248, 582, 262, 566, 262]).line([556, 252, 561, 243, 566, 252]); },
  kenya: (p) => { hills(p, 612, 326); p.line([636, 332, 636, 324]).curve([628, 325, 636, 319, 645, 325]); },
  madagascar: (p) => palms(p, 676, 422),
  southAfrica: (p) => { p.line([560, 456, 565, 446, 580, 446, 586, 456]); p.curve([586, 424, 594, 420, 602, 424]); },
  mongolia: (p) => { p.curve([754, 142, 754, 134, 763, 130, 772, 134, 772, 142]).line([752, 142, 774, 142]); p.curve([810, 128, 818, 125, 826, 128]).curve([816, 138, 824, 135, 832, 138]); },
  china: (p) => { p.line([750, 172, 757, 166, 766, 172, 774, 168, 784, 174, 794, 169, 804, 173]); p.curve([752, 200, 774, 206, 796, 200, 818, 212, 846, 208]); hills(p, 748, 186, 760, 186); },
  thailand: (p) => palms(p, 812, 254),
  japan: (p) => hills(p, 918, 154, 924, 136),
  australia: (p) => { p.curve([830, 424, 834, 412, 850, 410, 862, 416, 864, 424]).line([826, 424, 868, 424]); p.curve([886, 416, 894, 430, 890, 448]); palms(p, 922, 432); p.curve([816, 440, 824, 436, 832, 440]); },
  newZealand: (p) => hills(p, 972, 474, 962, 502),
  fiji: (p) => palms(p, 948, 376),
  tonga: (p) => palms(p, 984, 412),
  penguinEmpire: (p) => { hills(p, 220, 594, 236, 590, 700, 592, 716, 594, 352, 596); p.curve([420, 606, 420, 600, 430, 596, 440, 600, 440, 606]).line([418, 606, 442, 606]); },
};
