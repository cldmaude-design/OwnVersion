# Prompt: going live with better pets (stages 22a, 22b and 23)

Paste this into a new Claude Code chat on the owner's PC, only when the owner says pets should go live. **Nothing here has happened yet. Nothing is live.**

## Where things are (2026-12-18)
- Pets 22a, 22b and 23 are on `claude/pets-23` (22b alone on `claude/pets-22b`). Switch: `CFG.stage` in `pet.js`, default 24 (= stage 23). `AEROCHAT_PET_STAGE=23` gives 22b, `22` gives 22a, `21` the old pet.
- `claude/pets-23` is built on Star Colonies stage 19 plus stage 21 (art). It does **not** have stage 20 (`7871ee5`, `f110933` on `claude/aero-month1`) or the 7 live chat commits on `aerochat` (voice rooms, Mod role, Requests room and others). Merging them clashes in `tests/run.js`, `civ.js` and `DEVELOPING.md` (stage 20), and in `server.js`, `public/index.html` and `tests/run.js` (live chat). An installer without the live chat commits would take those features away.
- The Hybrid installer steps (`INSTALLER-BUILD.md`) cover Star Colonies 1 to 17 and are still not live. Hybrid and pets go live together or separately: the owner decides.
- The desktop pet (part 11) is not built. It gets its own chat.

## Rules
All commands are PowerShell. **Ask the owner before each numbered step and wait for the yes.** Never push to `aerochat` or `aerochat-legacy` without the owner's yes. Never touch `%APPDATA%\AeroChat` except the backup in step 4.

## 1. One branch with everything (on GitHub, the owner's yes first)
Make `claude/hybrid-pets` from `claude/pets-23`, merge `claude/aero-month1` (stage 20) in, then `aerochat` (live chat). Fix `tests/run.js` by keeping both sides' test names. In `server.js` and `index.html` keep both sides; the pet parts sit in their own blocks (`// ---------- stage 23` and `pets in the chat`), so a clash is usually two new blocks next to each other. Anything else: stop and show the owner.

## 2. Test in the cloud or on the PC
`node tools/cloud-setup.js` (cloud only), then `node tests/run.js node` and `node tests/run.js ui` as two commands. All must pass. Look at `together-1-roompet.png` and `together-4-race.png`.

## 3. Build the installer
Follow `INSTALLER-BUILD.md` steps 3 and 4 with `--ref claude/hybrid-pets` instead of `hybrid-1-17` (step 2 there is already done by step 1 here). It keeps its NOT-LIVE name. Don't run it.

## 4. Going live (the owner's yes for each part)
1. The owner quits AeroChat from the tray. Back up `%APPDATA%\AeroChat` to `%USERPROFILE%\Documents\AeroChat-backup-<date>`.
2. Install. Start it. Check: a pet shows in the chat strip, Pebble sits in the Lobby, `/race` with a second account, the card shows "Catch the bubbles". Old pets are still there with their names.
3. If anything is wrong: quit, copy the backup back, install the previous `AeroChat-Setup.exe`.

## What the owner should know
- Pets can't die or nag any more; a pet that died under the old rules can come home from the Star Garden.
- Pet games, races and eggs never add Bubbles beyond the old 15 a day.
- `roompet.json` is new in the data folder. Deleting it gives a fresh Pebble.
