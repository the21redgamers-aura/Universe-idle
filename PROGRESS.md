# Progress

## Phase 1: the engine
| Feature | Status |
|---|---|
| Project setup, strict TypeScript, engine checked without DOM types | passing |
| Earth data file with the exact section 5 numbers | passing |
| Number formatting and helpers (`num.ts`) | passing |
| Formulas (section 4) | passing |
| Tick with the fixed order, 0.1s and 1s steps within 2% | passing |
| Buying weapons (1, 10, 100, Max, To next upgrade) | passing |
| Weapon, bonk and army upgrades, team-ups (section 7) | passing |
| Start bonuses: Rome, Mongolia, Egypt | passing |
| Capitals: 30 second siege, auto-win, honest estimate, Siege Camp (section 9) | passing |
| Captains with switches (section 10) | passing |
| Supply drops and the goose (section 11) | passing |
| Prestige, medals and all 14 perks (section 12) | passing |
| Saving: autosave, 3 backups, prestige backup, migrate, export code (section 13) | passing |
| Time away and the War Report data (section 13) | passing |
| Simulator with 3 players (section 21) | passing |
| Pacing tests from section 21 in `npm test` | passing |
| Plain page with buttons and numbers, checked in a real browser | passing |

## Phase 2: the real game
| Feature | Status |
|---|---|
| Five weapon specials, pacing re-checked | passing |
| Hand-drawn art system: wobbly pen for canvas and SVG | passing |
| Drawings: 20 weapons and troops, 20 captains, 25 defenders, 7 walls, plus a gallery page | passing |
| Battlefield: Guy, army, defenders, sieges, drops, bonk feel | passing |
| Shop: weapon cards, silhouettes, buy amounts, hold to buy | passing |
| Upgrade row, team-ups, captains, Collection page | passing |
| Hover and tap cards with real numbers | passing |
| Map of the world, capture lines, current target | passing |
| Siege screen: weak spot, estimate, close-call message | passing |
| Legends: retire dialog, choosing a start, perk corkboard | passing |
| Unlock order and taped notes (section 14) | passing |
| War Report | passing |
| Stats and settings (section 17), backup codes, erase | passing |
| Sound | passing |
| Layout at 360, 768 and 1366 wide, keyboard use, reduced motion | passing |
| 60fps with 150 figures | passing |
| Single file build that works when double-clicked | passing |

## Phase 3: the funny and pretty layer
| Feature | Status |
|---|---|
| Tutorial: a lesson for every new thing, with a marker, and a How to play page | passing |
| Dark mode (chalkboard) | passing |
| Fixes from an independent review of Phases 1 and 2 | passing |
| "Next up" line, and siege advice with the real shortfall | passing |
| News ticker (100+ headlines) and 60 captain lines | passing |
| Retirement scene, family wall, one gag per capital wall | passing |

## Phase 4: depth
| Feature | State |
|---|---|
| 60 achievements (10 secret), Morale banner, +1% loot each | passing |
| Challenges, rebellions | not started (optional) |

## Phase 5: the Solar System
| Feature | State |
|---|---|
| 10 weapons, 12 worlds, 3 walls, 14 perks, 3 launch sites, achievements and news for space | passing |
| Travel both ways, the other level keeps working by itself | passing |
| Blorbs: landings, Attack / Defend / Loot, lost worlds | passing |
| Saucers: bonk all three and nobody lands. Before the first wall a single one comes to look, with snacks | passing |
| Pacing tests and simulator (`npm run sim -- solar`) | passing |
| Drawings: weapons, captains, Blorbs, walls, icons, black paper | passing |
| Map of the solar system | passing |
| The Telescope: one zoom from the battlefield to space, about 11 seconds, can be watched again | passing |
| Ending, lessons and words for each level | passing |

## The Galaxy
| Feature | State |
|---|---|
| 10 weapons, 12 planets, 3 walls, perks, 3 starts, 6 Moves, 13 postcards, achievements and news | passing |
| Friends: 12 species that stay for good, one walks next to Guy and counts twice | passing |
| The Lab: 3 branches of topics, paid with Ideas, can be wiped for free | passing |
| Zoom from the solar system to the galaxy (`playZoomOut`, works for every later level) | passing |
| Purple paper, all drawings, spiral map, lessons, Hint | passing |
| Pacing tests and a whole playthrough in the browser (2h 11m, longest wait 10 min) | passing |

## The Universe
| Feature | State |
|---|---|
| 10 weapons, 12 places, 3 walls, 15 perks, 3 starts, 6 Moves, 13 postcards, achievements and news | passing |
| Relics: one in every place, kept for good, 3 pockets (a perk adds a 4th), free to swap except in a siege | passing |
| Hint finds the best relics for the wall or place in front of you | passing |
| Blueprint paper, a floor plan as the map, all drawings, zoom from the galaxy | passing |
| Pacing tests and a whole playthrough in the browser | passing |

