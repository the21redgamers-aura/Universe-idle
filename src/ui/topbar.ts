/** Loot and might, big at the top, plus whatever buff is running. */
import { toPicture } from './sprites.ts';
import { RULES } from '../data/rules.ts';
import { bonkValue, lootPerSec, medalMult, medalsToSpend, might } from '../engine/formulas.ts';
import { openLevels } from '../engine/travel.ts';
import { levelOf } from '../engine/state.ts';
import { formatTime } from '../engine/num.ts';
import { icon } from './art/icons.ts';
import { lookOf } from './art/looks.ts';
import { withCard } from './cards.ts';
import { button, el, setHidden, setHtml, setText } from './dom.ts';
import type { Part, Ui } from './ui.ts';
import { medals as medalText, number } from './words.ts';

export function createTopbar(ui: Ui): Part {
  const loot = el('span', 'big-number');
  const lootBox = el('div', 'top-loot', loot, el('span', 'top-label', 'loot'));
  const mightNumber = el('span', 'mid-number');
  const rate = el('span', 'top-rate');
  const mightBox = el('div', 'top-might', el('div', '', mightNumber, el('span', 'top-label', 'might')), rate);
  const medals = el('div', 'top-medals');
  const mute = button('mute', () => {
    const { settings } = ui.game.state;
    settings.sound = !settings.sound;
    ui.sound.set(settings.sound, settings.volume);
    ui.refresh();
  });
  // The other level, small and far away. It runs itself.
  const elsewhere = button('elsewhere', () => ui.openTravel());
  withCard(elsewhere, () => {
    const others = otherLevels(ui);
    if (others.length === 0) return null;
    return { title: others.length === 1 ? others[0].name : 'Your other places', lines: [`${others.length === 1 ? 'It runs itself' : `${others.map((o) => o.name).join(', ')}: they run themselves`} while you are here, just like when the game is closed. Click to visit.`] };
  }, false);
  const root = el('header', 'topbar', lootBox, mightBox, medals, elsewhere, mute);

  lootBox.tabIndex = mightBox.tabIndex = medals.tabIndex = 0;
  withCard(lootBox, () => {
    const { state } = ui.game;
    return {
      title: `${number(state, state.run.loot, 'down')} loot`,
      lines: [
        'You spend loot on weapons and upgrades.',
        `One bonk earns <b>${number(state, bonkValue(state))}</b>.${state.progress.unlocked.rates ? ` Your army earns <b>${number(state, lootPerSec(state))}</b> a second.` : ''}`,
        `This run so far: ${number(state, state.run.earned, 'down')} loot.`,
      ],
    };
  });
  withCard(mightBox, () => {
    const { state } = ui.game;
    return {
      title: `${number(state, might(state))} might`,
      lines: [
        'Might is how strong your army is. Every point earns 1 loot a second and does 1 damage a second.',
        state.run.frenzy > 0 ? `War Frenzy is on: ${RULES.drops.frenzyMult}x loot and damage for ${formatTime(state.run.frenzy)}.` : '',
      ],
    };
  });
  withCard(medals, () => {
    const { state } = ui.game;
    const { progress } = state;
    return {
      title: `${medalText(state, medalsToSpend(state))} to spend`,
      lines: [
        `You earned <b>${number(state, progress.medalsEarned)}</b> so far. Every medal ever earned adds 10% to everything. Right now that is <b>${number(state, medalMult(state))}x</b>.`.replace('10%', `${Math.round((medalMult(state, 1) - 1) * 100)}%`),
        'Spend them on perks under Legends. Spending never takes the bonus away.',
      ],
    };
  });

  return {
    root,
    update() {
      const { state } = ui.game;
      const { run, progress, settings } = state;
      const { unlocked } = progress;
      lootBox.classList.toggle('hidden-keep', !unlocked.loot);
      setText(loot, number(state, run.loot, 'down'));
      setHidden(mightBox, !unlocked.rates);
      setText(mightNumber, number(state, might(state)));
      setText(rate, `+${number(state, lootPerSec(state))} loot/s`);
      setHidden(medals, progress.prestiges === 0);
      setHtml(medals, `${toPicture(icon(lookOf(state.levelId).medal))}<span>${number(state, medalsToSpend(state))}</span>`);
      const other = otherLevels(ui).pop();
      setHidden(elsewhere, !other);
      if (other) {
        setHtml(elsewhere, toPicture(icon(lookOf(other.id).icon)));
        elsewhere.setAttribute('aria-label', `Visit ${other.name}`);
      }
      setHidden(mute, !unlocked.shop);
      setHtml(mute, toPicture(icon(settings.sound ? 'soundOn' : 'soundOff')));
      mute.setAttribute('aria-label', settings.sound ? 'Turn sound off' : 'Turn sound on');
    },
  };
}

/** Every other level you have been to. */
function otherLevels(ui: Ui): { id: string; name: string }[] {
  const { state } = ui.game;
  return openLevels(state).filter((level) => level !== state.levelId && state.parked[level]).map((id) => levelOf({ levelId: id }));
}
