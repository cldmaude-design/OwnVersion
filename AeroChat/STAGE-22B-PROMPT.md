# Prompt for the next chat (stage 22b: adventures, friends, growing up)

Repo: mickyy212/testbuild. Build stage 22b of better pets. Start from branch `claude/pets-22a` and make `claude/pets-22b`. Fetch first; if anything is newer, tell me.

Read, in this order: `AeroChat/STAGE-22-23-PETS-PLAN.md` (stage 22b, "Result of 22a", "For the builder"), then in `AeroChat/DEVELOPING.md` the lessons of stage 22a and "Before every new stage".

## First, before code
1. Efficiency check, in a few lines.
2. The art: draw ONE adult form on all four species, in both looks (`pxpet.js` and `petSVG`), show me, and wait for my yes before drawing the other seven.

## Then build
Parts 4 to 7 of the plan: adventures and the collection book, pet friends and gifts, food stats, eight adult forms.
- Rules behind `on(23)`-style checks in `pet.js`: pick the next free number for 22b and raise `CFG.stage`. Every number in `CFG`. New save fields in `ready()`.
- `bond` (days together) already counts up and never goes down: use it for the friendship level.
- `patBy`, `visits` and `petEvent()` are there for pet friends.
- Each of the 8 foods in `FOODS` gets a stat, two per stat.
- Send Star Colonies one of the three old form names (`petOf` in `server.js`), taken from the friendship level.

## Tests
- `cd AeroChat && node tools/cloud-setup.js`, then `NODE_OPTIONS="-r /root/.aerochat-tests/map.js" node tests/run.js pet-` while building. At the end `run.js node` and `run.js ui` as two commands.
- Next free test port: 8835 (never 8791).

## Rules
- Push only to `claude/pets-22b`, only when tests pass. Don't touch aerochat, aerochat-legacy or my real data. Nothing goes live.
- Short replies, plain English. End with a prompt for stage 23.
