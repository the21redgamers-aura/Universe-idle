/** Puts the page together: the loop, input, tabs and messages. */
import './ui/style.css';
import './ui/looks.css';
import { DARES } from './data/dares.ts';
import { RULES } from './data/rules.ts';
import { raidCatch } from './engine/raids.ts';
import { nudgeStunt, setOffStunt } from './engine/stunts.ts';
import { STUNT, STUNTS } from './data/stunts.ts';
import { RACE } from './data/race.ts';
import { bonk, buyAllOffers, buyWeaponMode, claimDrop, returnLunch, hitChance, hitSaucer, ruleNotebook, endChallenge, startChallenge, wantsToRetire } from './engine/actions.ts';
import { PENS } from './data/pens.ts';
import type { Ending } from './data/types.ts';
import { LEVELS } from './data/levels/index.ts';
import { bestDeal, conquestOrder, isGoodTimeToRetire, levelIsDone, medalsToSpend, ownBonks, ruleOf } from './engine/formulas.ts';
import { formatPercent, formatTime, guyName } from './engine/num.ts';
import { generationOf, levelOf, LOOKS, wholeFamily, type GameState } from './engine/state.ts';
import { newLevelWaiting } from './engine/travel.ts';
import { Game, type Notice } from './game.ts';
import { paperNow, usePaper, usePen, useTheme, wobbleFrame, type Paper } from './ui/art/pen.ts';
import { Battlefield } from './ui/battlefield.ts';
import { hideCard, mountCards, refreshCard } from './ui/cards.ts';
import { createCoach } from './ui/coach.ts';
import { closeDialog, dialogOpen, mountDialogs, openDialog } from './ui/dialog.ts';
import { button, el, setClass, setHidden, setText } from './ui/dom.ts';
import { openChoices, playCredits, playFinale, type Decisions } from './ui/ending.ts';
import { createField } from './ui/field.ts';
import { createLegends, openRetireDialog } from './ui/legends.ts';
import { Limiter } from './ui/limiter.ts';
import { sunsetOf } from './data/lands.ts';
import { lookOf } from './ui/art/looks.ts';
import { guyArt, looksOf, type Looks } from './ui/art/scene.ts';
import { playFarewell, sceneOpen } from './ui/retirement.ts';
import { createTicker } from './ui/ticker.ts';
import { createMap } from './ui/map.ts';
import { createMore, openBackupDialog, openRestoreDialog } from './ui/more.ts';
import { openReport } from './ui/report.ts';
import { openNews } from './ui/whats-new.ts';
import { createCaptains } from './ui/captains.ts';
import { createExtra, extraIsReady } from './ui/extra.ts';
import { createScrapbook, openPostcard } from './ui/scrapbook.ts';
import { createShop } from './ui/shop.ts';
import { Sound } from './ui/sound.ts';
import { playReveal, playZoomOut } from './ui/telescope.ts';
import { GARAGE } from './data/garage.ts';
import { BUILD } from './data/builds.ts';
import { buildDone, buildOf, fireBuild } from './engine/builds.ts';
import { HATS } from './data/hats.ts';
import { STICKERS } from './data/stickers.ts';
import { addScrap, garageOpen } from './engine/garage.ts';
import { openLetter } from './ui/letters.ts';
import { openGarage } from './ui/garage.ts';
import { openShowdown, showdownIsOn } from './ui/showdown.ts';
import { showdownWaits } from './engine/showdown.ts';
import { openSouvenirDialog } from './ui/souvenirs.ts';
import { openTravelDialog } from './ui/travel.ts';
import { createTopbar } from './ui/topbar.ts';
import type { TabId, Ui } from './ui/ui.ts';
import { lookNow, useLook, toPicture } from './ui/sprites.ts';
import { capitalized, medals as medalText, number, parseOffer, places, siegeLostLine, times } from './ui/words.ts';

const REFRESH_MS = 100;

const game = new Game();
const sound = new Sound();
const limiter = new Limiter(RULES.bonk.maxPerSecond);
const app = document.getElementById('app')!;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
/** Same width as in style.css. On wide screens the map is always in view, so it has no tab. */
const wide = matchMedia('(min-width: 860px)');

let tab: TabId = 'army';
let shownState: GameState | null = null;
let askedAt = 0;
let shownLevel = game.state.levelId;
let paper: Paper = 'light';
let pen = '';

