/** The More tab: the Collection of jokes, the stats, and the settings. */
import { can3D } from './three/stage.ts';
import { CLOTHS, HATS, SIGNS } from '../data/hats.ts';
import { SECRETS } from '../data/secrets.ts';
import { STUNTS } from '../data/stunts.ts';
import { RULES } from '../data/rules.ts';
import { goldenMult } from '../engine/golden.ts';
import { buildDone } from '../engine/builds.ts';
import { globalMult, might, moraleMult, weaponMight } from '../engine/formulas.ts';
import { formatPercent, formatTime } from '../engine/num.ts';
import { wear } from '../engine/hats.ts';
import type { SaveInfo } from '../engine/save.ts';
import { LOOKS, type Look, generationOf, levelOf, type GameState } from '../engine/state.ts';
import { lookNow, toPicture } from './sprites.ts';
import { cheererArt, looksOf, ourFlagArt, portraitArt, signArt, stampArt } from './art/scene.ts';
import { lessonContext, replayTutorial } from './coach.ts';
import { closeDialog, openDialog } from './dialog.ts';
import { withCard } from './cards.ts';
import { button, el, setClass, setHidden, setOff, setHtml, setText } from './dom.ts';
import { penButtons } from './ending.ts';
import { knownLessons } from './lessons.ts';
import { offerArt } from './shop.ts';
import type { Part, Ui } from './ui.ts';
import { achievementLines, capitalized, medals, number, offerEffect, ofAll, offerName, parseOffer, places } from './words.ts';

type Page = 'help' | 'achievements' | 'hats' | 'collection' | 'stats' | 'settings';
const PAGES: { id: Page; label: string }[] = [
  { id: 'help', label: 'How to play' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'hats', label: 'Dress up' },
  { id: 'collection', label: 'Collection' },
  { id: 'stats', label: 'Stats' },
  { id: 'settings', label: 'Settings' },
];

export function createMore(ui: Ui, applySettings: () => void): Part {
  let page: Page = 'help';
  const pages: Record<Page, Part> = {
    help: createHelp(ui),
    achievements: createAchievements(ui),
    hats: createHats(ui),
    collection: createCollection(ui),
    stats: createStats(ui),
    settings: createSettings(ui, applySettings),
  };
  const tabs = PAGES.map(({ id, label }) => ({
    id,
    element: button('mode', () => {
      page = id;
      ui.refresh();
    }, label),
  }));
  const root = el('section', 'panel more', el('div', 'modes', ...tabs.map((t) => t.element)), ...PAGES.map((p) => pages[p.id].root));
  root.setAttribute('aria-label', 'More');
  return {
    root,
    update() {
      const { progress, achievements } = ui.game.state;
      // Pages stay hidden until there is something in them.
      const empty = (id: Page): boolean =>
        (id === 'hats' && ui.game.state.hats.length === 0 && !progress.firstCapitalDone) || (id === 'collection' && progress.collection.length === 0) || (id === 'achievements' && achievements.length === 0);
      if (empty(page)) page = 'help';
      for (const { id, element } of tabs) {
        element.setAttribute('aria-pressed', String(id === page));
        setHidden(element, empty(id));
        setHidden(pages[id].root, id !== page);
      }
      pages[page].update();
    },
  };
}

// ---------------------------------------------------------------- How to play

function createHelp(ui: Ui): Part {
  const list = el('dl', 'help');
  return {
    root: el('div', '', el('p', '', 'Everything you have met so far. New things show up here when you find them.'), list,
      button('big', () => {
        replayTutorial(ui);
        ui.openTab('army');
      }, 'Show me the tutorial again')),
    update() {
      const { state } = ui.game;
      const context = lessonContext(ui);
      setHtml(list, knownLessons(state).map((l) => `<div><dt>${l.title}</dt><dd>${l.more(state, context)}</dd></div>`).join(''));
    },
  };
}

// ---------------------------------------------------------------- Collection

