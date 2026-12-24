// Draws src/ui/art/world-shapes.ts: real coastlines and borders (Natural Earth, public domain), bent into the
// layout of the notebook map, where Europe is big enough to click on, and with as few points as a kid would draw.
// The data is only needed here, so it is not a dependency of the game:
//   npm install --no-save world-atlas@2 topojson-client@3 && node scripts/world-map.mjs [folder with node_modules]
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';

const require = createRequire(join(resolve(process.argv[2] ?? '.'), 'x.js'));
const { feature } = require('topojson-client');
const atlas = (name) => JSON.parse(readFileSync(require.resolve(`world-atlas/${name}.json`)));
const [fine, finest] = ['countries-50m', 'countries-10m'].map(atlas);

/** Every place: its name in the data, and the box it fills on the notebook map (left, top, right, bottom). */
const PLACES = {
  canada: ['Canada', [108, 50, 338, 142]], unitedStates: ['United States of America', [116, 134, 314, 232]], mexico: ['Mexico', [164, 222, 264, 314]],
  jamaica: ['Jamaica', [286, 256, 332, 288]], peru: ['Peru', [262, 344, 306, 420]], brazil: ['Brazil', [294, 330, 412, 452]],
  chile: ['Chile', [284, 408, 322, 534]], argentina: ['Argentina', [310, 410, 370, 532]], norway: ['Norway', [502, 36, 580, 118]],
  belgium: ['Belgium', [498, 122, 548, 156]], france: ['France', [452, 130, 532, 198]], italy: ['Italy', [530, 158, 596, 222]],
  egypt: ['Egypt', [548, 230, 628, 288]], kenya: ['Kenya', [596, 308, 656, 368]], madagascar: ['Madagascar', [656, 368, 698, 438]],
  southAfrica: ['South Africa', [548, 406, 618, 468]], mongolia: ['Mongolia', [736, 112, 846, 160]], china: ['China', [720, 140, 880, 242]],
  thailand: ['Thailand', [792, 236, 840, 310]], japan: ['Japan', [894, 120, 944, 194]], australia: ['Australia', [788, 372, 948, 488]],
  newZealand: ['New Zealand', [938, 450, 996, 534]], fiji: ['Fiji', [936, 360, 974, 392]], tonga: ['Tonga', [968, 400, 998, 434]],
};
/** Islands of their own are not bent: they are fitted into their box as they are. */
const ISLANDS = new Set(['jamaica', 'madagascar', 'japan', 'australia', 'newZealand', 'fiji', 'tonga']);
const TINY = new Set(['jamaica', 'fiji', 'tonga', 'belgium']);
/** Neighbors of Jamaica that would be under it otherwise. */
const MOVED = { Cuba: [242, 236, 290, 256] };
/** Corners of the continents: longitude, latitude, and where they are on the notebook map. */
const CORNERS = [
  [-168, 65.6, 58, 92], [-162, 55, 66, 128], [-95, 72, 200, 50], [-62, 66, 336, 70], [-95, 80, 200, 14], [-120, 76, 150, 30], [-53, 47, 326, 164], [-80.5, 25.2, 268, 234], [-87, 21.5, 252, 290], [-80, 8.5, 270, 332],
  [-62, 10.5, 322, 324], [-35, -7, 414, 386], [-42, -23, 372, 456], [-57, -38, 354, 498], [-67, -55, 318, 538], [-81, -5, 260, 352],
  [-68, 76, 362, 40], [-20, 74, 452, 44], [-45, 83, 410, 14], [-44, 60, 398, 94],
  [-9, 37, 446, 206], [-9, 43, 446, 190], [3, 42, 490, 200], [-5, 48.5, 448, 152], [-2, 54, 462, 108], [-8, 53, 442, 112], [-19, 65, 446, 68], [10, 57, 500, 112], [25, 71, 566, 36], [40, 67, 606, 54], [28, 60, 580, 92], [22, 37, 602, 220], [35, 42, 634, 200], [50, 53, 660, 130],
  [-6, 35, 456, 236], [-17.5, 14.7, 434, 286], [-7.5, 4.5, 464, 332], [9.5, 4, 534, 350], [13, -12, 544, 400], [18.5, -34.3, 552, 460], [40, -15, 628, 402], [51, 11.8, 674, 300], [10, 37, 536, 224],
  [59, 22, 716, 282], [45, 12.5, 660, 292], [48, 30, 672, 244], [67, 25, 726, 254], [77.5, 8, 754, 314], [88, 22, 786, 250], [104, 1.3, 818, 312], [109, 12, 842, 286],
  [60, 70, 668, 66], [104, 77, 782, 26], [140, 72, 868, 36], [157, 51, 934, 134], [190, 66, 966, 82], [135, 45, 902, 146], [127, 35, 886, 206],
  [101, -3, 800, 336], [115, 0, 846, 306], [120, 15, 872, 256], [140, -5, 888, 340],
];
/** How stiff the bending is: more keeps the real shapes better, less keeps the boxes better. */
const STIFF = 60;
/** How far a line may be off: this much is what makes it a drawing. */
const LOOSE = 2.5;