const battlefield = new Battlefield(el('canvas', 'battlefield'), {
  bonk(weakSpot) {
    if (ruleOf(game.state).noBonking) return null;
    if (!limiter.allow(performance.now())) return null;
    const { combo } = game.state.run;
    sound.play(weakSpot ? 'weak' : 'bonk', combo >= RULES.combo.showFrom ? combo / RULES.combo.every : 0);
    if (weakSpot) hitChance(game.state, game.emit);
    return bonk(game.state, weakSpot, game.emit);
  },
  claimDrop: () => claim(),
  returnLunch() {
    const { wall } = game.state.run;
    const damage = returnLunch(game.state, game.emit);
    if (damage > 0) sound.play('return');
    return Math.min(1, damage / wall);
  },
  caught(points) {
    sound.play(points === 0 ? 'goose' : points > 2 ? 'upgrade' : 'buy');
    return raidCatch(game.state, points, game.emit);
  },
  nudge(skill) {
    const { stuntHits } = game.state.run;
    if (!nudgeStunt(game.state, game.emit, skill)) sound.play('nudge', (stuntHits + 1) / STUNT.bonks);
  },
  setOff: (id, skill) => void setOffStunt(game.state, id, skill, game.emit),
  wind: (climb) => sound.play('nudge', climb),
  slam: (count) => sound.play(count > 0 ? 'thud' : 'tap'),
  raidOver(raid) {
    const { stats } = game.state;
    const best = raid.points > stats.bestRaid;
    const pieces = Math.floor(raid.points / GARAGE.scrap.raidPointsPerPiece);
    addScrap(game.state, pieces);
    stats.bestRaid = Math.max(stats.bestRaid, raid.points);
    sound.play(best ? 'fanfare' : 'paper');
    ui.say(raid.points === 0 ? 'The pantry is safe. This time.' : `Raid over: ${raid.caught} ${raid.caught === 1 ? 'snack' : 'snacks'}, ${raid.points} ${raid.points === 1 ? 'point' : 'points'}${pieces > 0 && garageOpen(game.state) ? ` and ${pieces} scrap` : ''}.${best ? ' Your best one yet!' : ''}`);
    refresh();
  },
  hitSaucer(i) {
    if (!limiter.allow(performance.now())) return false;
    sound.play('bonk');
    bonk(game.state, false, game.emit);
    return hitSaucer(game.state, i, game.emit);
  },
});

const ui: Ui = {
  game,
  sound,
  refresh,
  openTab(next) {
    tab = next;
    hideCard();
    refresh();
  },
  currentTab: () => tab,
  say: (text, kind) => field.say(text, kind),
  confirmRetire: () => openRetireDialog(ui, retire),
  toggleFight() {
    const big = !page.classList.contains('fight-big');
    setClass(page, 'fight-big', big);
    // The browser may refuse, for example in a frame. The page still shows only the fight then.
    if (big) document.documentElement.requestFullscreen?.().catch(() => {});
    else if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    refresh();
  },
  fightIsBig: () => page.classList.contains('fight-big'),
  openLetter: () => openLetter(ui),
  openPostcard: (i) => openPostcard(ui, i),
  openGarage: () => openGarage(ui),
  openShowdown: () => openShowdown(ui, guyLooks()),
  openSouvenirs: () => openSouvenirDialog(ui),
  openTravel: () => openTravelDialog(ui, travel, () => zoomOut(null)),
  lookUp,
  decide: () => openChoices(ui, decisions),
};

// ---------------------------------------------------------------- the page

const banner = el('div', 'banner');
banner.setAttribute('role', 'alert');
const topbar = createTopbar(ui);
const coach = createCoach(ui, app);
const field = createField(ui, battlefield, coach, () => battlefield.bonk());
// These know the weapons, places and perks of one level, so another level gets new ones.
const levelParts = () => ({ shop: createShop(ui), captains: createCaptains(ui), extra: createExtra(ui, () => ui.decide(), changeRun), scrapbook: createScrapbook(ui), map: createMap(ui), legends: createLegends(ui), more: createMore(ui, applySettings) });
let parts = levelParts();
const ticker = createTicker(ui);

const TABS: { id: TabId; label: string; ready: (state: GameState) => boolean }[] = [
  { id: 'army', label: 'Army', ready: (s) => Boolean(s.progress.unlocked.shop) },
  { id: 'captains', label: 'Captains', ready: (s) => Boolean(s.progress.unlocked.captains) },
  // Almost every level has a page of its own. Its name comes from the level.
  { id: 'extra', label: 'Extra', ready: (s) => Boolean(levelOf(s).extraTab && (s.progress.unlocked.friends || s.progress.unlocked.relics || s.progress.unlocked.hands || s.progress.unlocked.challenges)) },
  { id: 'scrapbook', label: 'Scrapbook', ready: (s) => s.progress.postcards.some((stars) => stars >= 0) },
  { id: 'map', label: 'Map', ready: (s) => Boolean(s.progress.unlocked.map) },
  { id: 'legends', label: 'Legends', ready: (s) => Boolean(s.progress.unlocked.legends) },
  { id: 'more', label: 'More', ready: (s) => Boolean(s.progress.unlocked.shop) },
];
const tabButtons = TABS.map((entry) => ({ ...entry, element: button(`tab tab-${entry.id}`, () => ui.openTab(entry.id), entry.label) }));
const tabs = el('nav', 'tabs', ...tabButtons.map((t) => t.element));
tabs.setAttribute('aria-label', 'Pages');

