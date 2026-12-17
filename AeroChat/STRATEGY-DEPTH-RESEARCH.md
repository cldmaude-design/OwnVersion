# Strategy depth research (2026-12-17, paused, nothing built)

Owner's goals, in their words where possible:
- "83% is too high to win for someone who doesn't know mechanics." Late game should "feel challenging and require strategy, but expansion should be beneficial still".
- Not just raids: "the game as a whole" (economy, building choices, roles, the Market and Exchange, colonies and expansion).
- Still true: play-and-leave must mostly work, a lost fight must explain itself, growth must pay, no daily must-dos, casual players may be slightly worse off.

All numbers: hybrid sim, 40 galaxies, 28 days, stage 17, `casual:3` and `regular:1`. "Raids" = normal raids won in days 1 to 14 / days 15 to 28. Play styles are environment switches in `tools/hybrid-sim.js` on `claude/hybrid-sim-month1` (UNSKILLED, SMART_PREP, SMART_SUPPLY, DEF_FIRST, SMALL=N, BLIND).
- **Unskilled:** never prepares or helps, careless elite raids, random build order (`UNSKILLED=1`).
- **Plain:** the normal bots (casual prepares 65% of the time, regular 85%).
- **Smart:** always prepares and buys supplies, picky elite raids, half again as many turrets and shields (`SMART_PREP=1 SMART_SUPPLY=1 DEF_FIRST=1`).

## 1. Today's game (stage 17), by play style

| Casual | Raids | Elite won | Buildings d28 | People | Ships | Metal | Money | Heroic hero rank |
|---|---|---|---|---|---|---|---|---|
| Unskilled | 77% / 69% | 89% | 216 | 216 | 22 | 109k | 223k | 0% |
| Plain | 82% / 89% | 85% | 205 | 199 | 28 | 105k | 44k | 65% |
| Smart | 90% / 97% | 90% | 199 | 187 | 28 | 92k | 43k | 88% |

| Regular | Raids | Elite won | Buildings d28 | Heroic |
|---|---|---|---|---|
| Unskilled | 73% / 69% | 88% | 181 | 0% |
| Plain | 92% / 96% | 86% | 187 | 75% |
| Smart | 94% / 98% | 91% | 193 | 93% |

What this says:
- **Normal raids already reward skill:** 69% → 89% → 97% late (casual). The "83%" the owner saw was the plain bot under a candidate change, and plain bots already use the odds shown on the raid card.
- **Elite raids don't test skill:** unskilled wins 89%, smart 90%. The screen shows each plan's odds and the bot just takes the best one.
- **Building choices don't matter:** a random build order ends day 28 with as many buildings and people as the planned order.
- **Money doesn't ask for decisions:** unskilled players sit on 220k+ unspent Money with no downside.
- **The hero boss does reward skill:** 0% / 65% / 88% reach the heroic rank. A good model for the rest.

## 2. Raid-strength candidates tested (not built)
Prototype: a time ramp in `raidEase`, `* (1 + rampDay * clamp(days since start - 14, 0, rampDays))`, with `rampDay` and `rampDays: 14` in CFG. `lateRaid` 0.25 is decided and was not touched.

| Version (casual / regular) | Plain raids | Plain elite | Smart raids | Notes |
|---|---|---|---|---|
| Today | 82/89, 92/95.5 | 85, 86 | 90/97, 94/98 | |
| 1% ramp | 82/85, 92/93 | | | |
| 2% ramp + eliteBase 95 | 82.5/83, 92/91 | 84, 80 | 90/91.5, 94/95 | prepare+supplies only: 84/85, 92/93 |
| 3% ramp + eliteBase 110 | 82/78.5, 92/88 | 75, 75 | 90/91, 94/94 | |
| 4% ramp + eliteBase 125 | 82/72, 92/87.5 | 82, 72 | 89/87, 94/91 | |
| raidPerLevelSq 0.0012 (now 0.0008) | 65/72, 79/86 | | | hits the first two weeks too |
| eliteBase 95 alone | | 83 (from 85) | | barely moves |
| All three (2% ramp, Sq 0.0012, elite 95) | 66/61, 80/79 | 70, 63 | see below | |
| Same, Sq 0.0009 | 78/76, 90/88 | 81, 77 | | |

Smart play under "all three" (casual, raids / elite): plain 66/61/70; fortress roles 66/62.5/72; always prepare 70/62.5/73; plus supplies 70/62/73; defense first 75.5/73/75; colonies kept at 45 levels 79/87/82; at 35 levels 85/91/86; everything 85/95/84.
- Staying small beats size-based raids, at a cost of about a third of growth (casual day 28: buildings 219 → 137 at 45 levels, 104 at 35; ships 22 → 16 / 11).
- Under the 2% ramp + elite 95 version, small colonies (45) win 96% late but end with 127 buildings instead of 206 and 16 ships instead of 26, so growth still pays.

## 3. Ideas to test next (from the findings; nothing built)
Each should widen the gap between unskilled and smart play, keep plain play near today, and keep play-and-leave working.
1. **Elite raids without the answer on the screen:** show a range or a scout report instead of each plan's exact odds, so picking the plan takes knowing the factions. Sim: `BLIND=1` with `UNSKILLED=1` (run was cut off, no number yet). Cost: small (elite screen and `eliteLook` view).
2. **Sharper counters:** `defenseFloor` 0.6 → 0.35 and faction counters 1.5× → 2×, so the wrong defense mix loses. Sim: `--set defenseFloor=0.35` for all three styles (not run yet). Cost: CFG plus the counters in `FACTIONS`.
3. **Building choices that matter:** synergies or neighbour bonuses (mine beside storage, farms together), or planet-type specialties, so a random order grows noticeably less. Cost: medium (rule, screen hints, sim build order).
4. **Money that asks for decisions:** idle Money above a cap earns nothing while invested Money grows (Market, Exchange, projects), or a soft cap on the Money pile. Careful: no content that disappears, no daily must-dos. Cost: small to medium.
5. **Scouting and telegraphed raids:** what's coming is clearer with radar or scanners; standing orders let away players set a plan ahead (keeps play-and-leave). Cost: medium.
6. **A late time ramp** (section 2) on top of whichever of 1 to 5 lands, tuned last.

Order suggested: measure 1 and 2 first (cheap, CFG or view only), then 3 and 4.
