# Star Colonies: prompt for the next chat (after stage 20)

> **Newest (2026-12-18): read `AeroChat/HYBRID-LIVE-HANDOFF.md` first.** Branch `claude/hybrid-pets` is the live build; business deals (98fdfb5) are built and tested but not live yet.

Repo: mickyy212/TestBuild. Stages 14 to 20 of Star Colonies are built, tested and pushed on `claude/aero-month1`. Read the results at the end of `AeroChat/STAGE-20-MONEY-PLAN.md` and the stage 20 lessons in `AeroChat/DEVELOPING.md` first. Use the code map; read only the functions you need.

## Where things stand
- Stage 20 = Money runs the economy: a living market with traders, news, rallies and panics (a market day is 4 real hours), three trading planets, business levels, sell orders, goods prices that move, Money in upgrades and expeditions.
- Sim branch `claude/hybrid-sim-month1`: bots play stage 20 (unskilled don't invest, plain spread their Money, smart use rumours and bargains).
- Expected heads: both branches at the stage 20 commits (the one that adds this file on `claude/aero-month1`). Fetch first; if anything is newer, tell me.

## Check this first: the Co-owner share bug
- The bug (stages 17 to 19): a Co-owner buys shares 5% off (`bizTierOff`) and sells them at 97% or 98% (`bizSell`, `bizSellBoom`), so buying and selling over and over makes endless Money.
- The fix: from stage 20 trades go through `mkTrade` in `civ.js`, which has no stake discount and moves the price against you. `exTrade` must hand over to it (`if (on(20)) return mkTrade(...)`) before its own discount line.
- Check that it's in: `lightStage` is 20 or more in `civ.js`, stage 20 isn't in `stagesOff`, and `node tests/run.js civ-live` passes "a Co-owner can't buy cheap and sell dear" and "two friends can't pump a price for profit". Tell me the result in one line before anything else.
- The old rule is still there for stages 17 to 19. Never release 17, 18 or 19 without 20, or ask me to fix it there first. Keep both checks when you change the market.

## Pick the next stage with me
Show me a short list with sizes and what each does for the goal, then wait for my choice:
1. Neighbour bonuses for buildings (idea 5 in STAGE-19-PLAN.md): needs an output target and a "where does it go" choice.
2. The art fixes from the Hybrid art review: black boxes in raid choices, orders and roles (`.cv-prep`), emoji without a pixel icon, colonists walking over building names.
3. Market extras: co-owner perks, a festival that starts a rally, goods prices that follow a planet's mood, sieges.
4. Something for players who hoard Money (unskilled bots end with about 200k).
5. A play test of stages 14 to 20 on a copy before going live.

## Steps for a stage
1. Efficiency check first (DEVELOPING.md), shown in a few lines with the plan. 2. Plan with sim numbers and targets, then my yes. 3. Rules behind `on(21)`, every number in CFG. 4. Bots on the sim branch. 5. A `civ-*-test.js` and a `ui-*-test.js` (both in tests/run.js; next free port 8834, never 8791). 6. Hash check that stages 8 and 11 to 20 give the same sim output. 7. Sim at 40 galaxies to tune, one 100-galaxy run at the end; full test run; push both branches; lessons, results and a new prompt.

## TIME
- Before any job over 2 minutes: say how long. Twice as long = probably stuck: stop and check. At 15 minutes on one task: find a faster way, tell me in one line what is left.
- On 2 cores: 100 galaxies, six play styles, two stages take about 4 minutes; the full test run about 10 minutes (run it without a time limit).

## RULES
- NO CODE before my yes on the details. Push only to `claude/aero-month1` and `claude/hybrid-sim-month1`, only when tests pass. Fetch first, never overwrite.
- Don't touch aerochat, aerochat-legacy, claude/aero-ultralight, GO-LIVE.md, tools/golive-copy.js, galaxy2 or my real world.json.
- Every number in CFG, every rule behind `on(stage)`. Stages 8, 11, 12 and 13 must not change.
- Play-and-leave must mostly work, a lost fight must explain itself, no daily must-dos.
- Say "real days" or "market days", never just "a month". Result far from target: stop and tell me. Short replies, plain English.

## TESTS and SIM
- `cd AeroChat && node tools/cloud-setup.js` once, then `NODE_OPTIONS="-r /root/.aerochat-tests/map.js" node tests/run.js quick` (or `all`). `node --check` a new screen test first.
- Sim (from the sim branch checkout): `node tools/hybrid-sim.js --runs 40 --days 28 --civ <path to civ.js> --players casual:3` (or `regular:1`), `--stage N`, `--set name=value` (plain numbers only), `--json out.json`; then `node tools/sim-summary.js name=out.json`.
- Play styles: unskilled `UNSKILLED=1`, plain = default, smart `SMART_PREP=1 SMART_SUPPLY=1 DEF_FIRST=1`.

## GOAL
Strategy, engaging, fun. Someone who doesn't know the mechanics shouldn't win 83%+; the late game should need strategy; growing must still pay. Play-and-leave mostly works, no daily must-dos, a lost fight explains itself.