const reminder = el('div', 'reminder',
  el('span', '', 'Want a backup code, just in case?'),
  button('mode', () => openBackupDialog(ui), 'Yes'),
  button('mode', () => {
    game.state.settings.backupReminderDone = true;
    refresh();
  }, 'No'));

const page = el('div', 'page', banner, topbar.root, field.root, tabs, reminder, parts.shop.root, parts.captains.root, parts.extra.root, parts.scrapbook.root, parts.map.root, parts.legends.root, parts.more.root, ticker.root);
app.append(page);
mountCards(app);
mountDialogs(app);

// A click on empty paper is a bonk too, so nobody clicks into nothing when the page changes.
page.addEventListener('pointerdown', (event) => {
  const target = event.target as Element;
  if (event.button !== 0 || tab !== 'army' || target === battlefield.canvas) return;
  if (!target.closest('button, input, textarea, .weapon, .offers-box, .note, .map-world, .banner, .reminder, [tabindex]')) battlefield.bonk();
});

const canvas = battlefield.canvas;
canvas.tabIndex = 0;
canvas.setAttribute('role', 'button');
canvas.setAttribute('aria-label', 'Bonk');

// ---------------------------------------------------------------- settings and notices

function applySettings(): void {
  const { settings } = game.state;
  const still = settings.reducedMotion || calm.matches;
  sound.set(settings.sound, settings.volume, settings.music);
  battlefield.motion = { still, shake: settings.screenShake, words: settings.bonkWords };
  setClass(document.documentElement, 'still', still);
  const own: Paper = lookOf(game.state.levelId).paper ?? (settings.dark ? 'dark' : 'light');
  const before = lookNow();
  useLook(settings.look);
  const look = lookNow();
  const restyled = look !== before;
  useTheme(look);
  const next = paperNow(own);
  for (const each of LOOKS) setClass(document.documentElement, `look-${each}`, look === each);
  if (next !== paper || game.state.pen !== pen || restyled) usePaperFor(next);
}
function usePaperFor(next: Paper): void {
  paper = next;
  setClass(document.documentElement, 'dark', ['dark', 'blocksDark', 'polyDark', 'real'].includes(next));
  setClass(document.documentElement, 'space', ['space', 'galaxy', 'universe'].includes(next));
  for (const own of ['galaxy', 'universe', 'multiverse']) setClass(document.documentElement, own, next === own);
  pen = game.state.pen;
  const ink = usePen(pen, next);
  usePaper(next);
  const { style } = document.documentElement;
  for (const [name, value] of [['--blue', ink], ['--blue-light', ink && `color-mix(in srgb, ${ink} 65%, var(--paper))`]]) {
    if (value) style.setProperty(name, value);
    else style.removeProperty(name);
  }
  battlefield.repaint();
}
calm.addEventListener('change', applySettings);

const NOTICES: Record<Notice, string> = {
  blocked: 'Your browser is blocking saves, so progress is lost when you close this page. Copy a backup code from More before you go.',
  full: 'The last save did not work, because the browser storage is full or blocked. Your older saves are still there.',
  usedOlderSave: 'Your newest save was damaged, so this is the one before it. The damaged one was left alone.',
  allSavesBroken: 'None of your saves would open. They were left alone, and this is a new game. If you have a backup code, now is the time.',
  otherTab: '',
};
const closed = new Set<Notice>();
let bannerShows = '';

function updateNotices(): void {
  if (game.handedOver) {
    if (!page.inert) {
      page.inert = true;
      closeDialog();
      const over = el('div', 'handed-over', el('div', 'dialog',
        el('h2', '', 'The game moved to another tab'),
        el('p', '', 'Only one tab can play at a time, so your saves never get mixed up.'),
        button('big main', () => location.reload(), 'Play here instead')));
      app.append(over);
      over.querySelector('button')!.focus();
    }
    return;
  }
  const open = [...game.notices].filter((notice) => !closed.has(notice) && NOTICES[notice]);
  const key = open.join();
  if (key === bannerShows) return;
  bannerShows = key;
  banner.replaceChildren(...open.map((notice) => el('div', '', el('span', '', NOTICES[notice]),
    ...(notice === 'allSavesBroken' ? [button('mode', () => openRestoreDialog(ui), 'Use a code')] : []), button('mode', () => {
    closed.add(notice);
    updateNotices();
  }, 'OK'))));
}

