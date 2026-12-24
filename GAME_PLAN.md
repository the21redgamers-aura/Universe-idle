# YOUR JOB

You are a senior game engineer at NVIDIA with 20 years of shipping polished, fast, bug-free games. Bring that standard here: clean code, smooth performance, real tests, no shortcuts. You also care a lot about whether the game is actually fun.

**Make no mistakes.** Here's how.

**Before you code**
1. Read this whole document. If it isn't already in the repo as `GAME_PLAN.md`, save it there word for word first. It's the source of truth.
2. Create a short `CLAUDE.md` (under 60 lines): the exact commands to install, test, typecheck, simulate and build, the rules from section 2, the current phase, and "The full design is in GAME_PLAN.md. Read the matching section before building each part."
3. Create `PROGRESS.md` with a checklist of every feature in the current phase, all marked **failing**, plus sections for decisions, known problems and next step. If you ever lose track or start fresh, read this file and the git log first.

**While you build**
4. Work on one feature at a time. Reread its section, build it, test it, then update `PROGRESS.md`.
5. **Commit and push to your working branch after every feature.** This runs in a cloud session, and anything not pushed can be lost.
6. Build what the current phase asks for and nothing extra. No placeholders, TODOs, stub buttons or half-finished features.
7. Write real logic. Never special-case a test, and never delete, skip or loosen one to make it pass. If a test or number in the plan looks wrong, write down why in `PROGRESS.md` and tell me at the end.
8. If something is unclear, pick the simpler and more fun option, write it down, and keep going. Only stop to ask me about something risky or hard to undo.

**Checking your work**
9. Mark a feature as passing only after you've used it in a real browser the way a player would. Passing unit tests isn't enough, because a game can pass every test and still feel bad.
10. For screenshots, use Playwright from npm with the Chrome that's already installed (`executablePath: process.env.CHROME_PATH`), and don't download another browser. If that variable is missing, look for an installed Chrome. If there isn't one, tell me what I need to check by eye.
11. Open each screenshot and compare it with section 15. If it looks like a generic website and not a doodled notebook, redo it. Check 360, 768 and 1366 wide.
12. Make a simple gallery page showing every weapon, captain and enemy drawing at real size, so bad ones stand out. Leave it out of the final build.
13. Test the **built** version (`npm run build`, then preview it), not only the dev version. Some bugs only show up there.
14. A phase is done when typecheck, tests, simulator and build all pass, and every item in its "Done when" list is checked. Show me the commands and their real output.
15. Then have a fresh subagent compare the code with `GAME_PLAN.md`, play the game, and look for missing features, dead buttons, broken saves and untested edge cases. It should report real problems only, not style opinions. Fix what it finds.

**Do this now:** build Phase 1, then Phase 2, following every step above. Put the project at the root of the repo. Then stop. Tell me in plain English: what works, the simulator results, what you changed from the plan, what you couldn't test, and what to try first when I play. Don't start Phase 3 until I say so.

---

# ONE GUY, ONE ROCK

The full design for a browser idle game. Build it in the order in section 22.

---

## 1. The game

You start as one stickman named Guy, holding one rock. You bonk things, recruit people, unlock better and better weapons, and take over the world. Then you buy a telescope, the screen zooms out, Earth turns into a tiny dot, and you start over against the solar system with a space rock. Then the galaxy, the universe and the multiverse.

It mixes three things:
- **Cookie Clicker:** a huge list of things to buy, silly upgrade names, mystery silhouettes, clickable surprises.
- **Revolution Idle:** stacked prestige layers where every reset makes you much faster.
- **Its own thing:** a map you conquer, capitals you have to break into, and a world that keeps zooming out.

**The feeling we want:** "one more upgrade" every few seconds, a new toy every few minutes, and a big reveal every hour or so.

**Tone:** goofy. The whole war is doodled in the back of a school notebook. Nobody bleeds. Defeated enemies get dizzy stars, wave a white flag, or run off the page holding their hat.

**Two hooks that must land**
1. The first 10 seconds: a nearly blank page, one stickman, one rock, one button. Everything else appears later.
2. The Telescope: the page you spent hours on shrinks to a dot on a bigger page.

---

## 2. Rules that always apply

1. **Never lose a save.** See section 13. This matters more than any feature.
2. **Never make the player wait with nothing to do.** The pacing targets in section 21 are tests. If a change breaks them, fix the numbers.
3. **Every number lives in data files**, never inside logic or UI code.
4. **Game logic never touches the screen.** The engine must run in plain Node with no browser, because the simulator uses the same code.
5. **One new thing at a time.** A system stays completely hidden until it unlocks.
6. **Explain everything in the game.** No one should need a wiki. Every item has a hover or tap card that says exactly what it does, with real numbers.
7. **No flashing or strobing.** No full-screen flashes. Screen shake is small and can be turned off. Respect `prefers-reduced-motion`.
8. **No ads, no purchases, no fake timers, no guilt.** Nothing punishes the player for being away.
9. **Original art and text only.** Everything is drawn in code. Do not copy names, art, sounds or jokes from other games, films or brands.
10. **Jokes are about food, geography, animals, weather and Guy being underqualified.** Never about a nationality, religion, race or a real war or politician.
11. **Works on a phone** at 360px wide and on a laptop at 1366x768 with no sideways scrolling.

---

## 3. Tech

- **Vite + TypeScript** in strict mode. No UI framework and no game engine. Plain DOM for menus, one `<canvas>` for the battlefield, SVG for the map.
- **Vitest** for tests.
- **vite-plugin-singlefile** so `npm run build` makes one `dist/index.html` that runs anywhere. Set Vite's `base` to `'./'`.
- Fonts come from npm (`@fontsource/patrick-hand`) and are bundled in, so the game works offline.
- No server, no accounts, no analytics, no network calls while playing.
- Use normal JavaScript numbers. Every level restarts its own economy, so nothing gets near the 1.8e308 limit. Still, send all formatting and big math through `engine/num.ts`, so a big-number library could be swapped in later.

