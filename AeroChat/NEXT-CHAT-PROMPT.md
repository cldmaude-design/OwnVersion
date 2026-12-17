# Star Colonies: prompt for the next chat (strategy depth research, after stage 17)

Repo: mickyy212/TestBuild. Stages 14 to 17 of Star Colonies are built, tested and pushed. Read `AeroChat/STRATEGY-DEPTH-RESEARCH.md`, `AeroChat/ULTRALIGHT-UPDATE.md` (sections for stages 14 to 17) and `AeroChat/DEVELOPING.md` (lessons) first, and only the functions you need from the code map. NO CODE before my yes on a plan.

## Where things stand
- Stages 14 to 17 are built, tested and pushed on `claude/aero-month1` (last game change afe0d3c). The research below is saved in `AeroChat/STRATEGY-DEPTH-RESEARCH.md` on the same branch (the commit that adds this file).
- Sim branch `claude/hybrid-sim-month1` at 2c42414: `tools/hybrid-sim.js` now has play-style switches (UNSKILLED, SMART_PREP, SMART_SUPPLY, DEF_FIRST, SMALL=N, BLIND), off by default.
- Expected heads: claude/aero-month1 (the commit that adds this file), claude/hybrid-sim-month1 2c42414, claude/aero-ultralight b494141, aerochat e0ba9f4. If anything is newer, tell me first.
- Full test run (50 files) passed at db263ec; quick tests pass at that commit.

## Pick up here: strategy depth across the whole game
Read `STRATEGY-DEPTH-RESEARCH.md` first. My goals:
- 83% is too high a win rate for someone who doesn't know the mechanics. The late game should feel challenging and need strategy, and expansion must still pay.
- Look at the game as a whole, not only raids: economy, building choices, roles, the Market and Exchange, colonies and expansion.
- Play-and-leave must mostly work, a lost fight must explain itself, growth must pay, no daily must-dos, no content that disappears. Casual players may be slightly worse off.

Findings so far (casual, unskilled / plain / smart): late raids won 69% / 89% / 97%; elite raids 89% / 85% / 90% (no skill gap); a random build order grows as fast as a planned one; unskilled players sit on 220k+ unused Money; the hero boss's heroic rank 0% / 65% / 88% (rewards skill).

Next steps:
1. Run the two cheap tests that were cut off: elite raids without the odds shown (`UNSKILLED=1 BLIND=1`) and sharper counters (`--set defenseFloor=0.35`) for unskilled, plain and smart play.
2. Research how other strategy games make knowledge matter (counters, scouting, synergies, trade-offs), then bring me a short list: each idea with how it works here, a sim estimate for unskilled / plain / smart play, and the build cost.
3. Build nothing until I pick. Raid-strength candidates (time ramp, eliteBase) are in the research file; the candidate "stage 18" was a 2% ramp after day 14 plus eliteBase 95, not built.
4. Earlier answers still stand: resource piles after day 28 are for expansion 2 (costly new buildings past day 28); nobody going bust on the Exchange is fine; Crystal and Titanium stay out of the Market.

## TIME
- Before any job over 2 minutes: say how long, and ask yourself if a smaller run gives the same answer.
- Twice as long as expected = probably stuck: look at the output, stop it, find out why.
- Safety check at 15+ minutes on one task: find a faster way that is still accurate (not perfect). Tell me in one line what is left and how long.

## Efficiency check (do this first)
- One task at a time, short output. Read the notes' code map instead of whole files; grep for the function and read only that range.
- Small sims first: 4 galaxies to see it works (2 s), then 40 galaxies for the answer (about 20 s per group at 28 days, 35 s at 42).
- "Nothing changed" check: run the sim with `--json` on both civ.js files, `--stage N`, 6 galaxies, md5 both. Seven stages take under 2 minutes.
- One full test run per change set ("all" takes 6 to 9 minutes), quick tests in between (10 s).

## Lessons from stages 14 to 17 and the research
- Any "count up until it's free" loop needs an exit. A 4-galaxy sim that suddenly takes minutes is a hang: cut runs and days to find the galaxy.
- The sim swaps `playerView` for a fast copy, so view-filled fields aren't there for bots: have bots try the call and move on when refused.
- Measure one change at a time with a copy of civ.js per question, side by side.
- When Money gets a new use, watch metal too: fewer monument gifts means more metal piles up.
- Run a new spender's bot before the market's, or the market takes the Money first.
- Day-based systems settle whole days and catch up on the next visit, so play-and-leave works without timers.
- Play styles matter more than tuning: compare unskilled, plain and smart bots before deciding a change is too easy or too hard. The plain bot already reads the odds on the raid card.
- Stop runs when the owner says pause; keep everything pushed so a new chat can pick up.
- In screen tests, open the Star Colonies window first (`coloniesBtn.click()`), wait for things to appear, and look at one or two screenshots only.

## RULES (unchanged)
- Push only to `claude/aero-month1` and `claude/hybrid-sim-month1`, only when tests pass. Fetch first, never overwrite.
- Don't push to or merge into aerochat, aerochat-legacy or claude/aero-ultralight without my yes. Stages 9 and 10 are reserved. Don't start the glassing. Don't delete claude/aero-week-sim.
- Galaxy 2.0 is NOT built and not part of this. Leave galaxy2 off.
- The launch is paused: GO-LIVE.md and tools/golive-copy.js only after my yes. My real world.json: only a COPY, and ask first.
- Every number in CFG, every rule behind `on(stage)`. Stages 8, 11, 12 and 13 must not change. A new stage must not move normal raids by more than 2 points.
- Result far from the target: stop and tell me. Don't quietly retune. Short replies, plain English, save usage.

## TESTS and SIM
- `cd AeroChat && node tools/cloud-setup.js` once, then `NODE_OPTIONS="-r /root/.aerochat-tests/map.js" node tests/run.js quick` (or ui, all, or words from a test name). `node --check` a new screen test first. Ignore redirector.gvt1.com.
- `node tools/hybrid-sim.js --runs 40 --days 28 --civ <path to civ.js>` with `--players regular:1` or `casual:3` (leave it out for a group), `--stage N`, `--set name=value`, `--json out.json`. Exact check: `--verify --runs 2`.

## GOAL (unchanged)
Strategy, engaging, fun. Long sessions worth it, play-and-leave mostly works, being there clearly beats being away. Casual players may be slightly worse off. No daily must-dos, no content that disappears. A lost fight must explain itself.