## The Multiverse and the ending
| Feature | State |
|---|---|
| 10 weapons, 12 pages, 3 walls, 15 perks, 3 starts, 6 Moves, 13 postcards, 20 achievements and 42 headlines | passing |
| Rock, paper, scissors against your own retired Guys, with a trick learned from each one | passing |
| Old Guys tab: the three hands, and who guards which page | passing |
| Brown paper, a desk full of pages as the map, all drawings, zoom from the universe | passing |
| The ending: look up, the desk, the hand with the pencil, and you can draw | passing |
| Three choices: rule (pages without an end), free (credits), turn the page (new game, 2x loot, 5 more pens) | passing |
| Pacing tests and a whole playthrough in the browser | passing |

Earth and solar, simulator with achievements on (average of 5 seeds): active 1.9 to 2.1 h, casual 2.4 to 2.5 h, check-in 4.3 to 4.5 h. First retirement 21 to 33 min. All inside the Phase 4 row of section 21.

## Challenges (plan section 18)
Six runs with one odd rule each (`src/data/challenges.ts`), on their own Earth tab after the third retirement. The normal
run is put aside in `progress.paused`, keeps earning, and comes back when the challenge is won or left. A won challenge
leaves a trophy that helps on every level. `sim/pool.ts` `simulateChallenge` plays them, `tests/pacing.challenges.test.ts`
keeps each at 8 to 15 minutes for the active player.

## Player wishes (24 December, after the user played it)
In this order. Tick off here when it was used in a real browser.
- [x] Bonk button glitches when clicked fast
- [x] Fewer automatic hints; a small Hint button that looks at the game and says the best next step
- [x] Time estimates off unless switched on
- [x] Choose at what share of the loot captains and the Quartermaster buy
- [x] A Captains page
- [x] Fullscreen for the fight
- [x] Max buy from the start
- [x] Clear records for medals and territories
- [x] Medals: explain them, and permanent upgrades to spend them on again and again
- [x] Card text never covered or cut once a captain is hired
- [x] Bought upgrades move away faster
- [x] Grammar of all text (`tests/texts.test.ts` keeps it that way)
- [x] Maps with a little more detail
- [x] The map of Earth more realistic, with the shapes of the real countries, but with the look it had (`src/ui/art/world-shapes.ts`, made by `scripts/world-map.mjs`)
- [x] Weapon abilities you press (Moves: `src/data/moves.ts`, a needle to stop for 1.5x or 2x)
- [x] Notebook minigames, with an idea per country (Scrapbook: 8 kinds of games in `src/engine/play.ts`, cards in `src/data/postcards.ts`, drawings in `src/ui/art/bits.ts`)
- [x] The Galaxy
- [x] The Universe
- [x] The Multiverse and the ending
- [x] Blorbs without stakes: scouts and saucers you bonk
- [x] Challenges from the plan
- [x] Late Earth territories feel alike: a choice of two roads (`src/data/roads.ts`)
- [x] Rebellions from the plan (protests with tiny signs)
- [x] Endless pages that take off ("don't be afraid to use like 20e54 loot")
- [x] Ceres is a big jump: measured, and it is simply the place where the first retirement comes (8 minutes, like on every level), so the plan's numbers stay
- [x] The space map is a bit empty: stars, two constellations, a comet, a lost sock and a sun with sunglasses
- [x] Only after all that: a setting for another graphics style (3D)
- [x] Four graphics styles that change everything, also in fullscreen, with Blocky and Low-poly further apart

## The big cleanup (25 December, after the user played it again)
"Too much stuff happening on the map, the notifications, too many buttons, too much text, slim it down." The wish outranks
the plan and everything built before. One rule for all of it: as little as possible covers the fight.

Taken out for good (old saves load, the fields are dropped): letters, dares, the race with the last Guy, the army that
marched over the map, the little secrets on the maps, stickers on weapons, souvenirs after a capital, the lunch the ruler
threw, the glowing spot in ordinary fights, the news line at the bottom, captains who talk in the fight, the "What's new"
page, the versus card and the burst for a new weapon.

Do not bring any of these back, and do not add another side system without a wish for it.

## All four looks redone (29 December)
The user asked to go through every graphics style because they looked bad.
- **Everywhere in 3D:** brighter colors per land (`src/data/lands.ts`, now with `flowers` and `planet`), a painted sky with a sun, a moon or the planet next door, baked shade in every model (`Mesher.shade`), a bright edge (`rim` in `materials.ts`), a soft light on the army's faces, soft spots under feet (`stage.ts`).
- **Real:** trees made of leaves, fuller grass, heaped clouds, a sky that things mirror, fur on animals (tag `fur`).
- **Low-poly:** clean bright colors, clouds that stay white, faces with real eyes.
- **Blocks:** finer cubes that no longer fall apart, square sun and stars, eyes on every creature.
- **Notebook:** everything is colored in with pencil and has a paper edge, so an army is no longer a tangle (`paintPencil` in `pen.ts`). The land behind the fight is `art/page.ts`; the ruled lines shine through. People wear shirts, Guy's is yellow.
- Two equal dots next to each other count as eyes in 3D (`eyesOf` in `things.ts`), dots on top of each other are buttons.
- Postcards and the showdown get the colored land on paper too (`landNow`). In windows shorter than 640 px the map makes room for the fight, which used to shrink to nothing there.
- Speed: about as many triangles and the same time per frame as before (software renderer). Leaves and grass use a plain material (`plain`), only people and things mirror the sky. Not measured: a real graphics card. The quality still lowers itself when frames get slow.

