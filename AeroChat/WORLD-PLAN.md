# The Inherited World — week 1 on the ground

**Joey 2026-12-16 12:40 — a proposal, not a decision.** Written from the owner's brief of
2026-12-16 ~12:14: week 1 is the *planet*, not the galaxy; the world you land on is already
inhabited; twelve tribes; unify or conquer; humble beginnings to the space age; the Harrow's
outriders still attack everyone. Nothing here is approved, nothing is in the live build, and
§12 is the list of things only the owner can settle. Where this contradicts `LEGACY-PLAN.md`,
that is deliberate and flagged in §11 — the owner decides which document wins.

Companion art: `AERO_TOOLKIT/legacy-worldmap.html` (the world map) and
`AERO_TOOLKIT/legacy-region.html` (the city scene). Both are drawn from code and both are
already in the shape this plan needs.

---

## 0. The one-sentence version

You land four people and a crate on a world that already lost its civilisation once, and you
have about a week to go from a tent on a ridge to orbit — either by making eleven other nations
decide you are the one who should speak for the planet, or by taking their capitals — while the
thing that killed your old galaxy notices that this one is getting loud again.

**The spine of the whole design is that last clause.** Every system below feeds one number.

---

## 1. Why the planet is a better week 1 than the galaxy

The galaxy version of week 1 had a problem nobody said out loud: nine systems of empty rock is
a *list*, not a place. You click a planet, you queue a building, you wait. There is no one to
talk to, and the only pressure is a raid timer.

A populated planet fixes four things at once:

1. **There is someone to react to.** Eleven neighbours who want things is content that writes
   itself, and it is the cheapest content in the game — behaviour, not art.
2. **Space becomes meaningful.** On a map where every district is owned, expansion is a
   decision with a cost, not a queue.
3. **Humble beginnings get a mirror.** You are not primitive in the abstract; you are primitive
   *next to the Ninth Kiln's furnace cities*, which you can see from your ridge.
4. **The Harrow gets a reason to come back.** The biomass index rises as the *planet* develops,
   not just as you do. Twelve other nations are pushing it up whether you build or not. That
   single fact turns a timer into a political problem.

---

## 2. The two scales, and the exact bridge between them

This is the part that has to be right, because "micro and macro" collapses into busywork the
moment the two layers do not actually constrain each other.

### 2.1 The world map (macro) — `legacy-worldmap.html`
The planet is divided into **districts** (~520 land districts, irregular, grown from the biome
map so their edges follow coastlines and ridges — never a hex grid, the map is already drawn
with real coastlines and a grid would throw that away).

Each district carries:

| Field | What it does |
|---|---|
| `biome` | which backdrop the city scene uses, and which deposits can appear |
| `deposits[]` | 0–3 of: Ore, Minerals, Crystal, Biomass, Water, Ruin-cache, Glass |
| `fertility`, `water`, `relief` | read straight out of the map generator's arrays |
| `owner` | a tribe, a player, or null |
| `devastation` | raised by war and by the Harrow; suppresses yield for N days |
| `index` | this district's contribution to the planetary biomass index |

Districts are where **movement, borders, trade routes, armies and raids** live.

### 2.2 The city (micro) — `legacy-region.html`
A city sits in one district and shows that district's biome. The flat build strip is the
playable plane; the backdrop is the district's terrain. This is where **buildings** live.

### 2.3 The bridge — one rule
> **The map decides what is available. The city decides how much of it you can actually take.**

A district with an Ore deposit yields nothing on its own. It yields when a city within reach has
a **Mine** (unlocks the deposit) and a **Smelter** (converts Ore → Metal), and it yields *more*
when that city has a Rail Head (reach +1) and Power (throughput +40%).

That gives both layers teeth:
- Looking at the map, you ask *what can I reach and who else wants it*.
- Looking at the city, you ask *what can I actually process, and at what upkeep*.
- Neither question is answerable alone, which is the whole point.