function createCollection(ui: Ui): Part {
  const count = el('p');
  const list = el('ul', 'collection');
  let shown = '';
  return {
    root: el('div', '', count, list),
    update() {
      const { state } = ui.game;
      const { collection } = state.progress;
      const key = `${collection.length}/${collection[collection.length - 1]}`;
      if (key === shown) return;
      shown = key;
      const { weapons, teamUpNames, bonkUpgradeNames, armyUpgradeNames } = levelOf(state);
      const all = weapons.reduce((sum, w) => sum + w.upgrades.length, 0) + teamUpNames.length + bonkUpgradeNames.length + armyUpgradeNames.length;
      setText(count, `${collection.length} of ${all} upgrades found. Newest first.`);
      list.replaceChildren(...[...collection].reverse().map((id) => {
        const offer = parseOffer(id);
        const picture = el('span', 'offer-art');
        picture.innerHTML = toPicture(offerArt(ui, offer));
        return el('li', '', picture, el('div', '', el('b', '', offerName(state, offer)), el('div', '', offerEffect(state, offer))));
      }));
    },
  };
}

// ---------------------------------------------------------------- Dress up: the flag and the hats

/** One button for every cloth and every sign, and the flag they make. */
function createFlag(ui: Ui): Part {
  const flag = el('span', 'flag-art');
  const picks = ([['cloth', CLOTHS], ['sign', SIGNS]] as const).map(([part, all]) => {
    const buttons = all.map(({ id, name }) => {
      const picture = el('span', 'flag-pick');
      const element = button('mode flag-button', () => {
        ui.game.state.settings[part] = id;
        ui.sound.play('buy');
        ui.refresh();
      }, picture);
      element.setAttribute('aria-label', name);
      element.title = name;
      return { id, picture, element };
    });
    return { part, buttons, root: el('div', 'flag-picks', ...buttons.map(({ element }) => element)) };
  });
  return {
    root: el('div', 'flag-maker', flag, el('div', '', el('b', '', 'Your flag'), ...picks.map(({ root }) => root))),
    update() {
      const { settings } = ui.game.state;
      setHtml(flag, toPicture(ourFlagArt(settings.cloth, settings.sign)));
      for (const { part, buttons } of picks) {
        for (const { id, picture, element } of buttons) {
          if (part === 'cloth') picture.style.background = `var(--cloth-${id})`;
          else setHtml(picture, toPicture(signArt(id)));
          element.setAttribute('aria-pressed', String(id === settings[part]));
        }
      }
    },
  };
}

function createHats(ui: Ui): Part {
  const flag = createFlag(ui);
  const count = el('p');
  const list = el('div', 'hats');
  const put = (id: string) => (): void => {
    wear(ui.game.state, id);
    ui.sound.play('buy');
    ui.refresh();
  };
  const cards = [null, ...HATS].map((hat) => {
    const picture = el('span', 'hat-art');
    const how = el('small');
    const element = button('mode hat', put(hat?.id ?? ''), picture, el('b', '', hat?.name ?? 'Family look'), how);
    withCard(element, () => ({ title: hat?.name ?? 'Family look', lines: [hat?.joke ?? 'Whatever grows on this Guy, or was left in the hall.'] }), false);
    return { hat, picture, how, element };
  });
  list.append(...cards.map(({ element }) => element));
  return {
    root: el('div', '', flag.root, count, list),
    update() {
      flag.update();
      const { state } = ui.game;
      setText(count, `${state.hats.length} of ${HATS.length} hats found. They change nothing except how good Guy looks. They stay for good.`);
      const looks = looksOf(generationOf(state), state.progress.guySeed);
      for (const { hat, picture, how, element } of cards) {
        const found = !hat || state.hats.includes(hat.id);
        setHtml(picture, toPicture(portraitArt({ ...looks, wear: hat?.id }, 13)));
        setText(how, !hat ? 'no hat from the box' : found ? `for ${hat.how}` : `${number(state, Math.min(hat.need, state.stats[hat.stat]))} of ${hat.how}`);
        setClass(element, 'missing', !found);
        setOff(element, !found);
        element.setAttribute('aria-pressed', String((hat?.id ?? '') === state.settings.hat));
      }
    },
  };
}

// ---------------------------------------------------------------- achievements