// ---------------------------------------------------------------- redraw

function refresh(): void {
  const { state } = game;
  // The square root lets the band fill up early in a run.
  sound.follow(state.levelId, Math.sqrt(state.run.conquered / (conquestOrder(state).length - 1)), state.run.siege !== null || battlefield.raid !== null || showdownIsOn());
  if (state.levelId !== shownLevel) {
    shownLevel = state.levelId;
    const old = parts;
    parts = levelParts();
    for (const key of Object.keys(old) as (keyof typeof old)[]) old[key].root.replaceWith(parts[key].root);
    hideCard();
    tab = 'army';
    shownState = null;
  }
  if (state !== shownState) {
    // Another game was swapped in: restore, erase, travel, or the first draw.
    shownState = state;
    battlefield.reset();
    field.clearMessages();
    applySettings();
    closed.clear();
  }
  const { unlocked, notesDone } = state.progress;
  if (!TABS.find((t) => t.id === tab)!.ready(state) || (tab === 'map' && wide.matches)) tab = 'army';
  page.dataset.tab = tab;
  setClass(page, 'has-shop', Boolean(unlocked.shop));
  setClass(page, 'has-map', Boolean(unlocked.map));
  setHidden(tabs, !unlocked.shop);
  for (const { id, element, ready } of tabButtons) {
    setHidden(element, !ready(state));
    element.setAttribute('aria-current', String(id === tab));
    if (id === 'legends') setClass(element, 'good', isGoodTimeToRetire(state));
    if (id === 'extra') {
      setText(element, levelOf(state).extraTab ?? '');
      setClass(element, 'good', extraIsReady(state));
    }
  }
  const asking = state.progress.prestiges > 0 && !state.settings.backupReminderDone;
  setHidden(reminder, !asking);
  if (asking) {
    askedAt ||= performance.now();
    if (performance.now() - askedAt > RULES.save.reminderSeconds * 1000) state.settings.backupReminderDone = true;
  }
  topbar.update();
  if (unlocked.shop && tab === 'army') parts.shop.update();
  if (unlocked.map) parts.map.update();
  if (tab === 'captains') parts.captains.update();
  if (tab === 'extra') parts.extra.update();
  if (tab === 'scrapbook') parts.scrapbook.update();
  if (tab === 'legends') parts.legends.update();
  if (tab === 'more') parts.more.update();
  ticker.update();
  // Last, so the marker knows where everything ended up.
  coach.update();
  field.update();
  refreshCard();
  updateNotices();
  announceAchievements();
  if (!dialogOpen() && !game.handedOver && !sceneOpen()) {
    if (game.awayReport) {
      const report = game.awayReport;
      game.awayReport = null;
      openReport(ui, report);
    } else if (unlocked.world && !notesDone.world) {
      notesDone.world = true;
      openVictory();
    } else if (openNews(state)) {
      // One dialog at a time.
    } else if (tab !== 'scrapbook' && wantsToRetire(state)) retire(state.run.start);
  }
}

/** Hats of this very moment: somebody with an old save finds many at once. */
const newHats: string[] = [];
const newStickers: string[] = [];

/** Guy as he looks today, with whatever is on his head. */
const guyLooks = (): Looks => ({ ...looksOf(generationOf(game.state), game.state.progress.guySeed), wear: game.state.settings.hat });