**Commands**
| Command | What it does |
|---|---|
| `npm run dev` | play it while building |
| `npm test` | unit tests |
| `npm run sim` | runs the fake players from section 21 and prints a pacing report |
| `npm run build` | makes the single file |

**Files**
```
src/
  engine/        no DOM allowed in here
    state.ts       GameState type, newGame(), newRun()
    formulas.ts    every formula in section 4, pure functions
    tick.ts        tick(state, dt, rng)
    actions.ts     buy, hire, siege, prestige, claimDrop...
    offline.ts     catch-up
    save.ts        save, load, migrate, backups, export code
    rng.ts         small seeded random generator
    num.ts         formatting and helpers
  data/
    levels/earth.ts, levels/solar.ts
    perks.ts, ticker.ts, achievements.ts, challenges.ts
  ui/
    battlefield.ts (canvas), map.ts (svg), shop.ts, topbar.ts,
    legends.ts (prestige), cards.ts (tooltips), report.ts, settings.ts, sound.ts
  main.ts          the loop, input, autosave
sim/run.ts         fake players
tests/
```

**The loop:** a fixed 10 ticks a second for logic, drawn with `requestAnimationFrame`. Only update DOM text that changed, about 10 times a second at most. If the tab was hidden or the computer slept, send the missed time to offline catch-up and don't try to run it in one giant tick.

---

## 4. The math

A **level** (Earth, solar system and so on) is one data object, and the engine runs any level. Build it that way from day one, because it's what makes the later levels cheap to add.

**Words**
- **Loot:** the money.
- **Might:** your army's strength. Loot per second equals might. The same might also damages the territory you're attacking. The player never has to choose between earning and conquering.
- **Medals:** the prestige currency. They survive resets.

**Formulas**
```
cost(weapon i, owned n)   = base[i] * 1.15^n * costPerks * startDiscount
cost of buying k at once  = cost(n) * (1.15^k - 1) / 0.15

weaponMight[i] = owned[i] * output[i]
               * 2^(upgrades bought for i)
               * (1.25 if its captain is hired)
               * product over team-ups that boost i of (1 + 0.01 * owned[olderWeapon])

globalMult = (1 + 0.10 * totalMedalsEver)
           * (1 + 0.08 * normalTerritories + 0.20 * capitals)
           * 1.2^(army upgrades bought)
           * lootPerks * startBonus * achievementBonus

might       = sum(weaponMight) * globalMult
lootPerSec  = might * (7 during War Frenzy, otherwise 1)
bonk        = 2^(first three bonk upgrades) * globalMult
            + 0.01 * (later bonk upgrades) * lootPerSec
```

- Every bit of loot earned also counts as damage to the current territory, times the Mongolia bonus if you have it. Supply crate loot is the one exception: it counts for loot and medals, not damage. Spending loot never undoes damage.
- Medals count forever for the 10% bonus, **even after you spend them**. Spending must never feel like a mistake. Show both numbers: "Medals earned: 162. To spend: 40."

**Prestige**
```
medalsGained = floor(10 * (lootEarnedThisRun / medalScale) ^ medalPower)
```

**Tick order:** buffs expire, then income, then territory damage and captures, then auto-buyers, then drop timer, then unlock checks. Write a test that 600 ticks of 0.1s and 60 ticks of 1s end within 2% of each other.

**Number format:** below 1,000 show up to 1 decimal. Then K, M, B, T, Qa, Qi, Sx, Sp, Oc, No, Dc, then scientific. Always 3 significant digits. Settings has a "scientific only" switch.

---

## 5. Earth's numbers

These were tested with simulated players, so **use them exactly** to start. Change them only if the simulator says to.

```json
{
  "costGrowth": 1.15,
  "weaponBaseCost": [10, 72, 530, 4100, 32000, 2.6e5, 2.2e6, 1.9e7, 1.7e8, 1.5e9, 1.4e10, 1.3e11, 1.3e12, 1.3e13, 1.3e14, 1.4e15, 1.4e16, 1.6e17, 1.7e18, 2e19],
  "weaponOutput": [0.3, 1.5, 7.5, 38, 190, 940, 4700, 23000, 1.2e5, 5.9e5, 2.9e6, 1.5e7, 7.3e7, 3.7e8, 1.8e9, 9.2e9, 4.6e10, 2.3e11, 1.1e12, 5.7e12],
  "upgradeAt": [10, 25, 50, 100, 150, 200],
  "upgradeCostTimesBase": [20, 250, 10000, 1e7, 1e10, 1e13],
  "captainAt": 25,
  "captainCostTimesBase": 400,
  "captainMult": 1.25,
  "teamUps": [[0, 9], [1, 4], [2, 12], [3, 7], [5, 13], [6, 16], [8, 14], [10, 15], [11, 17], [13, 19]],
  "teamUpPercentPerUnit": 1,
  "teamUpCostTimesBase": 50,
  "bonkUpgradeCosts": [50, 500, 5000, 1e5, 5e6, 5e8, 5e11, 5e15],
  "armyUpgradeCosts": [10000, 1e6, 1e8, 1e10, 1e12, 1e14, 1e17, 1e20],
  "armyUpgradeMult": 1.2,
  "territoryHealth": [100, 520, 2800, 15000, 82000, 4.6e5, 2.7e6, 1.6e7, 9.3e7, 5.7e8, 3.5e9, 2.2e10, 1.4e11, 9.5e11, 6.4e12, 4.4e13, 3.1e14, 2.2e15, 1.6e16, 1.2e17, 9e17, 7e18, 5.5e19, 4.4e20, 3.6e21],
  "capitals": [3, 7, 11, 15, 19, 23, 24],
  "wallTimesHealth": 0.15,
  "siegeSeconds": 30,
  "siegeCampKeepPerMinute": 0.85,
  "normalTerritoryBonus": 0.08,
  "capitalBonus": 0.2,
  "medalScale": 7e7,
  "medalPower": 0.17,
  "medalBonus": 0.1,
  "dropSeconds": [180, 360],
  "startingOwned": [1]
}
```

You start with 1 rock owned, which is Guy himself. Weapon and territory lists count from 0 in the JSON, and each team-up is [older weapon, newer weapon it boosts].