function createAchievements(ui: Ui): Part {
  const count = el('p');
  const army = el('div', 'morale-army');
  const words = el('div', 'morale-words');
  const list = el('ul', 'collection achievements');
  let shown = '';
  return {
    root: el('div', '', el('div', 'morale', army, words), count, list),
    update() {
      const { state } = ui.game;
      const { achievements: all } = levelOf(state);
      const lines = all.map((def) => achievementLines(state, def));
      const key = JSON.stringify(lines);
      if (key === shown) return;
      shown = key;
      const done = all.filter((def) => state.achievements.includes(def.id)).length;
      const cheering = Math.round((done / all.length) * RULES.achievements.cheerers);
      army.innerHTML = Array.from({ length: RULES.achievements.cheerers }, (_, i) =>
        toPicture(cheererArt(i < cheering ? (i % 2 ? 'jump' : 'cheer') : 'stand'))).join('');
      setText(words, `Morale: +${Math.round((moraleMult(state) - 1) * 100)}% loot`);
      setText(count, `${done} of ${all.length} found. Each one makes all loot ${formatPercent(RULES.achievements.morale)} bigger, forever. The more you find, the harder they cheer.`);
      // Done ones first, newest on top.
      const order = [...lines.keys()].sort((a, b) =>
        state.achievements.indexOf(all[b].id) - state.achievements.indexOf(all[a].id));
      list.replaceChildren(...order.map((i) => {
        const picture = el('span', 'offer-art');
        picture.innerHTML = toPicture(stampArt(lines[i].done));
        const entry = el('li', lines[i].done ? 'done' : '', picture, el('div', '', el('b', '', lines[i].name), el('div', '', lines[i].text)));
        if (lines[i].done) entry.title = 'Done';
        return entry;
      }));
    },
  };
}

// ---------------------------------------------------------------- stats

function statRows(state: GameState): [string, string][] {
  const { stats, run, progress } = state;
  const n = (value: number): string => number(state, value, 'down');
  const rows: [string, string][] = [
    ['Bonks', n(stats.bonks)],
    ['Play time', formatTime(stats.playTime)],
    ['Loot this run', n(run.earned)],
    ['Loot ever', n(stats.lootEver)],
    ['Best might', n(stats.bestMight)],
  ];
  const { unlocked } = progress;
  const { medalWord, placeWord, invaders } = levelOf(state);
  if (unlocked.map) rows.push(['Places ever taken', n(stats.territoriesEver)]);
  if (unlocked.siege) rows.push(['Sieges won', n(stats.siegesWon)], ['Sieges lost', n(stats.siegesLost)]);
  if (stats.lunches > 0) rows.push(['Lunches returned to sender', n(stats.lunches)]);
  if (stats.letters > 0) rows.push(['Letters answered', n(stats.letters)]);
  if (stats.raids > 0) rows.push(['Pantries raided', n(stats.raids)], ['Snacks caught', n(stats.snacksCaught)], ['Best raid', `${n(stats.bestRaid)} points`]);
  if (unlocked.drops) rows.push(['Supply drops caught', n(stats.dropsCaught)], ['Geese caught', n(stats.geeseCaught)]);
  if (progress.prestiges > 0) {
    rows.push([`${capitalized(medalWord[1])} earned`, n(progress.medalsEarned)], ['Guys retired', n(generationOf(state) - 1)],
      [`Most ${placeWord[1]} in one run`, ofAll(state, Math.max(progress.recordTerritories, run.conquered))]);
  }
  if (invaders && unlocked.stance) rows.push([`${invaders.name} sent home`, n(stats.landingsBlocked)], [`${capitalized(placeWord[1])} taken back`, n(stats.worldsRetaken)]);
  if (state.secrets.length > 0) rows.push(['Little things found on the maps', `${state.secrets.length} of ${SECRETS.length}`]);
  if (state.stunts.length > 0) rows.push(['Different things that went off in front of a place', `${state.stunts.length} of ${Object.keys(STUNTS).length}${state.stats.stuntsPerfect > 0 ? `, ${number(state, state.stats.stuntsPerfect)} times perfectly` : ''}`]);
  if (state.golden.length > 0) rows.push(['Golden weapons', `${state.golden.length} (+${formatPercent(goldenMult(state) - 1)} loot and might)`]);
  if (state.progress.fastest > 0) rows.push([`Fastest ${levelOf(state).name}`, formatTime(state.progress.fastest)]);
  return rows;
}