function openVictory(): void {
  const { state } = game;
  const { progress, stats, run } = state;
  const { name, ending, hands } = levelOf(state);
  const { boss, space } = lookOf(state.levelId);
  sound.play('fanfare');
  const people = [...wholeFamily(state).slice(-7), { generation: generationOf(state), seed: progress.guySeed }];
  const crowd = el('div', 'victory-family', ...people.map(({ generation, seed }) => {
    const guy = el('span');
    guy.innerHTML = toPicture(guyArt(generation === generationOf(state) ? guyLooks() : looksOf(generation, seed), 'lift', space));
    guy.title = guyName(generation);
    return guy;
  }));
  const guests = el('div', 'victory-guests');
  guests.innerHTML = toPicture(boss());
  openDialog(`${capitalized(name)} is yours!`, [
    crowd,
    el('p', '', `All ${places(state, conquestOrder(state).length)}. ${ending.start}`),
    el('div', 'victory-row', guests, el('ul', 'facts',
      el('li', '', `Play time: ${formatTime(stats.playTime)}.`),
      el('li', '', `This last run: ${formatTime(run.time)}.`),
      el('li', '', `Bonks: ${number(state, stats.bonks)}.`),
      el('li', '', `Walls broken: ${number(state, stats.siegesWon)}. Geese caught: ${number(state, stats.geeseCaught)}.`),
      el('li', '', `Guys who helped: ${generationOf(state)}.`))),
    el('p', '', ending.text),
    ...(hands ? [] : [el('p', '', 'You can keep playing here too: finish the corkboard, hunt achievements, or retire and see how fast the next Guy can do it.')]),
  ], [{ label: ending.button, main: true, run: () => { if (hands) setTimeout(decisions.watch); } },
    ...(showdownWaits(state) && !hands ? [{ label: 'Showdown!', run: () => void setTimeout(ui.openShowdown) }] : [])], { big: true });
}

// ---------------------------------------------------------------- the end of the notebook

function sawEnding(ending: Ending): void {
  const { state } = game;
  if (!state.endings.includes(ending)) state.endings.push(ending);
}
const decisions: Decisions = {
  watch() {
    const looks = guyLooks();
    playFinale(app, { looks, still: battlefield.motion.still, sound }, () => {
      refresh();
      ui.decide();
    });
  },
  rule() {
    if (!ruleNotebook(game.state)) return;
    sawEnding('rule');
    sound.play('fanfare');
    ui.openTab('army');
    ui.say('There is a page 13. There is always another page.');
  },
  free() {
    sawEnding('free');
    playCredits(app, battlefield.motion.still, sound, () => {
      refresh();
      ui.say('Everybody is back, well rested. Nobody read the brochure.');
    });
  },
  turn(id, withoutBackup) {
    const had = game.state.endings.includes('turn');
    sawEnding('turn');
    if (!game.turnPage(id, withoutBackup)) {
      if (!had) game.state.endings = game.state.endings.filter((ending) => ending !== 'turn');
      return false;
    }
    sound.play('paper');
    refresh();
    ui.say(`A fresh page and a new pen: ${PENS.find((p) => p.id === id)!.name}. One guy, one rock.`);
    return true;
  },
};

// ---------------------------------------------------------------- things that happen

/** An old save can earn a whole pile at once, so they are announced together. */
const newAchievements: string[] = [];
function announceAchievements(): void {
  if (newAchievements.length === 0) return;
  const ids = newAchievements.splice(0);
  const { name } = Object.values(LEVELS).flatMap((level) => level.achievements).find((a) => a.id === ids[0])!;
  sound.play('upgrade');
  const morale = formatPercent(RULES.achievements.morale * ids.length);
  ui.say(ids.length === 1 ? `Achievement: ${name}! +${morale} loot, forever.` : `${ids.length} achievements at once! +${morale} loot, forever.`);
}