## The fight comes first (28 December, "make it a lot better")
A big army used to shrink into dots. Now few and big beats many and tiny:
- At most 28 figures (`MAX_FIGURES`), and nobody gets smaller than `LEAST` in `battlefield.ts` (shares of the height).
- Soldiers run over, hit somebody and run back (`CHARGE`), and enemies step forward and swing (`LUNGE`). Picture only: the
  damage still comes from might. None of it with reduced motion, and no charges at a closed wall or during a raid.
- The fight has half of the width, and more of the height than the map. Two captains stand in front instead of four.
- Moves and choices share one row above the Bonk button. The "best deal" tag sits on the corner of the card.

What the fight looks like now:
- One row above the picture (name, health with the number next to it), nothing on top of the picture but one short message at a
  time near the ground. All buttons are below. The siege button says how far the army gets alone, its card has the details.
- The map is only the map, with the choice of the next place above it.
- The Garage button shows your scrap. Its card says where scrap comes from.
- Opponents are a third bigger, and in the 3D looks they have loud colors of their own (`inTeamColors` in `art/defenders.ts`):
  reds on Earth, aliens in green, pink, orange and violet from the Solar System on. No more stickmen among the aliens, because the 3D looks
  turn every stickman into a regular person. The Multiverse is the exception: there the opponents are your old Guys.
- Ruled lines stay in space. 3D is drawn at up to 2x the pixels, also in fullscreen.

Stacking games (waffles, blocks, pillows...) have weight: a piece lands anywhere it touches the one below, but when the middle of
all weight above a joint hangs over the edge, everything above it tips over and costs one of three tries. The stars count the highest tower.

Numbers moved because of the removals: some places are good at something else now, and the scenic road doubles bonks.

## Decisions
- **Captains cooperate (change from the plan).** The plan says each captain buys its weapon whenever one costs 25% or
  less of your loot. Played literally, captains keep spending a quarter of the savings on weak old weapons, so nobody can
  save up. Simulated: active took 4.4 h instead of 2.1 h, casual 6.7 h instead of 2.7 h. Fix: same 25% limit, but the
  captains agree on the best deal first (might per loot) and wait for that one. Active 2.3 h, casual 2.8 h. No numbers in
  section 5 were changed.
- **What "a look at the shop" means in the simulator.** Read as one instant every 30 minutes, the check-in player needs
  about 17 h and can not retire before 2.5 h, because at minute 0 there is nothing to buy. The plan's own reference
  (4.4 h, first prestige under 35 min) only fits if the 60 purchases are an allowance, refilled every 30 minutes and
  spent as loot comes in. One check-in purchase is a click or a short hold: up to 5 of one weapon.
- **Challenges differ from the plan in three places.** Rock Bottom's reward was "captains buy 10 at a time", which would do
  nothing, because captains already buy as many as they like: now the first weapon of every level hits 10x. Speed Bump's
  "auto-siege uses bonk upgrades" became 5 bonks per second by himself in sieges, on top of 2 everywhere from Pacifist-ish.
  The goals (7 to 15 places) come from the simulator, so that each takes about 10 minutes.
- **Two roads.** From the 13th place on Earth, every normal place offers two of six roads. Each gives something and costs
  something: over 24 seeds a player who picks blindly takes 1.48 h, the same as one who never picks. On the way it turned
  out that Earth was already a little under the 1.5 h the test asks for (1.48 h on average, the 5 test seeds were lucky).
  The plan allows 1.1 h once all of section 18 is in, but the test stayed: family training costs about 2.5x as many medals
  as before, and Earth's strongest Moves are weaker. Now 1.54 h over 20 seeds, protests included.
- **Protests.** The plan's numbers, with two words changed: the button says "Bonk it out", because "Crush it" next to the
  name of a real country is not this game's kind of joke, and the signs only ask for snacks, naps and chairs. A protest never
  comes in a challenge, and it ends at once when you leave. In practice there is at most one per run.
- **Four looks: Notebook, Blocky, Low-poly, Realistic** (`settings.look`, in Settings under Graphics; the user sent a picture of the four).
  The last three are real 3D with the `three` library (new dependency; the file grew from 0.7 to about 1.6 MB). Everything
  changes: fight, pictures, fonts, colors, buttons, map, minigames, retirement and the films.
  - `src/data/lands.ts` says what grows where (nine lands, per level and per place). `src/ui/three/land.ts` builds it.
  - `src/ui/three/models.ts` builds a model from the same points as each doodle, so every new drawing gets one for free.
    People come from `people.ts`: cube heads, round heads or real measures. Guy is always the one in gold.
  - `src/ui/three/stage.ts` is the fight, `studio.ts` takes photos of single things (shop, dialogs) and of whole landscapes (films, minigames).
  - Colors live twice, in `looks.css` for the page and in `pen.ts` for pictures. `tests/looks.test.ts` fails if they differ.
  - A slow computer gets fewer pixels, then no shadows, less grass, and at last fewer pictures a second.
  - Without WebGL the older painted looks (`solid.ts`, `blocks.ts`) step in, and Settings says so.
  - Not measured: the speed on a real graphics card. This was built on a machine without one.
