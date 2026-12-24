/** The Captains tab: everyone who works for you, and how much of your loot they may spend. */
import { RULES } from '../data/rules.ts';
import { buyOffer } from '../engine/actions.ts';
import { globalMult, might, offers, perkTotals, ruleOf, weaponMight, weaponUnlocked } from '../engine/formulas.ts';
import { formatPercent } from '../engine/num.ts';
import { buyerName, levelOf } from '../engine/state.ts';
import { captainArt } from './art/looks.ts';
import { toPicture } from './sprites.ts';
import { button, el, setClass, setHidden, setOff, setText } from './dom.ts';
import type { Part, Ui } from './ui.ts';
import { cost, number } from './words.ts';

type Who = 'captain' | 'quartermaster';

export function createCaptains(ui: Ui): Part {
  /** One row: on or off, and how big a bite of the loot a single thing may take. */
  const boss = (who: Who, about: string) => {
    const onKey = who === 'captain' ? 'captainsOn' : 'quartermasterOn';
    const shareKey = who === 'captain' ? 'captainShare' : 'quartermasterShare';
    const title = el('b');
    const power = button('switch', () => {
      const { settings } = ui.game.state;
      settings[onKey] = !settings[onKey];
      ui.refresh();
    });
    const slider = el('input', 'share-slider');
    slider.type = 'range';
    slider.min = '1';
    slider.max = '100';
    slider.setAttribute('aria-label', 'Spend up to this much of my loot on one thing');
    const set = (share: number): void => {
      ui.game.state.settings[shareKey] = share;
      ui.refresh();
    };
    slider.addEventListener('input', () => set(Number(slider.value) / 100));
    const choices = RULES.autoBuy.shares.map((share) => ({ share, element: button('mode', () => set(share), formatPercent(share)) }));
    const words = el('div', 'about');
    const root = el('div', 'boss', el('div', 'boss-head', title, power), el('div', 'about', about), words,
      el('div', 'modes', ...choices.map((c) => c.element), slider));
    return {
      root,
      update() {
        const { state } = ui.game;
        const { settings, run } = state;
        const share = settings[shareKey];
        setText(title, who === 'captain' ? 'All captains' : buyerName(state));
        setText(power, settings[onKey] ? 'on' : 'off');
        power.setAttribute('aria-pressed', String(settings[onKey]));
        power.setAttribute('aria-label', `${title.textContent}: ${settings[onKey] ? 'on' : 'off'}`);
        const limit = `${number(state, run.loot * share, 'down')} loot`;
        setText(words, share >= 1 ? 'Buys as soon as you can afford it.' : `Buys when one thing costs ${formatPercent(share)} of your loot or less. Right now that is ${limit}.`);
        for (const { share: value, element } of choices) element.setAttribute('aria-pressed', String(value === share));
        if (document.activeElement !== slider) slider.value = String(Math.round(share * 100));
      },
    };
  };
  const captains = boss('captain', 'They buy the best deal among their own weapons, and skip a bad one when something much better is worth saving for.');
  const quartermaster = boss('quartermaster', 'Buys upgrades, team-ups and captains, cheapest first.');

  const list = el('ul', 'crew');
  const level = levelOf(ui.game.state);
  const people = level.weapons.map((weapon, i) => {
    const face = el('span', 'crew-face');
    face.innerHTML = toPicture(captainArt(level.id, i));
    const name = el('b');
    const job = el('div');
    const quote = el('div', 'about');
    const act = button('switch', () => {
      const { state } = ui.game;
      const { run } = state;
      if (run.captains[i]) run.captainOn[i] = !run.captainOn[i];
      else {
        const offer = offers(state).find((o) => o.kind === 'captain' && o.index === i);
        if (offer) buyOffer(state, offer, ui.game.emit);
      }
      ui.refresh();
    });
    const root = el('li', '', face, el('div', 'crew-words', name, job, quote), act);
    list.append(root);
    return { weapon, i, root, face, name, job, quote, act };
  });

  const root = el('section', 'panel captains', el('div', 'bosses', captains.root, quartermaster.root), el('h2', '', 'Your captains'), list);
  root.setAttribute('aria-label', 'Captains');
  return {
    root,
    update() {
      const { state } = ui.game;
      const { run, settings } = state;
      const { numbers, captainLines } = levelOf(state);
      captains.update();
      setHidden(quartermaster.root, !perkTotals(state).quartermaster);
      if (!quartermaster.root.hidden) quartermaster.update();
      const total = might(state);
      const all = globalMult(state);
      const open = offers(state);
      for (const { weapon, i, root: row, name, job, quote, act } of people) {
        const hired = run.captains[i];
        const met = hired || weaponUnlocked(state, i) || state.progress.hiredEver[i];
        setHidden(row, !met);
        if (!met) continue;
        const offer = open.find((o) => o.kind === 'captain' && o.index === i);
        setClass(row, 'away', !hired);
        setText(name, `${weapon.captain}${weapon.captainNote ? ` (${weapon.captainNote})` : ''}`);
        const share = total > 0 ? (weaponMight(state, i) * all) / total : 0;
        setText(job, hired
          ? ruleOf(state).noCaptains ? 'On strike.' : `Leads ${run.owned[i]} ${weapon.plural}, ${formatPercent(share)} of your might.`
          : ruleOf(state).noCaptains ? 'On strike until this challenge is over. They want better snacks.' : `Wants to lead your ${weapon.plural}. ${offer ? `Costs ${cost(state, offer.cost)} loot.` : `Shows up at ${numbers.captainAt} owned. You have ${run.owned[i]}.`}`);
        setText(quote, `"${captainLines[i][run.owned[i] % captainLines[i].length]}"`);
        setHidden(quote, !hired);
        setHidden(act, !hired && !offer);
        setText(act, hired ? (run.captainOn[i] && settings.captainsOn ? 'on' : 'off') : 'Hire');
        act.setAttribute('aria-pressed', String(hired && run.captainOn[i] && settings.captainsOn));
        act.setAttribute('aria-label', hired ? `${weapon.captain} buys ${weapon.plural}` : `Hire ${weapon.captain}`);
        setClass(act, 'ready', Boolean(offer && offer.cost <= run.loot));
        setOff(act, Boolean(offer && offer.cost > run.loot));
      }
    },
  };
}
