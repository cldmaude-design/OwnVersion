# Stages 8 to 10: the next build after Hybrid

**Stage 8 is built (the owner authorized it on 2026-12-16), and is now part of `claude/aero-ultralight`. It goes live together with stages 1 to 7 (`GO-LIVE.md`). Not installed, not live yet. Stage 10 is not to be started.**

**You are on `claude/aero-stage9`: Hybrid (stages 1 to 8) at `b494141` plus stage 9, set to stage 9. `claude/aero-ultralight` stays at stage 8, and `GO-LIVE.md` is about that branch. Merging, installing and going live each need the owner's yes.**

## The plan (owner's decision, 2026-12-16)
1. **Stages 1 to 7 are the Hybrid build.** All seven get completed, then go live once (`ULTRALIGHT-UPDATE.md`). All seven are done on the branch, not live yet.
2. **Stages 8 to 10 are the next build.** The owner had stage 8 built early, to go live together with 1 to 7.

| Stage | What | Status |
|---|---|---|
| 8 War economy | Ties resources and combat together (below) | **Built and tested**, goes live with 1 to 7 |
| 9 Expeditions | Exploring that never runs out, and a welcome-back card (below) | **Built** on `claude/aero-stage9` only. Not merged, not live |
| 10 Supply orders and discovery museum | Helping friends, and a shared collection (plan at the end) | **Planned, not built.** Start only when the owner says so |

## Stage 8 as built
| Idea | Rule | First numbers, to be tuned |
|---|---|---|
| Raid odds | The raid card shows the chance to hold, what each choice changes, and the most a loss can cost | |
| Fairer waves | Holding one Shard Hive wave is a partial loss. Today, equal strength wins 25% there and 50% elsewhere | Losses halved, no building hit, no ship destroyed |
| Bonuses add up | Garrison Alert and Divert Power add instead of multiplying | 1.8× instead of 1.95× |
| Raid supplies | Pay for a boost during the warning: Turret ammo or Hull plating | +20% colony defense; ships +15% and half damage. Cost grows with the raid |
| Meals | Colonists eat Food; a well fed colony makes more and grows faster. Running out only ends the bonus | 0.3 Food per colonist per hour, never the last 50. +5% production, +25% growth |
| Raider nests | A raid reveals a nest that everyone can strike together. Ships really fly there, so they can't guard meanwhile | Open 6 h, 1.5× the raid's strength |
| Salvage | Cargo Ships and Star Cruisers bring Metal and Titanium home from a destroyed nest | Wreck stays 3 h |

## Where the work is
- In `claude/aero-ultralight`, set to stage 8 (`CFG.lightStage`). Stages 1 to 7 alone: commit `f45020e`. `claude/aero-stage8` was the building branch and is no longer needed.
- Everything is behind `on(8)` / `lit(8)`: with `lightStage: 7` it plays like Hybrid. All 36 test files pass at stage 8. `server.js` is untouched.
- **Rules** (`civ.js`): `raidOdds`, `raidPlan`, `SUPPLIES`, `case 'supply'`, `fedNow`, `advance` (meals), `openNest`, `nestArrive`, `clearNest`, `salvageArrive`, `nestView`, `case 'nestsend'`.
- **Screens** (`civ-ui.js`): `oddsLine`, `riskLine`, `supplyBox` (raid card), `nestCard` (Hub, Today), `.cv-meals` (Overview), the nest on the Star Map. Tutorial: meals and odds in Survival, nests in The Hub.
- **Tests:** `civ-war-test` (rules; the odds on the card are checked against 1,500 battles each), `ui-war-test` (screens), and the stage 8 lines in `civ-stage-test`.
- **Not done:** balancing after real play. The numbers are the first ones from the table above. Look at: meals early on, nest health for a lone player, how often supplies turn a lost raid into a sure win.