- **From the last two test players:** choices (roads, stances, hands) sit above the Bonk button, so it never moves; Moves have number
  keys, and names in fullscreen; "Buy all" for yellow upgrades; a small game hides its field until it starts; a star pays
  8 seconds of income instead of 5. More would be nicer, but at 9 the active player finishes Earth in under 1.5 hours.
- **Dares** (`src/data/dares.ts`, `src/engine/dares.ts`): for the slow stretch before a first retirement. From the third place of a run, about every 80 seconds without one, somebody dares Guy to do one small thing. Failing is free. The winner picks loot (45 s), 5% of the place, or fresh Moves. Holding the button gives 5 bonks a second, so the 45 bonks need real clicking. The simulated players do not take dares, so the pacing numbers are for someone who ignores them.
- **Raids** (`src/data/raids.ts`, `src/engine/raids.ts`, drawn in `battlefield.ts`): for long waits. From the third place of a run, while a place needs over 20 seconds, the yellow Raid! button (or R) opens the pantry: 15 seconds of snacks in the air over the army. Click them, or Space takes the lowest one. Rows of 6 and 14 count 2x and 3x, boots and misses break the row. Each point is 1.1 seconds of the army as loot and as damage, or 0.1% of a wall. Then the pantry fills up for 90 seconds. Every second raid is the other kind (`kind: 'hide'`): they peek out from behind five boxes with a snack, and you bonk them, but not the goose. Same points, same rows.
- **Souvenirs** (`src/data/souvenirs.ts`, `src/engine/souvenirs.ts`, `src/ui/souvenirs.ts`): one of three after every capital, kept until Guy retires. The shelf always has one that helps loot or the army, and it is the same after a reload. The carried ones lie at the bottom left of the fight.
- **The Garage** (`src/data/garage.ts`, `src/engine/garage.ts`, `src/ui/garage.ts`, `src/ui/art/machine.ts`): opens after six places of the first run, just before the long wall at Table Mountain. A machine out of a body, an engine and a tool (5 of each, 10 levels each) rolls along with the army and strikes by itself, also while away. Paid with scrap from places (1), capitals (4), dares (3), returned lunches and raids. It stays through retirements, levels and turned pages. A first machine is worth about 8% of the army, the best one about 60% at the very end. The three fake players of the plan never build one; `KEEN` does.
- **Letters** (`src/data/letters.ts`, `src/engine/letters.ts`, `src/ui/letters.ts`): about every 5 minutes a place you took writes, and each letter has two answers with a real effect (30 s of loot, 3 scrap, 15 s of War Frenzy, 5% of the place under attack, or fresh Moves; gambles give about twice that). 39 letters, each level has its own. A letter waits until it is answered. They start after 8 places in the first run and after 3 later on.
- **New in the notebook** (`src/data/whats-new.ts`): a save from before hears once what was added, at most six things, and only ones the player has met. Add an entry at the end for every new feature that is easy to miss.
- **Stickers** (`src/data/stickers.ts`, `src/engine/stickers.ts`, `src/ui/stickers.ts`): a round spot on every weapon card. Five stickers, one per weapon, free to move: Gold Star (150 of one weapon), Angry Goose (200), Smiley (Solar System), Paper Clip (Galaxy), Lightning (Universe). The dialog says what each would do on that weapon right now. They stay on through retirements, and each level has its own places. The Gold Star started at 1.5x for 100 of a weapon; `KEEN` then finished Earth under 0.8 hours, so it is 1.3x from 150.
- Dares: 11 kinds now, also about headlines, raids, upgrades and two perfect Moves in a row. The two roads say what they give and cost on their buttons.
- **Showdowns** (`src/data/showdown.ts`, `src/engine/showdown.ts`, `src/ui/showdown.ts`): once a level is yours, its boss wants one last round. Jump over what rolls (arrow up), duck under what flies (arrow down), bonk back what glows (space), and bonk while the boss is dizzy. Three rounds, three stars, nothing to lose. Each star is +3% loot and might on every level (45% with all of them), and there are three hats for it. The yellow button waits by the fight until it is won once; after that the Scrapbook has it. The fake players never play it, so the pacing tests hold without it.
- Random clicking (150 random presses per level) found no crash a player could reach. Loading now also closes pages a level does not have.
- The 3D looks lower their detail after about 3 seconds on a slow computer (before, a very slow one never got there), and remember it for the next start in `one-guy-3d-quality`, outside the save. Scrapbook stars stay at +0.1%: at 0.3% two pacing tests failed (Active 1.47 hours, Casual 1.96).
- **Big Builds** (`src/data/builds.ts`, `src/engine/builds.ts`, `src/ui/art/builds.ts`, the card in `shop.ts`): from the Solar System on, every level has one giant machine: Moon Slingshot, Disco Cannon, Cosmic Can Opener, Copy Machine. The plans turn up in the third run. Five pieces, paid with loot (0.4 of the health of places 6 to 10, so about one for each new place). Every piece is +6% damage on that level for good, and the finished machine breaks 20% of a wall once in every siege, with a button or the X key. It stands behind the army in every look. Not on Earth, which has enough to learn. `KEEN` builds and fires it; the levels take about as long as before.
- Late levels take `KEEN` 22 to 30 minutes. Making the last four places up to 7x tougher only added 3 minutes, because medals snowball, so the numbers stayed.
- **Keys for the shop**: B recruits one of the best deal (hold it for more), U buys every upgrade you can pay for, X fires the giant machine. They stand on the cards and at the bottom of the settings.
- **Achievements**: two more on Earth (77 now) and three on every other level (23 each), for giant machines and showdowns. They show as ??? until you know the thing they are about.
- **Race the last Guy** (`src/data/race.ts`, `src/engine/race.ts`, `src/engine/marks.ts`, `createRival` in `map.ts`): from the second run on, the Guy who retired last stands on the map where he was at the same time of his own run. Every 4 places in front of him he gives you a high five (press him) with 30 seconds of income. To pay for that, a raid point is worth 1 second of income instead of 1.1. `run.marks` holds the times of this run and becomes `progress.trail` at retirement. A save from before gets a guess from the family wall, so there is somebody to race right away. He stays home during challenges.
- **What is close**: when no upgrade is for sale, the row shows up to 6 weapons that are close to one, with how many are missing. A press recruits exactly those. Before, there was an empty gap.
- **The thing in front of a place** (`src/data/stunts.ts`, `src/engine/stunts.ts`, `drawStunt` in `battlefield.ts`): the user's wish for "interactive stuff for countries as you conquer them". From the fourth place of a lifetime on, something stands between Guy and the locals of every place without a wall: a meatball in Italy, a melon in Kenya, the 12:04 in Japan. 7 bonks right on it (or T) and it goes off: it rolls, drives, flies, rains, shoots out of the ground, or the locals chase it. 54 places, each with its own name and joke, in six ways of moving. Worth 8 seconds of the whole army, a new one after 60 seconds. It pays no loot, so it does not change the pacing much: the Keen player uses all of them, and his test still passes. Players who ignore them see no difference.
- **A third kind of raid** (`RAID.rock`, `Raid.landed`, `aimAtCrowd`): the best idea of the market research (after Nodebuster). They run off with their snacks, and a huge rock follows the mouse and lands by itself every 0.6 seconds. Every snack makes it bigger, the goose makes it small again. No streaks, so it pays about as much as the other two: 30 to 50 points for somebody who steers, half of that for somebody who does not. The three kinds take turns.
- **Bonks climb a scale** while a combo runs, up to the MEGA BONK.
- **Postcards by the fight** (`newPostcard`, `RULES.postcards.offerSeconds`): the user asked whether the games for each country were ever built, so they were too hard to find. A place you just took now holds its postcard out next to the Bonk button for 2 minutes, and one click plays its game. From the second place on, and only until the game has a star. After that it is in the Scrapbook, as before. A click on a place of yours on the map opens its game too.
- **Little things on the maps** (`src/data/secrets.ts`, `src/engine/secrets.ts`, `src/ui/art/secrets.ts`): 21 small doodles, 4 or 5 per level, that nothing mentions. The first click on one tells its story and pays 90 seconds of loot, 8 of them earn a hat. They stay found for good. From the market research: hidden things are what players of this year's best idle games talk about most.
- **Market research (24 December, three agents, search results only):** players praise games that change, work they can see, jokes, secrets and a real ending. They leave over walls, dull stretches and unclear systems. For small games: the player starts them, they never block anything, they pay more than waiting, and skill beats luck. Too many effects are as bad as none. Best open ideas: notes that rise with a combo, a round of "hit as many as you can" (Nodebuster), standing orders for captains.
- **Real countries on the map** (`scripts/world-map.mjs` makes `src/ui/art/world-shapes.ts`): the outlines come from Natural Earth (public domain) and are bent with a thin plate spline until every place sits in the box it always had, so Europe stays big enough to click on, and flags, doodles and sea stay where they were. Then points are left out until it looks drawn again (`LOOSE`). A first version in the shape of a school atlas was too far from the old look and the user did not want it. The Penguin Empire is in no atlas, so it is still made up.
- Loudness of the sounds was measured (rendered to numbers): the shop and paper sounds were nearly silent, and the big hit of a MEGA BONK was far too loud. Both are fixed.
- **The campaign on the map** (`src/ui/campaign.ts`): Guy and a friend with your best weapon march from the place you took last to the one under attack, as far as its health is down, with a dotted trail over the last six places. In front of a capital they wait at the wall, and they go where a world was lost. Only a picture: it never catches a click. With the last Guy on the same map you can see the race.
- **MEGA BONK** (`src/engine/combo.ts`, numbers in `RULES.combo`): bonks less than 0.7 seconds apart count up, over Guy's head and in the Bonk button. The 50th drops a giant rock: 10 bonks plus 0.6 seconds of the whole army. Holding the button works too. It starts with the shop, not on the first page. Keen Earth stays at 0.82 hours. Two achievements.
- **VS** (`createVersus` in `src/ui/unveil.ts`): the first siege of a capital the family never took opens with Guy on one side and its ruler on the other, for 2 seconds. Once per capital, on top of the siege, never in the way of a click.
- **New weapon! New captain!** (`src/ui/unveil.ts`): the first of a weapon the family never had, and a captain nobody ever hired, drops onto the fight with its name, slow rays and a fanfare, for 2.3 seconds. Once each for the whole family (`progress.ownedEver`, `hiredEver`), never in the way of a click, without movement for reduced motion.
- **Golden weapons** (`src/engine/golden.ts`, numbers in `RULES.golden`): a weapon you own 250 of turns golden for good, with +1% loot and might on every level. It also survives a turned page. The bar on a weapon goes on to 250 instead of ending at 200, so "To next upgrade" and the row of close ones have something to aim for. Players reach about 200 on Earth and 150 in space on the way through, so it is for later and does not move the pacing. Golden troops and what they throw are golden on the field too (`gild` in `art/pen.ts`, all looks), and there are 6 achievements for it.
- **Your flag** (`CLOTHS` and `SIGNS` in `src/data/hats.ts`, `ourFlagArt` in `src/ui/art/scene.ts`): pick a cloth and a sign under More, Dress up. It drops on every place you take, and the flags on the map get the same cloth.
- **Capital walls come down** (`src/ui/collapse.ts`, `drawFall` in `src/ui/battlefield.ts`, 30 December): the wall shivers, sinks and throws stones in its own colors and the gags that were stuck to it. The ruler rides it down, sits there dizzy with a white flag, and runs. Guy's flag, the paper and the fanfare wait for it (about a second), and so do the next enemies on the screen; the numbers never wait. With reduced motion, or when places fall within seconds of each other, it stays the short version.
- **A party for every place you take** (`PARTY` in `src/ui/battlefield.ts`): Guy's flag drops out of the sky, the army jumps, Guy holds up his rock unless he is bonking, paper flies, and the flag on the map plops down. A capital gets a bigger flag and twice the paper. Places that fall within seconds of each other only get the flag, and reduced motion only shows the flag standing. Nothing waits for it.
- **Gadgets** (in `src/data/garage.ts`, slot `gadget`): a fourth part for the machine, sold from the Solar System on, with a new one on most levels. Each knows its own trick: find loot, get wound up by bonks, answer every Move, collect scrap, or do everything twice now and then. Shares like "3 of 10" are counted, not rolled. With four rows the Garage stands two by two.
- **Hats** (`src/data/hats.ts`, `src/engine/hats.ts`, `src/ui/art/hats.ts`, page "Dress up" under More): 17 hats for Guy, each earned by something you did (sieges, raids, letters, dares, perfect Moves...). They change nothing but his looks, show up on the field, in the retirement scene, the ending and the zoom out, and stay through everything, even a turned page.
- **Captains on the battlefield** (`captains`, `say`, `drawTalk` in `src/ui/battlefield.ts`): the four newest captains walk in front of the army in every look. Click one and they say one of their lines in a bubble; a new one says hello. Only for fun: the click still counts as a bonk and nothing changes in the numbers.
- **Weather and time of day** (`src/data/lands.ts`, `src/ui/three/weather.ts`): snow, seeds, sand, fireflies, bubbles and rain in all looks (one draw call in 3D, pen strokes in the notebook), and every next place on Earth has morning, noon or evening light that changes slowly. Dark mode and space keep their own light. Everything stands still with reduced motion.
- **You choose what to attack next** (`src/data/specialties.ts`, `src/engine/specialties.ts`, `src/ui/map.ts`): between two capitals the player picks the order, with buttons above the map or a click on it. Every normal place is good at something (loot, army, bonks, raids, drops, open spots, Moves, pantry) for as long as you hold it. Health belongs to the position, not to the place, so the pacing stays the same. Changing is free. It opens after the first capital.
- Balance: the active player had only 1.495 h left on Earth on average over 24 seeds (target at least 1.5), so the 5 test seeds passed by luck. Order by Catapult gave a free supply drop at the start of every run, by far the strongest Move. It now pays 20 s of loot every 7 minutes instead. Active is back at about 1.51 to 1.55 h.
- New things now come one at a time: dares start after 5 places (was 3), and the Scrapbook note waits for the long fourth place.
- Achievements for raids, lunches, dares, letters and the machine: Earth has 75 now. The plan's 64 grew because the game did; Morale stays 1% each.
- **Music** (`src/data/music.ts`, `src/ui/composer.ts` decides the notes, `src/ui/music.ts` plays them): one band per level, made up while it plays. More instruments join in the more of the level is yours, a siege or a raid is faster with all of them. It has its own slider in Settings, the sound button mutes it too, and it stops while the tab is hidden. Nobody has listened to it here: only the notes, the loudness (about -28 dB) and the time it costs were checked.
- **Flying lunch** (`RULES.lunch`, `returnLunch`, `drawLunch`): in a siege the ruler throws food at Guy every 4.5 seconds. A fresh bonk while the ring is yellow sends it into the wall for 8 bonks and 0.9 seconds of the army. Missing costs nothing. The fake players do not do this.
- The three fake players of the plan use neither raids nor souvenirs, so their pacing is for someone who ignores both. `KEEN` in `sim/players.ts` uses all of them, and `tests/pacing.keen.test.ts` checks that the game does not fall apart in their hands.
- **A view behind every fight** (`src/ui/art/scenery.ts`): one per territory, all 73, in every look. It holds still and is faded, so the fight stays in front. A new territory needs one: `tests/scenery.test.ts` fails without it.
- Whoever looks over a wall stands on the wall's real height, and the wall shrinks until the head fits under the text (`ruler` in battlefield.ts).
- War Frenzy and Bonk Fever are shown on the ground in the fight, not in the button row: there they pushed Hint onto the shop.
- **Endless pages.** Before, a test player was still at e19 loot after 27 hours. Now every new page gives 2.25x loot for good:
  e54 after about 2 hours, e61 after 4. 2x crawls, 2.4x explodes. The last page is 460, because one computer number can not hold
  much more than e308. Loot, might and a bonk stop at e290: a bonk used to overflow to infinity, and infinity times zero
  stopped all damage.
