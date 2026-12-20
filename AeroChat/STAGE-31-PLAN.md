# Stage 31: business stakes and colonies (Star Colonies)

Branch `claude/project-thread-zv0yy7`, built on `claude/project-thread-bcj3az` (stage 30), which is built on `claude/project-thread-0g10dx` (stage 29), on `fffe416` (stages 26 to 28, live).

This file has two parts. **Part 1 is built now**, behind `on(31)`. **Part 2 is only a plan** for later stages: none of it is in the code.

---

## Part 1: built now (stage 31)

### 1. Every stake earns its part
Before stage 31, shares in another player's business paid the daily dividend (`bizYield`, 0.8% of their worth), and only from 25,000 Money of shares a cut of the owner's daily takings and a part of the business's perk. Below 25,000 Money a stake got neither, and the cut jumped from 0% to 10% to 20% at 25,000 and 50,000.

From stage 31 the cut and the perk part grow smoothly with the stake, from the first share:

| Stake (Money's worth) | Cut of the owner's daily takings | Part of the perk |
|---|---|---|
| 2,000 | 0.8% | 4% |
| 10,000 | 4% | 20% |
| 25,000 | 10% (same as a Partner before) | 50% (same as before) |
| 37,500 | 15% | 62.5% |
| 50,000 or more | 20% (same as a Co-owner before) | 75% (same as before) |

- `CFG.stakeCut31` and `CFG.stakePerk31` are lists of points `[worth, part]`. Between two points the part grows in a straight line; after the last point it stays there. Every point of the old tiers is on the new line, so **nobody gets less than before**.
- `stakeAt(points, worth)`, `stakeCut(worth)` and `stakePerk(worth)` in `civ.js`. Before stage 31 the last two give the old tier values.
- Payday (`mkTake`) uses the shares held all day at the day's average price (`heldDay`, `payPrice`), as before. The perk (`perkOf`) uses the shares held now at today's price, as before.
- The cut is still paid on top: the owner keeps all of their takings.
- **Tier names.** Backer, Partner and Co-owner still show as a tag next to a business, but now they only say how big a stake is (10,000, 25,000 and 50,000 Money). I kept them because players know them and they still help to see a stake's size at a glance. The page says so.
- **On the page:** a business you hold shares in shows "your cut 🪙 X a day (Y% of its takings) and Z% of its perk". The "Where your Money works" box says every share earns a part, and how much for each 1,000 Money. The text for each kind of business says the perk part grows with the stake.
- The share discount for Backers (`bizTierOff`) only worked before the living market (stage 20), so it is unchanged.

### 2. One business per colony, in a Thriving colony or better
The owner asked for this on 2026-12-19: a player runs at most one business per colony, opened only in a colony that is Thriving or better; if the colony later drops below Thriving, the business suffers but does not close. Starting a business costs the same as before; the rule only sets how many a player can have.

- **New businesses:** `bizStart` needs a colony of yours that is Thriving or better (`CFG.bizTier31` = 2, habitability 65 or more) and where you run no business yet. The refusal says which of the two is missing.
- **Below Thriving:** a business keeps running, but takes in **60%** of what it would (`CFG.bizLow31` = 0.6) while its colony is Rough or Settled. It is back to full as soon as the colony is Thriving again. The cut for shareholders follows the takings. The perk is unchanged.
- **Buying a business:** an offer or a bidding war for a business in a colony where you already run one is refused. An offer accepted later is taken back (Money returned) if the buyer runs one in that colony by then.
- **Players who already run more than one business in a colony on the live server keep them all.** They keep running (at 60% while the colony is below Thriving), but no new business opens there.
- Unchanged: at most 3 businesses in a colony in all (`bizPerColony`) and 4 per player (`bizMax`).
- **On the page:** the Start a business box says "One business of yours in each colony, opened only in a Thriving colony or better" and what happens below Thriving. When none of your colonies has room it lists each colony and why. A business of yours below Thriving has a "below Thriving" tag and a line saying it takes in 60% until the colony is Thriving again.

### Simulator (tools/hybrid-sim.js, 40 galaxies, 28 days, same seed)
The simulator's bots now open a new business only where the stage 31 rule allows it. Numbers are averages per player on day 28.

| Line-up | Stage | Money in stock | Money a day | Paid by stakes (28 days) | Raids lost |
|---|---|---|---|---|---|
| usual mix | 30 | 23,281 | 4,035 | 512 | 5% |
| usual mix | 31 | 25,958 | 4,251 | 5,033 | 5% |
| advanced (`SMART_PREP=1`) | 30 | 24,066 | 4,204 | 34 | 5% |
| advanced (`SMART_PREP=1`) | 31 | 25,550 | 4,342 | 306 | 4% |
| 6 casual players | 30 | 16,722 | 1,924 | 310 | 8% |
| 6 casual players | 31 | 18,294 | 2,048 | 2,291 | 8% |

The usual mix is 1 grinder, 2 regular, 2 casual and 1 away player. Businesses opened and their levels stayed about the same (3.2 to 3.3 per player in the usual mix).

With only the stakes change, Money was the same as stage 30 (23,352). The colony rule spreads businesses over more colonies, so bots put more into shares (about 120,000 instead of 78,000 each over 28 days) and earn a little more from them. Money a day is 3% to 6% higher, which is a small change, and raids are unchanged.

### Tests
- `tests/civ-stakes-test.js` (38 checks, in `run.js` node and quick). `civ-stage-test` has a stage 31 rule. `civ-hunger-test` finds its What's new note by id now that a newer one is on top.
- Run in the cloud: `node tests/run.js node` 48 of 48; with `AEROCHAT_LIGHT_STAGE=30` 27 of 27; `hybrid-sim --verify --runs 2 --stage 31` 2 of 2.
- **Not run:** the Electron screen tests (Windows only).

### What's new
New entry on top, `stakes31-1`. Its `at` is 2026-12-19 09:00 UTC: if it goes live much later, set it to the time it goes live.

### Stage
`CFG.lightStage` defaults to 31. `AEROCHAT_LIGHT_STAGE=30` switches both changes off.

### Sending it live
Not sent. `tools/send-labs-and-citizens-live.bat` downloads this branch and copies every file changed since `fffe416`, so it sends stages 29, 30 and 31 together.

---

## Part 2: only planned (not built)

**Built as stage 32 on `claude/stage-32-late-game`: see `STAGE-32-LATE-GAME.md`.**

The aim: give Money and investing a use after the build list is done, and make players need each other's businesses.

### A late-game material from each kind of business
Each kind of business makes a material every day, on top of its Money:

| Business | Material | Used for (examples) |
|---|---|---|
| Shipwright | Alloy | big ship upgrades, Wonder hulls |
| Lab Supply | Cores | building levels 6 to 10, Wonder research |
| Cantina | Luxuries | colony comfort at levels 6 to 10, Wonders |
| Trading Post | Contracts | Wonders, trade routes |

- The amount grows with the business's level and its takings.
- **Shareholders get part of their cut in that material**, in proportion to their stake, using the same smooth stake line as Part 1. The owner keeps the rest.
- Materials can't be bought at the Galaxy Market at first, so the only way to get one you don't make is to back a business that makes it.

### New things to spend them on
Each needs a mix of materials from different kinds of business, so no player can make everything alone:
- **Building levels 6 to 10.** Each level needs Money plus two or three materials, and has a daily Money upkeep so that Money stays useful.
- **A Wonder for each planet type.** One big project per colony, built over several days, with a lasting bonus for that colony.
- **Big ship upgrades.** A fourth and fifth upgrade level for warships and cargo ships, needing Alloy and Cores.

### The loop
Late buildings need materials. Materials come from investing in other players' businesses. That investment funds the owners' growth, and owners raise money from backers.

### Before building it
- Run the simulator before and after (regular, casual, and `SMART_PREP=1`) and check that Money, raids and the gap between strong and casual players stay sensible.
- Decide the material amounts and upkeep from those runs.
- Decide what happens to materials in a colony that falls in a raid.
