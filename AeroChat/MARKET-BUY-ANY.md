# Buying any amount at the Galaxy Market (Star Colonies stage 29) + What's new

Branch `claude/project-thread-0g10dx`, built on `claude/project-thread-3fq3r6` (stages 26, 27 and 28), which is built on the live build `fa9b6f9`.

## What it does (all behind `on(29)`)
- At the 🪙 Galaxy Market every row that can be bought gets a buy box like the stage 25 sell box: type how much, or press **Max** (as much as the Market sells you and you can pay for). Alien Tech still can't be bought (`CFG.noBuy`).
- **Price:** each piece costs its share of the lot's price: `buyRate` = lot price × today's price move × (1 − Trading Post perk) ÷ lot amount. A buy costs `ceil(n × buyRate)`, at least 1 Money. A whole lot costs the same as before (the old price was rounded, this one is rounded up, so at most 1 Money more).
- **How much:** the lots left, counted in single pieces (`buyMax`), like `sellMax`. Buying takes `n ÷ lot amount` off `m.buy[r]`, so the daily lots and the 3-day pile-up are unchanged.
- **Price move:** `goodsMove(r, 'buy', x)` lifts the price by `(1 + step) ** x`, x being the part of a lot. Ten buys of a tenth of a lot lift it exactly as much as one lot. With x = 1 the number is the same as before, so stages below 29 are untouched.
- **No amount** still means one lot, so old clients and the bots in `hybrid-sim` keep working.

## Why it can't be gamed
- Buying in small pieces never costs less than buying at once: every buy is rounded up, and each buy lifts the price for the next.
- Buying and selling never loops: a piece sells for 40% of its price (`marketSell`) and costs at least 60% of it even with the best Trading Post (`perkMax` 0.4), and one lot's price move (6% at most) can't close that gap.

## Stage
`CFG.lightStage` defaults to 29. `AEROCHAT_LIGHT_STAGE=28` gives stage 28 exactly (buying by the lot, no buy box).

## Tests
- `tests/civ-buyany-test.js` (22 checks); `civ-stage-test` has a stage 29 rule and checks stage 29. `civ-move-test` now finds its What's new note by id, since the new note is on top.
- Run in the cloud: `node tests/run.js node` 46 of 46 at stage 29, 25 of 25 with `AEROCHAT_LIGHT_STAGE=28`. `hybrid-sim --verify --runs 3 --stage 29` matches 3 of 3.
- **Not run:** the Electron screen tests (`node tests/run.js ui`), on Joey's PC. The new box is only in the Market tab of the Hub; `ui-pace-test` (stage 25) and `ui-market-test` (stage 16) set their own stage, so they still see the old buy button.

## Sending it live
Not sent. `tools/send-labs-and-citizens-live.bat` downloads this branch, so it sends stages 26, 27, 28 and 29 together. If it goes live much later than 2026-12-19 07:00 UTC, set `at` in the top entry of `whatsnew.js` (`buyany-1`) to the time it goes live.