- Challenges only finish while somebody is playing, so nobody misses the prize. They start without start perks.
- Turning the page leaves the trophies behind, like everything except the three keepsakes of the ending.
- Check of the formulas: with no start bonus and captains quiet, first-run weapon times match the plan's sample
  (Stick 0.3, Knuckles 1.4, Knife 3.2, Spear 6.8, Axe 10.8, Sword 20.2 minutes).
- Perks help the current run right away. The plan gives you medals after the reset, so "start with 25 rocks" would
  otherwise do nothing until one whole run later.
- The first capital ever waits 25 seconds for the player to start the guided fight. After that the normal rule applies,
  so an idle page never gets stuck. While away it falls like any other capital.
- Bonk and army upgrades appear once a run has earned half their cost.
- Old Maps and Power Nap can not be bought once Older Maps or Hibernate is owned, so medals are never wasted.
- Goose: "pays double" means double loot, or double the seconds for War Frenzy and Bonk Fever.
- Saves less than 10 seconds apart replace each other, so the 3 backups are not all from the same moment.
- A second open tab takes over and the first one stops, so two tabs can not overwrite each other's saves.
- Offline runs at most 3,600 steps, so up to 4 seconds each for 4 hours. Tested within 2% of playing live.


Phase 2:
- Taking the last territory opens a "The world is yours" dialog. The Telescope is Phase 5 and is not hinted at.
- A Stick needs one recruited Rock first. Guy's own rock does not count, so the first shop shows one card, as section 14
  asks. The simulator results did not change.
