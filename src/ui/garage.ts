/** The Garage: pick a body, an engine and a tool, and make each of them better. */
import { GARAGE, PARTS, SLOTS } from '../data/garage.ts';
import { buildMachine, buyPart, fitted, partCost, partLevel, usePart } from '../engine/garage.ts';
import { partArt, wholeMachine } from './art/machine.ts';
import { openDialog } from './dialog.ts';
import { button, el, setHtml, setOff, setText } from './dom.ts';
import { toPicture } from './sprites.ts';
import type { Ui } from './ui.ts';
import { machineName, partLine, strikeLine } from './machine-words.ts';

const SLOT_NAMES = { body: 'Body', engine: 'Engine', tool: 'Tool' };
export function openGarage(ui: Ui): void {
  const { state } = ui.game;
  const { garage } = state;
  if (!garage.built) {
    const picture = el('div', 'garage-machine');
    picture.innerHTML = toPicture(wholeMachine(garage));
    openDialog('The Garage', [
      picture,
      el('p', '', 'A shopping cart, a hamster wheel and one very big boot. Put together, that is a machine! It rolls along with the army, hits things by itself, and stays yours even when Guy retires.'),
    ], [{
      label: 'Build it!', main: true,
      run: () => {
        buildMachine(ui.game.state);
        ui.sound.play('fanfare');
        ui.refresh();
        // The next one is the workbench.
        setTimeout(() => openGarage(ui));
      },
    }, { label: 'Later' }], { careful: true });
    return;
  }
  const picture = el('div', 'garage-machine');
  const title = el('b', 'garage-name');
  const about = el('p', 'garage-strike');
  const scrap = el('p', 'garage-scrap');
  let shown = '';
  const rows = SLOTS.map((slot) => {
    const act = button('mode garage-up', () => {
      if (!buyPart(state, garage[slot])) return;
      ui.sound.play('upgrade');
      update();
    });
    const line = el('span', 'garage-line');
    const parts = PARTS.filter((part) => part.slot === slot).map((part) => {
      const art = el('span', 'part-art');
      art.innerHTML = toPicture(partArt(part.id));
      const tag = el('span', 'part-tag');
      const element = button('part', () => {
        const fresh = partLevel(state, part.id) === 0;
        if (!(fresh ? buyPart(state, part.id) : usePart(state, part.id))) return;
        ui.sound.play(fresh ? 'claim' : 'buy');
        update();
      }, art, el('b', '', part.name), tag);
      element.title = `${part.text} ${partLine(part, Math.max(1, partLevel(state, part.id)))}.`;
      return { part, element, tag };
    });
    return { slot, act, line, parts, root: el('div', 'garage-row', el('div', 'garage-head', el('b', '', SLOT_NAMES[slot]), line, act), el('div', 'garage-parts', ...parts.map((p) => p.element))) };
  });
  const update = (): void => {
    const key = `${garage.body}/${garage.engine}/${garage.tool}`;
    if (key !== shown) {
      shown = key;
      picture.innerHTML = toPicture(wholeMachine(garage));
      picture.classList.remove('bump');
      void picture.offsetWidth;
      picture.classList.add('bump');
    }
    setText(title, machineName(state));
    setHtml(about, strikeLine(state));
    setHtml(scrap, `You have <b>${garage.scrap}</b> scrap. A place has ${GARAGE.scrap.place}, a capital ${GARAGE.scrap.capital}, a dare you win ${GARAGE.scrap.dare}, and good raids have some too.`);
    for (const { slot, act, line, parts } of rows) {
      const now = fitted(state, slot);
      const level = partLevel(state, now.id);
      const cost = partCost(state, now.id);
      setText(line, `${now.name}, level ${level}: ${partLine(now, level)}`);
      setText(act, cost === null ? 'Best there is' : `Better: ${cost} scrap`);
      act.title = cost === null ? '' : `Level ${level + 1}: ${partLine(now, level + 1)}`;
      act.classList.toggle('ready', cost !== null && garage.scrap >= cost);
      setOff(act, cost === null || garage.scrap < cost);
      for (const { part, element, tag } of parts) {
        const owned = partLevel(state, part.id);
        element.setAttribute('aria-pressed', String(part.id === now.id));
        element.classList.toggle('locked', owned === 0);
        setText(tag, owned > 0 ? `Level ${owned}` : `${part.cost} scrap`);
        element.classList.toggle('ready', owned === 0 && garage.scrap >= part.cost);
        setOff(element, owned === 0 && garage.scrap < part.cost);
      }
    }
    ui.refresh();
  };
  update();
  openDialog('The Garage', [
    el('div', 'garage-top', picture, el('div', 'garage-words', title, about, scrap)), ...rows.map((row) => row.root),
  ], [{ label: 'Back to work', main: true }]);
}
