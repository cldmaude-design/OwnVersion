# Stage 32: the late game (Star Colonies)

Branch `claude/stage-32-late-game`, built on `claude/project-thread-zv0yy7` (stages 29 to 31), which is built on `fffe416` (stages 26 to 28, live).
This is Part 2 of `STAGE-31-PLAN.md`, built behind `on(32)`. `CFG.lightStage` defaults to 32; `AEROCHAT_LIGHT_STAGE=31` switches all of it off.
**Not live.** `tools/send-labs-and-citizens-live.bat` now downloads this branch and sends stages 29 to 32 together.

## What it does

### 1. Every business makes a material
| Business | Material |
|---|---|
| Shipwright (and Mining Company) | 🔨 Alloy |
| Lab Supply | 🔮 Cores |
| Cantina | 🎁 Luxuries |
| Trading Post | 📜 Contracts |

- At payday (`mkTake`) a business makes 1 for every 100 Money it took in that day (`matPer32`), and at least its level. It makes none on a day when it takes in nothing (a fallen colony). Below Thriving it takes in 60%, so it also makes 60%.
- **The owner keeps 60%** of it (`matOwn32`).
- **Every shareholder gets a part on top**, along the stage 31 perk line (`stakePerk31` × `matPart32` = 1): 4% at 2,000 Money of shares, 20% at 10,000, 50% at 25,000 and 75% from 50,000. It uses the shares held all day, at the day's average price, like the cut.
- **A quarter of a shareholder's Money cut is paid in the material instead** (`matSwap32`). The daily dividend (`bizYield`) is unchanged.
- Materials are player resources (`p.res`) marked `mat: true` in `RES`. `RES_KEYS` stays the old list, so storage caps, starting resources and other loops over resources are unchanged.
- **They can't be bought at the Galaxy Market, traded between players, used in contracts or stolen in raids** (raids only steal what each faction lists). So the only way to get a material you don't make is to back a business that makes it.
- **Raids:** materials are held by the player, not the colony, so nothing is lost when a colony falls. The colony's business makes nothing until somebody lives there again, as before.

### 2. Building levels 6 to 10
- Only in a Thriving colony or better. The top level is `top32` = 10 (`buildTop()`).
- Each level costs what the old formula gives for that level (Money, metal and the rest, Crystal and Quantum Fragments) **plus 10 × (level − 5) of each material on the building's list** (`LATE_MAT`, two or three kinds). Level 6 of an Energy Generator needs 10 Alloy and 10 Cores; level 10 needs 50 of each.
- Build time: the time of level 5 (`topTime32` = 1).
- **Upkeep:** 50 Money a day for every level above 5 (`upkeep32`), paid at the Exchange's daily settle (`upkeepDay`). If the player can't pay all of it, nothing is taken and those buildings work at level 5 (`b.lapse`, read by `levelOf`) until a payday that is paid. The player gets a message both times.
- **Raids:** a level above 5 counts half toward raid strength (`devTop32`, in `devOf`), so big colonies don't get much harder raids from the late levels.
- The bots' build plan still stops at level 5. Levels above 5 only come after the plan, when the bot has the materials and keeps 3 days of upkeep.

### 3. A Wonder for each planet type
One per colony, in a Thriving colony or better, for 30,000 Money and 60 of each material (`wonder32`). It takes 3 days (`wonderHours32`) and doesn't use a builder. From the moment it is done (split exactly in `settle()`) the colony gets 10% more Money (`wonderMoney32`) and:

| Planet | Wonder | Bonus |
|---|---|---|
| Lush | Hanging Gardens | 25% more room for colonists |
| Crystal | Prism Spire | 30% more Crystal, 20% more Science |
| Ocean | Tide Engine | 30% more Energy and Minerals |
| Desert | Sun Forge | 30% more Metal and Titanium |
| Frozen | Deep Ice Observatory | 30% more Science and Quantum Fragments |
| Volcanic | Magma Foundry | 30% more Titanium and Energy |
| Mysterious | Beacon of the Ancients | 50% more Alien Tech, 20% more Science |

### 4. Ship levels 6 and 7
Warships and Cargo Ships (`LATE_SHIPS`: Defender, Interceptor, Flame Corvette, Lance Frigate, Shield Tender, Star Cruiser, Cargo Ship) go up to level 7 (`shipTop32`). Each level above 5 costs the usual upgrade plus 30 Alloy and 20 Cores × (level − 5) (`shipMat32`); the Shipwright perk takes nothing off the materials. Other ships stop at 5 and say so.

