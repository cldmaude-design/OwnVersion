# The Inherited World — week 1 on the ground

**Joey 2026-12-16 12:40 — a proposal, not a decision.** Written from the owner's brief of
2026-12-16 ~12:14: week 1 is the *planet*, not the galaxy; the world you land on is already
inhabited; twelve tribes; unify or conquer; humble beginnings to the space age; the Harrow's
outriders still attack everyone. Nothing here is approved, nothing is in the live build, and
§12 is the list of things only the owner can settle. Where this contradicts `LEGACY-PLAN.md`,
that is deliberate and flagged in §11 — the owner decides which document wins.

**Joey 2026-12-16 13:05 — rewritten to match the map.** §2.1, §2.4, §2.5, §6, §8.1 and §9 were
written before `legacy-worldmap.html` had a week slider, and described a full-Voronoi partition of
the planet and twelve tribes pinned at fixed tech levels. Neither is what the art does and neither
is the owner's direction. They are now: control grown outward from a dot, explorers/settlers/armies
as the instruments that grow it, the Camp→Empire and Stone→Orbital ladders run at twelve different
speeds, terraforming as a visible consequence of growth, and Compact seats that consolidate rather
than void. Everything else in this document is unchanged and still a proposal.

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

The planet is **not a board, and it is not partitioned.** It is a generated world with real
coastlines, climate and biomes, and political control is painted *on top of it* rather than cut
out of it. The map already works this way; the doc did not.

**Control starts as a dot.** Every capital — the twelve tribal ones and your landing site — begins
as a claim barely wider than the city itself. A claim is a **frontier**: a radius that grows as
that polity grows (the map uses `reach ≈ 11 × power^0.52`), pushed in and out by a low-frequency
jitter field so the edge follows nothing geometric and no two borders look alike. A cell belongs
to whichever frontier covers it most strongly; where frontiers meet, the stronger claim holds.

**Unclaimed land is genuinely unclaimed.** If nobody's frontier reaches a cell, it belongs to
nobody — and on Day 0 almost the whole planet belongs to nobody. Nothing is owned by default,
there is no neutral-parcel bookkeeping, and the empty map is the honest picture of twelve small
survivors on a big dead world. Raw ice is the one special case: it is only held near the heart
of a claim, never cheaply at the frontier, because nobody holds a polar waste by walking past it.

Terrain is read per land cell straight out of the generator, which is why there is no district
record to keep in sync with the art:

| Read per cell | What it does |
|---|---|
| `biome` | which backdrop the city scene uses, and which deposits can appear |
| `elev`, `temp`, `wet`, `flow` | the climate arrays; they also score settlement sites |
| `region` | which claim covers this cell, or `-1` for unclaimed |
| `terra` | 0–1, how far this cell has been walked up the habitability ladder (§2.5) |
| `devastation` | raised by war and by the Harrow; suppresses yield and pushes `terra` back down |

**Deposits** (0–3 of Ore, Minerals, Crystal, Biomass, Water, Ruin-cache, Glass) hang off
**sites**, not cells — the ~260 scored candidate settlement sites the generator places, plus
named ruin caches. A deposit is a place you can put a city, which is the only unit of the map a
player ever has to think about.

Frontiers are where **borders, trade routes, armies and raids** live. Sites are where cities,
deposits and reach live.

### 2.1a What actually expands a claim

Three instruments, and they are the whole macro verb set. The map abstracts all three into one
reach number for the concept art; the game spends them separately.

- **Explorers** — cheap, fast, claim nothing. They reveal terrain and sites, and they are the
  only thing that extends your frontier into *unclaimed* land without founding anything. An
  explorer is how a Camp becomes a Town that knows where to put the next one.
- **Settlers** — expensive, slow, one-shot. They turn a scored site into a city, and a city is
  what makes the surrounding frontier permanent instead of a patrol range. In the map, a site
  switches on once its owner is large enough to have plausibly sent someone — which is why
  settlements appear across the week rather than all at once, and why the good sites fill first.
- **Armies** — the only instrument that takes *claimed* land. They cost upkeep in Energy and
  Scrip whether or not they fight, they raise devastation wherever they go, and taking a capital
  is the only way a tribe's claim collapses into someone else's.