## For stages 1 to 7, before going live
- Done: Live's contracts fix (`9245e5a`) is merged into the branch, all 34 test files pass. If `aerochat` gets newer commits before going live, merge those too.
- If the owner says yes in the go-live chat, the live world restarts once as **Galaxy 2.0**, with a one-time Migrate button: see `ULTRALIGHT-UPDATE.md`. It resets all research, so nobody is locked out of the new tier-5 partners.

## Stage 9 as built (the owner authorized it on 2026-12-16)
Why: a new world has 36 planets to find, each only once. After that Explorers, the Meteor Shower and both top Exploration researches had nothing left to do.

| Idea | Rule | First numbers, to be tuned |
|---|---|---|
| Signals | Open spots on the Star Map, for everyone. Each captain can visit each one once, so nobody races a friend | 3 at once, 18 to 30 h each, always one easy one. 50 / 35 / 15% for ★ / ★★ / ★★★ |
| Expeditions | Send 1 to 3 ships, choose when they arrive: two risky choices or play it safe. Six kinds of signal (`SIGNALS`) | Reward × 1 / 1.8 / 3, 5 Bubbles per star |
| Chances | Firepower, cargo space or scouting against what the choice asks for. Shown before the flight and when choosing | Exactly enough = 75%, always 5 to 95% |
| Going wrong | Damaged ships, or home 90 min later. Never destroyed | 25 to 45% of health |
| Together | Up to 3 captains. The one who started it chooses, everybody gets a full share, helpers can call their ships home | |
| Lead away | Ships wait, then play it safe by themselves | 12 h |
| Research | Scanners, Thrusters, Discovery Matrix and Survey also work on expeditions. Rare Planet Detection: +10% on every chance | |
| Welcome-back card | Stockpile changes, raids, what finished, what is ready. Stays until it is closed | After 3 h away |

- **Rules** (`civ.js`): `SIGNALS`, `SKILLS`, `SAFE`, `addSignal`, `expTick`, `expArrive`, `expHave`, `expChance`, `expDecide`, `homeward`, `signalsView`, `expView`, `recap`, `recapView`, `case 'expsend'`, `'expchoose'`, `'expleave'`, `'recapok'`. `api` is now a thin wrapper around `play`: it remembers the stockpile (`lastRes`) for the card.
- **Screens** (`civ-ui.js`): `.cv-sig` in `openMap`, `signalPlan` (planning), `expBox` (flying, choosing), `expCard` (Hub, Today), `showTrip` (result), `openRecap`. Tutorial: one step in Ships & exploring, one in The Hub.
- A signal has no planet: its ships carry `mission.xy` instead of `mission.to`. Ships have no way back (`back: null`) until the lead chooses; if stage 9 is switched off, `settlePlayer` sends them home.
- **Old bug fixed on the way, from stage 9 on:** the badges on the menu buttons (🎁, 🚨, 👾) were written after a `return` in `nav`, so nobody ever saw them.
- **Tests:** `civ-exp-test` (rules; the chances on the card against 2,000 real ones each), `ui-exp-test` (screens, port 8824), and the stage 9 lines in `civ-stage-test`.
- **Not done:** balancing after real play. Look at: do three signals a day feel like enough, does anyone team up for ★★★, are 95% chances too easy for a big fleet. Next: stage 10, below.

## Stage 10: the plan (from the stage 9 chat, 2026-12-16; nothing is built)
Why: the 15 goals are one-time, and expeditions bring home only resources, nothing to collect.

| Idea | How it plays |
|---|---|
| Supply orders | Colonists ask for a mix of goods. Fill the order yourself, or a friend helps and both get paid |
| Discovery museum | Finds from expeditions fill collections that the whole galaxy shares. A finished set gives everyone a small bonus or a decoration |

- **Still open, ask the owner:** how many orders a day and what they pay, what the collections are, and whether a set gives a bonus or only looks.
- Build it on its own branch, cut from `claude/aero-stage9` (the museum needs expeditions), behind `on(10)` / `lit(10)`.
- Extra idea, not part of the plan yet: colonists who want different crops, because meals cost almost nothing now.
