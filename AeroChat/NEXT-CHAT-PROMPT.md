# Star Colonies: prompt for the next chat (plan stage 20)

Repo: mickyy212/TestBuild. Plan stage 20 of Star Colonies: Money that runs the economy. Read `AeroChat/STAGE-20-MONEY-PLAN.md` first, then the results at the end of `AeroChat/STAGE-19-PLAN.md` and the lessons in `AeroChat/DEVELOPING.md` (stage 19). Use the code map; read only the functions you need.

## Where things stand
- Stages 14 to 19 are built, tested and pushed on `claude/aero-month1`. Stage 19 = a safety net and Money for defense: a colony that loses a raid outright gets 20 hours with no new raid; Hired guards (+12% defense for one raid, 6 Money per point of raid strength) by hand on the raid card, or as an optional standing purchase while away (under 95% to hold, at most 2 a day).
- Sim branch `claude/hybrid-sim-month1`: bots play stage 19 (bots that leave orders turn the guards on; unskilled bots don't).
- Expected heads: both branches at the stage 19 commits (the one that adds this file on `claude/aero-month1`). Fetch first; if anything is newer, tell me.
- Small misses from stage 19, all near the line: regular unskilled late raids 66.6 against 65, plain casual two losses in a day 50% against under 50, plain casual late raids +3.1 for both ideas. Open miss from stage 18 not moved: plain casual elite wins about 15 against 18.
- Idea 5 (neighbour bonuses) waits: buildings in the sim follow logins, not output, so it needs an output target and a "where does it go" choice on the build screen. See STAGE-19-PLAN.md.
- Stage 19 guards now cost plain players about 30k Money a month: count that in when you size Money for stage 20.

## Stage 20 (order decided, details still need my yes)
- First go through the whole Whiterun mod for ideas (`whiterun-reference/` on main), as STAGE-20-MONEY-PLAN.md says, not only its list of 11.
- Then a plan with sim numbers per idea (prototype as a temporary civ.js copy, never committed) and targets. Ask me: are the targets right, and which ideas go in this stage. Also confirm crystal at the Market (that plan's first open question).

## Steps
1. Efficiency check first (DEVELOPING.md): reuse what stage 17 ported (tickers, stakes, dividends, booms and busts, the Orbit Ledger). Show it in a few lines with the plan.
2. Rules behind `on(20)`, every number in CFG.
3. Sim bots on `claude/hybrid-sim-month1` for anything new (any new raid condition also goes in the sim's `win()`).
4. Tests: a `civ-*-test.js` and a `ui-*-test.js` for the stage (add both to the lists in tests/run.js; next free test port is 8833, never 8791), hash check that stages 8, 11 to 19 give the same sim output.
5. Sim at 40 galaxies to tune, one 100-galaxy run at the end; full test run; push both branches; lessons into DEVELOPING.md; results into STAGE-20-MONEY-PLAN.md; a prompt for the next stage.

## TIME
- Before any job over 2 minutes: say how long. Twice as long = probably stuck: stop and check.
- Safety check at 15+ minutes on one task: find a faster way that is still accurate. Tell me in one line what is left.
- Sim speed: 40 galaxies × 28 days take about 10 s per play style on 4 cores; 100 galaxies, all six styles, about 3 minutes running three at a time (stage 19: about 4 minutes).

## RULES
- NO CODE before my yes on the stage 20 details (targets and which ideas).
- Push only to `claude/aero-month1` and `claude/hybrid-sim-month1`, only when tests pass. Fetch first, never overwrite.
- Don't touch aerochat, aerochat-legacy, claude/aero-ultralight, GO-LIVE.md, tools/golive-copy.js, galaxy2 or my real world.json.
- Every number in CFG, every rule behind `on(stage)`. Stages 8, 11, 12 and 13 must not change.
- Play-and-leave must mostly work, a lost fight must explain itself, no daily must-dos.
- Result far from target: stop and tell me. Short replies, plain English.

## TESTS and SIM
- `cd AeroChat && node tools/cloud-setup.js` once, then `NODE_OPTIONS="-r /root/.aerochat-tests/map.js" node tests/run.js quick` (or `all`, about 7 minutes). `node --check` a new screen test first.
- Sim (from the sim branch checkout): `node tools/hybrid-sim.js --runs 40 --days 28 --civ <path to civ.js> --players casual:3` (or `regular:1`), `--stage N`, `--set name=value` (plain numbers only), `--json out.json`; then `node tools/sim-summary.js name=out.json`. Elite wins per player: count `S.elites` with `won` in the json, divided by the players.
- Play styles: unskilled `UNSKILLED=1`, plain = default, smart `SMART_PREP=1 SMART_SUPPLY=1 DEF_FIRST=1`.

## GOAL
Strategy, engaging, fun. Someone who doesn't know the mechanics shouldn't win 83%+; the late game should need strategy; growing must still pay. Play-and-leave mostly works, no daily must-dos, a lost fight explains itself.
