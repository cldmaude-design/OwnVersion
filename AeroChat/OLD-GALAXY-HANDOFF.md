# Handoff: the Frutiger Aero galaxy after the glassing

**Not part of the Hybrid build** (`ULTRALIGHT-UPDATE.md`). This belongs to the test build, `aerochat-legacy`, and happens only when that goes live.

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
5. **What starts the glassing?** (15:21) When the final playable test copy goes live, **a button that only the Admin account has** triggers the glassing
   and the move to the new game. It doesn't start on its own. Check for the admin on the server too, not only by hiding the button.

Follow-ups for the builder: research being gone means the starter crate and the rebuild costs must work with an empty tech tree, and rebuilding
may not need a building's old research. Still open: whether the heir keeps the name, the look or both.

## Added by the owner (2026-12-16, 15:47)

**A glassed planet turns into a wasteland, and gets its old look back as its habitability goes up.**
So the planet needs to remember how it looked before the glassing. Not built yet, and not part of the Hybrid build.