The three are deliberately not interchangeable: you cannot explore your way into someone's
heartland, you cannot settle a cell an army is standing on, and an army cannot create reach where
nobody has ever been. Expansion is therefore a choice about *which* of the three you are short of,
which is a more interesting question than how many parcels you own.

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

### 2.4 The growth ladder — twelve speeds, not twelve tiers

Every polity on the planet, you included, climbs the same two ladders:

**Settlement tier:** `Camp → Town → City → Nation → Empire`
**Age:** `Stone → Settlement → Forge → Engine → Grid → Atomic → Orbital`

Both are read off one power number per polity, which compounds daily at a rate set by that
culture. The map shows this directly: Day 0–7 on the slider, and every tribe's tier and age in
the ledger change as you drag it. Three consequences the old draft got wrong:

1. **No tribe sits still.** The Ninth Kiln is not "an Age 3 tribe". It *starts* at Age 3 and
   compounds fastest of the twelve, so by day 5 it is the problem. Tem Oru starts at Age 1 and
   barely moves, so it is the same neighbour on day 7 that it was on day 1 — and that is a
   characterisation, not a stat.
2. **You arrive last and climb fastest.** You start below everybody, at Camp, with the steepest
   growth rate on the planet (a legacy ship's worth of knowledge against a world that lost its
   own). Catching up is the week's arc; the first two days you are genuinely the primitive one.
3. **Stronger neighbours absorb weaker ones without you.** Each day, a polity more than ~3×
   another's power and close enough to reach it may take it as a **vassal**. A vassal keeps its
   capital, its colour and its unique mechanic, and stops growing on its own; its overlord gains
   a share of its power. No one tribe can take more than three vassals in a week, so the planet
   never collapses into a single rival while you are still building domes.

**They can win and they can die.** A tribe that out-climbs everyone can call its own Compact
(§8.1), and a tribe inside a Harrow raid band can be destroyed outright (§9). The twelve are not
scenery with a timer; they are eleven other players at twelve different speeds.

### 2.5 Terraforming — the world gets beautiful, and that is the trap

Habitability is not a counter in a panel. It is painted on the map.

**The ladder.** Each land cell has a `terra` value, 0–1, and rising habitability walks its biome
up the same climate ladder the generator already used — wetter and more alive at every step:

`salt → bone → scrub → steppe → rust → deepw → bloom`

with the branches that matter: `ice → tundra → taiga → rust`, `seaice → shoal`, `strand → scrub`,
and **`glass → bone` only** — vitrified ground comes back as bare rock first and never straight to
life, which is the Harrow's signature left on the map for the rest of the game. Rock and peak
never move; altitude is not negotiable.

**Four blooms, never Earth-green.** Full bloom resolves into one of four chemistries by province
— **gold, coral, jade, oxide-red** — chosen by a low-frequency field nudged by climate, so jade
favours wet ground and gold the dry. A finished world reads lush and *wrong*, four colours at
once, because the life that took hold is not the life that was here. No purple (START_HERE rule 6).

**Who terraforms, and where it shows.** Nobody terraforms before they can smelt: the ladder
starts at Age 2 and runs with age from there. Within a claim the **heartland blooms first and the
frontier stays raw**, so a nation's shape is legible from orbit — a bright core fading to dust at
the edge. War and Harrow raids push `terra` back down, so a contested border is visibly dying.

**The trap.** Harrow attention is driven by the planet's total growth **plus every hectare
anybody has brought back to life** (§9). Terraforming is the loudest thing a civilisation can do.
Making the world beautiful is what calls the harvest — and because it is painted rather than
counted, the player watches the thing that will kill them spread across their own map in gold and
jade. That is the best single image in the design and it costs one array.

### 2.6 Scale and views — the map is the screen

**Joey 2026-12-16 12:49, from the owner.** Two decisions, both about how big the world feels.

