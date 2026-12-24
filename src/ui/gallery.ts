/** Every drawing at real size, so bad ones stand out. Open /gallery.html in dev. It is not part of the build. */
import './style.css';
import { EARTH } from '../data/levels/earth.ts';
import { captainArt } from './art/captains.ts';
import { defenderArt, gregoryArt } from './art/defenders.ts';
import { ALL_ICONS, icon } from './art/icons.ts';
import { toSvg, type Doodle } from './art/pen.ts';
import { weaponArt } from './art/weapons.ts';
import { wallArt } from './art/walls.ts';

const root = document.getElementById('gallery')!;
document.body.classList.add('gallery');

function section(title: string, cards: [string, Doodle, string][]): void {
  const box = document.createElement('section');
  box.innerHTML = `<h2>${title}</h2><div class="gallery-row">${cards
    .map(([name, art, size]) => `<figure class="${size}">${toSvg(art)}<figcaption>${name}</figcaption></figure>`)
    .join('')}</div>`;
  root.append(box);
}

section('Weapons', EARTH.weapons.map((w, i) => [w.name, weaponArt(i, 'item'), 'g-item']));
section('Troops', EARTH.weapons.map((w, i) => [w.name, weaponArt(i, 'troop'), 'g-troop']));
section('Captains', EARTH.weapons.map((w, i) => [w.captain, captainArt(i), 'g-troop']));
const territories = EARTH.continents.flatMap((c) => c.territories);
section('Defenders', [
  ...territories.map((t): [string, Doodle, string] => [t.name, defenderArt(t.id), 'g-troop']),
  ['Emperor Gregory', gregoryArt(), 'g-troop'],
]);
section('Walls', territories.filter((t) => t.wall).map((t) => [t.wall!, wallArt(t.id), 'g-wall']));
section('Icons and perks', ALL_ICONS.map((name) => [name, icon(name), 'g-item']));
