# Stage 37: pets more like Tamagotchis (PLAN ONLY, not built)

**Status: plan and questions. Nothing is built.** Don't build until Chris answers the questions below.
Request: Edible, Requests room, approved: "make my pet more like tamagotchis".

## What a Tamagotchi is (the parts people mean)
1. **It needs you, on a clock.** Hunger and happiness hearts drain; it calls for attention (a beep) and you answer.
2. **Care mistakes matter.** Ignoring a call counts against you, and **how well you cared decides what it grows into**.
3. **Chores.** Poop to clean, lights to turn off at bedtime, medicine when sick, discipline when it misbehaves.
4. **It can be lost.** Neglect long enough and it leaves or dies, and you start again from an egg.
5. **Small screen, simple buttons, mini-games** (left/right guessing) that cost weight and give happiness.

## Where ChrisChat's pets are today
- **Before stage 22 the pets were exactly this.** `pet.js` `step()` (still in the file, used when `CFG.stage` < 22):
  hunger, fun, energy, weight, discipline, poop, sickness and medicine, scolding, lights, care mistakes that pick
  the adult form (Radiant / Cheery / Scruffy), and floating off to the Star Garden after about 2½ days of neglect.
- **Stage 22 removed it on purpose:** "can't die and asks for nothing" (top of `pet.js`). Needs have a floor of 5,
  any visit perks it up, poop tidies itself, sickness passes by itself, and the adult look comes from the bond and stats.
- Kept since then: feeding with tastes, toys, two mini-games, adventures, friends, sticker book, looks, naps (stage 36).

So the work is mostly choosing which of the old rules come back, and for whom, not building them from scratch.

## Options
| | What | Size | Risk |
|---|---|---|---|
| **A. Classic mode, per player (recommended)** | A switch on the pet card: "🥚 Classic care (like a Tamagotchi)". On: the needs drain without a floor, calls for attention, chores, care mistakes pick the adult form, and neglect can send it to the Star Garden (with warnings first). Off: today's gentle pet. Each player chooses. | Medium | Low: nobody's pet changes unless they turn it on |
| B. Everyone gets the stricter rules | Bring back the old needs and chores for all pets | Medium | High: pets of players who are away could be lost; stage 22 was made to stop that |
| C. Only the feel, no risk | Attention calls, chores and care mistakes that change the adult look, but no floor removed and nothing can be lost | Small to medium | Low |

## Questions for Chris (answer before building)
1. **A, B or C?** (A recommended.)
2. **Can a pet be lost** in Classic mode (floats off to the Star Garden after neglect), or only get sad and scruffy?
3. **How strict is the clock?** e.g. a call for attention every 2 to 4 hours while you're on, and how long you have to answer before it's a care mistake (old rule: 1 hour).
4. **Do nights and being away pause it?** (Suggested: yes at night, Midnight to 8 AM ET, and half speed while you're offline, so nobody loses a pet over a weekend.)
5. **Which chores come back:** poop cleaning, lights off at bedtime, scolding, medicine? All four, or some?
6. **Rewards** for good care in Classic mode: extra Bubbles, a special adult form, a badge on the pet?
7. **Beeps:** a sound and a desktop notification when it calls for you? (Off by default for people who mute.)

## How it would be built (for A)
- `pet.js`: a per-pet `classic` flag in `ready()` (old saves default off). In `step22`, when `classic`: no `CFG.floor`, no auto-tidy,
  sickness needs medicine, calls for attention (`L.call`), care mistakes as in the old `step()`, and the old adult forms by mistakes.
  Reuse the old `step()` helpers instead of copying them. Every number in `CFG.classic`.
- Server: an action `classic` (on/off; turning it off is always allowed, turning on only for a hatched, healthy pet).
- Page: the switch and a short explanation on the pet card; the old chore buttons come back only in Classic mode; a call shows in the strip and as a notification.
- Tests: `tests/pet-classic-test.js` (rules, with a clock) and a screen check on the pet card. Old pet tests must pass unchanged with Classic off.
