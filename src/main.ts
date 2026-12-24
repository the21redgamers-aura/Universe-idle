/** Phase 1: a plain page with buttons and numbers, to use the engine by hand. */
import { bonk, buyOffer, buyPerk, buyWeapon, claimDrop, startSiege } from './engine/actions.ts';
import {
  armySiegeShare, atCapital, canPrestige, currentTarget, lootPerSec, medalsFor, medalsToSpend, might, offers,
  weaponCost, weaponUnlocked,
} from './engine/formulas.ts';
import { format, formatPercent, formatTime } from './engine/num.ts';
import { levelOf } from './engine/state.ts';
import { Game } from './game.ts';

const game = new Game();
const app = document.getElementById('app')!;
const info = document.createElement('pre');
const buttons = document.createElement('div');
app.append(info, buttons);

const all = new Map<string, HTMLButtonElement>();
function button(id: string, label: string, enabled: boolean, onClick: () => void): void {
  let element = all.get(id);
  if (!element) {
    element = document.createElement('button');
    element.id = id;
    buttons.append(element);
    all.set(id, element);
  }
  element.textContent = label;
  element.disabled = !enabled;
  element.hidden = false;
  element.onclick = onClick;
}

function draw(): void {
  const { state } = game;
  const { run, progress } = state;
  const level = levelOf(state);
  const target = currentTarget(state);
  for (const element of all.values()) element.hidden = true;
  info.textContent = [
    `Loot ${format(run.loot, 'short', 'down')}   Might ${format(might(state))}   Per second ${format(lootPerSec(state))}`,
    target
      ? `Target ${run.conquered + 1}/25 ${target.name}: ${format(target.capital ? run.wall : target.health - run.territoryDamage)} left`
      : 'You own the world.',
    run.siege ? `Siege! ${formatTime(run.siege.left)} left, ${formatPercent(run.siege.damage / run.wall)} broken` : '',
    `Medals earned ${progress.medalsEarned}. To spend ${medalsToSpend(state)}.`,
    run.frenzy > 0 ? `War Frenzy ${formatTime(run.frenzy)}` : '',
    game.awayReport ? `Away ${formatTime(game.awayReport.secondsAway)}, earned ${format(game.awayReport.loot)}` : '',
    [...game.notices].join(' '),
  ].join('\n');
  button('bonk', 'Bonk', true, () => bonk(state, false, game.emit));
  if (atCapital(state) && !run.siege) {
    button('siege', `Siege! Army alone: ${formatPercent(armySiegeShare(state))}`, true, () => startSiege(state, game.emit));
  }
  if (run.drop) button('drop', 'Supply drop!', true, () => claimDrop(state, game.rng, game.emit));
  level.weapons.forEach((weapon, i) => {
    if (!weaponUnlocked(state, i)) return;
    const cost = weaponCost(state, i);
    button(`weapon-${i}`, `${weapon.name} x${run.owned[i]}: ${format(cost, 'short', 'up')}`, run.loot >= cost, () =>
      buyWeapon(state, i, 1, game.emit));
  });
  for (const offer of offers(state)) {
    button(`offer-${offer.id}`, `${offer.id}: ${format(offer.cost)}`, run.loot >= offer.cost, () =>
      buyOffer(state, offer, game.emit));
  }
  if (canPrestige(state)) button('retire', `Retire for ${medalsFor(state)} medals`, true, () => game.retire('rome'));
  if (progress.prestiges > 0) {
    for (const perk of level.perks) {
      if (progress.perks.includes(perk.id)) continue;
      button(`perk-${perk.id}`, `${perk.name}: ${perk.cost} medals`, medalsToSpend(state) >= perk.cost, () =>
        buyPerk(state, perk.id));
    }
  }
}

setInterval(draw, 100);
const loop = (): void => {
  game.frame();
  requestAnimationFrame(loop);
};
requestAnimationFrame(loop);
