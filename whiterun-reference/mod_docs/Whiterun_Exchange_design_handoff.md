# Whiterun Exchange — design handoff

**17 Dec 2026: handoff bundle packed. Read START-HERE.md first; section 52 covers the Lite mod page and mini game.**

**Last updated: 9 December 2026, ~3:20 pm ET. LITE BUILD DONE: `k5lite3`** (sections 51, 51e, 51f; install over k4z9 in Vortex).
The project now pauses. Latest checkpoint: `WRE_checkpoint_k5lite3.zip` (all source; unzip into /home/claude; the
Papyrus compiler is NOT in it: use `papyrus-compiler-linux.zip` (unzip to /home/claude/russo-2025/papyrus-compiler/bin/)
or rebuild it with the MOD_PROGRESS recipe). Shown publicly as **The Skyrim Exchange 0.9.0 alpha** (engine v15).
**Future Features list (shelved, alpha, queued, open):** https://claude.ai/artifact/H3tieghi341icFf4s5N6Be (a Doc;
same content as section 51 below). Queue Q26-Q50 (sections 47-49) is ON HOLD.

**DEV / LITE SWITCHES (user rule, 9 Dec: the mod is player-facing; every dev control stays, switched off):**
- `WRE_DevOn` (GLOB 0xA13, default **0**): 1 = all dev/test powers given (the !Test powers, Test Kit, Events, Gold,
  Thane Rule, Market Event, Beta); 0 = removed, test overrides cleared. In game: console `set WRE_DevOn to 1`.
- `WRE_LiteOn` (GLOB 0xA14, default **1**): 1 = shelved features off; 0 = all back as in k4z9. Console `set WRE_LiteOn to 0`.
- `LITE_TEXT` in exchange/make_plugin.py (default True): lite wording; False = the full k4z9 text (checked identical).
- Script: the "DEV SECTION (k5lite)" at the end of src_template/WRE_Market.psc (DevOn, LiteOn, DevPower, DevSync,
  DevClearTests). Patches: patches/lite_k5.py, patches/lite_k5_plugin.py (applied; refuse to run twice).

Previous header (9 Dec, 2:50 pm): LITE VERSION PLAN added (section 50); nothing built since k4z9.

## START HERE (read this first in a new chat)

**RESUME HERE (9 Dec 2026, ~3:35 pm ET). Lite build `k5lite` is DONE (section 51).** The user is pausing. When work
resumes: first decide what to bring back (Future Features Doc / section 51), then Q50 (text pass, samples first), then
testing from test 56 with dev ON (`set WRE_DevOn to 1`) and, for shelved features, lite OFF. In-game checks for k5lite
are in 51d.