game.onEvent((event) => {
  battlefield.onEvent(event);
  const { state } = game;
  switch (event.type) {
    case 'bought':
      if (event.first) {
        field.unveil(event.weapon, 'weapon');
        sound.play('unveil');
      } else if (event.by === 'player') sound.play('buy');
      break;
    case 'upgraded': {
      const { kind, index } = parseOffer(event.id);
      if (event.newFace) {
        field.unveil(index, 'captain');
        sound.play('unveil');
      } else if (event.by === 'player') sound.play('upgrade');
      if (kind === 'captain') ui.say(`${levelOf(state).weapons[index].captain} joins: "${levelOf(state).captainLines[index][0]}"`);
      break;
    }
    case 'captured': {
      const territory = conquestOrder(state)[event.position];
      sound.play(event.how === 'nuke' ? 'poof' : event.capital ? 'fanfare' : 'paper');
      ui.say(`${territory.name} is yours! ${territory.captureLine}`);
      field.postcard(event.position);
      // A page nobody in the family ever saw.
      if (state.progress.endless && event.position >= Math.max(levelOf(state).numbers.territoryHealth.length, state.progress.recordTerritories)) {
        ui.say(levelIsDone(state) ? 'That was the last page. The notebook is full. Well done, all of you.' : `A new page! ${times(RULES.endings.newPageLoot)} loot, for good.`);
      }
      break;
    }
    case 'built': {
      const def = buildOf(state)!;
      sound.play(buildDone(state) ? 'fanfare' : 'claim');
      ui.say(buildDone(state) ? def.done : `${def.pieces[event.piece].name}: done! Everything takes ${formatPercent(BUILD.damage * state.progress.build)} more damage here.`);
      break;
    }
    case 'stunt':
      sound.play(({ roll: 'thud', drive: 'thud', toss: 'mega', rain: 'poof', burst: 'poof', chase: 'thud' } as const)[STUNTS[event.id].does]);
      sound.play(event.perfect ? 'fanfare' : 'claim');
      if (event.first) ui.say(STUNTS[event.id].line);
      break;
    case 'megaBonk': {
      sound.play('mega');
      const { every } = RULES.combo;
      if (state.stats.megaBonks === 1) ui.say(`MEGA BONK! Every ${every} bonks without a break land one, and your whole army hits along with it.`);
      break;
    }
    case 'golden':
      field.unveil(event.weapon, 'golden');
      sound.play('fanfare');
      ui.say(`Golden ${levelOf(state).weapons[event.weapon].plural}! +${formatPercent(RULES.golden.bonus)} loot and might on every level, forever.`);
      break;
    case 'highFive':
      sound.play('claim');
      ui.say(`High five! ${number(state, event.loot)} loot. "${RACE.lines[(state.run.fives - 1) % RACE.lines.length]}"`);
      break;
    case 'fired':
      sound.play('siege');
      setTimeout(() => sound.play('poof'), BUILD.flight * 1000);
      break;
    case 'siegeStarted':
      field.introduce();
      sound.play('siege');
      break;
    case 'siegeLost':
      sound.play('lose');
      ui.say(siegeLostLine(event.share), 'bad');
      break;
    case 'dropAppeared':
      sound.play(event.goose ? 'goose' : 'drop');
      break;
    case 'dropClaimed': {
      sound.play('claim');
      const { frenzyMult, feverMult } = RULES.drops;
      ui.say(event.prize === 'frenzy' ? `War Frenzy! ${frenzyMult}x loot for ${formatTime(event.seconds)}.`
        : event.prize === 'fever' ? `Bonk Fever! Bonks are ${feverMult}x for ${formatTime(event.seconds)}.`
          : `Loot crate! +${number(state, event.loot)} loot.`);
      break;
    }
    case 'unlocked':
      if (event.id === 'map') sound.play('paper');
      if (event.id === 'legends') sound.play('upgrade');
      break;
    case 'achieved':
      newAchievements.push(event.id);
      break;
    case 'landingWarning':
      sound.play('siege');
      break;
    case 'landingBlocked':
      sound.play('claim');
      ui.say(`The ${levelOf(state).invaders!.name} ${event.bonked ? 'went home with dents' : 'found the door shut'}. They left a gift: +${number(state, event.loot)} loot.`);
      break;
    case 'scoutSentHome':
      sound.play('claim');
      ui.say(`It dropped its lunch and flew off. +${number(state, event.loot)} loot.`);
      break;
    case 'saucerDown':
      sound.play('weak');
      break;
    case 'rebellion':
      sound.play('siege');
      ui.say(`${conquestOrder(state)[event.position].name} has had enough of you! They made tiny signs.`, 'bad');
      break;
    case 'rebellionOver': {
      const { name } = conquestOrder(state)[event.position];
      if (event.how === 'crushed') {
        sound.play('fanfare');
        ui.say(`${name} gives up and gives you ${number(state, event.loot)} loot. Everyone is still friends.`);
      } else ui.say(event.how === 'bribed' ? `Pizza party in ${name}! All is forgiven.` : `${name} got bored and went home.`);
      break;
    }
    case 'crushFailed':
      ui.say('They are still standing. Their signs are very well made.', 'bad');
      break;
    case 'dareOffered':
    case 'letterCame':
      sound.play('paper');
      break;
    case 'dareOver': {
      const dare = DARES.find(({ id }) => id === event.id)!;
      if (event.won) sound.play('fanfare');
      ui.say(event.won ? dare.won : dare.lost, event.won ? 'good' : 'bad');
      break;
    }
    case 'scoutCame':
      sound.play('goose');
      break;
    case 'scoutLeft':
      break;
    case 'worldLost':
      sound.play('lose');
      ui.say(`The ${levelOf(state).invaders!.name} moved in on ${conquestOrder(state)[event.position].name}. They brought luggage. Your army is on it.`, 'bad');
      break;
    case 'worldRetaken':
      sound.play('paper');
      ui.say(`${conquestOrder(state)[event.position].name} is yours again!`);
      break;
    case 'moveUsed': {
      sound.play(event.power > 1 ? 'fanfare' : 'siege');
      const { say } = levelOf(state).moves[event.move];
      ui.say(event.power >= RULES.moves.perfectPower ? `Perfect! ${event.power}x. ${say}` : event.power > 1 ? `Nice! ${event.power}x. ${say}` : say);
      break;
    }
    case 'friendJoined': {
      const friend = levelOf(state).friends![event.friend];
      sound.play('claim');
      ui.say(`${friend.name} joined you! ${friend.joins}`);
      break;
    }
    case 'stickerFound': {
      if (newStickers.push(event.id) > 1) break;
      queueMicrotask(() => {
        const names = newStickers.splice(0).map((id) => STICKERS.find((def) => def.id === id)!.name);
        sound.play('claim');
        ui.say(names.length > 1 ? `${names.length} new stickers! Stick them on your weapons.` : `A new sticker: ${names[0]}! Stick it on a weapon.`);
      });
      break;
    }
    case 'hatFound': {
      if (newHats.push(event.id) > 1) break;
      queueMicrotask(() => {
        const [first, ...others] = newHats.splice(0).map((id) => HATS.find((hat) => hat.id === id)!);
        sound.play('claim');
        ui.say(`${others.length > 0 ? `${others.length + 1} new hats!` : `New hat: ${first.name}! For ${first.how}.`} Try ${others.length > 0 ? 'them' : 'it'} on under More, Dress up.`);
      });
      break;
    }
    case 'relicFound': {
      const relic = levelOf(state).relics![event.relic];
      sound.play('claim');
      ui.say(`You found ${relic.name}! ${relic.text}`);
      break;
    }
    case 'studied':
      sound.play('upgrade');
      break;
    case 'challengeWon': {
      const won = levelOf(state).challenges!.find(({ id }) => id === event.id)!;
      sound.play('fanfare');
      battlefield.reset();
      game.save();
      openDialog(`You won ${won.name}!`, [
        el('p', '', won.won),
        el('p', 'strong', won.prize),
        el('p', '', `Your normal run is back. Its army earned ${number(state, event.loot)} loot in the meantime.`),
      ], [{ label: 'Nice', main: true }], { surprise: true });
      break;
    }
    case 'chanceHit':
      break;
    case 'dropMissed':
    case 'trampled':
      break;
  }
});

