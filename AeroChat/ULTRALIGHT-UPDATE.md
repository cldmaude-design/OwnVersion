# The ultralight update (live Frutiger Aero game)

2026-12-16, from a claude.ai cloud session. Branch `claude/aero-ultralight`, cut from `aerochat` at `6dfbc0d`.
**Not live, not installed, not merged into `aerochat`.**

Owner's brief today: the **test build** (`aerochat-legacy`) is the expansive design. The **live game** stays light
Frutiger Aero: take the fixes that were already planned for it, fix clipping and basic art problems, and borrow only a few
ultralight ideas from the test build.

## What changed

### Clipping and art (`public/civ-ui.js`)
- Buildings no longer sit under the colony panel. Cause: `framed()` was true in the pixel look although the framed
  layout only exists in the classic look, so the planet was laid out full width. `boxed()` now decides this.
- `fitUnderBar()` stacks everything: nav bar, resource bar, raid pill, panels, TV. Nothing has a fixed top that a wrapped
  bar can cover. A new panel must be added to `UNDER_BAR`.
- Buildings use 2 or 3 rows and shrink when the open part of the planet is narrow. Level badges sit on the building.
- Raid pill, action bar, UFO and moon stay in the open part. The moon's stray outline is gone. The building sign shows below the president.
- Build cards: icon and text line up. Hangar's blank scrap button says "Scrap". Short building names (Farm, Mine).

### The ten planned fixes (`GAMEPLAY-DEPTH-PLAN.md`), in light form (`civ.js`)
| Fix | As built | Softer than the plan? |
|---|---|---|
| 1 Presence | Garrison Alert +30% colony defense. Raids every 14 h on average, 6 h peace. Away 12 h+: at most one raid per 48 h, none after 14 days | Away losses stay halved, and no building is hit |
| 2 Preparations | Seal the stores, Divert power, Shelter colonists. One per raid | Shelter delays crops 30 min, it doesn't trample them. Evacuate became "seal", since Collect already did 100% |
| 3 Factions | `profile`, `counters`, `buildDef`, `immuneOn`, `counterHint` on each faction | Counters 1.25 to 1.5×, not 2×. Defense never drops below 60% |
| 4 Capstones | 6 either/or pairs at tier 5 (`alt`, `excludes`). Old saves holding both keep both | No penalties added to existing research |
| 5 Overflow | 60% of production past a full buffer reaches the stockpile, not rares | Stops 24 h after the owner was last here |
| 6 Crops | Windows of 2 to 6 h, then wilted | Wilted crops still give half. Auto-Replanter harvests just in time |
| 7 Industry | Mines and Spaceport cost 1 habitability per level | Plan had 2 and 3. Old colonies: 72 h grace |
| 8 Bubbles | Emergency Shield 120, ship repair, project pledges. Raid Bubbles doubled | |
| 9 Pet | Posted to one colony: habitability, crops, earlier warnings | The daily-treat idea is not built |
| 10 Projects | Beacon Network, Deep-Space Relay, Orbital Ring | No per-stage art |

All numbers are in `CFG` under "the ultralight update", with the value that switches a rule off.
They ship in stages: see the roadmap below. **The branch is set to stage 1**, so none of the ten is on yet.

### From the test build
- Named colonists (hover). `citizensOf` and the name lists are copied **verbatim** from `aerochat-legacy`, so the same people
  can board there. When the branches merge, keep one copy.
- The free Sunny Day sky follows the clock (soft tint, clear at noon).

## Old saves
`world.light.start[stage]` is set the first time a stage runs. Crops already ripe (stage 4) and old colonies' industry cost (stage 5) get their grace from
their own stage's start, and overflow only counts from there. Going back a stage forgets its clock. Nothing else migrates.
`tests/fixtures/world-pre-light.js` is a world saved by the real `6dfbc0d` code, and the new test loads it.
On `aerochat-legacy`, `civ-legacy-migrate-test` compares byte for byte with pre-legacy `civ.js`: it needs a new fixture after a merge.