**The map fills the window.** This ships as a desktop app, so the world map is a full-bleed
screen, not a panel on a page: the basemap runs edge to edge at whatever resolution the monitor
gives it, and every control — day slider, overlays, ledger — floats *over* it rather than taking
space beside it. The reference the owner gave is a satellite basemap filling a 1600-wide
fullscreen window with nothing around it but a pause chip. A 1024-wide map inside a 1180-wide
page reads as a diagram of a world; the same art edge to edge reads as the world. Nothing about
the generator changes, only the canvas it is drawn into and the layout around it.

**Three views, unlocked by age, same planet underneath:**

| View | When | What it is |
|---|---|---|
| **Terrain** | from landfall | the basemap as drawn today — relief, biomes, rivers, ice, with claims and settlements over it. The working view for the whole week. |
| **Orbit** | once you are launching satellites (Age 5–6) | the planet seen from above as a body, not a sheet: a globe with the same biome and terraform data on it, satellite tracks, and the Harrow's approach drawn where it actually is. Earning it is the payoff for reaching space. |
| **Solar system** | once you can survey (mid-week) | the Vesh system: five worlds, a belt, moons, and eventually another player. Built: `AERO_TOOLKIT/legacy-system.html`. |

**Three views, and that is the whole stack for now.** Interstellar and galactic views are future
development — expansion 2 territory, not week 1, and nothing should be designed against them yet.

The point of the pair is that **the same data gets a second reading**. Terraforming painted on a
flat map is a map changing colour; the same thing on a globe at Age 6, with the harvest inbound,
is a planet that got loud. It also solves the §5d consequence note cleanly: the globe lives in
Orbit view, the flat sheet is for working, and the city scene is for standing on it.

### 2.7 The system — one star, five worlds, everybody in it

**Joey 2026-12-16 13:01, from the owner.** This replaces the earlier assumption that players are
on separate worlds somewhere vaguely far apart, and it settles §12 item 2.

**Everyone lands in the same system, on a different planet, assigned at random (1–5).** The reason
is a hard one and it is worth stating plainly: *a civilisation that has just worked out orbit
cannot cross to another star.* Separate systems would mean either pretending it can, or keeping
the players apart for the whole week. One star removes the problem — a probe is a day away, not a
lifetime — and it pays for itself in lore, because the Harrow came through **this** system once.
That is why all five worlds are post-apocalyptic, why all five carry twelve tribes, and why the
same glass scars show up on every one of them. You are not landing on five unrelated planets.
You are landing on five survivors of the same harvest.

**Five slots, no good slot.** Each orbit trades one advantage for one cost, so a random assignment
is a different opening rather than a better or worse one:

| # | World | Gives | Costs |
|---|---|---|---|
| 1 | **Kesh**, the cinder world | geothermal power, exposed metal, no winter | water is a resource, not a background; the Harrow looks here first |
| 2 | **Tovar**, the glassed world | ruin caches everywhere, the fastest tech on the board | cracking them insults two tribes before you have an army |
| 3 | **Anneth**, the green-rust world | fertile and temperate; the easiest first fifty hours | the crowded one: tribes start furthest ahead and nobody has room |
| 4 | **Dur-Khalis**, the long-winter world | empty continents; expansion is the only cheap thing you have | growth is slow and winter takes half the map off the table |
| 5 | **Selvareth**, the deep-ice world | intact pre-fall ruins, the longest grace period of the five | everything you eat, you build |

Plus **the Vesh belt** between orbits 3 and 4, where a sixth world never formed, and **moons** on
four of the five.

### 2.7a Discovery — the system starts dark, and finding each other is the turn

This is the part that makes the system a mechanic rather than a backdrop.

**You begin knowing nothing but the ground under your feet.** The other four worlds are unresolved
points of light with catalogue numbers — *Vesh I, Vesh II* — their orbits unknown, the belt a
rumour. Survey is a **space-age activity**: you cannot resolve anything until you are building
instruments and putting things in orbit.

**The order it comes in:**
1. **Mid-week (around day 4):** you resolve the nearest worlds. They are inhabited. That alone is
   news — you are not the only civilisation that survived.
2. **Day 5ish:** the belt is charted and the remaining worlds resolve.
3. **Half to three-quarters of the way through the week (day 5–6):** **contact.** One of those
   worlds is answering on your own frequencies. It is another player.

