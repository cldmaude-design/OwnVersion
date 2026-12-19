# Citizen lives (Star Colonies stage 27) + What's new

Branch `claude/citizen-lives-27`, built on `claude/hybrid-port` (stage 26: Research Labs, stages 9 and 10, the long climb), which is built on the live build `fa9b6f9`.
First made as stage 26 on `claude/citizen-lives`; moved to 27 because hybrid-port already uses 26.

## What it changes
- **Citizens (all behind `on(27)`):** every colonist has a name, an age, a family and a home (one home per Habitat Dome level, up to 6 people). Every new colonist is born, to grown-ups in a home with room. Colonies start with grown-ups only.
- **Kids:** grow 1 colony year per real hour and start work at 12.
- **Kids are safe:** raids and hunger (stage 10) take grown-ups only, and always leave at least one grown-up. Raid reports and the colony's "Remembered" list name who was lost, and to what (a faction or hunger). Kids left alone move in with a family that has room.
- **Screens:** a People tab (homes, births, kids growing up, the lost), a citizen card, extra lines in the raid report and in "While you were away".
- **Look:** kid and baby pixel sprites (`tools/pixel-kids.js` makes `public/art/px-kid-*` and `px-baby-*`).
- **What's new:** dated notes in `whatsnew.js`, one for stage 26 and one for 27. Each player sees the notes since they last read them, once, after signing in.
- **Stage:** `CFG.lightStage` defaults to 27. `AEROCHAT_LIGHT_STAGE=26` gives hybrid-port's stage 26 exactly.
- **sync.js** sends `whatsnew.js` with the server files (server.js loads it; without it the restart crashes).

## Balance
- Population, growth, housing, crew, taxes and food are unchanged: the feature names, sorts and ages the colonists already counted.
- `FOLK.yearMs` (1 colony year = 1 hour) is used only for ages.
- Rule changes: a lost raid, or hunger, always leaves the kids and at least one grown-up, so a colony with many kids loses a little less.
- `hybrid-sim --verify --runs 3 --stage 27` matches 3 of 3 (it now ignores who the citizens are, which depends on when a view first met them).

## Tests
- `tests/civ-citizens-test.js` (19 checks, hunger included); `civ-stage-test` has 3 citizen rules at 27 and checks stages 26 and 27.
- Run in the cloud: `node tests/run.js node` 44 of 44 at stage 27, 23 of 23 with `AEROCHAT_LIGHT_STAGE=26`.
- **Not run:** the Electron screen tests (`node tests/run.js ui`), on Joey's PC. The People tab could trip a screen test that counts colony tabs.

## Sending it live
`tools/send-labs-and-citizens-live.bat` (double-click on Joey's PC): downloads this branch, backs up and copies every file changed since `fa9b6f9` into `C:\Users\Fekre\aero-chat`, runs the node tests, shows the dry run, sends only after you type YES.
Hunger switches on with stage 26: colonies with no Food start losing colonists 2 hours after it goes live.
If it goes live much later than 2026-12-19 05:00 UTC, set `at` in the two top entries of `whatsnew.js` to the time it goes live.
