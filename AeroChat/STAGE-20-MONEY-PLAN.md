# Stage 20: Money that runs the economy (built 2026-12-18, results at the end)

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

## Results (built 2026-12-18)
The owner's decisions on the way: the market must act like Whiterun's (simulated traders, good and bad news, rallies and panics, rivals, one business or a whole planet), not balanced perfectly but a real risk where strategy pays; holding should pay like in the mini game; goods prices move with buying and selling, capped; shorter market days; exploring and founding cost Money, light at first; +255% for an expert in 28 real days is fine.
**What was built** (all in `civ.js` behind `on(20)`, numbers in CFG under "stage 20")
- Living market (`mkStep`): a market day every 4 real hours (`mkHours`). 14 traders per planet in six styles, a fund per planet, news fixed 4 market days ahead that insiders trade on early, rallies, panics, rivals, frontier shocks. Three trading planets (Haven Port, Cinder Station, Frostrim) with 13 businesses; a colony joins with its first business. Every trade moves the price, players' at `mkPlayer` 0.6.
- Shares: one business or a whole planet, caps per planet (`exCap`), sell orders (`exstop`) that work while away, lifetime profit. No stake discount from stage 20: with it a Co-owner bought at 95% and sold at 97%, an endless profit (stages 17 to 19 still have it, see below).
- Businesses: levels 1 to 5 for Money (`bizgrow`), other players' shares add up to 50% to the takings, Partners and Co-owners get a 10% / 20% cut on top.
- Rumours are about real planned news, 1 to 4 market days ahead by Savvy.
- Goods: a lot moves its price by 6% / (1 + players), home by 25% a day, between -30% and +50%. Crystal is in (1 lot a day), titanium stays out.
- Money in upgrades: half the main cost from building level 5, 30% of the metal for ships from level 2. Exploring: first trip free, then 50, growing 20% a trip to 1,500. Founding: 500 / 5,000 / 20,000 / 50,000 / 100,000.
- The free sky follows the 4-hour galaxy day.

100 galaxies, 28 days, stage 19 -> 20:
| | casual unskilled | plain | smart | regular unskilled | plain | smart |
|---|---|---|---|---|---|---|
| Raids won, days 15-28 | 60.9 -> 60.8 | 87.1 -> 87.1 | 95.6 -> 95.3 | 66.6 -> 65.7 | 94.2 -> 93.2 | 96.9 -> 97.4 |
| Elite wins per player | 10.8 -> 10.8 | 14.6 -> 15.1 | 28.1 -> 27.8 | 11.0 -> 12.7 | 18.7 -> 19.6 | 33.3 -> 34.5 |
| Buildings, day 28 | 216 -> 219 | 207 -> 208 | 198 -> 199 | 184 -> 185 | 191 -> 188 | 190 -> 191 |
| Money left, day 28 | 218k -> 185k | 40k -> 28k | 40k -> 28k | 239k -> 216k | 44k -> 25k | 43k -> 29k |
| Share profit (typical) | - | 7k | 21k | - | 12k | 47k |
| Players who lost Money on shares | - | 20% | 2% | - | 23% | 0% |

Investors in the market alone (scratch copy of the same engine, 100,000 Money, 28 real days = 168 market days, 400 runs, dividends of about 10% not counted): chasing last week's winner -60%, holding one business +22%, a whole planet +29%, bargains +100%, expert with rumours +240%. The mini game's own prices: one shop held 119 market days +50% with dividends, lost 6%.
Stages 8 and 11 to 19 give the same sim output as before.

**Open**
- Unskilled bots still hoard (185k to 216k): they never invest. Their only new use for Money is upgrades and expeditions.
- Plain bots buy few goods now (shares and businesses come first in the bot's order), so the goods market is lightly used in the sim.
- In stages 17 to 19 the Co-owner discount loop is still there. Harmless if stage 20 goes live with them; fix it if 17 ever goes live alone.
- Prices grow about 1.2% a real day until a usual price of 300 (`mkGrowTop`, about 3 months), then only news and trading move them.
- Later ideas: co-owner perks (extra lots), paying for a festival that starts a rally, goods prices that follow a planet's mood, sieges.