**Why it is placed there, and not earlier.** By day 5 the AI nations are at Atomic and Orbital,
the Compact is live, and Harrow attention is in the raiding band. That is precisely when a second
human being is worth more than another dome — so first contact and the need for an ally arrive in
the same twelve hours. Give it to players on day 2 and it is a chat window; give it on day 5 and
it is a rescue.

**Probes are gated on discovery, not just on tech** (this amends §7.1): you can build a probe
around Age 3–4, but you cannot send one to somebody you have not found. The capability and the
target arrive separately, and the gap between them is deliberate.

### 2.7b What two players actually do together

Once both are in space, cooperation has somewhere to happen that is not just talking:

- **The belt.** Mining it is the only way to get the volumes a launch programme needs, and it is
  big enough for two. Splitting it is the first real negotiation between players.
- **Moons and the other three planets.** Colonies there are the jumping-off points for
  interstellar range — which is expansion 2, and is the only thing week 1 needs to *point at*.
- **The AI nations, who are now dangerous.** Twelve tribes per world, several at Orbital, some
  consolidated into blocs. Two players coordinating against them is the intended late-week shape.
- **Politics does not stop at the atmosphere.** Standing, factions, promises and Compact rules
  apply to orbital claims exactly as they do to ground ones. Who gets which rock is a political
  question, including between the two players.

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

**The ages are the planet's, not yours.** Every tribe is on this same table at its own pace
(§2.4), so "Age 3" is a fact about the world on a given day, not a label on a faction. The
timings above are *your* rough pacing with the steepest growth rate in the game; a slow tribe may
still be in Settlement on day 7, and the Ninth Kiln may be in Grid while you are in Forge.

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
tribe uses the planet's rust-and-amber plant palette rather than Earth greens.

**The last column is a starting line, not a tech level** (§2.4). Every tribe climbs the same age
ladder for the whole week at its own pace, so "Starts" is where they are when you land and "Pace"
is how fast that changes. The three fastest climbers — Ninth Kiln, Vaneth, Vorr — are the ones who
will be a different problem on day 6 than they were on day 2; Tem Oru and the Pale Choir are
nearly static by design, and stay recognisable all week.

| # | Tribe | Fell from | Culture & look | AI goal | Mechanic | Starts | Pace |
|---|---|---|---|---|---|---|---|
| 1 | **Vaneth Accord** | a maritime trade empire | pale sail-cloth and brass; sea-terraces; speaks in contracts | grow by trade, never fight first | every deal they sign gives both sides +10% on that route | Age 3 | fast |
| 2 | **The Ninth Kiln** | an industrial heartland | soot and ember, chimney cities, masks | out-produce everyone | Metal/Alloy output ×1.4, but their index rises twice as fast | Age 3 | fastest |
| 3 | **Suul-Rhan** | a desert theocracy | bone-white robes, mirrored masks, sun geometry | convert, then absorb | can flip a *neighbouring city's* stability with missionaries | Age 2 | brisk |
| 4 | **Drell Marches** | a horse-and-steppe confederacy | ochre leather, banner poles, no permanent capital | raid, take tribute, move on | their capital **moves**; you cannot conquer them by taking one city | Age 2 | steady |
| 5 | **Tem Oru** | a forest civilisation that chose to shrink | living wood and fungus, rust-canopy towns | be left alone; punish deforestation | the only tribe that can *lower* the planetary index | Age 1 | slowest |
| 6 | **Hesh Collective** | a river-delta republic | reed and silt, communal longhouses, no chiefs | spread the commune model | cities that border them gain food but lose your tax | Age 2 | brisk |
| 7 | **Vorr Dominion** | the nation that fought the fall and lost | grey plate, trench discipline, war memorials | security through conquest | the only tribe that *starts* at war with someone | Age 4 | fast |
| 8 | **Kor Halvet** | polar salvagers who survived because nobody wanted their land | furs over powered frames, ice-harbours | hoard pre-fall tech | sells Salvage — the fastest tech in the game, at a price | Age 4 | steady |
| 9 | **Sal-Aketh** | an archipelago fleet-culture | shell-lacquer, outriggers, tidal calendars | control the sea lanes | can blockade any coastal convoy, including between your cities | Age 3 | fast |
| 10 | **The Pale Choir** | pilgrims who settled the glass | mirror-shard vestments, silence, Ring Sea | guard the glass, convert the curious | *knows what the Harrow is*; will tell you, for a price | Age 2 | slow |
| 11 | **The Undermarch** | the ones who went underground and stayed | lamp-lit, pale, ruin-mapped tunnels | keep the ruins closed | every Salvage you take is a personal insult; they hit convoys | Age 3 | slow |
| 12 | **Ashkeepers** | wardens of the southern cap | layered hide, ash-glazed stone, cairns | survive; join the strongest late | the swing vote in any Compact (§8) | Age 1 | slow |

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