- On wide screens the map is always in view, so the Map tab only exists on phones. "More" holds Collection, Stats and
  Settings and shows up with the shop.
- The upgrade row is one line high with a "Show all" link. While you point at it nothing moves: a bought upgrade leaves a
  gap that closes when you leave the row.
- With a finger there is no hover, so tapping an upgrade or perk opens its card and the button on the card buys it.
- The siege weak spot shows a letter for keyboard players.
- Wobbling is three drawn versions of each picture, switched 4 times a second for the whole page at once.

Phase 3:
- **The tutorial grew out of the unlock notes (asked for by the user).** Every new thing gets a lesson, one at a time, and
  none is skipped when several unlock together. Only things that can not wait (sieges, crates) may cut in. A red marker
  goes around the thing itself. Lessons about something to do stay until it is done or closed, others leave after 30
  seconds. Things a player already did alone are ticked off silently. "How to play" lists only what you have met.
- A hidden tab stands still, so its save keeps the moment it last really played. The time after that counts as time away.
- Restoring and erasing need room for a backup of the old game first, and say so when there is none.
- New rows above the weapons wait until the player stops clicking Recruit, so the button never jumps away mid-click.
- Dialogs that open by themselves ignore clicks and keys for the first 0.9 seconds.

- The news picker has its own random numbers, so reading the news can never change a run. It shows up with loot per second.
- A captain's name and quote share one line of text, so both fit on a small phone.
- "Next up" always names one thing to aim for, with an honest time. It makes way for lessons and sieges.
- The retirement scene takes 6 seconds the first time and 1 second later. Any press skips it. With reduced motion it is
  one still picture.