function createStats(ui: Ui): Part {
  const table = el('dl', 'stats');
  const chart = el('div', 'chart');
  const heading = el('h2', '', 'Might by weapon');
  return {
    root: el('div', '', table, heading, chart),
    update() {
      const { state } = ui.game;
      setHtml(table, statRows(state).map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join(''));
      const total = might(state);
      const all = globalMult(state);
      const bars = levelOf(state).weapons
        .map((weapon, i) => ({ name: weapon.name, value: weaponMight(state, i) * all }))
        .filter((bar) => bar.value > 0);
      const most = Math.max(...bars.map((bar) => bar.value));
      setHidden(heading, bars.length === 0);
      setHtml(chart, bars.map((bar) => `<div class="chart-row"><span class="chart-name">${bar.name}</span>
        <span class="chart-track"><span class="chart-bar" style="width:${((bar.value / most) * 100).toFixed(1)}%"></span></span>
        <span class="chart-value">${number(state, bar.value)} (${formatPercent(bar.value / total)})</span></div>`).join(''));
    },
  };
}

// ---------------------------------------------------------------- settings

const LOOK_NAMES: Record<Look, string> = { notebook: 'Notebook', blocks: 'Blocky', poly: 'Low-poly', real: 'Realistic' };
type Toggle = 'sound' | 'reducedMotion' | 'screenShake' | 'bonkWords' | 'dark' | 'tutorial' | 'autoSiege' | 'showTimes' | 'showBestDeal';
const TOGGLES: { key: Toggle; label: string; about: string; when?: (state: GameState) => boolean }[] = [
  { key: 'sound', label: 'Sound', about: '' },
  { key: 'dark', label: 'Dark mode', about: 'A blackboard for the notebook, nighttime for the 3D looks.' },
  { key: 'reducedMotion', label: 'Reduced motion', about: 'Stops the wobbling and most of the hopping.' },
  { key: 'screenShake', label: 'Screen shake', about: 'A tiny nudge when you bonk.' },
  { key: 'bonkWords', label: 'Bonk words', about: 'BONK, THWACK and BOP.' },
  { key: 'tutorial', label: 'Tutorial', about: 'A note and an arrow whenever something new shows up.' },
  { key: 'showTimes', label: 'Time estimates', about: 'How long until a place falls, or until you can pay for something.' },
  { key: 'showBestDeal', label: 'Best deal tag', about: 'Marks the weapon that gives the most might for your loot.' },
  {
    key: 'autoSiege', label: 'Auto-siege', about: 'Starts a siege by itself when your army can win it alone.',
    when: (state) => Boolean(state.progress.unlocked.siege),
  },
];