/** On the same scale as `real`: islands that start above this are left out. */
const NORTH = 106;
const wrap = (lon) => (lon < -169 ? lon + 360 : lon);
const real = ([lon, lat]) => [wrap(lon), (Math.log(Math.tan(Math.PI / 4 + (Math.min(80, Math.max(-80, lat)) * Math.PI) / 360)) * 180) / Math.PI];
const area = (points) => points.reduce((sum, [x, y], i) => {
  const [nextX, nextY] = points[(i + 1) % points.length];
  return sum + x * nextY - nextX * y;
}, 0) / 2;
const boxOf = (points) => [Math.min(...points.map(([x]) => x)), Math.min(...points.map(([, y]) => y)), Math.max(...points.map(([x]) => x)), Math.max(...points.map(([, y]) => y))];
const bySize = (a, b) => Math.abs(area(b)) - Math.abs(area(a));
const ringsOf = ({ geometry }) => (geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates).map((polygon) => polygon[0].map(real)).filter((ring) => {
  const [left, , right] = boxOf(ring);
  // Nothing that goes around the date line, and no islands that are only there in the far north.
  return right - left < 250 && ring.some(([, y]) => y < NORTH);
}).sort(bySize);

const countries = Object.fromEntries(Object.entries(PLACES).map(([id, [name]]) => {
  const data = TINY.has(id) ? finest : fine;
  return [id, ringsOf(feature(data, data.objects.countries).features.find((f) => f.properties.name === name))];
}));

/** Thin plate spline: the smoothest way to bend the real map so that all the pins land where they should. */
function bend(pins) {
  const n = pins.length;
  const pull = (r2) => (r2 ? r2 * Math.log(r2) : 0);
  const rows = pins.map(([x, y], i) => [...pins.map(([a, b], j) => pull((x - a) ** 2 + (y - b) ** 2) + (i === j ? STIFF : 0)), 1, x, y]);
  rows.push([...pins.map(() => 1), 0, 0, 0], [...pins.map(([x]) => x), 0, 0, 0], [...pins.map(([, y]) => y), 0, 0, 0]);
  const solve = (values) => {
    const m = rows.map((row, i) => [...row, values[i] ?? 0]);
    for (let c = 0; c < m.length; c++) {
      let best = c;
      for (let r = c + 1; r < m.length; r++) if (Math.abs(m[r][c]) > Math.abs(m[best][c])) best = r;
      [m[c], m[best]] = [m[best], m[c]];
      for (let r = 0; r < m.length; r++) {
        const f = r === c ? 0 : m[r][c] / m[c][c];
        if (f) for (let k = c; k <= m.length; k++) m[r][k] -= f * m[c][k];
      }
    }
    return m.map((row, i) => row[m.length] / row[i]);
  };
  const [w, v] = [solve(pins.map((p) => p[2])), solve(pins.map((p) => p[3]))];
  return ([x, y]) => [w, v].map((k) => pins.reduce((sum, [a, b], i) => sum + k[i] * pull((x - a) ** 2 + (y - b) ** 2), k[n] + k[n + 1] * x + k[n + 2] * y));
}
const pins = CORNERS.map(([lon, lat, x, y]) => [...real([lon, lat]), x, y]);
for (const [id, [, [left, top, right, bottom]]] of Object.entries(PLACES)) {
  const [a, b, c, d] = boxOf(countries[id][0]);
  pins.push([(a + c) / 2, (b + d) / 2, (left + right) / 2, (top + bottom) / 2]);
  if (!ISLANDS.has(id)) pins.push([a, (b + d) / 2, left, (top + bottom) / 2], [c, (b + d) / 2, right, (top + bottom) / 2], [(a + c) / 2, d, (left + right) / 2, top], [(a + c) / 2, b, (left + right) / 2, bottom]);
}
const bent = bend(pins);

