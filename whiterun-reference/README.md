# Whiterun Exchange: reference pack for Stages 16 and 17 (Market, Businesses and tickers)

This folder is **reference material, not part of the Star Colonies build**. It answers section 3 of
`STAGE-16-17-DESIGN.md` ("The Whiterun ticker scripts: NOT YET SEEN"). It comes from a separate project, the
Skyrim mod *Whiterun Exchange* (shown publicly as *The Skyrim Exchange*), and its browser **mini game**.

The full mod bundle (installable mod, 67 MB source checkpoint) is too big for this repo and is not needed here.
Everything a Star Colonies worker needs to copy the *ideas* is in this folder.

**Start with `minigame/index.html`.** It is one self-contained page, about 700 lines of plain JavaScript, and it is
the easiest thing to port. The mod itself is Skyrim Papyrus script and can't be reused as code.

## What's here

| Path | What it is | Use it for |
|---|---|---|
| `minigame/index.html` | The browser mini game, Lite rules (9 Dec 2026). Open it in a browser to play. | **Main source to port.** Ticker, city index, tiers, dividends, news, rumours, Herald, war sides, ruin, rally rhythm game. |
| `minigame/rally_the_troops.gif` | A bot playing the battle rhythm game | What "Rally the troops" looks like |
| `sim/unisim.py` | The offline Python market simulation (nine cities, 143 trader agents, events, wars). It made the price data the mini game plays back. | How prices move, if you want a real sim and not a replay. Heavy; read `DEF` (the switches) and `sim()` first. |
| `sim/exchange_data.py` | Businesses per city, trader names and styles | Data layout for businesses and traders |
| `sim/ticker_engine_mod.psc` | The mod's in-game ticker engine (Papyrus) | Reference only |
| `ticker_pages/*.html` | Earlier single-city ticker demos (Whiterun, rumours, war) | Older, simpler ticker UIs |
| `mod_docs/WRE_START-HERE.md` | Summary of the mod and mini game, with every mini game number | Quick facts |
| `mod_docs/Whiterun_Exchange_design_handoff.md` | Full mod design history (300 KB) | Only if you need why a rule exists |

## Answers to section 3 of STAGE-16-17-DESIGN.md

**1. What a ticker is.** A **price per business** (one share of one shop, such as "The Bannered Mare"), shown
with its change today and this week. A city also has a **city ticker** (WHIT, SOLI, ...): an index of all its shops,
`100 × (sum of today's shop prices) / (sum of day-0 shop prices)`, so it starts at 100. Players can buy the city ticker
like a fund (no dividend). A news feed and a daily paper (The Skyrim Herald) report on both.

**2. How a ticker moves.**
- *In the sim / mod:* 143 trader agents, each with a purse and a style (Loyal, Value, Spite, Momentum, Omens,
  Show-off), buy and sell against a reserve. On top of that: planned news stories (good or bad for one shop or a
  whole city; insiders trade a few days early, which is what rumours leak), rallies and panics (a crowd rushing in or
  out), gambling Jarls who can ruin a town, and wars (battles move both cities; a sack crashes one).
- *In the mini game:* none of that runs live. The page holds one pre-made sim run (`const RUN = {...}`, 120 days, 47
  shops, each with a daily price list `p[]`, plus the run's stories, rallies, panics, wars and ruins). Today's price
  is `p[day] × adj[shop]`, where `adj` is a multiplier that the player's own actions change (a murder −75%, its
  rivals up, a battle the player tipped, and so on). Cheap, predictable, easy to port.

**3. Where it runs.** Mini game: entirely in the page (state in a variable `S`; best time in localStorage). Sim:
offline Python. Mod: in game. There is no server in either.

**4. What to reuse for Star Colonies.** The *shapes*, not the code: per-business ticker, per-colony index once a
colony has 2+ businesses, ownership tiers that give perks, weekly dividends, news feed, rumours gated by a skill,
a daily paper, booms/crashes/rallies/panics as events. See the mapping below.

## Mapping: mini game feature → Star Colonies idea

Names are placeholders; rename to fit the game. Every number should go in `CFG`, every rule behind `on(stage)`.

| Mini game feature (how it works there) | Star Colonies version (suggestion) |
|---|---|
| Shop share with a daily price | A **business ticker** created when a player starts a business (like "The Bannered Mare") |
| City index WHIT = average of its shops vs day 0 | A **colony ticker** that appears once a colony has 2+ businesses (like "WHIT") |
| Buy/sell shares; sell at 97% (98% in an Opulent city); cap per city (17,000 big / 9,500 small) | Buy/sell stakes in other players' or NPC businesses with coin; small sell fee; cap per colony |
| Shop tiers Partner / Major / Co-owner at set gold held (2 / 3.5 / 5% off its shares) | Stake tiers that give small perks (e.g. market discount on that business's resource) |
| Dividends 2.5% of holdings a week | Businesses pay holders a share of earnings; works while away (play-and-leave) |
| City status Opulent / Steady / Lean / Ruined from the index (≥125 / 88-125 / <88 / ruined) | Colony status from its ticker; Lean/Ruined = small penalties, shown as a label, no new content |
| Pickpockets in Lean/Ruined unless protected (2 days, 20/40 gold) | Small coin loss in a struggling colony unless you pay for security; always explained in the feed |
| News feed and stories (good/bad news for one shop or a whole city) | Event feed: "Ore strike at X: shares up", "Supply loss at Y: shares down" |
| Tavern talk: 3 a day; Speech tiers 25/50/65/75/90 set how far ahead and how reliable; the teller comes back to say if it came true | "Comms chatter" / market intel: a skill or building level sets how early and how accurate tips are |
| Speech grows by talking, haggling (100+ gold trade) and buying a round | Intel skill grows by using the market and paying for intel |
| The Skyrim Herald, 25 gold a day: lead story, movers, all city tickers | A daily bulletin with the top movers and every colony ticker |
| Rally / panic: whole town rushes in or out for a few days | Boom / bust events on a colony ticker |
| Jarl gambles a town into ruin; players offer help and plead with another Jarl; help lands in 3 days; dividends doubled 2 weeks; can't sell there 30 days | A colony goes bankrupt; others can fund a rescue; rescuers get a reward and a short lock on selling |
| War: pick a side; 1/10 of your holdings in that side adds to its odds (capped); siege freezes shares; sack takes half | Raids or conflicts: backing a side with your stake shifts odds a little; never lose more than a capped share; always explained |
| "Rally the troops": optional 15-second arrow rhythm game, up to +10% odds | Optional short skill game before a defence or contest; small capped bonus; skippable (play-and-leave still works) |
| Restart, best time in localStorage | Not needed (server game) |

What does **not** carry over: Skyrim NPCs and guards, travel and carriages, Survival Mode, murder (or keep only the
"sabotage a rival business" idea if it fits), the Papyrus code.

## Notes for the Stage 16 market prices

The mini game and mod have no "coin buys resources" market. For balanced prices, measure the Star Colonies sim first
(what a typical player holds and spends by day 7, 14, 21, 28) and price items as a share of a typical day's coin
income, not from Skyrim numbers. The mod's own balance notes are in `mod_docs/` if a comparison helps.