**Reach.** A city works districts within `reach` steps: 1 at founding, 2 with Roads, 3 with
Rail, 4 with Airfield. Two of your own cities may not claim the same district — contested
districts go to the nearer city, which makes city placement a real decision rather than a
spacing habit.

**Why you ever found a second city instead of growing the first:** a city has a **works cap**
(buildings ≤ 6 + 2 per age). You physically cannot process a continent from one town. The cap is
the thing that makes the map get used.

---

## 3. Resources — four tiers, and every tier is made from the one below

Nothing in this list is a mystery number; each one is produced by a named building from a named
input. That is what makes "in-depth technological progress" legible instead of just long.

**Tier 0 — survival.** `Food` `Water` `Energy`
**Tier 1 — industry.** `Ore → Metal` `Stone → Concrete` `Biomass → Fibre`
**Tier 2 — engineering.** `Metal + Energy → Alloy` `Minerals + Fibre → Polymer` `Crystal + Alloy → Electronics`
**Tier 3 — orbital.** `Alloy + Polymer → Composite` `Electronics + Crystal → Guidance` `Isotopes → Core`

Rules that keep it from becoming a spreadsheet:

- **A tier-N building needs a tier-(N−1) input and tier-N upkeep.** You cannot skip.
- **Nothing is ever just "+5 science".** Research is produced by *people with time*, which
  means food surplus; see §5.
- **Storage is local, not global.** Each city has silos. Moving goods between cities needs a
  road/rail/convoy link on the map, and convoys can be raided. This is the single biggest
  reason the map matters, and it is also how you feel a war before you lose a battle.
- **Upkeep is in `Energy` and `Scrip`, always.** Expansion costs you running capacity, so an
  over-extended empire browns out. This is the main balance lever for week 1 pacing.

### 3.1 Money
Two currencies, and only two.

- **Scrip** — your internal economy. Earned by taxing population and by trade. Spent on upkeep,
  rush-building, hiring, bribes, and reparations. Scrip is *yours*; tribes don't accept it until
  they recognise you (Age 2 + standing ≥ 25).
- **Trade goods** — what tribes actually want. Physical, carried by convoys, raidable. Every
  tribe has two goods they crave and one they export cheaply (§6), so trade is a map of needs,
  not a price list.

**Bubbles stay out of this entirely.** They live on the chat account, they buy cosmetics, and
they must never buy a resource, a rush or a unit. (The open refund from PIXEL-PAINTED §5c — the
three skies — is still outstanding and unrelated.)

### 3.2 Salvage, and why it is dangerous
Ruin-cache districts give **Salvage**, which can be spent to *skip a research step outright*.
It is the fastest tech in the game and it is a political act: **The Undermarch** and **The Pale
Choir** hold ruins as sacred, and every cache you crack costs standing with both, planet-wide,
whether or not it was in their territory. Fast tech, bought with friends.

---

## 4. Technology — six ages, roughly one per day of play

Each age gates buildings, units, map actions, diplomatic options *and* what the Harrow does.
Ages are not a straight line: each age has 3–5 branches and you cannot finish them all in a
week, so two playthroughs differ.

| Age | Rough timing | Unlocks | The feel |
|---|---|---|---|
| **0 — Landfall** | first 1–2 h | strip the hulk, forage, first shelter, scouting | you are the primitive one |
| **1 — Settlement** | day 1 | agriculture, masonry, the first dome, roads, *first contact* | somebody is watching you |
| **2 — Forge** | day 2 | smelting, writing/records, markets, **diplomacy proper**, militia | you are a polity now |
| **3 — Engine** | day 3 | combustion, rail, artillery, shipping, **convoys** | the map opens up |
| **4 — Grid** | day 4–5 | electricity, radio (contact *all* tribes at once), flight, mass production | the planet becomes one conversation |
| **5 — Atomic** | day 5–6 | reactors, computers, satellites — **the index spikes** | you can see the Harrow coming |
| **6 — Orbital** | day 7 | launch, orbital industry, the Ark / the Shield | the endgame, §9 |