**Weapons table**

| # | Weapon | Base cost | Might each |
|---|---|---|---|
| 1 | Rock | 10 | 0.3 |
| 2 | Stick | 72 | 1.5 |
| 3 | Brass Knuckles | 530 | 7.5 |
| 4 | Knife | 4.1K | 38 |
| 5 | Spear | 32K | 190 |
| 6 | Axe | 260K | 940 |
| 7 | Bow | 2.2M | 4.7K |
| 8 | Sword | 19M | 23K |
| 9 | War Elephant | 170M | 120K |
| 10 | Catapult | 1.5B | 590K |
| 11 | Cannon | 14B | 2.9M |
| 12 | Musket | 130B | 15M |
| 13 | Machine Gun | 1.3T | 73M |
| 14 | Tank | 13T | 370M |
| 15 | Battleship | 130T | 1.8B |
| 16 | Fighter Jet | 1.4Qa | 9.2B |
| 17 | Missile | 14Qa | 46B |
| 18 | Drone Swarm | 160Qa | 230B |
| 19 | Nuke | 1.7Qi | 1.1T |
| 20 | Giant Robot | 20Qi | 5.7T |

**Territory health by conquest order** (it depends on position, not on which country it is):

| Position | Health | Position | Health |
|---|---|---|---|
| 1 | 100 | 14 | 950B |
| 2 | 520 | 15 | 6.4T |
| 3 | 2.8K | 16 (capital) | 44T |
| 4 (capital) | 15K | 17 | 310T |
| 5 | 82K | 18 | 2.2Qa |
| 6 | 460K | 19 | 16Qa |
| 7 | 2.7M | 20 (capital) | 120Qa |
| 8 (capital) | 16M | 21 | 900Qa |
| 9 | 93M | 22 | 7Qi |
| 10 | 570M | 23 | 55Qi |
| 11 | 3.5B | 24 (capital) | 440Qi |
| 12 (capital) | 22B | 25 (capital) | 3.6Sx |
| 13 | 140B |  |  |

---

## 6. The 20 weapons

A weapon shows up in the shop once you own at least 1 of the one before it. The next two after that show as black silhouettes named "???". Hovering a silhouette gives a one-line hint and never the name.

Each weapon has 6 upgrades that double it. They unlock at **10, 25, 50, 100, 150 and 200 owned**, and cost the weapon's base cost times **20, 250, 10K, 10M, 10B and 10T**.

For each one below: captain, shop line, then the 6 upgrade names in order.

1. **Rock.** Captain: Gary. "It's a rock. It's free. It's yours."
   Slightly Bigger Rock / Pointy Side First / A Second Rock / Naming the Rock / Realizing You Can Throw It / Boulder Energy
2. **Stick.** Captain: Linda from Branch Management. "Rock's taller cousin."
   Less Bendy Stick / Stick With a Nail / Two Sticks / The Good Stick / Stick Insurance / Basically a Tree
3. **Brass Knuckles.** Captain: Tony Two Hands. "Jewelry with goals."
   Matching Pair / Knuckle Polish / Thumb Knuckle / Finger Workouts / Elbow Knuckles / Knuckles on the Knuckles
4. **Knife.** Captain: Chef Paulette. "Also great for sandwiches."
   Sharpen It / Hold the Other End / Butter Knife Amnesty / As Seen on TV / Knife Block / Extremely Julienned
5. **Spear.** Captain: Long John Longer. "A knife that respects personal space."
   Longer Spear / Even Longer Spear / Okay That's Too Long / Fold-Out Spear / Spear Rack / Can Reach the Moon (Almost)
6. **Axe.** Captain: Timber Tina. "Has never met a door it liked."
   Left-Handed Axes / Flannel Uniforms / Double-Sided Axe / Beard Requirement / Axe Me Later / Forest Is Nervous
7. **Bow.** Captain: Robin Hoodie. "Fight from way over there."
   String Included / Arrows That Go Straight / One Eye Closed / Two Eyes Closed / Arrow Subscription / Blot Out the Sun, Politely
8. **Sword.** Captain: Sir Loin. "For people who own a cape."
   Shiny Coating / Dramatic Unsheathing / Cape / Bigger Cape / Sword in a Stone, Removed / Named After Your Mom
9. **War Elephant.** Captain: Peanut (she is the elephant). "Four legs, no brakes."
   Elephant Snacks / Tiny Helmet / Elephant Never Forgets Its Orders / Mountain Crossing Boots / Armored Trunk / Elephant on an Elephant
   *Special, Trample:* every 2 minutes, a stampede takes 20% of the current normal territory's full health.
10. **Catapult.** Captain: Flingus Maximus. "Rocks, but with a degree in engineering."
    Heavier Rocks / Math / Launching a Piano / Seat Belts / Launching the Catapult / Next-Day Delivery
    *Special, Wall Breaker:* +1% damage to capital walls for each one owned, up to +50%.
11. **Cannon.** Captain: Boom Boom Brenda. "Loud mail."
    Earplugs / Facing It Forward / Two Cannonballs at Once / Glitter Rounds / Human Cannonball Program / The Big One
12. **Musket.** Captain: Colonel Reload. "One shot. Then a long, awkward pause."
    Aim First / Dry Socks / Faster Reloading / Slightly Less Smoke / Fancy Hats / Powdered Wigs of War
13. **Machine Gun.** Captain: Brr Bradley. "The awkward pause has been removed."
    More Bullets / Even More Bullets / Bullet Budget Approved / Cooling Fan / Cup Holder / Two Cup Holders
14. **Tank.** Captain: Sergeant Parallel Park. "Fits in any spot eventually."
    Turn Signals / Cup Holders, Again / Racing Stripe / Heated Seats / Tank Top Uniforms / Tank Carrying a Smaller Tank
15. **Battleship.** Captain: Admiral Bathtub. "Do not ask how it got to Mongolia."
    Water / Anchor Management / Extra Horn / Shuffleboard Deck / Wheels / Submarine Mode, On Purpose
    *Special, Cargo Hold:* supply crates are worth 1% more for each one owned, up to +50%.