function createSettings(ui: Ui, applySettings: () => void): Part {
  const change = (act: (state: GameState) => void): void => {
    act(ui.game.state);
    applySettings();
    ui.refresh();
  };
  const toggles = TOGGLES.map((toggle) => {
    const element = button('switch', () => change((s) => (s.settings[toggle.key] = !s.settings[toggle.key])));
    const row = el('div', 'setting', el('div', '', el('b', '', toggle.label), el('div', 'about', toggle.about)), element);
    return { ...toggle, element, row };
  });

  const volume = el('input', 'volume');
  volume.type = 'range';
  volume.min = '0';
  volume.max = '100';
  volume.setAttribute('aria-label', 'Sound volume');
  volume.addEventListener('input', () => change((s) => (s.settings.volume = Number(volume.value) / 100)));
  volume.addEventListener('change', () => ui.sound.play('bonk'));
  const volumeRow = el('div', 'setting', el('b', '', 'Volume'), volume);
  const music = el('input', 'volume music');
  music.type = 'range';
  music.min = '0';
  music.max = '100';
  music.setAttribute('aria-label', 'Music volume');
  music.addEventListener('input', () => change((s) => (s.settings.music = Number(music.value) / 100)));
  const musicRow = el('div', 'setting', el('div', '', el('b', '', 'Music'), el('div', 'about', 'Every level has its own band. More of them join in the more of it is yours.')), music);

  const styles = (['short', 'scientific'] as const).map((style) => ({
    style,
    element: button('mode', () => change((s) => (s.settings.numberStyle = style)), style === 'short' ? '1.23M' : '1.23e6'),
  }));
  const numberRow = el('div', 'setting', el('b', '', 'Big numbers'), el('div', 'modes', ...styles.map((s) => s.element)));

  const looks = LOOKS.map((look) => ({ look, element: button('mode', () => change((s) => (s.settings.look = look)), LOOK_NAMES[look]) }));
  const lookRow = el('div', 'setting', el('div', '', el('b', '', 'Graphics'), el('div', 'about', `Doodles on paper, or the whole game in 3D: cubes, simple shapes or realistic.${can3D() ? '' : ' This browser has 3D graphics (WebGL) switched off, so you get simpler pictures.'}`)), el('div', 'modes', ...looks.map((l) => l.element)));

  const pens = penButtons((id) => change((s) => (s.pen = id)), () => ui.game.state.pen);
  const penRow = el('div', 'setting', el('div', '', el('b', '', 'Pen'), el('div', 'about', 'The color of your side.')), pens);

  const savedAt = el('p');
  const keys = el('p', 'about');
  const root = el('div', 'settings',
    toggles[0].row, volumeRow, musicRow, lookRow, numberRow, penRow, ...toggles.slice(1).map((t) => t.row),
    el('h2', '', 'Your save'), savedAt,
    el('div', 'button-row',
      button('big', () => openBackupDialog(ui), 'Copy a backup code'),
      button('big', () => openRestoreDialog(ui), 'Restore from a code'),
      button('big', () => openSavesDialog(ui), 'See saves'),
      button('big danger', () => openEraseDialog(ui), 'Erase everything')),
    keys);

  return {
    root,
    update() {
      const { state } = ui.game;
      const { settings } = state;
      for (const { key, element, row, when, label } of toggles) {
        setHidden(row, when !== undefined && !when(state));
        element.setAttribute('aria-pressed', String(settings[key]));
        element.setAttribute('aria-label', label);
        setText(element, settings[key] ? 'on' : 'off');
      }
      setHidden(penRow, state.pages === 0);
      if (document.activeElement !== volume) volume.value = String(Math.round(settings.volume * 100));
      if (document.activeElement !== music) music.value = String(Math.round(settings.music * 100));
      for (const { look, element } of looks) element.setAttribute('aria-pressed', String(lookNow() === look));
      for (const { style, element } of styles) element.setAttribute('aria-pressed', String(settings.numberStyle === style));
      const { unlocked } = state.progress;
      setText(keys, `Keys: Space bonks${unlocked.rates ? ', B recruits the best deal' : ''}${unlocked.upgrades ? ', U buys all upgrades you can pay for' : ''}${unlocked.drops ? ', C catches supply drops' : ''}${state.stats.movesUsed > 0 ? ', the numbers start your Moves' : ''}${state.stats.raids > 0 ? ', R raids the pantry' : ''}${buildDone(state) ? ', X fires your giant machine' : ''}${unlocked.siege ? ', and in a siege the letter on the glowing spot hits it' : ''}.`);
      const ago = Math.max(0, (Date.now() - state.savedAt) / 1000);
      setText(savedAt, ui.game.notices.has('blocked') || ui.game.notices.has('full')
        ? 'This browser is not letting the game save. Copy a backup code before you go.'
        : ago < 3 ? 'Saved just now.' : `Saved ${formatTime(ago)} ago. It saves by itself.`);
    },
  };
}

async function copyText(box: HTMLTextAreaElement): Promise<boolean> {
  box.select();
  try {
    await navigator.clipboard.writeText(box.value);
    return true;
  } catch {
    // No clipboard permission, for example in a file opened by double click.
    return document.execCommand('copy');
  }
}

export function openBackupDialog(ui: Ui): void {
  ui.game.state.settings.backupReminderDone = true;
  const box = el('textarea', 'code');
  box.readOnly = true;
  box.rows = 5;
  box.value = ui.game.backupCode();
  box.setAttribute('aria-label', 'Backup code');
  const result = el('p', 'result', 'Keep it somewhere safe, like a note or an email to yourself.');
  result.setAttribute('role', 'status');
  openDialog('Backup code', [el('p', '', 'This code is your whole game.'), box, result], [
    {
      label: 'Copy it', main: true,
      run: () => {
        void copyText(box).then((ok) => setText(result, ok ? 'Copied. Paste it somewhere safe.' : 'Copying did not work here. Select the text and copy it yourself.'));
        return false;
      },
    },
    { label: 'Done' },
  ]);
}

