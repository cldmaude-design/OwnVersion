# Stages 8 to 10: the next build after Hybrid

**ON HOLD. Do not build, switch on, merge or install anything from stages 8 to 10 without the owner's express permission.**

## The plan (owner's decision, 2026-12-16)
1. **Stages 1 to 7 are the Hybrid build.** All seven get completed, then go live once (`ULTRALIGHT-UPDATE.md`). All seven are done on the branch, not live yet.
2. **Stages 8 to 10 are the next build.** It starts only after stages 1 to 7 are on Live, and only when the owner says so.

| Stage | What | Status |
|---|---|---|
| 8 War economy | Ties resources and combat together (below) | **On hold** until the owner's express permission |
| 9 | To be announced by the owner | Don't guess or plan it |
| 10 | To be announced by the owner | Don't guess or plan it |

## Stage 8 as designed
| Idea | Rule | First numbers, to be tuned |
|---|---|---|
| Raid odds | The raid card shows the chance to hold, what each choice changes, and the most a loss can cost | |
| Fairer waves | Holding one Shard Hive wave is a partial loss. Today, equal strength wins 25% there and 50% elsewhere | Losses halved, no building hit, no ship destroyed |
| Bonuses add up | Garrison Alert and Divert Power add instead of multiplying | 1.8× instead of 1.95× |
| Raid supplies | Pay for a boost during the warning: Turret ammo or Hull plating | +20% colony defense; ships +15% and half damage. Cost grows with the raid |
| Meals | Colonists eat Food; a well fed colony makes more and grows faster. Running out only ends the bonus | 0.3 Food per colonist per hour, never the last 50. +5% production, +25% growth |
| Raider nests | A raid reveals a nest that everyone can strike together. Ships really fly there, so they can't guard meanwhile | Open 6 h, 1.5× the raid's strength |
| Salvage | Cargo Ships and Star Cruisers bring Metal and Titanium home from a destroyed nest | Wreck stays 3 h |

## Where the work is
- Branch `claude/aero-stage8`, cut from Hybrid at `6419444`. It changes `civ.js` only, and everything is behind `on(8)`, so it does nothing below stage 8.
- Drafted: all the rules above. The quick tests pass at the normal stage, and a short throwaway script passed at stage 8.
- **Not done:** screens, tutorial steps, saved tests for stage 8, the full test run, balancing. `server.js` is untouched.
- To pick it up: rebase it onto Live as it is then, and expect the numbers to need another look after real play.

## For stages 1 to 7, before going live
- Done: Live's contracts fix (`9245e5a`) is merged into the branch, all 34 test files pass. If `aerochat` gets newer commits before going live, merge those too.
- If the owner says yes in the go-live chat, the live world restarts once as **Galaxy 2.0**, with a one-time Migrate button: see `ULTRALIGHT-UPDATE.md`. It resets all research, so nobody is locked out of the new tier-5 partners.
