# Star Colonies: prompt for the next chat (build stage 19)

Repo: mickyy212/TestBuild. Build stage 19 of Star Colonies. Read `AeroChat/STAGE-19-PLAN.md` first, then the results at the end of `AeroChat/STAGE-18-PLAN.md` and the lessons in `AeroChat/DEVELOPING.md` (stage 18 and the strategy research). Use the code map; read only the functions you need.

## Where things stand
- Stages 14 to 18 are built, tested and pushed on `claude/aero-month1`. Stage 18 = know your enemy: stronger normal raids from each player's week 3, a counter chart on the standing orders (right order +90%, wrong order nothing), a scout report (easy / even / tough) instead of exact elite odds, an 18-hour wait after a lost elite raid, and one main reason on every lost report.
- Sim branch `claude/hybrid-sim-month1`: bots play stage 18 (order from the chart; elite plans: unskilled at random, plain by the twist rule, smart by a faction-and-twist table; they skip raids the scout calls tough).
- Expected heads: both branches at the stage 18 commits (the one that adds this file on `claude/aero-month1`). Fetch first; if anything is newer, tell me.
- Open miss from stage 18: plain casual elite wins per month are about 15 against 18 (plain bots try about 20 a month). Not a blocker for stage 19; say if a stage 19 change moves it.

## Stage 19 (decided order, details still need my yes)
- 4) A shield after a heavy loss, 5) neighbour bonuses for buildings, 6) Money for defense before a raid you can see coming. All three are in `STAGE-19-PLAN.md`, not simulated yet.
- Measure on top of stage 18. Before any code: a plan with sim numbers per idea (prototype as a temporary civ.js copy, never committed) and targets. Ask me two things: are the targets right, and which of the three go in this stage.

## Steps
1. Efficiency check first (DEVELOPING.md): reuse what's there (`absentCooldownHours` for the shield, the build screen hints, raid supplies for Money). Show it in a few lines with the plan.
2. Rules behind `on(19)`, every number in CFG.
3. Sim bots on `claude/hybrid-sim-month1` for anything new (for neighbours: a bot that places by neighbours, so planned vs random growth can be measured).
4. Tests: a `civ-*-test.js` and a `ui-*-test.js` for the stage (add both to the lists in tests/run.js; next free test port is 8832, never 8791), hash check that stages 8, 11 to 18 give the same sim output.
5. Sim at 40 galaxies to tune, one 100-galaxy run at the end; full test run; push both branches; lessons into DEVELOPING.md; results into STAGE-19-PLAN.md; a prompt for stage 20.

## TIME
- Before any job over 2 minutes: say how long. Twice as long = probably stuck: stop and check.
- Safety check at 15+ minutes on one task: find a faster way that is still accurate. Tell me in one line what is left.
- Sim speed: 40 galaxies × 28 days take about 10 s per play style on 4 cores; 100 galaxies, all six styles, about 3 minutes running three at a time.

## RULES
- NO CODE before my yes on the stage 19 details (targets and which ideas).
- Push only to `claude/aero-month1` and `claude/hybrid-sim-month1`, only when tests pass. Fetch first, never overwrite.
- Don't touch aerochat, aerochat-legacy, claude/aero-ultralight, GO-LIVE.md, tools/golive-copy.js, galaxy2 or my real world.json.
- Every number in CFG, every rule behind `on(stage)`. Stages 8, 11, 12 and 13 must not change.
- Play-and-leave must mostly work, a lost fight must explain itself, no daily must-dos.
- Result far from target: stop and tell me. Short replies, plain English.

## TESTS and SIM
- `cd AeroChat && node tools/cloud-setup.js` once, then `NODE_OPTIONS="-r /root/.aerochat-tests/map.js" node tests/run.js quick` (or `all`, 6 to 9 minutes). `node --check` a new screen test first.
- Sim (from the sim branch checkout): `node tools/hybrid-sim.js --runs 40 --days 28 --civ <path to civ.js> --players casual:3` (or `regular:1`), `--stage N`, `--set name=value` (plain numbers only), `--json out.json`; then `node tools/sim-summary.js name=out.json`. Elite wins per player: count `S.elites` with `won` in the json, divided by the players.
- Play styles: unskilled `UNSKILLED=1`, plain = default, smart `SMART_PREP=1 SMART_SUPPLY=1 DEF_FIRST=1`.

## GOAL
Strategy, engaging, fun. Someone who doesn't know the mechanics shouldn't win 83%+; the late game should need strategy; growing must still pay. Play-and-leave mostly works, no daily must-dos, a lost fight explains itself.
