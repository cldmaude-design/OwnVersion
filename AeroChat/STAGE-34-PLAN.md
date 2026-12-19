# Star Colonies stage 34: backing other players pays more

Branch `claude/stage-34-business-buff`, on top of `claude/stage-32-late-game` (stages 29 to 32). Stage 33 is the new chat layout on `claude/stage-33-chat-layout`; it has no game switch (`on(33)` is never used), so this game stage jumps from 32 to 34. When the two branches are merged, keep both What's new notes and `CFG.lightStage` 34.

## Joey's ask
"Small buff to owning a business / investing in a player business, partly to encourage players to invest in other businesses, not just their own."

## What changes (all behind `on(34)`)
| | Before (stage 31/32) | Stage 34 | CFG |
|---|---|---|---|
| Cut of the owner's daily takings for a stake | 0.4% per 1,000 Money, up to 20% at 50,000 | 0.5% per 1,000, up to 25% at 50,000 | `stakeCut34` |
| Daily pay on shares in another player's business | 0.8% of their worth | 1% | `bizYield34` |
| Backer's bonus (new) | none | your own businesses take in 2% more for each other player's business you back with at least 5,000 Money, up to 10% | `backFrom34`, `backBoost34`, `backBoostMax34` |

- Owning a business gets nothing new by itself. The owner's buff is the Backer's bonus, so it only comes from investing in others. Shares in your own business never count.
- On payday the bonus counts only shares held all day (`heldDay`), like the cut, so buying just before payday does nothing.
- Bust businesses don't count. The bonus adds to the same takings multiplier as the site bonus and the Alien upgrade (`bizTakes`).
- The perk part (`stakePerk31`) and the material part (stage 32) are unchanged.
- Lowering `CFG.lightStage` to 32 switches all of it off.

## Code map
- `civ.js`: CFG numbers next to `stakePerk31`; `stakeCut`, `bizYield()`, `backCount`, `backBoost` next to `stakeAt`; `bizTakes` adds `backBoost(owner, due)`; `mkTake` uses `bizYield()`; the Exchange view sends `backN` and `boost`; the rule book has `S.EXCH.back`. Exported `_backBoost` for tests.
- `public/civ-ui.js`: the Exchange explainer has a sentence on the Backer's bonus and your current count; your business's row shows what the bonus adds.
- `whatsnew.js`: note `backers34-1`. Set its `at` to the time it goes live.
- `tests/civ-back-test.js`: 22 checks.

## Sims (40 galaxies, 28 days, seed 1; day-28 averages per player from `tools/sim-sum.js`)
| Line-up | Money | Money a day | Building levels | Levels above 5 | Raids | Raids lost |
|---|---|---|---|---|---|---|
| Usual mix, before | 25,981 | 4,422 | 506.7 | 21.5 | 57.9 | 5.5% |
| Usual mix, after | 25,552 | 4,319 | 505.9 | 21.8 | 58.0 | 5.5% |
| 6 casual, before | 16,712 | 1,977 | 363.6 | 1.0 | 52.1 | 7.8% |
| 6 casual, after | 16,532 | 1,962 | 360.5 | 1.0 | 52.1 | 8.0% |
| `SMART_PREP=1`, before | 24,664 | 4,486 | 513.3 | 23.4 | 58.3 | 4.7% |
| `SMART_PREP=1`, after | 24,479 | 4,509 | 514.0 | 23.4 | 58.3 | 4.7% |

Everything moves by 2% or less, inside chance. The bots trade shares for profit and don't chase the Backer's bonus, so the sims show only that the economy stays fair; real players who back others will get more. Stage 32 is unchanged: `--stage 32` gives identical sim output with the old and new code (6 galaxies, 14 days, md5).

## Tests
`node tests/run.js node`: 50 of 50. `civ-back-test` is new (22 checks). `civ-late-test` now finds its What's new note by name instead of expecting it on top.
