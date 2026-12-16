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
They ship in stages: see the roadmap below.

### From the test build
- Named colonists (hover). `citizensOf` and the name lists are copied **verbatim** from `aerochat-legacy`, so the same people
  can board there. When the branches merge, keep one copy.
- The free Sunny Day sky follows the clock (soft tint, clear at noon).

## Old saves
`world.light.at` is set on first load. Crops already ripe and old colonies get their grace from then. Nothing else migrates.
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

**Not built yet: the stage switch.** The branch has all ten rules on. Before stage 1 can go live it needs one number, `CFG.lightStage`, that turns the
later rules off in `civ.js` **and** hides their buttons in `civ-ui.js`. Then each stage is a one-number change and an install. Watch out for:
- `world.light.at` is the start of the grace for ripe crops (stage 4) and old colonies' industry cost (stage 5). With stages, each needs its own start time.
- `civ-light-test` and `ui-light-test` should run at full stage, plus a check that stage 1 plays exactly like the live rules.

## To go live (nothing here is done; ask the owner first)
1. Build and test the stage switch, set to stage 1.
2. Merge the branch into the **working copy on the PC** (`C:\Users\Fekre\aero-chat`) first. `tools/sync.js repo` copies working copy to repo and would undo this otherwise.
3. `node tests/run.js all` on the PC.
4. `civ.js` and `server.js` changed: follow "Going live" in `DEVELOPING.md` (back up `%APPDATA%\AeroChat`, rebuild, the owner quits from the tray).
5. Later stages: raise the number, run the tests, install again.

## State (2026-12-16, second chat)
- **Done:** the old "Not done yet" list. `tests/ui-light-test.js` clicks every new control with a real mouse click (a covered button fails), and checks the sky,
  classic look, visitor view and news TV for overlaps at 1280, 1600, 1024 and 900 wide. All 30 test files pass: 13 rules, 17 screen (chat included).
- **Not done:** the stage switch; the tutorial doesn't mention the new mechanics.
- In a Linux sandbox the tests need `C:/Users/Fekre/aero-chat` mapped to the checkout with a `node -r` hook on `Module._resolveFilename`, and Electron 45 under `xvfb-run` with `--no-sandbox` (`npm i electron@45`, then `node node_modules/electron/install.js`).

---

# Handoff: the Frutiger Aero galaxy after the glassing

**Owner, 2026-12-16 13:16 to 13:17.** For whoever builds the Legacy Journey on `aerochat-legacy`. Nothing here is built.

When the test build goes live and the Harrow glasses the Frutiger Aero worlds, **that galaxy is not gone**:
1. The player can **go back to it**.
2. Their colonies are still there in a **destroyed state**: old buildings are wrecks that have to be rebuilt.
3. The glassing **kills everyone except a few civilians who were in a bunker**. **The president dies.**
4. The galaxy still has **some starter resources**, enough to rebuild, and **stays playable**.
5. **Galaxy view gets a switch** between the two games. Galaxy and colony buttons show only the game that is switched on.
6. The switch is **remembered across logins**.

## What this overrides
| Today, on `aerochat-legacy` | Needs to become |
|---|---|
| LEGACY-PLAN §5 "Lost forever: every colony, the old galaxy as a place you can act in"; §6 "unenterable, a memorial, not content" | Wrecked, enterable, rebuildable |
| `glassWorlds()` sets `pl.colony = null` and `pl.glass` | Keep the colony; buildings become wrecks; `pop` = the bunker survivors |
| `colonize` and `map` refuse or hide the old galaxy for `gen > 0` | The switch decides which galaxy the calls act in |
| One `res`, `tech`, `ships`, `home`, `colonies` per player | One set per galaxy, or each game will spend the other's stockpile |

## Suggested shape (a proposal)
- Keep per-galaxy state in `p.worlds[gen]` and swap the active set in one place at the top of `api()`.
- A wreck is `{ level: 0, wreck: oldLevel }`. Rebuilding costs a share of the old price. Every level check already treats 0 as not working.
- Store the switch on the **server**, as `p.view`, not in localStorage: that is what makes it survive logins and other devices.
- Raids, projects and events must keep running in both galaxies, or be switched off in one on purpose.
- The starter crate must cover a generator and a farm or mine, so the old galaxy can't deadlock (the landfall bug, again).

## The owner's answers (2026-12-16, second chat)
1. **Who lands in the new galaxy?** The old president's **heir**: the old president dies, and a new one keeps the old one's name or look.
   LEGACY-PLAN's "the president boards the Legacy Ship and lives" no longer holds.
2. **Who leads the old galaxy?** **A bunker survivor**: one of the named colonists (`citizensOf`) takes over. So each galaxy has its own president.
3. **How many survive?** **A fixed few**, the same number in every colony. Five was the example given; put it in `CFG`.
4. **Technology and ships?** **Starter resources only.** Research and fleet both start over in the old galaxy.

Follow-ups for the builder: research being gone means the starter crate and the rebuild costs must work with an empty tech tree, and rebuilding
may not need a building's old research. Still open: whether the heir keeps the name, the look or both.