function claim(): void {
  const { state } = game;
  if (claimDrop(state, game.rng, game.emit) === 'almost') sound.play('goose');
  refresh();
}

/** Into a challenge, or with '' back to the normal run. */
function changeRun(id: string): void {
  const { state } = game;
  // The normal run is safe on disk before anything changes.
  game.save();
  if (id) startChallenge(state, id, game.rng);
  else ui.say(`Back to normal. Your army earned ${number(state, endChallenge(state))} loot in the meantime.`);
  game.save();
  sound.play('paper');
  battlefield.reset();
  ui.openTab('army');
}

function retire(start: string): void {
  const generation = generationOf(game.state);
  const parent = guyLooks();
  const medals = game.retire(start);
  if (medals === 0) return;
  sound.play('fanfare');
  playFarewell(app, {
    seconds: generation === 1 ? RULES.farewell.firstSeconds : RULES.farewell.laterSeconds,
    still: battlefield.motion.still,
    parent, kid: guyLooks(),
    inSpace: lookOf(game.state.levelId).space,
    land: sunsetOf(game.state.levelId),
    goodbye: levelOf(game.state).goodbye.replace('{guy}', guyName(generation)).replace('{medals}', medalText(game.state, medals)),
    hello: `${guyName(generation + 1)} picks up a rock.`,
  }, refresh);
  battlefield.reset();
  field.clearMessages();
  const { perks } = game.state.progress;
  const cheapest = Math.min(...levelOf(game.state).perks.filter((p) => !perks.includes(p.id)).map((p) => p.cost));
  ui.openTab(medalsToSpend(game.state) >= cheapest ? 'legends' : 'army');
}

/** The Telescope. The trip is saved before the show starts, so closing the page halfway loses nothing. */
function lookUp(): void {
  if (!newLevelWaiting(game.state)) return;
  const { name } = levelOf(game.state);
  openDialog('Look through the Telescope?', [
    el('p', '', `There is more out there. You start small again: one guy, one rock, no loot.`),
    el('p', '', `${name} stays yours. It keeps running without you, and you can visit any time.`),
  ], [
    { label: 'Look up', main: true, run: goUp },
    { label: 'Not yet' },
  ], { careful: true });
}
function goUp(): void {
  const to = newLevelWaiting(game.state);
  if (!to) return;
  const fight = battlefield.photo();
  const from = paper;
  game.travel(to);
  zoomOut(fight, from);
}
/** The zoom that led to this level. On Earth it is the one that leaves it. */
function zoomOut(fight: HTMLCanvasElement | null, left?: Paper): void {
  const { settings, levelId } = game.state;
  const looks = guyLooks();
  const { still } = battlefield.motion;
  const done = (): void => {
    // The scene used other inks, so everything gets drawn again.
    usePaperFor(paper);
    refresh();
  };
  const from = Object.values(LEVELS).find((level) => level.next === levelId)?.id;
  const mine = settings.dark ? 'dark' : 'light';
  if (from && LEVELS[levelId].arrival) playZoomOut(app, { still, looks, from, to: levelId, paper: left ?? lookOf(from).paper ?? mine, sound }, done);
  else playReveal(app, { still, looks, paper: mine, fight, sound }, done);
}
function travel(to: string): void {
  game.travel(to);
  sound.play('paper');
  refresh();
}

