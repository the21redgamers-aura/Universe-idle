/** The news along the bottom of the page. A click skips to the next headline. */
import { RULES } from '../data/rules.ts';
import { doFeat } from '../engine/achievements.ts';
import { nextHeadline } from '../engine/news.ts';
import type { Rng } from '../engine/rng.ts';
import { levelOf } from '../engine/state.ts';
import { captainArt } from './art/looks.ts';
import { lookNow, toPicture } from './sprites.ts';
import { button, el, setHidden, setText } from './dom.ts';
import type { Part, Ui } from './ui.ts';

export function createTicker(ui: Ui): Part {
  const rng: Rng = { next: Math.random };
  const recent: string[] = [];
  let changeAt = 0;

  const tag = el('span', 'news-tag', 'News');
  const face = el('span', 'news-face');
  const text = el('span', 'news-text');
  const root = button('news', () => {
    ui.game.state.stats.headlinesSkipped += 1;
    next();
  }, tag, face, text);
  root.setAttribute('aria-label', 'News. Press for the next headline.');

  /** Who is talking, and if the picture is a model. */
  let speaker: number | undefined;
  let models = lookNow();
  function drawFace(): void {
    models = lookNow();
    if (speaker !== undefined) face.innerHTML = toPicture(captainArt(ui.game.state.levelId, speaker));
  }

  function next(): void {
    const { state } = ui.game;
    const headline = nextHeadline(state, recent, rng);
    recent.push(headline.text);
    if (recent.length > RULES.news.noRepeat) recent.shift();
    changeAt = performance.now() + RULES.news.everySeconds * 1000;
    if (headline.rare) doFeat(state, 'slowNewsDay', ui.game.emit);
    const { captain } = headline;
    setHidden(tag, captain !== undefined);
    setHidden(face, captain === undefined);
    speaker = captain;
    drawFace();
    // The name goes in the same text, so long names still leave room for the line on a phone.
    setText(text, captain === undefined ? headline.text : `${levelOf(state).weapons[captain].captain}: "${headline.text}"`);
    // Slide in again.
    text.style.animation = 'none';
    void text.offsetWidth;
    text.style.animation = '';
  }

  return {
    root,
    update() {
      const shown = Boolean(ui.game.state.progress.unlocked.rates);
      setHidden(root, !shown);
      if (shown && performance.now() >= changeAt) next();
      else if (lookNow() !== models) drawFace();
    },
  };
}