16. **Fighter Jet.** Captain: Loop-de-Lou. "Arrives before the sound does."
    Sunglasses / Second Wing / Barrel Roll License / In-Flight Snacks / Sonic Boom Box / Upside Down the Whole Time
17. **Missile.** Captain: Miss Isle. "Knows where it is. Mostly."
    Return Address / Better Directions / Flame Decals / Missile With a Smaller Missile / Snooze Button / Autograph Program
18. **Drone Swarm.** Captain: Intern Kevin. "Kevin has the remote. Kevin has never been so happy."
    Fresh Batteries / Formation Flying / Formation That Spells HELLO / Drone Drones / Kevin Gets a Raise / Swarm of Swarms
    *Special, Pickup Crew:* unclaimed supply drops are collected for you after 8 seconds.
19. **Nuke.** Captain: Dr. Oops. "Please read the manual. Please."
    Read the Manual / Bigger Button / Cover for the Button / Remove the Cover / A Second Button / Sunscreen for Everyone
    *Special, Big Red Button:* instantly captures the current normal territory. 10 minute cooldown. Does nothing to capitals. Draw it as a cartoon poof cloud and a surprised map.
20. **Giant Robot.** Captain: BOLT-ON 3000. "Finally, a reasonable solution."
    Robot's Robot / Robot's Robot's Robot / Rocket Elbows / Learns to Love / Robot Holding a Rock / Full Circle

The last Giant Robot upgrade makes the robot hold a tiny rock on screen from then on.

**Buying:** 1, 10, 100, Max and "To next upgrade" buttons. Hold to keep buying. Each card shows owned, cost, how much might it adds, its share of total might, and a bar to the next unlock count.

---

## 7. Other upgrades

**Bonk upgrades** (bought in order):

| Name | Cost | Effect |
|---|---|---|
| Firm Grip | 50 | bonks are 2x stronger |
| Two-Handed Bonk | 500 | bonks are 2x stronger |
| Wrist Exercises | 5K | bonks are 2x stronger |
| Elbow Grease | 100K | each bonk also earns 1% of loot per second |
| Actual Grease | 5M | each bonk also earns 1% of loot per second |
| Bonk Coach | 500M | each bonk also earns 1% of loot per second |
| Theme Music | 500B | each bonk also earns 1% of loot per second |
| Bonk Heard Round the World | 5Qa | each bonk also earns 1% of loot per second |

**Army upgrades** (each gives 1.2x to everything, bought in order):

| Name | Cost |
|---|---|
| Snacks for Everyone | 10K |
| Matching T-Shirts | 1M |
| Motivational Poster | 100M |
| Nap Schedule | 10B |
| Dental Plan | 1T |
| Group Chat | 100T |
| Really Good Speech | 100Qa |
| Pizza Friday, Every Day | 100Qi |