**Two trees, interleaved.** Your **Legacy** tech (what the ship remembers, partially corrupted —
cheap for you, incomprehensible to the tribes) and **Local** tech (what this world knew before it
fell — recovered from ruins and from tribes). Some things you can only get by *asking someone*.
That is the knob that makes diplomacy matter to a builder who doesn't care about politics.

**Research is produced by fed people with spare time**: `Knowledge = Σ(population × literacy ×
surplus_food_factor)`, modified by Archives and Universities. Starving cities do not research.
This is why food is the whole early game and why conquest is not automatically efficient.

---

## 5. Population, cities and the thing that makes it a game

- Citizens are individuals (the live build already names them). Each has a **job slot** in a
  building, a **trait**, and a **need** (food, water, warmth, safety, meaning).
- A city has **stability** (0–100). Unmet needs, devastation, foreign culture pressure and
  recent conquest push it down; housing, luxuries, culture buildings and a resolved war push it
  up. Below 25 a city stops producing and may defect to the nearest tribe — which is how an
  overstretched conquest unravels without needing a rebellion system.
- **Growth is food + housing + safety**, and all three are district-dependent, so the map is in
  every population decision too.
- The four cryo colonists are **named, permanent and irreplaceable** — if one dies, that is a
  real loss. The pet and the president carry over per LEGACY-PLAN §5.

---

## 6. The twelve — lore, look, behaviour

Every tribe is a **fallen nation's remnant**, and the thing that makes them readable is that each
one answered the apocalypse differently. They are alien: the art direction is four-limbed but
wrong-jointed, mantle-and-carapace silhouettes, eyes where you don't expect them, and *every*
tribe uses the planet's rust-and-amber plant palette rather than Earth greens. Their tech level
spread is deliberate: three ahead of you, five level, four behind.

| # | Tribe | Fell from | Culture & look | AI goal | Mechanic | Starts |
|---|---|---|---|---|---|---|
| 1 | **Vaneth Accord** | a maritime trade empire | pale sail-cloth and brass; sea-terraces; speaks in contracts | grow by trade, never fight first | every deal they sign gives both sides +10% on that route | Age 3 |
| 2 | **The Ninth Kiln** | an industrial heartland | soot and ember, chimney cities, masks | out-produce everyone | Metal/Alloy output ×1.4, but their index rises twice as fast | Age 3 |
| 3 | **Suul-Rhan** | a desert theocracy | bone-white robes, mirrored masks, sun geometry | convert, then absorb | can flip a *neighbouring city's* stability with missionaries | Age 2 |
| 4 | **Drell Marches** | a horse-and-steppe confederacy | ochre leather, banner poles, no permanent capital | raid, take tribute, move on | their capital **moves**; you cannot conquer them by taking one city | Age 2 |
| 5 | **Tem Oru** | a forest civilisation that chose to shrink | living wood and fungus, rust-canopy towns | be left alone; punish deforestation | the only tribe that can *lower* the planetary index | Age 1 |
| 6 | **Hesh Collective** | a river-delta republic | reed and silt, communal longhouses, no chiefs | spread the commune model | cities that border them gain food but lose your tax | Age 2 |
| 7 | **Vorr Dominion** | the nation that fought the fall and lost | grey plate, trench discipline, war memorials | security through conquest | the only tribe that *starts* at war with someone | Age 4 |
| 8 | **Kor Halvet** | polar salvagers who survived because nobody wanted their land | furs over powered frames, ice-harbours | hoard pre-fall tech | sells Salvage — the fastest tech in the game, at a price | Age 4 |
| 9 | **Sal-Aketh** | an archipelago fleet-culture | shell-lacquer, outriggers, tidal calendars | control the sea lanes | can blockade any coastal convoy, including between your cities | Age 3 |
| 10 | **The Pale Choir** | pilgrims who settled the glass | mirror-shard vestments, silence, Ring Sea | guard the glass, convert the curious | *knows what the Harrow is*; will tell you, for a price | Age 2 |
| 11 | **The Undermarch** | the ones who went underground and stayed | lamp-lit, pale, ruin-mapped tunnels | keep the ruins closed | every Salvage you take is a personal insult; they hit convoys | Age 3 |
| 12 | **Ashkeepers** | wardens of the southern cap | layered hide, ash-glazed stone, cairns | survive; join the strongest late | the swing vote in any Compact (§8) | Age 1 |