**Earlier: RESUME HERE (9 Dec 2026, ~2:50 pm ET).** The user is pausing the mod for a while. Before the pause: build a **Lite
version** of k4z9 that keeps the working features on and SHELVES the rest behind a switch (nothing deleted, everything
recoverable). The full plan and the user's decisions are in **section 50**. Nothing is implemented yet: the user asked
for this handoff first. Before building, confirm the open points in 50e with the user, give the ETA (about 1-1.5 h) and
the Opus rating (4/5), and wait for approval. Q26-Q50 stay queued, ON HOLD, for whenever playtesting resumes.
(Note: on 9 Dec the checkpoint was briefly thought lost and rebuilt from k4z7 + the k4z9 mod zip; then the user found
`WRE_checkpoint_k4z9e.zip`, which is the real one. Ignore any `WRE_checkpoint_k4z9_rebuilt.zip`. The rebuild did confirm
that k4z9e's template and make_plugin.py reproduce the shipped k4z9 exactly.)

### Moving to another Claude account (added 17 Nov, 12:50 pm ET)
The user may continue this project on a different Claude Pro account. Nothing in the mod or its source depends on
the account: the mod zip, `WRE_checkpoint_k4z9e.zip`, this handoff and the test guides are everything. What does NOT
carry over, and how it is covered:
- **Saved memory (standing rules).** A new account starts with none. The full list is below; follow it as if it were
  in memory, and offer once to save it to the new account's memory.
- **Published pages.** The links in this handoff (mod page, Notes for Nerds, tickers, rumour ticker, mini game) belong
  to the old account. A new account can view them only if the user shares them, and cannot republish to them. Their
  source is saved in the checkpoint under `pages/`, so a new account publishes new copies and puts the new links here:
  - Mod page: `modpage/index.html` + `modpage/images/` (already the newer source; section 41 lists pending updates).
  - Notes for Nerds (a Claude Doc): `pages/notes_for_nerds/Notes_for_Nerds.md` (Markdown, with tables) and
    `doc_source.xml` (the Doc's raw text). Recreate it as a new Doc from the Markdown.
  - Whiterun Ticker `pages/whiterun_ticker/`, War Ticker `pages/war_ticker/`, Counterattack Ticker
    `pages/counterattack_ticker/`, Winterhold Ticker `pages/winterhold_ticker/`, Whiterun Rumor Ticker
    `pages/rumor_ticker/`, Mini game `pages/minigame/` (each a single self-contained `index.html`, byte-identical to
    the published version, checked by SHA-256 on 17 Nov). Their builder scripts (`ticker/`, `wrpeace/`, `minigame`)
    were not in the checkpoint and are lost; edit the HTML directly if needed. The mini game was shared publicly from
    the old account; its best-run record is per browser (localStorage) and won't carry to a new link.
- **Past chats** can't be searched from the new account. This handoff is the record.

**Standing user rules (complete list, 17 Nov):**
1. Anything Claude estimates will take over ~3 minutes: give an ETA and wait for approval first. Sim runs up to about
   5 minutes are fine without asking; ask before longer sim runs.
2. Before every sim run, say whether the EXPERIMENTAL features toggle is on or off (and the BETA status).
3. Testing: always resume from where the last test left off and finish the full current run before anything new.
   Tests already fixed or queued since the run began get a "Skip (addressed in new build)" option. After the run,
   rerun the failures, then do the new tests. One test at a time, using the multiple-choice question tool.
4. Keep an open-questions list. Before every build, ask each open question with options to build it or skip it; a
   skipped one is asked again before the next build.
5. Don't republish the mod page every build. List pending mod-page updates in the handoff (section 41) and apply them
   when the handoff is updated.
6. Tell the user now and then when the handoff should be updated, but not too often (it uses up their usage).
7. Whenever handing off or updating the handoff, include an up-to-date copy of the mod (latest build zip) with the
   handoff files.
8. When running on Sonnet: if a task may need Opus to be done well, say so before starting; otherwise just do it.

**RESUME HERE (17 Nov 2026, ~2:20 am ET). FIRST TASK TO RESUME: Q50 text fix pass (section 49), draft samples for the
user's approval (samples before any build).** Inputs: modbuild/reviews/textrev/ (g1_readability, g1_tone, g1_flavour,
g2_review, g3_review (newspaper part only), g4_review (menu part void), g5_menus_review) and the extracted texts
(g1_news.md, g2_popups.md, g3_menus_paper.md, g4_war_ruin.md, g5_menus_full.md; extractor textrev/extract.py).
Big job (several hundred lines): plan it in parts (a bugs + words, b rewrites, c variety, d Q46 notes), show samples,
save progress often. Give the user an ETA first (preference: anything over 3 minutes).
- Also awaiting the user: approval of Q45 hold lines (reviews flagged ~15 weak ones, fold into Q50 b) and of the Q46
  rumour samples (fold the Q46 notes, Q50 d); Q39 caps question (tier 3 above the home caps).
- Then: resume testing at **test 56 = k4x 6** (order in the 12:20 am note below).
- Open questions before the next build: OQ2, OQ7, OQ9. Mod page pending: newspaper rename (Q44), perk tiers (Q39).

**Earlier: RESUME HERE (17 Nov 2026, ~1:15 am ET).** Still build **k4z9** (no new build). Testing PAUSED at **test 56 = k4x 6**
(order as in the 12:20 am note below). Since then (section 48): tutorial rewrites and reviews, new perk tiers, the
newspaper renamed, rally/panic lines, a rumour review.
- QUEUED for the next build: Q26-Q46 (sections 47-48). Awaiting the user: approval of the Q45 hold lines
  (patches/q45_new_hold_lines.py); Q46 rumour samples NOT yet drafted (next task, ~15 min, samples first);
  Q39 open point: tier 3 (35,000 / 17,500) is above the home caps (31,000 / 16,500), so raise the caps?
- Open questions before the next build: OQ2, OQ7, OQ9.
- Mod page pending (section 41): the newspaper's new name "The Coin and Crown" (Q44); the new perk tiers (Q39) once built.

**Earlier: RESUME HERE (17 Nov 2026, ~12:20 am ET).** Build **k4z9** installed and being tested (no new build). Testing PAUSED
by the user at **test 56 = k4x 6** (Test Kit page 5 "End the battle day": the 6-hour extension line). Section 47 has the
results and the queue.
- Resume order: k4x 6, 7, 8; k4w2 1-3, 6-7; k4v 1; k4t 6 (texts in modbuild/TEST_GUIDES_k4t_to_k4z3.md); then reruns
  (4, 10, 15, 23, 25, 27, 36; skipped 5, 6, 11-13, 29, 35; this run's skips 50, 54, 55; after the next build also 47 raid,
  48 siege, 49 allies, 51 siege performance), then the 13 k4z7 tests, k4z8 test 1 and the 10 k4z9 tests.
- QUEUED for the next build: Q26-Q38 (section 47). Open questions to ask before it: OQ2, OQ7, OQ9.
- Test Kit "Enemy at the gates" only works INSIDE the city's walls today (Q34 fixes it); give test steps accordingly.
- Mod page: nothing pending. Rule kept: every handoff comes with the latest mod zip (k4z9).

**Earlier: RESUME HERE (16 Nov 2026, ~9:30 pm ET).** Build **k4z9** is DONE (WhiterunExchange_k4z9.zip, 24 scripts, 423
records, no id moved): Q14-Q22, Q24, Q25 (section 46). Nothing queued. Open questions before the next build: OQ2, OQ7,
OQ9 (skipped again 8:15 pm). Q22's Herald choice: as written. Morthal / Dawnstar ruin days: user said leave it.
- Test run (67 list): resume at **test 42 = the war tests** on k4z9 (k4r 20, 21, 23, 24, 15; then k4y 2-6, k4x 1-8,
  k4w2 1-3 and 6-7, k4v 1, k4t 6), then reruns (4, 10, 15, 23, 25, 27, 36; skipped 5, 6, 11-13, 29, 35), then the 13
  k4z7 tests, k4z8 test 1 and the 10 k4z9 tests (modbuild/k4z9_test_guide.md). Tests 39-41 touched code changed in
  k4z9 (ruins, rumours): offer a quick recheck with the k4z9 tests rather than a rerun.
- Mod page republished (version 1794878773-2cb4) with k4z9; Notes for Nerds updated (k4z6-k4z9 table, rumours row,
  ruin line, build k4z9). Nothing pending for the page.
- Rule kept: every handoff comes with the latest mod zip.

**Earlier: RESUME HERE (16 Nov 2026, ~5:05 pm ET).** Build **k4z8** is DONE (WhiterunExchange_k4z8.zip, 24 scripts, 416
records): k4z7 + k4z7f/g text fixes + Q23 (private carriages take half the fast-travel time). Section 45.
- Test run (67 list): tests 39-41 done ON k4z7 (all PASS, with changes Q14-Q19). The user installs k4z8 and resumes
  at **test 42 = the war tests** (k4r 20, 21, 23, 24, 15; then k4y 2-6, k4x 1-8, k4w2 1-3 and 6-7, k4v 1, k4t 6; the
  texts are in modbuild/TEST_GUIDES_k4t_to_k4z3.md and k4r_test_guide.md), then reruns failures (4, 10, 15, 23, 25, 27,
  36; skipped 5, 6, 11-13, 29, 35), then the 13 k4z7 tests (modbuild/k4z7_test_guide.md) and k4z8 test 1.
- QUEUED for the next build (asked before building, with OQ2, OQ7, OQ9): Q14-Q22, Q24 and Q25 (section 45b). Q22 waits on two
  decisions (45b). Q20 order and Q24 (rumours on the trading menus) confirmed 4:30 pm (45b).
- Sim (section 45c): ruin trades pay well at any Speech today; Speech-gated ruin news (Q22) makes Speech decisive.
  Side finding to check: Morthal / Dawnstar ruined ~60 days a year with pleas off (target ~30).
- Mod page republished (version 1794864147-53a8): k4z7 + k4z8 items applied; section 41 is clear. Notes for Nerds:
  new section "Changes in k4z6 to k4z8", caps row fixed, build reference k4z8.
- Rule kept: every handoff comes with the latest mod zip.

**Earlier: RESUME HERE (16 Nov 2026, ~9:20 am ET).** Build **k4z7** is DONE and delivered (WhiterunExchange_k4z7.zip, 24 scripts,
416 records): Q1-Q12, Q13 the Skyrim Herald (newspaper, baked pictures) and OQ8 local carriage stops. Section 44f.
The user installs k4z7 and resumes the 67-test run at test 39 (k4r 26) ON k4z7; then reruns the failures, then the
13 new tests in modbuild/k4z7_test_guide.md. Open questions for the next build: OQ2, OQ7, OQ9 (ask before building).
Mod page: k4z7 items pending in section 41 (apply at the next handoff update).

**RESUME HERE (16 Nov 2026, ~2:20 am ET).** The Herald pictures are DONE for every kind of lead story (section 44):
round 10, 28 kinds, matched 31/31 by two blind judges with logic 3.9/3.9. Scripts: exchange/previews/newspaper_samples10.py
(imports rounds 3-9); every-kind pages: exchange/previews/herald_all/ (built by herald_tools/all_pages.py). Set 1 (round 7)
kept in exchange/previews/herald_set1/. FIXED in the sample newspaper: crashes never led (bad shocks are negative sizes);
the real newspaper build must use abs(size). The user asked (2:18 am) to build the newspaper (Q13) into the mod: the
plan, ETA and open questions are being settled (section 44d). Testing still PAUSED at test 39 on k4z4.

**Earlier: RESUME HERE (16 Nov 2026, ~1:25 am ET).** Latest build k4z6 (WhiterunExchange_k4z6.zip, 406 records); the user plays
k4z4 and won't install k4z6 until the 67-test list is done. Section 43 covers everything since 12:20 am:
- Testing PAUSED at test 39 (k4r 26, rescues and the plea); order and queue Q1-Q13 in 42e; the OPEN QUESTIONS
  (OQ1-OQ9) are asked before every build (Build it / Skip / Drop).
- Sim (unified/unisim.py): EXPERIMENTAL = player actions only, ON by default; BETA OFF. Say both before every run.
- Newspaper "The Skyrim Herald" (Q13, queued; 25 gold from any child once a day, read from the Exchange board):
  picture work in progress. Latest scripts exchange/previews/newspaper_samples3.py (stories) to newspaper_samples6.py
  (pictures; each round imports the one before). Same 10 stories every round. Blind picture test (43c, 43e): a fresh
  agent matches caption-free crops to 16 events; keys in exchange/previews/blind_key*.json.
- Next with the user: more picture rounds (their call), then back to testing at test 39.
- Handoff: tell the user now and then when it should be updated (not too often).
- Handoff files (user rule, 16 Nov 11:44 am): ALWAYS send an up-to-date copy of the mod (latest build zip) with the
  handoff files.

**Earlier: RESUME HERE (16 Nov 2026, ~12:20 am ET).** Newspaper (Q13) approved and queued; 10 sample front pages done
(42e). Testing PAUSED after test 38 of the 67 list, user still on k4z4
(won't install k4z6 until the list is done). Resume at test 39 (k4r 26, rescues and the plea); the order, the queued
changes Q1-Q12 and the OPEN QUESTIONS (asked before every build: Build it / Skip / Drop) are in section 42e.
Earlier (16 Nov ~12:00 am): k4z6 is built (tutorials, hold rally/panic stories, side-neutral wording,
witnessed murders found in 1 hour, 150-gold ride to your hold's city). Test k4z5 + k4z6 together with
modbuild/k4z5_test_guide.md (20 checks). Open: local stops need map-marker ids (ask the user to read them in SSEEdit, or
find another source); allies dressed as hold guards use fixed cuirasses. The sim now settles battles next day
(unified/PROGRESS.md, 15 Nov 11:05 pm). Earlier the same evening: Delivered build: `k4z5` (zip k4z5b), built 15 Nov ~10:30 pm ET with the queued code fixes (42c). Test it with
modbuild/k4z5_test_guide.md, then continue the old list from test 27. Drafts awaiting the user's approval:
patches/k4z6_drafts.md (A local stops per hold = queued items 11+12, B rewritten tutorials = 17, C rally/panic/cool-off
stories = 25); build them as k4z6 once approved. Sim runs: up to 5 minutes is fine; ask first for anything longer
(user, 15 Nov 10:28 pm). Earlier note: Testing of
k4t-k4z4 ran one test at a time (67 tests in the list); paused at test 27 (ruined-city spawns). Results and the 25
queued changes are in section 42 (also in modbuild/MOD_PROGRESS.md). Passed: 1-3, 7-9, 14, 16-22, 24, 26. Failed or
blocked: carriage ambush (4), escort (11-13), road ambush (10), real battles (15, one side stuck), guards (23),
disease (25). Skipped: 5, 6. The user approved building everything (15 Nov, 10:15 pm): k4z5 with the code fixes,
then drafts for approval (local stops per hold, rewritten tutorials, rally/panic stories), then notes.
Remaining tests after k4z5: 27 onward in TEST_GUIDES_k4t_to_k4z3.md (k4t 8-11, k4v, k4x, k4y, k4w2 1-3, 6-7, the k4s
and k4r leftovers), plus retests of every failed item above.
Toolchain: rebuilt 15 Nov 3:50 pm with the MOD_PROGRESS recipe (about 4 minutes).

**Earlier (15 Nov 2026, ~12:05 pm ET). Latest build: `k4z3` (WhiterunExchange_k4z3.zip, 401 records, 24 scripts).
Nothing since k4s has been tested in game: builds k4t to k4z3 are all untested.** What they added (details: 40h-40o):
- k4t/k4u: queued k4s fixes (Note order, My shops, caps on the board, guard gear state, murders, protection 48 h,
  disease per minute, rumour voices); beta switch; rivals on the board and rival news (normal features).
- k4v: bigger battles (skirmish +-8%, raid +-10%, siege winner +15%; 20% fixed / 80% real trading; tuned in unisim
  battle2); a sacked city always falls into ruin.
- k4w2: war breaking-news menu for shareholders, choose a side / neutral, war cries, war talk at the inn (5 a day,
  Speech ladder), 3 named battle places on every border, Tutorials power (tutorials show once).
- k4x: battles set for a day at a place; arrive in time and fight (last ones standing, the player counts for their
  side); 6-hour extension past the day; pay 5% of the war chest; nobody there -> engine (war chests).
- k4y: arrival notes, the dramatic siege box, army sizes (4-6 / 9-12 / 16-20 a side), ally soldiers in their hold's
  guard armour; beta soldier upgrades; BETA OFF by default.
- k4z/k4z2: war on the roads (warning on leaving a city, 1 in 2 daily ambush by 5 veterans, escort 250 gold);
  carriages straight between warring holds share the risk; private carriages at every inn; free return trips
  (paid legs only, 7 days). No fast-travel handling (the mod is built for Survival Mode).
- k4z3: the shopkeeper-death rival boost (+37.5%, no cap) is a normal feature (was beta).

Next, in order:
1. Test with the user, one test at a time with the multiple-choice tool (Pass / Fail / Skip, details in the custom
   box). All guides are combined in modbuild/TEST_GUIDES_k4t_to_k4z3.md (newest first is fine; the user decides).
   Queue change requests; build them together after the round unless the user asks sooner.
2. Three feature groups. Before every sim run, say whether EXPERIMENTAL and BETA are on or off
   (unisim.exp_status(**kw)). Defaults now: EXPERIMENTAL OFF, BETA OFF.
   - Normal: always on (bigger battles, rivals on the board / rival news, the death rival boost, all war features).
   - BETA (mod: OFF by default, power "!Exchange: Beta"; sim `beta=False`): battle soldiers upgraded by the player's
     tier in their hold (k4y).
   - EXPERIMENTAL (not in the mod; sim `experimental=False`): inflation / gold sinks, bad weather (log only),
     shopkeeper murders in small towns, replacement shopkeeper after a day (40i 3).
3. Mod page (https://claude.ai/artifact/9FtnHDQ4XPAh6ebRTGF5yf, slug 42dd6edb-a383-4746-ab82-36e631e3cfc6): republished
   15 Nov with the Survival Mode banner and everything to k4z2. Pending items are in section 41 (k4z3 beta change,
   Notes for Nerds). Apply them only when the handoff is updated.
4. Open questions: the sim settles battles the same day, the mod a day later; the sim lacks the murder-discovery
   delay; named battle places are matched by in-game Location names (fix any that never trigger); performance of
   40-soldier sieges; whether siege soldiers spawn while the siege box is open.

Standing user preferences (also in their memory): ETA + approval for anything over ~3 minutes; report EXPERIMENTAL
and BETA status before every sim; don't republish the mod page every build (section 41); remind them about the
handoff now and then, not too often; on Sonnet, flag when Opus might be needed; tests one at a time via the
multiple-choice tool.

**IN PROGRESS (13 Nov, 11:45 pm ET): the 12-item plan in section 39. Stages A (`k4o`), B (`k4p`) and C (Notes for
Nerds) are all done.** Test build is now `k4q` (section 40): follow modbuild/k4r_test_guide.md (26 tests; build k4r), one at a time with the
multiple-choice tool.

**Resume here (13 Nov, 9:30 pm ET).** We are in-game testing build **`k4n`** with the user, **one test at a time**.
Ask each test with the multiple-choice question tool (Pass / Fail / Skip, the custom box for details), as the user
asked, to keep the chat short. New change requests go on a list and are built together after the round of tests,
unless the user asks for a build sooner. The k4n tests (section 38h), in order:
1. Ticker "News in <city>": headline plus one-sentence summary, nothing cut off with "..." (Test Kit good and bad news).
2. Opening `!Exchange` with unread news or a new rumour: page 1 "TODAY IN <city>" (2 stories, Ok), page 2 rumours
   (2, Ok), then the board; Market News tab at 2 a page.
3. Tavern Talk page 2's new odds line.
4. "Welcome back" once per shop per game day; an inn's meal (and a Co-owner's takings) in an Ok box.
5. Rumours and other messages the same size as "Welcome back", including after a long conversation.
6. City board: just the title in cities with 6 shops (5 in Windhelm); Morthal and Winterhold keep the price list.
After that, untested older items: gambling ruin breaking news, war start + seized shares, the sack (Test Kit options),
Speech progress messages, border news, war stories in both holds, rallies and panics, rescues and the plea.
To start a new chat: rebuild the compiler (recipe in MOD_PROGRESS.md, about 3 minutes; ask the user first), then
`cd /home/claude/modbuild && ./build.sh <newtag>`. The sim needs `WRE_EXCHANGE=/home/claude/modbuild/exchange`.

**What this is.** A "lite" Skyrim SE/AE stock-market mod: no Creation Kit. The plugin is built in Python and the scripts are compiled with an open-source Papyrus compiler. It comes with a nine-hold Python simulation that every market number is tuned against.

**Attach to the new chat:** this document, `exchange_handoff.zip` (all code: mod source, build scripts, patches, the sim and its tests, the mod page source in `modpage/`, and Well Fed Swiftness in `wfs/`), and the latest build zip if wanted. The Papyrus compiler isn't in the zip: rebuild it with the recipe in `MOD_PROGRESS.md` (about 3 minutes; ask first).

**Where things are** (after unzipping `exchange_handoff.zip` to `/home/claude/`):
- `modbuild/`: the mod workspace.
  - `exchange/src_template/WRE_Market.psc` is the main script. Edit this, never `src/`.
  - `exchange/make_plugin.py` builds the esp.
  - `exchange/news_text.py` holds every news line.
  - `exchange/make_ticker_swf.py` and `make_chart_swf.py` build the Flash screens.
  - `build.sh <tag>` builds `builds/WhiterunExchange_<tag>.zip`. Never reuse a tag.
  - `patches/` holds every patch script; most refuse to run twice.
  - `MOD_PROGRESS.md` has the toolchain rebuild recipe (about 3 minutes) and the step log.
- `unified/`: the sim.
  - `unisim.py` is the reference sim. The final settings are `rally_settings_final.txt` plus `maxwars=99`.
  - `PROGRESS.md` logs every result.
  - Player tests: `challenge.py`, `two_agents.py`, `whale_play.py`, `jarl_invest.py`.

**How to change things**
- **News text:** edit `exchange/news_text.py`, run `python3 patches/news_gen.py`, then `./build.sh <tag>`.
- **Ticker screen layout:** edit `patches/ticker_engine.psc`, run `python3 patches/ticker_hooks.py`, then build.
- **Anything else:** edit the template, then build.
- **Skyrim's string cache doesn't tell upper and lower case apart.** Two text pieces that differ only in case can show up wrong. `news_gen.py` warns about this.
- **There is no Papyrus VM here.** Logic is checked by review only, so test new features in game.

**Current state of the mod (all built, in `k4m`)**
- **Market core** (sections 26–29c): townsfolk with savings and crowd-following, panics, rallies with cool-offs and cooldowns, Jarl funds, foreign money, insiders, rival gains, shocks, penny stocks, gambling Jarls, ruins, rescues and pleas, bubbles.
- **War** (sections 7–9, 29): outbreaks with neighbour panics, battles, sieges, sacks, treaties, indemnity and debts, revenge wars, allies, rivalry acts and ultimatums.
- **News rewrite** (sections 31–33b): every story assembled from `news_text.py`.
  - War stories are told by each side with its own slant and follow how the war is going.
  - Breaking news reaches every hold with a lean, and waits for the next city you enter.
  - Refugee stories replace hold-wide stories during a war.
  - The last sentence of a story is written from that day's real market move.
  - Holds next to a war get "war on our border" breaking news.
  - Every shop has its own stories; antagonism, rally and panic have their own lines.
- **Exchange Ticker power** (section 33): city index, your shares, lifetime profit, news on your own shops.
- **Buying counts its own price rise against the cap** (section 33c, `k3a`).
- **Welcome note** (section 35; three pages since `k4c`, 35a): message boxes the first time the player is in Dragonsreach.
- **Crime and corruption as separate abilities** (35b, `k4d`) and **hourly disease in ruined cities, one at a time** (35c, `k4e`).
- **From in-game testing** (section 38, `k4f`–`k4k`):
  - welcome note as three menu pages with Back / Ok; Tavern Talk as two pages; Speech 30 rule spelled out (innkeepers);
  - Speech progress messages toward the next rumour tier;
  - a gambling ruin is breaking news in every hold;
  - seized shares: when the enemy reaches the gates of a city the player holds shares in, no buying or selling there
    until the war ends; a sack takes half;
  - Market News in short pages with Next / Previous / Close;
  - trading menus: Buy / Sell / Back, then an amount menu (1 / 10 / 100 / As many as I can or All of them);
  - messages at 150% and kept large for 30 s; small bounty favors up to 260;
  - test powers: **Exchange Test Kit** (welcome note, shop news, enemy at the gates, sack, gambling ruin news) and
    **Test Gold** (add / remove 40,000).

**Reference docs**
- **Notes for Nerds:** every system with its numbers, checked against build `k2b` plus the cap change. https://claude.ai/artifact/PdeNvkADZMRX1cGH6Gb5h7 Updated to `k4p` on 13 Nov.
- **Mod page mock-up (Nexus-style):** https://claude.ai/artifact/9FtnHDQ4XPAh6ebRTGF5yf (section 36; source in `modpage/`).
- **The welcome note text:** in the script (ShowWelcomeNote); summary in section 35a.

**Open items (not built), in rough priority**
1. **NPCs trade on the same rumours as the player** (section 30). ON HOLD by the user's choice (13 Nov, 11:55 am ET): leave it as an open question and don't build it until the user asks. Reach is decided (keep NPC rumour trading 1–2 days ahead). Still open: whether a false bad rumour mirrors a false good one. The design so far:
   - insiders act only on rumours the player has heard, at the player's Speech accuracy, 1–2 days ahead;
   - a false rumour unwinds, and adds the full rumoured move in the opposite direction over a random 5–15 days;
   - rally rumours: relief and good-news rallies are known a day ahead at Speech 75/90, rise rallies get only a vague hint;
   - none of it may change how the market itself moves.
2. **In-game testing, in progress** (section 38; one test at a time):
   - passed: welcome note (menus), Exchange Ticker, shop news pop-ups and Ticker news, cap fit, crime/corruption effects,
     arrival and hourly disease, Test Gold, tavern rumours (after fixes);
   - next: Market News pages retest (k4k), co-owner message size, gambling ruin news, war start and seized shares, the sack;
   - later: Speech progress (user will test later), Exchange Charts power (not reported), border news (`k2b`), war stories in
     both holds, rallies and panics, rescues and the plea;
   - a crash on entering the Bannered Mare (k4h/k4i) went away after a reload; watch for it.
3. **Earlier leftovers:** hold-themed gear needing verified FormIDs; the battle map power, real sieges, fallen soldiers, captured-place patrols; war, rescue and antagonism rumour categories.
4. **Possible, not decided:**
   - a cap of ±35% on single-day moves for the cheap shops;
   - war-free-year growth came out at about +31–33% (worth a check);
   - a Jarl investing in one player-held shop needs caps if it ever becomes a feature (section 34).
5. **Seized shares in the sim** (added to `unified/two_agents.py` 13 Nov, 7:40 pm; see unified/PROGRESS.md). OPEN QUESTION,
   not yet checked properly: how often a sack catches a typical investor and what it costs. A 40-run smoke test caught
   only the Notes for Nerds trader (2 of 40 runs, about 770 gold each).
6. **Balance (the user said it's fine as is):** at Speech 75+ an informed trader typically makes +74% (500 gold) or +154% (2,000 gold) a season. If it ever needs toning down, cut Speech 90's rumour reach or add more false rumours.

**User preferences:**
- On Sonnet, flag up front if a task may need Opus.
- If any process might take more than 3 minutes, give an ETA and wait for approval.
- Charts must be clear and compare like with like, explained in plain language.
- Mention now and then when the handoff should be updated, but not too often.
- The user likes short answers on mobile, and sample outputs (text, previews) before big builds.

Sections 0–25 below are the original design history. Where they disagree with START HERE or sections 26–35, the later text wins.

---

## 0. Setup and constraints

- **Game:** Skyrim SE/AE 1.6.1170, SKSE, SkyUI, SPID, powerofthree's Papyrus Extender 6.1.1.1, about 200 plugins.
- **Mods must be "lite":** no Creation Kit, no Creation Club content (the Survival Mode esl is fine). Plugins are built in Python (`exchange/make_plugin.py`). Scripts are compiled with the Papyrus compiler at `/home/claude/ext/papyrus-compiler`. The template `src_template/WRE_Market.psc` is rendered into `src/WRE_Market.psc`.
- **User preferences:**
  - when running on Sonnet, flag up front if a task may need Opus
  - if any process might take more than 3 minutes, give an ETA and wait for approval before starting
  - charts must be clear and compare like with like (same day, same measure); explain results in plain language
- **User's other mods:** Npc Fix (pickpocket children), Well Fed Swiftness (the alternative death system was removed; updated 13 Nov, see section 37), Shout Ready (bundled inside Well Fed Swiftness).

## 1. Status

- **Built and delivered in the mod already:** ruined-hold visuals, disease, crime, carriages, private carriages, Carriage Co., 93 regional traders and 23 penny players, rumors at Speech 25/50/65/75/90 with no repeats in a day, bubbles, war parties, the Merriment buff, guard armor that flips with the civil war, and so on.
- **Simulation only, not built yet:** everything below, unless marked otherwise.
- **Done 12 Nov:** build plan step 1, the unified nine-hold sim (section 13), plus antagonism, penny players, stronger skirmishes, high-risk small towns and shock days added and tuned in it (section 18). A Whiterun Ticker artifact replays one typical run (section 19). **Later on 12 Nov (section 20):** whale funds now pay for battles (wars about 2.5× faster), the indemnity is now the winner's war spending × a tier, the player's plea for a gambling-ruined town, and two more tickers (a typical war, an ally-aided counterattack). **Afternoon of 12 Nov (section 21):** new gambling-ruin rules (freeze, news pause, gambling ban, remembered losses, ruins that wait for help), loss weights retuned again, and the Winterhold Ticker. **Later (section 22):** the player can buy a whole city's stock (WHIT, SOLI, WHLM, RIFT, MARK, MORT, DAWN, FALK, WINT), with new city tiers and caps.
- **Existing war parties (already built)** will be replaced by the war system below. Keep from them: Jarl-funded war parties, the Merriment buff when Whiterun wins a great victory (+100 Stamina and +100 Magicka for 2 days), the 10% war-chest share to the player if they hold 10,000+ in Whiterun, and the Test War Party lesser power.
- **Next planned steps (build plan):**
  1. ~~**Unified nine-hold sim**~~ **done 12 Nov** (section 13). The sim is now the reference for every number the mod stages port.
  2. **Mod stage a, economy core:** reserves, confidence, whales, temperaments, retuned gambling (new loss weights, section 18b), penny players' crash behaviour (18b), high-risk towns and shock days (18d–e), gamble-ruin sell-off, rescues, foreign funds. About 2–2.5 hours.
  3. **Mod stage b, war system:** treasuries, scripted battles, dread and victory confidence, control points, contested holds, endings and talks, indemnity, sacks, revanche, war news. About 2–3 hours.
  - Add to stage a: the city stocks and the new caps and tiers (section 22).
  4. **Mod stage c, talk and display:** rumor tiers with false rumors, antagonism, notification tiers, the tavern explainer. About 1.5–2 hours.
  5. **Mod stage d, in the world:** (add: guard records for the four small towns, so their guards can be upgraded and fight for the player, section 22)  road skirmishes and bodies, real sieges, the battle map power. About 2–3 hours; needs in-game tuning.

  Deliver a mod zip after each stage. Run each stage in a fresh chat with this document and the latest zip attached.

---

## 2. Citizens' reserves (agreed; simulated in Markarth and all nine holds)

- **Allowance:** tripled. All of the extra goes into a separate reserve; normal trading money is unchanged.
- **Reserve cap:** 1.5× the citizen's starting purse. Once reached, the extra allowance stops.
- **Good times:** each day 5% of reserve cash goes into shares. Reserves also follow the crowd: when a business has net buying or selling of 3+ shares in a day, reserves buy or sell it, up to 30% (flow/40).
- **Panic:** triggered by war news, or by the hold's market falling 5%+ in a week.
  - The panic check leaves penny stocks out unless the Jarl has 25%+ of his whale in pennies.
  - **Risk tolerance** = appetite + style bonus (momentum +0.2, show-off +0.25, omens +0.15, spite +0.05, loyal −0.05, value −0.1). Risk ≥ 0.6 stays invested; 0.4–0.6 pulls 70%; under 0.4 pulls everything.
  - **Tested setting:** every sim since the Markarth whale tests used "panic_all": in a market panic **every** citizen pulls 100% of reserve shares, regardless of risk. The risk-based fractions above are used for a Jarl's gambling ruin (section 5) and defeat dread (section 8a). Confirm which applies to ordinary market panics (open decision 9).
- **Recovery ("growing chance"):** confidence can return from day 7 of the panic, with a 10% × (day − 6) chance each day. Once it's back, each citizen who pulled out has a 15% chance a day to return.
- **Results (Markarth, 6 months):**
  - trades now drive about 0.76% of daily movement (0.19% before)
  - a distant war crashes Markarth about 11%, recovered within about 2 weeks, with a rebound of about +13%
  - peacetime 6-month range about 27 points (17 before)
  - 6-month gain about +19% (+18% before)
  - a 2,000-gold buy-and-hold loses money 3% of the time (0% before)

## 3. Jarl whale funds (agreed)

- **Size:** major holds 20,000; Morthal 3,800, Dawnstar 4,200, Falkreath 3,700, Winterhold 2,200 (about 80% of the town traders' combined purses). Grows 1% a week ("inflation").
- **Cannot be used for war chests.**
- **Target share in shares:** boom (4%+ above normal) 75%, normal 50%, slightly down (3%+ below) 25%, panic 0%, sold the same day. Otherwise the whale moves 20% of the gap to its target each day. It skips penny stocks unless the Jarl is a gambler.
- **Temperament:** gamblers put 40% into pennies (Skald, Siddgeir), balanced Jarls 15%, cautious Jarls 5% (Idgrod, Korir).
- **Sim finding:** the whale bleeds about 13% over 6 months selling into panics; the 1%/week growth offsets this. With the reserve cap and the growth, a war crash stays about 10% whether it hits in month 1 or month 5.

## 4. Small-town Jarl gambling (agreed, tuned)

- **Model:** a gambling Jarl trades penny stocks. His losses count against his wealth by GW; he holds a losing bet until it's down by the cut-loss point.
- **Penny events:** a 4.8% daily chance of a story (Morthal ×1.6/1.3/.55/.55, Dawnstar 1.8/1.25/.45/.5, Falkreath 1.6/1.25/.6/.55, Winterhold 2.0/1.25/.4/.35). A 0.4%/day chance of collapse (normal value ×0.4, price ×0.08–0.15), rebuilding 1% a day.
- **Tuned to about 1 visit in 10 finding the town ruined:**

| Jarl | GW | Cut-loss point | Time ruined |
|---|---|---|---|
| Korir | 1.0 | −55% | 10.1% |
| Skald | 1.1 | −60% | 10.3% |
| Idgrod | 1.3 | −68% | 10.0% |
| Siddgeir | 0.68 | −40% (unchanged) | 0.2% |

- **Current loss weights (12 Nov afternoon, section 21):** Idgrod 0.912, Skald 1.24, Korir 0.375, Siddgeir 0.68 (cut-loss points unchanged), tuned for ruins that wait for help.
- **Superseded 12 Nov:** these values were tuned without the penny players, who are in the mod. With penny players the towns are ruined only about 1 in 30. The agreed fix (section 18b) gives the penny players crash behaviour and raises the loss weights: Idgrod 2.28, Skald 1.65, Korir 1.25 (cut-loss points and Siddgeir unchanged). Falkreath stays the stable town.
- **Mod ruin rule** (`DownturnFor`): ruin if the Jarl's measure or the hold is ≤ 0.65; stays ruined while ≤ 0.70; small towns stay ruined at least 12 days and until the Jarl's measure is > 0.75. Lean if hold ≤ 0.90, or Jarl ≤ 0.85 and hold ≤ 0.95; leaving lean needs hold ≥ 0.97 and Jarl ≥ 0.93. Penny stocks are left out of the hold measure.

## 5. When a Jarl's gamble ruins his town (agreed)

- **Replaced 12 Nov by the ruin freeze (section 21).** Old rule, kept for reference: citizen-only sell-off on the day, reserves pulled by risk (100% / 70% / 30%), whales not affected; re-entry 3% a day in week one, then 35% a day.

## 6. Rescue investors (agreed)

- **Who joins:** when a town falls into ruin, each other Jarl not at war has a 1-in-5 chance to join, in random order. Once someone has joined, the chance rises to 1 in 3.
  - Rescues apply to ruins caused by a Jarl's gambling only. Sacked cities get no rescue for now (see section 8b).
- **Timing:** the first buys 14–18 days after the ruin; each next one 1–5 days after the previous.
- **Stake:** 10% of the whale fund, bought in one day.
- **Hype:** when the first rescuer buys, every citizen who pulled out rushes back and puts 30% of their reserve cash in.
- **Exit:** take profit at +20%, selling 25% a day. If not profitable after 30 days, sell 10% a day at a loss. Rescue buying does **not** raise normal value; the rally fades for real.
- **Results (Winterhold):** typical peak rally +12.7%, best +35%, about 2.9 investors per rescue. Only about 30% of rescuers profit. Dawnstar's rally is smaller (+4%).
- **Player's plea (agreed 12 Nov, section 20d):** the player can bring a guaranteed rescue: 5 wealthiest Jarls, all buying at once, ruin lifted that day, every freeze penalty removed.
- **Timing (section 21):** a gambling ruin now lasts until the first rescuer buys in or 30 days pass, so rescuers always land while the town is still ruined.

## 7. Wars

### 7a. Treasuries and battles (simulated)
- **Savings:** each Jarl saves 60 + 400 × max(0, fortune − 1) gold a day.
- **Starting a war:** possible from day 8, when the Whiterun-side fortune is ≥ 1.03 and the rival's ≥ 1.02, with a 25% daily chance.
- **Battle type** depends on the control gap: under 2 = skirmish (needs 1,000 saved); 2 = raid (1,500); 3+ = siege (2,000). At least 5 days between battles. A truce follows if the aggressor can't afford a battle for 35 days.
- **War chest per battle:** target 1000 + (fortune − 1) × 20000 × random(0.7–1.3), at least the battle's cost and at most 6,000; ×1.5 for a siege. It's paid from the treasury; a Jarl doing well sells his own shares to cover any gap.
  - **Changed 12 Nov (section 20a):** any gap is now paid from the whale fund, up to 10% of the whale per battle. Fortune = the higher of (hold market ÷ normal value) and (Jarl's own business price ÷ normal value); savings are 60 + 4 gold per 1% above normal.
  - **Defender (raid or siege):** empties his treasury, sells shares if needed, then ×1.25 home-ground bonus.
- **Win chance** is proportional to the war chests.
- **Loser's market hit (superseded by section 8a):** originally a fixed cut of skirmish −8–12%, raid −14–18%, siege −20–25%, failed siege −12% for the attacker. Now replaced by defeat dread plus small fixed cuts.
- **Control points:** skirmish 1, raid 1, siege won 2, siege held by the defender 1.
- **A hold is "contested"** at a gap of 3+: its market drifts −0.3% a day, its guards drop one armor tier, and its Jarl spends ×1.5 on war chests.
- **Escalation:** skirmishes at border places while the gap is under 2, raids on the trailing hold's farms and mills at a gap of 2, then a siege of its capital at 3+.
- **Reparations after each battle:** for 3 days, the loser's citizens hand half their allowance to the winning Jarl, who spends it all on his own hold's shares.
- **Rewards for winning a battle (agreed, "doubled" version; tested in `warsim34.py` / `vic4.py`):**
  - **Loot: removed.** Tested alone it added only about +0.5%, so it isn't used.
  - **Victory confidence:** every citizen who pulled out returns, and each puts part of their reserve cash into home shares: skirmish 20%, raid 30%, siege 50%.
  - **Result (Whiterun, about 340 wins; measured with loot still on, so about 0.5 points lower without it):** about +4% three days later (skirmish +3%, raid +6.6%, siege +8.4%), still +2% at a week. By two weeks the war's ongoing costs bring it to about −3% (the Jarl selling shares to fund war parties, further battles, panics). Without rewards: −0.2% at 3 days, −3% at 2 weeks.

### 7b. Endings (agreed)
- **A won siege** sacks the city (section 8), followed by talks in the victor's palace the next time the player enters.
- **A failed siege, or any war end, with a control lead of 2+:** the loser's Jarl appears in the leader's hall the next time the player enters, and a message box lists the terms.
- **A lead under 2:** white peace. The leader's hold drifts +0.6% a day for a week and the trailer's −0.6%. No land and no indemnity.
- **Demand odds** (each place is rolled separately):

| Lead | Odds per place | Indemnity accepted |
|---|---|---|
| 2 | 45% | 75% |
| 3 | 57% | 83% |
| 4 | 69% | 91% |
| 5+ | 81% (90% max) | 95%+ |

  - Each place after a successful one rolls 20% lower.
  - **Won siege:** +15% to place rolls, +25% indemnity, +10% acceptance.
  - **Failed siege by the side demanding:** −20% to place rolls, −40% indemnity.
- **Indemnity, changed 12 Nov (section 20b):** the winning Jarl's war spending (treasury + whale) × a tier by battles-won lead: 1–2 = 45%, 3 = 66%, 4 = 90%, 5+ = 110%; a sack is at least 80%; no refusal roll; still ×0.6 if the demanding side failed a siege of its own.
- *Previous rule (superseded):* **Punishing indemnity:** 1,000 per point of lead, ×1.5 if the city was sacked.
  - Paid from the treasury, then by forced sales from the whale fund (up to half), then installments with 3%/week interest.
  - The loser's whale can't buy back in until the debt is paid.
- **The winner after a treaty:**
  - invests the indemnity and his leftover war chest in his hold's shares over 7 days. This raises normal value: about 1% per 1,000 gold per business, a permanent but slow +5–6% over 2 months.
  - his daily war savings go into shares for 14 days
  - spoils: after a sack, 12,000 gold is paid out evenly to the winner's traders in 4 weekly installments
- **Revanche (only after a sack treaty):**
  - From a week after the treaty, the loser's allowance rises by 180 gold a day: 20% buys his hold's shares, 80% goes to a secret war chest.
  - A 50% chance he wins over a same-side Jarl as an ally (adds 1,000–2,500 to the surprise attack, then 600–1,200 per battle).
  - After the 3-week truce, a surprise counterattack comes 1–8 days later if the chest is ≥ 2,000. The attacker gets ×1.5 (double the defender bonus) and targets an annexed place.
  - Success: 77% with an ally, 66% alone.
  - No revanche after talks or a white peace.
- **The next war:** rivals are bordering holds on opposite civil-war sides (`HoldsBorder` mask × `HoldSide`), recalculated whenever a hold flips. Default pairs: Whiterun–Windhelm, Whiterun–Riften, Whiterun–Dawnstar, Riften–Falkreath, Morthal–Dawnstar. Winterhold has no rival at the default sides. After a white peace, the next pair excludes both exhausted holds.

### 7c. Places to capture (5 per hold — check each one's hold against the game data before building)
- **Whiterun:** Whitewatch Tower, Western Watchtower, Riverwood, Rorikstead, Fort Greymoor
- **Eastmarch:** Valtheim Towers, Fort Amol, Kynesgrove, Darkwater Crossing, Mixwater Mill
- **Rift:** Fort Greenwall, Ivarstead, Shor's Stone, Goldenglow Estate, Merryfair Farm
- **Haafingar:** Dragon Bridge, Fort Hraggstad, Solitude Sawmill, Katla's Farm, Northwatch Keep
- **Reach:** Karthwasten, Old Hroldan, Salvius Farm, Fort Sungard, Left Hand Mine
- **Hjaalmarch:** Fort Snowhawk, Stonehills, Kjenstag Ruins, Ustengrav, Movarth's Lair
- **Pale:** Fort Dunstad, Anga's Mill, Heljarchen Hall, Wayward Pass, Nightcaller Temple
- **Falkreath:** Helgen, Pinewatch, Half-Moon Mill, Lakeview Manor, Brittleshin Pass
- **Winterhold:** Whistling Mine, Saarthal, Yngvild, Ysgramor's Tomb, Snowpoint Beacon

How places are used:
- skirmishes happen at places on the border between the warring holds
- raids hit the loser's farms and mills
- demands cover the places the winner holds inside the loser's hold
- the winner's guards patrol captured places
- bounty for attacking citizens there goes to the controlling hold (hard, because bounty follows the victim's crime faction; may need re-routing like the favors system)

### 7d. In the world (agreed)
- **Battle map lesser power:** an animated map in the style of the SWF chart system, showing flags per place, control points, war score, a "contested" marker and annexations.
- **Road skirmishes:** guaranteed on every trip between warring holds, 4–8 soldiers per side, evenly matched, in each hold's colors. Each war guarantees at least 2 (spawned near the player in either hold's wilds if fewer have been seen). They don't affect control points. 4–10 fallen soldiers line the roads and battle sites, cleared a few days after peace.
- **Real sieges (a setting: on/off):**
  - **When it appears:** on siege day, but only if the player is in the city or right outside. Elsewhere, the siege is scripted as now.
  - **The menu:** "The Siege of [City] Begins" with two choices, "Stand at the gates" (fought for real) and "The battle rages quietly" (scripted).
  - **Army size:** about 1 soldier per 250 gold, capped at about 15 per side on the field, with reinforcements in waves.
  - **Defender bonus as stats:** +25% health, +15% weapon damage, +10% armor, and 2 archers on the walls. A surprise counterattack gives the attackers +40% health and +25% damage instead.
  - **Winning:** a side wins when the other drops below a fifth of its soldiers or flees. After about 3 in-game hours, strength decides; if the player leaves, the script decides.
  - **Results** feed into the normal sack or failed-siege logic.
- **Sack message box** (shown once, to a player inside the city as it falls; replaces the breaking-news line):

  > [City] Falls
  >
  > The gates give way with a sound like splitting bone. [Victor]'s soldiers pour through the breach, and the streets you walked this morning are ash and shouting. Market stalls burn. Doors are kicked in. Somewhere a child is crying for a mother who will not answer. From the palace steps, [Jarl] watches his banner come down. By nightfall [City] is no longer a city. It is a ruin with walls. Hold your coin close. The dead do not need it. The living will take it.

  City-specific last lines:
  - **Whiterun:** "The Gildergreen burns, and the smoke can be seen from High Hrothgar."
  - **Windhelm:** "Snow falls on the Palace of the Kings, and for the first time in a thousand years, no one sweeps it away."
  - **Riften:** "The canals run dark. The Thieves Guild is already counting what's left."
  - **Solitude:** "The Blue Palace stands, but the Arch has never looked so much like a gallows."
  - **Markarth:** "Silver dust drifts through the stone streets. Somewhere below, Cidhna Mine's prisoners are laughing."

  Arriving later: "You arrive to smoke and silence. [City] fell two days ago."

## 8. A sack causes ruin through trading (agreed: "v2"; the last open choice is listed below)

- **Day 0:** the battle hit (originally −22%; under the dread system it's the siege's −10% cut, see 8b).
  - Every citizen's reserve shares dumped (100%).
  - Citizens sell half their normal holdings.
  - The Jarl's own stake sold for the indemnity.
  - The whale dumps everything and is locked out until the turn.
- **Days 0–7:** each sale moves prices twice as far, and nobody in the city buys.
- **No pull back to normal value** until the turn: day 7 + random(5–10).
- **Re-entry:** citizens return at 3% a day before the turn and 35% a day after.

**Results (Windhelm, 50 sacks):**

| | Ruined | Typical ruin length | Typical low |
|---|---|---|---|
| With the battle hit | 98% | 17 days | 55% |
| Trades only | 68% | 10.5 days | 72% |
| Previous model | 70% | 9 days | 65% |

**Open choice:** keep the battle hit, or add a short guaranteed-ruin safety net.

### 8a. Battle results now use dread and confidence (agreed; replaces section 7a's fixed losses)
- **Defeat dread:** the losing city's citizens sell reserve shares: skirmish 40%, raid 60%, siege 100%, failed siege 50%. The cautious (risk under 0.4) stop buying, and for a raid or siege everyone does. A lost raid or siege also throws the whole city into panic, and the whale sells.
- **Small fixed cuts:** skirmish −3% (changed 12 Nov, was none), raid −5%, siege −10%, failed siege −5%. Skirmish dread now sells 50% of reserves (was 40%).
- **Small fixed bonuses for the winner:** skirmish +2% (changed 12 Nov, was none), raid +3%, siege +5%, holding the walls +3%. Victory confidence (section 7a) runs on top; for a skirmish it is now 30% of reserve cash (was 20%).
- **Result, the day after a battle (Whiterun):**

| Battle | Won | Lost |
|---|---|---|
| Skirmish | +3% | −3% |
| Raid | +8% | −12% |
| Siege | +12% | −15% |

  Losses mostly recover in about 2 weeks; wins fade within about a week. Tested in `warsim40.py` / `imm.py`.

### 8b. A sack, final version (tested in `warsim41`–`44`, `sack3`–`6.py`)
- **On the day:** siege hit 0.90 under the dread system, sack v2 selling, and capital flight. When war starts, citizens' foreign funds come home; on the sack that money (about 1,100–1,250 gold in Windhelm) leaves for good.
- **Result:** about 90% of sacks end in ruin, typically for 13–14 days. Often Ulfric's own business collapsing is what ruins the hold.
- **Rescues for sacked cities: shelved for now.** Party-line rescues and the player's plea were designed and tested (`warsim42`–`46`, `sack4`–`8.py`), but they made only a marginal difference: the allies' money arrives just as the ruin ends, while the citizens' own return does most of the recovery. Sacked cities currently recover without outside rescue. If this comes back, the idea worth testing is a plea that brings the turn forward, with allies arriving 7–10 days after the sack.

## 9. A war breaking out elsewhere

- **Outbreak:** one day of sell pressure in every hold (60% of traders sell a quarter of their largest holding), plus a confidence panic per hold under the reserve system.
- **Markarth with the reserve system:** about −10% on the day, recovered within 2 weeks.

## 10. Foreign money (agreed rules; only partly simulated)

- **Citizens' foreign fund:** 10% of the reserve, traded **abroad only**, leaning toward their own side (×2 same side, ×0.5 opposite). Gray-Manes lean Stormcloak, Battle-Borns Imperial; everyone else follows their hold's side.
  - **When their own hold is at war:** all foreign money is pulled home, joins their home reserve and is invested at home (this props up the market), and foreign trade is banned.
  - **If their city is sacked:** that money flees abroad again, adding to the crash.
  - **After a war with no sack:** the money drifts abroad again over 1–2 weeks.
- **Jarls' foreign fund (10% of the whale):**
  - **Peace:** free day-trading anywhere: buy, sell at +10%, bring the profit home, a 3–5 day cooldown, repeat. A bad trade is held until it profits or sold off at a loss after 30 days.
  - **After a sack:** no rescues for now (see section 8b).
  - **At war:** no foreign trading.
- **Tariffs:** a 10% fee on foreign trades into the hold that set them.
- **Embargoes:** block foreign trade between the two holds; existing positions sell out within a few days.
- **Sim finding:** at 10% spread across eight holds, only about 420 gold of outside money sits in Windhelm, too little to matter. Proposed (not decided): concentrate each person's money on 1–2 favourite foreign holds, plus "hot money" that chases the best-performing holds of their side.

## 11. Rumors, news and the display (designed, not built or simulated)

**See section 23 (12 Nov, 3:15 pm) for where news and rumors can be heard, the message queue and the news menu; it overrides this section where they differ.**

- **News vs rumors:** public news (battles, sacks, treaties, ruins, antagonism) is always true and free to hear. Rumors are tiered by Speech and can be false.
- **False-rumor chance:** under 25: 40%; 25: 30%; 50: 20%; 65: 12%; 75: 7%; 90+: 3%. High-value rumors (whale buys, surprise attacks, rescues) are false at least about 1 in 33, even at 100.
  - False rumors only predict; they never contradict public news. Rumors are dropped once the event becomes news.
  - ~~False rumors in the log are marked "(never happened)" once their day passes.~~ Replaced 12 Nov (section 23f): the source comes back with an in-character comment once the day passes, true or not.
- **Bubble warning:** in the week before a bubble, Speech 90+ gives a 1-in-50 chance per listening day.
- **Rumor categories:** war, rescues, trading and whales, antagonism, bubble, plus always-true flavor gossip. About 187 rumor lines plus about 90 news lines. Full example lines were written in the chat; summary:
  - **War:** 25 mood, 50 which holds are preparing, 65 marches 1–3 days ahead, 75 secret chests, revanche and allies, 90 exact target, day and size
  - **Rescue:** 25 vague, 50 a Jarl eyeing the town, 65 timing, 75 which Jarl, 90 day, size and exit behaviour
  - **Trading and whales (changed 12 Nov, 4:08 pm, section 25):** 25 the hold's direction this week; 50 which shop is set to move sometime this week, and which way; 65 which shop, which way, within a day or two; 75 the exact day and roughly how big, plus who's behind it; 90 exact day and size, plus Jarl-fund moves, "a bad week from ruin" and rare big ones. (Before: 65 tomorrow's big buys, 75 who is buying and how much, 90 exact whale moves; the value check showed these were worth almost nothing.)
  - **Antagonism:** flavor, 25 mood, 50 intentions, 65 what's coming (tariffs, poaching, camps), 75 who and how, 90 exact ultimatum, poaching or raid timing
- **Inventory per category** (flavor / 25 / 50 / 65 / 75 / 90):

| Category | Flavor | 25 | 50 | 65 | 75 | 90 |
|---|---|---|---|---|---|---|
| Market | 10 | 8 | 8 | 8 | 6 | 6 |
| Whales | – | – | 4 | 6 | 6 | 8 |
| War | 10 | 6 | 6 | 8 | 8 | 8 |
| Rescue | – | 3 | 4 | 4 | 5 | 6 |
| Antagonism | 10 | 6 | 6 | 8 | 8 | 8 |
| Bubble | – | – | – | – | – | 3 |

  News lines: war 30, antagonism 12, ruin and rescue 8, plus the existing market events.
- **Antagonism (rival pairs):** a tension meter, with a weekly chance to provoke (more likely for proud or wealthy Jarls). High tension raises the war chance.

| Provocation | Effect |
|---|---|
| Insult at court | Small tension rise |
| Tariff | Rival's trade businesses −2–4% for a week |
| Poaching a trader | Rival business −5%, own similar business +3% |
| Caravan raid | Rival hold −2%, plus bandits on the road |
| Border show of force | Soldiers camp at a place |
| Ultimatum | War is days away |

  Tension resets after a treaty.
- **Antagonism numbers (agreed and simulated 12 Nov):** tension 0–100 per rival pair, starting at 10–30. Each week each Jarl has a 25% chance to provoke (×1.5 if his fortune is 1.03+, ×1.3 for proud Jarls: Elisif, Ulfric, Skald, Siddgeir). Under 40: insult +8. 40+: tariff, poaching or caravan raid, +12 each. 60+: also show of force, +15. 80+: ultimatum, war in 2–4 days, or the Jarl backs down and tension falls to 60. Tension decays 2 a week and resets to 10 after a treaty or white peace. War chance becomes 25% + 0.5% per point above 50. A tariff hits the rival's trade businesses −2–4% over a week and adds the 10% foreign-trade fee for 30 days.
- **War news, more lively:** marches, results with casualties, aftermath (arrow prices, bards betting, wounded at the temple), peace.
  - Heard in the warring holds (city, inns, road); every other hold gets a headline on entry.
  - Each event is heard once, most important first. Per visit: up to 3 news lines first, then up to 2 rumors. The first-visit explanation appears alone.
- **First-visit message box (rewritten 12 Nov, 3:53 pm; last revised 4:01 pm; shown the first time the player enters any inn).** Player-facing only: no percentages or system rules.

  > Tavern Talk
  >
  > Inns are full of talk about markets, Jarls and wars. Chat with the people there and now and then someone will pass a rumor on to you, and with Speech of 30 or more, the innkeeper will always share the latest if you ask. Once in a while a shopkeeper will let something slip, too.
  >
  > Not every rumor is true. The better your Speech, the more often you hear the real story, and the more you learn. Even the best-informed tip is never a sure thing, but the odds get much better:
  >
  > Under 25: idle gossip and tall tales, with the odd useful hint.
  > 25: whether the market is heading up or down.
  > 50: which shop is set to rise or fall this week.
  > 65: which shop will move in the next day or two.
  > 75: the exact day and roughly how big, and who is behind it.
  > 90: exact amounts and days, from people who saw it themselves, and what the Jarls are hiding.
  >
  > Whoever told you a rumor may come back later to say how it turned out. News is different: it's always true. Open the market news to see what's happening in this hold, along with every rumor you've heard and who told you. Trust wisely, and never bet everything on a whisper.

- **Notification tiers** (the current `Note()` scales the HUD to 140%; the color uses font tags):

| Tier | Size | Color | Notes |
|---|---|---|---|
| Minor | 115% | #C8BFA6 | |
| Moderate | 125% | #EDE6D4 | |
| Important | 140% | #E8C060 | |
| Breaking | 160% | #E05A48 | Shown alone, after the stack clears; try a book font (test in-game) |

## 12. Peacetime results with the new system (all nine holds, 6 months)

- **Typical gain, old → new:**

| Hold | Gain |
|---|---|
| Whiterun | +18% → +22% |
| Solitude | +16% → +19% |
| Windhelm | +19% → +21% |
| Riften | +17% → +16% |
| Markarth | +17% → +22% |
| Morthal | +18% → +20%* |
| Dawnstar | +17% → +15%* |
| Falkreath | +14% → +17%* |
| Winterhold | +23% → +20%* |

  \*With temperaments.
- **Lean spells in the majors:** about 1.7/year → about 5/year. Proposed, not decided: move their lean line from 10% to 12% below normal.
- **One month:** majors are up 65–80% of months (+3% to +8.5% typical). Small towns are bumpier (Winterhold a coin flip, worst month −13%). A panic day can drop a major 12–16%.

## 13. The unified nine-hold sim (done 12 Nov; the original plan follows)

- **File:** `unified/unisim.py`; every feature is a switch in `DEF`. All nine holds trade at once on the reserve system. Separate random streams keep A/B pairs matched. 120 six-month runs take about 15 seconds.
- **Checked against section 12 and 17:** peacetime gains within about 2 points; war shape (8.8 battles, 71/20/9 mix, a third ending in a sack), sack ruin and rescue profits match.
- **Not included:** bubbles and loans, the player, civil-war side flips, the lean state, rumors. The basic daily trading rules come from the older sims and were not checked line by line against `WRE_Market.psc` (one known gap: the mod rolls up to four trades a day per Whiterun trader, the sim one).

Original plan:

- **Speedups:**
  - replace `statistics.mean` in hot loops, precompute per-hold lists, compute each hold's health once a day
  - separate random streams (noise / events / trades / misc) so test pairs stay matched (about 5× fewer runs needed)
  - use both CPU cores, and NumPy arrays where easy
- **Contents:** all nine holds trading at once, with every agreed feature switched on together: reserves and confidence, whales, temperaments, retuned gambling, gamble-ruin sell-off and rescues, outbreak sell pressure, war with dread and victory confidence, contested holds, endings and talks, the punishing indemnity, sacks with capital flight, revanche and allies, foreign funds with repatriation, Jarl day-trading, tariffs and embargoes.
- **First test:** a Whiterun vs Windhelm war.

## 14. Open decisions

1. Sack: keep the battle hit, or add a guaranteed short ruin as a safety net.
2. Foreign money: concentrate it and/or make it "hot money", or keep it at 10% spread across all holds.
3. Morthal's gambling retune after the citizen sell-off; Falkreath's ruin rate.
4. The majors' lean line (10% or 12%).
5. Small-town panic trigger (5% or 8–10%).
6. White peace is currently impossible after a failed siege (talks always follow); optionally make holding the walls worth 2 points when the attacker's lead was exactly 3.
7. Bounty attribution at captured places.
8. Rescue profit target: 20% (rescuers usually lose) or 15%.
9. Ordinary market panics: everyone pulls 100% ("panic_all", what was tested) or the risk-based fractions.
10. Sacked-city rescues are shelved; revisit with a plea that brings the turn forward.

Updated 12 Nov:
- **Decided:** 3 (gambling retuned with penny players, section 18b). Defaults used in the unified sim for 1, 2, 4, 5, 8, 9: keep the battle hit; 10% spread; lean line 10%; small-town panic 5%; rescue target 20%; panic_all.
- **New 11. Base war chance vs antagonism.** Wars start around day 10 from the 25%-a-day rule, before tension builds, so ultimatums almost never cause a war. Option: cut the base chance (say to 3%) so tension leads to war.
- **New 12. Punishing indemnity in the majors.** A major whale's forced sale (up to half) always covers it, so installments and interest only happen in small towns.
- **New 13. Outside money in small towns** is large with true cross-hold flow (Falkreath about 3,900, Morthal 2,900, Winterhold 2,700). Ties to decision 2.
- **New 14. Big-city panic lows.** Panic causes a monthly dip and lowers the 6-month low by 5–6 points; raise the majors' trigger from 5% to 7% if the dips feel too deep. Small-town panics barely matter for prices (decision 5 is mostly about how often the news shows).
- **New 15. Morthal and Winterhold ruin** run about 14–15% with shock days (target 10%).
- **New 16. High-risk towns' downside.** Lows stay around 86 because reserve inflow buys every dip; making small-town panics dump hard would add real downside.

Added later on 12 Nov:
- **Decided:** whale funds pay for battles (10% cap); indemnity = war spending × tier by battles won, no refusal; the winner may defend a revanche with his whale; the plea design (section 20d); the 12-day rule stays unless the player pleads.
- **Decision 11 now partly answered:** wars are 2.5× faster with whale funding (about 50 days). Exactly 2× would need the minimum gap between battles raised from 5 to 7 days. War upkeep and war weariness (to make Jarls go broke) were proposed but not built.
- **Decision 12 superseded** by the new indemnity.
- **New 17. Ally gold in a revanche is too strong:** counterattacks win 88% with an ally (design 77%), 65% alone (design 66%). Fix: ally gold 500–1,500, or keep it out of the ×1.5 surprise bonus.
- **New 18. Talks pay 27%, not 45%:** nearly every set of talks follows the leader's own failed siege, so the old ×0.6 applies. Drop it to pay the full 45%?
- **New 19. Sacked-city debt** waits out the revanche war (installments stop at war); 1%/week interest or 75% whale sale made no real difference, so defaults kept (3%, half).
- **New 20. Plea rescuers' exit drags Morthal** (1-year gain +37–42% vs +61% without pleas). Options: plea rescuers hold for the player's 30-day ban, then sell slowly.
- **New 21. Whiterun Ticker:** stepping back a day lets the practice purse sell at an earlier price; lock trading to the latest day reached?

Added on the afternoon of 12 Nov:
- **Decided:** the gambling-ruin freeze, news pause (including penny stories), gambling ban, remembered losses, ruins that wait for help (30 days), loss weights retuned (section 21).
- **New 22. The plea-day jump is very large** in Winterhold (shops to about 2× their pre-ruin price the day five Jarls buy in): tone down plea buying, or spread it over a few days?
- **New 23. Morthal runs a little under target** (about 1 ruin-day in 12 rather than 10) after the retune.
- **New 24. A gambling ruin that nobody rescues** now lasts the full 30 days; check that feels right in-game.
- **Decided (section 22):** city stocks, caps and city tiers as agreed; small-town business tiers raised; dividends not paid on city stocks; Windhelm's ticker is WHLM.

## 15. Map of files in the zip

- **`exchange/`** — the mod:
  - `make_plugin.py`, `make_chart_swf.py`, `exchange_data.py` (businesses, traders, penny players, Jarl gamblers, styles)
  - `src_template/WRE_Market.psc` (main script) and `src/`
  - the last built `WhiterunExchange.zip`
- **`unified/`** — the unified sim (new 12 Nov): `unisim.py`, `PROGRESS.md` (every setting and result from the session), and test scripts: `check_peace.py`, `rep_war.py` (Whiterun vs Windhelm), `rep_all.py` (all features, any rival pair), `cmp_antag.py`, `pp_test.py` (small-town ruin), `sk_test.py`, `panic_test.py`, `month.py`, `hr_test.py`, `shock_test.py`, `pick.py` (typical-run finder).
- **`ticker/`** — the Whiterun Ticker page (`index.html`) and its template. **`warticker/`** and **`rvticker/`** — the War Ticker and Counterattack Ticker (section 20e). **`whticker/`** — the Winterhold Ticker (`build.py` builds it from `/tmp/wh.json`, which `unified/export_wh.py <normal> <ruin>` writes).
- New `unified/` scripts from the second half of 12 Nov: `whale_war.py`, `sackchest.py`, `indem_test.py`, `sackdebt.py`, `plea_test.py`, `pickwar.py`, `pickrv.py`, `ruin_path.py` (town path after a ruin), `pickwh.py` and `export_wh.py` (Winterhold Ticker).
- **`sim/`** — older simulations:
  - `warsim.py` → `warsim46.py`: incremental versions of the war and market sim, each adding one feature. The useful ones:
    - `warsim3.py`: war with real treasuries ("slightly richer" settings)
    - `warsim9.py`/`warsim10.py`: white peace, talks, new rival pairs
    - `warsim22.py`: all holds in peacetime with temperaments
    - `warsim25.py`: penny events and gambling tuning (GW, cut-loss)
    - `warsim26.py`–`warsim28.py`: gamble-ruin sell-off, rescues, hype
    - `warsim30.py`: foreign investors (partial), sack v2
    - `warsim34.py`/`warsim40.py`: war on the reserve system with victory confidence, defeat dread, cuts and bonuses
    - `warsim41.py`: sack with capital flight
    - `warsim42.py`–`warsim46.py`: sack rescues and the plea (shelved)
  - Report scripts from the last 6-month report: `rep_war.py`, `rep_misc.py`, `sack9.py`, `peak2.py`, `cmpf2.py`, `imm.py`.
  - Key run scripts:
    - `cmp*.py`: war stats
    - `mk*.py`: Markarth reserves, whale and confidence
    - `glob*.py`, `m*.py`: all holds
    - `lean*.py`, `tune.py`: ruin and lean rates, gambling tuning
    - `shock.py`, `resc*.py`, `peak.py`, `invstat*.py`: Jarl-loss sell-off and rescues
    - `sack*.py`: sack models
  - `lean3.py` has the mod's ruin and lean rules plus Jarl gambler settings.
  - Older full-game model: `mc_body_rc.py`, `ruinfreq.py`, `gamble.py` (includes bubbles and loans).

## 16. Known gaps in the current sims (fix in the unified sim)

**Status 12 Nov:** all closed in `unisim.py` except bubbles (left out on purpose) and the not-simulated list at the end. Loot is off; victory confidence is now measured without it.


The last 6-month report showed several places where the sims don't yet use agreed features:
- **Indemnity:** the war sims still use the old talks formula (700 per point of lead, typical 840 gold). The punishing version (1,000 per point, ×1.5 after a sack, whale forced sales, 3%/week interest, whale lock-out) is not simulated.
- **Only one hold has reserves at a time.** In war tests only the hold being studied (usually Whiterun) has reserves, whale, confidence and dread; its rival trades on the old system. Results such as "Whiterun +21%, Windhelm +10.5%" partly reflect that imbalance.
- **Revanche and allies** are only in the older pre-reserve war sim (`warsim8.py`), not in the reserve-system war sim.
- **Foreign money** is only partly modeled (outside investors in one hold, Windhelm's citizens' abroad funds and wartime repatriation). There's no true cross-hold flow, no Jarl day-trading, and no tariffs or embargoes.
- **Contested-hold effects** (guards −1 tier, Jarl ×1.5 spending) and the **outbreak sell pressure in every hold** aren't in the war sims together.
- **Victory confidence results** were measured with loot still on.
- **Bubbles** are not in any reserve-era sim (the older full-game model `mc_body_rc.py` has them).
- **Not simulated at all:** rumors and false rumors, antagonism, real sieges, road skirmishes, the battle map, notifications.

## 17. Latest 6-month report (no bubbles, small samples)

- **Peacetime:**
  - Whiterun +22.7% (old system +18.4%), Markarth +20.3% (+18.0%), Winterhold +22% (+26.8%), Dawnstar +13.9% (+16.4%)
  - daily movement from trades 0.75% (0.18%)
  - Markarth's 6-month range 29 points (17) and its worst 10-day fall −19% (−10%)
- **A war elsewhere hitting Markarth:** −10.6% on the day, −6.7% a week later, recovered in 2 weeks, rebound about +14.5%.
- **Whiterun–Windhelm wars (120 runs):**
  - every run had a war, typically starting around day 16
  - 7.8 battles per war about 14.5 days apart: 70% skirmishes, 21% raids, 9% sieges
  - endings: a third by sack and treaty, 35% by talks, a third still running at 6 months
  - land given up: none 19%, one place 42%, two 32%, three 7%
- **Battles, the day after:** won +3/+8/+12%, lost −3/−12/−15% (skirmish/raid/siege).
- **Sacks:** 90% end in ruin, about 13 days typically. The shops go from about 104% to 68% of normal, then reach about 89% by day 20, 93% by day 40 and 97% by day 60.
- **Gambling-ruin rescues (Winterhold):** with hype the typical rally is +12% (best +35%), about 3.2 rescuers; without hype +6.5%.

## 18. Unified sim session results (12 Nov 2026)

### 18a. All features on (120 six-month runs, any rival pair)
- One war per run, starting about day 10; pairs spread across Riften–Falkreath, Morthal–Dawnstar, Whiterun–Windhelm, Whiterun–Riften, Whiterun–Dawnstar. About 9 battles per war. Endings: 43% talks after a failed siege, 11% sack, 47% still going.
- Whiterun–Windhelm (120 runs): with both sides on reserves the war costs neither much over 6 months (Whiterun +20.4% vs +20.3% in peace, Windhelm +18.7% vs +20.3%).
- Revanche won 8 of 9 with an ally, 11 of 17 alone. Rescuers profit about 30%. Jarl day-trading about 43 trades per run, 62% profitable.

### 18b. Penny players (on by default)
- The mod's penny players (9 Whiterun, 23 regional, 13 outsiders, 5% broker cut) are simulated with the mod's NpcPennyDecide / RegionalPenny rules.
- They cut small-town ruin from about 1 in 10 to 1 in 30 (the ambitious buy crashed penny stocks, cushioning the Jarl).
- **Agreed fix:** the ambitious won't buy a penny stock that fell in the last 3 days or collapsed in the last week; on a collapse every holder sells out that day. With the new loss weights (section 4) ruin is about 10% again: Morthal 10.5%, Dawnstar 9.1%, Winterhold 8.7%, Falkreath 0.2%.

### 18c. Panic (all holds)
- Majors: panic about once a month for about 9 days; it raises daily swings 25–30%, adds 30–50% more trading, and lowers the 6-month low 5–6 points without raising highs.
- Small towns: 'in panic' about 40% of days but prices barely change; trading falls about 20% during panics.
- A typical major-city month: +2.5–3.8%; half of months between about −4% and +10%; 16–23 points between the month's high and low; daily swing 1.2–1.7%; about 1 month in 3 loses.

### 18d. High-risk small towns: Morthal, Dawnstar, Winterhold (Falkreath stays safe)
- Trade-only levers, per town (`hr` setting): trade impact ×1.2 Morthal, ×3 Dawnstar, ×2 Winterhold; reserves herd on 1 share of net trading (was 3), up to 80% (was 30%); 10% of reserve cash into shares a day (was 5%); allowance ×4 (was ×3); reserve cap 2.5× purse (was 1.5×); net citizen trading moves normal value 1.5% per 1,000 gold (clamped to 5% per trade). The last is new for citizens; the mod has it only for Jarl investments.

### 18e. Shock days in the high-risk towns (agreed: single shops, about weekly)
- A 1-in-7 daily chance per town: a story hits one shop (never the Jarl's own), then about 60% of citizens stampede (×1.3 for momentum and show-off traders): on good news they spend 20–60% of reserve cash plus 30% of purse; on bad news they dump 50–100% of that shop. Stampede trades don't move normal value, so shops drift back.
- Stories: 70% good (+10–25%), 30% bad (−20–35%); 15% are a boom (+35–50%) or disaster (−45–60%).
- Result: typical shock day +26–31% / −32–33%; top 10% +50–55%, worst 10% −51–59%; extremes +100–210% and −70–84%. A +60% day about 1–2 times per 6 months per town.
- Towns over 6 months: Morthal +23–26%, Dawnstar +16–20%, Winterhold +24–26% (Falkreath +17–19%, majors about +18%). Daily swing 4.5% / 2.3% / 4.6%. Ruin about 15% / 10% / 11–14%.

### 18f. Market stories (unchanged, every hold)
- 12% daily chance of a story: usually one business (+12/+15/+20% or −12/−15%), otherwise the whole hold ±5%. A 2% daily chance of a hold-wide −8/−6/+4%.

## 19. Whiterun Ticker (artifact)
- Link: https://claude.ai/artifact/8pCpnxBSTj8fjyzj1jLbpR (private until shared). Source in `ticker/`.
- Replays one real run (seed 23 of 200, 365 days), chosen as the closest to typical: +19.1% at 6 months, +45.2% at a year, worst drop −26%, daily swing 1.53%, 83 panic days. Whiterun is at peace; Riften and Falkreath go to war. Whiterun is at war in 55% of year-long runs; seed 127 is the most typical war year.
- One sim day every 10 seconds; previous / next day, pause, restart; click a business for its own chart and news.
- Practice purse: 2,000 gold, buy at the day's price, sell at 97%; trades never move prices. Known quirk: stepping back a day lets a player sell at an earlier price (decision pending: lock trading to the latest day reached).

## 20. Later on 12 Nov 2026 (after 12:03 pm)

### 20a. Whale funds pay for battles (default: up to 10% of the whale per battle)
- Why: wars ran about 4 months (median 127 days, about 10% still on after a year) because Jarls never go broke: savings never stop (at least 60 a day), armies cost nothing between battles, and rising markets raise fortune and so savings.
- Now the treasury pays first, then the whale fund covers the gap (cash, then selling its shares). An aggressor can attack when treasury + 10% of his whale covers the cost.
- Whiterun vs Windhelm, 120 year-long runs: war 130 → 52 days; battles every 16 → 6 days; still about 9–10 battles, same mix, about half a sack per war. Each side's whale spends about 9,000 (worth about 18,000–19,000 at a year instead of 23,000–24,000). 1-year market gain unchanged (about +47%).
- The winner of a sack may also defend a revanche with his whale (same 10% cap).
- A sack, in gold (65 sacks): both sides reach the sack with whales of about 12,300; the indemnity takes the sacked Jarl's treasury plus forced whale sales, leaving his whale about 7,000 vs the winner's 12,300.

### 20b. Indemnity = winner's war spending × tier
- War spending = treasury + whale gold the winning Jarl put into war chests in this war (stake sales, the ×1.25 home bonus and ally gold not counted; a revanche restarts the count).
- Tier by battles-won lead (winner's wins minus loser's): 1–2 = 45%, 3 = 66%, 4 = 90%, 5+ = 110%; a sack is at least 80%. No refusal. Payment as before: treasury, forced whale sales up to half, then installments at 3% a week; the loser's whale can't buy until paid.
- Results (160 runs): talks pay about 3,400 (45% in 96% of talks, 66% in 4%); sacks pay about 11,500 (80% 17%, 90% 77%, 110% 6%). A sacked city typically owes about 2,900 after its treasury and forced sales; 41 of 65 owe, typically 104 days to clear (installments stop while it's at war again).
- Sacked city's market after the treaty: 78% of pre-sack on the day, 103% at 30 days, 112% at 60, 138% at 180.

### 20c. War chests: where the money comes from (reference)
- Treasury: starts at 1,500; saves 60 + 400 × (fortune − 1) a day (minimum 60).
- Battle: treasury → (new) whale up to 10% → personal stake (about 60 shares). Defender in a raid or siege adds his whole treasury, then ×1.25. Ally +600–1,200 per battle after a revanche.
- Revanche chest: 80% of the loser's extra 180 a day (144 a day) from a week after a sack treaty.
- In a typical war both treasuries drain to near 0 at every battle and refill at 60–100 a day.

### 20d. The player's plea for a gambling-ruined small town (agreed design)
- Visiting a town ruined by its Jarl's gambling gives a menu: Help or Ignore. After Help, talking to any Jarl not at war, in a hold where the player is Thane, gives the plea option.
- The moment the player pleads, all rescuers buy at once: the 5 wealthiest Jarls not at war (in practice always the five big cities), plus any who join by the usual chance.
- The 12-day minimum ruin is removed for that town, so the ruin lifts on the plea day. Rescuers may spend up to half their stake propping the penny stock the Jarl is betting on, until his gambling measure reaches 0.80.
- The player can't trade that town's shares for 30 days. Without a plea everything is unchanged (12-day rule, normal rescues).
- Results (100 year-long runs, plea 5 days after the ruin): ruin 12 → 5 days; days ruined per year about halve (Morthal 52 → 30, Dawnstar 21 → 14, Winterhold 44 → 23); plea-day jump about +42% (normal first rescue +16%), fading to about +5% within 10 days; rescuers profit about 40%; Morthal 1-year gain +37% vs +61%, Winterhold +38% vs +33%.
- Sim settings: `plea=5`, `plea_day`, `plea_prop=0.5`, `plea_target=0.80`.

### 20e. Two more tickers (artifacts, private until shared)
- **War Ticker**: https://claude.ai/artifact/8ozwj1Di8chguQn2ft7hHy. One typical Whiterun–Windhelm war (run 85, made before whale war funding: 122 days, 8 battles, failed siege then talks). Each Jarl's war chest labelled, battles shaded like panics, speed 10/3/1 seconds a day.
- **Counterattack Ticker**: https://claude.ai/artifact/3o27k3k56mL19tvayARNvj. Run 66 (with whale war funding): Windhelm sacks Whiterun (day 39), indemnity 7,500 under the old rule, secret chest of 144 a day, Markarth as ally, surprise counterattack on day 65 (2,592 + 1,584 = 4,176 ×1.5 = 6,264 vs 1,500 ×1.25 = 1,875), renewed war, talks on day 127.
- Both replay pre-run sims; neither has been re-exported with the new indemnity.

### 20f. Other answers given
- A typical war in the current sim lasts about 4 months without whale funding, about 50 days with it.
- Market stories in every hold: 12% daily chance; usually one business +12/+15/+20% or −12/−15%; otherwise the whole hold ±5%; plus a 2% daily chance of −8/−6/+4% hold-wide.
- Jarls have no reserves: their pots are the treasury, personal stake, whale fund, foreign fund (10% of the whale) and, in small towns, the gambling purse.

## 21. Gambling ruins, final rules (afternoon of 12 Nov)

When a small town is ruined by its Jarl's gambling:
- **Everyone pulls out.** Every citizen sells all reserve shares in the town; the town's own Jarl sells his whale's shares there and can't buy back for 14 days; citizens of other holds and day-trading Jarls sell out and can't buy back for 7 days.
- **Prices freeze.** Days 0–14: no growth in normal value and no pull toward it, and citizens stay out. Days 14–21: the pull runs at 25% and citizens return at 3% a day. Then a random 5–20 days ramping back to full.
- **All news pauses for 14 days:** market stories, shock days, penny stories and penny collapses (the dice are still rolled, so other holds are unaffected). Penny players can still trade.
- **The Jarl is barred from gambling for 14 days.** A loss he realises by selling keeps counting against him, fading over 30 days (before, selling wiped it at once).
- **The ruin waits for help.** It lasts until the first rescuer buys in (or a plea), or until 30 days pass. When any ruin ends, the town can't be ruined again for 7 days. Ruins caused by shop crashes rather than gambling keep the 12-day minimum.
- **The first rescuer** ends the freeze, the news pause and the ruin at once. **A plea** does the same the moment it's made, and its rescuers also clear the Jarl's remembered losses.
- **Loss weights retuned:** Idgrod 0.912, Skald 1.24, Korir 0.375 (Siddgeir 0.68 unchanged).

Results (120 year-long runs):
- Rescuers arrive while the town is still ruined 99% of the time (was 7%); a rescued ruin lasts 15–19 days, an unrescued one 30.
- Days ruined per year: Morthal 30 (8%), Dawnstar 36 (10%), Winterhold 36 (10%).
- A rescued town: about 90% of its pre-ruin price on the day, flat at 92–96% for two weeks, then about 103% at three weeks.
- A plea 5 days in: about 91% → 110% within days, settling around 100%; the ruin lasts about 6 days.
- 1-year gain: Morthal +61%, Dawnstar +34%, Winterhold +32%.

How we got here (each step tested): the freeze alone deepened the crash (89% vs 98%) but prices bounced back as news continued; pausing news made the two weeks flat; but ruins still ended at 12 days before rescuers came (typically day 16), because penny stocks bounce back and selling wiped the Jarl's losses. The gambling ban and remembered losses only raised rescues-during-ruin to 20% and made ruins more frequent, so the ruin now waits for help instead.

**Winterhold Ticker**: https://claude.ai/artifact/2rqNZEp1BvzPT2xhxi5QwN. Three years with a skip-to-the-ruin button and a practice purse: a normal year (run 71, +47%, one of 54 in 200 years with no ruin); a ruin and the usual rescue (run 108, ruined day 205, first rescuer day 219, a hot year at +101%); and the same run with the player's plea on day 210 (ruin over in 6 days). Picked so the plea version also has just one ruin; in most candidate years the plea version went on to the 3–4 ruins of a typical Winterhold year.

## 22. The player's city stocks, caps and tiers (agreed 12 Nov, 2:50 pm ET)

### 22a. City stocks
- Each hold has a city-wide stock the player can buy as well as individual businesses. Ticker names: **WHIT** (Whiterun), **SOLI** (Solitude), **WHLM** (Windhelm, not WIND, to avoid confusion with WINT), **RIFT**, **MARK** (Markarth), **MORT** (Morthal), **DAWN** (Dawnstar), **FALK** (Falkreath), **WINT** (Winterhold).
- Price starts at 100 gold and follows the hold's shops (penny stocks left out, as in the ruin rule), so it moves exactly with the hold as a whole.
- Buying it spends the gold across every shop in the hold, in proportion to each shop's value, so it moves prices like a real spread-out purchase. Selling pays 97%, like any share.
- **No dividends** on city stocks.
- Counts toward the player's city total, the hold cap, the city tiers and the limit of 2 big cities and 3 small towns invested in at once. **Never counts toward a business tier**, so it gives none of the business-specific perks (discounts, better stock, inn rooms).

### 22b. Caps (hard caps, as the mod does now)
- Big city 15,000; **small town 7,500 (raised from 5,000)**. A home in the hold doubles both (30,000 / 15,000).
- When rising prices push a stake above its cap, shares (city stock included) are trimmed back to the cap and refunded at what was paid for them, so no value is gained above the cap. Falling prices still cost value. There is no separate soft cap; tiers count from 97% of their threshold so that buying up to the cap always reaches the top tier.

### 22c. City tiers (from business shares + city stock together)
| | Big city, no home | Big city, with home | Small town, no home | Small town, with home |
|---|---|---|---|---|
| Hard cap | 15,000 | 30,000 | 7,500 | 15,000 |
| Tier 1: guards upgraded one tier | 5,000 | 10,000 | none | 5,000 |
| Tier 2: + small bounty favors (up to 200, 10 uses) | 10,000 | 20,000 | none | 10,000 |
| Tier 3: + big favors (up to 500, 5 uses), Thane excuse refreshes daily, guards fight for the player | 15,000 | 30,000 | none | 15,000 |
- City tiers now double with a home (new; today they don't). Tier 3 counts from 97% (14,550 / 29,100).
- **Small towns:** guard upgrades, guards fighting for the player and bounty favors only come into play once the player owns a home there. Their guards need new guard records in the plugin (mod stage d).
- **Jarl's jewellery (finer clothes) in small towns** also needs a home there (changed 2:55 pm): with a home it follows the city tiers, 5,000 / 10,000 / 15,000; without one the Jarl stays in his normal clothes. In big cities it follows the guard tier, as now.

### 22d. Business tiers (individual shops only)
- Big cities unchanged: Partner 3,000, Major Shareholder 10,000, Co-owner 14,500, doubled with a home.
- **Small towns raised** to match the 7,500 cap: Partner 1,500, Major Shareholder 3,750, Co-owner 7,250 (were 1,000 / 2,500 / 4,800), doubled with a home.
- City stock never counts toward these.

### 22f. Finery messages (agreed 2:55 pm)
- **No more Jarl finery messages.** The note on walking into a Jarl's hall ("The Jarl wears an ancient crown and diamonds…", today's `CheckPalace`) is removed. The Jarl's jewellery still changes; it just isn't announced.
- **Shop owners' clothes are only mentioned at the shop.** Today a shop struggling, failing or recovering is posted as hold-wide news ("[Shop] is struggling. [Owner] can no longer afford finery."). Instead, when the player walks into that shop, one short note says how the owner's clothes have changed since the player's last visit: finer (the shop is doing well, or the player's stake there has reached a new tier), plainer (struggling) or rags (failing). Shown once per change; nothing if the owner looks the same.

### 22g. Shopkeepers' clothes (reference, and a fix agreed 3:00 pm)
- What they wear (outfits made in `make_plugin.py`, picked by `ExchangeOutfit` / `ApplyOwnerOutfit`):
  - Smiths: normal = own clothes; Partner = Steel Armor, Steel Nordic Gauntlets, Steel Cuffed Boots; Major Shareholder or Co-owner = Steel Plate Armor, Gauntlets, Boots.
  - Apothecaries and mages: Partner = Mage Robes, Fine Boots; Major / Co-owner = Master Robes, Mage Hood, Fine Boots.
  - Everyone else: Partner = Fine Clothes, Fine Boots; Major / Co-owner = Fur-Trimmed Cloak, Cuffed Boots.
  - Struggling shop (10% below normal; recovers at 3% below): back to own clothes. Failing (25% below; back to struggling at 18% below): Ragged Robes, Footwraps. Penny-stock shops never change.
- **Fix:** today only `SetOutfit` is called, and the old clothes often stay on (or get re-equipped from inventory) until the cell reloads. When changing an owner's clothes (up, down, or back to their own): first remove every item of the outfit they're wearing now, then set the new outfit, then add and equip its items at once.

### 22h. Hold-themed shopkeeper clothes, three tiers (agreed 3:05 pm; replaces the ladder in 22g)
- Three distinct tiers: Partner, Major Shareholder, Co-owner (Co-owners no longer dress like Major Shareholders).
- When an owner reaches a tier they get one set picked at random from that hold's pool for their kind of shop, and keep it until their tier changes; dropping and climbing back gives a fresh pick. Small towns top out lower. Struggling still means own clothes, failing still means rags. The removal fix in 22g applies to every change.
- Items from Skyrim plus Dawnguard, Dragonborn and Hearthfire (part of SE/AE, not Creation Club); look up item IDs at build time.
- **No helmets for shopkeepers:** armour sets are cuirass, gauntlets and boots only (the owner keeps their own head). Hoods are fine (for example the Mage Hood with robes).

Smiths (heavy armour): Partner / Major Shareholder / Co-owner
- Whiterun: Iron or Banded Iron / Steel or Steel Plate / Wolf Armor or Steel Plate
- Solitude: Imperial or Iron / Steel or Elven / Elven Gilded or Glass
- Windhelm: Fur or Iron / Steel or Chitin / Nordic Carved or Steel Plate
- Riften: Iron or Banded Iron / Steel or Scaled / Ebony or Steel Plate
- Markarth: Banded Iron or Steel / Orcish or Steel Plate / Dwarven
- Dawnstar: Iron / Banded Iron or Steel / Steel Plate
- Falkreath: Hide or Iron / Steel / Steel Plate

Bowyers (light armour)
- Whiterun (Drunken Huntsman): Hide or Leather / Studded or Leather / Scaled
- Solitude (Fletcher): Leather / Elven / Elven Gilded or Glass

Apothecaries (robes)
- Whiterun: Apprentice / Adept or Mage Robes / Expert
- Solitude: Mage Robes or Fine Clothes / Adept / Thalmor Robes or Master
- Windhelm: Mage Robes / Adept or Telvanni Robes / Master
- Riften: Apprentice / Adept / Expert
- Markarth: Mage Robes or Hide / Adept / Master
- Morthal: Novice / Apprentice / Adept or Necromancer Robes
- Dawnstar: Novice / Apprentice / Adept
- Falkreath: Novice / Apprentice / Adept or Necromancer Robes

Everyone else: traders, inns, meaderies, mines, the lumber mill (clothes)
- Whiterun: Fine Clothes / Fine Clothes (other colours) and Fine Boots / Fur-Trimmed Cloak or Noble Clothes
- Solitude: Fine Clothes / Radiant Raiment fine clothes / Radiant Raiment's finest and a circlet
- Windhelm: Fine Clothes or Fur-Trimmed / Fur-Trimmed Cloak / Noble Clothes and a circlet
- Riften: Fine Clothes / Black-Briar-style fine clothes / Noble Clothes and jewellery
- Markarth: Fine Clothes / Silver-Blood-style fine clothes / Noble Clothes and silver jewellery
- Morthal: Plain Clothes and Fur Boots / Fine Clothes / Fine Clothes and Fur-Trimmed Cloak
- Dawnstar: Miner's or Plain Clothes / Fine Clothes / Fur-Trimmed Cloak
- Falkreath: Plain Clothes / Fine Clothes / Fine Clothes and Fur-Trimmed Cloak
- Winterhold: Plain Clothes or Novice Robes / Fine Clothes or Mage Robes / Adept Robes or Fur-Trimmed Cloak

### 22i. Guards: hold-themed armour and weapons at all three tiers (agreed 3:10 pm)
- **The old stat bonuses are removed** (armour rating +40 / 80 / 120, weapon and block skills +10 / 20 / 30, health +0 / 25 / 50; `GUARD_TIERS` and the stat effects in `make_plugin.py`). Upgrades are now the gear itself. Everything else about guard tiers stays: thresholds, bounty favors, the daily Thane refresh and guards fighting for the player at tier 3.
- Each guard gets a random pick from their hold's tier and keeps it until the tier changes; guards keep their hold's helmet and shield so they stay recognisable. The removal fix in 22g applies to guards too.
- Thresholds: big cities 5,000 / 10,000 / 15,000 (doubled with a home); small towns only once the player owns a home there, at 5,000 / 10,000 / 15,000.
- **Civil-war flips:** if a hold changes side, side-specific pieces swap to the other side's equivalent (Imperial ↔ Stormcloak, Penitus Oculatus ↔ Stormcloak Officer); everything else stays. This replaces today's top-tier-only Imperial / Nord sets.
- Downturns are unchanged (lean: hide armour and iron swords; ruin: hide armour, shivs and hunting bows).

Tier 1 / Tier 2 / Tier 3 armour; weapons at tier 1 / 2 / 3
- Whiterun: Banded Iron or Steel / Steel Plate or Scaled / Wolf Armor or Steel Plate; Steel / Skyforge Steel and Orcish Bow / Ebony sword and bow
- Solitude: Imperial / Imperial or Elven / Elven Gilded or Penitus Oculatus; Steel / Elven / Glass
- Windhelm: Stormcloak or Fur / Steel or Stormcloak Officer / Nordic Carved or Stormcloak Officer; Steel / Steel / Nordic
- Riften: Iron or Leather / Scaled or Steel / Ebony or Steel Plate; Steel / Skyforge Steel / Ebony
- Markarth: Banded Iron / Orcish / Dwarven; Steel / Orcish / Dwarven
- Morthal: Hide or Fur / Leather or Iron / Scaled or Steel; Steel / Steel / Steel
- Dawnstar: Iron / Banded Iron or Steel / Steel Plate; Steel / Steel / Skyforge Steel
- Falkreath: Hide / Leather or Studded / Steel or Scaled; Steel / Steel / Steel and Hunting Bow
- Winterhold: Fur / Iron or Hide / Steel; Steel / Steel / Steel

### 22e. Notes for the build
- Today's script: `CapFor`, `TierValue` / `BaseTierValue`, `GuardTierFor`, `JarlTierFor`, `HasImmunity`, `BigImmunityValue`, `GuardsDefend`, `RenewThaneExcuses` and `EnforceCaps` hold these rules; `CityHoldings` will need to add the city stock's value.
- Finery messages: remove `CheckPalace`'s notes; move the shop-distress `PostNews` lines (in the business-distress check) to an on-entry note at the shop, remembering the outfit the player last saw.
- Constants to change: `MinorHoldCap` 5000 → 7500; small-town business tiers 1000 / 2500 / 4800 → 1500 / 3750 / 7250; city tiers to 5000 / 10000 / 15000 (×2 with a home; small towns half, and only with a home except jewellery).

## 23. News, rumors and on-screen messages (agreed 12 Nov, 3:15 pm ET)

### 23a. Who hears what
- **Hold news is only for that hold.** Market events, shop news, ruins, rescues, panics, tier and guard changes, rival gains: shown only while the player is in that hold, and listed only in that hold's news menu.
- **Breaking news reaches every hold:** a war breaking out, a city being sacked, and a war ending (treaty or peace). (Defaults; adjust the list if needed.)
- **Battles won or lost** are news only in the holds at war.

### 23b. Rumors (chance-based; agreed 3:20 pm)
- Today rumors are not chance-based: whenever there is something worth a rumor and the player's Speech is high enough, they are heard (up to 6 on arriving in a city each new day, `HearRumors`; 2 on entering an inn at Speech 65+, `InnRumors`). This is replaced:
- **Inns are the main place for rumors, heard by talking to people** (changed 4:02 pm; nothing is heard just by walking in). Each time the player talks to an NPC in an inn (patron, bard, server), there is a chance they pass one on (default 35%), at most 2 per inn visit. No repeats in a day.
- **The rumor comes from the person the player is talking to,** in their own words, e.g. Hulda: "Jarl Igmund buys Silver-Blood Inn tomorrow. I saw the order with my own eyes." At low Speech the speaker passes on what they heard, e.g. Mikael: "A man wearing one shoe told me Whiterun's market is on the way up this week." Openers are written first-person for this (Appendix D1).
- **Shops: rarely,** when the player talks to the shopkeeper (default 8% per conversation, at most 1 per shop per day), and always **from the shopkeeper directly**, e.g. Belethor leans in: "Between you and me…".
- **The market news menu lists the rumors the player has heard** (still current, with any follow-ups); opening it doesn't produce new ones (changed 4:02 pm).
- **In the wild (Speech 75+):** talking to a non-hostile NPC met on the road may get a rumor (default 10% per conversation).
- **Asking an innkeeper (Speech 30+): always a rumor**, real or false. Its detail tier (25 / 50 / 65 / 75 / 90) and its chance of being false follow the player's Speech, as in section 11's table (for example 30% false at 25–49, 3% at 90+; high-value rumors at least about 1 in 33 false). Each ask gives a rumor not yet heard that day; if none are left, the innkeeper says there's nothing new. Built as a menu option when the player talks to an innkeeper, the same way the mod already reacts to talking with shop owners (`OnTalk`), so no Creation Kit dialogue is needed. Innkeepers of inns that aren't Exchange businesses would be found by their job faction.

### 23f. How rumors are worded (agreed 3:32 pm; no reliability labels)
- Every rumor starts with **"Rumor:"**; news starts with **"News:"** (hold news) or **"Breaking:"**, so the two are never confused.
- **No reliability label.** Instead the rumor's wording reflects how reliable it is, set only by its chance of being false when heard (from the player's Speech), never by whether it is actually true: a true and a false rumor heard at the same Speech are worded alike.
- Each level has a handful of openers and closers picked at random, so phrases don't repeat. Example, "Jarl Igmund buys Silver-Blood Inn tomorrow":
  - Under 25 (40% false): "Some drunk swears Jarl Igmund is buying Silver-Blood Inn tomorrow. Then again, he swore he saw a dragon in his cellar."
  - 25–49 (30%): "Someone at the bar reckons Jarl Igmund might buy into Silver-Blood Inn tomorrow. Might."
  - 50–64 (20%): "Word is Jarl Igmund means to buy Silver-Blood Inn tomorrow."
  - 65–74 (12%): "Jarl Igmund's steward has been arranging a purchase of Silver-Blood Inn for tomorrow."
  - 75–89 (7%): "Jarl Igmund buys Silver-Blood Inn tomorrow."
  - 90+ (3%): "Jarl Igmund buys Silver-Blood Inn tomorrow, about 2,000 gold. I saw the order with my own eyes." (High-value rumors keep this wording even though they stay false at least about 1 in 33.)
- The detail (who, how much, when) still follows the value ladder in section 11.
- **Speech 50 and under get playful wording** (openers and closers in Appendix D); 65 and up stay plain and exact. Below 25 the player also hears the flavor rumors in Appendix D, just to bring the world to life. Market news gets the same humorous tone (Appendix D).
- **Follow-up comments (changed 3:49 pm, replaces "no confirmation"):** once a rumor's day has passed, the same person who told it (Hulda, a patron, the shopkeeper) comments the next time the player sees them, or in the news menu if they aren't around, in their own voice, whether it came true or not: the drunk, the goat herder, the courier, the steward's servant, Hulda, and so on (Appendix D4). The rumor itself is still worded the same either way when heard; the player only finds out afterwards. Flavor rumors get no follow-up. The planned "(never happened)" mark stays dropped.

### 23c. The message queue
- Every on-screen message is ranked by importance and queued. **At most 3 appear together** (2–3); the next batch follows about 20 seconds later.
- Order: breaking news; then war and battles in the player's hold; then ruin, rescue and plea news; then the player's own holdings (cap trims, tiers, dividends, deliveries, favors); then hold market news; then rumors; then flavor.
- Anything still waiting when the day changes (or when the player leaves the hold, for hold news) is dropped from the queue; it stays readable in the news menu.
- The message area stays at 140% until the queue is empty, which fixes later messages in a burst shrinking back to 100%.

### 23d. The news menu
- Opening market news in a hold shows that hold's news plus breaking news, and **the rumors the player has heard there** (with who said them and any follow-ups). Changed 4:02 pm: it no longer generates rumors of its own.
- It includes **rival gains with the reason**: when a shop in one hold has a bad day, matching shops in its rival holds pick up trade (half the loss, up to 15%; today's `RivalGain`). The entry names both shops and the cause, for example "Warmaiden's picks up orders as the Windhelm Blacksmith struggles after a fire."

### 23e. Fixes found in the 3:10 pm check (to do with this)
- No message below 120%: the planned **Minor tier at 115%** in section 11 becomes 120%.
- The leftover debug message "[Exchange check] … bounty jumped …" uses the plain Skyrim notification (100%); route it through the mod's own message function or remove it.

---

## 24. Whiterun Rumor Ticker (12 Nov, 3:43 pm ET)
- Link: https://claude.ai/artifact/RTawhrwfpTwBxVXhnJF3ER (private until shared). Source in `wrpeace/` (`build.py` builds it from `/tmp/wrpeace.json`).
- One real run with war switched off and price drift on: run 143 of 200, the most typical peaceful Whiterun year (+18% at 6 months, +42% at a year, worst drop −25%, 73 panic days). Found with `unified/pickpeace.py`. Market stories creep in the 2 days before they break.
- **Market news:** every real market story in the run (the sim now logs them, `r.stories`) shown as a playful news line for the right business and direction (Appendix D3, Whiterun).
- **Rumors at the Bannered Mare**, following sections 23b and 23f, with a Speech setting (under 25 / 25 / 50 / 65 / 75 / 90):
  - "Chat with a regular": each chat with a Bannered Mare regular (Saadia, Mikael, Ysolda, Jon Battle-Born, Olfina Gray-Mane, Uthgerd the Unbroken, Sinmir) has a 35% chance they pass one on, in their own words (at most 2 a day)
  - "Ask Hulda" always gives one at Speech 30+ (up to 3 a day, no repeats); below 30 she won't talk
  - true rumors describe what really happens next in the run (a story within 3 days, or the week's direction); false ones are made up at the Speech's false rate
  - detail by Speech (new ladder, section 25): under 25 mostly flavor or the week's direction; 50 which shop moves sometime this week; 65 which shop within a day or two; 75 the exact day and roughly how big, plus someone buying or selling ahead of it; 90 exact size and day
  - how far ahead each level hears (section 25): 90 up to 4 days, 75 up to 3, 65 up to 2, 50 only the day before; with nothing specific in reach, a true rumor gives the week's direction
  - playful openers and closers at 50 and under, plain above; nothing marks a rumor true or false when heard
  - once its day passes, the source comes back with a follow-up comment (Appendix D4); rumors leave the list 3 days later
- Practice purse as in the other tickers.

## 25. Value check on market rumors (12 Nov, 4:08 pm ET)
- Question: is knowing who is buying or selling worth more than knowing which shops will move? Measured in 60 peaceful Whiterun years, per tip acted on, after the 3% buy-and-sell round trip (`unified/tipvalue.py`):
  - which shop moves and on which day (market stories): 35 tips a year, typically **+10.1%**, profitable 94%
  - which shop moves within 3 days: **+10.0%**, profitable 90%
  - the Jarl's fund buys a shop tomorrow: 14 a year, typically **−1.0%**, profitable 34%
  - a big trader buys a shop tomorrow: 284 a year, typically **−1.6%**, profitable 26%
  - why: a story moves a shop 12–20% at once; a purchase moves it about 0.8% (Jarl's fund: 1.5% at most in the top 10%; big trader: 2.3%), less than the 3% round trip.
- So the old market ladder ran the wrong way (the "who's buying" tiers at 75–90 were worth least). **New ladder (agreed):** 25 the hold's direction this week; 50 which shop, which way, sometime this week; 65 within a day or two; 75 the exact day and roughly how big, plus who's behind it; 90 exact day and size, plus Jarl-fund moves and rare big ones (penny collapses, bubbles, rescue rallies).
- Re-check under the new ladder (`unified/tipvalue2.py`), expected return per tip heard, false tips included (a false tip costs about 2.3%): 25 **+0.6%**, 50 **+7.7%**, 65 **+8.6%**, 75 **+9.1%**, 90 **+9.6%**. Each tier is worth more than the one below, but the steps above 50 are small: stories hit in one day and prices barely drift beforehand, so knowing the exact day adds little; most of the gain comes from fewer false tips.
- **Price drift before stories (agreed 4:20 pm; sim default `drift=True`).** Market stories are now planned 4 days ahead (`drift_lead`). In the last 2 days before a shop's story (`drift_days`), about a quarter of its hold's traders (`drift_frac` 0.25) hear early and trade on it: buying with 15% of their purse (`drift_spend`) for good news, selling holdings and reserve shares for bad. The creep is real trading, so it moves prices like any trade.
  - **When each Speech level can hear about a story:** 90 up to 4 days ahead (before the insiders), 75 up to 3, 65 up to 2, 50 only the day before, once the talk is common. The wording stays as in the ladder (50 still says "sometime this week").
  - Result (60 peaceful Whiterun years, `unified/tipvalue3.py`): creep about **4.2%** in the 2 days before (about a quarter of the whole move). Expected return per tip heard, false tips included: 50 **+5.9%**, 65 **+7.6%**, 75 **+9.7%**, 90 **+11.2%** (without drift: 7.4 / 8.5 / 9.2 / 9.7). Side effects small: 1-year gain +40.1% (was +39.5%), panic days 81 (was 77), daily move 1.53% (was 1.47%).
  - A stronger setting (40% of traders, 25% of purse) spread the tiers further (4.2 / 6.7 / 11.1 / 13.5%) but put half of each move before the news, added 17 panic days a year and made markets jumpier; rejected.
  - Chart-watching becomes a skill: a shop creeping 2–4% for no visible reason is a real hint that something is coming.
- Fixed in the ticker: when nothing specific is coming within a listener's reach, a true rumor falls back to the week's direction instead of a made-up tip (which had pushed Speech 50's false rate far above 20%). Measured true rates now: 25 69%, 50 82%, 65 90%, 75 93%, 90 97%.
- War and rescue rumors at 75–90 were already valuable (battles move markets 3–15%, sacks about 35%) and are unchanged.

## Appendix A. Rumor and news lines written in the chat

`[X]` and `[Y]` are holds; also filled in: Jarls, traders, businesses, places, amounts, days. Use these as the starting templates; the inventory targets in section 11 need more lines written.

**Antagonism**
- *Flavor:* "A [Hold] courier spat on the floor when someone mentioned [Jarl]." / "Bard sang a song mocking [Jarl] last night. Half the room laughed, the other half left." / "My cousin in [X] says nobody there buys [Y] mead anymore. Out of spite." / "Two guards nearly came to blows over whose Jarl is the bigger coward." / "Someone painted 'Milk-drinker' on the [Y] trade post. Again."
- *25:* "[X] and [Y]? Like two sabre cats in one cave." / "Merchants from [Y] are getting turned away at [X]'s gates for 'paperwork'." / "[Jarl]'s steward refused [Jarl]'s envoy a seat at dinner. Made him eat with the guards." / "Hunters say [Y] patrols have been crossing the border to 'follow game'." / "Folk in [X] are hoarding salt and arrows. They know something."
- *50:* "[Jarl] is looking for any excuse to shame [Jarl]." / "[Jarl]'s court is arguing whether to tax [Y] goods or ban them outright." / "[Trader] got a very generous letter from [Jarl]. Wants him to move his business." / "[Jarl] sent a gift to [Jarl]. A dead skeever in a silver box." / "A [Y] spy was caught in [X]'s market. He'll hang or be traded back. Depends on [Jarl]'s mood."
- *65:* "A tariff on [Y] goods within the week. [Business] will feel it first." / "[Jarl] is paying sellswords to 'escort' caravans near [place]. Escort them where, I wonder." / "[Trader] is packing his wagons for [Y]. [Business] will be short-handed." / "[Y] soldiers will camp at [place] by the next full moon." / "[Jarl] means to snub [Jarl]'s envoy at the next moot. Expect a shouting match."
- *75:* "[Jarl]'s housecarl hired the bandits who hit the [Y] caravan. Paid in [X] coin." / "Tension between [X] and [Y] is near breaking. One more insult and the steel comes out." / "[Jarl] has been asking [ally Jarl] for 'help if needed'." / "[Jarl] is quietly moving gold out of [Business] in case the tariffs bite." / "[Jarl] won't start a war. But he'd love to be given a reason."
- *90+:* "[Jarl] sends an ultimatum in [N] days. He'll demand [place]. [Jarl] will refuse." / "[Jarl] poaches [Trader] next. [Business] drops about [N]% when he goes." / "The tariff hits [Business] [day]. Sell before, buy back after the week's out." / "[Jarl]'s raiders strike near [place] in [N] days. Three wagons, light guard." / "If [Jarl] gets one more slight, he's funding a war party. He has [gold] set aside."
- *Public news:* "[Jarl] mocked [Jarl] before his court." / "[Hold] slaps a tariff on [Hold] goods." / "[Trader] leaves [X] for [Y]'s better terms." / "A [Hold] caravan was hit near the border. Fingers point at [Jarl]." / "[Hold] soldiers camp at [place], within sight of [Hold]'s guards." / "[Jarl] demands [place] be handed over, or else."

**War**
- *Flavor:* "Blacksmiths in [X] can't keep up with orders." / "A refugee family slept in the stables last night, fled from near [X]." / "They're singing about the fight at [X] already."
- *25:* "[X] and [Y] aren't trading kindly these days." / "Guards in [X] are drilling at dawn."
- *50:* "[Jarl] has been pricing sellswords." / "[X] and [Y] will come to blows before the month's out."
- *65:* "[Hold] soldiers marching toward [place] within three days." / "Deserters from [X] say morale is broken."
- *75:* "[Jarl] is quietly refilling his war chest." / "[Jarl] has been writing to [ally Jarl]." / "[X] can't afford another battle."
- *90+:* "[Jarl] strikes [place] in [N] days with about [gold] in soldiers." / "If [X] loses again, they'll sue for peace." / "The treaty will cost [Jarl] dearly."
- *Public news:* "Falkreath marches on Fort Greenwall!" / "Riften calls its banners." / "[Hold] routs [Hold] at [place], with [N] dead on the field." / "[Jarl] watched from the hill and wept." / "Arrow prices doubled in [X]." / "Bards are already betting on the next battle." / "Wounded soldiers crowd the temple." / "Peace is signed in [hall]; [place] changes banners." / "The Rift is contested." / "Laila cedes Fort Greenwall and pays 840 gold."

**Rescues**
- *25:* "Someone with deep pockets might help [ruined town]... or not."
- *50:* "Word is a Jarl has been asking about [ruined town]'s shops."
- *65:* "A rescue for [town] could come within the next week or so."
- *75:* "[Jarl]'s steward was seen counting coin for [town]." / "Others may follow if [Jarl] moves first."
- *90+:* "[Jarl] buys into [town] in [N] days, around [gold]." / "[Jarl] will sell once he's up a fifth." / "[Jarl] will hold too long and lose."

**Trading and whales**
- *Flavor:* "[Business] had a busy week." / "Folk say [X] is cursed for coin."
- *25:* "[Hold]'s market is up/down this week."
- *50:* "[Business] looks set to climb/fall." / "Citizens of [X] are nervous and holding cash."
- *65:* "[Trader] plans to buy [business] tomorrow." / "[X]'s townsfolk are ready to sell at the first bad news."
- *75:* "[Jarl] is moving his money out of [X]'s shares." / "[Jarl]'s penny bets are deep in the red."
- *90+:* "[Jarl] buys [business] tomorrow, about [gold]." / "[Jarl] is a bad week from ruin." / "[Trader]'s stop-loss is at [price]."
- *Bubble (90+, 1 in 50 per day in the week before):* "Something's swelling in [business]. Get in early, get out earlier."

**Notification examples by tier**
- *Minor:* "Overheard at the inn: A bard sang a song mocking Jarl Ulfric last night. Half the room laughed."
- *Moderate:* "Market news: Arcadia's Cauldron jumps (+12%)." / "Ysolda on the road: Riften's market is down this week."
- *Important:* "Rumor: Jarl Igmund buys Silver-Blood Inn tomorrow, about 2,000 gold." / "War news: Falkreath routs Riften at Fort Greenwall."
- *Breaking (shown alone):* "Breaking: Windhelm has fallen. The city is sacked."

## Appendix B. Menus

- **Real siege:** "The Siege of [City] Begins — [Attacker]'s army is massing outside the gates. [Jarl]'s guards man the walls." Options: "Stand at the gates (the battle is fought for real)" / "The battle rages quietly (the outcome is decided without you)".
- **Peace talks:** the loser's Jarl appears in the leader's hall; a message box lists each demanded place as ceded or refused, and the indemnity as agreed or refused.
- **Shelved, the plea for a sacked city:** "[City] in Ashes — [Jarl] sits in a hall that still smells of smoke. 'Our coffers are empty and our people are fleeing. If our allies will not help us now, [City] will not rise again.'" Options: "Implore the allied Jarls to rescue [City]" (warning: you can't buy or sell [City] shares for one month) / "Leave him to his grief". At the ally's palace: "[City] stood with us. We will not let it fall alone." or, refused: "[City] chose its war. Let it pay for it."

## Appendix C. Battle map look (from the animated mock-ups shown in the chat)

- **Holds:** filled regions in each side's color (Imperial teal, Stormcloak coral), with neutral holds in grey. A contested hold's border turns dashed.
- **Places:** small flags in the color of whoever holds them; grey if untaken.
- **Marching:** a dotted line from the attacker's capital to the target in the days before a battle.
- **Battles:** a pulsing ring at the site on battle day.
- **Annexed places:** a soft circle in the new owner's color.
- **Sacked capitals:** grey with rising smoke.
- **Allies:** the ally's hold tinted to the war side it joined.
- **Readout:** day, phase (war / truce / white peace / talks), control score, both Jarls' market index and treasury, and a short event log line.

## Appendix D. Flavor and humor (agreed 12 Nov, 3:33 pm ET)

### D1. Openers and closers for Speech 50 and under
Picked at random around the rumor itself; they say nothing about whether it's true.

Spoken by the NPC passing the rumor on, so they're written first-person (updated 3:58 pm).

*Under 25*
- Openers: "Some drunk swore to me that…" / "A goat herder told me, and he's never wrong about goats:" / "My cousin's friend's horse overheard that…" / "A man wearing one shoe told me…" / "I heard it from a bard, so it's probably half a song:" / "The village idiot was very sure about this one:"
- Closers: "…then again, he swore he saw a dragon in his cellar." / "…he also says the moons are made of cheese." / "…take that with a whole barrel of salt." / "…he was talking to a bucket at the time." / "…but he'd had six meads." / "…don't quote me. Or him. Especially him." / "…and he said it to a skeever, so the skeever might know more."

*25–49*
- Openers: "A fellow at the bar last night reckoned…" / "A merchant who smelled of fish told me…" / "I heard two guards betting on this:" / "Folk are saying, quietly, that…" / "A courier spilled this along with his ale:"
- Closers: "Might." / "Or maybe not. It's hard to tell with couriers." / "Worth a coin, not your house." / "Unless the guards made it up out of boredom." / "Probably."

*50*
- Openers: "Word is…" / "The talk in the market is that…" / "A steward's servant let slip to me that…"
- Closers: "…or so the stalls say." / "…you didn't hear it from me."

### D2. Flavor rumors (heard below Speech 25; always just flavor, never a tip)

*Markets*
- "My uncle put his whole savings into cabbages. Says cabbages never go out of fashion. He's eating his savings now."
- "Belethor would sell his own sister if the price was right. I hear he's already had offers."
- "Somebody told me shares are like goats. Feed them and they grow. I fed mine gold and they ran off."
- "A Khajiit at the stables says the market goes up when the moons are full. He also says he's a prince."
- "They say the steward counts the coin twice. Once for the Jarl, once for himself."
- "Heard a man got rich buying low and selling high. Nobody knows how he knew which was which."
- "Old Nils bought shares in a meadery and drank the dividends before they arrived."
- "Mead prices are going up, I'm sure of it. I can feel it in my bladder."
- "If you ask me, the whole Exchange is run by skeevers in tiny hats."
- "My wife says I should invest in the apothecary. My wife also says I snore. Both lies."
- "The silver in Markarth goes deeper than the mine, they say. Straight into somebody's pockets."
- "A bard tried to pay his tab with shares. The innkeeper took them. Now the innkeeper's a bard."

*War*
- "Someone said there's a war coming. Someone always says that."
- "My cousin joined the army for the free boots. He's been marching barefoot ever since."
- "They say a Jarl shouted a man's beard clean off. The man's been sulking in a cave."
- "Arrows are so dear now my brother's hunting with harsh words."
- "Saw a soldier sharpening his sword at breakfast. Bad sign, or bad manners."
- "If the giants join the war, I'm moving to Solstheim."
- "The guards say they're ready for anything. Then one tripped over a chicken."
- "Every war ends the same: the rich get richer and I get conscripted."

*Ruin and rescues*
- "Our Jarl bet the treasury on a mine full of mudcrabs. The mudcrabs won."
- "They say Korir's so broke he's charging the snow rent."
- "Some Jarl lost a fortune on penny shares. I lost two septims on a cheese-wheel race. We're practically the same."
- "I heard the Jarls only rescue a town if it smells nice. Winterhold's doomed."

*Rivalries*
- "A Windhelm man and a Whiterun man argued over whose mead was worse. They were both right."
- "Riften folk say Whiterun is just a big farm with a tree. Whiterun folk say Riften is just a big puddle with thieves."
- "Somebody painted a skeever on the Jarl's banner. The Jarl says it's an improvement."
- "Two guards from rival holds met on the road and spent an hour bowing. Neither would go first."

*Everyday life*
- "There's a dog in Whiterun that only barks at tax collectors. Smartest dog in Skyrim."
- "A man in Dawnstar says he hasn't slept in a week. Neither has anyone near him."
- "I heard a mudcrab got into the Bannered Mare and nobody noticed for two days."
- "Somebody's selling dragon bones in Riften. They're chicken bones. Very large chickens."
- "They say the College in Winterhold blew up once. They say a lot about the College."
- "A travelling bard has learned two songs. He plays them both, all night, in turns."
- "My neighbour saw a ghost in Falkreath. Then again, everyone in Falkreath is half a ghost already."
- "The skeevers in Riften have formed a guild. They're better organised than the other one."

### D3. Market news with more flavor (hold news; same events, funnier wording)
Guideline: rewrite today's market news lines (about 56 in `RandomEvent`, plus `WhiterunEvent`, `PennyEvent`, `CheckStoryEvents`) in this tone, keeping the business name and direction clear, as Haelga's scandal already does. New examples:

*Whiterun*
- "Belethor announces a sale on 'gently used' sweetrolls. Belethor's General Goods dips."
- "Honningbrew's new batch is praised as 'almost drinkable'. Honningbrew Meadery climbs."
- "A Companion orders forty swords 'for training'. Warmaiden's surges."
- "Arcadia cures a dragon-shaped rash. Nobody asks how. Arcadia's Cauldron rises."
- "The Bannered Mare's bard learns a third song. Bookings soar."
- "A hunter leaves the Drunken Huntsman's sale with a bow and no arrows. Sales slip."

*Whiterun, more (used in the Whiterun Rumor Ticker, section 24)*
- Up: "Adrianne's new blades are so sharp they cut the price tags. Warmaiden's climbs." / "Every guard in Whiterun suddenly needs a new sword after a 'small incident' with a mudcrab. Warmaiden's rises." / "Belethor finds a crate of 'antiques' in his cellar. Nobody asks whose cellar. Belethor's General Goods climbs." / "A noble pays 300 gold for a spoon at Belethor's. Belethor's General Goods jumps." / "A bad batch of mead sends half the Drunken Huntsman's regulars to Arcadia. Arcadia's Cauldron climbs." / "Arcadia's new potion makes you smell of lavender for a week. Brides are buying it by the crate." / "Elrindir's arrows are found to fly straight. Customers are astonished. The Drunken Huntsman climbs." / "Anoriath gives a free lesson: 'point the sharp end away'. Bow sales double." / "Hulda waters the mead down less than usual. Word spreads fast. The Bannered Mare climbs." / "A giant knocks on the Bannered Mare's door asking for a room. Visitors flock to see the dent." / "Sabjorn's mead wins the tasting, after the judges' third, fourth and fifth tries. Shares surge." / "A bard writes a song about Honningbrew. It's mostly about the hangover. Sales rise anyway."
- Down: "A customer returns a Warmaiden's sword, still stuck in the mudcrab. Shares slip." / "Ulfberth spends a week arguing over invoices instead of forging. Warmaiden's dips." / "A customer discovers Belethor's 'dragon scale' is a painted plate. Shares slip." / "Belethor sells a guard his own stolen ring. The guard is not amused. Shares fall." / "A cure for baldness at Arcadia's grows hair on a customer's teeth. Arcadia's Cauldron dips." / "Arcadia's love potion works on the wrong person. A goat is very happy. Shares fall." / "Jenassa stares three customers out of the door. The Drunken Huntsman dips." / "The elves raise their prices 'for the arrows' feelings'. Customers walk. Shares fall." / "Saadia insists she's nobody in particular, loudly, all night. Guests leave early. The Bannered Mare dips." / "Mikael sings again. Bookings fall." / "A skeever is found in a Honningbrew vat. Sabjorn calls it 'extra body'. Shares fall." / "A taster describes Honningbrew's new mead as 'brave'. Sales drop."
- Whole town up: "A caravan from Cyrodiil arrives with more coin than sense. Every shop in Whiterun does well." / "The Gildergreen blossoms early. Whiterun's shopkeepers call it a good omen and raise their prices." / "A festival in Whiterun: free mead, music and spending. Every shop does well."
- Whole town down: "It rains for six days straight. Whiterun stays indoors and buys nothing." / "The Jarl announces a tax on doors. Nobody opens theirs. Whiterun's shops dip." / "A Battle-Born and a Gray-Mane trade insults in the market. Customers flee. Whiterun's shops slump." / "A dragon is seen over the tundra. The market empties for the day. Every Whiterun business falls."

*Solitude*
- "Radiant Raiment declares hats 'over'. Half the city buys something else to wear on its head. Radiant Raiment soars."
- "The Winking Skeever's mead is ruled 'technically not poison'. Shares wobble."
- "A Thalmor agent asks Angeline for 'something for nerves'. Angeline's Aromatics is suddenly very popular."
- "Fletcher's arrows are found to fly straight. Customers are astonished. Fletcher climbs."

*Windhelm*
- "Candlehearth Hall's hearth goes out for the first time in centuries. Someone forgot to feed it. Shares dip."
- "Niranye sells something nobody asked about, at a price nobody argued with. Niranye's Stall climbs."
- "The White Phial's keeper swears the shop is not cursed. Customers cautiously return."

*Riften*
- "Black-Briar Meadery denies all knowledge of anything. Shares rise anyway."
- "The Bee and Barb's new drink is called 'The Sting'. Nobody remembers drinking it. Sales soar."
- "A Pawned Prawn customer finds his own stolen sword for sale. He buys it back. Business is brisk."
- "Elgrim's Elixirs accidentally sells a potion of shouting. Riften is louder. Shares tumble."

*Markarth*
- "A Silver-Blood says 'please' to a waiter. The Silver-Blood Inn closes for the shock. Shares dip."
- "The Hag's Cure sells a remedy for nagging. Bothela says it doesn't work on her. Shares climb."
- "Endon's Silverworks makes a ring so fine a Thalmor admits it's pretty. Shares soar."

*Small towns*
- Morthal: "Moorside Inn's stew is declared 'mostly swamp'. Locals say that's the point. Shares hold."
- Dawnstar: "Windpeak Inn's guests report dreaming of profits. Bookings rise."
- Dawnstar: "Rustleif forges a pot so strong a giant tries to buy it. Rustleif's Smithy climbs."
- Falkreath: "Dead Man's Drink offers a discount for mourners. Business is grimly good."
- Winterhold: "Birna sells a 'genuine' Staff of Magnus. It's a broom. Birna's Oddments climbs anyway."

### D4. Follow-up comments (once a rumor's day has passed; came true / didn't)
Matched to whoever told it (the opener used), or to the Speech tier for plain rumors.
- Some drunk: "The drunk was right! Somebody buy that man another mead." / "Should've counted his meads before listening."
- The goat herder: "Turns out the goat herder knows more than goats." / "The goat herder was wrong. He's sticking to goats from now on."
- The cousin's friend's horse: "The horse was right. I'm asking the horse from now on." / "Never trust a horse's gossip."
- The man with one shoe: "The man with one shoe was right. Maybe I should lose a shoe." / "Never trust a man with one shoe."
- The bard: "The bard sang the true half of the song this time." / "Turned out to be the made-up half of the song."
- The village idiot: "The village idiot was right. I feel ill." / "The village idiot was wrong. Somehow that's a relief."
- Someone at the bar: "Whoever that was at the bar, he knew something." / "That fellow at the bar owes me a drink."
- The merchant who smelled of fish: "The fishy merchant was right. Smelled right, too." / "Should've known. Something smelled off about that one."
- The betting guards: "One of those guards just won his bet." / "Both guards lost that bet."
- Folk, quietly: "Folk were right to whisper." / "Folk should whisper less."
- The courier: "The courier was right, for once." / "That courier spilled more ale than truth."
- "Word is": "The word was right." / "So much for the word."
- The market talk: "The stalls were right." / "The stalls got that one wrong."
- The steward's servant: "The steward's servant knows his master." / "Never trust a steward's servant."
- Speech 65: "Right on schedule. You heard it here first." / "Well, that didn't happen. Don't tell anyone I told you."
- Speech 75: "The quiet buyer struck right on time." / "Whoever was buying lost their nerve."
- Speech 90, "I saw the order": "Told you. These eyes don't lie." / "Damn, I need my eyes checked!"
- Speech 90, "the steward told me": "The steward was right to the coin." / "Remind me never to trust that steward again."



## 26. Mod implementation status (added 12 Nov, 5:05 pm ET)
The design is being built into the mod in parts (a1 market engine, a2 small towns and ruin, a3 player stake,
b war, c talk and display, d in the world). Progress, decisions, the toolchain recipe and resume steps are in
`MOD_PROGRESS.md` inside the latest checkpoint zip (`WRE_checkpoint_<part>.zip`). Key decisions so far:
- The script's own trader decisions stay; the sim's new layers (reserves, panics, whales, foreign money,
  drift, high-risk towns, shock days) are added in an `ENGINE` section at the end of `WRE_Market.psc`.
- Stories now arrive 4 days after they are rolled (a queue in front of the old one-day `pend*` arrays).
- Citizens' foreign holdings are capped at three positions each (the sim has no cap).
- Part a1 is done (build `a1`); it still needs an in-game test.
- Part a2 is done (build `a2`, 12 Nov 5:10 pm ET): gambling Jarls bet only their own venture with the sim's loss
  weights and loss memory; gambling ruins freeze the town and wait for help; rescuers; the player's plea (new menus
  in the plugin, form IDs 0x8B7–0x8BE); penny players don't catch falling knives and flee collapses.
- Parts a3, b, c and the core of d are done (build `d`, 12 Nov 5:25 pm ET): city stocks WHIT…WINT with new caps and
  tiers; the war engine (treasuries, battles, sacks, treaties, indemnities, revanche, antagonism); the message queue
  and talk-based rumors with follow-ups and the Tavern Talk box; the outfit swap fix, guard stats removed, sack and
  treaty boxes, road skirmishes. New plugin forms: 0x8BF–0x8C7 city-stock menus, 0x8C8 portfolio/news submenu,
  0x8C9 Tavern Talk, 0x8CA ask the innkeeper. What's left (hold-themed gear needing verified item IDs, the battle
  map, real sieges, funnier market lines, war rumor categories) is listed under REMAINING WORK in MOD_PROGRESS.md.
- Trading matched to the sim (build `t`, 12 Nov 6:25 pm ET): Whiterun traders use the sim's once-a-day rule; planned
  big moves and penny spillover are off; penny stories and hold-wide shocks roll at the sim's rates in every hold;
  ruins are checked daily. Remaining differences are listed in MOD_PROGRESS.md.


- Hold-wide stories matched to the sim (build `hw5`, 12 Nov 8:15 pm ET): every hold-wide story moves the whole hold
  5%, up or down on a coin flip, with a matching good or bad headline (new partner headlines written for each, e.g.
  "The mist lifts and travelers return to Morthal."). They take 1 of a hold's story slots, about 1 story in 5 (Morthal
  had 2 of 5, Winterhold 3 of 5). One-sided shop stories were balanced: Morthal and Winterhold 2 good / 2 bad,
  Falkreath 2 / 2 (two good stories turned bad: Zaria's poison, a brawl at Dead Man's Drink); Dawnstar stays 3 / 1.
  Sim test (150 years): the mod's old sizes (up to ±10%, some holds bad-news only) gave Morthal 62 ruin days a year
  against the sim's 41, and Windhelm and Winterhold about 6 points less yearly growth. Sim option `hw` added.

## 27. Rallies (reverse panics) — designed and sim-tested 12 Nov, 10:15 pm ET; in the mod since build `s11b` (10:25 pm)
A rally is the mirror of a panic: a hold catches fire for a few days and a player who gets in early profits.
- Starts (not during a panic, a ruin freeze, a sack, or while owing reparations):
  - a weekly rise: Whiterun and Riften 4%, Windhelm 6%, Solitude and Markarth 7%, Falkreath 8%, Morthal, Dawnstar
    and Winterhold 12% (rest days between rallies: 5 / 7 / 7 / 8 / 13–16);
  - relief: 50% chance when a panic ends; good news: a won raid or siege, or a rescuer buying into a ruined town.
- During (4–8 days): the hold's shops drift up 1.6% a day; townsfolk put 5% of savings in, then 10% a day; the crowd
  follows even small buying; the Jarl's fund ramps toward 75% shares; outsiders are twice as likely to invest there.
  It ends at its end day, a 10% dip from the peak, or a panic.
- After: half the townsfolk sell a fifth of what they bought; a two-week cool-off gives back 90% of the climb in big
  cities (Morthal 130%, Dawnstar 120%, Falkreath and Winterhold 105%).
- To keep panics where they were, big-city panics now need a 6.5% weekly fall (small towns still 5%).
- Sim results (60 years): rallies about as often as panics in every hold (8–17 a year); buying the day after a rally
  starts and selling at its end earns +4.4% (69% of rallies), selling on the best day +7.9%; panics, ruins and yearly
  growth stay close to before. Settings: unified/rally_settings_final.txt (switch `rally`, default off).


## 28. Sim and mod parity (12 Nov, 10:25 pm ET, build `s11b`)
- Stories: the mod now picks them like the sim (1 in 5 hold-wide ±5%; otherwise any non-penny shop −15/−12/+12/+15/+20%),
  keeping the written headline for that shop and direction when there is one, otherwise a general line.
- Penny stories hit the same day (not through the 4-day queue). Foreign holdings: up to 12 per citizen.
- Only the four gambling Jarls (Siddgeir, Korir, Skald, Idgrod) bet on penny ventures.
- Big-city panics need a 6.5% weekly fall; rallies are in (section 27).
- Left different on purpose: the mod allows any number of wars (the sim allows one per run); both now let holds fight
  again 60 days after a white peace. Mod-only by design: bubbles, rival shops picking up trade, the carriage company,
  road skirmishes, the player's own trades, city stocks and the plea.

## 29. War panics and treaties (12 Nov, 10:45 pm ET, build `s12b`)
- A war outbreak panics only the two warring holds and the holds that border them. Farther holds get a small wobble
  (a third as many traders sell) and no panic. Before, every hold panicked, so Whiterun crashed over wars it wasn't in.
- After a treaty, the two holds can't go to war again for 60 days (same as after a white peace). Before, Morthal and
  Dawnstar went back to war the day after their treaty.
- Sim (60 years, the mod's war rules): panics 15.8 → 15.2 a year per hold, panic days 150 → 145. Cool-offs of 14, 21 or
  28 days, flat or starting gently, made no real difference, so they stay at 14 days.
- Note: with no limit on wars, Whiterun is at war in about 9 of 10 sim years.


## 29b. Greedy rallies and cooldowns (12 Nov, 11:45 pm ET, build `s13b`)
- A rally's first day: townsfolk put 45% of their savings and a quarter of their purses in at once, and the Jarl's
  fund goes straight to 75% in shares; then 15% of savings and 5% of purses a day. Rallies now open about +8%.
- Each has its own cooldown: no new panic from a weekly fall for 7 days after a panic ends (wars and lost battles can
  still cause one), and no new rally for 7 days after a rally ends. A rally can still follow a panic, and a panic a rally.
- Sim (Whiterun, 60 years): best 3 days about +13% vs worst about −18% (was +10% vs −19%); panics about 17 a year
  (150 days, was 22 and 194); rallies about 14 a year, only 1 in 5 cut short by a panic (was 38%).

## 29c. Rival gains now in the sim too (12 Nov, 11:55 pm ET)
The mod's rival gains (a big-city shop's bad story lifts the same kind of shop in its rival big cities by half the drop,
max 15%) are now in the sim, matching the mod. Tested over 80 years: about 25–35 rival boosts a year per big city,
+5–7% each; yearly growth up 0–6 points (Riften most); panics, rallies, worst drops and best/worst days barely change.
Small towns neither give nor receive them; hold-wide news, shocks and panics don't trigger them.

## 30. OPEN QUESTION (mod only, not for the sim): NPCs trade on the same rumors as the player — noted 12 Nov, 11:20 pm
Idea: the "trickle" traders who act on upcoming stories (insiders: EngInsiders, 25% of a hold's traders in the last 1–2
days) should only trade on rumors at the player's own accuracy level, so the rumors the player hears and the ones
NPCs trade on are the same.
Questions to settle before building:
1. Accuracy source: the player's current Speech (so NPC rumor trading changes as the player levels), or the Speech at
   the time the rumor is made?
2. False rumors: if NPCs act on the same false rumors the player hears (false rate 40% → 3% by Speech), prices move on
   rumors that never come true, so a false rumor can partly fulfil itself for a day or two. Wanted?
3. Reach: do NPCs trade only as far ahead as the player's rumors reach (50: 1 day, 65: 2, 75: 3, 90: 4), or keep the
   current 1–2 days?
4. One shared rumor pool per hold and day (the rumors that exist, whether or not the player hears them), or only the
   rumors the player has actually been told?
5. Rally rumors ("close to boiling over"): should NPCs pile in early on those too?
6. Rumor follow-ups judge "came true" by the real outcome; with NPC trading on false rumors that outcome is partly
   caused by the rumor itself — fine?
Answers (12 Nov, 11:25 pm):
1. The player's CURRENT Speech sets the accuracy NPCs trade on (they get sharper as the player levels).
2. A rumor that turns out false: the course reverses — NPCs who traded on it unwind (sell back / buy back) once its day
   passes without the event, so prices return.
3. Keep NPC trading 1–2 days ahead for now (still an open question).
4. Only rumors the player has actually heard drive NPC rumor trading.
5. Rally rumors: to discuss — the system must benefit a player trader (proposal in chat 11:25 pm: NPCs start the day after
   the player hears it, their buying can't on its own set off a rally, and false ones unwind).
6. Follow-ups: judged as in point 2 (a false rumor's trades are unwound, so it reads as false).
Rally rumors (12 Nov, 11:30 pm): agreed — Speech 65 gets a vague hint ("folk are restless"); the player is always first
(NPCs who heard the same rumor start the day after); NPC rumor buying is a small nudge (about +1–2%); buying on a rumor
never counts toward the weekly rise that starts a rally; a false rumor unwinds AND adds an artificial drop proportional to
the rumor's value, spread over a random 5–15 days (size factor to settle). Open: how rallies become knowable a day ahead
(see chat 11:30 pm: decide rallies one day ahead; rise-triggered ones start the day after the rise is seen).
Rally rumors' knowledge (12 Nov, 11:35 pm): rumors may only know about rallies in ways that don't change how markets work:
good-news rallies (already known the day before), relief rallies (tomorrow's panic-end and relief rolls made one day
early with the same chances), weekly-rise rallies (a forecast from the hold's distance to its trigger + tomorrow's
planned stories; Speech decides how confident a forecast must be). No delay to rallies, no change to their triggers.
Rally rumor design (12 Nov, 11:40 pm, after a sim forecast check: rise-rallies can't be predicted reliably — near the
trigger is right only 29–43% of the time, and a 93–97%-true forecast would fire about once a decade per hold):
- Relief and good-news rallies (about half) are known a day ahead: Speech 75 "the town's close to boiling over",
  Speech 90 "they'll pile in tomorrow"; true/false at the usual Speech rates.
- Weekly-rise rallies: only a vague low-Speech hint ("folk are restless in [hold]") when the hold is within ~1–2% of its
  trigger; honestly right about a third of the time. Not a high-Speech tip.
- DECIDED (11:45 pm): the false-rumor move is the FULL rumored move, spread over a random 5–15 days, for ALL false rumors
  the player heard (shop stories, hold direction, rallies). A false good rumor (e.g. "+20% Warmaiden's") drops that shop
  20%; assumed mirror for a false bad rumor (it rises by the rumored amount) — confirm when building.

- **13 Nov, 11:55 am ET:** reach decided: keep 1–2 days. The user then put the whole feature ON HOLD: don't build it; it stays an open question. Still undecided: whether a false bad rumour mirrors a false good one.

## 31. News tone and war news (decided 13 Nov, 12:05 am ET; lines not written yet)
- Market news: about 70% light-hearted, 30% serious/immersive flavor (e.g. a dragon sighting can be either). Penny
  stories mostly light; rally and panic lines light.
- Rivalry before a war (insults, tariffs, poaching, caravans, troops): half silly, half serious. Ultimatums are serious.
- War news: longer, more dramatic and flavorful (4–6 sentences), with visible bias by hold: the winner's hold tells a
  battle as heroic, the loser's hold as barbarity and cruelty; each hold's lines use its own leaders, places and pride.
- Breaking news (shown in every hold, and also the first time the player enters any city after it happens): a war being
  declared, a city sacked, a peace treaty (treaty or white peace).
- Battle news and between-battle war news (preparations, skirmishes, raids, sieges, truce talk): only in the two
  warring holds, each with its own biased version. Nothing in holds not at war.
- Defaults proposed (not yet confirmed): the pop-up shows the bold headline + first sentence, the full story in the
  Market News menu; during a war, market news in the warring holds turns serious too; war rumors are serious.
- (12:10 am) Every war pop-up ends with "(Full story in Market News.)". Breaking news carries a slight factional bias in
  every hold: Imperial-side holds frame it the Empire's way, Stormcloak-side holds the Stormcloak way (much milder than
  the warring holds' own versions).
- Example lines: chat 12 Nov 11:59 pm and 13 Nov 12:04 am (Anga's Mill raid from Whiterun's and Windhelm's side; WAR
  breaking news; treaty from both sides).


## 32. News rewrite: plan and progress (started 13 Nov, 12:15 am ET)
Design (sections 31 and this one): war news follows the war's state, with bias by hold.
- War stages, from each side's view: even (control gap 0–1) / gaining ground (2) / at the gates (3+, the losing hold is
  contested and a siege is next) / exhausted (long gap since the last battle, truce near).
- Allies: own lines in the ally's hold, the side it joins, and the enemy.
- Revanche: (1) brooding in the beaten hold from a week after the peace; (2) hints in higher-Speech rumors in both
  holds; (3) the counterattack is breaking news everywhere, told as triumph by the attacker and treachery by the
  defender.
- Breaking news (every hold + first city entered afterwards): war declared, city sacked, peace (treaty or white peace),
  counterattack; slight Imperial or Stormcloak lean in each hold, strong bias in the two warring holds.
- Battle and between-battle news: only in the two warring holds. Pop-ups end "(Full story in Market News.)".
Method (efficiency):
- All text lives in one data file, exchange/news_text.py. A generator (patches/news_gen.py) writes the Papyrus
  picker functions, so lines can be edited later in one place.
- War stories are assembled from parts: headline (type x result) + opening (type x outcome) + local color (hold x mood)
  + stage sentence (stage x side) + market closing. About 120 pieces give thousands of combinations.
- Market news: reuse Appendix D3 and the Whiterun ticker's funny lines; write the serious ~30% and fill the gaps per
  shop and direction. Rivalry: half silly, half serious.
Steps (resume from the first unchecked one; each saves news_text.py):
- [x] n1 war parts (headlines, openings, stages, after-siege lines, closings)
- [x] n2 local color for all 9 holds (proud / bitter / dread / triumph)
- [x] n3 breaking news (Imperial / Stormcloak lean + warring sides), allies, revanche, refugees
- [x] n4 market lines: generic pool, every shop's own lines, hold-wide lines, antagonism, rally/panic/cool-off
- [x] n5 samples shown; tone, grammar and logic approved through several rounds (see 32a)
- [x] n6 generator + build: builds/WhiterunExchange_n6b.zip (engVersion 14)
- [x] n7 checkpoint + handoff update

### 32a. Where the news rewrite stands (updated 12:50 am ET, 13 Nov)
All the text is written and approved by review; nothing is in the mod yet. Latest checkpoint: checkpoints/WRE_checkpoint_n5f.zip
(news_text.py, sample scripts, sample files). Previous handoff copy: checkpoints/handoff_before_32c.md.

**Files**
- exchange/news_text.py: every news line, with the rules in its header comments. Old version: checkpoints/news_text_v1.py.
- Sample builders in patches/: news_samples.py (war, breaking, allies, refugees) -> News_Tone_Samples.txt;
  news_samples_peace.py (generic market lines, rally/panic, antagonism) -> Peace_News_Samples.txt;
  news_samples_shops.py (every shop's own lines, hold-wide lines) -> Shop_News_Samples.txt.

**What news_text.py holds**
- War stories, assembled as HEAD + OPEN + STAGE (or AFTER) + COLOR + CLOSE.
- Breaking news (BREAK): declare, sack, treaty, white peace, counter. Each has a version for us, them, each side's
  allies, and neutral holds leaning Imperial, Stormcloak or neither (FACTION map).
- ALLY and REVANCHE (brooding, gloating, low and high Speech hints).
- REFUGEE: 3 good, 3 bad.
- MARKET: the generic shop pool. Up and down, 8 light + 4 serious each, plus serious wartime lines.
- SHOP: each of the 43 non-penny shops has its own up and down lines. HONNING_DOWN depends on who owns Honningbrew.
- HOLD: hold-wide good/bad pairs.
- ANTAG: the six EngAntagAct acts.
- RALLY, PANIC, COOL.

**Rules decided with the user (n6 must enforce them)**
1. Tone.
   - Peacetime market news is about 70% light and 30% serious.
   - During a war, market news in the two warring holds is serious.
   - War stories are dramatic, with no jokes.
   - Antagonism insults, tolls, poaching and raids are 50/50 silly or serious. Troops on the border and ultimatums are
     always serious.
2. Logic.
   - "held" only happens when the enemy is at our gates; "failed" only when we are at theirs.
   - COLOR mood: a win is "triumph" if we are at their gates, otherwise "proud". A loss is "dread" if they are at ours,
     otherwise "bitter".
   - After "held" or "failed", the story uses AFTER instead of STAGE.
3. Where news shows.
   - Breaking news shows in every hold, and again on the first city entered afterwards. Each hold sees its own slant.
   - Battle, between-battle and refugee stories show only in the warring holds (refugees also in neighbouring holds).
   - Allies' lines show in the ally's hold, the side it joins, and the enemy.
4. Pop-ups.
   - Short stories (220 characters or less) pop up whole.
   - Long stories pop up as the headline plus the first sentence, plus the second sentence if the first is under 90
     characters.
   - War pop-ups end "(Full story in Market News.)". The full story goes in the Market News menu.
5. Closing lines must match the real market.
   - EngNewDay snapshots each city's CityStockPrice. At the very end of EngDay (nothing moves prices after it), the
     closing sentence is chosen from the real move: surge (+5% or more), up, flat (within 1%), down, slump (-5% or
     worse). {M} is the actual size of the move.
   - If the news was good and the market fell, or bad and it rose, a CONTRARY line is used instead.
   - This applies to war, hold-wide/refugee and breaking stories.
   - Shop stories state no price. Their own 12-20% move outweighs a normal day's trading, so "sales are down" is always
     true.
6. Refugees.
   - Work exactly like a hold-wide event: +5% or -5% (50/50) on every shop in the hold, via HoldStory.
   - During a war, a hold-wide story in a warring hold or a neighbouring hold uses refugee text instead.
   - Same odds and size as the story it replaces, so the sim is unchanged.
7. Shop stories.
   - Half the time the shop's own SHOP line is used, otherwise a line from the generic MARKET pool.
   - Mines and the lumber mill (29, 39, 40, 46) use only their own lines.
   - Generic lines must fit any shop type.
   - No line uses "{S}'s", because shop names like Warmaiden's would read "Warmaiden's's". The generator capitalises
     headlines.
8. No news text changes the market. All new text replaces existing stories in the same slots with the same effects.
   No sim change.

**n6 checklist (build)**
- [ ] patches/news_gen.py:
  - reads news_text.py and writes Papyrus picker functions into the ENGINE section of the template;
  - replaces StoryText's lines with SHOP and HoldStory's texts with HOLD;
  - Papyrus array limit is 128.
- [ ] Hook the stories in:
  - battles (EngBattleEffects / EngBattleDay), war stage (from the control gap), allies, revanche;
  - breaking news: declare, sack, treaty, counter;
  - refugee swap in SimStory;
  - antagonism texts in EngAntagAct.
- [ ] End-of-day closing:
  - store a per-hold pending story;
  - finish it at the end of EngDay using the dayOpen snapshot.
- [ ] Breaking news shown on first city entry (a per-hold "seen" flag).
- [ ] Bump engVersion and chain EngUpgrade (initialise the new arrays).
- [ ] build.sh with a new tag (never reuse one), then compile, review, checkpoint, update the handoff.

### 32b. Built: n6b (13 Nov, 12:59 am ET)
- **Files.**
  - patches/news_gen.py writes the NEWS_GEN block at the end of the template. The block is patches/news_engine.psc
    (hand-written) plus 23 picker functions generated from exchange/news_text.py.
  - patches/news_hooks.py wires it in. It is already applied and refuses to run twice. The template before the hooks
    is checkpoints/WRE_Market.before_news.psc.
  - To edit text: change news_text.py, run news_gen.py, then build.sh with a new tag.
- **Posting format.** A story is posted as "@d|Headline|Body".
  - d = 0 plain, 1 good, 2 bad, 3 neutral; 5-8 are the same for war stories.
  - PostNews sends marked text to NwDefer, which pops it up now. Stories marked good, bad or neutral are filed after
    BubbleDay with the real-move closing (NwFinish); nwOpen is snapshot in EngNewDay. Up to 48 can wait at once.
- **Hooks.**
  - EngStartWar, EngBattleNews, EngSackNews, the EngSettle white peace, EngTreaty (terms go in the full story) and the
    EngRevanche counterattack now go through NwBreaking or NwBattle.
  - Allies join through NwAllyJoin.
  - EngAntagAct goes through NwAntagPost.
  - SimStory: the hold-wide branch goes through NwHoldStory (refugees during a war); the shop branch through
    NwShopStory.
  - Rally start, cool-off and EngPanic have their own lines.
  - CollectRumors: "Tomorrow's talk" goes through NwPlain, and revanche hints come from NwRevRumor.
  - UpdateHere calls NwArrival (breaking news on the next city entered, kept for 10 days).
  - The news menu stops at about 2400 characters.
  - NwWarDay: 12% a day there is a between-battle story; the beaten hold broods weekly after a sacking treaty.
- **Jarls.** Names come from JarlRef plus JobJarlFaction (the rival claimant once installed), via GetDisplayName.
- **Skyrim's case-blind string cache.** The generator warns when two fragments differ only in case. I fixed "The Walls
  of"/"the walls of" and the Jarl fallback. The "The "/"THE " and "MARKET NEWS"/"Market news" warnings were already
  in the script before this change.
- **Not tested in game** (there is no Papyrus VM here). Check:
  - battle pop-ups in both warring holds;
  - breaking news on entering a city;
  - Market News closings matching the board;
  - refugee stories during a war;
  - antagonism, rally and panic lines;
  - Jarl names.

## 33. Exchange Ticker power (built 13 Nov, 1:15 am ET, build `k1c`)
The user asked for a lesser power that looks like the Whiterun ticker. They chose:
- two separate powers (the Exchange trading power is unchanged);
- 30 days, with lifetime profit and percent gain;
- news only about the player's own stocks (all other news stays in Market News);
- outside a city, the whole portfolio.
The preview was approved (exchange/previews/ticker_city.png and ticker_outside.png).

**In a city**
- City panel: the ticker and index, today's change, the 30-day change, a RALLY / PANIC / COOLING OFF badge, and a 30-day
  line with guides at 100 and 90.
- Shares panel: a table sorted by value, up to 5 rows then "and N more", plus totals. A 30-day line of what the shares
  now held were worth. A lifetime box: profit and percent, profit taken, and gain on shares still held.
- News panel: the latest own story for each owned business, newest first, up to 4, with "today" / "N days ago".

**Outside a city**
- Every holding, up to 8 rows, with a Hold column and a total.
- A line of all shares' worth.
- Lifetime across every hold, with best and worst hold.
- News on all shares.

**How it is built**
- The screen file is exchange/make_ticker_swf.py. It is a display list (B box, H rule, L line chart, T text) and
  shares its assembler with the chart.
- Layout and data are in patches/ticker_engine.psc. patches/ticker_hooks.py replaces the TICKER block and applies the
  hooks once.
- Records: MGEF 0x8CB and SPEL 0x8CC (given with the Charts power); WRE_TickerEffect; engVersion 15.
- Lifetime tracking:
  - tkCost: gold ever put in. Older saves start from the current holdings, so their percent runs high.
  - tkCityBank: profit from selling city shares.
  - Shop stories are now posted as "@4|b|Headline|Body", so bzNews keeps the latest one per business.
- The screen's drawing functions were tested in Ruffle with sample calls (exchange/previews/ticker_render_test.png).
  The Papyrus layout itself can only run in game.
- To check in game:
  - the power appears;
  - the screen opens and closes with any key or click;
  - the numbers match the Portfolio;
  - the outside-a-city view;
  - news shows after a shop story about an owned business.

### 33b. War next door (13 Nov, 2:43 am ET, build `k2b`)
- When a war's outbreak panics a neighbouring hold (EngOutbreak, a hold that borders a warring hold but isn't at war),
  that hold gets its own breaking news (BORDER in news_text.py; NwBorderWar), for example
  "{X} Wages War on Our Border!". It tells the player the drop comes from being next to the war.
- The pop-up shows at once if the player is in that city. Otherwise it is kept for that city only (nwBord) and shown
  on the next visit within 10 days. Other breaking news does not clear it.
- The full story goes to Market News with the day's real-move closing.
- Outbreak panics (in the warring holds and their neighbours) no longer post the light panic lines (nwWarPanic flag).

## 34. Player tests in the sim (13 Nov, 1:16-2:42 am ET; sim only, nothing changed in the mod)
**Sim change.**
- unisim.py has a new option `player=` (default None). It is a callable run at the end of each day.
- It sees: price, base, hist, KS/NP, imp (trades move prices), ral, mood, today's stories, and the story queue
  (`soon`, for rumors).
- The backup from before the change is unisim_before_player.py. Default runs are unchanged.

**The 500-gold Whiterun challenge** (challenge.py, challenge_many.py)
- Setup: days 31-60, Whiterun shops only. Buying pays the board price share by share, and each share moves the price.
  Selling gets 97%.
- What the player knows: the board, today's stories, rally/panic state, and tavern rumors. Speech 50 hears tomorrow's
  story; Speech 90-100 hears up to 4 days ahead, as the mod's rumor reach does.
- Chosen strategy:
  - all-in on a tipped good-news story, sold the day it hits;
  - sell before tipped bad news;
  - buy bargains below 88% of normal value, sell them at 98%;
  - don't chase rallies (that lost money).
- Official month (seed 1113): 523 gold at both Speech levels (buy-and-hold: 460). It was a bad draw: 14 panic days and
  only two hold-wide stories.
- 200 months (seeds 2001-2200):

| | Median | Mean | 1 in 10 bad | 1 in 10 good | Best | Lost money |
|---|---|---|---|---|---|---|
| Speech 50 | 614 | 647 | 500 | 827 | 1,258 | 2% of months |
| Speech 100 | 643 | 674 | 500 | 876 | 1,634 | 6% of months |
| Buy and hold | 504 | 509 | 427 | 594 | 838 | 48% of months |

- Speech 100 beats Speech 50 in 55% of months and ties in 18%. The news strategy beats buy-and-hold in 90%.
- Balance note: if +23-29% a month for an informed trader feels too easy, either cut Speech 90's reach to 3 days or
  start insider buying earlier.

**Player "whale play"**: a lump into one Whiterun shop (whale_play.py, 60 months x 6 shops).

| Gold in | Price pushed up | Sold next day | After 7 days | After 30 days |
|---|---|---|---|---|
| 1,000 | +2% | -0.4% | -5% | -6% |
| 5,000 | +11% | +0.9% | -8% | -11% |
| 15,000 (the cap) | +32% | -0.9% | -12% | -22% |
| 30,000 (cap with a home) | +60% | -2.3% | -15% | -31% |

- A big buy raises the chance of a rally from 23% to 39% (at 15,000) and 46% (at 30,000), but it still doesn't pay.
- A round trip costs exactly the 3% selling fee, so a pump-and-dump can't be farmed. Size alone is worth nothing;
  information is.

**The Jarl investing in ONE business the player holds** (jarl_invest.py; the user's question, not a built feature)
- Modelled the mod's way (EngInvest): spread over 7 days, with each 100 gold raising the shop's normal value by 1%.
  The player holds 1,000 gold of the shop. Compared with the same month without the Jarl's money, the player's
  holding gains:

| Jarl puts in | 7 days | 30 days | 60 days |
|---|---|---|---|
| 1,000 | +3% | +7% | +8% |
| 2,500 | +10% | +19% | +22% |
| 5,000 | +19% | +39% | +49% |
| 10,000 | +29% | +87% | +119% |
| 20,000 | +56% | +243% | +364% |

- Gains keep growing for weeks, because the normal-value raise compounds when it all lands on one shop.
- OPEN, if this becomes a feature (e.g. a Jarl's favour): cap the normal-value raise per shop (say +25%), cap the
  amount (a few thousand gold), or keep most of the money spread across the hold. Any of these keeps the bonus in the
  +10-25% range.

### 33c. Buying counts its own price rise against the cap (13 Nov, 11:41 am ET, build `k3a`)
- The problem: Buy used to fit shares as room / pre-trade price. The player's own buying lifts the price, and the cap
  counts market value, so the stake went over the cap. EnforceCaps (checked every game hour) then trimmed it back at
  cost.
  - Example: Warmaiden's at 120. Buying 125 shares cost 15,852 and took the price to 133.6. It was trimmed to 111
    shares, refunding 1,775, so about 14,080 gold actually stayed in.
- The fix (user's choice): FitUnderCap(b, most) finds the largest purchase that still fits under the cap at the
  post-trade price. It checks CityHoldings, ticker included, with price and owned set temporarily.
  - Warmaiden's now offers 113 shares for 14,256 gold, worth 14,953 afterwards, with no trim.
- Patch: patches/cap_fit.py (applied once). City-share buys don't move prices, so they were never affected.
- Notes for Nerds: the "Going over the cap" row now says gains over the cap are trimmed at cost, and that a home
  doubles the cap.
- The brief welcome note gained a sentence on going over the cap. It is still text only, not in the mod. Building it
  as two pop-ups on the first Dragonsreach visit has been offered.
- Sim: two_agents.py now has the hourly cap trim, cap-aware buying for the Notes for Nerds trader, a start-gold
  argument and Speech levels.
  - 2,000 gold, typical 90-day result at Speech 25 / 50 / 75 / 100: brief note +0 / +34 / +66 / +77%; Notes for Nerds
    +35 / +83 / +154 / +158%.
  - The cap trim cost something in 4-6% of runs.

## 35. Welcome note in game, sim buy rule, handoff refresh (13 Nov, 11:51 am ET, build `k4a`)
- **Welcome note** (patches/welcome_note.py): ShowWelcomeNote() shows two Debug.MessageBox pages. It's called from
  UpdateHere the first time the player is in Dragonsreach (PalaceCity == 0), and the welcomeShown flag means it's shown
  once. Existing saves also see it once, on their next Dragonsreach visit.
  Text:
  - **Page 1:** shares in every city; the Exchange power where you're Thane; single shops or the whole-city ticker;
    selling gets 97%; dividends of about 2.5% a week (none on city shares); perks for big stakes; caps of 15,000 /
    7,500, doubled by a home; going over the cap means the extra shares are bought back at cost.
  - **Page 2:** news moves prices (full stories in Market News; the "up to 20% a day" sentence was removed in `k4b`); rumours by Speech; rallies and
    panics; war hurts both sides and their neighbours, and sacks; the Ticker and Charts powers.
- **Sim buying rule** (`unified/two_agents.py`): the trader's buy now stops when the stake would exceed the cap at the
  post-trade price, matching the mod's FitUnderCap. The old rule can be used with `NEWBUY=0`.
  - Test: 40 starts, 90 days, 2,000 gold, Speech 75/100. Typical results are identical. Only 2–7 of 40 runs per
    group changed (the ones near a cap). The Notes for Nerds trader's best runs were unchanged; the brief-note
    trader's best runs came out about 12% lower, which is within what luck explains for a best-of-40.
- **Results to remember** (two traders, mod rules, 30-gold carriages; A = brief note, B = Notes for Nerds):

| Start | 90 days, Speech | A typical | B typical | A best | B best |
| --- | --- | --- | --- | --- | --- |
| 500 | 25 | +0% | +0% | +16% | +145% |
| 500 | 50 | +23% | +28% | +407% | +344% |
| 500 | 75 | +42% | +74% | +1,363% | +1,108% |
| 500 | 100 | +54% | +68% | +903% | +1,504% |
| 2,000 | 25 | +0% | +35% | +14% | +209% |
| 2,000 | 50 | +34% | +83% | +300% | +518% |
| 2,000 | 75 | +66% | +154% | +649% | +641% |
| 2,000 | 100 | +77% | +158% | +736% | +1,276% |

  - Penny-stock jumps: after a +45% or bigger jump, the price is about −1% the next day, −9% after 3 days and −12%
    after 7, so selling into the jump is right.
  - The earlier challenge and whale tests used NPC-strength player impact (0.004, twice the mod's 0.002), so they were
    slightly pessimistic. two_agents.py uses the mod's rules.

### 35a. Welcome note rewritten as three pages (13 Nov, 3:50 pm ET, build `k4c`)
Approved by the user; replaces the two-page text above. Edited directly in ShowWelcomeNote in the template.
- **Page 1, Shares:** buying and selling (Exchange power where Thane, shop or city ticker, 97% on selling); dividends
  (about 2.5% a week, none on city shares); perks (shop: discounts, better stock, inn rooms, owner dresses better;
  city: guard upgrades, small bounties overlooked, guards fight beside you); limits (15,000 / 7,500, doubled by a
  home, extra shares bought back at cost).
- **Page 2, News and rumours:** news moves shops and holds, Market News has full stories and heard rumours; rumours
  from inn chats, the innkeeper at Speech 30+, shopkeepers; better Speech sees further and is truer; follow-ups;
  watch the charts for creep before news; rallies and panics.
- **Page 3, Towns, Jarls and war:** small towns swing hard, penny stocks; gambling Jarls, ruin and freeze, rescue,
  the player's help and plea; war, sacks, breaking news; the Ticker and Charts powers.
- The exact text is in the script (and was shown in the chat at 3:45 pm).

### 35b. Crime and corruption as separate abilities (13 Nov, 4:00 pm ET, build `k4d`)
- The user saw "Crime Rampant" and "Corruption Rampant" in Active Effects with identical descriptions in a ruined
  hold. Both were effects inside one ability (City Status, 0x886), and the menu appears to show one shared text for
  every effect of the same ability.
- Fix: each now has its own ability: WRE_CityCrime (SPEL 0x8CD) and WRE_CityCorruption (SPEL 0x8CE), with the same
  conditions as before. City Status keeps Steady, Opulent, Protected and the grim colour effect. UpdateHere adds the
  two new abilities if missing (existing saves get them on the next city entry). NEXT_ID is now 0x8CF.
- Check in game: in a ruined and a lean hold, each effect shows its own description.

### 35c. Hourly disease in a ruined city (13 Nov, 4:05 pm ET, build `k4e`)
- Before: arriving in a ruined city always gave one of the six common diseases the player didn't have (only 100
  Resist Disease prevented it), so the player could stack several.
- Now: one disease at a time. If the player already has any of the six, or Sanguinare Vampiris, nothing is given
  (PlayerIsSick). Arriving still gives one for sure; while the player stays inside the ruined city (CityOfPlayer,
  interiors included), each game hour has a 25% chance, scaled down by Resist Disease (50 resist = 12.5%), via
  HourlyDisease from OnUpdateGameTime. Diseases from other mods aren't detected.
- The Crime Rampant description mentions it. 25% is a default the user didn't set; easy to change.
- Check in game: cured in a ruined city, then wait a few hours; with a disease, waiting gives no second one.

## 36. Mod page mock-up (13 Nov, 4:35–4:55 pm ET)
- A Nexus-style mod page, just for viewing (no downloads, posts, endorsements or stats):
  https://claude.ai/artifact/9FtnHDQ4XPAh6ebRTGF5yf (private until shared). Source: `modpage/index.html` plus `modpage/images/`.
  To change it, edit the file and republish it to the same artifact (publish_files with the slug and the latest version).
- Choices made by the user:
  - name **The Skyrim Exchange** (files keep the WhiterunExchange names); version **0.9.0**, marked **Alpha** (was Beta at
    first); "Created by" is still the placeholder "Your name";
  - images: Ticker in a city, Ticker outside a city, and a Bannered Mare scene (`previews/mock_tavern.py` ->
    `tavern_talk.png`: a Speech-75 rumour from Hulda, Mikael's follow-up, a shop news line), which replaced the
    notification-size image as more interesting to players.
    Since 5:05 pm the messages sit on the user's in-game screenshot of the Bannered Mare
    (`previews/bannered_mare_screenshot.jpg`), with a soft dark shade behind the text; the drawn-scene version
    is what `mock_tavern.py` makes. The bubble images
    and the older Charts and table previews were removed. Bubbles are only mentioned in the full feature list;
  - a player-friendly, enticing description with the full feature list in a dropdown.
- Layout: header (title, Alpha badge, version, dates, author, file size); tabs **Description / Images / Compatibility**;
  sidebar (tags, file info, works well with the user's other mods).
  - Description tab: thumbnails with a lightbox; Requirements (SKSE64, Address Library, SPID, powerofthree's Papyrus
    Extender; Skyrim.esm only; built for 1.6.1170), Changelog and Credits dropdowns; an opening scene (Nazeem, Belethor,
    Olfrid, the Bannered Mare); a **143 traders** highlight with the six styles and real examples; "Why you'll keep
    checking the market"; the full feature list; Installation; Known issues; and a "Help shape the Exchange" box asking
    alpha players to report bugs.
  - Compatibility tab: no vanilla records changed, so no patches; fine with NPC replacers, NPC-killing mods, Survival
    and disease mods, the user's mods; may conflict with outfit/NPC overhauls, carriage mods (drivers found by vanilla
    name), Civil War/Jarl overhauls, Thane mods, barter/economy mods, script-heavy load orders. Based on the code, not tests.
- Trader count used on the page (from exchange_data.py): 143 named NPCs = 30 Whiterun + 93 other cities (Solitude 16,
  Windhelm 15, Riften 15, Markarth 15, Morthal 9, Dawnstar 9, Falkreath 8, Winterhold 6) + 13 penny-only outsiders +
  7 small-town Jarls and rival claimants (only the sitting four of Siddgeir, Korir, Skald, Idgrod gamble). 33 of the
  city traders also trade penny stocks. Styles across the 123 city traders: loyal 47, value 26, spite 18, momentum 14,
  omens 12, show-off 6. Plus one Jarl fund per hold (9), run by whoever sits in the palace.
- Unchecked guesses on the page: tags, "safe to add mid-playthrough", the author name.

## 37. Well Fed Swiftness updates (13 Nov, 3:53–4:20 pm ET; not part of the Exchange)
Source and the built mod are in `wfs/` in exchange_handoff.zip. Built with the same Papyrus compiler; the extra
header stubs it needs (Weather, Quest.IsStarting/IsStopped, Alias.RegisterForSleep, Actor.GetVoiceRecoveryTime,
Actor.GetBaseActorValue, Game.IncrementSkill) were added to a copy of the headers in /tmp and are not saved.
- Survival hunger, cold and fatigue build at 75% speed, or 100%, chosen with the new **Survival Needs** lesser power
  (SPEL 0x81B, effect 0x81A with WFS_NeedRateEffect, menu MESG 0x81C; the power is added on load by
  WFS_AbilityRefresh). The setting lives in WFS_FollowerHitController (GetRate, default 0.75). Survival globals:
  hunger 0x81A, cold 0x81B, exhaustion 0x816, enabled 0x826 in ccQDRSSE001-SurvivalMode.esl.
- Shout Ready's tired thought scales with the rate while Survival is on (75%: about 27 hours awake, repeats about 11).
- Head Start pays 2,500 gold (was 2,000).
- 13 Nov, 5:00 pm: the two Ticker previews were re-rendered in Barlow Semi Condensed (closer to Skyrim's own font than
  DejaVu) by `exchange/previews/mock_ticker.py` (font files in `previews/fonts/`; old version `mock_ticker_dejavu.py`).
  Only the previews changed; in game the Ticker already uses Skyrim's $EverywhereFont.

## 38. In-game testing with the user (started 13 Nov, 5:10 pm ET, build `k4f`)
- Testing goes 5 items at a time; the user reports pass/fail. New test tools go into one lesser power,
  **Exchange Test Kit** (MGEF 0x8CF, SPEL 0x8D0, MESG 0x8D1, script WRE_TestKitEffect -> WRE_Market.OpenTestKit;
  given with the Charts power in GiveChartPower). NEXT_ID 0x8D2. Add options to its menu (max 10 buttons) for later batches.
- Menu now: show the welcome note again; good / bad news for a shop here (TestShopStory: the shop the player owns most
  of in this city, else a random one; moved 15% through Move(), posted "@4|b|..." via NwShopStory); cancel.
- Batch 1: welcome note, Exchange Ticker, shop news (pop-up, Market News, Ticker news), cap fit, ruined-city effects
  (crime/corruption split, arrival and hourly disease). Results (5:57 pm): all passed except welcome page 1 cut off.

### 38a. Build `k4g` (13 Nov, 6:05 pm ET), from batch 1 feedback (wording approved by the user before building)
- **Welcome note as menus:** three MESG pages (0x8D2-0x8D4, WRE_WelcomeMsg1-3; text in make_plugin.py WELCOME_PAGES).
  Page 1 has Ok; pages 2-3 have Back and Ok (Ok = next page, closes after page 3). Page 1 shortened to about 700
  characters; page 3 trimmed and given the seized-shares note ("A sack can be dire."). MESG text avoids the percent
  sign ("97 percent") because message boxes may treat % as a format code.
- **Speech progress:** CheckSpeechTier (from UpdateHere, every few seconds) compares base Speechcraft with the last
  value; on each rise it queues "Speech N: <flavour> X more and <next tier goal>", or a reach line when a tier
  (25, 30 innkeeper, 50, 65, 75, 90) is crossed, or a top line at 90+.
- **Gambling ruin = breaking news** in every hold (NwRuinBreaking, called at the end of EngGamblingRuin): elsewhere
  "<Town> Is Ruined! - <Jarl> bet the hold's treasury on the <venture> and lost...", in the town "Our Jarl Has
  Gambled Us Into Ruin - ...". Uses the same nwBrk breaking-news store as war news.
- **Seized shares:** EngSeizeCheck (daily, after EngWarDay): when wContested (control gap 3+, siege next) is a city
  where the player holds anything, seized[c] = true and a message box explains. SeizedBlocks(c) stops Buy, Sell,
  CityBuy and CitySell there; EnforceCaps skips seized cities. Released (with a message) when the war ends or the city
  is no longer in it. EngSack calls EngSackPlayer first: half the player's shop shares and city stock there are
  removed (paid stays on the books, so the loss shows in lifetime profit), with a message giving the gold lost.
  Decided: buying is blocked too; release only when the war ends.
- **Test Gold power** (MGEF 0x8D5, SPEL 0x8D6, MESG 0x8D7, WRE_TestGoldEffect): add 40,000 / remove up to 40,000.
- NEXT_ID 0x8D8. headers/Actor.psc gained GetBaseActorValue. Mod page feature list updated to match.
- Not tested in game yet: everything in k4g.

### 38b. Batch 2 results and build `k4h` (13 Nov, 7:15 pm ET)
- Batch 2: welcome menus OK, Test Gold OK; Speech progress to test later (open); tavern rumours led to two fixes;
  Exchange Charts not reported yet.
- **Speech 30 made clear:** chatting with regulars can give a rumour at any Speech; asking an innkeeper needs Speech 30
  (unchanged rules). Welcome page 2 now says "To ask an innkeeper for the latest, you need Speech 30."
- **Tavern Talk** (first inn visit) was 1,124 characters and ran off screen: now two pages (0x8C9 Ok, new 0x8D9
  Back / Ok, ShowTwoPages), with the Speech 30 rule spelled out and the tier list on page 2.
- **Market News** (a single Debug.MessageBox of up to 2,400 characters plus rumours) ran off screen: ShowNews now splits
  the news and the rumours heard here (EngRumorItems) into pages of about 620 characters (a blank line counts 60),
  with a small menu between pages (0x8D8 "Market News, page X of Y": Next page / Previous page / Close).
  Items over 700 characters are cut with "...". The Portfolio box is still one page (could need the same if long).
- NEXT_ID 0x8DA.

### 38c. Build `k4i` (13 Nov, 7:30 pm ET): the buy/sell menus fit on screen
- The user reported the trading menu (a shop's buy/sell box: about 11 lines of text plus 8 buttons) running off screen.
- Every trading box (43 shops + penny stocks, the 9 city stocks, the Private Carriage Co.) now has 3 lines of numbers and
  just **Buy / Sell / Back** (TRADE_BUTTONS). Choosing Buy or Sell opens a small amount menu: BUY SHARES (0x8DA:
  1 / 10 / 100 / As many as I can / Back) or SELL SHARES (0x8DB: 1 / 10 / 100 / All of them / Back), via
  AskBuyAmount / AskSellAmount. "As many as I can" asks for min(gold, room) / price; Buy still trims to the price climb
  and the cap. Yesterday's price and the cap wording were dropped from the box (the cap is in the welcome note).
- Shop box arguments are now: buy, sell, today %, week %, owned, worth, gold, room (BusinessMenu, CarriageCoMenu);
  city stock: buy, sell, owned, worth, gold, room.
- MESG text already used %% for a percent sign and that works in game, so "%%" is the safe way to show %.
- k4h was rebuilt by mistake under the same tag; the delivered k4h was restored from the copy and this build is k4i.
- NEXT_ID 0x8DC.

### 38d. Build `k4j` (13 Nov, 7:35 pm ET)
- A crash on entering the Bannered Mare (k4h/k4i) went away on a reload; the user thinks another mod or the save was to
  blame. No cause found; watch for it.
- Messages a little bigger: NoteScale 140 -> 150 (all of the mod's pop-ups share the HUD message area's scale).
- Test Kit menu gained: "Enemy at the gates here" and "Enemy takes this city (sack)" (TestEnemyAtGates: needs a war
  with the player's city, started with Test War Party; sets the control gap to 3 against the city, runs EngSeizeCheck;
  the sack version then plays a won siege the normal way: EngBattleNews, EngBattleEffects -> EngSack, EngEndWar,
  talks in 2 days) and "Gambling ruin news here" (NwRuinBreaking only; the town is not really ruined).
- Batch 3: bigger messages and trading menus, Market News pages, gambling ruin breaking news, war start and seized
  shares, sack. Results: (not yet reported).

### 38e. Build `k4k` (13 Nov, 7:45 pm ET), from batch 3 items 1-2
- Co-owner (and similar) notifications came out smaller than news: the mod scales the HUD message area while its
  messages show and put it back 10 s after the last one; messages queued behind a menu (several after a big buy) were
  still showing when it shrank. OnNoteDone now waits 30 s.
- Small bounty favors now cover bounties up to **260** (ImmunityMaxBounty, was 200). Big favors stay at 500.
- Market News pages: a page with three stories ran off screen (the last one cut mid-sentence). Page budget 620 -> 430
  (a blank line still counts 60); single stories over 600 characters are cut with "...".
- The user wants test steps **one at a time** from now on.

### 38f. Changes queued 7:40-7:52 pm, built in `k4l` at the user's request (13 Nov, 8:00 pm ET)
The user asked to hold new changes and build them together at the end, so tests can run on the installed build (`k4k`).
1. **Exchange Ticker, in a city:** the left panel keeps the city index (e.g. WHIT) and its 30-day line, with a shorter
   chart, and adds a ticker list of every shop in the city below it: price, today, 30 days, and a gold dot on shops the
   player owns. Preview: `exchange/previews/ticker_city_proposal.png` (from `mock_ticker_v2.py`). Awaiting the user's OK
   on the preview.
2. **Exchange Ticker, in a city, right panel:** "News in <city>": all of the city's news (shop stories and hold-wide),
   newest first, with stories about the player's own shares at the top, coloured by direction: green with the move
   (e.g. "+20%") for good news, red with the hit (e.g. "-12%") for bad; the rest in the usual amber and cream.
   Needs the story's move stored with each business's latest story (bzNews has only the text today). Same preview file.
3. **Exchange Ticker, outside a city:** the lifetime panel is shorter; a new "Every city today" panel lists all nine
   city stocks (ticker, index, today's change; amber below 90; gold dot where the player holds shares); "News on your
   shares" uses the same green / red colouring with the move. Bodies kept to one line so three stories fit.
   Preview: `exchange/previews/ticker_outside_proposal.png`.
4. **Remove the Exchange Charts power** (0x877): stop giving it in GiveChartPower and remove it from existing saves
   (the Ticker now covers it). The record can stay in the plugin.
5. **Rename the powers so the mod's come first in the alphabetical powers list** (proposed names, not yet confirmed):
   market: "!Exchange" (was Skyrim Exchange), "!Exchange Ticker"; tests: "!Test: End Ruin", "!Test: Exchange Kit",
   "!Test: Gold", "!Test: Market Event", "!Test: Ruin", "!Test: Skip a Week", "!Test: Sleeping Skeever", "!Test: War Party".
   "!" sorts before letters; market powers come before tests because E < T. Check in game that the list really sorts this way.
- **Built in `k4l`:** all five items above, with the "!" names as proposed. Ticker code: `patches/ticker_engine.psc`
  (previous version `ticker_engine_k4k.psc`), applied with `patches/ticker_hooks.py`. New data: bzNewsMove (per
  business, the latest story's move in percent, set by TkNoteShopMove from SimStory and TestShopStory) and hzNews /
  hzNewsDay / hzMove (per hold, the latest hold-wide story, set by TkNoteHoldStory from NwHoldStory), created by
  TkNewsInit. New panels: TkCityNews (in a city) and TkCitiesPanel (outside). Exchange Charts is removed from the player
  by GiveChartPower (the record stays). Welcome page 3's tools line now describes the Ticker instead of Charts.
  Mod page updated (new Ticker previews, Charts removed).
- Stories from before `k4l` show no move (bzNewsMove 0) and so are coloured green without a percentage; hold-wide
  stories appear once a new one runs.
- Not tested in game: the new Ticker layout and the power order.

### 38g. Queued during the k4l tests (13 Nov from 8:10 pm ET), built in `k4m` (8:35 pm)
1. **Market News (Portfolio and news -> Market News): only today's news, 3 stories per page.** The news ring has no
   dates today (news[] / newsTag only), so add a day stamp per entry (newsDayOf[40], set in AddNewsFor; entries from
   older builds count as old). Pages: 3 stories each, with the same Next / Previous / Close menu; if there's no news
   today, say so. Rumours heard here stay, after the news, on their own pages (default; the user didn't object).
2. **Tavern Talk shows the first time the player enters any inn**, at any Speech (today it waits for the first chat
   in an inn). Check PlayerInInn() in UpdateHere with the tavernShown flag; keep the talk trigger as a fallback.
3. **Below Speech 30, rumours use the extra-silly wording** (the under-25 openers and closers: "Some drunk swore to
   me...", the goat herder, one shoe; Appendix D1) instead of the 25-49 set. Only the wording changes: the 25-29 tier
   still hears the hold's direction at its false rate. In EngWord, use the silly branch when Speech < 30.
   Update the notes to match: Tavern Talk page 2 ("30: innkeepers will talk to you, and the tales get less silly"),
   and the welcome note if it mentions it.
4. **Asking the innkeeper works at any Speech**; below Speech 30 the answer uses the extra-silly wording. Drop the
   Speech 30 check in EngTalkRumor; update Tavern Talk (page 1 says you need Speech 30) and welcome page 2.
5. **Fix: the Ticker's city news showed only the label line** ("The Bannered Mare - today +15%"), not the headline
   and story (k4l test 2). TkCityNews rewritten in patches/ticker_engine.psc with plain, unique local names (k4l
   reused names like `t` as both int and string in one function, which the CK compiler would reject). Already applied
   to the template; goes out in the next build.
6. **The city board (Exchange power's first menu, "SKYRIM EXCHANGE: WHITERUN") runs off screen:** about 12 lines of
   prices plus up to 10 buttons. Proposed: pack the prices three to a line using the buttons' short names, e.g.
   "Warmaiden's 157, Belethor's 104, Arcadia's 101" / "Huntsman 64, Bannered Mare 121, Honningbrew 115" /
   "WHIT 100. Your shares 6,127 gold. Your gold 2,950." (same 9 numbers, 4 lines instead of 12); buttons unchanged.
7. **Test power "!Test: Thane Rule"**: a menu to ignore or use the Thane rule (trade in any city without being Thane).
   A script flag checked first in IsThane. For testing only.
- Item 6 (city board, prices three to a line) approved by the user.
- k4l test 1 (Ticker in a city, left column): passed. Test 2 (city news): order and colours right, headline and story
  missing (item 5). Test 3 (Ticker outside a city): passed. Test 4 (Exchange Charts removed): passed. Test 5 (power names and order): passed.
- **Built in `k4m`:** items 1-7. Notes:
  - Market News: newsDayOf[40] (set in AddNewsFor; -1 for entries from older builds) and only today's (engDayN) news is
    listed; pages hold at most 3 items and also break at about 520 characters (cost = length + 60), so long war stories
    may get a page of fewer items. "No news in <city> today." when there's none. Rumours follow as before.
  - Tavern Talk: shown from UpdateHere the first time PlayerInInn() (tavernShown); the talk trigger stays as a fallback.
  - EngWord uses the silly (under-25) set when lvl 0, or lvl 1 with Speech under 30. Innkeepers answer at any Speech.
    Speech progress lines for the 30 tier now say the tall tales stop.
  - City board text: prices three to a line using the buttons' short names (board_text); same 9 numbers.
  - "!Test: Thane Rule" (MGEF 0x8DC, SPEL 0x8DD, MESG 0x8DE, WRE_TestThaneEffect): testNoThane makes IsThane true.
  - NEXT_ID 0x8DF. Mod page's rumour line updated.
- k4m tests: (not yet reported).

### 38h. k4m results and build `k4n` (13 Nov, 8:30-9:30 pm ET)
- k4m tests: 1 Ticker city news FAIL (stories cut off with "..."); 2 Market News pass; 3 Tavern Talk on entering pass;
  4 below-30 tall tales and innkeepers at any Speech pass; 5 city board FAIL (Warmaiden's half cut off, everything right
  of "Portfolio and news" cut off); 6 Thane Rule test power pass.
- **Built in `k4n`** (all requested by the user during the k4m tests):
  1. Ticker "News in <city>": each story shows its headline and only its first sentence (TkFirstSentence in
     patches/ticker_engine.psc; cut at a word with "..." only past 138 characters). Full story stays in Market News.
  2. Opening `!Exchange`: ShowBriefing(c) replaces the automatic ShowNews. It runs when the city has unread news or a
     rumour newer than the last briefing (briefRumor[9]). Page 1 "TODAY IN <city>": the two most relevant of today's
     stories (about the player's shares first, then breaking news, newest first) as headline + first sentence
     (BriefLine), ending "(More in Market News.)". Page 2: the two newest rumours heard there, with follow-ups. Each
     page is a plain message box (Ok). Then the board. The Market News tab lists all of today's news and every rumour
     heard there, 2 a page (was 3), Next / Previous / Close as before.
  3. Tavern Talk page 2: "The better your Speech, the more you learn and the much better your odds of hearing the
     truth, but no rumour is ever guaranteed:".
  4. "Welcome back" from a shopkeeper only once per shop per game day (welcomeDay[54]). An inn's free meal and a
     Co-owner's share of the takings now appear together in a message box with Ok (ServeMeal / ShareTakings return
     text).
  5. Message size: OnNoteDone waits its 30 s, then keeps the message area big while the dialogue menu or any menu is
     open, sets it big again when they close, and waits 30 s more before going back to normal. Cause found: messages
     posted during a conversation only show after it closes, often after the size had been put back.
  6. City board: with 5 or more business buttons (the city ticker included) it is just "SKYRIM EXCHANGE: <CITY>" and
     the buttons; 4 or fewer (Morthal, Winterhold) keep the old layout, one price a line with full names
     (board_text in make_plugin.py).
- Header stubs added: StringUtil.GetNthChar, Utility.IsInMenuMode. Template before k4n:
  patches/WRE_Market.before_k4n.psc.
- k4n tests: (not yet reported).

## 39. The 12-item plan (agreed 13 Nov, 9:40 pm ET; the user said run it automatically, saving progress often)
Older systems still in the mod, all chosen for building. Stage A -> build `k4o`; Stage B -> build `k4p`; Stage C docs.
The user asked for no pause in Stage A (the gear list comes with the build). Stage B shows samples before building.

**Stage A (about 2.5 h)** - progress is saved in MOD_PROGRESS.md and this list after each step:
- [x] A1 Guard gear (22i): hold-themed armour and weapons at tiers 1/2/3, a random pick per guard kept until the tier
      changes, civil-war side pieces swap. Guards KEEP their hold's helmet and shield (user: so it's always clear which
      hold you're in).
- [x] A2 Shopkeeper attire (22h): Partner / Major Shareholder / Co-owner distinct, hold-themed per shop kind, random
      pick kept until the tier changes, no helmets (hoods fine). Struggling = own clothes, failing = rags.
- [x] A3 Small-town guards (Morthal, Dawnstar, Falkreath, Winterhold): upgrade only with a home there, 5,000 / 10,000 /
      15,000, their own gear from 22i (SPID entries + spells for those holds).
- [x] A4 Upgrade messages once per 3 days per hold (guard tier changes, the guards-look note on entering a city, Jarl
      jewellery, shopkeepers' new looks).
- [x] A5 Message tiers by importance: minor 120% #C8BFA6, moderate 125% #EDE6D4, important 140% #E8C060, breaking 160%
      #E05A48 (font tags; check colours in game).
- [x] A6 Portfolio box in pages (Next / Previous / Close, like Market News).
- [x] A7 "Biggest mover today" becomes one line on the TODAY page (no separate pop-up).
- [x] A8 Remove dead code: old war parties (WarPartyDay), InnRumors, pre-v11 event lines, Exchange Charts record.
- [x] A9 Build k4o, review, checkpoint, handoff, deliver with the gear list.

A1-A4 done 13 Nov ~10:30 pm ET (compiled as intermediate build `k4oa`, not delivered): exchange/gear_data.py holds
every item ID (Skyrim.esm only; DLC pieces swapped for look-alikes, listed at its top); make_plugin.py builds 27 gear
MGEFs (WRE_GuardGearEffect, new script in exchange/src), guard globals/spells for all 9 holds (small towns new), new
weapon combos, and 40 shopkeeper OTFTs; new records start at 0x8DF via new_id() (header NEXT_ID = NID). The template
gets OwnerFitCount / OwnerFitId / GuardGlobId generated into {{GEAR}}. Script: UpdateGuards loops 9 holds (guardTier
grows to 9), ExchangeOutfit picks by hold/group/tier with ownerPick kept until the tier changes, outfitsVersion 2
re-dresses current owners once, AnnounceOk(slot) = once per 3 game days (guards per hold, Jarls, shops' "finer").
Backups: patches/make_plugin.before_k4o.py, patches/WRE_Market.before_k4o.psc.

A5-A9 done (build `k4o`):
- A5 Note(text, tier): 0 minor (NoteScale-15, #C8BFA6), 1 moderate (-5, #EDE6D4), 2 important (NoteScale 150, #E8C060,
  the default), 3 breaking (+20, #E05A48). Text is wrapped in <font color>; the area's size follows the biggest
  message still showing (8 s). Queue priority -> tier in TierOfPri: 0 breaking; 4 hold market news moderate; 6+
  minor; everything else important, so rumours and "Welcome back" match (the user asked for that in k4m).
- A6 ShowPaged(text): any long box split at blank lines, at most 3 blocks / about 520 characters a page, with the
  0x8D8 menu (now "Page X of Y."). ShowPortfolio uses it.
- A7 BiggestMoverLine(c) is the second line of the TODAY page; the separate pop-up is gone.
- A8 Removed: WarPartyDay, InnRumors (and the tracker's call), HearRumors, WhiterunEvent, the pre-v11 RandomEvent
  lines, ShowBiggestMover, the Exchange Charts MGEF/SPEL and WRE_ChartEffect (kept in patches/ as
  WRE_ChartEffect.retired_k4o.psc). Kept on purpose: the old guard armour MGEFs 0x8A8/0x8AB and
  WRE_GuardArmorEffect (no longer in any spell, but saves with the effect active need its OnEffectFinish to give
  guards their own cuirass back); WRE_Chart.swf (harmless).
- Gear list for the user: k4o_gear_list.md (delivered with the build).

### 39a. Tests for k4n + k4o (one at a time, with the multiple-choice tool)
1. k4n: Ticker city news one-sentence summaries. 2. k4n: TODAY page (now with the biggest mover line) and rumours page
on opening !Exchange; Market News 2 a page. 3. k4n: Tavern Talk odds line. 4. k4n: "Welcome back" once a day; meal and
takings Ok box. 5. Message colours and sizes (k4o tiers): rumours and "Welcome back" same size and gold; hold market
news cream and slightly smaller; breaking news red and bigger. Check the colour tags render (not shown as text).
6. k4n: city board title only (5+ buttons), Morthal/Winterhold price list. 7. Guards: buy into a big city to tier 1,
2, 3 (Test Gold); guards change cuirass, gauntlets and boots to the hold's set for each tier, keep helmet and shield,
weapons per tier; guards in a downturn keep the downturn gear. 8. Small town: buy a home in Falkreath (Lakeview) or
use a hold where you own one, invest to tier 1+; its guards upgrade. 9. Shopkeepers: a shop at Partner, Major,
Co-owner: the owner's outfit changes each tier, hold-themed; existing owners re-dress once on loading k4o.
10. Upgrade messages: guard "best equipped" note on entering a city at most once per 3 days; same for the Jarl's
jewellery and an owner's "dressed finer" line. 11. Portfolio in pages. 12. Exchange Charts gone; nothing else broke
(Ticker, Market News, test powers).

**Stage B (about 2.5 h)**:
- [x] B1 News samples: old one-line news rewritten as headline + story + real-move closing (penny stories and
      collapses, shock days, lean/ruin, rescuers and plea, rally start/end, rival gains, bubbles, big trader moves, the
      3 quest events), with the 16 penny lines in the funnier tone. User approves.
- [x] B2 Build them in (news_text.py + generator).
- [x] B3 Rumour samples: war, rescue, antagonism rumour types by Speech (section 11). User approves.
- [x] B4 Build them in; Tavern Talk explains the new rumour types (user asked).
- [x] B5 Build k4p, review, checkpoint, handoff, deliver.

B1 and B3 approved by the user as written (13 Nov ~10:05 pm ET): patches/StageB_news_samples.md and
patches/StageB_rumour_samples.md are the approved text. B2 + B4 are being built together into `k4p`.

Stage B built (k4p, 11:45 pm ET):
- B2 patches/k4p_news.py (applied once): the 16 penny lines, 4 collapses, the rebuilt line, shock days, downturns
  (Jarl named via NwJarl), rescues ("<Jarl> Comes to the Rescue of <Town>"; "Buys Into" clashed in case with an older
  " buys into "), the plea, rival gains, frenzy lines, ledger lines ("Trading floor: ..."), an owner's death, hold
  shocks and the quest events now post "@d|Headline|Story". Shop-level ones use "@4|b|..." (Ticker news, no price) and
  TkNoteShopMove; hold-wide ones use @1/@2/@3 so the real-move closing is added. Breaking ones (c = -1: frenzy,
  bubble burst, rush fades, Alduin) stay plain "Headline! Story" text. Rally lines were already rewritten (v14).
  FIX found on the way: since engine v10 small towns rolled hold shocks but got Markarth's lines; they now have their
  own (3 each, written in the approved style).
- B4 patches/k4p_rumours.py (applied once): EngSpecialRumor(c, lvl, who, speaker) runs first in EngMakeRumor; when
  there is war, rescue or rivalry talk for the hold it is used half the time. War: EngWarForecast(need) applies the
  war's own battle rule (5+ days since the last battle; treasury + daily savings + a tenth of the fund >= the cost) to
  the next 6 days; true rumours say when (65+), what (raid/siege/border clash, 75+) and the chests (90). Rescue: the
  waiting rescue slot's day and Jarl (ivStart/ivO). Rivalry: the weekly antagonism dice are now rolled a week ahead
  (antR0/antR1 via EngAntRoll; same chances, so the market is unchanged), so a rumour can know whether a Jarl acts at
  the next weekly check. False ones flip "it happens"/"it doesn't". Judged by antLast / rescLast / wLastB after the
  day heard; follow-ups use EngSpecialFollowUp (hrKind 100+cat). New arrays: hrCat, hrX, hrDayN (16), antLast, antR0,
  antR1 (81), rescLast (9), created by EngSpecialSetup.
- Tavern Talk page 1 now explains war, rescue and rivalry talk (639 characters).

### 39b. Tests for k4p (after 39a)
13. Penny news (Test Kit "good/bad news" doesn't cover penny; wait for one or use Skip a Week in a small town):
headline + story pop-up, full story in Market News. 14. Hold shocks in a small town now use that town's lines.
15. War rumours: start a war with !Test: War Party, chat in an inn in a warring hold at Speech 25 / 65 / 90
(player.setav speechcraft); check the wording and, days later, the follow-up. 16. Rescue rumours in a ruined town
(!Test: Ruin in Winterhold), Speech 90. 17. Rivalry rumours between rival holds (needs tension 40+; may take weeks;
optional). 18. Tavern Talk page 1 fits.

**Stage C (about 30 min)**: [x] C1 Notes for Nerds updated to k4p (13 Nov, 11:55 pm ET): new section "Guards, shopkeepers and what you see", war/rescue/rivalry rumours, story format, small-town shocks, favours 260, test powers, Charts removed.

## 40. Test powers for every test (started 13 Nov, 10:25 pm ET, build `k4q`; the user said go, saving progress often)
- [x] New power "!Test: Events" (menu, 9 options + Cancel): hear a rumour now; penny story here good / bad; penny
      collapse here; hold shock here; start a rally here; start a panic here; a real gambling ruin here (rescuers and
      the plea follow); rivalry tension here to 85.
- [x] "!Test: Exchange Kit" gains: show Tavern Talk again; reset the once-a-day and 3-day message timers; step this
      city's guard tier 0 -> 1 -> 2 -> 3 (override, back to normal after 3).
- [x] Test guide for all 26 tests (modbuild/k4q_test_guide.md), build k4q, handoff, deliver.
- Built (k4q): OpenTestEvents (menu MESG 0x92E, SPEL 0x92D, MGEF 0x92C, script WRE_TestEventsEffect; ids allocated
  last via new_id() and passed to the script as TestEventsMsgId / TestEventsSpellId in {{GEAR}}). PennyEvent(c, force)
  takes a forced story; "real" gambling ruin sets holdDownturn 2 / downCause 2 and calls EngGamblingRuin (ruinWait
  holds it); rally = ralEv[c] = engDayN (starts next market day); panic = EngPanic. Kit buttons 6-8: Tavern Talk
  (ShowTwoPages), reset timers (annLast, welcomeDay, lastMealDay), guard tier override testGT[9] read first in
  GuardTierFor. Backups: patches/WRE_Market.before_k4q.psc, patches/make_plugin.before_k4q.py.
- NEXT: in-game testing with the guide, one test at a time with the multiple-choice tool.

### 40a. k4q test results and queued changes (13 Nov, from 10:32 pm ET)
- Tests: 1 skip, 2 skip, 3 pass, 4 pass, 5 FAIL (battle, hold-wide and breaking news tiny; "Welcome back" fine).
- Queued for the next build (already made in the template, compiled as intermediate `k4ra`, not delivered):
  1. Message size: OnNoteDone re-applies the size 0.4 s, 1.9 s and 3.4 s after each message (queued news shown
     outside menus came out small).
  2. Tier hold (user): once a tier is reached it holds for 7 days whatever prices do: guards (TierHold slot c),
     Jarl jewellery (9+c), shop tiers and owner clothes (18+b); selling shares ends the hold (TierHoldEnd in Sell /
     CitySell). Stops the upgrade/downgrade message spam. Test override testGT bypasses it.
- k4q test 6 FAIL: the board still ran off screen even with title only: Skyrim lays message buttons side by side,
  so 10 buttons overflow. Same for the Test Kit and Events menus (test 7 blocked).
- **Built k4r (all queued):** message size re-applied after each message; 7-day tier hold; meals by inn state
  (ServeMeal: struggling soup + ale; normal stew + mead/ale + sweet roll; booming venison chop or grilled chicken,
  grilled leeks, honey nut treat, sweet roll, 2 mead); every menu at most 5 buttons: board = Shops / talk of Skyrim
  (conditional) / TICKER / Portfolio and news / Close; ShopsMenu(c) pages of 3 shops with prices (MESG per city page,
  ShopPageId(c, p, bb), Whiterun has a Black-Briar variant); Test Kit and Events in 3 pages each (TestKitPageId,
  TestEventsPageId; RunTestKit / RunTestEvents take option 0-8). New ids 0x92F-0x944 allocated after 0x92E.
  Guide renamed modbuild/k4r_test_guide.md. Testing resumes at test 6 (k4r), then 7 onward; 1 and 2 were skipped.
- (Old note) Queued, not made yet: 3. inn meals vary with how the inn is doing (struggling: soup and ale; steady: stew and
  mead; booming: finer food, wine, sweet roll). 4. Optional (offered): break down "Gold received" in the week-skip
  box (dividends vs cap buy-backs).
- User question answered: "Gold received" in the week-skip box is the change in the player's gold, so cap
  buy-backs count (two Test Kit good-news hits pushed the Bannered Mare over the cap: about 3,200 refunded at cost).

### 40b. k4r test results and queued changes
- Test 6 (board, Shops pages, Test Kit and Events pages) PASS.
- Queued (user, 13 Nov ~11:20 pm ET): (a) remove the Market News button; Market News pops up by itself when you open
  the Exchange (in place of the 2-page TODAY briefing; when there is unread news or a new rumour); (b) the Portfolio
  gets buttons for the shops the player already owns there (3 a page + More + Back), opening each shop's Buy / Sell
  menu; (c) update every note that mentions Market News (welcome note p2, Tavern Talk p2, Notes for Nerds, guide).
- Test 7 (guard gear by tier, k4r) FAIL: neither armour nor weapons changed. Never tested in game before. Queued fix
  (user approved the plan, build after the round): (1) Test Kit "Check guard": crosshair guard -> has the SPID ability?
  which gear/weapon effect is active? global tier? what is worn; (2) strip first: the guard's own body/hands/feet
  pieces and weapons are REMOVED from inventory (kept by the script, given back when the tier ends), then the new gear
  is added and equipped, re-checked OnLoad; (3) fallback without SPID: on city entry the market script finds loaded
  guards (PO3 GetActorsByProcessingLevel or similar), and adds the hold's upgrade ability if missing.
  Tests 7 and 8 skipped until then.
- Test 9 (shopkeeper outfits) PASS for owners. Queued (user): every second shopkeeper of a shop (SecondTrader(b),
  e.g. Quintus at the White Phial) also changes clothes with the tier, each with their own random pick from the same
  pool; EXCEPT Ulfberth War-Bear (Warmaiden's): leave him as he is (the user likes it).
- Test 10: tier hold PASS. War news and a "dust settled" message still small after the k4r re-apply: likely cause is
  LENGTH (the HUD shrinks a long notification to fit one line; short "Welcome back" is fine). Queued: Note() splits
  text longer than ~64 characters at sentence, then word, breaks into several notifications (same colour and tier).
- Tests 11 (Portfolio pages) and 12 (Charts gone) PASS. Test 13 (penny news) PASS.
- Queued from test 13: (a) Portfolio: city tier and tier thresholds shown on every page (they only showed at the end);
  (b) a shopkeeper's death (CheckOwner) becomes BREAKING news in every hold, much more dramatic, by cause where the
  game can tell (owner.GetKiller(): a dragon, a vampire, bandits / other attackers, the player (murder), unknown).
  Birna (Winterhold) died to a dragon in the user's run and the line was far too bland.
- OPEN QUESTION (user, not decided, don't build): a chance that small-town shopkeepers get murdered.
- Test 14 (small-town hold shock) PASS in the Exchange menu. Queued from it (user, 14 Nov ~12:10 am ET):
  (a) hold-wide events (hold shocks, refugee stories, downturns, etc.) don't show in the Exchange Ticker's city news:
      only NwHoldStory calls TkNoteHoldStory; HoldShock and the other "@1/@2|" hold-wide posts must call it too;
  (b) in the Ticker, every hold-wide story (refugees included) coloured green for good, red for bad; when it moves
      shops the player owns, show the move with percentages, the same as shop stories, and the same for war news;
  (c) a hold that turns lean (or ruined) while the player is inside it gave no protection message until the player
      left and came back: give a 1 in-game hour grace period, then show the protection menu at once in the city.
- "Make note of the rest for later": the user is pausing here to update the handoff.

### 40c. Everything queued for the next build (k4s), in one list
1. Market News: remove the button; Market News pops up by itself on opening the Exchange (unread news / new rumour),
   replacing the TODAY briefing.
2. Portfolio: buttons for the shops the player owns in that city (3 a page + More + Back) opening Buy / Sell; city tier
   and thresholds shown on every page.
3. Update every note that mentions Market News (welcome p2, Tavern Talk p2, Notes for Nerds, the test guide).
4. Guard fix: "Check guard" diagnostic; strip the guard's own pieces and weapons first (kept, given back), then equip,
   re-checked on load; mod gives guards the ability itself on city entry if SPID didn't. Retest tests 7 and 8.
5. Second shopkeepers dress by tier too, own random pick each; Ulfberth stays as he is.
6. Long messages split into lines of ~64 characters (they shrink to fit one line otherwise).
7. Shopkeeper deaths: breaking news everywhere, dramatic, by cause (GetKiller: dragon, vampire, bandits/attack, the
   player, unknown).
8. Ticker: hold-wide stories in city news (TkNoteHoldStory everywhere), green/red by direction with % when they move the
   player's shops; war news too.
9. Protection menu: 1 in-game hour after a hold turns lean/ruined with the player inside, show it at once.
10. Hard caps +1,000 across the board (user, 14 Nov 12:40 am): big city 16,000, small town 8,500, with a home 31,000 /
    16,000 (my reading: every cap +1,000; the user may prefer the home doubling, 32,000 / 17,000), carriage company
    6,000. Check: tier 3 counts from 97% of 15,000 / 30,000 (unchanged), FitUnderCap, EnforceCaps, the welcome note
    and Notes for Nerds wording.
11. Close the mod's menus with Circle (PS) / B (Xbox) / Esc: message boxes have no cancel key; try RegisterForKey /
    RegisterForControl("Tween Menu"/"Cancel") while a MessageBoxMenu of ours is open and choose its last button
    (Close/Back) via UI (investigate; tell the user if impossible before building). Add the tip to Tavern Talk.
12. High-Speech rumours (65/75/90) need more variety: too many "the steward said so himself"; write 6+ sourcing
    phrases per tier (a ledger seen, a clerk, a courier, a guard captain, a quartermaster...), picked at random.
13. Ruined cities, bodies: a random mix (farmers, guards, bandits, other locals of the area); now and then a random NPC
    spawns and burns to death (if possible).
14. Crime Rampant's description: just "Disease is rampant." (don't explain the disease rule).
15. Guard gear freeze in downturns (user, 14 Nov 1:16 am: guards of a ruined hold get gear removed and re-added
    repeatedly, costly and unstable): while a hold is lean or ruined, no upgrade gear at all (the upgrade effects
    stop polling: today WRE_GuardGearEffect / WRE_GuardArmorEffect re-check every 30 s during a downturn); the
    downturn gear is applied once per guard and not touched again (user confirmed 1:17 am: downturn gear, applied
    once; the guard's default gear is not removed and re-added over and over); a downturn level holds at least 3 days before
    it can change (like the tier hold); tier changes wait until the downturn ends. Do this with item 4. Also: change gear only when the guard loads (OnLoad,
    usually before the player sees them) or while out of the player's sight, never in front of the player. EXCEPTION (user): a successful plea ends the ruin and the town's guards get their
    proper gear back at once (lift the 3-day hold and re-equip immediately, even in view).
16. EXPERIMENTAL - HOLD OFF, do not build (user 1:28 am) (open question, user 1:25 am): bad weather in a ruined hold (asked 1:21 am): while the player is in a ruined hold (CityOfPlayer / hold of the
    player with holdDownturn 2), force an overcast/rain/snow weather fitting the hold (Weather.SetActive(true, true)
    or ForceActive; Skyrim.esm weather IDs to verify on UESP), re-applied on entering; Weather.ReleaseOverride()
    when leaving or when the ruin ends. Needs Weather in the compiler headers (the WFS work added a stub in /tmp
    only). OPEN QUESTION, mod conflict: the user runs Obsidian Weathers (the only weather mod they know of in their
    load order); check whether it overrides forced weather before relying on this.
Noted for later (user, not for this build): disease catching in ruined cities still doesn't work (k4e hourly
disease); test 16 rescue rumour at Speech 90 after Skip a Week not confirmed (the user couldn't get the message).
EXPERIMENTAL, HOLD OFF (user 1:28 am: don't implement anything labelled experimental): item 16 weather; shop-price
inflation (proposal given in chat 14 Nov ~1:30 am: shop prices follow the hold's market +-10% and the player's net
worth (gold + shares), very gently; plus gold sinks that buy influence); shopkeeper murders below.
Open question (not to build): a chance of shopkeeper murders in small towns.
Remaining tests after the build: 17-26, then 1, 2, 15, 16 (skipped) and 7, 8 (guards, after the fix).

### 40d. EXPERIMENTAL: shop-price inflation and gold sinks (proposal, 14 Nov ~1:30 am; sim only for now)
Goal (user): late-game money and stock profits should still matter, without punishing the player; "imperceptible"
inflation of every shopkeeper's prices based on the player's spending/wealth, with fun in mind.
1. Local market prices: each hold's shop prices drift with its market, up to +-10% (booming dearer, slumping or ruined
   cheaper); co-owner discounts stack. Links trading to shopping.
2. Quiet wealth drift: above 20,000 net worth (gold + shares), +1% shop prices per further 20,000, max +10% (at about
   220,000), changing at most 1% a week. Mod method later: a perk on buy prices (like the discount perks), tiers on a
   global. Recommended to skip unless 1 + 3 aren't enough.
3. Gold sinks that buy influence: fund a festival (starts a rally, Merriment buff); bankroll a Jarl's war chest
   (changes war odds, repaid from the winner's indemnity); sponsor a rescue of a ruined town (instead of a plea);
   commission masterwork gear from a co-owned smith; pay a bard (townsfolk follow your trades for a week).
Status: user said build it in the SIM only, keep it experimental; not in the mod.

### 40e. Decisions before k4s (user, 14 Nov 2:08 pm ET)
- Caps: a home DOUBLES the new hard caps: big city 16,000 / 32,000 with a home; small town 8,500 / 17,000; carriage
  company 6,000. Soft caps / tier thresholds work as before (tier 3 from 97% of 15,000 / 30,000, etc.).
- Guards: after the gear fix, check that no guard is ever left naked (strip-then-equip must never leave a gap; if the
  new gear can't be equipped, give the guard's own pieces back).
- Disease in ruined cities (replaces k4e): no disease on entry. While the player is in a ruined city, a check every
  real minute with a high chance to catch one of the six common diseases; once the player has any disease, stop
  checking and giving new ones (resume only after cured).
- Experimental features: ONE on/off toggle in the sim (`experimental`, default off) covering inflation / gold sinks,
  bad weather in ruined holds (no effect on numbers; only logs "bad weather" when a hold is ruined; not needed for big
  runs unless asked), and shopkeeper murders. Before EVERY sim run, tell the user whether the toggle is on or off.
  Not in the mod.
- Mod page artifact: don't republish it every time. Keep a list of pending mod-page updates here (section 41) and
  apply them when the handoff is updated.
- Remind the user when the handoff needs updating, but not often.

### 40f. Built: `k4s` (14 Nov, ~2:20 pm ET)
All of 40c (except 11, 16 and the experimental items) plus 40e. Backups: patches/WRE_Market.before_k4r.psc is the last
pre-k4s template backup (k4s edits went straight into the template; diff against builds/WhiterunExchange_k4r.zip).
No record ids moved (checked against k4r: 323 old records unchanged, 18 new, NEXT_ID 0x957).
1. **Market News pops up by itself** when the Exchange opens with unread news or a new rumour (ShowBriefing now just
   calls ShowNews). The biggest-mover line is the first Market News item. Board button "Portfolio and news" -> "Portfolio"
   (PortfolioNewsMenu goes straight to ShowPortfolio; MESG 0x8C8 left unused). Test Kit page 4 has a Market News button.
2. **Portfolio:** ShowPaged(text, head) shows PortfolioHead (city tier, city tier thresholds, shop tier thresholds) on
   every page. Then PortfolioShops(c): per-city MESG WRE_PfShops<City>Msg (Whiterun also BB) with all 6 shops, each
   button conditioned on GLOB WRE_PfShow0-5 == 1, plus More (WRE_PfMore) and Back; script sets the globals so 3 show a
   page. Relies on Message.Show returning the full-list index (the board's conditional button already does).
3. Welcome page 2 and Tavern Talk page 2 now say Market News pops up when you open the Exchange.
4. **Guards:** WRE_GuardGearEffect rewritten: new piece equipped first, then (only if really worn) the guard's own
   piece is removed from inventory and kept; given back (own on first, ours off after) when the tier ends; if the new
   piece won't equip the guard keeps theirs, retries later. Changes only while out of the player's sight (HasLOS) or on
   load, except within 2.4 game hours of a plea (Market.GearNow). GuardScan(c) (from UpdateHere, on city entry and about
   hourly) adds the hold's guard spell and downturn spell to loaded guards who lack them (PO3
   FindAllReferencesOfFormType 62, IsGuard + crime faction). Test Kit p4: Check guard (crosshair) and Rescan.
   Generated ids: GuardSpellId, GuardGearMgefId, GuardWeaponMgefId.
5. **Downturn gear (40c 15):** Downturn and Ruin effects dress once (out of sight or on load) and no longer re-trigger
   on equip/unequip; rags go on before anything is taken; own gear back on before the rags come off.
   SetGuardDownturn holds the guards' level 3 game days (guardDownLvl / guardDownAt); test ruin and a plea change it at
   once. UpdateGuards gives no upgrades while GuardDownLevel > 0.
6. **Second shopkeepers:** DressSecond(b, t, d) from ApplyOwnerOutfit; own pick per tier (differs from the owner's when
   the pool allows). Found via SecondTrader (Taarie, Hermir) or, first time the player is in the shop, someone in the
   cell's owning faction (not owner, child, guard, any owner). b = 0 (Ulfberth) excluded. Unverified: which shops'
   cells are faction-owned.
7. **Long notifications split** in Note(): pieces of at most ~64 characters at sentence ends (else spaces), same tier.
8. **Shopkeeper deaths:** NwOwnerDeath(b, DeathCause(owner)): breaking news in every hold (own city: "Our own ..."),
   causes: unknown, dragon (ActorTypeDragon), vampires (Vampire kw), bandits (BanditFaction), other attackers, the
   player (murder), animals, undead. Actor.GetKiller stub added.
9. **Ticker hold-wide news:** NwDefer notes every hold-wide/war/breaking story (g 1-3) with TkNoteHoldStory; NwFinish
   sets the real day move (TkNoteHoldMove). Hold-wide items always green/red (hzGood on a flat day); the % shows when the
   player holds shares in that city. patches/ticker_engine.psc synced from the template.
10. **Protection grace hour:** ProtectionGrace(h) offers protection 1 game hour after the hold turns lean/ruined with
    the player inside.
11. **Caps +1,000:** MajorHoldCap 16,000, MinorHoldCap 8,500 (doubled with a home: 32,000 / 17,000), CarriageCoCap
    6,000. Tier thresholds unchanged. Welcome page 1 and the buy boxes updated.
12. **High-Speech rumour sources:** EngWord picks one of 6 sources at 65 / 75 / 90 (plus the old plain / steward ones);
    voices 18-35 with their own follow-ups in EngFollowUp.
13. **Ruined city bodies:** 10-13, each 30% guard / 55% townsfolk / 15% bandit (Bandit NPC_ 0x039CF7 / 0x039CF6, from
    UESP); a 1-in-4 burning townsperson (BurnOne / BurnFinish, ~4 s in the flames, then Kill). LayBody only places NPC_
    or LVLN forms.
14. Crime Rampant (ruin): "A thief may pickpocket 20% of your gold once a day. Disease is rampant."
15. **Disease (40e):** no disease on arrival; DiseaseTick (from UpdateHere) every real minute in a ruined city: 40%,
    scaled by Resist Disease; stops while the player has any disease (PlayerIsSick also checks every added spell with
    PO3 GetSpellType == 1, so Survival Mode diseases count). Stubs: Actor.GetSpellCount/GetNthSpell, PO3 GetSpellType.
16. **NOT built: closing menus with Esc / B / Circle (40c 11).** Vanilla message boxes ignore those keys, and pressing
    the last button from Papyrus needs the MessageBoxMenu SWF internals, which can't be checked here. A message-box
    replacer on Nexus ("Better MessageBox Controls", SSE mod 1428) makes Escape pick the exit button; our menus end in
    Close / Back, so it should work with them. No Tavern Talk tip added.
- Sim: `experimental` switch (default False) + `exp_weather` (log only) + `exp_status()`; with the switch on and the
  weather log on, a 120-day run gave identical prices (checked). Backup: unified/unisim_before_exp.py.
- Header stubs added: Actor.HasLOS, Actor.GetKiller, Actor.GetSpellCount, Actor.GetNthSpell, PO3 GetSpellType.
- Test guide: modbuild/k4s_test_guide.md.

### 40h. Built: `k4t` (14 Nov, ~8:15 pm ET), all of 40g
Backups: patches/WRE_Market.before_k4t.psc, patches/make_plugin.before_k4t.py. Record ids: all 341 k4s records
unchanged; 1 new (FACT WRE_GearStateFaction 0x957); NEXT_ID 0x958. Header stubs added: Actor.GetFactionRank,
Actor.DoCombatSpellApply.
- 1: paper menus mod added to section 41.  2-5: welcome note rewritten (WELCOME_PAGES): "Label:" headings,
  Falkreath calm, gambling Jarls: help or leave it, cheap shares / rescue lifts them; clearer wording.
- 6: board title + caps_line(city): hard cap (16,000 / 8,500, doubled with a home) and soft cap (15,000 / 30,000: the
  top city tier). 7: board buttons Shops / talk of Skyrim (cond) / TICKER / My shops / Portfolio / Close (6 when a
  frenzy shows the conditional one); MyShops(c) -> PortfolioShops. 8-9: ShowPortfolio one line a shop, PortfolioHead
  inside the text (page 1 only), no picker.
- 10, 27: Note() collects the pieces and sends them LAST FIRST (newer notifications stack above), sized once by
  NoteSize(tier) for the whole message; NoteOne uses NoteSize too.
- 11: EngTestWar and StartTestWarParty fall back to any bordering hold (with a note).
- 12-14: WRE_GuardGearEffect SetState(rank) on WRE_GearStateFaction (1 waiting in view, 2 worn, 3 refused, 4 no gear,
  5 downturn); Check guard shows "Armour script: ...". Step guard tier calls GearNowFor first (instant, in view).
  WearIn: if EquipItem fails, unequip their piece, equip ours again; if still not worn, theirs goes back on.
- 15-17: RuinSkeevers rewritten as a queue (RuinTick: 4 skeevers a tick, then fires, then bodies 4 a tick, then beggars
  and the 1-in-4 burning townsperson). Big cities 12-16 skeevers (small towns 24-32). Every spawn PlaceAtMe(...,
  initially disabled), made harmless (Tame / no factions / Aggression 0), then enabled; bodies killed while disabled
  (KillSilent again after Enable if needed). Skeevers Confidence 0 (flee). Spawns avoid actors in combat.
- 18: FindSecondHere matches SecondBaseId (Taarie 0x0198AC, Hermir 0x01B136, base or ref id) or the owner's VENDOR
  factions (GetFactions + GetMerchantContainer) or the cell's owner faction; tried every visit until found.
- 19-21, 23: CheckOwner -> DeathCause; cause 5 (player) -> MurderFound: seen = hold crime faction violent gold > 0;
  news + fall (OwnerFalls) 2-24 game hours later from MurderTick (UpdateHere). Seen: news names the player
  (NwOwnerDeath murder = 2), MurderBan(c) blocks OpenExchange ("JUSTICE MUST BE SERVED!") while the hold's crime gold
  > 0; at 0 -> NwKillerCaught (1 in 3 RallyMoveShops 1.03). Unseen: "still on the loose" + EngPanic. Other deaths
  break at once (OwnerFalls).
- 22: HoldShock notes its move in the Ticker at once (TkNoteHoldStory + TkNoteHoldMove; the real day move replaces it);
  test Rally starts now (TestRallyNow: buying + 5% jump); test Panic falls 6% at once. Shop and penny tests already
  moved at once.
- 24-25: protection lasts 48 game hours (crimePaidUntil; PaidProtection); ProtectionExpiry (UpdateHere) clears it with
  the sellsword's line and offers again. Offer texts and the theft message say you can pickpocket the gold back.
- 26: GiveDisease checks the disease really took (PlayerIsSick after 1 s); else Survival Mode's Bone Break Fever / Brain
  Rot (0x830 / 0x82E in ccQDRSSE001-SurvivalMode.esl, UESP) then DoCombatSpellApply; message only when sick.
- Test guide: modbuild/k4t_test_guide.md.

### 40l. Built: `k4u` (15 Nov, ~10:10 am ET)
Backups: patches/WRE_Market.before_k4u.psc, patches/make_plugin.before_k4u.py. Record ids: all k4t records unchanged;
new GLOB WRE_BetaOn 0x958 (1.0), MGEF WRE_BetaEffect 0x959, SPEL WRE_BetaPower 0x95A ("!Exchange: Beta"), MESG
WRE_BetaMsg 0x95B (buttons "Turn beta OFF" if the global is 1, "Turn beta ON" if 0, Close); NEXT_ID 0x95C. New script
WRE_BetaEffect -> Market.RequestBeta -> OpenBeta. The power is given with the others.
- BETA group: BetaOn() reads WRE_BetaOn. RivalGain(b, loss, announce, death): a death with beta on is uncapped
  (OwnerFalls passes death = true): 0.75 x 0.5 = +37.5%, split among same-kind shops per rival city.
- NORMAL features (not beta; user, 15 Nov): rivals on the board and the rival news below are always on.
- 40i 1: board title gets "RIVALS: <A> AND <B>" (RIVAL_NAMES in make_plugin, from exchange_data.RIVALS; small towns NONE).
- 40i 2: RivalGain notes each rise in the Ticker (TkNoteShopMove) and, with announce, pops the news up when the player
  is in that rival city; NwOwnerDeath ends with "Traders are taking their orders to <RivalTakers(b)>."
- Sim: `beta=True` (DEF) replaces the experimental flag for this rule; exp_status shows "| BETA: ON/OFF"; race.py
  reads BETA=0 to turn it off. No change without a player (checked).
- Test guide: modbuild/k4u_test_guide.md.

### 40n. Built: `k4v` (15 Nov, ~11:00 am ET): the bigger battles of 40m
The k4u script is in builds/WhiterunExchange_k4u.zip (Scripts/Source); patches/WRE_Market.after_k4v.psc is this build. No record changes (346, all ids as k4u). EngBattleEffects
rewritten as in unisim battle_effects2: fixed cut / bonus (skirmish 0.976 / 1.016, raid 0.97 / 1.02, siege winner
1.03; failed siege attacker as before: 50% reserve sell-off, 0.95), then BattleTrade (BattleOrder per shop: sells
from the hold's citizens' own and reserve shares, the whale fund and other holds' citizens' foreign slots; buys with up
to 70% of the citizens' and whale fund's cash; impact 0.004 / penny 0.0013 / high-risk x, as NpcImpact) with press
skirmish 0.20 / win 0.09, raid 0.25 / win 0.105, siege win 0.27, failed-siege win 0.155. The old EngRushIn victory
buy-in is replaced by the battle-day buying. A taken siege: EngSack as before, then SackToRuin (non-penny shops sold
down to 63% of normal value, fixed cut for the rest, the Jarl's stock too). Possible hitch on battle days: BattleOrder
loops 128 citizens x 12 foreign slots per shop. Test guide: modbuild/k4v_test_guide.md.

### 40o. War pop-up, sides and war talk (user, 15 Nov ~10:56 am ET); part 1 built as `k4w`
User spec: when a war starts and the player holds stock in either hold, a menu: "Breaking news: A and B have gone to
war" (normal news still shows; wars elsewhere: news only). The first time, a short 2-3 page explainer like the welcome
note: wars become real battles the player can fight in, what each level of battle does to markets, sieges, sacks and
nationalising (seizing) shares. Then choose a side, then a flavour page ("Victory for Whiterun!", made more
interesting). Battles that count happen at specific places along the roads between the two holds; inn rumours say
where (accuracy by Speech; Speech 100 basically always knows, with the normal falsehood rate; lower Speech gives a more
general area; false talk points to wrong areas or places), plus talk of war chests and who's likely to win. During a
war, a third option in the inn rumour menu gives war talk: 5 a day, 2 shown per ask.
Decisions (user, 15 Nov): side = allies + reward (your side's soldiers fight with you, the other side's attack you;
winning a real battle for your side pays a share of its war chest; locked for the war); a "Stay neutral" option;
the 5-step Speech ladder (<25 border, 25-49 which side, 50-74 two places, 75-99 the place with a vague day, 100 place
and day); split into k4w then k4x.
**k4w (built):** records GLOB WRE_WarOn 0x95C (inn button condition), MESG WRE_WarHowMsg1-3 0x95D-0x95F, MESG
WRE_WarSide<a><b> 0x960-0x983 (one per pair of holds, a < b; text with %.0f holdings; buttons Stand with A / Stand
with B / Stay neutral / How wars work); inn ask 0x8CA gains "Any word of the war?" (index 1, shown while WarOn = 1;
Never mind is now 2). Script: WarPopCheck (from WarPartyCheck; once per war, by wStart; skipped if no shares in either
hold), WarHowPages, WarChooseSide, WarCry (9 holds), MySide / WarSideStance / WarStanceOne (road war parties:
SetRelationshipRank 3 / -4 / 0 for neutral; stub added to headers/Actor.psc), WarNext (the next battle's kind, place,
a near-miss place nbAlt and day = last battle + 5; EngBattleDay uses nbPlace when the kind still matches), WarTalk
(5 a day, 2 per ask: WarWhereTalk always first, then one of WarChestTalk / WarOddsTalk / WarStateTalk), the false rate
is FalseChance(SpeechLevel()). EngBorderPlace / EngPlaceHome now cover all 16 bordering pairs (3 places each).
Backups: patches/WRE_Market.before_k4w.psc, make_plugin.before_k4w.py. 386 records.
**k4w2 (built, user 15 Nov ~11:10):** tutorials = Welcome note, Tavern Talk, How wars work; every page's text starts
"TUTORIAL: "; each still shows once on its own (first Dragonsreach visit / first inn / first war with shares), and only
once: a later war shows breaking news (now with per-pair flavour text, war_flavour in make_plugin) -> choose a side ->
war cry. The side menu lost its "How wars work" button. New power "!Exchange: Tutorials" (MGEF 0x984, SPEL 0x985,
MESG 0x986 WRE_TutorialMsg: Welcome note / Tavern Talk / How wars work / Close; script WRE_TutorialEffect ->
RequestTutorials / OpenTutorials), given with the other powers. Test Kit "Welcome note" (page 1) and "Tavern Talk
again" (page 3) are hidden by an always-false condition (GetGlobalValue WRE_BetaOn == -1) so other buttons keep their
numbers. 389 records, 24 scripts. Backups: patches/*.before_k4w2.*.
**k4x (built; user spec 15 Nov ~11:17):** the player has the battle's day to find it; arriving at the place
triggers a real battle; the winner is the last one standing (the player counts for their chosen side; neutral doesn't
count); if the fight is still going when the day ends, the result waits 6 more in-game hours, with a one-sentence
breaking news line. Built: EngBattleDay now makes a pending battle (pbOn, pbDay, pbKind, pbAtt, pbChA/B, pbPw,
pbPlace, pbTarget) and settles it at the next engine day by the dice (EngSettleBattle = the old resolution code,
wLastB = pbDay); BattleSiteCheck (from WarPartyCheck) -> AtBattleSite (named place: current Location name contains or
is contained in the place; raid: target hold's wilds; siege: target city or a location named after it) ->
StartBattle with realOn; WatchBattle -> RealBattleCheck (player +1 for their side unless far away; out of time after
pbDeadline -> more standing wins; tie -> bigger chest); reward 5% of WarChestOf(winner), 100-1500, from tre[winner];
EngEndWar clears a pending battle (a running fight ends as a road skirmish); rumours treat the pending battle as
today; WarTalk uses engine days (fixes a k4w mix of game and engine days). Test Kit page 5 (MESG 0x987): Battle here
today / End the battle day / Today's battle (TestBattle). 390 records. Backups: patches/*.before_k4x.*.
Possible issue: named places are matched by Location name; any that never trigger need their in-game name.
Sim (unisim) still settles battles the same day; the mod settles them a day later.
**k4y (built; user 15 Nov ~11:25):** arrival notes by kind (BattleArrival: "SKIRMISH at ...", "RAID on ..."); a siege
shows a long dramatic Debug.MessageBox ("THE SIEGE OF [CITY]", about a minute to read; non-blocking, so the armies
spawn behind it). Real-battle sizes per side (RealCount, by kind and chest): skirmish 4-6, raid 9-12, siege 16-20
(user picked these; band arrays now 24). An ally (wAlly joined wAllyOf) supplies every third soldier of that side,
dressed in its hold's guard cuirass / helmet / shield (Skyrim.esm ids in DressAsGuard; Eastmarch uses the Stormcloak
cuirass 0xA6D7B and Eastmarch Guard Helmet 0x10559D; shields known only for Reach / Hjaalmarch / Pale / Falkreath)
and named "[Hold] Guard". BETA: BetaSoldierTier (+40 health, +50 armour per GuardTierFor(c), plus GuardSpellId(c)).
Beta now OFF by default (GLOB WRE_BetaOn 0.0; menu text updated); unisim beta=False. No record changes (390).
Backups: patches/*.before_k4y.*.
**k4z (built; user 15 Nov ~11:38):** travelling between warring holds: a warning menu, a 1 in 2 daily chance of five
high-level enemies of the opposing side (neutral: 50/50 which), safe if the player avoids the roads, or an escort
(250 gold, two high-level soldiers of their side, neutral 50/50) who prevents attacks and road skirmishes. Decisions:
"roads" = the warring holds' wilds (outdoors, outside the nine cities), with the note saying how to avoid them
(carriage, or round through another hold); escort until a city or 1 day; warning when leaving a city in a warring
hold, once per game day. Built: WarRoads (from WarPartyCheck), InWarWilds, RoadWarning (MESG WRE_WarRoadMsg 0x988:
Travel on / Hire an escort), Ambush (5 Veterans: +200 health, +200 armour, +40 one-handed / archery, +30 block; named
"[City] Veteran"; time rolled once a day, 0.02-0.15 days later), HireEscort / EscortTick (KeepOffsetFromActor,
SetPlayerTeammate, catch up when > 3000 away outdoors; dismissed in a city, after a day or at war's end), EscortOn
blocks ambushes, the old war-party StartBattle path and new road skirmishes. Tutorial page 1 mentions the roads.
Header stubs added: KeepOffsetFromActor, ClearKeepOffsetFromActor, SetPlayerTeammate. 391 records.
Backups: patches/*.before_k4z.*.
**k4z2 (built; user 15 Nov ~11:47):** an ambush test button; a carriage straight between the two warring holds has
the same ambush risk (spawned on arrival); going via a third hold has none. Map fast travel: left out (user, 11:50: the mod is built for Survival Mode, where fast travel is off; the hold-change check would treat one as a carriage ride anyway).
Private carriages at every inn, the big cities' included. Free return trip: a paid private ride X -> Y gives one free
ride back Y -> X from an inn in Y's hold, within 7 days, no items; a free ride earns none (user). Built: WarTripAmbush
(shares the day's roll: unrolled -> 1 in 2; rolled with an ambush pending -> it happens now), called from WarRoads
(hold change with > 1 game hour between checks = a carriage ride) and CheckPrivateCarriage (no EnterGate
when ambushed); return vouchers rvAt / rvTo / rvUntil (8 slots), ReturnVoucherHere, AddReturnVoucher, MESG
WRE_ReturnTrip<c>Msg 0x989-0x991 (Ride back free / Somewhere else / No thanks); Test Kit page 6 (MESG 0x992): Ambush
now / Road warning now / Return trips (TestRoads). Road warning text and tutorial page 1 updated (carriages straight
across are risky; go round). 401 records. Backups: patches/*.before_k4z2.*.
**k4x original plan:** real battles at the scheduled place: if the player is in a location whose name matches nbPlace
(PlayerRef.GetCurrentLocation().GetName(); farms / walls: in that hold's farms or outside that city) on the battle day,
spawn both armies there (as StartBattle, sized by war chest), with stances by MySide(); the real result decides the
engine battle (winner, control points, market effects) instead of the dice; pay the player a share of the winning
side's war chest if they fought for it (amount to tune; e.g. 5% of the chest, capped); otherwise scripted as now.
Hold the engine battle until the player leaves or the fight ends (about 3 in-game hours max, as the real-sieges plan
in 7d). The explainer already promises fighting and the reward.

## 41. Pending mod-page (Nexus artifact) updates
Apply these to modpage/index.html (and Notes for Nerds) the next time the handoff is updated; then clear the list.
Applied 15 Nov ~12:00 pm ET (mod page republished, version 1794761556-7104; backup patches/modpage_before_15nov.html):
everything up to k4z2, plus a prominent "Built for Survival Mode" banner at the top of the description (user: Survival
Mode is the recommended way to play, make it prominent), Dear Diary as a requirement, an "Alpha updates" changelog,
"Fight for your investments", a Beta features box, and Survival Mode in Compatibility.
Applied 15 Nov ~10:35 pm ET (mod page version 1794799735-6606, backup patches/modpage_before_k4z5.html): the k4z3
rival boost moved out of the Beta box, plus k4z4/k4z5 (rumours, innkeeper loop, small-town rivals, roads, carriages).
Notes for Nerds (a Claude Doc, https://claude.ai/artifact/PdeNvkADZMRX1cGH6Gb5h7): new section "Changes since k4p
(builds k4q to k4z5)" before the closing line.
Applied 16 Nov ~12:00 am ET: k4z6 items (version 1794801552-5e86). Still pending: local stops when they're built.
PENDING (9 Dec, k5lite; the mod page artifact belongs to the old account, so publish a new copy from modpage/):
"Alpha feature" label on war roads; disease in ruined cities removed from the page (lines ~173, 227, 343, 415); real
battles, guard gear, local stops and half-time carriages moved to a "Coming later" list; no test powers mentioned.
PENDING (17 Nov): rename the newspaper to "The Coin and Crown" on the mod page and in Notes for Nerds (Q44); new perk tiers (Q39) once built.
APPLIED 16 Nov ~5:00 pm ET (version 1794864147-53a8, backup patches/modpage_before_k4z8.html), was pending (k4z7): The Skyrim Herald (a daily newspaper, 25 gold from any street child
once a day, read from the Exchange board's "The Herald" button; Skyrim-wide lead story with a woodcut picture, side
stories, the war, movers, a markets strip); local carriage stops (pick your own hold in the private carriage menu,
150 gold each); new caps (big city 15,000 soft / 17,000 hard, 29,000 / 31,000 with a home; small town 7,500 / 9,500,
14,500 / 16,500); perks without a home (discounts and takings half, dividends 1.5% a week vs 3% with a home; guard
gear only with a home, a distinct set per tier); grimmer ruined towns; Close buttons in every Exchange menu; breaking
news pops up once a day in every hold you visit. Notes for Nerds: a "k4z6 to k4z7" section.

### 40g. k4s test results and queued changes (14 Nov, from 2:45 pm ET)
- Test A (Market News pops up by itself): PASS, with notes. Queued:
  1. Required mod on the mod page (section 41): "Dear Diary - Paper SkyUI Menus Replacer SE" by uranreactor (paper menus).
  2. Welcome note: use "News:" style labels (like the in-game messages) instead of "News." for its section titles.
  3. Welcome note, small towns: mention Falkreath in brackets, explaining its market is surprisingly calm.
  4. Welcome note, gambling Jarls: say the player can offer help or ignore it, and a ruin can be a trading opportunity.
  5. Reread the whole welcome note for unclear wording and fix it.
  6. Exchange board (first page): show the soft and hard cap with a brief explainer.
  7. New board button "My shops" left of Portfolio: buying and selling the player's own shops moves there (out of the
     Portfolio).
  8. Portfolio: far less wordy, simpler to read.
- Test B (Portfolio shop buttons, tiers on every page): PASS. Queued:
  9. Portfolio: the tier lines on page 1 only (reverses the k4s "every page" change).
- Test C (long messages split): size PASS; order FAIL: the game stacks newer notifications ABOVE older ones, so a
  split message reads bottom-up (sentence continued above where it started). Queued:
  10. Note(): send the pieces in reverse order (last piece first) so the stack reads top to bottom, and split only at
      sentence ends where possible. Battle news not seen yet (needs a war: !Test: War Party, then days pass; covered
      by tests 20/24).
- Test D (caps): skipped for now.
- !Test: War Party in Whiterun said "Whiterun's hold has no neighbor on the other side of the war": EngTestWar only
  picks a rival by EngRivals (bordering, opposite civil-war sides, not in the 60-day cooldown after a treaty or white
  peace). Likely the player's holds are on one side (civil war progress) or a cooldown from the k4q war tests. Queued:
  11. The test power falls back to any bordering hold (ignoring side and cooldown), saying which rule it bent.
- Test E (guard gear) FAIL. Check guard (Whiterun guard): guard yes, upgrade + downturn abilities yes, tier 3 (city tier
  3), downturn 0/0, tier 3 armour effect ACTIVE, weapons effect active; wearing Whiterun Guard's Armor / nothing (hands)
  / Fur Boots / Whiterun Guard's Helmet. Weapons (Ebony sword/bow) were added to inventory. So SPID, the globals and
  the conditions work; WRE_GuardGearEffect runs but the armour never goes on. Likely causes: the "not in view" wait
  (player watching the guards: retries every 4 s, gives up after 60) and/or EquipItem on an outfit NPC not taking.
  Queued:
  12. Gear effect reports its state on the guard (new faction WRE_GearState, rank = waiting in view / applied /
      equip failed / no gear set), shown by Check guard.
  13. The Test Kit's guard-tier step sets GearNow for that hold, so test changes happen at once even in view.
  14. Stronger equip: if EquipItem doesn't take, unequip the guard's own piece, equip ours again, re-check; if it still
      fails, put their own back on (never naked) and record "equip failed".
- Test F (guards in a downturn): PASS on gear. Major problems reported (some across several builds):
  15. Skeevers in ruined MAJOR cities: halve the count (24-32 -> 12-16) for performance; small towns unchanged.
  16. Ruin makes NPCs hostile: townsfolk and guards fight the skeevers and each other, guards kill civilians, civilians
      attack the player. Suspects: (a) k4s bodies are placed ALIVE and only killed after the inventory strip (several
      frames): a live bandit or guard spawn near real guards starts fights; fix: place bodies disabled, set Aggression 0,
      kill, then enable; (b) skeevers (24-32, Confidence 1) trading blows with townsfolk, stray hits turning everyone
      hostile; fix: skeevers Confidence 0 (flee), fewer, and spawned away from crowds; (c) the burning townsperson.
      Investigate and fix all three; check in game.
  17. Performance: spawn skeevers, bodies and beggars a few at a time (a queue over several seconds), not all at once.
- Test G (second shopkeepers) FAIL at Radiant Raiment: Taarie didn't change. Cause: SecondTrader's ids (Taarie 0x0198AC,
  Hermir 0x01B136, Ulfberth 0x0D15B0) look like BASE ids, and Game.GetForm(base) as Actor is None; the fallback
  (cell owned by a faction) found nobody. Queued:
  18. Find second shopkeepers by scanning the shop cell for: an actor whose base matches the known ids, or anyone who
      shares the owner's VENDOR faction (a faction with a merchant container, Faction.GetMerchantContainer), not the
      owner, a child, a guard or a follower; remember the ref once found. Ulfberth (Warmaiden's) stays excluded.
- Test H (shopkeeper death news): mostly PASS. Queued changes (user):
  19. Murder by the player:
      - if the player was detected (a bounty for it in that hold): the news names the player as the killer, and the
        player can't trade in that hold until the bounty is paid; a message tells them so;
      - if undetected (no bounty, e.g. a sneak kill): the killer is "unknown, still on the loose" and the hold goes into
        a panic;
      - if the player is caught (jail or bounty paid): no automatic panic, but a panic the death would have caused
        anyway can still happen;
      - murder news breaks 2-24 game hours after the death (random), as "<owner>'s body was discovered..." with a story.
  20. Any other death (dragon, bandits, other hostiles, animals, undead): the story breaks at once, with its effects.
  21. (Test H follow-up) Opening the Exchange in a hold where the player murdered a shopkeeper (detected) shows:
      the Exchange can't be used there until the hold's bounty is back to 0.
- Test I (Ticker hold-wide news): the story shows in the Ticker's city news (column 3) correctly. Queued:
  22. Every test event that moves prices (hold shock, shop news, penny stories, collapse, rally, panic, ruin...) applies
      its full move AT ONCE, as if it had just happened at the turn of the day, so the player sees the jump or fall and
      the Ticker shows the % straight away. Retest I after the build.
  23. (Test H follow-up) The bounty-block message has flavour ("Justice must be served!" or similar). When the player
      pays the bounty: a new news story "killer apprehended", with a 1-in-3 chance of a small market boost.
- Test J (protection grace hour): PASS (user typed "Test I success" for it). Queued:
  24. Protection lasts 48 game hours, then must be renewed: a flavour message from the sellsword demanding payment to
      extend it (offer again).
  25. Make it clear (protection offer / Crime text) that a pickpocketed player can reverse-pickpocket the gold back.
- Test K (disease) FAIL: the "you caught <disease>" message showed, but no disease was actually added. Suspect Survival
  Mode (ccQDRSSE001) replaces the vanilla diseases with its own "advanced" ones (UESP lists Survival ids like Brain Rot
  FExxx82E, Bone Break Fever FExxx830 for the normal stage), so the vanilla AddSpell doesn't stick. Queued:
  26. After adding, check the player really has it (short wait, HasSpell / any disease); if not, try the Survival
      Mode version from ccQDRSSE001-SurvivalMode.esl (look the ids up on UESP at build time), then
      Actor.DoCombatSpellApply; only show the message when a disease really took.
- Test L (high-Speech rumour sources): PASS. Note:
  27. A split rumour: the first line shows at the normal size, but when the second line appears above it, it's a bit
      bigger. Make every piece of one message the same size (likely the size re-apply after each notification; send
      the pieces with the same tier and re-apply the size once after the last piece, or before each).
- Testing PAUSED at 8 pm ET (user). Still to test from k4s: D (caps), M (ruined-city look), N (Crime Rampant text),
  then k4r leftovers 17, 19, 22, 25, 26, 1, 16; war tests 20, 21, 23, 24, 15 wait for queued fix 11. Retest after the
  next build: A-notes, C (order), E (guards), G (second shopkeepers), I (instant test moves), K (disease).

### 40i. Queued after k4t (14 Nov, 8:20 pm ET, user)
How the rival boost works (for reference): RivalGain(b, loss): gain = loss x 0.5, capped at 15%; for each rival city
of the shop's city (fixed pairs, big five only: Whiterun-Riften, Whiterun-Markarth, Solitude-Markarth,
Solitude-Windhelm, Windhelm-Riften), the shops of the same kind there share that gain (one shop: +15%; two: +7.5%
each). A shopkeeper death passes loss 0.75, so the cap applies: +15% split. Small towns have no rivals. The news
("<shop> Picks Up <city>'s Orders") is posted to the RIVAL city's Market News with no pop-up, so the player only sees
it by opening the Exchange there; that is likely why it never showed in tests.
1. Exchange board: show the city's rival cities under the title in capitals (e.g. "RIVALS: RIFTEN AND MARKARTH"); the
   pairs are fixed, so the board text can carry them. (Message boxes can't do bold; capitals stand in for it.) Small
   towns: "RIVALS: NONE".
2. Make the rival-gain news visible: pop-up when the player is in the rival city, a line in the Ticker's city news
   there, and one line at the end of the original story ("Traders are taking their orders to <shop> in <city>.").
   Check it fires on shopkeeper deaths and on other big falls that call RivalGain.
3. EXPERIMENTAL / OPEN QUESTION (not built; come back to it): a replacement shopkeeper appears in a dead owner's shop
   exactly one game day after the death (a new NPC who runs the shop, so it can trade again).
4. EXPERIMENTAL / OPEN QUESTION (not built; come back to it): on a shopkeeper death, drop the 15% cap so the rival
   boost is the full half of the death drop (0.75 x 0.5 = +37.5%, split among the same-kind shops in each rival city
   as now). Sim-check its effect on rival prices before deciding.

### 40j. Mini game (14 Nov, 8:35 pm ET)
Artifact "Skyrim Exchange: The Mini Game" (slug 40e0b472-d5a2-4928-a7f7-f5e60b970c0b). Source: /home/claude/minigame
(game_src.html + run.json -> index.html; included in the code zip). Prices follow sim seed 1, 120 days, rally
settings final, EXPERIMENTAL OFF (war Whiterun vs Windhelm days 9-34, Windhelm sacked day 34, ruins Morthal 55-70,
Dawnstar 8-23, Winterhold 41-117). Rules (user): 500 gold start; 10 s a day; Thane of up to 3 holds (add / drop);
carriage 35, 65 once the player has had 1,000 gold; tap a hold for its ticker; Exchange (buy at price, sell 97%,
caps 16,000 / 8,500, 2.5% weekly dividends); news feed; war box with an animated map line and battle tally; no selling
anywhere during a war; join the next battle in a warring hold (+1/3 to win, lose = 100 bounty; an upset reverses the
swing via price multipliers); sack halves the player's shares there; ruin: offer help in the town, plead with a Jarl
where Thane -> help lands in 3 days (the town then follows the run's own recovery, shifted earlier), dividends doubled
2 weeks, no trading that town until then; kill a shopkeeper: shares sold first, shop -75% and closed, rival same-kind
shops +15% split, 1 in 4 caught = 350 bounty.
- Mini game now a race (user, 8:44 pm): turn 500 into 5,000 net worth (gold + shares); win screen with days taken; best run kept in the browser (localStorage, per device). The artifact is shared publicly.

### 40k. The honest race in the sim (14 Nov, ~9:30 pm ET; EXPERIMENTAL OFF)
unified/race.py (agent: two_agents "B" via the auto-copy two_agents_race.py with caps 16,000 / 8,500) plus sim
additions in unisim.py (backup unisim_before_race.py; no change without a player, checked): PLEAQ (the player's plea
lands: freeze lifted, ruin ends), murder(k) (mod OwnerFalls: -75%, normal value -40%, rival gain), and the player
namespace gets pleaq / murder / dead / battles. Rules: 500 gold, start after the first 31 days, a year max; rides 35,
65 once 1,000 gold seen; Thane cap 3; plea (help in 3 days, dividends x2 for 2 weeks, no trading the town until then);
murder (1 in 4 caught, 350); join battles where shares are held (+1/3, lose 100); the mod's seizure and sack.
Speech 30 = the 25-49 tier (no day-specific tips, 30% false); Speech 100 = 4 days ahead, 3% false. 200 runs each:
- Speech 30: 5,000 in 58% of runs, median 306 days (best 172); 2,500 in 68%, median 278 days.
- Speech 100: 5,000 in 80%, median 215 days (best 76); 2,500 in 86%, median 192 days.
- Where the money came from (per run, average): Speech 100 tip trades ~3,900 gold, bargains ~680, ruin recoveries
  ~200; Speech 30 bargains ~2,700, ruin recoveries ~530. Speech 100 murdered ~3.8 shopkeepers a run (26% caught);
  pleas ~1.5-1.8 a run at both levels.
- (15 Nov) Murder study, Speech 100, 200 runs. Normal rules (15% cap): murder on 161/200, median 215 days; off
  156/200, 222 days; ~755 kills, +360 gold of share gain per kill (median), cost 65 (median; mean 150 with bounties);
  first kill ~day 184. EXPERIMENTAL "half the crash" (+37.5%, no cap; unisim rival_gain(uncapped) behind
  O.experimental, murders only; race.py EXPERIMENTAL=1): murder on 175/200, median 169 days, ~1,260 kills, +474 per
  kill (median), first kill ~day 116; off unchanged (156/200, 222). Not in the mod.

### 40m. Bigger battles, tuned in the sim (15 Nov, ~10:50 am ET; EXPERIMENTAL OFF, BETA ON) - CONFIRMED by the user, built in k4v
unisim `battle2` (default True since 15 Nov; backup unisim_before_battle2.py): battle_effects2 = a fixed
cut / bonus (b2_fix: skirmish 0.976 / 1.016, raid 0.97 / 1.02, siege winner 1.03, failed siege defender 1.03 and
attacker as before 0.95 + 50% sell-off) plus real battle-day orders (one_trade / battle_trade: each shop of the hold
moved by b2_press via its traders' main and reserve shares, its whale and outsiders' shares, or the winners' cash up to
b2_cash 0.7; b2_press skirmish 0.20 / win 0.09, raid 0.25 / win 0.105, siege win 0.27, failed-siege win 0.155).
A sacked city: do_sack as before, then sack_to_ruin: its shops are sold down to b2_ruin 63% of normal value (fixed cut
for whatever selling can't reach; the Jarl's stake too), so a sack always ruins it.
Results (battle-day medians, 200 runs): skirmish +8.2 / -8.3; raid +9.9 / -10.6; failed siege defender +14.8,
attacker -7.5; siege taken winner +14.9, sacked city -33%. Sacked cities ruined: 98% big (55 of 56), 100% small;
ruin lasted median 16 days (big) and 26 (small). Whole market after a year +49.6% (off: +50.5%). Honest race (beta on):
Speech 100 172/200, median 173 days (off: 175/200, 169); Speech 30 109/200, 297 (off: 120/200, 304).
Ruin timing for the user: a sack's city can't turn for 12-17 days; small towns stay ruined at least 12 days (a plea
ends it); big cities leave ruin once back above 70% of normal value.

## 42. Test round on k4z4 and the k4z5 queue (15 Nov, 7:40-10:20 pm ET)
### 42a. Built: k4z4 (15 Nov, ~3:52 pm ET)
Hulda (Bannered Mare, display name "Hulda" in Whiterun's hold) adds a line about her wife to half her rumours
(asked, chatted, shop lean-in, war talk), 4 lines per Speech band (<30 silly / 30-64 / 65+). HuldaAside also updates
the stored rumour text so Market News matches. Script only; esp unchanged from k4z3. Backup: patches/WRE_Market.before_k4z4.psc.

### 42b. Test round on k4z4 (15 Nov, from 7:40 pm ET): queued changes
- Test 1 (Hulda's wife) PASS. Queued 1: rumour pop-ups vanish before they can be read; make them stay longer
  (HUD notifications have a fixed time: options are a message box with Ok, or posting the rumour again / in pieces).
- Test 2 (k4z3 death rival boost, beta off) PASS. Queued (user, 7:45 pm):
  2. The innkeeper can be asked several times in the same hour (drop the ~1 h lastInnAsk wait).
  3. Patrons: each patron can pass on up to 3 different rumours a day (small chance each chat), beyond the
     2-per-inn-visit cap. Default kept: 35% a chat.
  4. Travelling strangers (non-hostile NPCs outside cities): 20% a chat (was 10%). Default kept: Speech 75+ gate (confirm).
  5. Shopkeepers: 25% a chat (was 8%, once a day per shop). Everyone who isn't an innkeeper draws from this same
     extra pool; accuracy and detail follow the Speech tier as normal.
  6. Opening the Exchange: the news and rumour pages are plain boxes with just Ok (no Next / Previous menu).
- Test 3 (k4z2 ambush button) PASS (veterans spawned, Stormcloak side vs Whiterun). Road warning button not reported.
  Queued (user, 8:30 pm):
  7. Remove the old guaranteed road skirmish on every trip (EngRoadSetup -> StartBattle in WarPartyCheck). Keep
     StartBattle for the k4x scheduled battles and the ambushes.
  8. "The roads" start well away from the city: the warning (and ambushes) only once the player is out on the open
     road between the two warring holds, not just outside the gate (Whiterun's farms/stables area is still safe).
     Default: about 14,000 units (~200 m) from the city's gate; tune in game.
- Test 4 (carriage straight between warring holds): no ambush; user thinks carriage ambush doesn't work. Queued:
  9. Investigate WarTripAmbush (called from WarRoads on a hold change with > 1 game hour gap, and from
     CheckPrivateCarriage); Test Kit button "Force ambush on next carriage ride".
  10. Carriages take the shortest main-road route: a ride is risky if that route crosses straight from one warring
      hold into the other (e.g. Whiterun-Windhelm war: Whiterun -> Winterhold and Windhelm -> Falkreath are risky;
      Whiterun -> Riften then Riften -> Windhelm is safe). Route table of the 9 capitals to be shown to the user first.
  10 (approved 8:48 pm with the inline route map): road graph between capitals (edges by holds crossed):
     WR-FK, WR-RI (south road via Helgen/Ivarstead: Whiterun, Falkreath, Rift), WR-WH, WR-DS, WR-MO, WR-MA, SO-MO,
     SO-MA, WH-WI, WH-RI, WH-DS, DS-WI, FK-RI. Carriage takes the shortest route (map distance); a ride is RISKY if
     the route passes through BOTH warring holds anywhere. Precompute a 9x9 table of hold masks in make_plugin / {{GEAR}}.
- Tests 5, 6 skipped (until the carriage fix). Test 7 (private carriage offer in big-city inns) PASS. Queued (8:55 pm):
  11. Private carriage menu gets a "Local stops" button: up to 9 points of interest in the current hold (small towns
      and worthwhile stops), 150 gold each. Draft the list per hold and show the user before building.
  12. The city you're sitting in is not offered as a destination (no "Whiterun" from the Bannered Mare); from any
      other inn in a hold, a ride to that hold's own city costs 150 gold.
- Test 8 (free return trip) mostly PASS. Queued (9:00 pm):
  13. Private carriage arrival: put the player at the city's normal fast-travel spot (its map marker, the usual
      arrival point), not a random spot in the city (Whiterun -> Riften landed somewhere odd).
  14. A free return trip gives NO mead or soup (it did).
- Test 9 (road warning menu) PASS. Escort FAIL: only 1 of 2 appeared and it didn't follow. Queued (9:05 pm):
  15. Escort fix. Suspects: KeepOffsetFromActor overridden by the soldier's own AI package (needs EvaluatePackage /
      re-applied each tick, or a proper follow: Actor.SetPlayerTeammate + a follow package if one can be borrowed
      from Skyrim.esm); the second spawn may land inside the wall / under ground (MoveTo offset) or be deleted at once
      if CityOfPlayer() >= 0 right outside the gate (EscortTick's "done"). Spawn both at a safe spot behind the player,
      check both exist, re-apply follow every tick, dismiss only after really entering a city.
- Test 10 (road ambush) FAIL. Found: WarRoads only ambushes when !warOn, and warOn is the OLD road skirmish, which
  starts on every trip out of a city (item 7), so it blocks the ambush. Item 7 fixes it. Queued:
  16. Test Kit page 6 "Road status": today's roll (hit/miss/not rolled), time until the ambush, escort state.
- Test 14 (How wars work tutorial) PASS with changes. Queued (9:15 pm):
  17. Rewrite ALL tutorials (Welcome note, Tavern Talk, How wars work; the Tutorials power shows the new ones) for a
      first-time player with no knowledge of the systems: clearer wording and grammar, no percentages (explain each
      battle type's effect in general words), up to 5 pages each, every page fits (How wars work p3, 3rd paragraph's
      last sentence ran off). Show the draft text to the user before building.
- Test 15 (skirmish arrival) FAIL: note OK, but only 6 Stormcloaks spawned, no Imperial (Whiterun) side, no fight.
  Suspect: the Imperial leveled soldier id 0x01FC5B (LCharSoldierImperial) doesn't resolve to a spawnable actor, so
  every Imperial spawn returns None (battles, escort for an Imperial-side player; ambushes worked because the enemy
  was Stormcloak, 0x01FC5C). Queued:
  (User checked: both ids spawn fine in the console. New suspect: placement. Each band spawns 1,300-1,700 units
  away at the player's angle +-20 degrees; right outside Whiterun's gate one band can land inside the walls or up the
  cliff, stuck and never reaching the fight. Same likely for the escort (1 of 2).)
  18. Spawn bands and escorts at safe spots (close to the player, which is on navmesh, then let them run out), check
      each spawn is loaded and on the ground; fall back to a known Imperial Soldier base
      if one fails; StartBattle refuses with a note if either side spawned nobody; Test Kit shows how many each side
      spawned.
  Retest in open ground: "Today's battle is now in Whiterun", then nothing. Likely the first battle (or an old road
  skirmish) is still "on" (warOn / realOn) with its stuck soldiers, which blocks a new one. Queued:
  19. "Battle here today" first ends any battle or skirmish in progress (clears its soldiers), then starts fresh.
- Test 16 (rivals on the board) PASS. Queued (9:30 pm):
  20. Small towns that border each other are rivals too: Morthal-Dawnstar, Dawnstar-Winterhold (Falkreath has no small-
      town neighbour: stays NONE). Board line, rival gains and rival news as for the big cities. Market change: add to
      the sim's rival_gain too (parity) and sim-check.
- Tests 17 (rival news), 18 (beta switch), 19 (Tutorials power) PASS. Test 20 (inn war talk) PASS. Queued (9:40 pm):
  21. Innkeeper ask menu loops: after each answer it shows again, so the player keeps asking (rumours and war talk)
      until both are used up for the day (each option disappears / says so when spent). "Never mind" closes it, and
      the menu doesn't come up again with that innkeeper until the area is reloaded (player leaves and comes back).
- Test 21 (no shares, no pop-up) PASS. Queued (9:45 pm):
  22. !Test: War Party applies the outbreak at once (like the other test events): the war's panic / sell pressure
      moves prices immediately, and the breaking news shows in Market News and the Ticker (with the move) straight away,
      not at the next market day.
- Test 23 (guards) FAIL (screenshot 9:57 pm): Check guard: tier 3 (test override), downturn market 0 / gear 0, armour +
  weapons effects active, but "Armour script: downturn (no upgrade gear)"; still wearing Whiterun Guard's Armor /
  nothing / Fur Boots; weapons (Orcish bow) added to inventory but not used. Cause: WRE_GuardGearEffect.InDownturn()
  uses guard.HasMagicEffect(Lean/Ruin); the downturn ability's effects are on every guard (conditioned), and
  HasMagicEffect counts them even when their conditions are false, so the gear script always thinks "downturn". Queued:
  23. InDownturn() asks the market instead: Market.GuardDownLevel(Hold) > 0. Same check in the weapon effect if it has
      one; and equip the new weapons (EquipItem) instead of only adding them. Retest 23 and the old guard tests 7, 8.
- Test 24 (second shopkeepers) PASS. Test 25 (disease) FAIL: message shown, but no disease in Active Effects.
  Likely: AddSpell puts the vanilla disease in the spell list (so HasSpell / PlayerIsSick is true and the message
  shows), but Survival Mode switches vanilla disease effects off and uses its own versions, so nothing is active.
  Queued:
  24. When Survival Mode is on (global 0x826 in ccQDRSSE001-SurvivalMode.esl), give the Survival version of the
      disease directly (look up all 6 ids on UESP; 0x830 Bone Break Fever, 0x82E Brain Rot known) and remove the
      vanilla one we added; judge "sick" by the Survival / vanilla spell actually given, and only then show the message.
- Test 26 (test events move prices at once) PASS. Queued (10:10 pm):
  25. Rally and panic news is too bland: many more lines picked at random, built around each hold (its people,
      places, Jarl, trades), with drama and flavour (also cool-off lines). Samples to the user before building.

### 42c. k4z5 built (15 Nov, ~10:30 pm ET; delivered as k4z5b)
Patch patches/k4z5.py (applied once) + make_plugin (Test Kit page 7, small-town rival names) + exchange_data RIVALS
(5,6), (6,8) + header stubs (Spell.GetNthEffectMagicEffect, ObjectReference.GetPositionX/Y/Z). Items done: 1-10,
13, 15, 16, 18-24 (12 and 11 wait for the local-stops list; 14 needed no change: the free ride gives nothing, the
food was most likely the inn's own meal; 17 and 25 are drafts). Records: 403 (+1 MESG WRE_TestKitMsg7 0x993), no
ids moved. Backups: patches/WRE_Market.before_k4z5.psc, make_plugin.before_k4z5.py, src_before_k4z5/.
Sim (EXPERIMENTAL OFF, BETA OFF; unisim rival_small=True default, backup unisim_before_k4z5.py; rival_small_test.py,
200 years): Morthal 4.1 boosts a year, Dawnstar 13.1, Winterhold 2.0 (about +6.8% each); growth and worst drops about
unchanged (Morthal 115 -> 100% median, within noise). User: keep sim runs small (15 Nov 10:25 pm).

### 42d. Queued for k4z6 (15 Nov, 10:51 pm ET)
- Approved drafts: patches/k4z6_drafts.md (A local stops, B tutorials, C rally/panic/cool-off stories).
- Side wording pass: everything naming a side follows who holds the city now (troop names like "Windhelm's Stormcloak
  veterans", war cries, breaking-news slants, the new draft lines, Ulfric/Imperial references).
- Murder discovery (user): a WITNESSED kill (bounty) is found 1 game hour later; 2-24 hours only for a stealth kill.
- Sim parity (user asked): battles settle the next day (as the mod's pending battle); murders found as above
  (witnessed: same day; stealth: 2-24 h, about half next day).

### k4z6 built (15 Nov, ~11:55 pm ET)
- Tutorials rewritten (approved drafts B): TutPages(which) walks any number of pages (Next/Close, Back/Next,
  Back/Done); ids from {{GEAR}} TutPageCount / TutPageId. Welcome 4 pages (0x8D2-0x8D4 + new 0x994), Tavern Talk 3
  (0x8C9, 0x8D9 + 0x995), How wars work 4 (WAR_EXP + 0x996). ShowWelcomeNote / WarHowPages / Tavern calls use it.
- Rally / panic / cool-off: news_text HOLD_RALLY / HOLD_PANIC / HOLD_COOL per hold ("any" + "imp" / "sc" variants),
  generated NwRallyHold / NwPanicHold / NwCoolHold(c, side); two in three use the hold's own line (HoldSide(c)).
  Two more general lines each for rally and panic. Backups: patches/news_text.before_k4z6.py, news_gen.before_k4z6.py.
- Side wording: lines that named a side are now neutral (Castle Dour's officers, Windhelm's toast, Solitude's
  garrison orders, Windhelm's soldiers, the Jarl's soldiers in Falkreath, the Solitude and Windhelm war cries, WAR_TROOPS
  in the war menus). Breaking-news slants already followed sideC at runtime. Left: allies dressed as their hold's guards
  (DressAsGuard) use fixed cuirasses (Eastmarch = Stormcloak) whoever holds the hold.
- Murder discovery: witnessed (bounty) 1 game hour, stealth 2-24 hours.
- Private carriage: from another inn in a hold, its own city costs 150 (from inside the city: "already here").
- NOT built: local stops (drafts A): no safe source here for the map-marker reference ids of the 60 stops.
- Records 406 (+3 MESG), no ids moved. Mod page updated (version 1794801552-5e86).

### 42e. Test run (67 list) resumed on k4z4, 15 Nov 11:05 pm ET (user rule: finish the run, then install k4z6, rerun
### failures in the order they failed (pre-27 first: 4, 10, 15, 23, 25; skipped 5, 6, 11-13 too), then new tests)
- Test 27 (ruined city, k4t 7): skeevers 12-16 a few at a time PASS; nobody hostile PASS. FAIL: no burning NPC /
  burning corpse appeared. Queued (user, 11:10 pm):
  Q1. Exchange board text rewritten on the tutorials' principle (plain words for a first-time player).
  Q2. Ownership rewards without a home: every tier reachable normally without a home; shop discounts halved without
      one (5 -> 2.5, up to 5 with a home, etc.); takings / rewards worse without a home, better with; dividends 1.5% a
      week without a home, 3% with one (was 2.5%). Explain in the tutorials without exact percentages. Market change:
      sim the dividend change. (Interpretation to confirm: tier thresholds no longer doubled by a home.)
  Q3. Ruined-city bodies x3; each keeps only its own gear (a dead Falkreath guard his armour, a bandit his), farmers,
      beggars and the like in ragged robes; a dead bird now and then; living beggars x2. Every new spawn follows the
      queue principle (few at a time; order: clothes / armour, skeevers, then bodies and beggars).
  Q4. Fix the burning townsperson / burning corpses (never appeared).
- Q2 confirmed by the user (tier thresholds not doubled by a home; without a home discounts and takings half; dividends
  ~1.5% / 3% a week). Test 28 (murder) skip: addressed in k4z6. Test 29 (protection) skipped.
- Test 30 (board) PASS. Queued Q5: every buy / sell menu in the Exchange gets a Close button to the right of Back
  (closes the whole Exchange).
- Test 31 (welcome note) skip: addressed in k4z6. Test 32 (caps) PASS. Queued Q6 (11:20 pm): guard upgrade tiers
  apply only if the player owns a home in that hold (big cities too); each of the 3 tiers gets its own distinct armour
  set per hold (no piece shared between tiers, e.g. Whiterun's Steel Plate is in tiers 2 and 3 today); weapons by tier
  unchanged. (The armour never went on before k4z5's fix, which is likely why only one look was ever seen.)
- Paused at test 36 (11:30 pm) for two queued changes, confirmed by the user 11:51 pm:
  Q7. Shopkeepers' clothes in a ruin: owners of shops the player holds nothing in drop to rags; owners of shops the
      player is invested in keep their normal clothes (or their earned upgrade).
  Q8. Owner outfit thresholds: outfit 1 at the no-home tier-2 amount (big 10,000 / small 3,750), outfits 2 and 3 at the
      with-home tier 2 and 3 amounts (big 20,000 / 29,000; small 7,500 / 14,500), counted from 97%.
  Q9. Guard upgrades the same way at city level (gold invested anywhere in the hold): big city 10,000 / 20,000 /
      29,000 (small towns assumed 3,750 / 7,500 / 14,500), still only with a home there (Q6).
  Q10. Hard cap = soft cap + 2,000 in every case (show the user the new cap table before building).
  Q11. Gambling ruin wording: drop "rescuers come in 2-3 weeks"; say rescuers will hopefully come; the menu's "could
       take weeks" becomes "could be soon or could take ages".
- Test 36 (gambling ruin breaking news) FAIL: showed in Winterhold, not on entering Windhelm (today a breaking story
  is shown again only in the FIRST city entered afterwards). Queued Q12 (user, 16 Nov ~12:00 am):
  breaking news reaches holds in order of distance from the event, all on the same day (nearest first, a few game
  hours apart); it pops up once per day in EACH hold the player visits (Windhelm, then Riften the same day: both);
  Market News lists it once. News timing only changes what the player sees, not prices (check the gambling-ruin
  freeze and rescuers don't key off the news).


## OPEN QUESTIONS (user rule, 16 Nov 12:02 am): asked before EVERY build with "Build it" / "Skip (ask again next
## build)" (and "Drop"); a skipped one stays here and comes back before the next build.
- OQ1. Breaking news spreads by distance: nearest holds hear it first, the farthest last, a few game hours apart, all
  the same day (no market effect).
- OQ2. NPCs trade on the same rumours the player hears (section 30; on hold since 13 Nov). Still undecided: whether a
  false bad rumour mirrors a false good one.
- OQ3. EXPERIMENTAL (sim only): inflation / gold sinks; bad weather in ruined holds (log only); shopkeeper murders in
  small towns; a replacement shopkeeper a day after a death.
- OQ4. A Jarl investing in one player-held shop: cap the normal-value raise (about +25%) if it ever becomes a feature.
- OQ5. A cap of +-35% on single-day moves for the cheap shops.
- OQ6. War-free-year growth came out about +31-33%: worth a check.
- OQ7. Seized shares in the sim: how often a sack catches a typical investor and what it costs.
- OQ8. Local carriage stops (approved list): need map-marker reference ids from Skyrim.esm (SSEEdit, or another source).
- OQ9. Allied soldiers dressed as their hold's guards use fixed cuirasses (Eastmarch = Stormcloak) whoever holds it.
- Tests 37 (Speech progress) and 38 (rallies and panics) PASS. Testing PAUSED by the user after test 38 (16 Nov,
  ~12:05 am ET). Resume at test 39 = k4r 26 (rescues and the plea), then k4r 1, 16, then war tests 20, 21, 23, 24, 15,
  then the untested k4y 2-6, k4x 1-8, k4w2 1-3 and 6-7, k4v 1, k4t 6. Then install k4z6 and rerun the failures in
  order (4, 10, 15, 23, 25, 27, 36; and skipped 5, 6, 11-13, 29, 35), then the new tests.
- Q13 (user, 16 Nov 12:11 am; sample shown: exchange/previews/newspaper_sample.png from mock_newspaper.py): a
  NEWSPAPER screen built like the Ticker (SWF display list + a few vector woodcut icons). One Skyrim-wide edition a
  day with the day's most important news from every hold (even news that wouldn't reach the player's hold), heavily
  dramatised; lead story with a picture by kind; smaller stories; a markets strip. Bought from any child once a day
  (talk to them: a menu); once bought, a "Newspaper" button appears on the Exchange board to open it; closes like the
  Ticker. Name, price and the button's reach (board needs Thane) to settle with the user.
  Q13 settled (user, 12:20 am): sample approved; 25 gold from any child, once a game day; read from the Exchange board
  only (Newspaper button after buying; no separate power). Queued for the next build.
- Newspaper sample (16 Nov 12:15 am): Windhelm's picture redrawn as a properly burning city (flames from the keep,
  houses and walls, lit windows, smoke puffs, embers, red-orange sky, the burning gate). Woodcut pictures for every lead
  kind will follow that style. In progress (user approved 12:17 am, ETA 30-40 min): 10 sample front pages from 3 real
  sim years (EXPERIMENTAL OFF, BETA OFF), each with a different kind of lead story; script
  exchange/previews/newspaper_samples.py.
- 10 sample Heralds rendered (16 Nov ~12:50 am; exchange/previews/herald_01..10_*.png, script newspaper_samples.py):
  sims seeds 1-3 (EXPERIMENTAL OFF, BETA OFF), each page led by a different kind (sack, war, siege held, raid,
  gambling ruin, rally, panic, peace, revenge, small-town boom), side stories from that day and the day before, real
  moves in the strip; a woodcut picture per lead kind. Lessons for the real build: pick the lead by importance AND the
  day's real move; Jarl pronouns; at most 2 stories of a kind (rival gains once) in the side column; fit headlines.


## 43. Since the 12:20 am handoff (16 Nov, 12:50-1:20 am ET): player actions in the sim, Herald rounds 2-5
### 43a. Sim: EXPERIMENTAL now means "player actions" only (ON by default)
- The old four experimental items left the sim's toggle (kept as open question OQ3). unisim.py (backup
  unisim_before_pa.py): pa_battle 0.25 per battle (player's side wins pa_odds 0.8); pa_murder 1/45 a day (seen 50%:
  found at once; unseen: same or next day, plus a panic); pa_save 0.15 a day for a gambling-ruined small town after 3
  days (plea); pa_trade 1/12 a day (city-wide buy / sell-off / one-shop buy; stakes tracked for "major shareholder").
  r.player_log. race.py and other agents also run with player actions unless experimental=False is passed.
- Honesty fixes from the image walk-through: player trades no longer FORCE a rally or panic (only real trading); a
  sell-off only sells shares the player owns (needs 3,000+ gold in that city); player trades move prices at the mod's
  player strength (half an NPC's); buys respect the no-home caps (16,000 big city / 8,500 small town); the plea also
  brings the five richest Jarls not at war buying in that day, as in the mod.
- Results (EXPERIMENTAL ON, BETA OFF): a city-wide buy is followed by a rally within 2 days 21% of the time (238 buys),
  a sell-off by a panic 18% (148); plea-day move median +59% (40 pleas over 8 years; range -19% to +209%; older mod
  tests ~+42%).
### 43b. The Skyrim Herald samples (Q13; queued with extras 1 player headlines, 3, 4, 7, 8)
- Round 2 (herald2_*, newspaper_samples2.py): the Dragonborn in the headlines, war box, biggest movers, a quiet day,
  per-city outlines.
- Round 3 (herald3_*, newspaper_samples3.py, EXPERIMENTAL ON): player credited for a rally / panic only when one really
  starts (and no won battle that day in that hold), else "buys into" / "sells out of"; the lead never repeats below;
  thin days fill from the last 3 days ("Yesterday" / "N days ago"); "a rally is starting" instead of 0%. The 10 stories
  (kept identical in rounds 4-5): murder s3 d356, battle s1 d66, plea s1 d52, rally s1 d320, panic s2 d147, shop buy
  s3 d359, sack s2 d205, siege s2 d277, raid s3 d258, quiet s1 d75.
- Round 4 (newspaper_samples4.py) and round 5 (newspaper_samples5.py, herald5_*), pictures only. User verdicts on round
  4: 1 good, 4 and 5 decent, 7 good; changes made in round 5: 2 without "The Dragonborn" label; 3 redrawn (five crowned
  Jarls in hold colours carrying gold, ruined houses, Dragonborn leading); 6 redrawn (owner holds up the deed, gold
  sack labelled with the stake); 7 gets a WHITERUN label (reading of the user's "Whiterun sacked"; confirm); 8 no
  arrow lines, big broken ladders, archers with bows; 9 farm named (FARMS: Pelagia, Katla's, Hollyfrost, Snow-Shod,
  Salvius, Half-Moon Mill, else "<CITY> FARM"); 10 redrawn (flat price board, Exchange clerk asleep, cat).
- Rule for the pictures: every picture carries labels (hold names on banners, town / farm / shop signs) so it reads
  without the caption.
### 43c. Blind picture test (user idea, 16 Nov ~1:15 am)
- A fresh agent sees only the caption-free crops (shuffled, renamed letters) and 16 possible events (the 10 real kinds
  plus 6 decoys: peace treaty, bankruptcy, rival shop, war declared, dividends, disease); it gives a first-look pick,
  confidence 1-5, a second guess and what confused it. Small picture changes are judged by its score.
- Round A (herald5 before tweaks): 10/10, average confidence 4.2. Round B (battle soldiers spaced out, plea Dragonborn
  moved clear of the houses, bigger ladders, WHITERUN label): 10/10, 4.6. Remaining doubts: siege could read as war
  declared; the battle doesn't show the Dragonborn WON; the murder body is hard to read; the plea houses don't look
  clearly ruined; attackers' banners unlabelled in sack / raid.
- Next: fix those, and draw some decoy events (bankruptcy, peace treaty) as real pictures so the test is harder.
### 43d. Status
- Testing still PAUSED at test 39 (k4r 26) on k4z4; nothing about the run order changed. Open questions OQ1-OQ9
  unchanged. Section 41: no new mod-page updates (the newspaper isn't built yet).
### 43e. Round 6 and blind test C (16 Nov ~1:35 am ET)
- newspaper_samples6.py (herald6_*, decoy6_bankrupt / peace / war). Murder shows a body lying in the blood; battle has
  the loser's banner knocked down; plea houses are ruins (fallen roofs, rubble, smoke); siege has a shut gate, a fallen
  attacker and a cheering defender; sack names the attacker (WINDHELM label). Decoy pictures (test only, not
  stories): bankruptcy (boarded door, CLOSED sign, owner slumped, empty purse), peace (two crowned Jarls shake hands
  over a sealed treaty, dove; fixed to two arms each, person(arms='none') added in newspaper_samples3), war declared
  (herald with horn, WAR notice with an X, two hold banners).
- Blind test C (13 pictures, 16 events): 13/13, average confidence 4.6. Doubts to fix next: plea rubble looks like tank
  treads and gold sacks like shields; panic papers could be cheering and the Dragonborn holding a coin bag reads as
  buying; siege bows unreadable; war's X reads as "cancelled"; the dove reads as a speech bubble; the quiet-day cat
  reads as a lump; sacked Whiterun looks like a hill, not a walled city; Candlehearth Hall reads as an inn.
- Idea offered: draw the last 3 decoys (rival shop, dividends, disease) to make the test harder (the agent's second
  guesses keep landing on dividends). User hasn't answered.

## 44. Herald pictures for every lead kind, rounds 7-10 (16 Nov 2026, 1:25-2:20 am ET)
Sim for all of it: EXPERIMENTAL (player actions) ON, BETA OFF. Scripts in exchange/previews/ (each round imports the one
before): newspaper_samples7.py ... newspaper_samples10.py. Tools in exchange/previews/herald_tools/: survey.py (which leads
appear and how often), render_all.py (every kind, two examples each), make_blind.py (caption-free shuffled set + key for
the blind test), all_pages.py (a full front page for every kind -> exchange/previews/herald_all/page_01..32).
### 44a. Rounds 7-9 (the 10 sample stories)
- Round 7 (user: keep as **set 1**, exchange/previews/herald_set1/ with a README): walled city for the sack, stone heap
  and gold sacks in the plea, SELL slip in the panic, drawn bows, a real cat; decoys war (crossed swords) and peace (dove).
  Blind test D 13/13, confidence 4.7.
- New test method (user, 1:32 am): TWO fresh judges score MATCH (pick, confidence, 2nd guess) and LOGIC 1-5 (extra or
  missing limbs, floating objects, wrong facing, overlaps, clipped text, actions that contradict the event).
- Round 8 (BUY slip in the rally, sack banner with the hold's name on it, bankrupt owner sitting up): test E 13/13,
  logic 3.2 / 3.5.
- Round 9 (user: "much better"): new figure code in newspaper_samples9.py: wide V for arms up, 'flee' pose, 'point'
  keeps both arms, 'hold' puts a hand on a point, the hooded Dragonborn gets an arm when holding something; boards show
  real shop names (button names); siege archers behind battlements with their own bow lines; raid windmill with a hub,
  new horses, riders holding torch / banner, farm's hold named; murder scale fixed; battle losers flee and their banner
  lies on the ground with the name on the cloth; quiet clerk leans back, arms folded. Test F 13/13, logic 3.5 / 4.0.
### 44b. Round 10: every kind the paper can lead with (user, 1:45 am: "make sure all that can appear meet the standard")
- Survey of 40 sim years (leads per year): rally 77, story 64, panic 51, quiet 49, boom 40, crash 17 (after the fix
  below), ruin 12, skirmish 10, recover 8, murder 7, player battle 7, shop stake 7, city buy 6, raid 6, plea 4, treaty 4,
  war 3, sack 2, counter 2, city sell-off 1.4, siege 1.4, player rally 0.9, shop sale 0.6, player panic 0.4.
- 16 new pictures (newspaper_samples10.py): story up / down, boom, crash, rally, panic (no Dragonborn), the player's city
  buy (BUY ALL slip, clerk, town watching with "?") and sell-off (walks off with the gold, SOLD ALL notice on the counter,
  town shrugs), shop sale (SOLD OUT, owner holding his head), skirmish (signpost with the place, winners with swords and
  shields, losers fleeing, their banner on the ground), war (two armies with spears, WAR notice), treaty (loser signs with
  a quill, winner arms folded, chest "N GOLD TO <WINNER>"), counterattack won (night, attackers on the fort with their
  banner, ladder, gate smashed, defenders flee) / held (defenders shoot from the fort, attackers flee, banner dropped),
  gambling ruin (Jarl head in hands at a gaming table with dice and cards, empty treasury chest), shop-crash ruin
  (boarded shops, CLOSED, guard in rags, masked thief, skeevers), recovery (sunrise, OPEN signs, boards taken down).
- Small towns (Morthal, Dawnstar, Falkreath, Winterhold) have no stone walls: sack and siege use a log palisade, a
  longhouse and thatched houses (wooden_town, palisade).
- Unwitnessed murder no longer shows the killer: guard and a lamplighter with a lantern find the body, WANTED poster with
  a "?" face. Shop signs hang on two chains; long shop names wrap to two lines; runners lean forward (hip behind head),
  arms low and pumping, motion lines only on the outermost runner; clerks stand BEHIND counters.
- New decoys for the test: disease (sick on cots by a temple), dividends (DIVIDEND DAY, owner paying out); bankrupt kept.
- Blind tests over all 31 pictures (28 kinds + 3 decoys, 33 events listed): G 31/31, logic 3.9 / 3.6; H 31/31, 3.65 /
  3.6; J (final) 31/31 both, **logic 3.9 / 3.9**. A last pass after J (not re-judged): crowd alarm marks and motion lines
  for crash and panic, the walking-off lines right behind the Dragonborn, the sell-off notice nailed to the counter.
- Weakest still: the two night counterattacks look alike (who stands on the fort decides); gold fever, the player's
  rally and a boom are all coin-holding crowds (the Dragonborn and board-vs-shop tell them apart).
### 44c. Newspaper text and selection fixes
- BUG FIXED (newspaper_samples.py year()): bad shocks are stored with NEGATIVE sizes, so `size >= 25` never let a
  crash lead. Now abs(size): crashes lead ~17 front pages a year. The real build must do the same.
- Skirmish and single-shop story leads had only side-story text: full front-page words added (words3 in samples10).
- Quiet-day page: the quietest day of three years (nothing big that day or the 2 before), so no panics beside it.
- All 32 front pages: exchange/previews/herald_all/ (sent to the user 2:15 am).
### 44d. Next: the newspaper in the mod (Q13), user asked 2:18 am
- Settled earlier (Q13): "The Skyrim Herald", 25 gold from any child once a game day (talk to them: a menu), a Newspaper
  button on the Exchange board after buying (board needs Thane), closes like the Ticker; one Skyrim-wide edition a day.
- Engineering problem: the Ticker SWF (make_ticker_swf.py) only draws boxes, rules, line charts and text. The pictures
  need polygons, ellipses and arcs, and are drawn in Python. Options being put to the user with an ETA (see the chat).
- Before the build: the OPEN QUESTIONS (OQ1-OQ9) must be asked (Build it / Skip / Drop), and whether Q1-Q12 go in too.
### 44e. Build k4z7 decided (user, 16 Nov 2:20-2:25 am ET)
- Scope: EVERYTHING queued in one build: Q1-Q12 (42e) + Q13 the newspaper + OQ8. The user will install the new build
  and continue the 67-test run from test 39 on it (finish the run, then failures, then new tests).
- "Protect against usage": save progress after every stage (MOD_PROGRESS.md + this section), deliver intermediate zips.
- Newspaper pictures: BAKED IMAGES (pre-rendered at build time, embedded in the screen SWF; names and numbers drawn live).
- Open questions answered: OQ1 DROP (breaking news spreads by distance; Q12 keeps only "pops up once a day in every
  hold visited"); OQ3 DROP (all experimental items); OQ4 DROP; OQ5 DROP; OQ6 DROP; OQ2 SKIP; OQ7 SKIP; OQ9 SKIP;
  OQ8 BUILD (local carriage stops: find map-marker ids another way; the user may check some in SSEEdit).
- Remaining open questions for the next build: OQ2, OQ7, OQ9.
- Progress log for this build: modbuild/MOD_PROGRESS.md, section "k4z7".
- Cap and tier table APPROVED (user 2:35 am; Q1/Q2/Q8/Q9/Q10 together). Big city: city tiers (favors, Thane excuse,
  guards fight) 5,000/10,000/15,000 home or not; shop tiers 3,000/10,000/14,500 home or not, discounts and takings HALF
  without a home; owner outfits 10,000/20,000/29,000; guard gear only with a home 10,000/20,000/29,000; dividends 1.5% a
  week without a home, 3% with. Soft cap 15,000 (29,000 with a home), HARD cap 17,000 (31,000). Small town: city tiers
  2,500/5,000/7,500; shop tiers 1,500/3,750/7,250; outfits 3,750/7,500/14,500; guard gear (home only) 3,750/7,500/14,500;
  soft cap 7,500 (14,500), hard cap 9,500 (16,500). Winterhold (no home) 7,500/9,500. Carriage Co. stays 6,000.
  All thresholds count from 97%.
- Q1 board wording APPROVED: "THE <CITY> EXCHANGE / Rival cities: A and B. When a shop here stumbles, theirs pick up
  its trade. / You can hold up to N gold of shares here (M if you own a home in the hold). / Your perks stop growing at
  S (T with a home)." Small towns "Rival town: X ... theirs picks up its trade."
- k4z7 progress: S0 toolchain, S1 Q1-Q12 DONE (build k4z7s1, ~3:20 am). Details in modbuild/MOD_PROGRESS.md "k4z7".
  Next: S2 newspaper (baked pictures), S3 OQ8 local stops, S4 final build + test guide.
- k4z7 DONE (16 Nov ~9:20 am ET). Builds k4z7s2..s3d were stage checkpoints; the delivered build is k4z7.

### 44f. What k4z7 contains (details and file map in modbuild/MOD_PROGRESS.md, "k4z7")
- The Skyrim Herald (Q13). Script: patches/herald_engine.psc + generated part from patches/herald_gen.py (plate numbers,
  overlays), inserted into the template between "; >>> HERALD BEGIN" and "; <<< HERALD END". Event hooks:
  patches/k4z7_herald_hooks.py (war start, battles, sack, treaty, counterattacks, crash ruin / recovery, gambling ruin,
  shocks, stories, the player's murders, the plea, the player's big trades) and HzRally / HzPanic in news_engine.psc.
  Event ring of 128. Edition: lead = the day's highest-scored event (else yesterday's), 7 side stories from the last 3
  days (per-kind cap 2, stories 1). Buying: talking to a child queues an offer that shows when the dialogue closes
  (WRE_TradeTracker OnMenuClose -> HzChildAfter); MESG 0xA01; sets GLOB 0xA00 WRE_HeraldOn, which shows the board's
  "The Herald" button (index 5; Close is 6). Screen: Interface/WRE_Herald.swf (make_herald_swf.py; 411 plates at
  304x210 baked at 2x by herald/make_plates.py, 5 icons; 3.9 MB). Each picture starts a new drawing layer so labels
  drawn after it sit on top. Ruffle preview port of the page: /home/claude/work/hzprev/page.py.
- Local carriage stops (OQ8): patches/k4z7_local_stops.py (STOPS table, generated Papyrus, MESG 0xA02-0xA0A). Picking
  your own hold opens its stops; 150 gold; no return voucher; disabled markers refused. Marker ids from a public
  Skyrim.esm map-marker export (GitHub insighttt7/skyrim-tracker-extreme, tables/MapMarkerExport.csv); the 9 city
  ids in it match the ones the mod already used. HearthFires homes via GetFormFromFile.
- Fixed ids now used: 0xA00-0xA0A; HEDR next id 0xA0B.
- Q1-Q12 as in 44e (S1).

## 45. Tests 39-41, the k4z8 build, queued Q14-Q23, ruin sims (16 Nov 2026, 11:45 am - 5:05 pm ET)
### 45a. Test results (on k4z7)
- Test 39 (k4r 26, rescues and the plea) PASS -> Q14. Test 40 (k4r 1, Ticker city news) PASS (the Test Kit hits the
  shop you own most of, and the Ticker keeps one story per shop, so a second test replaced the first) -> Q15.
  Test 41 (k4r 16, rescue rumours) PASS (rescue talk is only in the ruined town's inn or the rescuer's hold) -> Q16-Q19.
- The checkpoint and test guide were not attached at first; test texts were rebuilt from the script.
### 45b. Queued for the next build (Q23 built in k4z8)
- Q14. A gambling-ruined town's shares are LOCKED for the player until they pick Help or Ignore in its menu. Ignore:
  trade as normal, normal rescuers. Help: the one-month block starts at once (the first ruin note and the menu warn of
  it). Saying no at the Jarl's plea menu = changed mind: block lifted, normal rescue goes ahead. (Confirmed.)
- Q15. Ticker city news keeps the last 2-3 stories for each shop the player owns (not just the newest).
- Q16. A test power to switch Speech levels quickly (and back).
- Q17. Rumours a day ACROSS ALL INNS in Skyrim: innkeepers up to 3, patrons up to 2 (5 in all).
- Q18. Extra rumours may draw on other holds' coming stories; when real tips run out, Speech-tier flavour lines
  (Speech 90 should not just hear "market up this week").
- Q19. The ruined-town menu says rescue rumours are only heard in that town's own inn. (Q22 changes this: decide
  the wording together.)
- Q20. A "Rumours" tab on the Exchange board: every rumour heard in the last 7 days, stamped with its age. Order (user,
  4:21 pm, "Order of rumours is rumours (higher importance first then lower importance last) local news (unless ruined
  jarl that follows the ruined jarl percentage chance) war news separate tab, the rumors about other holds shops").
  CONFIRMED (user, 4:30 pm): order = (1) the most important LOCAL stories, or the gambling-ruin news (Q22) if it is
  worth more than them; (2) the other local stories; (3) stories about other holds and other holds' shops. Most
  important first, last 7 days, each stamped with its age, under a new "Rumours" button. War talk stays separate.
- Q17 (revised 4:30 pm): 5 rumours a day across Skyrim (innkeepers 3, patrons 2) PLUS 4 war rumours a day (was 5).
- Q24 (new, 4:30 pm). Heard rumours also show where they matter: a rumour (true or false) that a shop or a hold will
  rise or fall appears in that shop's Buy / Sell menu (e.g. the Bannered Mare) or that city stock's menu (e.g. WINT),
  or both: up to 2 there, most important first; up to 3 on that hold's Exchange board (the city-wide first menu).
  Only rumours the player has actually heard, from the last 7 days. (4:39 pm) In those Exchange menus each rumour shows
  only as a short ticker-style summary (shop or ticker, up or down, rough timing, age); a button (e.g. "Show rumours")
  opens the full rumours, in the speaker's own words.
- Q21. Gambling-ruin and rescue news become LOCAL to the town (no longer breaking news everywhere); the rescue news
  shows again on each visit to the town (on entering it, or once a day while there) for a week.
- Q22. Ruin and rescue rumours at ANY inn in Skyrim, gated by Speech: 90 day 0 (plus which Jarls and roughly when),
  75 within 1-3 days, 65 about a week, 50 about two weeks, under 50 only once the rescue has happened. Usual false
  rates. OPEN: (a) the Herald carries a ruin only once Speech 75 would have heard it, and the crash stays visible on
  the board to anyone who looks: OK? (b) check Morthal / Dawnstar ruin days (~60 a year) before or after the build?
- Q25 (new, 4:45 pm). Two Exchange Ticker tutorials, in the welcome note's style and rules ("TUTORIAL: " on every
  page, Next / Back / Close pages via TutPages, plain words for a first-time player, no percentages, every page fits,
  shown once each, also listed in the "!Exchange: Tutorials" power):
  (a) the first time the Ticker opens INSIDE a hold: how to read the city panel (index, today, 30 days, the RALLY /
      PANIC / COOLING OFF badge, the 30-day line and its guides), the shop list (gold dot = you own it), the news
      column (green good / red bad, the move shown on your own shops), your shares and lifetime box;
  (b) the first time it opens OUTSIDE a hold: every holding with its hold, the line of your shares' worth, lifetime
      and best / worst hold, "Every city today" (amber below 90, gold dot where you hold shares), news on your shares.
  Draft text to be shown to the user before building (tutorial rule).
- Q23 BUILT (k4z8): private carriages take half the usual time (method A, fFastTravelSpeedMult x2 for that ride).
### 45c. Sim: ruin trading for the player (unified/ruin_trade.py; logged in unified/PROGRESS.md)
All runs EXPERIMENTAL OFF (user, 3:22 pm), BETA OFF, sim pleas off, 200 years, one fixed 2,000-gold trade per ruin.
- Today: ~4 ruin trades a year, median +29%, mean +75%, 6% lose, ~5,850 gold a year, the same at any Speech (the
  rescue news is public). The handoff's old figures (+8-15%, rescuers 30% profitable) are out of date.
- Speech tips (nobody's coming / sell before the rescuers / rescuer count) LOWERED gold a year (5,300-5,700); market
  changes (insider creep before the rescue, 40% rush) +3% for everyone. A perfect "rally tops out" tip: +18% only.
- Options 1+3 (unrescued towns bleed, lone rescues fizzle): did not shift the boom to high Speech (Speech 30 still
  earned most). Not recommended.
- Speech-gated ruin news (user's idea, Q22), player based in Whiterun, current market: gold a year S30 130 / S50
  1,430 / S65 3,110 / S75 4,360 / S90 5,665. Decisive with no market change.
- Sim test options added (default off; default runs checked identical): resc_rush, resc_creep, ruin_bleed,
  resc_fizzle. Backup: unified/unisim_before_rescopt.py.
- Carriage time (web): vanilla fast travel Whiterun-Morthal ~6 h 15; Riften-Whiterun ~15 h; Whiterun-Winterhold
  estimated 10-14 h, so a private ride is ~5-7 h after Q23.
### 45d. Build k4z8 (details: modbuild/MOD_PROGRESS.md "k4z8")
- Toolchain rebuilt (work/toolchain.sh, 5.5 min). Source = k4z7g (esp identical to k4z7; the script also has the
  k4z7f/g text fixes, which the user's installed k4z7 zip lacked).
- Q23: FastRideStart / FastRideEnd around Game.FastTravel in CheckPrivateCarriage (city rides, local stops, free
  returns); the player's own value kept in ftSaved and restored on arrival and in OnGameLoaded. Header stubs
  Game.GetGameSettingFloat / SetGameSettingFloat. Menu text: "Fresh horses at every stage get you there in half the
  usual time." No record changes (416).
- Open questions before the next build: OQ2, OQ7, OQ9 (all skipped again 16 Nov 4:13 pm).

## 46. Build k4z9 (16 Nov 2026, 8:15-9:30 pm ET): Q14-Q22, Q24, Q25
User: "No drafts, build whole thing" (tutorial text written straight in). Details and patch files: modbuild/MOD_PROGRESS.md
"k4z9"; tests: modbuild/k4z9_test_guide.md (10).
- Q14: RuinUndecided(c) joins EngTradeBarred; TradeBarNote (in the town it opens the Help menu at once). Help sets
  tradeBarUntil +30 days at once; "I've changed my mind" at the Jarl clears it. Help / plea menu texts rewritten.
- Q15: TkKeepOld keeps 2 older stories per shop (bzOld1/2); TkCityNews shows them for owned shops (ids 100+b / 200+b).
- Q16: Test Kit page 8 (0xA11): Speech level (0xA12: 15-100, My own), Rumours today, Reset today's rumours.
- Q17: RumorDayLeft / RumorDayUsed: innkeepers 3, patrons 2 a game day across Skyrim; war talk 4. Shopkeepers and
  travellers outside inns not counted. Flavour answers count too (so the innkeeper still runs out).
- Q18: no story here within reach -> another hold's story (Speech 50+); a tip already told today -> EngTierFlavor.
- Q19 + Q22: ruin talk at any inn by Speech (RuinHeardBy: 90 day 0, 75 +1-3, 65 +7, 50 +13); far away the rumour starts
  with the ruin itself and is picked 2 times in 3; under 50 RescueHeardBy (a rescue in the last 3 days). Herald: the
  ruin story is filed 2 days late (lcHzDue). Help menu says innkeepers all over Skyrim hear when help is coming.
- Q20 / Q24: rumour log rl* (48, 7 days, importance). Board button 6 Rumours (0xA10: Rumours / War talk / Back).
  Shops and city stocks: Buy / Sell / Rumours / Back / Close (SHOP_BUTTONS); short lines as notes when the board (3),
  a shop (2) or a city stock (2) opens. Messages can't hold script text, so the short lines are notifications shown
  with the menu, and the full rumours open from the button.
- Q21: NwRuinBreaking posts locally only; LcSet / LcShow / LcDay: the ruin story once in the town, the rescue and the
  plea each day there and on each return for 7 days.
- Q25: two 2-page Ticker tutorials (0xA0B-0xA0E), shown before the Ticker the first time inside / outside a city, and in
  the Tutorials power. Tavern Talk pages 1 and 3 reworded.

## 47. Test run on k4z9: tests 42-56 and queue Q26-Q38 (16 Nov ~10:20 pm - 17 Nov ~12:00 am ET)
Results (67 list): 42 k4r 20 seized shares PASS; 43 k4r 21 sack PASS; 44 k4r 23 border news PASS; 45 k4r 24 war stories
PASS; 46 k4r 15 war rumours PASS; 47 k4y 2 "mostly pass" (really a skirmish at Valtheim Towers, raid unverified);
48 k4y 3 siege arrival FAIL (Battle here today made a skirmish); 49 k4y 4 allies: needs a test button (Q38); 50 k4y 5
SKIP; 51 k4y 6 blocked by Q37; 52 k4x 1 PASS; 53 k4x 2 PASS; 54 k4x 3+4 SKIP; 55 k4x 5 SKIP; paused at 56 (k4x 6).
Queued for the next build (all confirmed by the user unless noted):
- Q26. Serving jail time (not only paying) lifts the murder trading ban (MurderBan / MurderTick stage 2 already test
  crime gold <= 0, which vanilla jail should clear; add an explicit check on release and test it).
- Q27. Seized shares: BUYING allowed, only selling blocked (SeizedBlocks only in Sell / CitySell).
- Q28. Seizure when the enemy leads by 2 control points (was 3 = at the gates), or at the gates.
- Q29. Breaking news stays on screen longer (easier to read).
- Q30. "Jarl Jarl Balgruuf": doubled "Jarl" in news, the Herald and the war menus (NwJarl / name + a "Jarl " prefix).
- Q31. On a siege day soldiers spawned INSIDE Whiterun and fought (Skip a Week, player in the city). Siege armies only
  outside the gates; inside, the siege box shows and the fight waits at the gate (my default, user didn't object).
- Q32. Speech 90 war talk said "any day now" (Heljarchen): give the exact day at 90+ (ladder had 75-99 vague, 100 exact).
- Q33. With one Imperial soldier left, the Stormcloaks stopped fighting him (re-apply combat / StartCombat on the last
  ones standing).
- Q34. Test Kit "Enemy at the gates" / "Enemy takes city" work just outside a city (CityOfPlayer is -1 there; use the
  hold the player stands in).
- Q35. Battle pay: 20% of what the winning Jarl spent on THAT battle, paid on top (not taken from tre[]). Today: 5% of
  WarChestOf (tre + 10% whale), clamped 100-1,500, from tre; early battles pay the 100 floor.
- Q36. Two "Letter of Inheritance" from Whiterun's Jarl for dead Imperial soldiers: allied soldiers get
  SetRelationshipRank 3 with the player (WarSideStance / battle spawns), so vanilla inheritance fires when they die.
  Ally them another way (factions), or reset the rank on death.
- Q37. TestBattle(0) sets pbKind = 0, so "Battle here today" is always a skirmish. Keep the kind the war is due (gap 3:
  siege of the losing city; gap 2: raid), place = where the player stands.
- Q38. Test Kit button "Ally joins" (a third hold joins one side at once) to test k4y 4.

## 48. Text reviews and queue Q39-Q46 (17 Nov 2026, 12:25-1:15 am ET; no build)
Agent reviews (fresh agents, blind A/B where marked). Files: modbuild/reviews/ (welcome_review, tut2, rumours, q45).
- Welcome note + Tavern Talk: content judge 2.8 -> blind 4.6 / 2.9; readability judge (blind) 7.3 / 6.9; both judges'
  fixes applied after scoring.
- How wars work, Ticker in / outside a city, the newspaper page: content (blind) 3.5 -> 4.8; readability (blind)
  6.5 -> 7.35; fixes applied.
- All tutorial text for the next build: patches/k4z10_tutorial_text.md (welcome 5 pages, Tavern Talk 3, How wars
  work 5, Ticker 2 + 2, newspaper 1). Rules used: page body under ~560 characters, no percentages or backend numbers,
  Speech tiers a little vague (the numbers that DEFINE a tier are fine, user).
- Rumours (260 texts, modbuild/reviews/rumours/all_rumours.md): readability 6.5, natural wording 6.0, tone 7.3,
  flavour 5.5. Market tips weakest (10 templates, ticker-like, no Skyrim detail); flavour gossip best but only 24.
Queue (all confirmed by the user unless marked):
- Q39. Perk tiers redone: 15,000 gold in a city = level 1 of EVERY perk (shop tiers, city tiers / guard favours,
  owner outfits, guard gear); levels 2 and 3 at 25,000 and 35,000; small towns half (7,500 / 12,500 / 17,500). A home
  is needed for levels 2-3. OPEN: tier 3 is above the home caps: raise them?
- Q40. New welcome note (5 pages, +1 MESG id) and Tavern Talk text (k4z10_tutorial_text.md). The newspaper is NOT in
  the welcome note (user).
- Q41. Children cry the news: "<child>: Extra! Extra! <today's lead headline>! ..." once per city per game day, the
  first time a child is near; not after buying today's paper.
- Q42. Newspaper tutorial (1 page) the first time the player talks to a child, before the offer; in the Tutorials
  power too.
- Q43. How wars work (5 pages, +1 MESG id), both Ticker tutorials and the newspaper page rewritten; the war text
  describes the war after Q27 / Q28 / Q35.
- Q44. The newspaper is renamed "The Coin and Crown": masthead (live text, HzT), board button, buy menu, bought note,
  can't-open box, children's cries, tutorial; mod page and Notes for Nerds. Internal names (WRE_Herald, Hz*) stay.
- Q45. BUG: NwRallyHold / NwPanicHold / NwCoolHold are generated but never called (also in the shipped k4z9). The
  hold's own lines (its current side) REPLACE the general rally / panic / cool-off lines. 72 new lines drafted
  (6 rally / 6 panic / 4 cool-off per hold): patches/q45_new_hold_lines.py, samples shown; AWAITING APPROVAL.
- Q46. Rumour overhaul (samples first): (a) bugs: "NameOf(b)'s backers" -> "'s's" in road talk; war / ruin / rivalry
  bodies carry their own source and EngWord adds another ("Some drunk swore ... I saw the muster rolls"; "...that X and
  Y? Like two sabre cats"); low-Speech closers picked independently of the opener; "The siege engines will meet at".
  (b) no sources inside tip bodies; numbers spoken (no %, "62 in 100", "gold in soldiers", "once up a fifth"); no modern
  finance words (smart money, deep pockets, backers, dividends, penny shares, banker); follow-ups name the shop / city.
  (c) ~25 market tips with reasons tied to each shop's trade and hold. (d) flavour gossip +35, war talk +10, fallback /
  road talk / Hulda asides +6-10 each. Note: "Word is Word is" was a false alarm (road talk isn't wrapped).

## 49. Rumour and text reviews, sim checks, Q47-Q50 (17 Nov 2026, 1:15-2:20 am ET; no build)
- Q46 samples drafted (patches/Q46_rumour_samples.md; reviews/rumours/). Judges on the draft: 8 / 8 / 9; notes in Q50 d.
- Sim checks (EXPERIMENTAL OFF, BETA OFF; trader B, 2,000 gold, 90 days, 200 runs per cell; unified/speech_q46.py,
  speech_q48.py). Median / mean: S25 +29/+40, S50 +65/+88, S65 +93/+120, S75 +120/+149, S90 +146/+182 (k4z9, 5 tips
  a day); without the cap nearly identical. Speech tiers still decisive. Q46 keeps shop, day and direction, so odds
  unchanged by construction. Q48 order (this hold first): means within 0-5 points; negligible. Limits: the sim player
  hears every tip in reach without inn visits; Speech 25's hold-direction talk not modelled.
- Q47. The shop menus' Rumours button becomes "Shop rumours": that shop's rumours plus hold-wide ones; on a city stock
  (WHIT ...) the same button lists hold-wide rumours. The short lines on opening follow the same rule.
- Q48. Rumour order for every teller at any Speech: this hold's market rumours (however vague or false) first, most
  important first; then other holds' shop news; pure flavour last.
- Q49. When the day's useful tips are used up, the teller says so once ("That's every real tip going today. The rest
  is just tavern talk."), then flavour only. Tavern Talk p1 / p2 updated in patches/k4z10_tutorial_text.md.
- Text review of everything else (reports in reviews/textrev/; first extract dropped MESG bodies, so g3/g4 menu scores
  are void and g5 redid all 175 menus): news 8.4 / 7.8 / 6.5 (readability / tone / flavour), pop-ups 6.8 / 6.6 / 5.7,
  menus 6.6 / 6.3 / 5.1, war and ruin messages 7.5 / 8 / 8, newspaper words 7-8 / 6-8 / variety 4.
  Verified bugs: "'s's" on shop names ending in 's; Jarls always "his" (ultimatum, "before his court", sack box);
  "1 shares"; protection MESGs use bare "%" (others "%%"; check in game); private carriage "No bandit dares stop it"
  vs road menus "1 carriage in 5 is robbed". False alarm: the sack box's last line already starts with a space.
- Q50 (user; TO BE RESUMED FIRST in the next chat): text fix pass, samples first:
  (a) bugs + words: possessive helper, Jarl pronouns by the sitting Jarl, singular share, "%%", carriage safe-exception
      wording, modern market words (investors, portfolio, ticker codes in text, penny stock, trading floor, Sell! Sell!,
      on fire, cashed out, shivs), UK spelling, "Gray Quarter", lore slips (Cidhna "pay", the Argonian jab, Dawnstar's
      bear banner, the Heimskr joke);
  (b) rewrites: the shop price block (~50 menus), long boxes (private carriage, war road, ruin help), flat CLOSE lines,
      big moments (Alduin, Emperor, war start, arriving in a ruin, peace terms), ~15 weak Q45 drafts;
  (c) variety: ~3 more lines per shop each way, generic COOL +5, CLOSE +20, more war openings / colour, 3-5 newspaper
      stories per lead kind, more quiet-day stories, break repeated phrasings ("The rush is over", "lost its nerve",
      "by noon");
  (d) Q46 notes: "in every hundred", Masser not cheese, the mercenary line, who "she" is in Hulda's asides, fewer meme
      gossip lines, no joke gossip in holds at war.


## 50. LITE VERSION PLAN (9 Dec 2026, ~2:45 pm ET; decided with the user, NOT built yet)
The user is pausing work on the mod. Goal: a "lite" build of k4z9 with only features that work, and every feature
that failed or isn't ready kept in the code but SHELVED: switched off, labelled as future development, and recoverable
at any time to resume playtesting. Nothing is deleted from the source, the handoff or the test guides.

### 50a. How shelving works (proposal, to confirm before building)
- One switch like the Beta switch (k4u): GLOB WRE_LiteOn (1 = lite, the default), a power "!Exchange: Lite mode" with a
  menu (turn lite OFF = every shelved feature back on; ON = shelved again). Script: LiteOn() read first by each shelved
  system. No rebuild needed to bring features back in game.
- Build tag: `k4z9-lite` style (e.g. `k5lite`; never reuse a tag). New records only after HEDR next id 0xA13.
- Sim (unisim) is unchanged: it already settles battles in the engine.

### 50b. KEEP ON (normal features)
- Market core: shops, city stocks, caps, tiers, dividends, rallies, panics, cool-offs, rival cities and rival gains.
- Rumours and Tavern Talk, Speech progress, Market News, the Exchange Ticker, the tutorials.
- Shopkeeper outfits, second shopkeepers, shopkeeper death and murder news.
- Gambling ruins, rescues, the player's plea; protection in ruined / lean cities.
- Ruined cities as they are (skeevers, bodies, beggars, burning townsperson, rags, crime and corruption) EXCEPT disease
  (50d).
- Wars run by the engine: outbreaks and panics, breaking news, choosing a side, war stories, border news, inn war talk,
  seized shares, sacks, treaties, revanche.
- Private carriages and free return trips.
- **The Skyrim Herald** (user: it works; keep it).
- Test powers stay (they're how testing resumes).

### 50c. KEEP ON, labelled ALPHA FEATURE (user: "works enough")
- **War roads:** the road warning menu, ambushes by enemy veterans, the 250-gold escort, carriage ambushes on routes
  through both warring holds. Label it "Alpha feature" in its menus / tutorial page (How wars work p4) and on the mod
  page, so players know it may misbehave.

### 50d. REMOVE (user: ruined cities work, disease doesn't)
- Disease in ruined cities is removed from play AND from every text that mentions it. The code stays, switched off
  (DiseaseTick / GiveDisease / PlayerIsSick not called while lite is on), so it can come back.
- Texts to fix (found 9 Dec): Crime Rampant description "A thief may pickpocket 20% of your gold once a day. Disease is
  rampant." -> drop the last sentence (make_plugin.py ~line 1560); the Opulent description's disease line (~1571) only
  if it promises catching disease (the "diseases cured on arrival" perk is fine and stays); mod page (modpage/index.html
  lines ~173, 227, 343, 415); Notes for Nerds; any tutorial or help text that mentions catching disease. The Test Kit's
  "Disease check" button (page 7) can stay for testing.

### 50e. SHELVED as FUTURE DEVELOPMENT (off in lite; recoverable)
- **Real battles** (k4x / k4y): armies spawning at the battle place, sieges with the siege box, the player fighting,
  allies dressed as guards, battle pay. Known bugs: Q31 soldiers inside the city, Q33 last soldier ignored, Q36 Letters
  of Inheritance, Q37 test button always a skirmish, Q38 allies untested. In lite, every battle is settled in the
  engine by the dice (as the sim and the test runs do; EngSettleBattle already does this when nobody is there), so
  the war market keeps working. User: the bugs could still be solved; keep it as a future feature.
- **"Along with the rest"** (my reading of the user's words, CONFIRM before building): the other items proposed for
  shelving on 9 Dec: guard gear upgrades by tier (test 23 failed), local carriage stops (OQ8, untested), private
  carriages at half time (k4z8 Q23, untested), the Rumours button / rumour log and shop rumour lines (k4z9 Q20 / Q24,
  untested). If the user would rather keep any of these on, move them to 50b.
- Already experimental / on hold and staying that way: OQ2, OQ3 items, Beta soldier upgrades (Beta OFF).

### 50f. Deliverables of the lite build
- The lite mod zip; a short "Lite version" note at the top of this handoff listing what is on, alpha and shelved, and
  for each shelved feature how to bring it back (the switch, then which tests to rerun: the 67 list from test 56, the
  reruns 4, 10, 15, 23, 25, 27, 36, and the k4z7 / k4z8 / k4z9 guides).
- MOD_PROGRESS.md log; a new checkpoint zip; the mod page updated (Alpha label on war roads, disease removed, shelved
  features under "Coming later"), applied with the handoff as usual (section 41 rule).
- Standing preferences apply: ETA + approval for anything over ~4 minutes; Opus rating before building; short replies.

## 51. Built: `k5lite` (9 Dec 2026, ~3:30 pm ET), the Lite version of k4z9
Decisions (user, 9 Dec): player-facing, all dev powers hidden behind one dev switch kept in the mod and the handoff but
inactive; shelve real battles, guard gear upgrades, local carriage stops and half-time carriages (the Rumours button
and rumour log STAY ON); disease removed; war roads stay on as an Alpha feature; Future Features list as its own Doc
plus this section. Source = WRE_checkpoint_k4z9e (rebuilt k4z9 byte-for-byte first).

### 51a. What changed
- Plugin: 2 new GLOBs, WRE_DevOn 0xA13 (0) and WRE_LiteOn 0xA14 (1); HEDR next id 0xA15. 426 records; no id moved; only
  7 text records changed (Crime Rampant MGEF 0x87E, private carriage 0x8AE, welcome p3 0x8D4, How wars work p1 0x95D /
  p2 0x95E / p4 0x996, road warning 0x988). With LITE_TEXT = False the esp equals k4z9 plus the two globals.
- Script (24 scripts, compiled): GiveChartPower gives the 11 dev powers through DevPower (added only with dev on,
  removed otherwise); DevSync (first line of UpdateHere) re-runs it when the switch changes and on dev off clears
  testNoThane, testForceRide, testGT and restores a test-changed Speech. Ticker and Tutorials powers stay.
- Lite gates (LiteOn()): BattleSiteCheck returns (no armies; EngSettleBattle's dice decide, as when nobody is there);
  GuardTierFor returns 0 unless a test override (gear globals go to 0, guards get their own gear back; no "equipment
  slips" note); Portfolio drops the guard-gear line; carriage menu: own hold = 150 gold into its city from another
  inn, "already here" inside it (k4z6 rule); FastRideStart does nothing; DiseaseTick and GiveDisease do nothing.
- Texts (LITE_TEXT): welcome p3 drops the guard-gear sentence; How wars work p1 "soldiers are friends to you on the
  roads", p2 no "fight in it" / battle pay, p4 "(alpha)" + an Alpha line; road warning "(ALPHA FEATURE)"; carriage
  menu without half time and local stops; Crime Rampant without "Disease is rampant".
- Not changed: the Test Kit's own buttons (dev only now), the sim, Beta (still OFF).

### 51b. Shelved features (Future Features): bring back with `set WRE_LiteOn to 0` (+ LITE_TEXT = False build)
| Feature | Known problems | Tests to rerun |
|---|---|---|
| Real battles (k4x/k4y) | Q31 inside-city spawns, Q33, Q35 pay, Q36 inheritance letters, Q37, Q38 | k4x 3-8, k4y 2-6, k4v 1, rerun 15 |
| Guard gear upgrades | test 23 failed; Q6/Q9 untested | 7, 8, 23 |
| Local carriage stops (OQ8) | untested | k4z7 guide |
| Half-time private carriages (Q23) | untested | k4z8 test 1 |
| Disease in ruined cities | tests 25 / k4s K failed (Survival diseases) | 25 |
Alpha (on): war roads (tests 4, 5, 6, 10-13). Queued Q26-Q50 and open questions OQ2, OQ7, OQ9: sections 47-49 and the Doc.

### 51c. Files
- builds/WhiterunExchange_k5lite.zip (delivered); patches/lite_k5.py, lite_k5_plugin.py; backups
  patches/WRE_Market.before_k5lite.psc, patches/make_plugin.before_k5lite.py.

### 51d. In-game checks for k5lite (not tested yet)
1. Load a k4z9 save: within seconds every !Test power and !Exchange: Beta leave the powers list; !Exchange,
   !Exchange Ticker and !Exchange: Tutorials stay.
2. `set WRE_DevOn to 1`: "Dev mode on" note and the test powers return; set it back to 0: they go again.
3. A war battle day at the battle place: no armies spawn; the result arrives next day as news.
4. Guards in a hold where you own a home and lots of shares wear their normal gear; no gear messages.
5. Private carriage from Riverwood's inn, pick Whiterun: 150 gold into the city; from the Bannered Mare: "already here".
6. Ruined city for a few real minutes: no disease. Crime Rampant text has no disease line.
7. Road warning shows "(ALPHA FEATURE)"; How wars work page 4 says alpha.

### 51e. Build `k5lite2` (9 Dec 2026, ~3:40 pm ET): the user's feature review
User's check of what stays on (9 Dec): passed but not logged: the Rumours button / log / menu rumour lines (k4z9 Q20 /
Q24), the other k4z9 changes (ruin lock Q14, daily rumour limits Q17, ruin rumours at any inn Q22, Ticker tutorials
Q25), breaking news once a day per hold (Q12), protection lasting 48 hours. Assumed to work: the k5lite switches.
Shelved as well (behind WRE_LiteOn; patches/lite_k5b.py, lite_k5b_plugin.py):
- **Burning townsperson** in ruins (test 27 failed; the k4z7 fix untested).
- **Murder detection:** in Lite a shopkeeper the player kills dies like any unknown death: breaking news at once, no
  killer named, no trading ban, no panic (CheckOwner -> OwnerFalls(b, 0, 0)). Full: MurderFound / MurderTick (Q26).
- **k4z7 home perks (Q2 / Q8):** Lite = the k4z6 rules: full discounts and takings with or without a home, dividends
  2.5% a week for everyone, owner outfits by Partner / Major / Co-owner (TierOf). Caps and tier thresholds stay as k4z7.
  Found on the way: the final PERK record (make_plugin ~line 1686) never got the k4z7 ranks 4-6 entries, so without a
  home the discount was actually NONE, not half. Fix when the feature comes back.
- **War roads** (was Alpha): no warning, ambush, escort or carriage ambush (WarRoads / WarTripAmbush return; an escort
  already hired runs out as before).
NEW, always on (user): **choosing a side matters.** SideBacking(h, chest): the gold the player holds in their side's
hold / 10 is added to that side's chest for the battle's odds only (nothing spent; indemnity and war spending
unchanged), at most half the chest; neutral = nothing. Not in the sim (no player side there). How wars work p1 / p4
explain it (p4 is now "Your side"; the roads text is the full-text version).
Texts (LITE_TEXT): perk description, tutorial p2 (dividends) and p3 (home doubling) lose the home rules; Portfolio says
"Own a home here to raise your limit". 426 records, no id moved; 4 MESGs changed from k5lite.
In-game checks to add to 51d: 8. kill a shopkeeper unseen and seen: news at once, no name, no ban, no panic.
9. Without a home: Partner discount is the full 5%, dividends arrive. 10. Pick a side in a war with shares there: the
Test Kit's "Today's battle" line shows the side's odds above 50% when the chests are even (dev on).

### 51f. Build `k5lite3` (9 Dec 2026): tutorials matched to Lite, text bugs fixed (user asked)
Every tutorial page was read against Lite (welcome 4, Tavern Talk 3, How wars work 4, Ticker 2 + 2). Changes
(patches/lite_k5c.py, plugin edits marked k5lite3):
- How wars work p2: "The result reaches you as news the next day." Road warning box: Alpha label removed (roads shelved).
- Ruin news: "and so is the sickness" only with lite off (LiteSick()).
- Tier line: no more "(doubled: you own a home here)" (thresholds stopped doubling in k4z7).
- Q30 fixed: NwJarl doesn't add "Jarl" to a name that already starts with it.
- "'s's backers" rumour reworded ("Folk with coin in X are nervous. The shop is close to struggling.").
- "1 share" (SharesN) in 16 messages: buy, sell, cap trim, carriage company, Portfolio, trading floor, NPC talk.
- Jarls without "his": "insulted ... before the whole court", sack box "watches the hold's banner come down".
Not changed: the newspaper still has no tutorial (Q42 queued). 426 records, no id moved; 2 MESGs changed from k5lite2.

## 52. Lite mod page and mini game update (9 Dec 2026, 3:18-4:00 pm ET; handoff packed 17 Dec)

No mod build in this section; the mod stays at k5lite3. See START-HERE.md in the 17 Dec handoff bundle for full detail.
- Lite mod page republished on the new account: https://claude.ai/artifact/1T1MEs5sahh8LLtQ2ZTu7B (from checkpoint
  modpage/, edited to Lite: Lite badge, 9 Dec, 3.6 MB, Lite changelog, "Back your side", Coming later box, shelved
  features removed). BBCode description: modpage_lite/Skyrim_Exchange_Lite_description_BBCode.txt.
- Mini game republished (old public slug unreachable): https://claude.ai/artifact/BtPTuzksgEaaxvD5ymVpmm, then
  updated to Lite rules (sides, seizure, Lite murder, status, city stocks, tiers, tavern talk, Herald, free return),
  Speech progression, Restart, 30-day help lock, and the "Rally the troops" arrow rhythm game (+0-10% battle odds).
  Source: minigame_lite/index.html.
