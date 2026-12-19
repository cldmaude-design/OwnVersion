# Citizen lives (Star Colonies stage 26) + What's new

One commit on top of `claude/explore-pacing` at `fa9b6f9` ("Fix sign-on hang", the live build).
Nothing here has been pushed or sent live.

Files in this folder:
- `0001-Star-Colonies-stage-26-citizen-lives-kid-sprites-and.patch`: the commit, made with `git format-patch --binary` (has the new sprite PNGs)
- `citizen-lives.bundle`: the same commit as a git bundle, if the patch won't apply
- `whats-new.png`: how the What's new window looks after signing in

## What it changes

- **Citizens (all behind `on(26)`):** every colonist gets a name, an age, a family and a home. There's one home per Habitat Dome level, up to 6 people. Every new colonist is born, to grown-ups in a home with room. New colonies and colonies from before this update start with grown-ups only.
- **Kids:** they grow 1 colony year per real hour and start work at 12. Raids only take grown-ups and always leave at least one. Raid reports name who died. Kids left alone move in with a family that has room.
- **Screens:** a new People tab with homes, births, kids growing up and the colonists lost in raids. There's also a citizen card, and extra lines in the raid report and in "While you were away".
- **Look:** kid and baby pixel sprites (`tools/pixel-kids.js` makes `public/art/px-kid-*` and `px-baby-*`). Each family wears one suit colour. Kids play on the map and never take jobs. Babies stay home.
- **What's new:** dated notes live in `whatsnew.js`. On sign-in, each player sees the notes since they last read them, once. A player whose account is newer than a note never sees that note.
- **Stage:** `CFG.lightStage` now defaults to 26. Run with `AEROCHAT_LIGHT_STAGE=25` to turn citizens off.

## Balance

- **Same numbers:** population, growth per hour, housing, crew, taxes and food are exactly today's. The feature only names, sorts and ages the colonists who are already counted.
- **Ages only:** "1 colony year = 1 hour" is one constant (`FOLK.yearMs`) used only for citizen ages. No game clock, speed, timer, market, business, research or raid time uses it.
- **One small rule change:** a lost raid always leaves at least one grown-up alive, so a colony that's mostly kids loses a little less.
- **Kids and jobs:** kids still count for jobs in the numbers (crew efficiency is unchanged). They just aren't drawn working.

## Apply

```
git checkout claude/explore-pacing
git checkout -b claude/citizen-lives
git am <path>/0001-Star-Colonies-stage-26-citizen-lives-kid-sprites-and.patch
```
If `git am` fails: `git am --abort`, then `git fetch <path>/citizen-lives.bundle claude/citizen-lives:claude/citizen-lives`.

## Tests

- New test: `tests/civ-citizens-test.js`, 17 checks. It's in the `node` and `quick` groups of `run.js`.
- **Already run here:** on Linux, `node tests/run.js node` passed 40 of 40 at stage 26, and 21 of 21 with `AEROCHAT_LIGHT_STAGE=25`.
- **Not run yet:** the Electron screen tests (`node tests/run.js ui`). These need Joey's PC.
- **Before going live:** run `node tests/run.js all`. The new People tab could trip a screen test that counts or clicks colony tabs.
- **Test paths:** the tests load the game from `C:/Users/Fekre/aero-chat/`. Point them at the worktree first, as LIVE-NOW.md says, and put the paths back before committing.

## What's new entry

Set `at` in the top entry of `whatsnew.js` to the time it goes live, if that's much later than 2026-12-19 05:00 UTC.

## Rule for CLAUDE.md

Add this to the repo's CLAUDE.md:

> **What's new:** every update sent live adds one entry at the TOP of `AeroChat/whatsnew.js`, with a new `id`, `at` set to when it goes live, an icon, a short title and 2 to 5 plain-English points about what players will notice. Skip it only for fixes players can't see. Players see each entry once, after signing in.