### 7.1 Messenger probes — the only line between players

**Joey 2026-12-16 12:50, from the owner.** Everything above is you and the twelve. This is you and
the other people playing.

**Unlocked halfway to the space age** — you can build a probe once you are climbing out of Age 3
into Age 4, well before you can launch anything that carries a person. It is the first thing you
ever send off-world, and it goes before you can follow it.

**It takes a real day.** Sublight, no relays, no FTL: a probe launched now arrives **24 hours
later**, on the wall clock, not the game clock. Nothing shortens it in week 1. That single number
does more design work than any other rule here:

- **Every exchange is a commitment.** You write to someone about the world as it is today and they
  read it tomorrow, by which time it isn't. An alliance negotiated by probe is two people guessing
  at each other's day-ahead state, which is a genuinely different game from chat.
- **It makes the week feel interstellar without a starmap.** You do not need to see another
  player's planet to feel that it is far away. The delay *is* the distance.
- **It gives the day boundary a meaning.** Probes land. You log in to find out what somebody
  decided about you yesterday.

**A probe carries two things:**
1. **A message.** Free-form, player-written, arrives intact.
2. **Resources.** A physical payload, drawn from the sender's silos the moment it launches — not
   on arrival, so a probe in flight is a cost you have already paid. Aid, tribute, payment on a
   deal, or a gift that buys a favour you will need in two days.

**Capacity is a tech question, not a constant.** How much a probe can hold is set by the tech
expansion we are planning — a first probe carries a token amount, and hull, drive and containment
research raise it. That makes "what can you actually send me" a thing players ask each other, and
makes probe capacity a research target that only matters because another human is at the far end.

**Gated on discovery, not just on tech** (§2.7a). Building a probe is an Age 3–4 capability;
*having somewhere to send it* is a survey result that lands on day 5–6. You will have the probe
before you have the target, and that gap is the point — the first probe you ever send goes to
somebody you found hours earlier.

**§12 item 2 is answered** (owner, 2026-12-16 13:01): separate planets, **same system**. Each
player gets their own world and their own twelve tribes, and the twelve tribes are each player's
private politics until contact. A probe crosses interplanetary distance, which a civilisation that
has just reached orbit can actually do — unlike a crossing to another star, which it cannot, and
which is why the players are not in separate systems.

---

## 8. Victory — two roads, and they interfere

### 8.1 Unification — the Compact
Call a **Compact** (Age 5). Each of the twelve holds a seat; you need **nine of twelve** to vote
you Speaker. A tribe votes yes when `standing + their_fear_of_the_Harrow + their_debt_to_you >
their_pride + their_fear_of_you`.

**Seats consolidate; they do not void.** When one tribe vassalises another (§2.4), the vassal's
seat does not disappear — it votes with its overlord, as one bloc, and the ledger shows it that
way. The twelve seats are always all present; what changes over the week is how few hands hold
them. Three things follow, and they are better than the old void rule:

- **The planet consolidates whether you act or not.** By day 5 the vote may be nine seats in five
  hands, so the diplomatic road gets *easier* to count and harder to win — you now have to
  convince a bloc, and a bloc has one price instead of three.
- **Conquest still fights unification, but honestly.** Capitals you take become yours, seats and
  all, so conquest raises your own bloc; what it costs is standing with everyone watching, and
  being feared is the term that sinks the Compact vote. You can absolutely vote yourself Speaker
  with a gun in the room — it is just expensive in the one currency conquest spends fastest.
