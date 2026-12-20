# Stage 18 plan: strategy that takes knowing the game (approved order, not built yet)

Order set by the owner (2026-12-17): stage 18 = these three ideas, stage 19 = `STAGE-19-PLAN.md`, stage 20 = `STAGE-20-MONEY-PLAN.md`.
Research behind it: `STRATEGY-DEPTH-RESEARCH.md` (section 4) and `STRATEGY-OTHER-GAMES.md`.

Sim: 40 galaxies, 28 days, stage 17 today vs prototype (temp copy of civ.js, never committed). Late = raids won days 15 to 28.

## Today
| | casual unskilled / plain / smart | regular |
|---|---|---|
| Raids days 1-14 | 77 / 82 / 90 | 73 / 92 / 94 |
| Raids days 15-28 | 69 / 89 / 97 | 69 / 96 / 98 |
| Elite wins per player per month | 16 / 20 / 32 | |

## 1. Know your enemy (normal raids)
- Behind `on(18)`: new CFG `raidSq18: 0.001` (today `raidPerLevelSq` 0.0008), `orderMatch18: 0.8` (0.5), `orderOther18: 0` (0.15). Stages 8, 11 to 17 keep today's numbers.
- Elite raids keep today's strength curve (their difficulty comes from part 2). In the first prototype they didn't, and the hard Captain goal fell from 65% to 38%. With this, it stays at 69%.
- Order screen: the table of odds per order goes. Instead: a counter chart (each order and the aliens it's for, each alien with its hint and its share of likely raiders) and the odds under the order you have now.
- Sim bots: pick the order from the chart (the most likely raider's order), not from the odds.
- **Sim:** late raids casual 57 / 84 / 94, regular 59 / 93 / 96. Weeks 1-2 drop too: 67 / 75 / 87. Option: start the stronger curve in week 3 only. Growth unchanged (buildings day 28: 220 / 205 / 202).

## 2. Elite raids that take knowing the factions
- Behind `on(18)`: the elite screen shows a scout report (faction, twist, its hint, and one overall rating: easy / even / tough) instead of each plan's exact odds. The exact odds of every plan go in the report after the fight.
- A lost elite raid pushes your next chance back `eliteLossHours: 12`. Today a loss costs almost nothing (ships lose up to 25% health, no loot) and a new chance comes every 12 hours (about 42 a month). Chances still build up while you are away.
- Note: a started elite raid already leaves the list, win or lose. What keeps guessers' wins up is the steady stream of new chances (about 42 a month).
- Sim bots: unskilled picks at random (BLIND); plain uses the twist rule (jam and fronts: patrol, fast and storm: guns); smart uses a faction and twist table.
- **Estimate** (from the recorded odds; to be simulated in the build): win per raid 42 / about 80 / 88 (today 89 / 89 / 93). Elite wins per month about 11 / 18 / 30.

## 3. A battle report with one main reason
- Today the report already says which order would have fit and which elite plan would have won (stage 11 `raidWhy`, the elite report). New: one headline line, the biggest single cause. In order: no or the wrong standing order (and the odds with the right one), a faction profile that cut a defense ("Gloom Swarm slipped past half your turrets: 120 of 240 counted"), simply outnumbered (how much more defense would have held), or bad luck (odds of 60% or more).
- No change to win rates. It's what makes 1 and 2 fair: the first loss teaches the counter.

## Build steps
1. Efficiency check first (reuse `ordersView`, `raidWhy`, `eliteLook`, the report box in civ-ui.js).
2. Rules and CFG behind `on(18)`, sim bot changes on the sim branch.
3. Tests: `civ-know-test.js` (stage gating, order bonus, scout rating, loss delay, report reason), `ui-know-test.js` (order chart, elite screen, report line, no console errors). Hash check that stages 8, 11 to 17 give the same sim output.
4. Sim at 40 galaxies to tune, one 100-galaxy run at the end. Then `tests/run.js all` and push both branches.

## Conflicts with the standing rules (say so before building)
- "A new stage must not move normal raids by more than 2 points": stage 18 moves them on purpose (the owner's goal is that unskilled play stops winning 83%+). Confirm the target numbers with the owner before tuning.
- Week 1-2 raids drop too in the prototype (plain casual 82% to 75%). The owner should pick: all weeks, or from week 3 only.

## How the numbers were made (so they can be checked)
- Prototype = a temporary copy of civ.js with `eliteLook` kept on the old 0.0008 curve, run with `--set raidPerLevelSq=0.001,orderMatch=0.8,orderOther=0`. Not committed.
- Play styles: unskilled `UNSKILLED=1`, plain = default, smart `SMART_PREP=1 SMART_SUPPLY=1 DEF_FIRST=1`. 40 galaxies, 28 days, `--players casual:3` and `regular:1`.
- Summary of a `--json` file: `node tools/sim-summary.js label=file.json ...` on `claude/hybrid-sim-month1` (raids won days 1-14 / 15-28, elite won, buildings, people, ships, Money, heroic goals).

## Results (built 2026-12-17)
- Owner's choice: these targets, stronger raids from week 3 (each player's own week 3).
- CFG: `raidSq18` 0.001, `raidWeek18` 3, `orderMatch18` 0.9, `orderOther18` 0, `eliteTough` 45, `eliteEasy` 75, `eliteLossHours` 18, `reasonGap` 10, `reasonCut` 0.2, `reasonLuck` 60.
- 100 galaxies, 28 days (unskilled / plain / smart):

| | casual | target | regular | target |
|---|---|---|---|---|
| Raids won, days 1-14 | 74.5 / 83.0 / 90.7 | unchanged | 70.6 / 92.1 / 95.9 | |
| Raids won, days 15-28 | 55.8 / 84.0 / 93.4 | 57 / 84 / 94 | 58.7 / 92.1 / 96.2 | 59 / 93 / 96 |
| Elite won per raid | 45.5 / 76.3 / 86.8 | 42 / 80 / 88 | 45.9 / 80.9 / 91.4 | |
| Elite wins per player, month | 10.7 / 15.1 / 27.9 | 11 / 18 / 30 | 10.9 / 19.6 / 34.0 | |
| Buildings, day 28 | 217 / 208 / 202 | 216 / 205 / 199 | 183 / 190 / 193 | |
| Captain heroic (h2) | 0 / 63.3 / 93.7 | plain near 65 | | |

- Miss: plain casual elite wins per month are about 15 against 18. Plain bots try about 20 elite raids a month; the odds are on target, the number of tries is not. Loss wait 6 to 24 hours, scout cut-offs and the order bonus didn't move it.
- Hash check: stages 8, 11 to 17 give the same sim output as before.
