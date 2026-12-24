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
| Five weapon specials, pacing re-checked | failing |
| Hand-drawn art system: wobbly pen for canvas and SVG | failing |
| Drawings: 20 weapons and troops, 20 captains, 25 defenders, 7 walls, plus a gallery page | failing |
| Battlefield: Guy, army, defenders, sieges, drops, bonk feel | failing |
| Shop: weapon cards, silhouettes, buy amounts, hold to buy | failing |
| Upgrade row, team-ups, captains, Collection page | failing |
| Hover and tap cards with real numbers | failing |
| Map of the world, capture lines, current target | failing |
| Siege screen: weak spot, estimate, close-call message | failing |
| Legends: retire dialog, choosing a start, perk corkboard | failing |
| Unlock order and taped notes (section 14) | failing |
| War Report | failing |
| Stats and settings (section 17), backup codes, erase | failing |
| Sound | failing |
| Layout at 360, 768 and 1366 wide, keyboard use, reduced motion | failing |
| 60fps with 150 figures | failing |
| Single file build that works when double-clicked | failing |

## Decisions
- **Captains cooperate (change from the plan).** The plan says each captain buys its weapon whenever one costs 25% or
  less of your loot. Played literally, captains keep spending a quarter of the savings on weak old weapons, so nobody can
  save up. Simulated: active took 4.4 h instead of 2.1 h, casual 6.7 h instead of 2.7 h. Fix: same 25% limit, but the
  captains agree on the best deal first (might per loot) and wait for that one. Active 2.3 h, casual 3.0 h. No numbers in
  section 5 were changed.
- **What "a look at the shop" means in the simulator.** Read as one instant every 30 minutes, the check-in player needs
  about 17 h and can not retire before 2.5 h, because at minute 0 there is nothing to buy. The plan's own reference
  (4.4 h, first prestige under 35 min) only fits if the 60 purchases are an allowance, refilled every 30 minutes and
  spent as loot comes in. One check-in purchase is a click or a short hold: up to 5 of one weapon.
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

## Known problems

## Next step
Phase 2: the real game.