Phase 4 and the two test players (both new to the game, one on a laptop size, one on a phone size; fun 7/10 each):
- "Falls in" now counts elephant stampedes. It used to say "8h" for something that took 10 minutes.
- A shared "best deal" tag in the shop, because players could not see why captains skip or pick a weapon. Making captains refuse bad deals was tried and taken out: it broke "time away matches playing with the page open".
- The first supply drop stays 40 s and the first capital waits 45 s before the army takes it alone, so nobody misses either.
- Messages wait for each other instead of pushing a joke off the screen. A pile of achievements is one message.
- Stuck for over 7 minutes and retiring gives at least 1.5x: the corner says so.
- The medal counter shows what you can still spend. The card has the total.
- Sideways phones get the battlefield on the left and the shop on the right.

Phase 4, second round for the same two test players:
- **Open spots** (new): while a territory needs over 20 more seconds, a glowing spot shows up every 18 seconds for 6
  seconds. A hit takes 4% off a territory or 3% off a wall. They wanted something to do in long waits. It never happens
  while away, so playing beats waiting.
- **Weak spot in a siege**: plan section 6 says 5x bonk damage. That hardly mattered at later walls, because bonks fall
  far behind the army. A hit now also adds 0.15 seconds of army damage, so good aim (5 hits a second) adds up to 75%.
  The unit test for this rule was changed to the new rule, on purpose.
