/** The Friends tab: everyone who joined you, who walks next to Guy, and the Lab. */
import { chooseStar, forgetAll, study } from '../engine/actions.ts';
import { ideasFound, ideasLeft, nextTopic } from '../engine/formulas.ts';
import { levelOf, type GameState } from '../engine/state.ts';
import { friendArt } from './art/defenders.ts';
import { icon } from './art/icons.ts';
import { toSvg } from './art/pen.ts';
import { toPicture } from './sprites.ts';
import { withCard } from './cards.ts';
import { button, el, setClass, setHidden, setOff, setText } from './dom.ts';
import type { Part, Ui } from './ui.ts';
import { bonusTwice, count } from './words.ts';

export function createFriends(ui: Ui): Part {
  const level = levelOf(ui.game.state);

  // ---- the Lab
  const purse = el('span', 'ideas');
  const bulb = el('span', 'ideas-art');
  bulb.innerHTML = toSvg(icon('idea'));
  const wipe = button('mode', () => {
    if (forgetAll(ui.game.state)) ui.sound.play('paper');
    ui.refresh();
  }, 'Wipe the blackboard');
  withCard(wipe, () => ({
    title: 'Wipe the blackboard',
    lines: ['Forgets everything you studied and gives every Idea back. It is free, and you can do it as often as you like.',
      ui.game.state.run.siege ? 'Not during a siege. The board is shaking too much.' : ''],
  }), false);
  const branches = (level.research ?? []).map((branch, b) => {
    const rows = branch.topics.map((topic) => {
      const price = el('span', 'topic-price');
      const learn = (): void => {
        if (study(ui.game.state, b, ui.game.emit)) ui.refresh();
      };
      const element = button('topic', () => {
        if (nextTopic(ui.game.state, b)?.id === topic.id) learn();
      }, el('b', '', topic.name), el('span', 'topic-does', topic.text), price);
      element.id = `topic-${topic.id}`;
      withCard(element, () => {
        const { state } = ui.game;
        const done = state.run.research.includes(topic.id);
        const next = nextTopic(state, b);
        const open = next?.id === topic.id;
        const missing = topic.cost - ideasLeft(state);
        return {
          title: topic.name,
          lines: [topic.text, done ? 'Studied. It works until Guy retires or you wipe the blackboard.'
            : `Costs <b>${count(state, topic.cost, 'Idea')}</b>.${!open ? ` Study "${next!.name}" first.` : missing > 0 ? ` You need ${missing} more.` : ''}`],
          action: open ? { label: 'Study it', ready: missing <= 0, run: learn } : undefined,
        };
      });
      return { topic, element, price };
    });
    return { b, rows, root: el('div', 'branch', el('h3', '', branch.name), ...rows.map((r) => r.element)) };
  });
  const lab = el('div', 'lab', el('div', 'lab-head', el('h2', '', 'The Lab'), bulb, purse, wipe), el('div', 'branches', ...branches.map((b) => b.root)));

  // ---- the friends
  const list = el('ul', 'friends');
  const people = (level.friends ?? []).map((friend) => {
    const face = el('span', 'friend-art');
    face.innerHTML = toPicture(friendArt(friend.place));
    const name = el('b');
    const does = el('span', 'about');
    const choose = (): void => {
      if (chooseStar(ui.game.state, friend.place)) ui.sound.play('upgrade');
      ui.refresh();
    };
    const card = button('friend', choose, face, name, does);
    card.id = `friend-${friend.place}`;
    withCard(card, () => {
      const { friends, starFriend } = ui.game.state.progress;
      if (!friends.includes(friend.place)) return { title: '???', lines: ['Someone you have not met yet. They join when you take their home.'] };
      const star = starFriend === friend.place;
      return {
        title: friend.name,
        lines: [`<i>${friend.joins}</i>`, friend.text, star ? `Walks next to Guy, so it counts twice: ${bonusTwice(friend.effect)}` : 'Click to let them walk next to Guy. Then their bonus counts twice.'],
        action: star ? undefined : { label: 'Walk with Guy', ready: true, run: choose },
      };
    });
    list.append(el('li', '', card));
    return { friend, card, name, does };
  });
  const about = el('p', 'about');
  const root = el('section', 'panel extra', lab, el('h2', '', 'Your friends'), about, list);
  root.setAttribute('aria-label', level.extraTab ?? 'Friends');

  return {
    root,
    update() {
      const { state } = ui.game;
      const { run, progress } = state;
      const left = ideasLeft(state);
      setHidden(lab, !progress.unlocked.research);
      setText(purse, `${count(state, left, 'Idea')} left of ${ideasFound(state)}`);
      setOff(wipe, run.research.length === 0 || run.siege !== null);
      for (const { b, rows } of branches) {
        const next = nextTopic(state, b);
        for (const { topic, element, price } of rows) {
          const done = run.research.includes(topic.id);
          const open = next?.id === topic.id;
          setClass(element, 'has', done);
          setClass(element, 'ready', open && topic.cost <= left);
          setClass(element, 'locked', !done && !open);
          setOff(element, !open || topic.cost > left);
          setText(price, done ? 'studied' : count(state, topic.cost, 'Idea'));
        }
      }
      setText(about, `${progress.friends.length} of ${people.length} joined. They stay for good, even when Guy retires. Whoever walks next to Guy counts twice, and you can swap any time.`);
      for (const { friend, card, name, does } of people) {
        const met = progress.friends.includes(friend.place);
        const star = progress.starFriend === friend.place;
        setClass(card, 'unknown', !met);
        setClass(card, 'star', star);
        card.setAttribute('aria-pressed', String(star));
        setText(name, met ? friend.name : '???');
        setText(does, met ? (star ? bonusTwice(friend.effect) : friend.text) : 'Not met yet');
        setOff(card, !met);
      }
    },
  };
}

/** Something in the Lab can be studied right now. */
export function labIsReady(state: GameState): boolean {
  if (!state.progress.unlocked.research) return false;
  const left = ideasLeft(state);
  return levelOf(state).research!.some((_, b) => { const next = nextTopic(state, b); return next !== null && next.cost <= left; });
}
