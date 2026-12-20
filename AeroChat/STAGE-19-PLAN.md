# Stage 19 plan: safety net, building choices, Money for defense (4 and 6 built 2026-12-18, 5 moved to later)

Order set by the owner (2026-12-17): stage 18 = `STAGE-18-PLAN.md`, stage 19 = these three ideas (4 to 6 of the short list), stage 20 = `STAGE-20-MONEY-PLAN.md`.
Measure stage 18 first: these three are tuned on top of it. Not simulated yet. Each needs a plan with sim numbers and the owner's yes before code.

## 4. A shield after a heavy loss
- Like Clash of Clans' shield after a raid or Travian's protection: a colony that just lost a big raid can't be raided again for a while (`lossShieldHours` in CFG, behind `on(19)`). There's already `absentCooldownHours` (48) for colonies whose owner is away; this one is for everyone, after a heavy loss only.
- Why: stage 18 makes raids harder. This keeps a bad day from turning into a bad week, so play-and-leave still works.
- Cost: small (a timestamp on the colony, the raid roll skips it, one line in the report and on the colony screen).
- Sim: count raids lost in a row, before and after.

## 5. Neighbour bonuses for buildings
- Like Civ 6 districts or Islanders: some buildings give more next to the right neighbour (mine beside storage, farms together, lab beside a park). The bonus shows before you build, so nobody has to guess.
- Why: today a random build order grows as fast as a planned one (216 vs 205 buildings on day 28). This makes planning pay without hurting anyone who doesn't plan.
- Cost: medium (the rule, a hint on the build screen, and a sim bot that places by neighbours, so the gap can be measured).
- Target: a planned colony out-grows a random one by about 10 to 15% by day 28.

## 6. Money spent on defense before a raid you can see coming
- Turns spare Money into a choice: during a raid warning (or as a standing purchase that kicks in while you're away), Money buys a short defense boost. Today raid supplies (ammo, plating) cost mostly other resources.
- Why: unskilled players hold 220k unused Money; smart players spend it. Ties in with stage 20, where Money becomes as central as Metal.
- Cost: medium (a supply or standing purchase paid in Money, priced against a day's Money income: about 16,600 by day 28).
- Rules: no daily must-do; a standing purchase is optional and capped.

## Results (built 2026-12-18)
- Owner's choice: idea 4 (time to recover) and idea 6 made small. Idea 5 (neighbour bonuses) waits for a later stage.
- Why 5 waits: in the sim, buildings on day 28 follow how often you log in (one build per colony per visit, one builder), not resources or build time. A prototype with +25% / +50% output next to the right neighbour, or 30% faster building, left buildings flat (plain casual 207 vs 208 / 206). Planners only ended with more metal (106k to 121k / 138k). The "10 to 15% more buildings" target can't be met that way; an output target (planned makes about 15% more metal and Money) can. It needs a "where does it go" choice on the build screen: buildings sit in a row in build order today.
- Time to recover: a colony that loses a raid outright (not partly held) gets `lossShieldHours` 20 with no new raid (`col.calmTo`, checked in the raid roll). Shown on the colony screen and in the report.
- Hired guards: `guardsBonus` 0.12, `guardsMoney` 6 Money per point of raid strength (about 2,500 for a typical late raid). By hand on the raid card, or as an optional standing purchase in the standing orders box (Rookie rank): only while you're away, only when the chance to hold is under `guardsBelow` 95%, at most `guardsPerDay` 2 a day. Normal raids only.
- Sim bots: bots that leave standing orders turn the guards on (unskilled bots leave no orders, so they don't); a bot that answers a raid card hires them under 90% (smart: under 100%). The sim's raid windows start after `calmTo`.
- 100 galaxies, 28 days (unskilled / plain / smart), stage 18 for comparison:

| | casual | stage 18 | regular | stage 18 |
|---|---|---|---|---|
| Raids won, days 1-14 | 75.6 / 84.7 / 92.0 | 74.5 / 83.0 / 90.7 | 74.3 / 93.0 / 96.7 | 70.6 / 92.1 / 95.9 |
| Raids won, days 15-28 | 60.9 / 87.1 / 95.6 | 55.8 / 84.0 / 93.4 | 66.6 / 94.2 / 96.9 | 58.7 / 92.1 / 96.2 |
| Raids lost per player, month | 17.3 / 7.7 / 3.2 | 22.9 / 9.7 / - | 19.3 / 4.2 / 2.1 | 27.8 / - / - |
| Players with 2 outright losses inside 24 hours | 95% / 50% / 20% | 96% / 69% / - | 90% / 25% / 12% | 96% / - / - |
| Elite wins per player, month | 10.8 / 14.6 / 28.1 | 10.7 / 15.1 / 27.9 | 11.0 / 18.7 / 33.3 | 10.9 / 19.6 / 34.0 |
| Buildings, day 28 | 216 / 207 / 198 | 217 / 208 / 202 | 184 / 191 / 190 | 183 / 190 / 193 |
| Money spent on guards by the standing purchase, month | 0 / 31k / 19k | | 0 / 27k / 19k | |

- Targets: plain late raids up at most 3 points from the guards: casual +3.1 for both ideas together (guards alone about +1.5 in the 40-galaxy runs). Two outright losses in a day (plain casual) under 50%: 50%, on the line. Unskilled late raids at most 65: casual 60.9, regular 66.6 (a small miss: the time to recover helps the weakest most, and a shorter one cuts the plain gain too).
- Open miss from stage 18 not moved: plain casual elite wins about 15 against 18.
- Hash check: stages 8, 11 to 18 give the same sim output as before.