/** Says what is in a save before it replaces the current one. */
function askToRestore(ui: Ui, state: GameState): void {
  const taken = (s: GameState): string => `${levelOf(s).name}, ${generationOf(s) - 1} retired, ${places(s, s.run.conquered)}, ${medals(s, s.progress.medalsEarned)}, saved ${new Date(s === ui.game.state ? Date.now() : s.savedAt).toLocaleString()}`;
  const current = ui.game.state;
  openDialog('Swap your game for this one?', [
    el('p', '', `This save: ${taken(state)}.`),
    el('p', '', `Your game now: ${taken(current)}.`),
    el('p', '', 'Your game now is kept as a backup. You can find it under "See saves".'),
  ], [
    {
      label: 'Restore it', main: true,
      run: () => {
        if (ui.game.restore(state)) return true;
        askWithoutBackup(ui, state);
        return false;
      },
    },
    { label: 'Keep my game' },
  ]);
}

/** The browser is full, so the current game can't be kept. Never drop it without asking. */
function askWithoutBackup(ui: Ui, state: GameState): void {
  openDialog('There is no room for a backup', [
    el('p', '', 'This browser has no space left to keep your game now, so nothing was changed. Copy its backup code first, then restore the other one.'),
  ], [
    { label: 'Copy my game first', main: true, run: () => { openBackupDialog(ui); return false; } },
    { label: 'Restore without a backup', run: () => void ui.game.restore(state, true) },
    { label: 'Keep my game' },
  ]);
}

export function openRestoreDialog(ui: Ui): void {
  const box = el('textarea', 'code');
  box.rows = 5;
  box.setAttribute('aria-label', 'Paste a backup code');
  box.placeholder = 'GUY1.';
  const problem = el('p', 'result bad');
  problem.setAttribute('role', 'alert');
  openDialog('Restore from a code', [el('p', '', 'Paste a backup code here.'), box, problem], [
    {
      label: 'Check it', main: true,
      run: () => {
        let state: GameState;
        try {
          state = ui.game.readCode(box.value);
        } catch (error) {
          setText(problem, error instanceof Error ? error.message : 'That code does not work.');
          return false;
        }
        askToRestore(ui, state);
        return false;
      },
    },
    { label: 'Never mind' },
  ]);
  box.focus();
}

const KINDS: Record<SaveInfo['kind'], string> = {
  auto: 'Autosave',
  prestige: 'Before the last retirement',
  keep: 'Kept from before a restore, an erase or a new page',
};

function openSavesDialog(ui: Ui): void {
  ui.game.save();
  const saves = ui.game.saves();
  const list = el('ul', 'saves', ...saves.map((save) => {
    const about = save.ok
      ? `${KINDS[save.kind]}: ${save.level}, ${save.prestiges} retired, ${save.territories} taken`
      : `${KINDS[save.kind]}: this one is damaged. It was left alone.`;
    const row = el('li', '', el('div', '', el('b', '', new Date(save.savedAt).toLocaleString()), el('div', '', about)));
    if (save.ok) {
      row.append(button('mode', () => {
        const state = ui.game.openSave(save.key);
        if (state) askToRestore(ui, state);
      }, 'Open'));
    }
    return row;
  }));
  openDialog('Saves', [saves.length > 0 ? list : el('p', '', 'There are no saves in this browser.')], [{ label: 'Close', main: true }]);
}

function openEraseDialog(ui: Ui): void {
  const box = el('input', 'erase-word');
  box.type = 'text';
  box.autocomplete = 'off';
  box.setAttribute('aria-label', 'Type ERASE');
  const problem = el('p', 'result bad');
  problem.setAttribute('role', 'alert');
  const erase = (): boolean => {
    if (box.value.trim().toUpperCase() !== 'ERASE') {
      setText(problem, 'Type the word ERASE to go on.');
      return false;
    }
    if (!ui.game.erase()) {
      setText(problem, 'Nothing was erased: this browser has no space left for the backup. Copy a backup code and free some space first.');
      return false;
    }
    ui.refresh();
    return true;
  };
  box.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && erase()) closeDialog();
  });
  openDialog('Erase everything?', [
    el('p', '', 'This goes all the way back to one guy and one rock. Medals, perks and stats go too. One backup is kept, just in case.'),
    el('p', '', 'Type ERASE to confirm.'), box, problem,
  ], [
    { label: 'Erase', run: erase },
    { label: 'Keep my game', main: true },
  ]);
  box.focus();
}
