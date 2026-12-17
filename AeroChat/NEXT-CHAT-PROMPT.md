# Star Colonies: prompt for the next chat (build stage 18)

Repo: mickyy212/TestBuild. Build stage 18 of Star Colonies. Read `AeroChat/STAGE-18-PLAN.md` first, then `AeroChat/STRATEGY-DEPTH-RESEARCH.md` (section 4) and the lessons in `AeroChat/DEVELOPING.md`. Use the code map; read only the functions you need.

## Where things stand
- Stages 14 to 17 are built, tested and pushed on `claude/aero-month1`. The research and the plans for stages 18 to 20 are in the commit that adds this file (docs only, no game code).
- Sim branch `claude/hybrid-sim-month1` at 671ef4b: play-style switches (UNSKILLED, SMART_PREP, SMART_SUPPLY, DEF_FIRST, SMALL=N, BLIND) and `tools/sim-summary.js` (one line per `--json` run).
- Expected heads: claude/aero-month1 (the commit that adds this file), claude/hybrid-sim-month1 671ef4b. Fetch first; if anything is newer, tell me.
- Quick tests pass on both branches.

## Order (decided)
- **Stage 18 (this chat):** 1) Know your enemy: normal raids a bit stronger, the right standing order counts more, the wrong one nothing, and the order screen shows a counter chart instead of the odds per order. 2) Elite raids that need knowledge: a scout report with one easy / even / tough rating instead of each plan's odds, and a loss pushes the next chance back 12 hours. 3) A battle report with one main reason.
- Stage 19: shield after a heavy loss, neighbour bonuses for buildings, Money for defense (`STAGE-19-PLAN.md`).
- Stage 20: Market and Money from the Whiterun mod (`STAGE-20-MONEY-PLAN.md`; go through the whole mod in `whiterun-reference/` on main for more ideas).

## Targets for stage 18 (sim, 40 galaxies, 28 days)
- Casual late raids (days 15-28) unskilled / plain / smart: about 57 / 84 / 94 (today 69 / 89 / 97). Regular: about 59 / 93 / 96.
- Elite raids: about 42 / 80 / 88% per raid; elite wins per month about 11 / 18 / 30 (today 16 / 20 / 32).
- Growth unchanged (buildings day 28 within 3%); the Captain heroic goal for plain players stays near 65%.
- This stage moves normal raids by more than 2 points on purpose. Before tuning, ask me two things: are these targets right, and should the stronger raids start in week 1 or week 3 (week 1-2 plain casual drops 82% to 75% otherwise)?

## Steps
1. Efficiency check first (DEVELOPING.md): reuse `ordersView`, `raidWhy`, `eliteLook`, the report box in civ-ui.js. Show it in a few lines with the plan.
2. Rules behind `on(18)`, every number in CFG (`raidSq18`, `orderMatch18`, `orderOther18`, `eliteLossHours`). Elite raids keep today's strength curve.
3. Sim bots on `claude/hybrid-sim-month1`: pick the standing order from the chart; for hidden elite odds, unskilled picks at random, plain uses the twist rule (jam and fronts: patrol; fast and storm: guns), smart uses a faction-and-twist table.
4. Tests: `civ-know-test.js` and `ui-know-test.js` (add both to the lists in tests/run.js), hash check that stages 8, 11 to 17 give the same sim output.
5. Sim at 40 galaxies to tune, one 100-galaxy run at the end; full test run; push both branches; lessons into DEVELOPING.md; a prompt for stage 19.

## TIME
- Before any job over 2 minutes: say how long. Twice as long = probably stuck: stop and check.
- Safety check at 15+ minutes on one task: find a faster way that is still accurate. Tell me in one line what is left.
- Sim speed: 40 galaxies × 28 days take about 7 s for casual:3 on 4 cores. Try 4 runs first.

## RULES
- NO CODE before my yes on the stage 18 details above (targets and week 1 or 3).
- Push only to `claude/aero-month1` and `claude/hybrid-sim-month1`, only when tests pass. Fetch first, never overwrite.
- Don't touch aerochat, aerochat-legacy, claude/aero-ultralight, GO-LIVE.md, tools/golive-copy.js, galaxy2 or my real world.json.
- Every number in CFG, every rule behind `on(stage)`. Stages 8, 11, 12 and 13 must not change.
- Play-and-leave must mostly work, a lost fight must explain itself, no daily must-dos.
- Result far from target: stop and tell me. Short replies, plain English.

## TESTS and SIM
- `cd AeroChat && node tools/cloud-setup.js` once, then `NODE_OPTIONS="-r /root/.aerochat-tests/map.js" node tests/run.js quick` (or `all`, 6 to 9 minutes). `node --check` a new screen test first.
- Sim (from the sim branch checkout): `node tools/hybrid-sim.js --runs 40 --days 28 --civ <path to civ.js> --players casual:3` (or `regular:1`), `--stage N`, `--set name=value`, `--json out.json`; then `node tools/sim-summary.js name=out.json`.

## GOAL
Strategy, engaging, fun. Someone who doesn't know the mechanics shouldn't win 83%+; the late game should need strategy; growing must still pay. Play-and-leave mostly works, no daily must-dos, a lost fight explains itself.
