# 24 hours without Food before starving (Star Colonies stage 30) + clearer What's new notes

**2026-12-19: the grace is now 12 hours (`CFG.hungerGrace` 12), Joey's call.** Note: colonists eat and go hungry only during the first day (`offlineHours` 24) after the owner was last on, so a player away for a day or more with no Food now starves for up to 12 hours (about 45% of colonists, never kids or the last few). With 24 hours a long break never starved anybody. What's new note `hunger12-1`. Back to 24: set `hungerGrace` to 24.

Branch `claude/project-thread-bcj3az`, built on `claude/project-thread-0g10dx` (stage 29), which is built on `fffe416` (stages 26 to 28, live).

## What it does (behind `on(30)`)
- **24 hours instead of 2.** `hungerGrace()` is `CFG.hungerGrace` (24) from stage 30 on and `CFG.hungerGraceOld` (2) before. `starve()`, the colony view (`v.hunger.grace`) and the rule book (`CFG.light.hungerGrace`) all use it. After the 24 hours nothing changes: about 5% of the colonists an hour (`starveRate`), never the last 2 (`starveFloor`), and from stage 27 never kids or the last grown-up.
- **Colonies already hungry when it goes live** keep `col.hungry`, the hours they have gone without Food. So the 24 hours count from when their Food ran out: a colony 8 hours in stops losing people for 16 hours; one past 24 hours keeps starving. Nobody already lost comes back (`col.pop` is not touched).
- **Messages.** The low Food warning and the out-of-Food warning now say colonists start to starve after 24 hours. New at stage 30: a reminder per colony when 6 hours of the grace are left (`CFG.hungerRemind`). The starving message says it comes after 24 hours without Food. Texts take the hour count from `hungerGrace()`, so stage 26 to 29 say 2 hours.
- **On the page** (`public/civ-ui.js`): the Food line on a colony's Overview, the Food tooltip, the welcome-back card and the "Dinner time" tutorial step all say how many hours colonists can go without Food (`LT().hungerGrace`), instead of a fixed "2 hours".
- Unchanged: colonists only eat and get hungry during the first day after the owner last played (`offlineHours`), and they recover twice as fast as they get hungry.

## What's new (`whatsnew.js`)
- New entry on top, `hunger24-1`. Its `at` is 2026-12-19 08:00 UTC: if it goes live much later, set it to the time it goes live.
- `buyany-1`, `move-1`, `citizens-1` and `labs-1` are reworded as plain, whole sentences. Their ids are unchanged, so players who already read them don't see them again. `labs-1` now says 24 hours.

## Stage
`CFG.lightStage` defaults to 30. `AEROCHAT_LIGHT_STAGE=29` gives the 2 hours again.

## Tests
- `tests/civ-hunger-test.js` (21 checks), in `run.js` node and quick. `civ-stage-test` has a stage 30 rule and checks stage 30 (its stage 26 starving rule now starts 30 hours in). `civ-buyany-test` finds its note by id. `ui-orders-test` expects the new Food line wording.
- Run in the cloud: `node tests/run.js node` 47 of 47; with `AEROCHAT_LIGHT_STAGE=29` 26 of 26; `hybrid-sim --verify --runs 2 --stage 30` 2 of 2.
- **Not run:** the Electron screen tests (Windows only).

## Sending it live
Not sent. `tools/send-labs-and-citizens-live.bat` downloads this branch and copies every file changed since `fffe416`, so it sends stage 29 and stage 30 together.