### Second chat (2026-12-16 afternoon): screen fixes and footpaths (`public/civ-ui.js` only)
- **Buildings a tad smaller** (`zoom` tops out at .88), and `place()` in `relayout()` moves a lower building down until it clears the ones above.
- **Footpaths** (owner's request, kept light): `townsfolk()`. One path winds from door to door and up to 14 colonists walk it. As many work as the
  colony needs (`crew` x level). Builders go to a building site, a ripe crop calls an extra farmer, at night two in three stay in, and during a
  raid warning everyone but the turret crew goes inside. Hovering a colonist says what they are doing. Drawing only: no rules, nothing saved.
  The classic look has no drawn path (its ground is a photo), but people still walk. Reduced motion: they stand still.
- Pop-up messages sit beside the colony panel. They used to cover the raid choices.
- Research card: "Needs" printed `[object HTMLElement]`; the other half of a pair now says it is closed while the first is being researched.
- Dusk and dawn colour sits at the horizon (the old tint turned grey). The raid pill uses its full width. The president's sign stays in the
  window and off the colony's name. Back to Chat fits on one row at 1024 (it still wraps at 900).

## Roadmap: the Hybrid build goes live in stages
**Owner, 2026-12-16 13:46: break the Hybrid build into stages.** "Hybrid" = this update. This replaces the earlier "all ten ship together".
Stage order is a proposal based on `GAMEPLAY-DEPTH-PLAN.md`.

| Stage | What players get | Move on when |
|---|---|---|
| 1 Look | Clipping fixes, smaller buildings, footpaths, named colonists, clock sky. No rule changes | Nobody reports a broken screen |
| 2 Raids | Fixes 1 and 2: Garrison Alert, raids while away, preparations | Three days of steady raids |
| 3 Factions | Fix 3: each alien has strengths and counters | No faction feels unwinnable |
| 4 Farming | Fixes 5 and 6: overflow, crop freshness | Collecting still feels worth it |
| 5 Choices | Fixes 4 and 7: either-or research, industry cost | Both halves of the pairs get picked |
| 6 Bubbles and pet | Fixes 8 and 9 | Bubbles are being spent |
| 7 Projects | Fix 10: galaxy projects | First project stage finished together |

### The stage switch (built 2026-12-16, third chat)
`CFG.lightStage` in `civ.js`, now **1**. Going to the next stage = change that number, run the tests, install.
- `civ.js`: `on(stage)` guards every rule, `since(stage)` is when it started. Old numbers that were replaced (raid timing, raid Bubbles) are in `CFG.before`.
- The page gets its rule book from `staticView()`, which leaves out everything of a later stage (preparations, hints, pairs, texts). `civ-ui.js` asks `lit(stage)`.
- A new rule needs an `on()` in `civ.js`, a `lit()` around its button, and a line in `RULES` in `tests/civ-stage-test.js`.
- Two things belong to a later stage than their fix: the EMP Grid half of the Null Legion hint waits for stage 5, project pledges with Bubbles for stage 7.
- Tests can run at another stage: `AEROCHAT_LIGHT_STAGE=7 node tests/run.js all` (PowerShell: `$env:AEROCHAT_LIGHT_STAGE=7`). Never set it on the live PC outside a test.

## To go live (nothing here is done; ask the owner first)
1. ~~Build and test the stage switch, set to stage 1.~~ Done.
2. Merge the branch into the **working copy on the PC** (`C:\Users\Fekre\aero-chat`) first. `tools/sync.js repo` copies working copy to repo and would undo this otherwise.
3. `node tests/run.js all` on the PC.
4. `civ.js` and `server.js` changed: follow "Going live" in `DEVELOPING.md` (back up `%APPDATA%\AeroChat`, rebuild, the owner quits from the tray).
5. Later stages: raise the number, run the tests, install again.

## State (2026-12-16, third chat)
- **Done:** the stage switch, set to stage 1 and pushed. **Next: step 2 of "To go live"**, one step at a time, and only after the owner says yes.
- `tests/civ-stage-test.js`: the old `civ.js` (`fixtures/civ-before-light.js`, `6dfbc0d`) and this one get the same world, clock, dice and 7,500 moves at stage 1; every
  answer, save, news line and Bubble must match. Then each stage has its own rules on and the later ones off, and each grace starts with its own stage.
- `tests/ui-stage-test.js`: opens every screen at stage 1 and fails on any control or word from a later stage. `civ-light-test` and `ui-light-test` always run at stage 7.
- All 32 test files pass at stage 1 and at stage 7 (14 rules, 18 screen).
- **Not done:** the tutorial doesn't mention the new mechanics (needed from stage 2 on).
- In a Linux sandbox the tests need `C:/Users/Fekre/aero-chat` mapped to the checkout with a `node -r` hook on `Module._resolveFilename`, and Electron 45 under `xvfb-run` with `--no-sandbox` (`npm i electron@45`, then `node node_modules/electron/install.js`).

**Not part of this build:** the glassing and the old galaxy after it. Those notes are for the test build: `OLD-GALAXY-HANDOFF.md`.
