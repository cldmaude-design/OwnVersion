# Development log

Every change to this repo, grouped into work sessions. Times are Eastern (New York). Newest first.
Each entry: when it started, which branch, how many changes, then each change in a line.

## Friday, December 18, 2026

### 10:46 PM to 11:07 PM · `claude/hybrid-port` · 4 changes

- 10:46 PM · 25B labs on live: research test for 50 h, top-tier Science and lab speed; in run.js (1e7c90c)
- 10:49 PM · Stage 26 switch (lightStage 26, 9 and 10 wait for it); labs move to 26; The long climb: slow top building levels, raid damage repaired at the old speed (ac4cc00)
- 11:06 PM · Stage 26 fixes: expedition log is p.expTrips (p.trips counts exploring trips since stage 20); supply orders card is .cv-supply (.cv-orders is stage 11); sim wakes for signals and hourly meals, verify passes (8892b2f)
- 11:07 PM · Stage 26 notes: ULTRALIGHT-UPDATE (what, choices, sims), LIVE-NOW (ready, not live), DEVELOPING lessons (0de56a8)

### 3:52 PM to 4:10 PM · `claude/explore-pacing` · 4 changes

- 3:52 PM · Merge claude/research-month (month-long research tree) into claude/explore-pacing; sims against stage 24 in the notes; Industry hint only from stage 5 (not live) (7ddd721)
- 3:57 PM · LIVE-NOW: 25A (6549249) is live, lightStage 25; branch tip 7ddd721 (month-long research) is NOT live (6c5edda)
- 4:01 PM · 25B live (16:01 ET): LIVE-NOW updated, add civ-research25-test (7/7) (371bdf1)
- 4:10 PM · Fix sign-on hang: lit() ran before ST loaded (25B) (fa9b6f9)

### 3:36 PM to 3:37 PM · `claude/research-month` · 2 changes

- 3:36 PM · Merge claude/tutorial-update into stage 25 (rules tests pass; full screen run still to do) (da0d3aa)
- 3:37 PM · The research change is stage 25B (25 = claude/explore-pacing, same switch) (1b3c909)

### 3:32 PM · `claude/explore-pacing` · 1 change

- 3:32 PM · Stage 25 notes: what is in, what waits for the research chat, lessons (6549249)

### 3:28 PM · `claude/hybrid-port` · 1 change

- 3:28 PM · Stage 25: Science-heavy top research, and Research Labs make research faster (not live) (a86ac2a)

### 3:28 PM · `claude/research-month` · 1 change

- 3:28 PM · Stage 25: Science-heavy top research, and Research Labs make research faster (not live) (8adcc0b)

### 3:26 PM · `claude/explore-pacing` · 1 change

- 3:26 PM · Merge remote-tracking branch 'origin/claude/tutorial-update' into claude/explore-pacing (342f20c)

### 3:24 PM · `claude/hybrid-pets` · 1 change

- 3:24 PM · Not live any more: point to claude/tutorial-update and LIVE-NOW.md (7534906)

### 3:24 PM · `claude/stage-24-choices` · 1 change

- 3:24 PM · LIVE-NOW.md: what the live server runs and what to know before changing it; old handoffs point to it (3b5d2b0)

### 3:20 PM to 3:20 PM · `claude/explore-pacing` · 2 changes

- 3:20 PM · Stage 25: paced exploring and settling (first planet quick), sell any amount at the Market (not live) (f735f3e)
- 3:20 PM · Merge remote-tracking branch 'origin/claude/tutorial-update' into claude/explore-pacing (7de1861)

### 3:20 PM · `claude/stage-24-choices` · 1 change

- 3:20 PM · Rushing a construction costs 30 Money a minute left, at least 100 (was 2, at least 5): stage 24 only (ebd4808)

### 3:13 PM · `claude/research-month` · 1 change

- 3:13 PM · Handshake button: an hour of the host president's Money (100 to 1000), once per president every 24 hours (4d606fd)

### 3:04 PM · `claude/stage-24-choices` · 1 change

- 3:04 PM · Descriptions that were no longer true (205b836)

### 3:01 PM · `claude/research-month` · 1 change

- 3:01 PM · Stage 25: the research tree lasts about a month (tier 4: 8 h, tier 5: 40 h), not live (124de47)

### 1:15 PM to 2:27 PM · `claude/stage-24-choices` · 7 changes