Note: the plan said "a fourth and fifth upgrade level". Ships already go from level 1 to 5, so I read it as two more levels above the current top.

## On the page
- A building at level 5 or more shows the next level's button with its cost and time from the server (`b.up`, `b.upMs`). "Max level ✨" shows only at level 10. A building on unpaid upkeep says so.
- The building pane has a box with the colony's upkeep and its Wonder: what it gives, its cost and a Build button, or how long until it is ready.
- A ship below its top shows the cost with materials (`s.up`, `s.top`).
- The "Where your Money works" box explains materials. A business you hold shares in shows the material part of your cut. Each material has a tooltip. Materials are left out of the trade screen.
- What's new: `late32-1` on top. Its `at` is 2026-12-19 10:00 UTC: if it goes live much later, set it to the time it goes live.

## Simulator (tools/hybrid-sim.js, 40 galaxies, 28 days, same seed; stage 31 before, stage 32 after)
Averages per player on day 28. Levels = all building levels together. Raids lost = lost outright.

| Line-up | Stage | Money in stock | Money a day | Building levels | Levels above 5 | Raids lost |
|---|---|---|---|---|---|---|
| usual mix | 31 | 25,958 | 4,251 | 504.8 | 0 | 5.0% |
| usual mix | 32 | 25,981 | 4,422 | 506.7 | 21.5 | 5.5% |
| advanced (`SMART_PREP=1`) | 31 | 25,550 | 4,342 | 515.1 | 0 | 4.4% |
| advanced (`SMART_PREP=1`) | 32 | 24,664 | 4,486 | 513.3 | 23.4 | 4.7% |
| 6 casual players | 31 | 18,294 | 2,048 | 364.6 | 0 | 8.1% |
| 6 casual players | 32 | 16,712 | 1,977 | 363.6 | 1.0 | 7.8% |

- Money a day is 3 to 4% higher for the usual mix and advanced players (the late levels and Wonders make more), and 3.5% lower for casual players. Raids lost moved by half a point or less. Building levels up to 5 are the same.
- Casual players hold 9% less Money in stock. They spend it on Wonders (about 0.1 each by day 28) and get a quarter of their stake cut in materials. They barely reach the late levels (1 level above 5 against 21 to 23), because those need a Thriving colony, materials and Money for upkeep. So the late game is mostly for strong players, as intended, and it doesn't take anything from casual players' building.
- Nobody stops paying upkeep in the sim (the bots keep 3 days of it).
- Materials in stock on day 28 (usual mix): about 320 Alloy, 270 Cores, 450 Luxuries and 270 Contracts. Shareholders got about 85 materials from stakes over 28 days, casual players about 55.
- Wonders: only 0.1 to 0.2 are started per player by day 28, because they need all four materials and most players make two or three kinds. Ship levels above 5: none in the sim, because the bots don't take ships past level 3 (they never did). Both are left for real players; watch them after go-live.
- Sim changes: the derive memo also watches `b.lapse` and `col.wonder.on`. Bots open the kind of business that fewest others run, back the kinds whose material they have least of, climb past level 5 after their plan, start Wonders, and take warships and Cargo Ships past level 5 only from level 5. There is a new "Late game" table. `tools/sim-sum.js` prints the summary above from `--json` files.
- **Stage 31 is unchanged:** the old sim with the old civ.js and the new sim with the new civ.js at `--stage 31` give identical output (6 galaxies, 14 days). `--verify --runs 2 --stage 32`: 2 of 2.

## Tests
- `tests/civ-late-test.js` (42 checks, in `run.js` node and quick).
- `civ-stakes-test` finds its What's new note by id. `civ-choices-test` counts the late-game uses of the materials. `civ-stage-test` passes because the materials are left out of the rule book below stage 32.
- Run in the cloud: `node tests/run.js node` 49 of 49; with `AEROCHAT_LIGHT_STAGE=31` 28 of 28. `ui-choices-test` and `ui-stage-test` also passed. Not run: the other Electron screen tests.

## Ideas for later
- Let a Wonder or the late levels be seen by visitors (a Wonder sprite).
- A material market between players, once the share-backing loop has been seen in real play.
- Tune `matPer32`, `upkeep32` and `wonder32` from live numbers.