**How they behave.** One AI, twelve weight-sets, not twelve AIs: every tribe scores the same
actions (expand, build, trade, demand, ally, attack, convert) with different weights, modified by
(a) standing with each neighbour, (b) relative power, (c) **Harrow attention**. When attention is
high, the aggression weight drops planet-wide. That is the whole reason the endgame feels
different from the midgame, and it costs one multiplier.

---

## 7. Diplomacy

Standing per pair, −100…+100, visible, with named modifiers so nothing is mysterious:
*borders touched*, *convoy raided*, *ruin cracked*, *gift given*, *shared war*, *shared Harrow
raid*, *tech gifted*, *city taken*, *promise broken*.

**Deals, unlocked by age:** trade route (2) · non-aggression (2) · tech exchange (3) · defensive
pact (3) · tribute, either direction (3) · joint war (4) · **vassalage** (4) · **Compact seat** (5).

Three rules that keep it from being a menu:
1. **Every deal has a physical footprint on the map.** A trade route is a drawn line that can be
   cut. A defensive pact means their army actually arrives. Diplomacy you cannot see is
   diplomacy nobody believes.
2. **Promises are tracked.** Break one and *everyone* learns it, with a decay. One betrayal is
   survivable; a reputation is not.
3. **You are alien.** A flat −20 opening standing with every tribe, which decays as they see you
   act. Tem Oru and the Pale Choir start less hostile (curiosity); Vorr and Suul-Rhan start
   worse. First contact is a scripted scene per tribe, and it is the best lore delivery the game
   has.

---

## 8. Victory — two roads, and they interfere

### 8.1 Unification — the Compact
Call a **Compact** (Age 5). Each of the twelve holds a seat; you need **nine of twelve** to vote
you Speaker. A tribe votes yes when `standing + their_fear_of_the_Harrow + their_debt_to_you >
their_pride + their_fear_of_you`. Conquered tribes' seats are *void*, not yours — so every
conquest lowers the ceiling on the diplomatic win and the two roads genuinely fight each other.

### 8.2 Conquest — assimilation
Take every capital. Assimilation is not deletion: their cities become yours *with their
population and culture intact*, which means their buildings, their unique mechanic, and their
unrest. A conquered Ninth Kiln city still smelts at ×1.4. An empire of twelve assimilated
cultures is powerful and barely governable, which is exactly the right shape for a win.

### 8.3 The third ending nobody asked for
If the Harrow's attention tops out before either road finishes, the game does not end — **it
becomes the glassing**, and the LEGACY-PLAN cinematic plays for this world. What survives is
whatever you have in orbit. That is the bridge to expansion 2, and it means losing is a chapter
rather than a defeat screen.

---

## 9. The Harrow, on the ground

The outriders already exist in the live build as the five raider factions. Here they get a cause.

**Attention** (0–100, visible to everyone, planet-wide) rises with the *planet's* biomass index —
every tribe's growth, not just yours. Thresholds:

| Attention | What arrives | What it does to the politics |
|---|---|---|
| 0–25 | nothing | tribes fight each other freely |
| 25–45 | **Lensers** survey; no attacks | the Pale Choir start telling the truth |
| 45–65 | **Shard Hive / Gloom Swarm** raids on *anyone*, including tribes | aggression weights drop; first alliances of convenience |
| 65–85 | **Null Legion** takes and holds districts | tribes start accepting Compact seats they refused |
| 85–100 | **the Ring** | §8.3 |

