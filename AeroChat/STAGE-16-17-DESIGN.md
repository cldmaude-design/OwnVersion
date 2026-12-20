# Stages 16 and 17: Market, and Businesses with stock tickers (DESIGN FIRST)

**Status: not built. Design only. No code until the owner says yes to a written plan.**
Suggested place in the repo: `AeroChat/STAGE-16-17-DESIGN.md`.

These two stages share one money system, so they are designed together and built one after the other:

| Stage | Idea | One line |
|---|---|---|
| 16 Market | Money buys resources | A place where coin turns into metal, minerals, food and so on |
| 17 Businesses + tickers | Businesses earn coin and create stock tickers | Coin comes from businesses; tickers show how they are doing, built on the Whiterun minigame ticker scripts |

Coin gets one source (stage 17) and one use (stage 16). Decide that first, then the rest follows.

---

## 1. What the owner has said (and nothing more)

- Stage 16: a market where money buys resources. Not built yet. Needs designing before any building.
- Stage 17: businesses that earn coin, and stock tickers that work off the Whiterun minigame ticker scripts. Not built yet. Needs designing before any building.

Everything below is a proposal or a question, not a decision.

## 2. Known facts from the repo notes that the design must respect

- On day 21 the typical simulated player has about 97,000 metal or more and no free building slot. More resources alone are no reward, so a market that only sells resources may have little to offer late in the game. (Stage 13 lessons, `DEVELOPING.md`.)
- Harvests stop at the food limit (`foodCap`). Loot, gifts, trades, refunds and rewards may go over it. Decide which side market purchases fall on.
- Projects take at most 2,500 points a day per player (`projectDayPoints`). A market must not let money skip that limit by accident.
- Normal raids must not move by more than 2 points because of a new stage.
- With `AEROCHAT_LIGHT_STAGE` set to 8, 11, 12 or 13, the game must stay exactly as it is now. Every new rule needs `on(stage)` in `civ.js`, a `lit()` around its button, and a line in `RULES` in `tests/civ-stage-test.js`.
- Owner's goals: strategy-minded players who play a few hours, set things up, leave, and check in. Being there must clearly beat being away, but play-and-leave must mostly work. No daily must-dos. No content that disappears. A lost fight must explain itself.
- Galaxy 2.0 is not built and is not part of this. Leave `galaxy2` off.
- Stages 9 and 10 stay reserved.

## 3. The Whiterun ticker scripts: NOT YET SEEN

The ticker work is meant to build on the Whiterun minigame ticker scripts. They were not in the files read for this brief, so nothing here assumes how they work.

**To do before designing stage 17:** find them (repo path or link), and write down:
1. What a ticker is in those scripts (a price, a score, a feed?).
2. How a ticker's value moves (random walk, events, player actions).
3. Whether it runs on the server, in the page, or both.
4. What can be reused as it is, and what has to change for Star Colonies.

## 4. Questions to settle in the plan (stage 16, Market)

| # | Question | Why it matters |
|---|---|---|
| 1 | What does coin buy? Only basic resources, or also packs, repairs, preparations? | Late players are rich in metal, so the useful products may be time savers rather than raw resources |
| 2 | Fixed prices or prices that move? | Moving prices link to the tickers in stage 17 |
| 3 | Is there a daily or hourly limit per player? | Stops money from replacing every other limit |
| 4 | Do purchases count as harvest or as gifts for the food limit? | Decides if the market can go over `foodCap` |
| 5 | Do market resources count toward project points? | Avoids a way around `projectDayPoints` |
| 6 | Can players sell resources for coin, or only buy? | Selling gives surplus metal a use; it also makes a loop to guard against |
| 7 | Does a lone player get the same prices as a group? | The owner wants solo play to work |
| 8 | Does it work while away? | Play-and-leave must mostly work, so buying should not need constant presence |

## 5. Questions to settle in the plan (stage 17, Businesses and tickers)

| # | Question | Why it matters |
|---|---|---|
| 1 | What is a business? A building, a colony role, a project, a separate screen? | Slots are already full by day 21, so a business that needs a slot has no room |
| 2 | What does it cost to start, and what does it earn per hour? | Needs a clear give and cost table |
| 3 | Do businesses earn while the owner is away? | Must work for play-and-leave, but being there should still earn more |
| 4 | What does a ticker show, and does it affect anything or only report? | A ticker that changes prices touches stage 16 |
| 5 | Is a ticker per player, per colony, or shared by everyone? | Shared tickers need server-wide state; per player is simpler |
| 6 | Can a business be hurt by raids or events? | Must follow "a lost fight must explain itself" |
| 7 | Is there any way to lose coin for good? | Avoids content that disappears and punishing absence |

## 6. Rules for the design (from the owner's process)

- No hidden rules. Show what everything gives and costs, in a table, in the plan.
- Numbers go in `CFG` so they can be tuned with `--set name=value` in the sim.
- Plain English in the plan. Short replies.
- Measure today's game first, for the days in which the new thing exists. A 28-day sim is `--days 28`.
- Simulated players are guesses: trust comparisons more than exact numbers.
- If a result is far from the target: stop and tell the owner. Don't quietly retune.

## 7. Give and cost tables (fill in before any code)

### Stage 16: Market
| Item | Gives | Costs | Limit | Notes |
|---|---|---|---|---|
| (to design) | | | | |

### Stage 17: Business
| Business | Starts with | Earns | While away | Notes |
|---|---|---|---|---|
| (to design) | | | | |

### Stage 17: Tickers
| Ticker | Shows | Moves because of | Affects |
|---|---|---|---|
| (to design) | | | |

## 8. Plan steps (same pattern as every stage)

1. **Efficiency check.** What can be reused, what is slow or done twice, what cost the most time last stage. Measure today's game on the days where this exists. Show it with the plan, then wait for a yes.
2. **Design the shared coin system** (section 4 and 5 answers, section 7 tables). Wait for a yes. No code yet.
3. **Build stage 16**, test, push on its own branch.
4. **Build stage 17**, test, push.
5. **Before/after table**, lessons into `DEVELOPING.md`, write the prompt for the next chat. Stop.

## 9. Not part of this

- Galaxy 2.0 (full reset). Leave `galaxy2` off.
- The launch (`GO-LIVE.md`, `tools/golive-copy.js`) stays paused.
- No push to or merge into `aerochat`, `aerochat-legacy` or `claude/aero-ultralight` without the owner's yes.
