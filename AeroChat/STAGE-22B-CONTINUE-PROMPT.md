# Prompt to continue stage 22b (built, not finished)

Repo mickyy212/testbuild, branch `claude/pets-22b`. Fetch first; if anything is newer, tell me. Keep working on this branch. Nothing goes live. The owner approved the art and the picks below.

## Read
`AeroChat/STAGE-22-23-PETS-PLAN.md` (stage 22b and "Result of 22b so far") and the stage 22b lessons in `AeroChat/DEVELOPING.md`. Don't re-read the whole diff.

## State
- Built: adventures, 40-sticker book with crumbs, travelling together, pet friends and gifts, food stats, eight adult forms in both looks, friendship level with tricks and lines, two find-only hats, four find-only toys. Also the stage 21 leftovers: pixel icons for 🎲, 🔀 and the scientist.
- `run.js node`: 29 of 29 passed. `ui-pet-trip-test` passed; after that one sentence on the "away" card was reworded ("is visiting the beach").
- NOT done: the full `run.js ui`. It was stopped partway, so there is no result. `ui-pet-care-test` has not run since the new screens were added.

## Left to do
1. `cd AeroChat && node tools/cloud-setup.js`. If an Electron was cut off before, move `~/.config/Electron` away.
2. `NODE_OPTIONS="-r /root/.aerochat-tests/map.js" node tests/run.js ui-pet`, then `... run.js ui` once (up to 10 minutes, as its own command). Fix what fails.
3. Look at the eight forms' idle moves and tricks (`/me shows off`) in the page. Only the Explorer trick was seen on a screenshot.
4. Set the plan's title and "Result" to finished, push to `claude/pets-22b`, then stage 23 can start with `STAGE-23-PROMPT.md`.

## Tell the owner
- 22a and 22b don't have Star Colonies stage 20 (`claude/aero-month1`) or the 7 newest commits of `aerochat` (voice rooms, Requests room). Trial merges into 22a conflicted: `aerochat` in `index.html`, `server.js` and `tests/run.js`; `aero-month1` in `DEVELOPING.md` and `tests/run.js`. Best merged before going live.

## Rules
Push only to `claude/pets-22b`. Don't touch aerochat, aerochat-legacy or real data. Next free test port: 8837 (never 8791). Short replies, plain English.