**Team-ups** (unlock when you own 10 of both, cost 50 times the newer weapon's base cost, and give the newer weapon +1% for each older one owned):

| Name | Older weapon | Boosts |
|---|---|---|
| Ammo Supply | Rock | Catapult |
| Stick With a Pointy End | Stick | Spear |
| Pistol Whip Certification | Brass Knuckles | Machine Gun |
| Grew Up So Fast | Knife | Sword |
| Tree Removal Service | Axe | Tank |
| Bow and Really Big Arrow | Bow | Missile |
| Elephant Driving School | War Elephant | Battleship |
| Cannon With Wings | Cannon | Fighter Jet |
| Bring a Musket to a Drone Fight | Musket | Drone Swarm |
| Sergeant Robot | Tank | Giant Robot |

Upgrades sit in one row above the weapons, cheapest first. Affordable ones look lit up. Bought ones move to a "Collection" page, so people can reread the jokes.

---

## 8. The map

25 territories: 6 continents of 4, then Antarctica. The 4th in each continent is a **capital** (section 9). You conquer in order, starting with your home continent.

| Start | Bonus | Continent order |
|---|---|---|
| **Rome** | weapons cost 15% less | Europe, Africa, Asia, North America, South America, Oceania, Antarctica |
| **Mongolia** | 2x damage to territories and walls | Asia, Europe, Africa, Oceania, North America, South America, Antarctica |
| **Egypt** | 10% more loot | Africa, Europe, Asia, South America, North America, Oceania, Antarctica |

The first run starts in Rome with no choice shown, because choices before you understand the game are annoying. From the second run on, you pick a start each time you prestige.

Each normal territory gives +8% loot and each capital gives +20% for the rest of the run. Show the line below when it's captured.

- **Europe:** Italy ("You now own the good pasta.") / Belgium ("Gary took Belgium. Nobody asked Gary to.") / Norway ("Beautiful. Freezing. Yours.") / **France**, wall: The Baguette Barricade ("The wall was delicious.")
- **Africa:** Egypt ("The pyramids come with it. No returns.") / Kenya ("A giraffe looked at you. You feel judged.") / Madagascar ("The lemurs have accepted your terms.") / **South Africa**, wall: Table Mountain ("Not an actual table. You checked.")
- **Asia:** Mongolia ("So much sky. All yours.") / Thailand ("You came for land. You stayed for noodles.") / Japan ("The trains now arrive on time for you, personally.") / **China**, wall: The Really Great Wall ("It really was pretty great.")
- **North America:** Canada ("They held the door open for your army.") / Mexico ("Tacos secured. Morale at an all-time high.") / Jamaica ("The army has requested a beach day. Approved.") / **United States**, wall: The Drive-Thru Fortress ("You conquered it without leaving the car.")
- **South America:** Brazil ("You lost the soccer game but won the country.") / Peru ("An alpaca is now a lieutenant.") / Chile ("Long country. Took a while to walk.") / **Argentina**, wall: The Great Grill ("Medium rare victory.")
- **Oceania:** New Zealand ("The sheep outnumber you. Stay alert.") / Fiji ("Nobody wanted to leave. Lost 40 soldiers to hammocks.") / Tonga ("You were invited to dinner. You are full.") / **Australia**, wall: Everything Here Bites ("Even the wall bit someone.")
- **Antarctica:** final boss, **The Penguin Empire**, ruled by Emperor Gregory ("Gregory has surrendered. He would like his fish back.")

Draw the map as hand-drawn blobby shapes in SVG. It should read as Earth at a glance but look like a kid drew it from memory. Captured land gets scribbled in with your pen color and a small flag. The current target wiggles slightly and shows its health and time left.

---

## 9. Capitals

Normal territories fall by themselves as your army fights. A capital has a **wall** you have to break in **30 seconds**.

- Wall health is the position's health times **0.15**.
- During the fight, your loot per second and your bonks both damage the wall. A glowing weak spot moves around every 3 seconds, and hitting it does 5x bonk damage.
- **If your army can win without you, the fight starts and wins itself.** No babysitting. The one exception is the very first capital ever, around minute 2: always show that one as a short guided fight, because it teaches the system.
- If it can't, show a big "Siege!" button and an honest estimate: "Your army can do 74% alone. You'd need to bonk hard."
- **Losing costs nothing.** You go back to earning. Show how close you got.
- **Siege Camp:** while you're stuck at a capital, its wall loses 15% of its remaining health per minute, including while you're away. Show little stickmen chipping at it with spoons. This is what stops long stalls, so do not remove it.
- Each wall has its own look and one gag, such as the baguette wall getting bites taken out of it.

---

## 10. Captains

Own 25 of a weapon to unlock its captain, who costs 400 times that weapon's base cost.

- A captain makes the weapon 25% stronger and **buys that weapon for you**, whenever one costs 25% or less of your loot. This works offline too.
- Each captain has an on/off switch, plus one master switch.
- Captains have a doodle portrait and 3 short lines they sometimes say. Write these in the voices from section 6.
- This and Siege Camp are the most important features for casual players. In an early test without them, casual players took about 7 hours to finish Earth and sat at one capital for over 40 minutes. With them it's under 3 hours.

---

## 11. Supply drops

A crate on a parachute drifts across the page every **3 to 6 minutes** (random) and stays 15 seconds. Click it:

| Chance | Prize |
|---|---|
| 45% | **War Frenzy:** 7x loot for 45 seconds |
| 45% | **Loot crate:** the smaller of 15% of your loot or 10 minutes of income, plus 30 seconds of income |
| 10% | **Bonk Fever:** bonks are 20x for 10 seconds |

- First drop ever: exactly 90 seconds after the first captain unlocks, and always War Frenzy, so people learn to love them.
- One in 20 drops is a **goose** carrying the crate. It runs. Catching it takes 3 clicks and pays double.
- Drops never appear or expire while the tab is hidden.
- Keyboard: press C to claim.

---

## 12. Prestige: becoming a Legend

The button is called **"Retire as a Legend."** Guy walks into the sunset, and his kid picks up a rock.

- **Unlocks** when you'd earn at least 10 medals. In testing that's around the 19 minute mark.
- **Resets:** loot, weapons, upgrades, captains, territories.
- **Keeps:** medals, perks, achievements, stats, settings.
- Before confirming, show: medals you'd get, your new bonus, and how long this run took.
- Put a small **"Good time to retire"** star on the button when both are true: the medals would at least double your total, and you've beaten your record number of territories. That's the timing the tests used.
- The first prestige gets a proper 6 second scene that can be skipped. After that, 1 second.
- The kid is a new Guy with a number: Guy II, Guy III. Small random differences in hair and hat. Keep a **family wall** of portraits with one stat each.

**Perks** (bought with medals, permanent):

| Perk | Medals | What it does |
|---|---|---|
| Rock Collection | 3 | start each run with 25 rocks, 10 sticks and 10 brass knuckles |
| Family Business | 6 | 1.5x loot |
| Loyal Captains | 12 | every captain you have ever hired stays hired after you retire |
| Bigger Ladder | 20 | sieges last 10 seconds longer |
| Quartermaster | 35 | buys upgrades, team-ups and captains for you when they cost 25% or less of your loot. Has an off switch |
| Old Maps | 50 | start with the first 3 territories already taken |
| Parachute Discount | 80 | supply drops come 25% more often |
| Bulk Rocks Card | 120 | weapons cost 20% less |
| Famous Last Name | 250 | 2x loot |
| Older Maps | 600 | start with the first 7 territories (replaces Old Maps) |
| Statue of Guy | 2000 | 3x loot |
| Power Nap | 8 | army works for 8 hours while you are away. Not in the test model |
| Goose Whistle | 15 | supply drops stay 10 seconds longer. Not in the test model |
| Hibernate | 60 | army works for 24 hours while you are away. Not in the test model |

Draw perks as doodles on a corkboard joined with string. Everything is visible from the start, so there's always something to save for.

---

## 13. Saving and time away

**Saving**
- Autosave every 15 seconds, on every prestige, and when the tab is hidden or closed.
- Use `localStorage`. Keep the last 3 good saves plus one from the last prestige. If a save won't load, try the next one and tell the player. **Never overwrite a save that failed to load.**
- Every save has a version number, and `migrate()` upgrades old ones. Add a test that loads a saved file from each earlier version. Start with v1.
- Settings: copy a backup code, paste one to restore, see saves with dates. Restoring asks first and keeps the current one as a backup.
- After the first prestige, gently suggest copying a backup code once.
- If storage is blocked, say so clearly at the top.

**Time away**
- Your army keeps earning at 100% for up to **4 hours**. Perks raise that to 8, then 24.
- Run the same `tick()` in at most 3,600 steps, so captains keep buying and territories keep falling. Capitals fall if the army can win alone.
- No supply drops, rebellions or alien attacks while away. Nothing bad ever happens offline.
- If the computer's clock went backwards, treat time away as zero.
- Coming back after 1+ minute shows a **War Report**: time away, loot, territories, purchases, and 2 or 3 generated lines like "Gary bought 41 rocks. He says they were on sale."

---

## 14. What appears when

Nothing here is visible or hinted at before it unlocks, except the "???" silhouettes. Each unlock gets one short note taped to the page, one sentence long, that goes away when used.

| When | What appears |
|---|---|
| Start | Guy, a rock, "Bonk." No numbers |
| 1st bonk | the loot counter |
| 10 loot | "Recruit" and the Rock card |
| First Stick | silhouettes and loot per second |
| First upgrade available | the upgrade row |
| 1st territory falls | the map. The page visibly unfolds to make room |
| First 25 of a weapon | captains |
| 4th territory reached | the first capital fight |
| 90s after first captain | the first supply drop |
| 10 medals available | Retire as a Legend |
| After first prestige | perks, choosing a start, the family wall, buy 100 and Max |
| All of Earth | the Telescope |

---

## 15. Look and feel

**Idea:** the back page of a school notebook during a boring class.

- **Paper:** white `#fdfdfb`, pale blue lines `#c9dcf2`, one red margin line `#e8a0a0`, faint pencil smudges.
- **Ink:** ballpoint blue `#1f3fae` for you, red pen `#d3222a` for enemies, pencil gray `#55565a` for text, highlighter yellow `#ffe94a` for "you can afford this", green pen `#1d8a4e` for gains only.
- **Lines wobble a little.** Redraw doodles with slightly different wobble about 4 times a second, like a flipbook. Turn it off for reduced motion.
- **Font:** Patrick Hand for almost everything. Numbers in the shop use tabular spacing so they don't jitter. Body text is at least 15px.
- **Dark mode:** a chalkboard. Same drawings in chalk colors on dark green-gray.

**The battlefield** is the canvas and the star of the show:
- Guy is always in front. Behind him stand your troops, holding their real weapons.
- One figure per unit up to 20, then one figure stands for more. Never draw over 150 figures. Rows go back in space and get lighter.
- Your newest weapon type stands nearest the front, so buying one always changes the picture.
- The enemy side matches the current country with silly defenders: croissant shields, a very calm moose, a lifeguard.
- Bonking: Guy swings with squash and stretch, a hand-lettered BONK, THWACK or BOP, stars, and a number floating up. It must feel great within 50 milliseconds. Spend real time on this.
- As the army grows, the camera slowly pulls back: one guy, then a squad, a crowd, a sea of little hats.

**Layout, wide screens:** battlefield left (about 45%), map under it, shop on the right. Loot and might stay big at the top. The news ticker runs along the bottom.
**Phones:** battlefield on top (about 35% of the height), then tabs: Army, Map, Legends, More. The bonk area is the whole battlefield.

**Controls:** click or tap to bonk, Space also works, holding bonks 5 times a second. Count at most 15 bonks a second. Everything is reachable by keyboard, has a visible focus ring, and buttons are at least 44px on phones.

**Sound:** made in code with Web Audio. A woody bonk with random pitch, pencil scratches for buying, a paper rustle for the map, a kazoo fanfare for capitals, a goose. Quiet by default, separate sound and music sliders, one mute button. Music is optional and comes last.

---

## 16. News ticker

A headline scrolls by every 12 seconds or so. Choose from lines whose condition is true, and don't repeat any of the last 10. Clicking one skips it. Write at least 80 for Earth. Here are 24 to set the voice:

- Start: "Local man finds rock." / "Man with rock says he has 'big plans.'" / "Neighbors describe man as 'holding a rock.'"
- Rocks 50+: "Rock prices up 400%. Geologists thrilled, confused." / "Riverbed reported empty."
- Sticks 25+: "Dogs across the nation file formal complaint about stick shortage."
- Knife: "Army's sandwiches now 'extremely even.'"
- Elephant: "Elephant promoted over qualified candidate. 'She has presence,' says general."
- Catapult: "Piano missing. Second piano missing."
- Musket: "Battle paused 40 seconds for reloading. Both sides made small talk."
- Tank: "Tank takes two parking spots, plus the building."
- Battleship: "Battleship spotted in Mongolia. Nobody willing to discuss it."
- Drones: "Intern Kevin 'thriving.'"
- Nuke: "Scientists confirm button is 'very red.'"
- Robot: "Giant robot asks what friendship is. Meeting scheduled."
- Belgium: "Belgium wakes up, notices Gary."
- France: "Baguette wall falls. Birds arrive within minutes."
- Australia: "Army reports it is fine. Army is covered in spiders."
- After a lost siege: "Wall 1, Army 0. Army says it 'wasn't really trying.'"
- After prestige: "Legend retires. Son found holding rock. 'Oh no,' says everyone."
- Bonks 10,000+: "Doctors study man's elbow. 'It should not do that.'"
- Rare: "This headline intentionally left blank." / "Weather: yes."
- Hint, late Earth: "Astronomers notice something waving back."

---

## 17. Stats and settings

**Stats page:** total bonks, play time, loot this run and ever, best might, fastest Earth, territories ever taken, sieges won and lost, geese caught, medals, prestiges, and a "might by weapon" bar chart.

**Settings:** sound, music, number style, reduced motion, screen shake, bonk words on/off, dark mode, auto-siege, backup codes, and "Erase everything" (type ERASE to confirm, and still keep one backup).

---

## 18. Phase 4 systems

Every new bonus here speeds the game up, and that's expected. In testing, achievements and challenge rewards took the active player from about 1.8 hours to about 1.4. After adding each one, run the simulator and check it against the Phase 4 row in section 21.

**Achievements (60).** Each gives +1% loot, called **Morale**, shown as a banner whose stick army cheers harder as it fills. Mix easy, silly and hard. 10 are secret, shown as "???" with a hint. Examples: Geologist (100 rocks), Actual Quarry (200 rocks), Gary's Big Day (take Belgium), No Hands (win a capital without bonking), Down to the Wire (win with under 1 second left), Goose Chase (catch 1), Goose Enthusiast (catch 25), Speedrun (reach Antarctica in the first 6 minutes of a run), Cold Feet (beat Antarctica), Balanced Diet (own 25 of all 20 weapons), Read the Manual (open every weapon card), Go Outside (come back after 8 hours).

**Challenges (6).** They unlock after 3 prestiges. Each is a special run with a rule and a goal. You can leave any time and get your normal run back. Tune each goal with the simulator so the active player needs 8 to 15 minutes at the point it unlocks.

| Challenge | Rule | Permanent reward |
|---|---|---|
| Rock Bottom | only rocks and rock upgrades | captains buy 10 at a time |
| Budget Cuts | weapon prices grow 1.20x each instead of 1.15x | weapons cost 10% less |
| Pacifist-ish | no bonking at all | auto-bonk, 2 a second |
| No Captains | captains are on strike | the first 5 captains are hired free at the start of every run |
| Speed Bump | walls are 3x tougher, no Siege Camp | auto-siege also uses your bonk upgrades |
| Goose Government | every drop is a goose | auto-retire, with rules you set |

**Rebellions.** Unlock after the 5th capital in one run. An **Unrest** bar rises when you capture quickly (+8 each) and when you use the Nuke (+25), and falls 5 a minute. At 100, one random conquered country puts up tiny protest signs and its bonus pauses. You choose:
- **Crush it:** a 15 second bonk fight. Win and you get 5 minutes of loot.
- **Bribe it:** costs 2 minutes of loot, and unrest drops to 0. They get a pizza party.
- **Ignore it:** it ends on its own after 5 minutes. No other penalty.

Never more than one at a time, never offline, and never a chain reaction. It should be a funny interruption and never a chore.

---

## 19. Phase 5: the Telescope and the solar system

**The reveal.** Beating Emperor Gregory gives you the **Telescope**. Buying it is free. Then, in one unbroken shot of about 10 seconds: the camera pulls up from the battlefield, past the map, the page edges appear, the notebook page folds into a small paper ball, and it's a planet. Black construction paper, chalk stars. Something out there waves back. A lone stickman floats in, holding a space rock. One button: "Bonk (in space)."

This is the best moment in the game. It can be skipped and replayed.

**What carries over:** Earth becomes a small dot in the corner that runs itself. Click it to visit and look around. Achievements, stats, the family wall and settings stay. The solar system has its own loot, weapons, medals (**Moon Medals**) and perks, all starting from zero, and the numbers below already account for that. Reuse Earth's perk effects and costs with space names, and add one called Auto-Defend for 5 medals.

```json
{
  "costGrowth": 1.15,
  "weaponBaseCost": [10, 51, 320, 2500, 22000, 2.2e5, 2.5e6, 3.1e7, 4.4e8, 6.6e9],
  "weaponOutput": [0.2, 0.8, 3.2, 13, 51, 200, 820, 3300, 13000, 52000],
  "upgradeAt": [10, 25, 50, 100, 150, 200],
  "upgradeCostTimesBase": [20, 250, 10000, 1e7, 1e10, 1e13],
  "captainAt": 25,
  "captainCostTimesBase": 400,
  "captainMult": 1.25,
  "teamUps": [[0, 4], [1, 5], [2, 6], [3, 7], [5, 8], [6, 9]],
  "teamUpPercentPerUnit": 1,
  "teamUpCostTimesBase": 50,
  "bonkUpgradeCosts": [50, 500, 5000, 1e5, 5e6, 5e8, 5e11, 5e15],
  "armyUpgradeCosts": [10000, 1e6, 1e8, 1e10, 1e12, 1e14, 1e17, 1e20],
  "armyUpgradeMult": 1.2,
  "territoryHealth": [60, 290, 1600, 9800, 70000, 5.7e5, 5.2e6, 5.5e7, 6.6e8, 9.1e9, 1.4e11, 2.5e12],
  "capitals": [3, 7, 11],
  "wallTimesHealth": 0.25,
  "siegeSeconds": 30,
  "siegeCampKeepPerMinute": 0.85,
  "normalTerritoryBonus": 0.08,
  "capitalBonus": 0.2,
  "medalScale": 6.7e5,
  "medalPower": 0.29,
  "medalBonus": 0.1,
  "dropSeconds": [180, 360],
  "startingOwned": [1]
}
```

**10 weapons:** Space Rock / Laser Pointer / Ray Gun / Jetpack Trooper / Laser Ship / Moon Cannon / Asteroid Slingshot / Tractor Beam Truck / Plasma Carrier / Planet Cracker. Give each a captain, a shop line and 6 upgrade names in the same voice. BOLT-ON 3000 returns as a captain. So does Kevin.

**12 worlds:** the Moon, the Space Station, Mercury, **Venus** (capital), Mars, the Asteroid Belt, Ceres, **Jupiter** (capital), Saturn's Rings, Uranus, Neptune, **Pluto** (final boss, still angry about being demoted).

**The new rule: the aliens fight back.** They're the **Blorbs**: round, polite and very disappointed in you.
- After the first capital, every 5 to 8 minutes of active play, Blorbs land on your most recently taken normal world. You get a 60 second warning.
- You pick a **stance** at any time: *Attack* (+25% conquest, weak defense), *Defend* (blocks landings, 25% less conquest), *Loot* (+25% loot, 25% less conquest).
- If they land, that world's bonus pauses until you take it back, which costs 25% of its health. You can never lose a capital, and you can never lose more than one world at a time.
- The Auto-Defend perk switches you to Defend when a landing is coming, then switches back.
- Nothing happens offline.

---

## 20. Later levels (do not build yet, but don't block them)

The engine should run these by adding a data file and one rule module each. **Each level should take less time than the one before.** Keep the solar numbers and raise all weapon output by the amount shown.

| Level | Output | New rule | Weapons to riff on | Final boss |
|---|---|---|---|---|
| **Galaxy** | 1.2x | captured species join you, each with a bonus, plus a small research tree | death ray, clone vats, black hole net, star-powered slingshot | a very old, very tired space whale |
| **Universe** | 1.4x | collect relics that change how weapons work, and equip 3 at a time | gravity hammer, time bomb (arrives early), nebula vacuum | The Landlord, who says you owe rent |
| **Multiverse** | 1.6x | your own past runs come back as enemy armies, using your real saved stats | plot hole, copy-paste gun, the Eraser, the Pencil | Guy, the first one, with the original rock |

**Ending:** you win and find out who has been drawing all this. Choose: **rule** the notebook (endless mode), **free** it (credits, and everyone gets the day off), or **turn the page** (start over with a permanent bonus and a new pen color).

---

## 21. The simulator and pacing tests

`npm run sim` plays the real engine with fake players. This is how we know the game isn't boring. Build it in Phase 1, before the UI.

**The buyer:** list everything that can be bought. Pick the one with the lowest `(time until affordable) + (cost / might it adds)`. Buy it when affordable. Retire when the "good time to retire" rule in section 12 is true. Buy perks as soon as they're affordable, in table order.

| Player | Bonks | Catches drops | Looks at the shop |
|---|---|---|---|
| **Active** | 5/s for 5 minutes, then 1/s, 6/s in sieges | 80% | all the time |
| **Casual** | 3/s for 3 minutes, then none, 4/s in sieges | 35% | every 45 seconds, up to 15 purchases |
| **Check-in** | 2/s for 2 minutes, then none | 5% | every 30 minutes, up to 60 purchases |

Between looks, only captains and the Quartermaster perk can buy.

**Reference results** from the test model (average over several random seeds, with no start bonus, and not counting the weapon specials or anything in Phase 4, which make it a bit faster):

| Level | Active | Casual | Check-in | First prestige (active) |
|---|---|---|---|---|
| Earth | 2.1 h | 2.7 h | 4.4 h | 19 min |
| Solar system | 1.0 h | 1.2 h | 1.6 h | 13 min |
| Galaxy* | 0.9 h | 1.1 h | 2.1 h | 12 min |
| Universe* | 0.8 h | 0.9 h | 2.0 h | 10 min |
| Multiverse* | 0.7 h | 0.8 h | 1.9 h | 10 min |
| **Total** | **5.4 h** | **6.8 h** | **12.0 h** | |

*These use the solar numbers with faster output. Their special rules are not in the model, so treat them as rough.

One sample active run-through of Earth:

| Run | Minutes | Medal bonus | Territories | Best weapon |
|---|---|---|---|---|
| 1 | 21 | 1.0x | 8 | Sword |
| 2 | 8 | 2.0x | 9 | Sword |
| 3 | 9 | 3.0x | 11 | Catapult |
| 4 | 8 | 5.0x | 13 | Cannon |
| 5 | 10 | 9.0x | 15 | Machine Gun |
| 6 | 18 | 17.0x | 17 | Battleship |
| 7 | 17 | 33.0x | 20 | Fighter Jet |
| 8 | 9 | 65.1x | 21 | Drone Swarm |
| 9 | 11 | 129.2x | 24 | Giant Robot |
| 10 | 7 | 257.8x | 25 | Giant Robot |

In that first run, each weapon was first bought at about: Rock 0.2 min, Stick 0.3 min, Brass Knuckles 1.4 min, Knife 3.3 min, Spear 6.8 min, Axe 10.4 min, Bow 16.3 min, Sword 21 min.

**These must pass** in `npm test`, using the average of 5 seeds, starting from Rome:

| Check on Earth | Active | Casual | Check-in |
|---|---|---|---|
| Conquers all 25 territories | yes | yes | yes |
| Total time, Phases 1 to 3 | 1.5 to 2.5 h | 2.0 to 3.3 h | 3.3 to 5.5 h |
| Total time, once Phase 4 bonuses are in | 1.1 to 2.5 h | 1.6 to 3.3 h | 2.8 to 5.5 h |
| Number of runs | 8 to 12 | 8 to 12 | 8 to 12 |
| First prestige | 14 to 25 min | 15 to 30 min | under 35 min |
| Longest time stuck at one capital | 10 min | 10 min | 20 min |
| Longest gap between purchases, after the first minute | 2.5 min | 2.5 min | one check-in |

Also check: every run takes more territories than the one before, the three starts finish within 10% of each other on average, and for Active and Casual players each level's total time is shorter than the level before it. (Check-in players only act every 30 minutes, so their later levels all land around 2 hours.)

If a result is off, first look for a bug in the formulas. Only then touch the numbers. The model behind these results is simplified, so small differences are normal, and real people will be slower than the active player.

---

## 22. Build order

**Phase 1: the engine.** Sections 3, 4, 5, 7, 9 to 13 and 21, plus the start bonuses from section 8. No art. A plain page with buttons and numbers is fine.
*Done when:* tests pass, the simulator matches section 21, saves survive a refresh, and a broken save falls back to a backup.

**Phase 2: the real game.** Sections 6 to 8, 14, 15 and 17, with sound.
Add the five weapon specials here and re-run the simulator. If pacing drifts, weaken the special and leave the base numbers alone.
*Done when:* a new player can go from the first bonk to the first prestige with no instructions. Check it yourself in a real browser at 360, 768 and 1366 wide, look at screenshots, and fix what looks bad. It runs at 60fps with 150 figures. `npm run build` gives one file that works when double-clicked.

**Phase 3: juice.** Section 16, captain lines, wall gags, the prestige scene, the family wall, the goose, the 20 weapon drawings polished, dark mode.
*Done when:* every weapon and capital looks different, and bonking feels good with the sound off.

**Phase 4: depth.** Section 18.
*Done when:* pacing still passes with everything on, and each challenge takes the active player 8 to 15 minutes.

**Phase 5: space.** Section 19.
*Done when:* the zoom-out gets a "whoa", old saves carry over, and the solar system passes its own pacing tests.

If something has to be cut, cut from the bottom of a phase's list. Never cut saving, offline time, captains, Siege Camp or the simulator.

---

## 23. Common mistakes to avoid

- Building all five levels at once. One great level beats five thin ones.
- Putting numbers in the UI code.
- Showing every tab at the start.
- Rebuilding the whole shop 60 times a second. It makes phones hot and breaks clicking.
- Buttons that move while someone is clicking them. New shop items go at the end, never under the cursor.
- Tooltips that say "increases power." Say "Rocks hit 2x harder: 4.2K to 8.4K might."
- Browser `alert()` and `confirm()` popups. Build dialogs into the page.
- Making the last hour a grind to seem longer.
- Saying something works without running it.
