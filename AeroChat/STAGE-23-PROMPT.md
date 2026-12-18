# Prompt for stage 23 (together). Run it after 22b is finished.

Repo mickyy212/testbuild. Build stage 23 of better pets (together). Start from branch `claude/pets-22b` and make `claude/pets-23`. Fetch first. If `claude/pets-22b` doesn't exist or 22b isn't finished, stop and tell me. If anything is newer, tell me.

## Read first
- `AeroChat/STAGE-22-23-PETS-PLAN.md`: rules for every part, results of 22a and 22b, stage 23 (parts 8 to 11), "For the builder".
- `AeroChat/DEVELOPING.md`: "Before every new stage" and the lessons of 22a and 22b.

## Before code
Show me the efficiency check in a few lines, plus a short plan with the choices the plan leaves open (race length and luck, how often the room pet gets sick, how eggs mix looks). Wait for my yes.

## Build, one at a time, in this order
1. Races (2 to 6 pets, about 30 seconds, the server decides the result) and two mini-games, catch the bubbles and copy the pattern, instead of the guessing game. All pet games together stay at 15 Bubbles a day.
2. The room pet in the Lobby: anyone can feed and play with it, it remembers who helped, and there is a weekly scrapbook page. When it's sick, three people cure it; with fewer than three active that day, one is enough. It can always be cured.
3. Eggs from two best friends' pets: both owners must say yes, and each gets one. Your first pet stays; switch pets on the pet card. Reuse the Star Garden swap (`rest()` and `comeBack()` in `pet.js`).
4. The desktop pet, last: a see-through Electron window in `desktop/`, off by default. Clicks outside the pet go to the desktop. It reacts only to AeroChat and never reads typing in other programs. I have to try this one on my PC, so tell me what to check.

If 1 to 3 fill the chat, push them and leave the desktop pet for its own chat.

## How
- `pet.js`: new rules behind the next free number in `CFG.stage`, every number in `CFG`, new save fields in `ready()`. Old saves must keep working.
- Chat actions go through `petEvent()` in `server.js` and `onPet()` in `index.html`. No lines in the message log. Blocked people can't touch your pet, race it or make an egg.
- Nobody is punished for being away, and no pet is needed to win in Star Colonies.

## Tests
- `cd AeroChat && node tools/cloud-setup.js`
- While building: `NODE_OPTIONS="-r /root/.aerochat-tests/map.js" node tests/run.js pet-`
- At the end: `run.js node`, then `run.js ui`, as two commands. If a run gets cut off, see the 22a lesson about the leftover Electron.
- New tests go in the lists in `tests/run.js`. Use a port no other test uses, never 8791.
- Must cover: the server decides races, the 15 Bubbles limit, the sick room pet can always be cured, both owners agree to an egg, the desktop pet is off by default.

## Rules
- Push only to `claude/pets-23`, only when tests pass. Don't touch aerochat, aerochat-legacy or my real data. Nothing goes live and no installer gets installed.
- Short replies, plain English. Show me one or two screenshots.
- Finish with: results in the plan, lessons in DEVELOPING.md, and a prompt for going live with stages 22 and 23.