/** Leaves out points that hardly change the line (Douglas and Peucker). */
function simple(points, off) {
  const keep = new Uint8Array(points.length);
  const walk = (a, b) => {
    let [far, at] = [0, -1];
    const [[ax, ay], [bx, by]] = [points[a], points[b]];
    const length = Math.hypot(bx - ax, by - ay);
    for (let i = a + 1; i < b; i++) {
      const [x, y] = points[i];
      const d = length ? Math.abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / length : Math.hypot(x - ax, y - ay);
      if (d > far) [far, at] = [d, i];
    }
    if (far <= off) return;
    keep[at] = 1;
    walk(a, at);
    walk(at, b);
  };
  const middle = points.length >> 1;
  keep[0] = keep[middle] = 1;
  walk(0, middle);
  walk(middle, points.length - 1);
  return points.filter((_, i) => keep[i]);
}
/** Rounded corners cut into a shape. More points on long lines keep them where they are. */
function firm(points, longest) {
  return points.flatMap(([x, y], i) => {
    const [nextX, nextY] = points[(i + 1) % points.length];
    const pieces = Math.min(4, Math.floor(Math.hypot(nextX - x, nextY - y) / longest));
    return Array.from({ length: pieces + 1 }, (_, p) => [x + ((nextX - x) * p) / (pieces + 1), y + ((nextY - y) * p) / (pieces + 1)]);
  });
}
const numbers = (points) => points.flat().map(Math.round);
const draw = (ring, off) => numbers(firm(simple(ring, off), 14));

/** The same shape, as big as fits into the box. */
function fit(rings, box) {
  const [a, b, c, d] = boxOf(rings.slice(0, 4).flat());
  const size = Math.min((box[2] - box[0]) / (c - a), (box[3] - box[1]) / (d - b));
  return rings.map((ring) => ring.map(([x, y]) => [(box[0] + box[2]) / 2 + (x - (a + c) / 2) * size, (box[1] + box[3]) / 2 - (y - (b + d) / 2) * size]));
}

const lands = {};
for (const [id, [, box]] of Object.entries(PLACES)) {
  const near = { unitedStates: 90, chile: 14, france: 12, norway: 12, italy: 14, canada: 60 }[id] ?? 40;
  const [[cx, cy]] = [boxOf(countries[id][0])].map(([a, b, c, d]) => [(a + c) / 2, (b + d) / 2]);
  let rings = countries[id].filter((ring) => ring.some(([x, y]) => Math.hypot(x - cx, y - cy) < near));
  if (ISLANDS.has(id)) rings = fit(id === 'tonga' ? rings.slice(0, 1) : rings, box);
  else rings = rings.map((ring) => ring.map(bent));
  lands[id] = rings.filter((ring, i) => !i || Math.abs(area(ring)) > 45).slice(0, 4).map((ring) => draw(ring, LOOSE)).filter((ring) => ring.length >= 8);
}

const land = atlas('land-50m');
const boxes = [[776, 366, 956, 510], ...[...ISLANDS].map((id) => PLACES[id][1])];
const { geometry } = feature(land, land.objects.land).features[0];
const coasts = ringsOf({ geometry }).filter((ring) => ring.some(([, y]) => y > -68)).map((ring) => ring.map(bent)).filter((ring) => Math.abs(area(ring)) > 70 && ring.some(([, y]) => y > 24))
  // The islands you fight for have their own drawing.
  .filter((ring) => !boxes.some(([left, top, right, bottom]) => { const [a, b, c, d] = boxOf(ring); return (a + c) / 2 > left && (a + c) / 2 < right && (b + d) / 2 > top && (b + d) / 2 < bottom; }))
  .map((ring) => draw(ring, LOOSE)).filter((ring) => ring.length >= 8);
for (const [name, box] of Object.entries(MOVED)) coasts.push(draw(fit(ringsOf(feature(fine, fine.objects.countries).features.find((f) => f.properties.name === name)).slice(0, 1), box)[0], LOOSE));

const list = (ring) => `[${ring.join(', ')}]`;
writeFileSync(join(import.meta.dirname, '../src/ui/art/world-shapes.ts'), `/** The outlines on the map of Earth, a list of shapes each. Made by scripts/world-map.mjs from Natural Earth (public domain): change that, not this. */

export const COASTLINES: number[][] = [
${coasts.map((ring) => `  ${list(ring)},`).join('\n')}
];

export const LANDS: Record<string, number[][]> = {
${Object.entries(lands).map(([id, rings]) => `  ${id}: [${rings.map(list).join(', ')}],`).join('\n')}
};
`);
console.log(`${coasts.length} coasts with ${coasts.flat().length / 2} points, ${Object.values(lands).flat().length} shapes with ${Object.values(lands).flat(2).length / 2} points`);
