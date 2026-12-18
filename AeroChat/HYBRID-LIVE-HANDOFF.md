# Hybrid (live build): handoff for the next chat (2026-12-18)

> **OUTDATED since 2026-12-18 13:49 ET: this branch is NOT live any more.** Live is `claude/tutorial-update` (= `claude/stage-24-choices`): stage 24 and later. Read `AeroChat/LIVE-NOW.md` on that branch. Don’t build on this branch.

Repo mickyy212/TestBuild, branch `claude/hybrid-pets`. This branch is what the live server runs (Star Colonies stages 1-21, pets 22a/22b/23, Galaxy 2.0 admin button). Read `AeroChat/DEVELOPING.md` first (file map, tests, "Live server" section).

## State
| Commit | What | Live? |
|---|---|---|
| 70189ad … c67c2e3 | civ-test flake fix, Galaxy 2.0 reset + start screen, Ark ready fix, star map owner colours | yes |
| b7e841c | Colonists walk: curved footpaths, own lanes, ease in/out, face their way, step frames (`px-cn-N-a/b.png`), stop to chat or look around | yes (hot-copied 2026-12-18, no restart) |
| 98fdfb5 | **Business deals** (below) | **NO**: needs `node tools/sync.js server` (restarts the chat for a few seconds). Ask the owner (Joey) first. |

To send 98fdfb5 live: copy `civ.js` and `public/civ-ui.js` into the folder `tools/sync.js` runs from (on Joey's PC: `C:\Users\Fekre\aero-chat`, already done there), run `node tools/sync.js` (dry run: should list only civ.js and public/civ-ui.js), then, with a yes, `node tools/sync.js server` (backs up server data first). On a problem: `node tools/sync.js rollback`.

## Business deals (owner's rules, 2026-12-18)
- Players already name their business (name field, 3-24 letters, unique). A name of the AI business being taken over may be reused.
- **Hostile takeover:** while any AI business is left (13 at start, on the 3 trading planets), a new business must take one over. The player picks it (list, cheapest first). The AI business **closes**: everyone holding its shares is paid out at the current price (no fee), and so are planet shares on that trading planet (its index changes). Its traders and the planet fund cash out its column; planned news for it is dropped. A trading planet with no businesses left leaves the market. The new business opens on the player's colony at the normal cost (20k Money + 10k metal).
- **All 13 AI businesses gone:** a new business costs `bizFoundX` = 3× the normal cost. Or buy a player's business:
  - **Offer:** any amount of Money, held until the owner accepts or declines. It runs out after 7 days and the Money goes back. It can't be accepted during a bidding war on that business.
  - **Bidding war:** 24 real hours. The opening stake must be at least 20,000 × max(1, share price / 100). Both sides can put in more. The attacker wins with at least 2× the owner's stake. The winner's stake becomes shares of that business at the current price. The loser gets half back. The attacker can't start another war for 7 real days after one ends. One war per business, and one per attacker at a time.
  - Offers and bidding wars only open once every AI business is gone (a choice made for the owner, easy to change in `bizOffer` / `bizBid`).
- Limits kept: 3 businesses per colony, 4 per player. A bought business stays on the seller's colony and counts toward that colony's 3.
- Code (`civ.js`): CFG `bizFoundX, bizOfferDays, bizBidHours, bizBidMul, bizBidBack, bizBidCool`; functions `aiBiz, bizFull, bizCostNow, bizMinBid, bizClose, bizOffer, bizAnswer, bizOfferBack, bizBid, bizDeals` (run from `exTick`), `dealsView` (in `exchView`); API `civ.bizoffer / bizanswer / bizofferback / bizbid`, `civ.bizstart` takes `target`. State: `world.exch.offers`, `world.exch.bw`, `p.ex.bwNext`. Page (`public/civ-ui.js`): `.cv-takeover` picker in Start a business, `dealsBox` (Business deals section), `dealRow` under other players' businesses.
- Tests: new `tests/civ-deals-test.js` 25/25 (in run.js NODE and QUICK). `civ-live-test` and `ui-live-test` now aim takeovers at Frostrim (port32/port33) because they trade Haven Port's businesses; ui-live also checks the deals box. Quick group 21/21, ui-live and ui-exchange pass.

## Known, not fixed
- `ui-light-test` fails at "click Visit Bolt" on the star map, also without these changes (likely from c67c2e3).
- `tests/run.js node` in parallel can flake civ34/civ56/civ-money/civ-pres; they pass alone.