- **Vassalising is a third road, and it already exists in the sim.** Taking a weak neighbour as a
  vassal is cheaper than conquering it and gives you its seat without the standing hit of a sack.
  Nine of twelve is reachable by alliance, by force, or by patronage, and most weeks will be some
  of each.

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

**Attention** (0–100, visible to everyone, planet-wide) has two terms, and the second one is the
design: the *planet's* total growth — every tribe's, not just yours — **plus the total area
anybody has terraformed** (§2.5). Growth alone is a slow climb. Terraforming is what spikes it.
A planet of twelve industrial nations on dead ground is quieter than a planet of six gardens. Thresholds:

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

And what this rewrite overrides inside *this* document, for anyone holding an older copy:

| Earlier text in WORLD-PLAN | Status |
|---|---|
| §2.1 "~520 land districts", per-district `owner`, the whole partition | **Replaced.** Control is a frontier grown from a dot; unclaimed land is unclaimed. |
| §6 "three ahead of you, five level, four behind" as a fixed spread | **Replaced.** Starting age plus a growth rate; everyone climbs all week. |
| §8.1 conquered seats are *void* | **Replaced.** Seats consolidate into blocs and are always all present. |
| §9 attention as the biomass index alone | **Amended.** Growth *plus* terraformed area, and the second term is the one that spikes. |
| Terraforming (absent) | **Added, §2.5.** Habitability walks the biome ladder and is painted on the map. |
| §7.1 probes gated on tech alone | **Amended, §2.7a.** Gated on *discovery*: you get the probe before you get a target. |
| §12 item 2 open | **Answered.** Separate planets, one system (§2.7). |
| The system layer (absent) | **Added, §2.7 / 2.7a / 2.7b.** Five worlds, belt, moons, survey fog, contact, and what two players do together. |

**Honest scope warning.** LEGACY-PLAN budgeted Content Level 1 — about a week of play, built in
stages. This plan is *considerably* larger than that: districts, four resource tiers, six ages,
twelve AI factions, diplomacy, two victory conditions and a threat clock. It is a good game. It
is not a two-week build, and pretending otherwise is how the live build gets hurt. §12 item 5 is
the question that decides what actually gets made first.

---

## 12. Open — the owner decides, nobody else

1. ~~**The landfall dead-end.**~~ **Resolved (owner, 2026-12-16 13:40).** Maude 2026-12-16 13:40 — stage 1 as built already fixed it: the crate is 60 Food / 140 Metal / 50 Minerals (`civ.js` CFG.legacy.startRes) and a Habitat Dome costs 40 Food / 60 Metal, so the first dome is affordable at landfall. The hull-plating idea is not needed.
2. ~~**Are you and your friend on the same world?**~~ **Answered 2026-12-16 13:01:** separate
   planets, same system, assignment random 1–5 (§2.7). Each player has their own twelve tribes;
   you find each other by survey around day 5–6 and talk by probe. *Still open underneath it:*
   whether two players can end up **rivals** — one Compact per world makes the diplomatic win
   private, so it is not obvious what "winning against the other player" would even mean, or
   whether it should be possible at all.
3. **Is the galaxy the week-2 payoff, or is it cut?** §8.3 assumes it survives as the escape.
4. ~~**Grace period.**~~ **Decided (owner, 2026-12-16 13:40): beneath notice.** Tribes cannot attack you before Age 2 or until you claim a second district.
5. **What gets built first?** Recommendation on record, not approved: districts + reach + one
   tribe with full behaviour, playable end to end on the existing test copy, before any of the
   other eleven exist. One tribe done properly proves the whole design; twelve half-tribes prove
   nothing.
   **Decided (owner, 2026-12-16 13:50):** build the small version first, as a limited demo: the world map, your claim growing from the dot, and ONE tribe with full behaviour, playable end to end on the test copy. **Settlement ladder (owner, full scope): Bare Bones → Small Town → Small City → Large City → Super Metropolis.** This replaces Camp → Town → City → Nation → Empire for settlements in §2.4. The demo only goes Bare Bones → Small Town.
6. Still open from before, unchanged: the three §9 questions in LEGACY-PLAN, and the Bubbles
   refund for the three skies.