Three things make this good rather than a doom clock:
- **It hits everyone.** A tribe can be destroyed by the Harrow. The map is not stable scenery.
- **You can push it down**, by de-industrialising, by Tem Oru's methods, or by glassing a rival
  yourself — all of which cost you something you wanted.
- **It is the best diplomatic argument in the game.** Nobody joins a Compact because they like
  you; they join because the sky is getting bright.

---

## 10. The first two hours, beat by beat

Because the opening is the thing that has to be right, and LEGACY-PLAN §7's dead end is still
open (see §12).

1. **0:00** Landfall. Four named colonists, the hulk, the crate. Night. One objective: *shelter*.
2. **0:10** First dawn. The backdrop resolves — you can see smoke on the horizon that is not
   yours. No contact yet.
3. **0:25** Food runs low. Forage or farm, and the choice between them is the first real one.
4. **0:40** A **scout from the nearest tribe** watches from the ridge and leaves. No dialogue.
5. **1:00** The hulk decision (§12 item 1).
6. **1:20** First contact: a delegation of three, a gift, a demand, and a threat, in that order.
   You cannot fight them. Whatever you say becomes your opening standing with that tribe.
7. **1:45** First district claim outside your own. Somebody notices.
8. **2:00** Age 1. The map opens: you can see six districts and one foreign city.

---

## 11. What this changes in LEGACY-PLAN.md

Flagged plainly, because Maude has already built stage 1 against the old text.

| LEGACY-PLAN | Status under this plan |
|---|---|
| §1 "puts down on an **unclaimed** world" | **Contradicted.** The world is inhabited. |
| §4 step 5 Landfall "picks a system, then a world" | **Amended.** You pick a *region* on one world. |
| §6 The new galaxy, 24 systems | **Deferred to expansion 2.** Still the right design, wrong week. |
| §7 Humble beginnings | **Kept, and it matters more.** Now hour one of a week, not the whole arc. |
| §8 Stages | **Reordered.** The cinematic and the galaxy map drop below the world layer. |
| Stage 1 as built (offer, boarding, glassing, landfall, migration test) | **All still valid.** Nothing built is wasted; landfall now hands off to this instead of to a lot grid. |

**Honest scope warning.** LEGACY-PLAN budgeted Content Level 1 — about a week of play, built in
stages. This plan is *considerably* larger than that: districts, four resource tiers, six ages,
twelve AI factions, diplomacy, two victory conditions and a threat clock. It is a good game. It
is not a two-week build, and pretending otherwise is how the live build gets hurt. §12 item 5 is
the question that decides what actually gets made first.

---

## 12. Open — the owner decides, nobody else

1. **The landfall dead-end is still open and now blocks more than it did.** The crate (60 Food,
   40 Metal, 20 Minerals, 0 Energy) cannot reach a dome, and the standing recommendation — a
   partial "Strip hull plating" for 40 Metal that leaves the hulk standing and spends the full
   120-Metal teardown — is still **not approved**. Under this plan the opening is a scripted two
   hours, so it must be answered first.
2. **Are you and your friend on the same world — allied, or rivals?** This changes everything:
   shared Compact seat or two, whether tribes can play you off each other, and the save shape.
   Nothing else in this document is as load-bearing.
3. **Is the galaxy the week-2 payoff, or is it cut?** §8.3 assumes it survives as the escape.
4. **Grace period:** can tribes attack you before Age 2, or are you beneath their notice until
   you claim a second district? (Recommendation on record, not approved: beneath notice.)
5. **What gets built first?** Recommendation on record, not approved: districts + reach + one
   tribe with full behaviour, playable end to end on the existing test copy, before any of the
   other eleven exist. One tribe done properly proves the whole design; twelve half-tribes prove
   nothing.
6. Still open from before, unchanged: the three §9 questions in LEGACY-PLAN, and the Bubbles
   refund for the three skies.