- 1:15 PM · Stage 24: permanent Alien upgrades (military, business, industry), Titanium by ship tier, Alien Tech can't be bought; full tests still running (704e442)
- 1:33 PM · Stage 24: handoff note with what is left to patch, sim players spend Alien Tech sensibly, test fix (pushed as is on Joey's word) (983919b)
- 1:33 PM · Merge remote-tracking branch 'origin/claude/stage-24-choices' into claude/stage-24-choices (8e498c5)
- 1:33 PM · Stage 24 handoff: ui-choices-test passes (87a4c55)
- 1:47 PM · civ-test: 'food added' allows float rounding (79.991 + 94 is 173.99099999999999 in JS) (0c451f9)
- 2:11 PM · Tutorial: chapters for Know your enemy, Money & the Market, Alien Tech & Titanium and Your pet; Hive Ark and patrol weeks in the Hub; old steps brought up to date (d0da0d3)
- 2:27 PM · Pets sleep from midnight to 8:00 Eastern, whatever the server's clock (the live server runs on UTC, so pets slept 4 PM to 3 AM Eastern) (a08e817)

### 2:07 AM to 5:19 AM · `claude/stage-24-choices` · 16 changes

- 2:07 AM · Stage 24 (work in progress): rules for resources, choices, losses, businesses, warships (37819a9)
- 2:07 AM · Merge claude/hybrid-pets (business deals, Galaxy 2.0 admin reset) into stage 24 (88483af)
- 2:26 AM · Stage 24: tuned rules (ad6179d)
- 2:44 AM · Stage 24: screens, tests, simulator and handoff (0bae270)
- 2:47 AM · Stage 24 handoff: mark what is still weak or not proven (4a15964)
- 2:55 AM · civ-choices-test: no longer fails by chance in a random galaxy (ca6068f)
- 3:16 AM · Stage 24: close endless Money on the Exchange (one price curve, takeover pay-outs, bids, third business, bust planets, payday), old refunds; fix two outdated screen tests (ca870a5)
- 3:27 AM · Sim: wakes at every market day, so --verify is exact again from stage 16 on (the old build had the same gap) (c2fd75a)
- 3:40 AM · Stage 24 checkpoint: first tuning round for weak resources and choices, sim players use every feature, sim-study.js (ae24077)
- 3:58 AM · Stage 24: roles, Far Signals, Tourist Liner, Seal and Shelter as real choices; page texts; tests (c3e2d72)
- 4:22 AM · Stage 24: second tuning round (Comfort, land, deep research Money, forks), the sim's advanced player backs friends after land (c2bad3f)
- 4:27 AM · Stage 24: Detection sells star charts, Survey players dock three Explorers (afaa22f)
- 4:27 AM · Stage 24: tests for the second round (1a0f7f9)
- 4:51 AM · Stage 24: rules frozen (labs help the defense, Far Signals and Titan Frames stronger, Farm and Factory level) (d89b91f)
- 4:57 AM · Stage 24: handoff and lessons (4dddd56)
- 5:19 AM · Stage 24: final test results and the prompt for going live (641b71b)

## Thursday, December 17, 2026

### 10:43 PM to 2:04 AM · `claude/hybrid-pets` · 11 changes

- 10:43 PM · Merge Star Colonies stage 20 into the pets branch for the installer (036670f)
- 10:44 PM · Merge the live chat updates (aerochat) into the pets branch for the installer (b258c81)
- 10:53 PM · Installer notes: build stages 1 to 23 from claude/hybrid-pets (not live) (787fb16)
- 11:19 PM · civ-test: allow colonists' meals between reads in 'food added' (flaky under load) (70189ad)
- 11:38 PM · Galaxy 2.0: admin-only full reset (Bubbles too, no refund, backups first); remove the desktop pet from the plans (99c313b)
- 12:04 AM · Ark strike: a ready ship is sent as ready (arkReady), not 'ready at the server's now', so a page clock a few ms behind no longer greys it out (7ad45c5)
- 12:23 AM · Galaxy 2.0: after the reset everyone goes to the start screen (pick a home world), like a new game (97456d1)
- 12:49 AM · Star map: planet name in its owner's color; the owner is in the hover text and the click panel (c67c2e3)
- 1:08 AM · Colonists walk: smooth curved footpath, own lanes, ease in/out, face where they go, step frames; stop to chat or look around (b7e841c)
- 1:56 AM · Business deals: a new business takes over an AI business (it closes, shareholders paid out); once none are left a new one costs 3x, or buy one with an offer or a 24 h bidding war (2x stake wins, loser gets half back, 7-day cooldown) (98fdfb5)
- 2:04 AM · Handoff: live state of the Hybrid build, business deals rules and how to send them live (b8872a3)

### 9:53 PM · `claude/pets-23` · 1 change

- 9:53 PM · Stage 23 (pets together): races, two mini-games, the room pet, eggs (not live) (d7ac50d)

### 8:43 PM to 9:17 PM · `claude/pets-22b` · 5 changes

- 8:43 PM · Stage 22b: Explorer form, first art for approval (not live, no rules yet) (8c0ac98)
- 8:48 PM · Stage 21 leftovers: pixel icons for the dice, the or-choice and the scientist (354e31f)
- 8:53 PM · Stage 22b: rules, server side and art for adventures, pet friends, food stats and eight adult forms (screens next) (51fb8b9)
- 9:03 PM · Stage 22b: screens, tests, results and a prompt to continue (built, full screen tests still to run, not live) (09f9156)
- 9:17 PM · Stage 22b finished: full screen tests pass, all eight forms checked in the page (not live) (601e947)

### 8:42 PM · `claude/pets-22a` · 1 change

- 8:42 PM · Prompt for stage 23 (nothing built) (42a7a0f)

### 8:41 PM · `claude/aero-month1` · 1 change

- 8:41 PM · Next-chat prompt: check the Co-owner share bug fix first (f110933)

### 8:23 PM · `claude/pets-22a` · 1 change

- 8:23 PM · Stage 22a: pets can't die or nag, live in the chat, and have a personality (not live) (37d73ad)

### 8:22 PM · `claude/hybrid-sim-month1` · 1 change

- 8:22 PM · Sim: bots play stage 20 (shares, rumours, sell orders, business levels, moving goods prices) (f3f324a)

### 8:22 PM · `claude/aero-month1` · 1 change

- 8:22 PM · Star Colonies stage 20: a living market, Money runs the economy (7871ee5)

### 7:07 PM to 7:54 PM · `claude/hybrid-art-fixes` · 2 changes

- 7:07 PM · Stage 21: art fixes (Aero cards, pixel icons, labels, narrow path, flags, dish), looks only (002fa3f)
- 7:54 PM · Plan for stages 22 and 23: better pets (nothing built) (aaad661)

### 7:04 PM · `claude/hybrid-sim-month1` · 1 change

- 7:04 PM · Sim: bots play stage 19 (standing guards, guards by hand, time to recover) (7a1bcee)

### 7:04 PM · `claude/hybrid-art-fixes` · 1 change

- 7:04 PM · Star Colonies stage 19: time to recover after a heavy loss, Hired guards (3dd3dc5)

### 6:45 PM to 7:01 PM · `claude/stage-24-choices` · 2 changes

- 6:45 PM · Hive Ark: ready ships no longer greyed out when the page clock runs behind the server (5 s slack) (f2509f6)
- 7:01 PM · Tutorial: Back button says '‹ Back' (the ◀ arrow didn't draw, the button looked empty) (95cda02)

### 6:29 PM · `claude/hybrid-sim-month1` · 1 change

- 6:29 PM · Sim: bots play stage 18 (order from the counter chart, hidden elite odds) (146440f)

### 5:55 PM to 6:29 PM · `claude/hybrid-art-fixes` · 3 changes

- 5:55 PM · Star Colonies: strategy research results, plans for stages 18 to 20, stage 18 prompt (4adafed)
- 6:09 PM · Hybrid installer for stages 1 to 17, not live: build tool, steps for Claude Code on the PC (2df858e)
- 6:29 PM · Stage 18: know your enemy (counter chart, scout report, main reason) (b0b1a43)

### 5:54 PM · `claude/hybrid-sim-month1` · 1 change

- 5:54 PM · Sim: sim-summary.js, a one-line summary per --json run for the strategy research (671ef4b)

### 5:38 PM to 5:48 PM · `aerochat` · 2 changes

- 5:38 PM · AeroChat: Requests room (members' change requests wait for admin approval) (b11dd35)
- 5:48 PM · AeroChat: Requests post at once with Approve/Decline + DM to the requester; no join/leave lines in Requests; 3-min grace hides quick reconnect left/entered spam (ed4bd6a)

### 5:31 PM · `claude/hybrid-art-fixes` · 1 change

- 5:31 PM · Star Colonies: strategy depth research and the next-chat prompt (c20bd48)

### 5:31 PM · `claude/hybrid-sim-month1` · 1 change

- 5:31 PM · Sim: play-style switches for strategy research (2c42414)

### 5:16 PM to 5:25 PM · `aerochat` · 4 changes

- 5:16 PM · AeroChat: delete your own IM/DM/room messages with one click or right-click (4d5263e)
- 5:21 PM · AeroChat: plan resume notes (d9f6121)
- 5:22 PM · AeroChat: music bar tucks into its disc when idle (317e07b)
- 5:25 PM · AeroChat: dock the music disc left of the Voice button (204de62)

### 5:06 PM · `claude/hybrid-art-fixes` · 1 change

- 5:06 PM · Star Colonies stage 17: call the colony ticker a planet ticker on screen (afe0d3c)

### 4:45 PM to 4:56 PM · `claude/hybrid-sim-month1` · 2 changes

- 4:45 PM · Sim: stage 17 Exchange bots (23a6bbf)
- 4:56 PM · Sim: report Exchange prices and busts at the end of a run (f80f2f1)

### 4:45 PM · `claude/hybrid-art-fixes` · 1 change

- 4:45 PM · Star Colonies stage 17: the Galaxy Exchange (db263ec)

### 4:25 PM · `claude/hybrid-sim-month1` · 1 change

- 4:25 PM · Sim: market bots (stage 16), resources and rates in the daily snapshot (86201b3)

### 4:24 PM · `claude/hybrid-art-fixes` · 1 change

- 4:24 PM · Stage 16: the Galaxy Market (Money buys a lot of a resource, lots pile up 3 days, sell back at 40%); Crystal and Titanium left out to keep raids as hard; notes and lessons (d2bdbee)

### 4:07 PM · `claude/hybrid-sim-month1` · 1 change

- 4:07 PM · Hybrid Sim: patrol weeks (stage 15) table for runs past day 28 (8f05904)

### 4:07 PM · `claude/hybrid-art-fixes` · 1 change

- 4:07 PM · Stage 15: patrol weeks after the month (a new easy, hard and heroic goal every week); notes and lessons (fafe058)

### 4:01 PM · `aerochat` · 1 change

- 4:01 PM · AeroChat Stages 6-7: voice rooms, screen sharing, TURN support, Mod role; square reaction emoji (e0ba9f4)

### 3:44 PM to 3:59 PM · `claude/hybrid-art-fixes` · 2 changes

- 3:44 PM · Stage 14 rules: the Hive Ark, monument, week 4 goals and Hero (87c1e15)
- 3:59 PM · Stage 14 screens: Hive Ark card, monument, map markers, new looks; notes and lessons (622cf54)

### 3:27 PM to 3:41 PM · `claude/hybrid-sim-month1` · 2 changes

- 3:27 PM · Hybrid Sim: --from N picks the first day of the raid table (default 15) (ff428b9)
- 3:41 PM · Hybrid Sim: the Hive Ark (stage 14): players strike, send packs and pay for supplies and repairs, give to the monument; Ark table (460c2ca)

### 2:53 PM to 3:23 PM · `HEAD` · 3 changes

- 2:53 PM · Shared Wrecks: one wreck per player on the server; the mod trims your own Cemetery to your last run (5a32fb5)
- 3:09 PM · Add files via upload (00215e2)
- 3:23 PM · Add Whiterun Exchange reference pack for stages 16-17 (3973b01)

### 2:48 PM · `claude/hybrid-art-fixes` · 1 change

- 2:48 PM · Stage 13: notes, lessons, and the 15-minute safety check rule (bdfd89e)

### 2:47 PM · `HEAD` · 1 change

- 2:47 PM · Shared Wrecks: keep only the newest wreck (a new upload replaces the old one; WRECKS_KEEP to keep more) (f68bb50)

### 2:40 PM · `claude/hybrid-art-fixes` · 1 change

- 2:40 PM · Stage 13 (unfinished): role screens, packs on the raid card, colony looks, art, screen test (75d6783)

### 2:36 PM · `claude/hybrid-sim-month1` · 1 change

- 2:36 PM · Hybrid Sim: players who choose colony roles, use packs and build shields; --role, table from day 15 on (ca4ff61)

### 2:01 PM to 2:36 PM · `claude/hybrid-art-fixes` · 4 changes

- 2:01 PM · Stage 12: screen test, spacing (7b57837)
- 2:10 PM · Stage 12 (full test run still to do): docs, lessons from each stage, the long-run rule (bca4343)
- 2:21 PM · Stage 12 done: full test run passed (41 of 41); civ-elite-test is now part of 'all' (9ba4468)
- 2:36 PM · Stage 13 (unfinished): colony roles, packs, week 3 goals, Commander: rules and rule tests (7190c12)

### 1:58 PM · `HEAD` · 1 change

- 1:58 PM · Shared Wrecks: optional KEY path prefix for a public server; setup accepts https addresses (76b0e40)

### 1:52 PM · `claude/aero-pacing` · 1 change

- 1:52 PM · Stage 15 (The long climb): slow top levels and research, quick repairs after raids, surveys of far planets (d32a7cd)

### 1:50 PM · `claude/hybrid-art-fixes` · 1 change

- 1:50 PM · Stage 12 (unfinished): elite screens, art, rule tests (9b096b3)

### 1:46 PM · `claude/hybrid-sim-month1` · 1 change

- 1:46 PM · Hybrid Sim: players who start elite raids (picky, solid, careless), --noelite, elite table (f669a39)

### 1:46 PM · `claude/hybrid-art-fixes` · 1 change

- 1:46 PM · Stage 12 (unfinished): rules for elite raids, Captain, week 2 goals, harvest and collect everywhere (e8ba8fd)

### 1:34 PM to 1:35 PM · `claude/aero-pacing` · 2 changes

- 1:34 PM · Handoff: Galaxy 2.0 is now a full reset, started by the admin only, no refund (not built yet) (e65df33)
- 1:35 PM · Handoff: Bubbles reset too in Galaxy 2.0 (d49bd15)

### 1:28 PM · `claude/hybrid-art-fixes` · 1 change

- 1:28 PM · Speed: battle reports only go out when they change, fleet research worked out once per raid question (f388f19)

### 12:52 PM to 1:06 PM · `claude/aero-pacing` · 5 changes

- 12:52 PM · Stage 11: late raids up to 25% stronger instead of 50% (d3eb997)
- 12:54 PM · Stage 11: rule tests for ranks, goals, tough wins, orders, the away report and the week timer (bbfc459)
- 1:05 PM · Stage 11: screen test; badges on the top buttons show at last, help bubble no longer covers the away window, medal on the Month tab (9ea2417)
- 1:05 PM · Stage 11: in the stage test, with a check that 9 and 10 stay off (f1988f0)
- 1:06 PM · Docs: stage 11 (db199a8)

### 12:37 PM · `claude/hybrid-sim-month1` · 1 change

- 12:37 PM · Hybrid Sim: month 1 table works without a season, short verify, raids carry their order and odds (4870d2a)

### 12:14 PM to 12:37 PM · `claude/aero-pacing` · 2 changes

- 12:14 PM · Repo rule: check for efficiencies before every new stage (659fc55)
- 12:37 PM · Stage 11 (unfinished): draft screens, flag and sky art, civ-light-test without the daily limit, working rules (e46bac0)

### 12:04 PM · `claude/hybrid-sim-month1` · 1 change

- 12:04 PM · Hybrid Sim (unfinished): stage 11 players, month 1 table (edd406c)

### 12:04 PM · `claude/aero-pacing` · 1 change

- 12:04 PM · Stage 11 (unfinished): rules for ranks, weekly goals, standing orders, softer and late raids, away report (643ae2e)

### 1:46 AM to 4:20 AM · `claude/aero-balance-fixes` · 9 changes

- 1:46 AM · Balance 1: gentler first raids (48 h shield, base defense 20, raid strength curve) (3290713)
- 2:10 AM · Tests: follow the new raid numbers (civ34, civ-stage) (6037679)
- 2:19 AM · Balance 2: galaxy projects last (food and energy count a quarter, 2500 points a day each, gifts trimmed before paying) (9c3e9b2)
- 3:05 AM · Balance 3: a home world's metal is at least rich 2 (crystal homes no longer start far behind) (9e7ceb6)
- 3:37 AM · Balance 4: bigger colonies eat more, harvests stop at a food limit, meals give +15% (edeb5c9)
- 3:40 AM · Balance 5: raider nests are weaker when few players are around (505cc9f)
- 3:51 AM · Balance 6: the Galaxy 2.0 restart starts the 48 h shield again and lifts old homes to metal rich 2 (cf077e3)
- 3:57 AM · Balance 7: the screen tells the new rules (food limit, daily project limit, meals, nests, 48 h shield), with tests (1918b79)
- 4:20 AM · Balance 9: handover docs, and the go-live copy tool takes the balance branch (d1e6f41)

## Wednesday, December 16, 2026

### 11:29 PM · `claude/hybrid-sim` · 1 change

- 11:29 PM · Rename the simulation to Hybrid Sim (tools/hybrid-sim.js) (fb05be7)

### 11:29 PM · `claude/aero-week-sim` · 1 change

- 11:29 PM · Add week-sim.js: fast simulation of a week of Star Colonies on the real civ.js (540b090)

### 11:08 PM · `claude/aero-stage10` · 1 change

- 11:08 PM · Stage 10: colonists can starve (2 hours' grace, warnings, at most one day while the owner is away) (e551e73)

### 10:56 PM to 11:08 PM · `claude/hybrid-port` · 2 changes

- 10:56 PM · Stage 10 on stage 25: supply orders, the discovery museum and feasts (switch on with stage 26) (62f1b9d)
- 11:08 PM · Stage 10 on stage 25: colonists can starve (2 hours' grace, warnings, at most one day while away) (7365972)

### 10:56 PM · `claude/aero-stage10` · 1 change

- 10:56 PM · Stage 10: supply orders, the discovery museum, and Food that matters (meals, feasts, six crops) (3126fb9)

### 10:34 PM · `claude/aero-stage9` · 1 change

- 10:34 PM · Notes: the plan for stage 10 (supply orders, discovery museum), not built (d2e4f43)

### 10:29 PM · `claude/hybrid-port` · 1 change

- 10:29 PM · Stage 9 on stage 25: deep-space expeditions and a welcome-back card (switch on with stage 26) (8ff2b29)

### 10:29 PM · `claude/aero-stage9` · 1 change

- 10:29 PM · Stage 9: deep-space expeditions and a welcome-back card (3a902e4)

### 8:45 PM · `claude/aero-ultralight` · 1 change

- 8:45 PM · Stages 1 to 8 go live together: GO-LIVE.md for the PC, and a safe copy tool (b494141)

### 8:22 PM to 8:40 PM · `claude/aero-stage8` · 2 changes

- 8:22 PM · Merge Live's contracts fix (aerochat 9245e5a) into Hybrid (f45020e)
- 8:40 PM · Stage 8 (war economy): Hybrid merged in, screens, tutorial steps and tests (5087e5a)

### 4:05 PM to 4:33 PM · `claude/aero-stage8` · 7 changes

- 4:05 PM · ON HOLD: stage 8 (war economy) rules draft. Not for Hybrid; waits for the owner's express permission (76c1509)
- 4:05 PM · Handoff: Hybrid is stages 1 to 7; stages 8 to 10 are the next build, stage 8 on hold (e2e20d7)
- 4:12 PM · Hybrid stage 6 (Bubbles and pet) on, with its tutorial steps; panels follow the resource bar when it grows late; glassing note (90b6d10)
- 4:12 PM · Handoff: stage 6 is done (9160e7a)
- 4:20 PM · Galaxy 2.0: the one-time restart at go-live, with a Migrate button (off until then) (c7324c0)
- 4:29 PM · civ-test: a home with the pet bonus no longer starts Settled by luck (9293f08)
- 4:33 PM · Hybrid stage 7 (Projects) on, with its tutorial step; the events step no longer points at the project card; civ-tour-test timing fix (d5e03eb)

### 3:46 PM · `aerochat` · 1 change

- 3:46 PM · Contracts: cancelled ones leave the list at once; ended ones show once to each side, then go (9245e5a)

### 2:04 PM to 3:45 PM · `claude/aero-stage8` · 10 changes

- 2:04 PM · Star Colonies: click test for every new control, footpaths with working colonists, smaller buildings, overlap fixes, staged roadmap (6e7da5e)
- 2:05 PM · Owner's answers: the old galaxy after the glassing (559c43c)
- 2:06 PM · Split the old-galaxy handoff out of the Hybrid notes (78aca3c)
- 2:41 PM · Stage switch for the Hybrid update (CFG.lightStage), set to stage 1 (e4fe3c9)
- 2:56 PM · Faster test suite (side by side), cloud test setup, notes with a code map (4446689)
- 3:10 PM · Hybrid stage 2 (Raids) on, with its tutorial step; plan: finish all stages, then go live once (6f8de4f)
- 3:16 PM · Hybrid stage 3 (Factions) on, with its tutorial step (6578c6e)
- 3:16 PM · Hybrid notes: stage 3 done, stage 4 next (a48dfbc)
- 3:31 PM · Hybrid stage 4 (Farming) on, with its tutorial steps; handoff: admin button starts the glassing (2f63149)
- 3:45 PM · Hybrid stage 5 (Choices) on, with its tutorial steps; the research in progress stays in its column (6419444)

### 1:58 PM · `aerochat-legacy` · 1 change

- 1:58 PM · Legacy world layer demo, part B: the Hesh Collective (640487a)

### 1:39 PM · `claude/aero-stage8` · 1 change

- 1:39 PM · Star Colonies ultralight update: clipping fixes, the ten planned gameplay fixes in light form, named colonists, clock sky; handoff for the old galaxy after the glassing (1330ec6)

### 1:10 PM to 1:39 PM · `aerochat-legacy` · 5 changes

- 1:10 PM · System view: five worlds, one star, survey fog and contact (dd83cb3)
- 1:18 PM · HANDOFF-JOEY: state at handoff, so Maude does not start from a stale read (8b86565)
- 1:21 PM · Legacy: stage 1 verified, landfall dead-end resolved, tribe grace period decided (0a37414)
- 1:24 PM · WORLD-PLAN: owner decisions (demo scope, settlement ladder) (0d7f536)
- 1:39 PM · Legacy world layer demo, part A: the planet, your claim, explorers, Bare Bones -> Small Town (db494a0)

### 1:08 PM · `aerochat` · 1 change

- 1:08 PM · AeroChat: PDF viewer for DM files (pdf.js, View button) (6dfbc0d)

### 12:55 PM · `aerochat-legacy` · 1 change

- 12:55 PM · WORLD-PLAN rewritten to match the map; world map goes full-bleed (025aa5f)

### 12:46 PM · `aerochat` · 1 change

- 12:46 PM · AeroChat: friends + persistent DMs with file sending (500 MB), host-only admin (kick, ban, rooms, delete messages) (40b18e8)

### 10:51 AM to 12:45 PM · `aerochat-legacy` · 10 changes

- 10:51 AM · AeroChat: four pixel-painted art sets for the Legacy Journey panels, drawn from code (e750cb0)
- 11:11 AM · AeroChat: day cycle for the Legacy panels (clock-driven light, vibrant noon, skies no longer sold) (a4ab22d)
- 11:16 AM · AeroChat: agreed direction for a bigger planet with biomes (flat ground, backdrop layers, regions) (6c9fd79)
- 11:17 AM · AeroChat: add licensed pixel-painted reference images for the art work (9fbde97)
- 11:56 AM · Toolkit: two regions in the valley style (PIXEL-PAINTED 5d scale check) (4c5e6bc)
- 12:06 PM · Ash flats: third region on legacy-region.html, plus the switch-library finding (a252313)
- 12:08 PM · AeroChat Legacy stage 1 done: the Harrow as a scheduled event, crate deadlock fixed (9860de6)
- 12:21 PM · AeroChat test build: TestBuild auto sign-on (Start Test Build.bat) (40a614e)
- 12:29 PM · The Inherited World: alien world map, and the week-1 world-layer proposal (53c3f4d)
- 12:45 PM · World map: week slider, control grown from a dot, tribes that develop alongside you, terraforming (27b5b96)

### 2:44 AM to 3:17 AM · `aerochat-legacy` · 3 changes

- 2:44 AM · AeroChat: the Legacy Journey plan (new build, stage 1 spec) (93ad93d)
- 3:03 AM · AeroChat Legacy Journey stage 1: offer, boarding, glassing (data), new galaxy, landfall (7b8e3ff)
- 3:17 AM · AeroChat: pixel-painted art direction for the Legacy Journey panels (refs, technique, 4 sets to generate, draft renderer) (046df93)

### 2:40 AM · `aerochat` · 1 change

- 2:40 AM · AeroChat DEVELOPING: go-live watcher + art sync notes (cb411a5)

## Tuesday, December 15, 2026

### 7:04 PM to 2:07 AM · `aerochat-pre-legacy-2026-12-16` · 23 changes

- 7:04 PM · AeroChat installer: offer Tailscale's download page when it's missing (5f2bc24)
- 7:15 PM · AeroChat: public address via Tailscale Funnel, invite codes, Host/Origin checks (d4f3f70)
- 7:30 PM · AeroChat: virtual pet with needs, life stages, care and death (b1f1213)
- 7:48 PM · AeroChat pixel stage 1: pixel wallpaper, lagoon chat backdrop, pane art, pixel UI, jellyfish cursor (fa86ad4)
- 8:20 PM · AeroChat pixel stage 2: custom pixel avatars + pixel sticker emojis (76b87d8)
- 8:45 PM · AeroChat pixel stage 3: pixel Star Colonies, pixel pet + habitats, pixel pet galaxy (e402fa6)
- 9:01 PM · AeroChat: Star Colonies survival rules (pixel stage 4) (4a694b4)
- 9:26 PM · AeroChat pixel stage 5: pixel icons for common Star Colonies emoji (84af961)
- 9:53 PM · AeroChat stage 6: 1-on-1 voice calls in IM windows (abe80c4)
- 10:57 PM · AeroChat: 'Use my avatar instead' button after uploading a picture (99200c6)
- 11:01 PM · AeroChat: hide old enter/leave notices in room history (830fad5)
- 11:08 PM · AeroChat: microphone and speaker pickers in the voice call window (754faac)
- 11:26 PM · Star Colonies: hide the colony panel to see the whole world, with a bell + hint pills when something needs you (d1a0c25)
- 11:38 PM · Star Colonies stage A: Money resource (98e605e)
- 11:55 PM · AeroChat: Galaxy News room (game news tagged by player, out of chat rooms); colony tabs no longer covered by the wrapped resource bar (46f07d4)
- 12:03 AM · AeroChat: fix page script broken by a line comment (sign on did nothing) (7683190)
- 12:23 AM · AeroChat Star Colonies: customizable pixel president (stage B) (61cdd9d)
- 12:39 AM · AeroChat Star Colonies: output contracts + Logistics screen (c82cf1e)
- 1:00 AM · AeroChat Star Colonies: walk a friend's colony as your president (stage C) (5bc5989)
- 1:18 AM · AeroChat stage C: visitors seen live, handshake instead of aliens, talk/flirt/slap, host news TV; test runner + dev guide (ee229c7)
- 1:46 AM · AeroChat: Star Colonies gameplay depth plan (Content Level 1, 10 fixes, Level 2 headroom) (276992d)
- 1:47 AM · AeroChat Star Colonies stage D: tourist ships + president fixes (f707844)
- 2:07 AM · AeroChat contracts: the signer can ask to cancel, the creator agrees or refuses (d46f22b)

## Monday, December 14, 2026

### 1:51 AM to 2:01 AM · `aerochat-pre-legacy-2026-12-16` · 4 changes

- 1:51 AM · AeroChat: hand-made Aero pass (Star Sovereign method) (21f199c)
- 1:52 AM · AeroChat AERO_TOOLKIT: blind-judge run 3 results (3cc7e6d)
- 2:00 AM · AeroChat hand-made pass 3: one window with panes, denser spacing, About box credits, legend markers (c4c1c94)
- 2:01 AM · AeroChat AERO_TOOLKIT: blind-judge run 4 results (c476230)

## Saturday, December 12, 2026

### 12:43 PM to 2:18 PM · `aerochat-pre-legacy-2026-12-16` · 7 changes

- 12:43 PM · AeroChat: Frutiger Aero design prototype (boards, build scripts, CC photos) (1ffd949)
- 12:57 PM · AeroChat Stage 4a: photo backdrops, glass panes, pet wander/blink (fc9b54d)
- 1:12 PM · AeroChat Stage 4b: animated star map and alien invasions (e51d665)
- 1:20 PM · AeroChat Stage 4c: animated colonies (d1c5893)
- 1:38 PM · AeroChat Stage 4d (part): chat and sign-on match the prototype (cf64e8d)
- 1:44 PM · AeroChat Stage 4d: Star Colonies screens match the prototype (4e6c7c5)
- 2:18 PM · AeroChat Stage 5: Enter gate world menu and YouTube music player (34d6635)

### 1:52 AM to 3:22 AM · `aerochat-pre-legacy-2026-12-16` · 4 changes

- 1:52 AM · AeroChat: Star Colonies game (phases 1-6), tutorial, tests (e2a6ae9)
- 2:34 AM · AeroChat: Frutiger Aero 2.0 stage 1 - design system (dce6912)
- 2:49 AM · AeroChat stage 2: art.js SVG art library (1aaac42)
- 3:22 AM · AeroChat visual overhaul Stage 3: chat & social screens (a6c1d37)

## Friday, December 11, 2026

### 11:30 PM to 11:50 PM · `aerochat-pre-legacy-2026-12-16` · 2 changes

- 11:30 PM · Add AeroChat: Frutiger Aero group chat over Tailscale (5b39267)
- 11:50 PM · AeroChat: add security notes (702bac1)

### 3:34 PM to 3:35 PM · `HEAD` · 2 changes

- 3:34 PM · Shared Wrecks: async multiplayer wrecks for Out There: Omega Edition (cf8602c)
- 3:35 PM · README: real clone URL (67a6ef8)

### 2:17 PM · `HEAD` · 1 change

- 2:17 PM · Add test document (bb1b265)

