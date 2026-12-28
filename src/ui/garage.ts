/** The Garage: pick a body, an engine and a tool, and make each of them better. */
import { GARAGE, PARTS, SLOTS } from '../data/garage.ts';
import { buildMachine, buyPart, partCost, partKnown, partLevel, partOf, usePart } from '../engine/garage.ts';
import { partArt, wholeMachine } from './art/machine.ts';
import { openDialog } from './dialog.ts';
import { button, el, setHidden, setHtml, setOff, setText } from './dom.ts';
import { toPicture } from './sprites.ts';
import type { Ui } from './ui.ts';
import { machineName, nextGadget, partLine, strikeLine } from './machine-words.ts';

const SLOT_NAMES = { body: 'Body', engine: 'Engine', tool: 'Tool', gadget: 'Gadget' };
const ROWS = [...SLOTS, 'gadget'] as const;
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
  // A gadget needs a level that has some.
  const rows = ROWS.filter((slot) => PARTS.some((part) => part.slot === slot && partKnown(state, part))).map((slot) => {
    const act = button('mode garage-up', () => {
      if (!buyPart(state, garage[slot])) return;
      ui.sound.play('upgrade');
      update();
    });
    const line = el('span', 'garage-line');
    const parts = PARTS.filter((part) => part.slot === slot && partKnown(state, part)).map((part) => {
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
    const more = slot === 'gadget' && nextGadget(state) ? [el('p', 'garage-next', nextGadget(state))] : [];
    return { slot, act, line, parts, root: el('div', 'garage-row', el('div', 'garage-head', el('b', '', SLOT_NAMES[slot]), line, act), el('div', 'garage-parts', ...parts.map((p) => p.element), ...more)) };
  });
  const update = (): void => {
    const key = `${garage.body}/${garage.engine}/${garage.tool}/${garage.gadget}`;
    if (key !== shown) {
      shown = key;
      picture.innerHTML = toPicture(wholeMachine(garage));
      picture.classList.remove('bump');
      void picture.offsetWidth;
      picture.classList.add('bump');
    }
    setText(title, machineName(state));
    setHtml(about, strikeLine(state));
    setHtml(scrap, `<b>${garage.scrap}</b> scrap to spend. You find ${GARAGE.scrap.place} in every place you take, ${GARAGE.scrap.capital} in a capital, and 1 for every ${GARAGE.scrap.raidPointsPerPiece} points in a raid.`);
    for (const { slot, act, line, parts } of rows) {
      const now = garage[slot];
      setHidden(act, !now);
      if (now) {
        const part = partOf(now);
        const level = partLevel(state, now);
        const cost = partCost(state, now);
        setText(line, `${part.name}, level ${level}: ${partLine(part, level)}`);
        setText(act, cost === null ? 'Best there is' : `Better: ${cost} scrap`);
        act.title = cost === null ? '' : `Level ${level + 1}: ${partLine(part, level + 1)}`;
        act.classList.toggle('ready', cost !== null && garage.scrap >= cost);
        setOff(act, cost === null || garage.scrap < cost);
      } else setText(line, 'There is room for one on the pole at the back. Each one knows a different trick.');
      for (const { part, element, tag } of parts) {
        const owned = partLevel(state, part.id);
        element.setAttribute('aria-pressed', String(part.id === now));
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
    el('div', 'garage-top', picture, el('div', 'garage-words', title, about, scrap)),
    el('div', rows.length > SLOTS.length ? 'garage-rows wide' : 'garage-rows', ...rows.map((row) => row.root)),
  ], [{ label: 'Back to work', main: true }]);
}