// ---------------------------------------------------------------- keyboard

let holdingSpace = false;
let nextHold = 0;

/** A button reached with the keyboard keeps its own Space key. */
function usesSpace(element: Element | null): boolean {
  return element instanceof HTMLButtonElement && element.matches(':focus-visible');
}

window.addEventListener('keydown', (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey || dialogOpen() || game.handedOver) return;
  const focus = document.activeElement;
  if ((focus instanceof HTMLInputElement && focus.type !== 'range') || focus instanceof HTMLTextAreaElement) return;
  if (event.key === 'Escape') {
    if (ui.fightIsBig()) ui.toggleFight();
    return hideCard();
  }
  if (event.key === ' ') {
    if (usesSpace(focus)) return;
    event.preventDefault();
    if (event.repeat || field.stopNeedle() || battlefield.grabLowest()) return;
    battlefield.swat();
    holdingSpace = true;
    nextHold = performance.now() + 1000 / RULES.bonk.holdPerSecond;
    battlefield.bonk();
  } else if (event.key.toLowerCase() === 'b' && game.state.progress.unlocked.shop) {
    // Held down, it keeps buying as fast as the keyboard repeats.
    const best = bestDeal(game.state);
    if (best >= 0 && buyWeaponMode(game.state, best, 1, game.emit)) ui.refresh();
  } else if (event.repeat) {
    return;
  } else if (event.key === 'Enter' && focus === canvas) {
    battlefield.bonk();
  } else if (event.key.toLowerCase() === 'c' && game.state.run.drop) {
    claim();
  } else if (event.key.toLowerCase() === 't') {
    battlefield.nudge();
  } else if (event.key.toLowerCase() === 'r') {
    field.raid();
  } else if (event.key.toLowerCase() === 'x') {
    if (fireBuild(game.state, game.emit)) ui.refresh();
  } else if (event.key.toLowerCase() === 'u' && game.state.progress.unlocked.upgrades) {
    if (buyAllOffers(game.state, game.emit) > 0) ui.refresh();
  } else if (/^[1-9]$/.test(event.key)) {
    field.pressMove(Number(event.key) - 1);
  } else if (event.key.toUpperCase() === battlefield.weakKey()) {
    battlefield.bonk(true);
  }
});
// Escape leaves the browser's full screen without telling the page.
document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement && ui.fightIsBig()) ui.toggleFight();
});
window.addEventListener('keyup', (event) => {
  if (event.key === ' ') holdingSpace = false;
});
window.addEventListener('blur', () => (holdingSpace = false));
// After a mouse click the button lets go of the keyboard, so Space goes back to bonking.
document.addEventListener('click', (event) => {
  if (event.detail > 0 && (document.activeElement instanceof HTMLButtonElement || document.activeElement === canvas) && !dialogOpen()) (document.activeElement as HTMLElement).blur();
});

// ---------------------------------------------------------------- the loop

let lastRefresh = 0;
let wobble = -1;
function loop(now: number): void {
  game.frame();
  if (!game.handedOver) {
    if (holdingSpace && now >= nextHold && !dialogOpen()) {
      nextHold = Math.max(now, nextHold + 1000 / RULES.bonk.holdPerSecond);
      battlefield.bonk();
    }
    battlefield.helpingHand(ownBonks(game.state), now);
    // A film covers the whole page. Nobody sees the fight, so it costs nothing.
    if (!sceneOpen()) battlefield.draw(game.state, now);
  }
  const frame = wobbleFrame(now, battlefield.motion.still);
  if (frame !== wobble) {
    wobble = frame;
    document.documentElement.dataset.wobble = String(frame);
  }
  if (now - lastRefresh >= REFRESH_MS) {
    lastRefresh = now;
    refresh();
  }
  requestAnimationFrame(loop);
}
refresh();
// The first picture comes before any key press can, because a bonk needs a battlefield.
loop(performance.now());