- The Bonk button stays in one place under Guy for the whole game, and a click on empty paper bonks too.
- At most 45 figures in at most 5 rows instead of 150 in 9: bigger people, and new weapons stay visible.
- The last territory opens a proper ending that only its own button closes, and the losers join the party on the field.
- Weapons under 0.1% of might can be folded away. Buy amounts and upgrades stay in view while the shop scrolls.
- Perk cards say what they do. The player only plays on a computer, so new design work looks at computer sizes first.

Phase 4, third round for the same two players (both satisfied: fun 8, clarity 8, looks 8 and 9, pacing 7):
- Captains skip a bad deal: anything 10x worse than a weapon you already use, that costs a real part of the loot and that
  you could pay for soon. An earlier, stricter version made idle play too slow, this one keeps every pacing test.
- The retire question no longer listens to a stray Space or Enter. Space is the bonk key, so it retired Guy by accident.
- The question about a backup code leaves by itself after 90 seconds. A star on the Legends tab says it is a good time.
- "Falls in" says when stampedes do most of the work, because might alone does not explain the number.
- Still open: late territories take about 8 minutes each and feel alike. Open spots help, but they asked for a choice.

Phase 5:
- The Telescope shows up on Earth after its ending and is free. The trip is saved before the scene starts.
- Each level has its own army, loot, medals and perks. The one you leave gets its missed time when you come back, with a
  War Report. Achievements, stats and the family count everywhere, so the next Guy after Guy V in space is Guy VI.
- Defending pays a gift worth 120 seconds of loot (60 felt like nothing to both players), so Defend is never only a loss. Blorbs never land while you are away.
- The Telescope asks first, and says that Earth stays yours. One player thought the save was gone.
- Both players tried the first half of space (about 20 minutes, 6 or 7 of 12 worlds): satisfied, fun 8, looks 9 and 10, clarity 7 and 8,
  pacing 7. Their open points (the start plays like Earth, landings could matter more) became the saucers.
- A lost world only pauses its loot bonus. It costs 25% of its first damage to take back, and the army does that alone.
- Space has its own paper. The dark mode setting only changes Earth.
- `src/ui/art/looks.ts` is the one place that says what a level looks like. A new level needs an entry there, a data file
  and its drawings.

The Galaxy:
- The plan gives one line for the rule: species with a bonus, plus a small research tree. Friends are permanent, the Lab
  is per run, so each run can try another branch. Every place gives one Idea and a capital two, never enough for all.
- One friend is the star. It is a choice to press, free to change, and you see them next to Guy.
- `medalScale` is higher and `territoryHealth` partly different from solar. With the plain solar numbers and 1.2x output the level
  was over far too soon, because friends, the Lab and Moves are not in the plan's model.
- A level can have one page of its own (`extraTab`). `src/ui/extra.ts` picks what is on it.

The Universe:
- Every relic changes how weapons add up (`RelicEffect`), and the texts are tested against the formulas. None of them makes
  things cheaper: swapping would be free, so the best play would be to swap before and after every purchase.
- `territoryHealth` and `medalScale` are far above the solar numbers. Three relics are worth about 3x, and with the plan's
  1.4x output on top the level took 14 minutes. The output is still the plan's.

The Multiverse:
- The guards are the real retired Guys of all levels, with their real numbers. A small family is filled up with strangers,
  always the same ones for the same save. The oldest Guy waits on page one and only throws Rock.
- Hands multiply damage, not loot: 1.5x, 1x, 0.7x. Someone who never switches wins, ties and loses about equally, so
  ignoring it costs about a third of the damage and never blocks anyone.
- A siege estimate counts all three throws of the guard, because the hand changes during the siege.
- There is no fourth game mode after the ending. The three choices can all be done, in any order, in the same save.
- Turning the page leaves every level behind, also relics and perks. Only 2x loot for each page, achievements and the pens
  go along. The old game is kept as a backup first, and nothing happens if there is no room for it.

## How it is checked in a browser
Set `CHROME_PATH`, run `npm run build`, then:
- `node scripts/check.mjs` uses the built game: keyboard, touch, holding, sieges, drops, saves, codes, erase, two tabs,
  blocked storage, reduced motion, opening the file directly, text and button sizes.
- `node scripts/playthrough.mjs 1366` (or 768, 360) plays from the first bonk to the first retirement at 40x speed.
- `node scripts/whole-game.mjs .shots Rome` plays the entire game to the last territory at 50x speed (about 5 minutes).
- `node scripts/whole-game.mjs .shots Volcano solar` does the same for the solar system (about 2 minutes).
- `node scripts/shots.mjs .shots` takes screenshots of 18 moments at 360, 768 and 1366 wide.
- `node scripts/fps.mjs` measures the frame rate with a full army.
- `node scripts/gallery.mjs .shots/gallery.png` takes a picture of every drawing. `gallery.html` shows them in dev.

## Known problems
- Frame rate was measured without a graphics chip: 60 fps at normal speed, about 30 with the processor slowed down 4x.
  A real phone has not been tried.
- Sounds were checked for errors but nobody has listened to them yet.

## Next step
The open points under "Player wishes", from top to bottom.
