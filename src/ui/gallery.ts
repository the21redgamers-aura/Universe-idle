/** Every drawing at real size, so bad ones stand out. Open /gallery.html in dev (add ?dark or ?space). It is not part of the build. */
import { BUILDS } from '../data/builds.ts';
import { buildArt, buildShot } from './art/builds.ts';
import { toPicture } from './sprites.ts';
import './style.css';
import { LEVELS } from '../data/levels/index.ts';
import { ALL_BITS, bitArt } from './art/bits.ts';
import { defenderArt, gregoryArt } from './art/defenders.ts';
import { ALL_ICONS, icon } from './art/icons.ts';
import { captainArt, finaleArt, projectileArt, weaponArt } from './art/looks.ts';
import { type Doodle } from './art/pen.ts';
import { RELIC_IDS, relicArt } from './art/relics.ts';
import { saucerArt, visitorArt, wavingArt } from './art/space.ts';
import { gagArt, wallArt } from './art/walls.ts';

const root = document.getElementById('gallery')!;
document.body.classList.add('gallery');
const paper = location.search.slice(1);
if (paper) document.documentElement.classList.add(...paper.split('+'));

function section(title: string, cards: [string, Doodle, string][]): void {
  const box = document.createElement('section');
  box.innerHTML = `<h2>${title}</h2><div class="gallery-row">${cards
    .map(([name, art, size]) => `<figure class="${size}">${toPicture(art)}<figcaption>${name}</figcaption></figure>`)
    .join('')}</div>`;
  root.append(box);
}

for (const { id, name, weapons, continents } of Object.values(LEVELS)) {
  section(`${name}: weapons`, weapons.map((w, i) => [w.name, weaponArt(id, i, 'item'), 'g-item']));
  section('Troops', [...weapons.map((w, i): [string, Doodle, string] => [w.name, weaponArt(id, i, 'troop'), 'g-troop']), ['Last upgrade', finaleArt(id), 'g-troop']]);
  section('Shots', weapons.map((w, i) => [w.name, projectileArt(id, i), 'g-item']));
  section('Captains', weapons.map((w, i) => [w.captain, captainArt(id, i), 'g-troop']));
  const territories = continents.flatMap((c) => c.territories);
  section('Defenders', territories.map((t) => [t.name, defenderArt(t.id), 'g-troop']));
  const capitals = territories.filter((t) => t.wall);
  section('Walls', [...capitals.map((t): [string, Doodle, string] => [t.wall!, wallArt(t.id), 'g-wall']), ...capitals.map((t): [string, Doodle, string] => [`${t.name} gag`, gagArt(t.id), 'g-item'])]);
}
section('Relics', RELIC_IDS.map((id) => [id, relicArt(id), 'g-item']));
section('Special guests', [['Emperor Gregory', gregoryArt(), 'g-troop'], ['Visitor', visitorArt(), 'g-troop'], ['Waving', wavingArt(), 'g-troop'], ['Saucer', saucerArt(), 'g-troop']]);
for (const [level, def] of Object.entries(BUILDS)) section(def.name, [...def.pieces.map((piece, i): [string, Doodle, string] => [piece.name, buildArt(level, i + 1), 'g-troop']), ['Shot', buildShot(level), 'g-item']]);
section('Scrapbook', ALL_BITS.map((name) => [name, bitArt(name), 'g-item']));
section('Icons and perks', ALL_ICONS.map((name) => [name, icon(name), 'g-item']));
