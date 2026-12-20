# The Hybrid build: the light update for the live Frutiger Aero game

**You are on `claude/aero-stage9`: Hybrid plus stage 9 (expeditions), see `NEXT-BUILD-HANDOFF.md`. The text below describes Hybrid itself.**

Branch `claude/aero-ultralight`, cut from `aerochat` at `6dfbc0d`, with Live's contracts fix (`9245e5a`) merged in. **Set to stage 8: stages 1 to 8 are complete and go live together (owner's decision, 2026-12-16). Not installed, not live.**
`aerochat` = the live game, `aerochat-legacy` = the test build. Don't touch or push to either for this work. Merging and installing need the owner's yes.
The live game stays light Frutiger Aero: planned fixes, clipping and art fixes, a few ideas from the test build.
**The balance fixes are on `claude/aero-balance-fixes`, cut from this branch at `b494141`: see "Balance" below.**
**To go live: follow `GO-LIVE.md`.** Stage 8 (war economy) is described in `NEXT-BUILD-HANDOFF.md`; most of the text below is about stages 1 to 7.
**Not part of this build:** the glassing and the old galaxy (`OLD-GALAXY-HANDOFF.md`, leave it alone).

## Stage 26: the rest of Hybrid (2026-12-19, branch `claude/hybrid-port`, NOT live)
Cut from the live build (`claude/explore-pacing` at `fa9b6f9`, stage 25). `CFG.lightStage` is 26 there. **Lowering it to 25 gives exactly today's live game** (sim hash check: same md5 at stage 25 for live `civ.js` and this one, regular:1 and casual:3).
Stages 9 and 10 keep their own `on(9)` / `on(10)` switches, but `CFG.lateStages` makes them wait for lightStage 26 (`stagesOff` is now empty). The page learns the same through `CFG.light.off`.

| Piece | From | What it does | Dials |
|---|---|---|---|
| Research labs (rest of 25B) | `claude/research-month` 8adcc0b | Tier 4 / 5 cost 1,200 / 8,000 Science; tier 5 takes 50 h without labs (40 h at stage 25); deep research 9,000 Science and 30% fewer rares; every Research Lab level anywhere makes research 1.5% faster, up to 60% | `techScience25`, `techMins26`, `deepScience25`, `deepRare25`, `labSpeed`, `labSpeedMax` |
| The long climb | `claude/aero-pacing` d32a7cd (building part only) | Building levels 3, 4, 5 take 4, 35 and 60 times as long. A level that raiders knocked down goes back up at the old speed (`b.top`, `againMs` on the page). Its research and exploring parts were already replaced by stage 25 | `lateBuild` |
| Stage 9 | `claude/aero-stage9` 3a902e4 | Signals on the Star Map, expeditions with choices, the welcome-back card | `signals`, `exp*`, `recapHours` |
| Stage 10 | `claude/aero-stage10` 3126fb9, e551e73 | Supply orders, the discovery museum, feasts, colonists who can starve | `order*`, `find*`, `feast*`, `hunger*`, `starve*` |

Choices made while porting (defaults that keep what later stages built; ask Joey if any should change):
- **Meals:** stage 24's meals stay (0.3 Food an hour × the colony tier, +15%). Stage 10's own numbers (1 an hour, +10%) were for stage 8 and are left out. Starving, warnings, the last Food being eaten and feasts are in.
- **Crops:** all nine stay. Stage 10 retired Moonberries, Kelp and Starfruit, but Moonberries are a Science source (stage 26 needs more Science) and ocean colonies grow Kelp (stage 24). Every crop gets a job line on its card (`CROP_JOB`); `CROP_OLD` is empty.
- **Names that clashed with later stages:** stage 10's `ORDERS` is `SUPPLY_ASKS`, its `ordersView` is `suppliesView`, its card is `.cv-supply` (stage 11 has `ORDERS`, `ordersView`, `.cv-orders`). Stage 9's expedition log is `p.expTrips` (`p.trips` counts exploring trips since stage 20). The museum's 🏛 uses the temple icon live already has.
- **Research descriptions:** stage 9 adds a sentence about expeditions to Scanners, Thrusters, Discovery, Detection and Survey instead of replacing stage 24's text.
- **Expedition rewards** are stage 9's first numbers (made for a stage 8 economy, e.g. 140 Metal for ★). Small next to a day-14 stockpile: check after real play.

Sim, 80 galaxies, 28 days, stage 25 (live) / stage 26. The bots don't send expeditions, fill orders or throw feasts.
| | Regular, alone | Three casual |
|---|---|---|
| Building levels, day 28 (median) | 518 / 468 | 484 / 352 |
| Raids won, all 28 days | 88 / 93% | 85 / 91% |
| Science held, day 28 (median) | 156k / 17k | 100k / 33k |
| Research tree (30) done, median day | 24 / 23 | 27 / not by 28 (29 of 30) |
| Food stockpile empty on a visit | 0 / 0% | 3 / 3% |

Play styles (60 galaxies, raids won in weeks 3 and 4, building levels day 28), none = `UNSKILLED=1`, advanced = `SMART_PREP=1 SMART_SUPPLY=1`:
| | none | some | advanced |
|---|---|---|---|
| Regular, stage 25 | 74%, 292 | 85%, 518 | 88%, 513 |
| Regular, stage 26 | 86%, 261 | 91%, 468 | 93%, 433 |
| Casual, stage 25 | 75%, 274 | 82%, 484 | 84%, 503 |
| Casual, stage 26 | 81%, 228 | 90%, 352 | 91%, 353 |
- Slower top levels mean weaker raids (raid strength grows with levels squared), so raids got easier by 5 to 8 points. `raidSq24` was NOT retuned: that changes how the game plays, so it waits for Joey.
- Casual players lose about a quarter of their building levels by day 28; regular ones about a tenth.
- The skill gap shrank: unskilled players gain the most.
- `--verify --runs 3 --stage 26`: fast and slow sims are identical (the sim now wakes for signals, expedition waits and hourly meals).

