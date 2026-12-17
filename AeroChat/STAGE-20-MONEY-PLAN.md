# Stage 20 plan: Money that runs the economy (draft, nothing built)

Order set by the owner (2026-12-17): stage 18 ideas 1-3, stage 19 ideas 4-6, then this. The owner's words: investments work like real investment, stocks have random good and bad events, caps scale to be relevant to our game, "there's a lot of stock market features in the mod to bring to our game", and "Money should be as integral to the game as Metal is now".
**Before planning stage 20, go through the whole Whiterun mod for more ideas** (`whiterun-reference/` on main: `mod_docs/Whiterun_Exchange_design_handoff.md` sections 1-52, `sim/unisim.py`, `sim/exchange_data.py`, `ticker_pages/`), not only the list below.

## The owner's notes on Money (2026-12-17)
- Every resource except titanium is meant to be buyable at the Market. Today crystal is missing too (an older answer said "Crystal and Titanium stay out"; the newest note says only titanium). Confirm, then add crystal (one CFG line plus a sim check: stage 16 found crystal and titanium together moved casual raids 3.5 points).
- Investment caps should be bigger for bigger businesses; other players investing should boost how much Money that business makes.
- Today: one flat `bizCap` of 150,000 per colony; owner takings `bizTake` 1,500 a day scaled by price; buying shares doesn't move the price (the Lite port left the mod's price impact out).
- The 220k Money pile in the sim is mostly the unskilled bot: it buys 13 Market lots a month (plain buys 59) and never uses the Exchange. Daily lot limits cap Market spending at about 165k a month.

Source: whiterun-reference/ on main (WRE_START-HERE.md, README.md mapping, design handoff sections 22b to 22d, sim/unisim.py). Stage 17 already ported: business and colony tickers, buy/sell at 97%, stake tiers with discounts, 2.5% weekly dividends, colony status, booms and busts (+3% x3 days / -5% x2 days), rumours and Savvy, the Orbit Ledger, bust and rescue, price wars with sides and the rally game.

## How big is Money here (sim, plain casual)
Money income: about 4,400 a day on day 7, 12,000 on day 14, 15,000 on day 21, 16,600 on day 28 (plus 1,500 a day per business at price 100). Today's flat cap of 150,000 is 9 days of day-28 income everywhere, and 40 days of a week-1 player's income.

## Caps that fit this game
Cap per colony = by that colony's tier, doubled where you own a colony in the same star system (Whiterun's "home"):
| Colony tier | Cap | With a colony of yours in the system | About |
|---|---|---|---|
| Rough | 20,000 | 40,000 | 1 to 2 days of day-28 income |
| Settled | 50,000 | 100,000 | 3 days |
| Thriving | 100,000 | 200,000 | 6 days |
| Paradise | 160,000 | 320,000 | 10 days |
Stake tiers (Backer / Partner / Co-owner) scale with the cap, the way Whiterun's do (about 20% / 60% / 90% of it), tuned in the sim. When a price rise pushes a stake over the cap, it's trimmed and refunded at cost (Whiterun 22b), so nobody gains above it.

## Mod features to bring, with cost and play-and-leave risk
1. Price impact: buying lifts the price, selling lowers it (mod: 0.002 a trade for players). The owner's daily Money follows the price, so outside investment boosts the business. Small. Risk: friends looping; held back by the daily move limit, the 3% sell fee and the cap.
2. Caps by size (table above). Small. No risk.
3. Takings for stakeholders: Partners and Co-owners get a share of the business's daily takings (mod: takings by tier, half without a home). Paid while away. Small to medium. No risk.
4. News shocks: one-day stories with a size, mostly small, sometimes big (ore strike +15%, reactor fire -20%), tied to things that already happen (Comet Ore Rush, Meteor Shower, raids). Medium. Risk: a loss while away; cap a day's drop and always explain it in the away report.
5. Rivals pick up: when a business crashes, businesses of the same kind elsewhere rise (mod: +37.5% of the crash, capped). Small. Rewards spreading your stakes.
6. Rallies and panics: big news brings a few days of buyers or sellers (momentum), which rumours can hear about. Small to medium. No daily must-do: it plays out by itself.
7. Frontier tickers: businesses on small or new colonies swing twice as much (mod: high-risk towns). Small. A real risk and reward choice.
8. Sieges: a colony that loses a big raid has its shares frozen for a day and drops harder; one that holds rises. Ties defense to investment, so helping a friend you're invested in pays. Small to medium. Risk: losses while away; capped and explained.
9. Co-owner perks: extra Market lots of the business's resource, or a discount on it. Small to medium.
10. Grow your business (not in the mod; makes Money as integral as Metal): spend Money to raise a business's level, which raises its takings and its cap. Medium.
11. NPC traders with styles (mod: 143 traders, whales, herders, penny players): so prices move like a market even in a 3-player galaxy. Medium to large. Only if 1 and 6 feel flat with few players.
Left out: pickpockets and protection (a recurring small loss you'd have to keep paying to avoid, which works against play-and-leave), murders, guards, carriages.

## Suggested stage 20 package
1, 2, 3, 4, 5, 10, plus Money as a cost on upper building levels and ship upgrades, and crystal back on the Market. Then 6, 7, 8 and 9 in a later stage; 11 only if needed.
Sim work: bots that invest by a simple rule, grow their businesses, and a check that unskilled players (who hoard) still lose ground to players who invest.
