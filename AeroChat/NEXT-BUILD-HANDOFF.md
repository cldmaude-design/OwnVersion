# Stages 8 to 10: the next build after Hybrid

**Stage 8 is built (the owner authorized it on 2026-12-16), and is now part of `claude/aero-ultralight`. It goes live together with stages 1 to 7 (`GO-LIVE.md`). Not installed, not live yet. Stages 9 and 10 are not to be started.**

## The plan (owner's decision, 2026-12-16)
1. **Stages 1 to 7 are the Hybrid build.** All seven get completed, then go live once (`ULTRALIGHT-UPDATE.md`). All seven are done on the branch, not live yet.
2. **Stages 8 to 10 are the next build.** The owner had stage 8 built early, to go live together with 1 to 7.

| Stage | What | Status |
|---|---|---|
| 8 War economy | Ties resources and combat together (below) | **Built and tested**, goes live with 1 to 7 |
| 9 | To be announced by the owner | Don't guess or plan it |
| 10 | To be announced by the owner | Don't guess or plan it |

## Stage 8 as built
| Idea | Rule | First numbers, to be tuned |
|---|---|---|
| Raid odds | The raid card shows the chance to hold, what each choice changes, and the most a loss can cost | |
| Fairer waves | Holding one Shard Hive wave is a partial loss. Today, equal strength wins 25% there and 50% elsewhere | Losses halved, no building hit, no ship destroyed |
| Bonuses add up | Garrison Alert and Divert Power add instead of multiplying | 1.8× instead of 1.95× |
| Raid supplies | Pay for a boost during the warning: Turret ammo or Hull plating | +20% colony defense; ships +15% and half damage. Cost grows with the raid |
| Meals | Colonists eat Food; a well fed colony makes more and grows faster. Running out only ends the bonus | 0.3 Food per colonist per hour, never the last 50. +5% production, +25% growth (changed later: see "Balance" in `ULTRALIGHT-UPDATE.md`) |
| Raider nests | A raid reveals a nest that everyone can strike together. Ships really fly there, so they can't guard meanwhile | Open 6 h, 1.5× the raid's strength |
| Salvage | Cargo Ships and Star Cruisers bring Metal and Titanium home from a destroyed nest | Wreck stays 3 h |

## Where the work is
- In `claude/aero-ultralight`, set to stage 8 (`CFG.lightStage`). Stages 1 to 7 alone: commit `f45020e`. `claude/aero-stage8` was the building branch and is no longer needed.
- Everything is behind `on(8)` / `lit(8)`: with `lightStage: 7` it plays like Hybrid. All 36 test files pass at stage 8. `server.js` is untouched.
- **Rules** (`civ.js`): `raidOdds`, `raidPlan`, `SUPPLIES`, `case 'supply'`, `fedNow`, `advance` (meals), `openNest`, `nestArrive`, `clearNest`, `salvageArrive`, `nestView`, `case 'nestsend'`.
- **Screens** (`civ-ui.js`): `oddsLine`, `riskLine`, `supplyBox` (raid card), `nestCard` (Hub, Today), `.cv-meals` (Overview), the nest on the Star Map. Tutorial: meals and odds in Survival, nests in The Hub.
- **Tests:** `civ-war-test` (rules; the odds on the card are checked against 1,500 battles each), `ui-war-test` (screens), and the stage 8 lines in `civ-stage-test`.
- **Not done:** balancing after real play. The numbers are the first ones from the table above. Look at: meals early on, nest health for a lone player, how often supplies turn a lost raid into a sure win.

## For stages 1 to 7, before going live
- Done: Live's contracts fix (`9245e5a`) is merged into the branch, all 34 test files pass. If `aerochat` gets newer commits before going live, merge those too.
- **Galaxy 2.0 changed on 2026-12-17:** a full reset of Star Colonies for every player, Bubbles included, started by a button only the admin sees, with no refund. Not built yet; the code still has the old version. See "Galaxy 2.0" in `ULTRALIGHT-UPDATE.md`. Nobody is locked out of the new tier-5 partners, because all research goes.