Tests: `civ-research25-test` (17), `civ-climb-test` (9), `civ-exp-test` (56), `civ-orders-test` (58), `civ-stage-test` (35, stage 26 rules); `run.js node` 43/43. Screen tests (`ui-exp-test`, `ui-orders-test` and the rest) were NOT run: the cloud session had no Electron. `ui-climb-test` was not ported.

## Where we are (2026-12-16, eighth chat)
- **The plan (owner's decision):** finish every stage on this branch first, then go live **once** with all of Hybrid. The stages are now the build order.
- **Done:** all ten fixes' rules and screens, the stage switch. Stages 1 to 7 finished. Tutorial steps: 2, 3, 5 (industry) and 6 (pet, Emergency Shield) in Survival, 4 in Farming (wilting) and in Mining & collecting (overflow), 5 in Research (pairs), 6 in Ships & exploring (repair), 7 in The Hub (galaxy projects).
  All 36 test files pass at stage 8. Also fixed: the card of the research in progress slid out of its column (an old bug, in the live game too).
- **Next:** going live (`GO-LIVE.md`), only after the owner says yes. Live's contracts fix is merged and tested. Galaxy 2.0 changed on 2026-12-17: now a full reset that only the admin can start, with no refund. That version is not built yet (see "Galaxy 2.0" below).
- **Tutorial lines:** a step in `CHAPTERS` (`civ-ui.js`) with `stage: 4` only shows from stage 4 on. `tour(chapter)` in `ui-light-test` and `ui-stage-test` walks a chapter and returns its steps:
  update the step counts there, and open the chapter's tab first (`colonyTab`), because the tour skips "click the tab" steps (they are in the count, not in the list).
- **Look at on the PC:** the tutorial's ◀ Back button shows no arrow in the cloud screenshots (`li-13-tutorial.png`). Maybe only a missing font there.

## Roadmap
| Stage | What it adds | Once live, it works if |
|---|---|---|
| 1 Look (done) | Clipping fixes, smaller buildings, footpaths, named colonists, clock sky. No rule changes | Nobody reports a broken screen |
| 2 Raids (done) | Fixes 1 and 2: Garrison Alert, raids while away, preparations | Three days of steady raids |
| 3 Factions (done) | Fix 3: each alien has strengths and counters | No faction feels unwinnable |
| 4 Farming (done) | Fixes 5 and 6: overflow, crop freshness | Collecting still feels worth it |
| 5 Choices (done) | Fixes 4 and 7: either-or research, industry cost | Both halves of the pairs get picked |
| 6 Bubbles and pet (done) | Fixes 8 and 9 | Bubbles are being spent |
| 7 Projects (done) | Fix 10: galaxy projects | First project stage finished together |
| **8 War economy (done, now)** | Raid odds, supplies, meals, nests, salvage | Nests get struck together, raids still feel risky |

## Going live
Step by step, with the exact commands: `GO-LIVE.md`. The owner's yes before each step.

**If something goes wrong once live:** lower `CFG.lightStage` in `civ.js`, `node tests/run.js all`, install. Later stages switch off again.

## Galaxy 2.0: a full reset, started by the admin (owner's decision, 2026-12-17)
**This replaces the decision of 2026-12-16 (buildings and research only, a quarter refunded, a Migrate button for everyone).**

**BUILT (2026-12-18, branch `hybrid-pets-build`):** the admin sees a 🌌 Galaxy 2.0 button in Star Colonies. Its window lists what goes and what stays and asks twice. `case 'galaxy2'` in `civ.js` checks `isAdmin` on the server and needs `{ confirm: 'RESET', seed }` (the seed of the galaxy on screen, so a second click can't reset the new one). `galaxy2()` saves `world-before-galaxy2-<time>.json`, then the server's `resetBubbles` saves `accounts-before-galaxy2-<time>.json` and puts every account's Bubbles to 100; if either fails, nothing happens. Then a brand-new galaxy (stage clocks kept) and a news line. It never runs by itself. Undo: stop the server, put both files back as `world.json` and `accounts.json`. Tests: `civ-galaxy2-test`, `ui-galaxy2-test`. The table below was the to-do list.

What the owner wants:
- **Everything in Star Colonies starts from scratch, for every player:** colonies, buildings, research, stockpiles, ships, farm upgrades, the map, contracts, projects, quests, trophies, looks, ranks and goals. Everyone begins like a brand-new player.
- **Nothing is refunded**, and nobody gets anything to make up for it.
- **Only the admin sees the button.** Other players never see it.

How this note reads it (check with the owner in the plan, before any code):
- The admin's click starts the reset for everybody. It no longer runs by itself when the app starts.
- AeroChat itself is untouched: accounts, friends, messages, rooms.
- **Bubbles reset too (owner, 2026-12-17).** They are saved with the AeroChat account (`eco(acc).points` in `server.js`), not in the Star Colonies world, so this is a separate step, for **every** account: also players who are offline or never opened Star Colonies. Set them to what a new account starts with (see `eco()`).
- Only the Bubbles balance changes there. Pets and things bought in the AeroChat shop stay unless the owner says otherwise.

What has to change:
| Where | Now | To do |
|---|---|---|
| `galaxy2()` in `civ.js` | Runs from `load()`, keeps most things, works out refunds | Runs only on the admin's request and starts a new empty world. Remove the refund (`CFG.galaxy2Refund`, `p.g2`) and the top-up (`extra`) |
| `case 'migrate'` in `civ.js` | Any player collects a refund | Admin only, **checked on the server** (`s.key === ADMIN` in `server.js`), not just a hidden button |
| `openMigrate()` and `.cv-migrate` in `civ-ui.js` | Shown to every player with a refund | Shown to the admin only. The window says that everything goes for everyone, and asks a second time |
| Everyone else | Their own Migrate window | A news line, and the normal start for a new player |
| `civ-galaxy2-test`, `ui-galaxy2-test` | Test the old rules | Rewrite: the world is empty, no refund, every account's Bubbles are back at the start, pets and shop items are untouched, a player who isn't the admin is refused and sees no button, it can't run twice by accident |

**Back up `accounts.json` as well** before the reset, because the Bubbles are in there, and don't reset if either backup fails.
Keep as it is: `world-before-galaxy2.json` is saved next to `world.json` first, and the reset doesn't run if that fails. With a full reset the backups are the only way back:
quit the app and put that file back as `world.json` (and the accounts backup as `accounts.json`). New players get the 48 h shield and metal rich 2 at home anyway.

## Balance (2026-12-17, branch `claude/aero-balance-fixes`)
Tuned with `tools/hybrid-sim.js` (branch `claude/hybrid-sim`). Every number is in `CFG`.
| Rule | As built | Dials |
|---|---|---|
| Raids | No raids for a new player's first 48 h. Base defense 20. Raid strength grows with size: gentle on small colonies, hard on big ones | `newPlayerShieldHours`, `baseColonyDefense`, `raidPerLevel`, `raidPerLevelSq` |
| Projects | 2500 points a day per player, Bubbles included. Food and Energy count ×0.25. A gift that is too big is trimmed before paying, Bubbles last (`trimPledge`). The Lantern drive is unchanged | `projectDayPoints`, `projectWeight` |
| Home metal | A home world's metal is at least rich 2 | `homeMetalRich` |
| Meals | Colonists eat 0.3 Food an hour ×1, 3, 8 or 15 (Rough, Settled, Thriving, Paradise). Well fed: +15% production | `mealTier`, `mealBonus` |
| Food limit | Harvests fill a player's food up to 3000 + 1500 per Resource Storage level, all colonies together (`foodCap`, `fitFood`). Only harvests stop there: loot, gifts, trades, refunds and rewards can go over, and nothing owned is taken away | `foodCap`, `foodCapPerStorage` |
| Nests | Health × (0.4 + 0.1 per active player), at most ×1. Loot and wreck shrink with it | `nestCrew` |
| Restart | Old version of Galaxy 2.0: starts the 48 h shield again and raises old homes' metal. The full reset gives both anyway | in `galaxy2()` |

What the simulation says (300 galaxies; the simulated players are guesses, so trust comparisons more than exact numbers):
| | Raids won, 7 / 14 days | Nests destroyed, 7 / 14 days | Building levels, day 14 | Projects done on day |
|---|---|---|---|---|
| Group of 6 | 89% / 92% | 76% / 79% | 157 to 191 | 4 / 9 / 18 |
| One regular player | 88% / 93% | 55% / 59% | 188 | 5 / 13 / not in 28 days |
| Three casual players | 76% / 80% | 19% / 26% | 156 | 5 / 11 / 22 |

Known and accepted for now: active players run out of things to build after 1 to 2 weeks; three casual players still lose most raids on day 3 (39% won); after the old restart, rich players kept their stockpiles (the full reset of 2026-12-17 ends that)
(also Food far over the limit) and ships, and rebuild much faster. Tests: `civ-balance-test`, `civ-war-test` (nests, meals), `civ-galaxy2-test` (restart), `ui-war-test` (the messages).

## Month 1, stage 11: week 1, "First watch" (2026-12-17, branch `claude/aero-month1`)
`CFG.lightStage` is 11 there, and `CFG.stagesOff` keeps 9 and 10 off. With `AEROCHAT_LIGHT_STAGE=8` the game plays exactly like the balance branch. A new month mostly adds entries to `MONTH`, `RANKS` and `ORDERS` in `civ.js`.
| Rule | As built | Dials and names |
|---|---|---|
| Ranks | Rookie: win 1 raid you prepared for yourself. Kept forever. Captain, Commander and Hero show as locked | `RANKS`, `seasonWin`, `p.ranks`, `p.deeds` |
| Weekly goals | Easy, hard and heroic. They stay open until claimed, also in later weeks. A week lasts 7 days, counted per player | `MONTH`, `seasonOf`, `weekOpen`, `weekDays`, `p.season` |
| Tough win | 60% or lower to hold when the alarm went, you did something (or had an order made for those aliens), and you won. One a day counts | `toughOdds`, `raidWhy`, `inv.open` |
| Standing orders | One per colony, from Rookie on. Starts with the warning, at the price of the preparation it copies. +50% against its aliens, +15% against others. A choice of your own replaces it | `ORDERS`, `orderMatch`, `orderOther`, `case 'order'`, `ordersView` |
| Raid strength | Half at first, full at 50 building levels (all colonies together). From 60 to 160 levels up to 25% stronger | `softRaid`, `softLevels`, `lateRaid`, `lateFrom`, `lateFull`, `raidEase` |
| Away report | Away for an hour or more: the raids you missed in one window, until you have read it | `awayReportHours`, `me.away`, `case 'awayseen'` |

On screen (`civ-ui.js`): `hubMonth`, `ordersBox`, `raidWhy`, `showAway`, `rankTag`. The badges on the top buttons (raid, aliens, something to claim) never showed before, on any branch: their code sat behind a `return`. They work from stage 11 on.

Raids won in the simulation (100 to 300 galaxies; guessed players, so trust comparisons more than exact numbers):
| | Stage 8 | Stage 11 | Stage 11, in person / away |
|---|---|---|---|
| Three casual players, day 3 | 39% | 63% | |
| Three casual players, days 8 to 14 | 82% | 82% | 94% / 79% |
| One regular player, days 8 to 14 | about 96% | 95% | 98% / 93% |
| Group of 6, days 8 to 14 | 94% | 93% | 99% / 90% |

Building levels, research and projects on day 14 are the same. `lateRaid` 0.5 was tried first: casual players fell to 72%, so the owner chose 0.25. Tests: `civ-month-test`, `ui-month-test`, `civ-stage-test`.

## Month 1, stage 12: week 2, "Elite raids" (2026-12-17, branch `claude/aero-month1`)
Status: done. The full test run passed on 2026-12-17: 41 of 41 test files in 8 minutes, none needed a second try.
| Rule | As built | Dials and names |
|---|---|---|
| Chances | 2 when week 2 opens, then one every 12 hours, up to 4 saved. They never go away | `eliteStart`, `eliteHours`, `eliteMax`, `eliteOf`, `p.elite` |
| Twists | Turrets at 25%; ships at 40%; two fronts (win both); Interceptors 150% and other ships 50%. Each comes once in four | `TWISTS` |
| Plans | Guns +60% colony, patrols +60% ships, Dig in: half the twist and +10% on both | `ELITE_PLANS`, `elitePlan`, `eliteDig`, `eliteDigAll` |
| The raid | Up to 8 ships, 5 minutes, strength follows the biggest colony. Level II is 25% stronger and opens with Captain | `eliteShips`, `eliteMins`, `eliteBase` 75, `eliteTwo`, `eliteLook`, `resolveElite` |
| Losing | The chance, the supplies and at most 25% ship health. Nothing else | `eliteHurt` |
| Winning | 20 Bubbles (40 at level II), half the salvage of a normal raid | `eliteBubbles`, `eliteLoot` |
| Captain | 2 tough wins and 1 elite win: red paint, level II | `RANKS`, `p.deeds.elite`, `rankUp` |
| Kept apart | No tough win, week 1 goal, trophy or nest from elite raids. None can start while a normal raid is on its way | `seasonWin`, `underRaid` |
| Button | Harvest and collect everywhere: the same as doing it in every colony | `case 'gather'`, `harvestAt`, `collectAt` |

On screen: `hubElite`, `plotBox`, `eliteCard`. Requests: `elitelook` (changes nothing), `elitestart`. Battle reports are only sent when they change (`rk`, `repKey`).

Normal raids won, days 8 to 14, 200 galaxies, without / with elite raids: three casual 81.7 / 81.8%, one regular 94.9 / 94.3%, group 93.2 / 93.0%.
Level I elite raids won in the group sim (60 galaxies): regular 87%, casual 82%. Captain by day 14: regular 95%, casual 53%.
The sim's players almost never build Environment Shields (their slots are full before shields get a turn), so it says nothing about shields. Tests: `civ-elite-test`, `ui-elite-test` (port 8826), `civ-stage-test`.

## Month 1, stage 13: week 3, "Colony roles" (2026-12-17, branch `claude/aero-month1`)
Status: done. The full test run passed on 2026-12-17: 43/43 test files passed in 498s.
| Rule | As built | Dials and names |
|---|---|---|
| Farm | Harvests +25%, mines -25%, makes Rations. Gloom Swarm and Blight Spores hit 25% harder | `ROLES`, `roleMore`, `roleLess`, `roleFoe` |
| Factory | Mines and markets +25%, harvests -25%, makes Spare Parts. Rust Reavers and Null Legion hit 25% harder | the same |
| Fortress | Colony defense +30%, draws a third of the raids meant for the owner's other colonies, -25% on everything it makes. Shard Hive hits 25% harder | `roleDef`, `roleDraw`, `drawnTo` |
| All-round | Nothing added, nothing taken. Every colony starts like this | no `col.role.id` |
| Changing | The first role is free and at once. Later: 1,000 metal and 500 minerals, every 48 hours (Commander: 24), all-round for 12 hours. Back to all-round is free. Nothing changes during a raid warning | `ROLE_COST`, `roleNext`, `roleHours`, `roleSettleHours`, `case 'role'` |
| In a raid | The role at the alarm counts for the whole raid (`inv.role`) | `attackPower`, `defensePower`, `roleFoe()` |
| Packs | One every 12 hours, 3 of a kind saved, for 500 food or 1,000 metal, only while the owner has three times that. +15% ships (Rations) or +15% colony defense (Spare Parts) in one raid on any own colony. By hand, or by a fighting standing order when nobody is there and the chance is below 90% | `PACKS`, `packHours`, `packMax`, `packKeep`, `packPower`, `packBelow`, `roleWork`, `takePack`, `case 'pack'` |
| Elite raids | Roles and packs don't count there | no `inv.role` in `eliteLook` |
| Commander | Wins against a role's own aliens on 2 days, and 1 level II elite win. Gives: a new role every day, and the look of any role on any colony | `RANKS`, `deeds.foe`, `deeds.elite2`, `col.look`, `case 'look'` |
| Goals | Easy: 2 wins in a colony with a role. Hard: 3 wins against its own aliens. Heroic: that in all 3 roles | `MONTH`, `rolewins`, `foewins`, `foeroles` |

On screen (`civ-ui.js`): `roleBox` (colony Overview, under Defense), `roleCards`, `packBox`, `.cv-look`. Request `rolelook` (four forecasts, only when the player opens the choices; changes nothing).

Raids won from day 15 on (40 galaxies, 21 days; guessed players, so trust comparisons more than exact numbers):
| | Before | With roles | There / away, with roles |
|---|---|---|---|
| Three casual players | 89.8% | 90.5% | 98% / 89% |
| One regular player | 94.3% | 95.0% | 98% / 93% |
| Group of 6 | 95.7% | 96.5% | 99% / 95% |

Days 8 to 14 and building levels are the same (casual day 21: 186.3 and 186.4). Everybody on one role (30 galaxies, casual): all farm 86.3%, all factory 86.5%, all fortress 93.3%. Commander by day 21: casual 34%, regular 45%.
To watch: fortress everywhere wins the most raids, and its price (25% less production) is small for a rich player. If everybody picks it, try `roleDef` 0.2 first.
Stages 8 and 11 play exactly as at `d1e6f41` and `db199a8` (sim, 4 galaxies, 14 days). Tests: `civ-role-test`, `ui-role-test` (port 8827), `civ-stage-test`. Sim: `--days 21 --role farm|factory|fortress|none`.

## Month 1, stage 14: week 4, "The Hive Ark" (2026-12-17, branch `claude/aero-month1`)
Status: done. The full test run passed on 2026-12-17: 45/45 test files passed in 400s. A boss for the whole galaxy, over several days. Nothing in it is hidden: the card shows every give and cost.
| Rule | As built | Dials and names |
|---|---|---|
| When | When the first player's week 4 opens, on a random free planet. After it falls, the next one comes 3 days later | `ARK_WEEK`, `arkOpensAt`, `arkNextDays` |
| Shields | 3, one a day: the next goes up 24 hours after the last went up (or at once if that is past). Each is led by other aliens | `arkShields`, `arkShieldHours`, `raiseShield`, `shieldDown` |
| Health | 2.5 × the strike power of the fighting ships of everyone seen in the last 2 days, at least 200. So it is as hard alone as with ten, and it shrinks when players drop out | `arkHealth`, `arkActiveDays`, `arkFloor`, `arkActive` |
| Strikes | Any fighting ships at home. Home in 90 minutes, 15% to 30% damaged, again after 8 hours. The right ships for the shield's aliens hit ×1.5 | `arkStrike`, `arkAwayMin`, `arkHurt`, `arkStrikeHours`, `ARK_COUNTERS`, `arkCounter` |
| Supplies | A Rations pack (stage 13) or 1,000 food. Worth 2 average fighting ships, and the next strike hits +15%. 3 per shield | `arkSend`, `arkPackShips`, `arkFood`, `arkPackMax`, `packPower` |
| Repairs | A Spare Parts pack or 2,000 metal. Worth the same, and the next strike's ships come home unhurt. 3 per shield | `arkMetal` |
| By themselves | A tick box sends spare packs when made or when a shield goes up, keeping 1 of each for raids | `arkAuto`, `arkAutoKeep` |
| The fall | Everyone who helped: 50 to 300 Bubbles by their share (150 for an average share) and the Ark Buster Flag. 25% of a fair share counts toward Hero. The mystery signal (once, no promises). The monument appears where the first Ark fell | `arkFall`, `arkBubbles`, `arkHeroShare`, `world.signal` |
| Monument | Gifts of 10,000 metal and 10,000 money. Tiers at 40,000 × 1.5 each. Only looks and names: Monument Flag after 40,000 given, Heroes listed | `monumentGive`, `monChunk`, `monFirst`, `monStep`, `monStatue` |
| Hero | One Ark with a fair share, and right-ship strikes on 3 different days. Gives Hero's Violet paint and your name in gold on the monument | `RANKS`, `deeds.ark`, `deeds.arkday` |
| Goals | Easy "Into the breach": 3 hits of any kind. Hard "Right ships for the job": 3 shields hit with the right ships. Heroic "All hands": a strike, supplies and repairs on the same day, on 2 days | `MONTH`, `arkhits`, `arkshields`, `allhands` |
| Normal and elite raids | Go on as before. Ark ships are home in 90 minutes, so colonies stay guarded | |

On screen (`civ-ui.js`): `arkCard` and `monumentCard` in Hub Today, `.cv-arkmark` on the Star Map, mission text `ark`. Requests: `arklook` (changes nothing), `arkstrike`, `arksend`, `arkauto`, `monument`. Looks: `flag:ark`, `flag:monument`, `sky:starfall`, `paint:hero`.

Playing alone: the health follows your own fleet, so one player brings it down in about 4 days. Roles: a farm or factory makes the packs; a fortress has nothing extra here.

Sim, days 22 to 28 (100 galaxies; the Ark's time from 40):
| | Raids won before | After | Ark down after | Hero by day 28 |
|---|---|---|---|---|
| Three casual players | 90.5% | 89.1% | 4.2 days | 94% |
| One regular player | 96.3% | 96.9% | 3.0 days | 100% |
| Group of 6 | 96.4% | 95.9% | 2.9 days | 100% |

Days 8 to 14 are the same. Monument tier 4 to 8 by day 28 (metal and money finally have a use). Shields 1 to 3 go up on days 22, 23 and 24, so the quickest possible Ark is about 2 days.
Stages 8, 11, 12 and 13 play exactly as at `bdfd89e` (sim, 6 galaxies, 21 days). `--verify` passes at 28 days. Tests: `civ-ark-test`, `ui-ark-test` (port 8828), `civ-stage-test`. Sim: `--days 28 --from 22`.

## Month 1, stage 15: patrol weeks after the month (2026-12-17, branch `claude/aero-month1`)
Status: done. Nothing in the docs defined stage 15, so it is the owner's "LATER" note: if month 2 is late, elite raids and weekly goals keep coming.
| Rule | As built | Dials and names |
|---|---|---|
| Patrol weeks | From week 5 on, a new week every 7 days, for as long as people play. Each has an easy, a hard and a heroic goal, taken in turn from three fixed lists, so every kind comes back and everybody has the same goals | `PATROL`, `patrolWeek`, `weeksOf`, `weekAt` |
| Rewards | 30, 60 and 120 Bubbles. No items, no ranks: those stay with the month | `patrolBubbles` |
| Counting | Wins, elite raids and the Hive Ark count in every open week, the month's and the patrol weeks'. Goals stay open until claimed | `seasonWin`, the elite report, `arkHit` |
| Elite raids, the Ark | Unchanged: elite chances keep coming every 12 hours, and a new Ark comes 3 days after the last one fell | |
| Screen | The Month tab lists the patrol weeks after week 4, and the next one with its date. A week with all three claimed shrinks to one line | `hubMonth` (`.cv-patroldone`) |

Sim (20 galaxies, three casual players, 42 days): about 2.7 patrol goals claimed in the first patrol week, 4.3 after two (of 6), raids won from day 29 on 92.4%. Stages 8, 11, 12, 13 and 14 play exactly as at `622cf54` (sim, 6 galaxies, 28 days). Tests: `civ-patrol-test`, `ui-ark-test` (now at stage 15, with a patrol check), `civ-stage-test`. Sim: `--days 42` prints a patrol table.

## Stage 16: the Galaxy Market (2026-12-17, branch `claude/aero-month1`)
Status: done. Design questions: `STAGE-16-17-DESIGN.md` on `main`. Money (🪙) buys one lot of a resource at a time.

Measured first (sim, 40 galaxies, 28 days, median player): Money income about 4,000 to 14,000 a day by day 7 and about 16,000 a day from day 14; players held 60,000 to 270,000 Money by day 21 with little to spend it on. A lot costs about what a day's Money buys of that resource's normal daily output, the scarce ones dearest.

| Lot | Buy | Sell back (40%) | Lots a day |
|---|---|---|---|
| 1,000 Metal | 800 | 320 | 5 |
| 1,000 Food | 1,000 | 400 | 3 |
| 1,000 Energy | 1,500 | 600 | 3 |
| 1,000 Minerals | 2,500 | 1,000 | 2 |
| 500 Science | 2,500 | 1,000 | 2 |
| 20 Quantum Fragments | 1,800 | 720 | 2 |
| 2 Alien Tech | 5,000 | 2,000 | 1 |

| Rule | As built | Dials and names |
|---|---|---|
| Lots | Each resource has its own buy and sell lots. They come back at the daily rate and pile up to 3 days' worth, so nobody has to come every day | `market`, `marketDays`, `marketFill` |
| Prices | Fixed, the same solo or in a group, shown on the screen. Selling pays 40% of the price, so buying and selling never loops | `marketSell` |
| Food | Bought Food may go over the food limit, like gifts and loot (owner's decision) | |
| Crystal, Titanium | Not traded. In the sim even 1 lot a day of either made casual players win 3.5 to 4 more normal raids in 100 from day 15 (limit 2). The screen says so | comment at `market` |
| Projects | Unchanged: they already take only `projectDayPoints` a day, so bought resources can't rush them | |
| Screen | A Market tab in the Hub: a row per resource with Buy and Sell, lots left and when the next comes | `hubMarket` (`.cv-market`) |

Sim (40 galaxies, 28 days, bots keep 30,000 Money and buy what they hold least of; stage 15 → 16): raids won from day 15 casual:3 90.4% → 89.7%, regular:1 96.9% → 95.7%, group 96.3% → 96.3%. Bots bought 73 to 107 lots each (200,000 to 290,000 Money) and sold 36 to 75 lots of metal. Stages 8, 11, 12, 13 and 15 play exactly as at `fafe058`. Tests: `civ-market-test`, `ui-market-test` (port 8829), `civ-stage-test`.

## Stage 17: the Galaxy Exchange (2026-12-17, branch `claude/aero-month1`)
Status: done. A light port of the Whiterun Exchange mini game (`whiterun-reference/minigame/index.html`), reskinned. Nothing here touches fleets, defenses or raids' odds.

| You give | You get |
|---|---|
| 20,000 Money + 10,000 Metal | A business on one of your colonies (Cantina, Shipwright, Lab Supply or Trading Post) with its own ticker at 100. It pays you 1,500 Money a day at that price (more when it's up, nothing while bust), also while you're away |
| Money, any amount | Shares. Sell back at 97% (98% in a Booming colony). Dividend 2.5% of their worth every 7 days |
| 10,000 / 25,000 / 50,000 held in one business | Backer / Partner / Co-owner: 2% / 3.5% / 5% off buying more of it |
| 500 Money (a round) or a day you trade | Savvy +3 or +1. Savvy makes rumours truer (60% at 15, up to 97%) and from 50 tells you which business moves |
| 300 Money | The Orbit Ledger: today's moves in one paper |
| 15,000 Money (a rescue) | A bust business trades again 3 days later at 70; your dividends double for 14 days; you can't sell it for 30 |
| Backing a side in a price war (free) | A tenth of your shares there join its war chest; the rally game adds up to 10 points to its odds |

| Rule | As built | Dials and names |
|---|---|---|
| Tickers | A business gets 4 letters from its name; a planet with 2 or more gets a planet ticker (the colony's) = 100 × today's prices / starting prices | `uniqTick`, `colIndex`, `bizPerColony` 3, `bizMax` 4 |
| Daily move | Once a day, at most 3% either way, between 20 and 500. Raids your colony wins add 1%, lost ones take 4% | `bizMove`, `bizRaidWin`, `bizRaidLoss`, `exSettle` |
| Booms, busts | 5% a day: +3% for 3 days. 4%: −5% for 2 days. Colony status Slumping under 88, Booming over 125 | `bizBoom`, `bizBust`, `bizStatus` |
| Bankrupt | Under 35 it goes bust: no trading, no takings. Rescue, or it pulls through by itself after 10 days at 50 | `bizBroke`, `bizRescue*`, `bizSelf*` |
| Cap | At most 150,000 Money in shares per colony, so the Exchange can't swallow a whole fortune | `bizCap` |
| Spaceport bar | 3 rumours a day about tomorrow's moves | `bizTalks`, `bizSavvy*`, `bizTruth`, `exTalk` |
| Price wars | Every 7 days two colonies with businesses fight for 3 days. Each day's winner +8%, loser −7%; nobody sells there until it ends. Chests of 100,000 plus backers | `bizWar*`, `warBack`, `warOdds` |
| Rally game | 15 seconds of arrows (keys or pads). Optional: skip it and the chests decide | `rallyGame` (civ-ui.js), `exrally` |
| Away | Days catch up when anyone next comes (up to 60), so takings and dividends arrive while you're gone | `exTick` |
| Screen | An Exchange tab in the Hub (• when a war is on and you haven't picked) | `hubExchange` (`.cv-exch`) |

Left out from the mod: guards, bribes, NPC buyers, real-time prices and anything per hour. Ticker names could loop forever once ten businesses shared the same first three letters; `uniqTick` now counts on (ORI9, OR10 ... OR99, O100).

Sim (40 galaxies, 28 days; bots open a business when they have 40,000 Money and 20,000 Metal, put spare Money above 40,000 into shares, rescue their own, back their side; stage 16 → 17): raids won from day 15 casual:3 89.7% → 89.0%, regular:1 95.7% → 95.5%, group 96.3% → 96.2%. Bots opened about 3 businesses each by day 28 and bought 12,000 to 47,000 Money in shares. Day-28 Money 44,000 to 46,000 (was 49,000 to 54,000), the rest sits in shares. Stages 8 and 11 to 16 play exactly as at `d2bdbee`. Tests: `civ-exchange-test` (50 checks), `ui-exchange-test` (port 8830), `civ-stage-test`.

## Stage 25: research lasts about a month and runs on labs (2026-12-18, branch `claude/research-month`)
Status: the times (8 h / 40 h) went live on 2026-12-18 (25B). The rest below (Science, labs, 50 h) is stage 26 on `claude/hybrid-port`, **not live**. Owner's wishes: new unlocks for 28 to 30 days; Science must not pile up; building Research Labs must pay. Deep research (stage 24) goes on after the tree.
On top of stage 24 and `claude/tutorial-update`. `CFG.lightStage` is 25 there, so merging turns it on; 24 gives the old research back.
| | Before | Now | Dial |
|---|---|---|---|
| Time, tiers 1 to 3 | 5, 15, 40 min | the same | `techMins25` |
| Time, tier 4 / 5, without labs | 1.5 h / 3 h | 8 h / 50 h | `techMins25` |
| Science, tier 4 / 5 | 400 / 700 | 1,200 / 8,000 | `techScience25` |
| Deep research, level 1 | 4,000 Science | 9,000 Science, 30% fewer rare resources | `deepScience25`, `deepRare25` |
| Research Labs | only make Science | every level in any colony also makes research 1.5% faster, up to 60% | `labSpeed`, `labSpeedMax` |
The page shows the real time and what the labs do. Research that is already running keeps its end time.

Sim, 80 galaxies, 28 days (guessed players; +- is the margin of chance), stage 24 / now:
| | Regular, alone | Three casual |
|---|---|---|
| Tree done (median) | day 13 / 21 | day 17 / 26 |
| Raids won, week 2 | 92.0 / 90.4% (+-2.5) | 89.0 / 87.0% (+-2.0) |
| Raids won, week 4 | 85.0 / 84.6% (+-3.0) | 78.3 / 75.9% (+-2.4) |
| Building levels, day 28 | 536 / 509 (+-23) | 572 / 547 (+-22) |
| Science held, day 28 | 71k / 28k | 122k / 112k |
LABS

- Science at 2,500 for tier 4 cost a lone regular player 6.6 points of raids in week 2. Keep tier 4 cheap.
- `claude/aero-pacing`'s times (x3, x8, x12 on tiers 3 to 5) cost 3 to 4 points in week 2: Auto-Turrets and the warships came later. Its slower building levels and planet surveys are NOT in this.
- Weak spot: casual players still hold a lot of Science on day 28, because most are still in the tree then and one long research runs at a time.

## Stage 21: art fixes (2026-12-17, branch `claude/hybrid-art-fixes`, on top of stage 19)
Looks only, approved by the owner: no rules, requests or saves change. **There is no `on(21)`: the fixes always show, and `CFG.lightStage` stays at 19.** Stage 20 (Money) is not built, so don't raise the switch to 21 for this.
- **Cards:** `.cv-prep`, `.cv-scout` and `.cv-ranks` have a thin blue edge, round corners and gloss instead of black borders.
- **Icons:** 🔥 📅 🌅 🍲 🐾 ◀ 📋 🌺 🪱 📶 are drawn (`tools/pixel-icons.js`, same map in `public/pixel.js`), the beacon dish is redrawn. 🎲, 🔀 and the scientist in Research were added with stage 22b. Still emoji: rare ones like 🧳 and 📣.
- **Colony:** colonists walk behind buildings and names (`z-index` 1). With 3 rows of buildings the path follows each row in an S (`layout` in `townsfolk`). A role's landmark (`.cv-look`) stands once. The pet goes behind the panel. The supply ship flies only after `relayout()` gave it a route (`.ph-shuttle.go`).
- **Flags:** the six month flags have their own cloth color (`MFLAGS` in `tools/pixel-civ.js`).
- **Also:** map buttons beside the side column, window titles clear of the edge, only one "Your next rank" (the ranks after it say "Later").

## After stage 7
Stage 8 goes live together with 1 to 7. Stage 9 is built on `claude/aero-stage9` only. Stage 10 is still to be announced by the owner.
Don't start those two. Details, and two things to check before going live: `NEXT-BUILD-HANDOFF.md`.

## The stage switch
- `civ.js`: `on(stage)` guards every rule, `since(stage)` is when it started. Replaced numbers (raid timing, raid Bubbles) are in `CFG.before`.
- The page gets its rule book from `staticView()`, which leaves out whatever belongs to a later stage. `civ-ui.js` asks `lit(stage)`.
- A new rule needs an `on()` in `civ.js`, a `lit()` around its button, and a line in `RULES` in `tests/civ-stage-test.js`.
- The EMP Grid half of the Null Legion hint waits for stage 5, pledging Bubbles for stage 7.
- **Old saves:** `world.light.start[stage]` is set the first time a stage runs. Ripe crops (4) and old colonies' industry cost (5) get their grace from their own
  stage's start, and overflow counts from there. Going back a stage forgets its clock. Nothing else migrates.

## The ten fixes (`GAMEPLAY-DEPTH-PLAN.md`), as built
Numbers are in `CFG` under "the ultralight update".
| Fix | As built | Softer than the plan? |
|---|---|---|
| 1 Presence | Garrison Alert +30% colony defense. Raids every 14 h on average, 6 h peace. Away 12 h+: at most one raid per 48 h, none after 14 days | Away losses stay halved, no building is hit |
| 2 Preparations | Seal the stores, Divert power, Shelter colonists. One per raid | Shelter delays crops 30 min, it doesn't trample them. Evacuate became "seal" |
| 3 Factions | `profile`, `counters`, `buildDef`, `immuneOn`, `counterHint` on each faction | Counters 1.25 to 1.5×, not 2×. Defense never drops below 60% |
| 4 Capstones | 6 either/or pairs at tier 5 (`alt`, `excludes`). Old saves holding both keep both | No penalties added to existing research |
| 5 Overflow | 60% of production past a full buffer reaches the stockpile, not rares | Stops 24 h after the owner was last here |
| 6 Crops | Windows of 2 to 6 h, then wilted | Wilted crops still give half. Auto-Replanter harvests just in time |
| 7 Industry | Mines and Spaceport cost 1 habitability per level | Plan had 2 and 3. Old colonies: 72 h grace |
| 8 Bubbles | Emergency Shield 120, ship repair, project pledges. Raid Bubbles doubled | |
| 9 Pet | Posted to one colony: habitability, crops, earlier warnings | The daily-treat idea is not built |
| 10 Projects | Beacon Network, Deep-Space Relay, Orbital Ring | No per-stage art |

## Code map (search for the name, read only that function)
| Topic | `civ.js` | `public/civ-ui.js` |
|---|---|---|
| Stages | `on`, `since`, `staticView`, `load` | `LT`, `lit` |
| Raids, preparations | `spawnInvasion`, `resolveInvasion`, `tick`, `case 'prep'`, `PREPS` | `prepBox`, `defenseSec` |
| Factions | `FACTIONS`, `attackPower`, `defensePower`, `hintOf` | `.cv-hint` |
| Overflow, crops | `advance`, `wiltAt`, `reap`, `autoHarvest`, `CROP_WINDOW` | `.cv-plot` |
| Research pairs, industry | `TECH` (`alt`), `case 'research'`, `derive` (`dirty`) | `drawResearch` |
| Bubbles, pet | `case 'bubbleshield'`, `'petpost'`, `petBonus` (`petOf` in `server.js`) | `setBubbles`, `overview` |
| Projects | `PROJECTS`, `pledgePoints`, `projectView` | `projectCard`, `driveForm` |
| Look | `citizensOf` (names) | `townsfolk` (footpaths), `daylight` (sky), `relayout` (buildings), `fitUnderBar`, `boxed` |

## Look: things to know before changing it
- `fitUnderBar()` stacks nav bar, resource bar, raid pill, panels and TV. A new panel must be added to `UNDER_BAR`. `barWatch` runs it again when the resource bar changes size (the skins restyle it late; that was the 6 px overlap in the Hangar).
- `boxed()` is true only in the classic look. Buildings use 2 or 3 rows; `place()` in `relayout()` moves a lower one down until it clears those above.
- `townsfolk()` is drawing only: up to 14 colonists, jobs by `crew` x level, sheltering in a raid, mostly in at night. Reduced motion: they stand still.
- `citizensOf` and the name lists are copied **verbatim** from `aerochat-legacy`, so the same people can board there. Keep one copy if the branches merge.
  There, `civ-legacy-migrate-test` compares byte for byte with pre-legacy `civ.js` and needs a new fixture after a merge.

## Tests
- `node tests/run.js quick` while building (rules, about 10 s), the test you touched by name, `node tests/run.js all` once before a push. Groups and options: top of `tests/run.js`.
- Another stage: `AEROCHAT_LIGHT_STAGE=7 node tests/run.js all` (PowerShell: `$env:AEROCHAT_LIGHT_STAGE=7`, and clear it afterwards). Never set it for the live app.
- `civ-stage-test`: Live's `civ.js` at `9245e5a` (`fixtures/civ-before-light.js`; refresh it if Live's `civ.js` changes again) and this one get the same world, clock, dice and 7,500 moves at stage 1, and every answer, save,
  news line and Bubble must match. Then each stage's rules on, later ones off, and each grace. Delete the fixture and that part once Hybrid is live.
- `ui-stage-test`: every screen at stage 1, fails on any control or word from a later stage. `civ-light-test`, `ui-light-test`: everything on, always stage 7.
- Cloud session: `node tools/cloud-setup.js` once, then use the line it prints. Put its `NODE_OPTIONS` in front of **every** run: "Cannot find module C:/Users/…" means it was missing.

## Stage 25: paced exploring and settling, selling any amount (2026-12-18, branch `claude/explore-pacing`)
Status: done, **not live**, on top of the live build (`LIVE-NOW.md`, stage 24). Two parts, both behind `on(25)`:
- **25A** = exploring, settling, selling any amount. Without the research change it is commit 6549249.
- **Research** = the month-long tree (124de47), merged here. The tip of this branch has both. Clash: end of `staticView` in civ.js, both sides kept.

Sim, 40 galaxies, 28 days (+- = margin of chance of the change from stage 24):
| | Regular alone: 24 / 25A / both | Three casual: 24 / 25A / both |
|---|---|---|
| Raids won, day 8 to 14 | 91.5 / 94.0 / 92.1% (+-4) | 90.2 / 91.2 / 89.3% (+-2) |
| Raids won from day 15 | 86.2 / 88.0 / 85.9% (+-4) | 84.9 / 84.2 / 82.9% (+-2) |
| Raids won, week 4 | 84.1 / 85.4 / 85.4% (+-5) | 82.0 / 81.4 / 79.7% (+-3) |
| Building levels, day 28 | 500 / 518 / 495 (+-25) | 507 / 485 / 471 (+-26) |
| Tree done (median day) | 16 / 15 / 24 | 21 / 21 / 28 |
| Science held, day 28 | 53k / 48k / 186k | 90k / 78k / 112k |

Only clear costs of both together: three casual players build about 7% less by day 28, and a lone regular player piles up Science.

The old slow exploring (`claude/aero-pacing`, also called stage 15) was never merged; only its exploring part came over.

| Rule | Numbers | Where |
|---|---|---|
| Exploring | A player's first trip is only the flight. Later ones also survey: 1 hour, plus 1.2 minutes per map unit beyond 200, less with Ion Thrusters. The way back is only the flight. Two trips at once | `surveyBase`, `surveyFrom`, `surveyPer`, `surveysAtOnce`, `surveyMs` |
| Settling | The first Colony Pod lands after its flight. The next ones build a landing site first: 12, 24, 36 hours. One pod at a time, and nobody else can aim at that planet meanwhile | `settleHours`, `settleMs` |
| Selling | Any amount at one set rate (40% of today's price), up to the same daily amount as before. Buying is still by the lot | `goodsRate`, `sellMax`, `marketSellAny`; `civ.market` takes `n` |

`mission.there` = when the ship reaches the planet; until `arrive` it waits there. Ships already flying keep their times.
Sim (stage 24 → 25): planets explored on day 14, regular:1 33 → 26, grinder:1 37 → 32, casual:3 38 → 37 (of 37 to 39). Raids won from day 15: regular:1 86.0% → 84.3%, casual:3 81.3% → 78.5% (40 galaxies), grinder:1 86.8% → 90.8%, grinder:3 89.1% → 93.3% (12 galaxies). Groups of 6 were not measured. Bots keep one or two explorers, so players with many ships are slowed more than this shows.
Tests: `civ-pace-test`, `ui-pace-test`.
