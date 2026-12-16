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
All ten ship together. The plan advised staging them, so watch raid reports for the first days.

### From the test build
- Named colonists (hover). `citizensOf` and the name lists are copied **verbatim** from `aerochat-legacy`, so the same people
  can board there. When the branches merge, keep one copy.
- The free Sunny Day sky follows the clock (soft tint, clear at noon).

## Old saves
`world.light.at` is set on first load. Crops already ripe and old colonies get their grace from then. Nothing else migrates.
`tests/fixtures/world-pre-light.js` is a world saved by the real `6dfbc0d` code, and the new test loads it.
On `aerochat-legacy`, `civ-legacy-migrate-test` compares byte for byte with pre-legacy `civ.js`: it needs a new fixture after a merge.

## To go live (nothing here is done)
1. Merge the branch into the **working copy on the PC** (`C:\Users\Fekre\aero-chat`) first. `tools/sync.js repo` copies working copy to repo and would undo this otherwise.
2. `node tests/run.js` on the PC.
3. `civ.js` and `server.js` changed: follow "Going live" in `DEVELOPING.md` (back up `%APPDATA%\AeroChat`, rebuild, the owner quits from the tray).

## State at the end of the first chat (2026-12-16 13:40)
- **Done:** everything in the tables above. 13 rule test files pass (97 new checks in `tests/civ-light-test.js`), and the 10 Star Colonies screen tests pass.
  Screenshots checked at 1280x800 and 1024x700, overlap scan also at 1600x900 and 900x700.
- **Not done yet:**
  1. A screen test that clicks the new controls (preparations, Emergency Shield, project pledge, capstone card, pet move, wilted crop). The rules behind them are tested; the buttons have only been drawn, not clicked.
  2. A look at the dusk and night sky tint, the classic look (`?classic`), a visitor's view with the action bar, and the news TV.
  3. The chat screen tests (`node tests/run.js ui`): not run, chat pages weren't edited. Tutorial text doesn't mention the new mechanics.
  4. At 1024 wide, two building pairs still touch slightly, and Back to Chat wraps to a second row.
- In a Linux sandbox the tests need `C:/Users/Fekre/aero-chat` mapped to the checkout with a `node -r` hook on `Module._resolveFilename`, and Electron under `xvfb-run` with `--no-sandbox`.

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

## Questions for the owner
1. LEGACY-PLAN says the president boards the Legacy Ship and lives. If the president dies in the glassing, who lands in the new galaxy: a new president, or the same one, with only the old galaxy's office left empty?
2. Who leads the old galaxy afterwards? A survivor from the bunker could take over.
3. How many survivors per colony: a fixed few, or more with a bigger colony?
4. Do old technology and ships survive for the old galaxy, or is it starter resources only?
