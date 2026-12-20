# Star Colonies stage 34: backing other players pays more

Branch `claude/stage-34-on-33`, on top of the live build `claude/stage-33-chat-layout` (d53f01c: stages 26 to 32 and the Stage 33 chat layout). The first build was on `claude/stage-34-business-buff` (on stage 32 only); never send that one. Stage 33 is the new chat layout on `claude/stage-33-chat-layout`; it has no game switch (`on(33)` is never used), so this game stage jumps from 32 to 34. When the two branches are merged, keep both What's new notes and `CFG.lightStage` 34.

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

## CEO pitches (added in the same stage, Joey's decisions)
- Every business has a CEO, a named character (`b.ceo = { name, away }`, the name is drawn the first time it's needed).
- The owner sends the CEO on one of their idle Tourist Liners to another player's colony (`civ.bizceo { biz, ship, planet, money, lockH }`). One trip at a time per business.
- The pitch asks for 1,000 Money up to 10% of the business's share value (`stockValue`: what other players can hold in it, the friend cap on its colony). It can lock the shares for 0 to 72 hours.
- On landing, the pitch is open for 24 hours. The host sees the CEO walking in their colony, twice a colonist's size, in his own look (silver hair, sunglasses, purple suit, gold tie, briefcase). Clicking him opens the offer. Other players looking at that colony see the CEO but not the offer.
- Accepting (`civ.bizpitch { pitch, yes }`) buys the shares at the market price (the pitch may go past the usual cap on that colony) and sends the CEO home. Declining sends him home too. Unanswered, he flies home after 24 hours.
- Shares from a pitch (`p.ex.pitch[biz] = { n, until, lock }`): for 7 days they pay the backer 2x (cut and daily pay) and count 1.5x in the owner's takings bonus from backers (`bizOutside`). Selling any of them ends the bonus; the lock stops that sale until it runs out.
- CFG: `ceo34 = { share: 0.1, floor: 1000, stayH: 24, lockMaxH: 72, boostDays: 7, backerX: 2, ownerX: 1.5 }`. The lock and the 7 days are real time.

## Tourist Liners pay more, and visitors show
- A holiday earns 6 hours of the host colony's Money (`tourHours34`, was 5), and 6 holidays a day are paid (`tourTrips34`, was 4). The host's share grows with it.
- The colony view sends `visitors` (tourists and CEOs who are there now). The page draws tourists as a small group of colonists with "🧳 <player>'s tourists", and the CEO as above. Visiting presidents were already shown (`walkers`).

## Code map
- `civ.js`: CFG numbers next to `stakePerk31`; `stakeCut`, `bizYield()`, `backCount`, `backBoost` next to `stakeAt`; `bizTakes` adds `backBoost(owner, due)`; `mkTake` uses `bizYield()`; the Exchange view sends `backN` and `boost`; the rule book has `S.EXCH.back`. Exported `_backBoost` for tests.
- `public/civ-ui.js`: the Exchange explainer has a sentence on the Backer's bonus and your current count; your business's row shows what the bonus adds.
- `whatsnew.js`: note `backers34-1`. Set its `at` to the time it goes live.
- `tests/civ-back-test.js`: 22 checks. `tests/civ-ceo-test.js`: 34 checks (pitches, the lock, 2x and 1.5x, visitors, Liners).
- CEO code: `ceoSend`, `ceoArrive`, `ceoReturn`, `pitchAnswer`, `visitorsAt`, `ceoView` in `civ.js`; `ceoSVG`, `ceoPop`, `visitorLayer`, `ceoBox` in `public/civ-ui.js`.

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

### Sims after adding CEOs and the Liner buff (same settings, stage 32 before → stage 34 now)
| Line-up | Money | Money a day | Building levels | Levels above 5 | Raids | Raids lost |
|---|---|---|---|---|---|---|
| Usual mix | 25,981 → 27,887 | 4,422 → 4,360 | 506.7 → 510.3 | 21.5 → 22.6 | 57.9 → 57.9 | 5.5% → 5.3% |
| 6 casual | 16,712 → 17,997 | 1,977 → 1,994 | 363.6 → 367.4 | 1.0 → 1.1 | 52.1 → 52.7 | 7.8% → 7.9% |
| `SMART_PREP=1` | 24,664 → 25,100 | 4,486 → 4,537 | 513.3 → 522.7 | 23.4 → 24.4 | 58.3 → 58.3 | 4.7% → 5.2% |

The bots don't send CEOs, so this is the Liner buff: players end with 2% to 8% more Money and slightly higher buildings, with raids unchanged. Stage 32 is still hash-identical.

**Bug found and fixed:** with more paid tours, the usual-mix sim crashed in `syncFolk` (stage 27, which is live). When every grown-up of a colony was away on holiday, it tried to give a baby to a home with no grown-up. It now waits until a grown-up is home. This can crash the live server's tick today, though it needs a colony whose grown-ups are all on a tour at once.

## Tests
`node tests/run.js node`: 51 of 51 (with `civ-ceo-test`). `civ-tour-test` now reads the stage 34 Liner numbers. `ui-tour-test` passes with tourists drawn on the host's colony. `civ-back-test` is new (22 checks). `civ-late-test` now finds its What's new note by name instead of expecting it on top.
