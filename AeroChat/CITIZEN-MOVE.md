# Moving between colonies (Star Colonies stage 28) + What's new

Branch `claude/citizen-move-28`, built on `claude/citizen-lives-27` (stage 27, citizen lives), which is built on `claude/hybrid-port` (stage 26) and the live build `fa9b6f9`.

## What it does (all behind `on(28)`)
- In the 👪 People tab, a **🚚 Move to another colony** box: pick another of your colonies and who goes, then send the shuttle.
- **Who:** a whole family (one home, kids and all), or 1 to 6 grown-ups. Kids never travel without their family, and a home with kids always keeps a grown-up.
- **Price per person** (`CFG.move`): 🪙 75 Money or half an hour of your Money per hour, whichever is more, plus 🌽 20 Food. A kid costs half. Paid on boarding.
- **Flight:** like a ship at speed 6 (`travelMs`) plus 3 minutes to board. While they fly they don't work or pay taxes.
- **Limits:** the colony they leave keeps at least 2 colonists, with a grown-up among them. The other colony needs free homes for all of them (shuttles already on the way count). Nobody moves while raiders are coming to either colony (no dodging raids). 2 shuttles on the way at once.
- **Landing:** they move into one home together if there is one with room. Their citizen card says where they came from. If the other colony lost its room (or is gone) while they flew, they fly back home; a family with kids stays together. Nobody is ever left in space: shuttles land even if the stage is switched off again.
- **What's new:** a `move-1` note at the top of `whatsnew.js`, with a button that opens the People tab.

## Why this price
- A baby takes 12 hours to start work, so a grown-up who lands and works at once is worth a lot to a new colony. Births are free, so moving must cost something real.
- The fixed 75 Money keeps it meaningful for new players (the second colony's land costs 500). The half hour of income keeps it meaningful for rich players: a family of 6 grown-ups costs 3 hours of income.
- Food is the trip's rations and ties it to the farming loop.
- Change the dials in `CFG.move` (money, hours, food, kidShare, seats, keep, atOnce, spd, boardMin).

## Stage
`CFG.lightStage` defaults to 28. `AEROCHAT_LIGHT_STAGE=27` gives stage 27 exactly (no box, `civ.move` answers Unknown request).

## Tests
- `tests/civ-move-test.js` (31 checks); `civ-stage-test` has a stage 28 rule and checks stage 28.
- Run in the cloud: `node tests/run.js node` 45 of 45 at stage 28, 24 of 24 with `AEROCHAT_LIGHT_STAGE=27`. `hybrid-sim --verify --runs 3 --stage 28` matches 3 of 3.
- **Not run:** the Electron screen tests (`node tests/run.js ui`), on Joey's PC. The new box is only in the People tab.

## Sending it live
Not sent. Stage 29 (`MARKET-BUY-ANY.md`, branch `claude/project-thread-0g10dx`) is built on top and its send file sends stages 26 to 29 together. On GitHub this work is on branch `claude/project-thread-3fq3r6` (same commit as `claude/citizen-move-28`). `tools/send-labs-and-citizens-live.bat` now downloads that branch, so it sends stages 26, 27 and 28 together. If it goes live much later than 2026-12-19 06:00 UTC, set `at` in the top entry of `whatsnew.js` to the time it goes live.
