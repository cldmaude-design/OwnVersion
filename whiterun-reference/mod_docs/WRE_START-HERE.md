# Whiterun Exchange (The Skyrim Exchange): handoff, 17 Dec 2026

Read this file first. It covers the mod (Lite build k5lite3) and the browser mini game.
The full design history is in `Whiterun_Exchange_design_handoff.md` (sections 1-51, plus section 52 at the end, about the mini game and the Lite mod page).

## What's in this bundle

| Path | What it is |
|---|---|
| `mod/WhiterunExchange_k5lite3.zip` | The installable mod, Lite build k5lite3 ("WhiteRun LTE"). Install over k4z9 with Vortex. Latest and current. |
| `WRE_checkpoint_k5lite3.zip` | All mod source (scripts, plugin builder, patches, old pages). Unzip into /home/claude. The Papyrus compiler is NOT inside (see handoff header). |
| `Whiterun_Exchange_design_handoff.md` | Full design doc. The header and "START HERE" section explain the dev switches (`WRE_DevOn`, `WRE_LiteOn`, `LITE_TEXT`). |
| `modpage_lite/` | Mock-up of the Lite mod page (index.html + 3 screenshots) and `Skyrim_Exchange_Lite_description_BBCode.txt`, the description ready to paste into Nexus. |
| `minigame_lite/index.html` | The browser mini game, updated to the Lite rules, plus screenshots and `rally_the_troops.gif`. |

## Live artifacts (claude.ai, all private)

- Lite mod page: https://claude.ai/artifact/1T1MEs5sahh8LLtQ2ZTu7B (slug 03a18d95-d15e-4138-b9d5-599f24c9b0a6)
- Mini game: https://claude.ai/artifact/BtPTuzksgEaaxvD5ymVpmm (slug 582829ae-9325-4db6-805a-b4db7ca9e7e0), latest version label "Restart, help lock, rally minigame"
- Future Features list (Doc, from the old account; may not open on this account): https://claude.ai/artifact/H3tieghi341icFf4s5N6Be

The old account's public mini game (slug 40e0b472-...) is not reachable from this account; the one above replaces it.
To republish after an edit: publish `index.html` (+ images for the mod page) to the same slug, with the current version as base_version.

## The mod: state

- Build: **k5lite3**, shown as **The Skyrim Exchange 0.9.0 Lite (alpha)**. Lite = only working features on; shelved features are behind `WRE_LiteOn` (default 1). Nothing was deleted.
- On in Lite: 9 holds' shop shares and city tickers, 143 NPC traders with styles, tiers and dividends (2.5%/week, no home needed), inn rumours by Speech, rallies/panics, Jarl gambles, ruin and pleas, wars with sides (a tenth of your gold in your side's hold boosts its chest, up to half; battles settled off-screen, news next day), sieges and sacks, private carriages, The Skyrim Herald, protection in lean/ruined holds.
- Shelved ("Coming later"): real battles, war roads/ambushes/escorts, guard gear upgrades, local carriage stops and faster carriages, home perks, murder investigations (named killer, ban, panic), disease and fires in ruined cities.
- Next steps when work resumes (from section 51): decide what to bring back from the shelved list; then Q50 (text pass, samples first); then in-game testing from test 56 with `set WRE_DevOn to 1` (and `set WRE_LiteOn to 0` for shelved features).
- Mod page: "Created by" still says "Your name"; fill in before posting.

## The mini game: state

A single self-contained HTML page (no build step). A pre-made run of the mod's market sim (`const RUN = {...}` on one long line, seed inside) drives prices; game code follows it. Race: turn 500 gold into 5,000 net worth in the fewest days (120 days max, 10 seconds a day). Best time kept in localStorage `wre_best_days`.

Lite features added (9 Dec):
- War sides (back A / back B / neutral). Your backing = min(750, gold held in that hold / 10) on a 1,500 chest; odds = (1500+b)/(3000+b). A backed upset flips the swing; a broken siege means no sack and a white peace.
- Siege seizure: shares in the besieged city frozen from the day before the siege; a sack takes half and leaves the city Ruined 14 days.
- Shopkeeper killing: breaking news, nobody named, no ban, no panic; shop -75%, same-kind rival shops pick up trade.
- City status Opulent / Steady / Lean / Ruined with a one-line note; pickpockets in Lean/Ruined unless protected (2 days, 20/40 gold) or city tier Known+.
- City stocks (WHIT...WINT) tradeable; shop tiers Partner / Major / Co-owner (2 / 3.5 / 5% off); caps 17,000 / 9,500; dividends 2.5%/week.
- Tavern talk: 3 a day, Speech tiers 25/50/65/75/90 set reach and accuracy; tellers come back to say if they were right; rumours box shows the last week.
- The Skyrim Herald (25 gold/day): woodcut lead picture, side stories, the war, movers, all 9 city stocks.
- Private carriage return trip free within a week.
- Speech progression: start 15; tavern talk +1 (50% chance under 50, 25% above); haggle +1 on a 100+ gold trade (once a day); buy a round (20/30 gold, once a day) +3 (+1 from 50) and an extra talk. Tested: about Speech 50 by day 6, 65 by day 11 with hard play.
- Restart button (asks first). Help lock: offering help to a ruined town blocks selling your shares there for 30 days.
- "Rally the troops": on a battle day where you've picked a side, a 4-lane arrow rhythm game (~22 notes, ~15 s; keys or big buttons). Accuracy gives up to +10% odds for that battle; skippable.

Known simplifications: battle and price numbers are simplified compared with the mod; it's a taste of the mod, not an exact copy. Tested headlessly with Playwright (no errors); not yet played by the user on a phone.

Ideas not done: bring the mini game's numbers closer to the mod; tune Speech speed after a real playtest.

## Working preferences (from this chat)

- Before larger work: give a short plan, an ETA, and a 1-5 rating of how much the job needs Opus; wait for "go".
- Keep the Herald a full front page. Ruined holds can be shown simply as "Ruined" in the mini game.
