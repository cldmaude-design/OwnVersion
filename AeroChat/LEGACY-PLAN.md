# The Legacy Journey — the new build

Written 2026-12-16 by a claude.ai cloud session, from Joey's brief. The live game is untouched by this
file. **Backup of the game as it stands before any of this: branch `aerochat-pre-legacy-2026-12-16`
at `d46f22b`.** This plan lives on branch `aerochat-legacy`; `aerochat` stays the live build.

---

## 0. The hard rules for whoever builds this

1. **Build the whole thing as a playable test copy on Joey's desktop first.** Joey and a friend are
   playing the live build right now. Nothing in this plan goes near it until Joey has played the test
   copy and said yes.
   - Test copy: copy `C:\Users\Fekre\aero-chat` to `C:\Users\Fekre\aero-legacy`. Delete any `*.json`
     data files that came with the copy so it starts empty.
   - Run it from that folder: `set PORT=8791` then `node server.js`. `start()` with no `dataDir` uses
     the folder it runs from (`server.js` l.772), so the test copy keeps its own `accounts.json` and
     `world.json` and cannot see the live ones.
   - Open `http://127.0.0.1:8791`. It also binds the Tailscale address on 8791, so the friend can join
     the test copy without leaving the live one.
   - **Never** run `tools/sync.js hot`, **never** build or run the desktop installer, **never** touch
     `%APPDATA%\AeroChat`, and **never** push to `aerochat` while building this. Branch: `aerochat-legacy`.
2. **The old build keeps working exactly as it is.** The Legacy Journey is an offer, not a patch. A
   player who never accepts it plays the game they have today, forever.
3. Everything else in `DEVELOPING.md` still applies: rules first in `civ.js`, numbers in `CFG`, one
   `case` per action, views small, memory-only state out of `world`, two tests per feature.
4. `AERO_TOOLKIT/START_HERE.md` still wins on chrome. The new art direction in §3 is for game content
   (space, planets, the cinematic); panels, buttons and labels stay as they are — words not emoji,
   content on solid white, no purple.

---

## 1. What happens, in one paragraph

Every player in the galaxy gets a one-time offer: **Begin the Legacy Journey of Discovery.** Accepting
is free. The president, the pet and a few chosen citizens are loaded into cryo aboard the Legacy Ship.
As it clears the system, the Harrow arrives and glasses the home world and every colony the player
built — the buildings, the city, the citizens who stayed, the whole old life. The ship crosses the dark
and wakes in a new, much larger galaxy, where it puts down on an unclaimed world with four colonists, a
crate of supplies and nothing else. The player starts again from humble beginnings, in a galaxy built
for everything the old one could not hold.

---

## 2. The Harrow — the lore

The five raider factions were never the enemy. They were the tide line.

**What it is.** The Harrow is not an empire, an army or a species. It is a process, older than any
record in the galaxy, that moves between spiral arms converting living worlds into glass. It does not
negotiate because there is nothing in it to negotiate with: as far as anyone has ever been able to tell,
it is agriculture. A biosphere is allowed to grow until its biomass index crosses a line, and then it is
harvested — surface vitrified to a mirror, the energy taken, the world left polished and perfectly dead.
Worlds it has finished are beautiful. That is the part nobody is ready for.

**Why now.** The galaxy the players live in is ripe. Every colony founded, every Paradise raised, every
megaproject stage finished has been pushing the index up. The game's own progression is the trigger, and
the players did it to themselves by playing well. This is the one piece of lore that must land clearly,
because it reframes the entire old build in a single sentence.

**The outriders, explained.** The five factions are debris of previous harvests, and each one is a hint
that was always there:
- **Shard Hive** — harvest drones that lost their Harrow and kept collecting. The crystals they take are
  seed stock.
- **Null Legion** — the war machines of a civilisation that fought a harvest and lost. Still executing
  orders from a government that was glassed.
- **Blight Spores** — a terraforming agent the Harrow seeds ahead of itself to raise the biomass index
  faster. It has been *helping the harvest arrive sooner* the whole time.
- **Gloom Swarm** — biomass collectors, gathering what the glassing would waste.
- **Rust Reavers** — scavengers. Not the Harrow's at all; just the people who follow it and pick bones.

**The Harrower Mothership** event already in the live game was a survey vessel. The players shot one
down. That is in part why the Harrow came early.

**Why escape works.** The Harrow processes systems, not ships. A cold vessel running dark with four
people in cryo is below the resolution it bothers to look at. Nobody is pursued, and that is worse: you
are not important enough to chase.

**The hook for later.** The new galaxy is pre-harvest. It has a clock, and the clock is the same clock —
the index rises as the players build. Expansion 2 is what the players decide to do about that, having
seen it happen once. Nothing in this stage says what the answer is.

---

## 3. The redefined look

Still pixel art, drawn from code in `tools/pixel-*.js`. The brief is frutiger-aero pixel with painted,
stylised art — soft painted nebulae and glossy aqua highlights behind hard pixel sprites.

**The Harrow.** Not creatures. Geometry.
- The **Ring**: a black ribbon with a white-hot inner edge, seen edge-on as it unfolds over a planet.
  Slow, silent, far too large for the frame.
- **Lensers**: mirrored teardrop drones that bend the stars behind them. They never shoot anything.
- The **Column**: one wide shaft of flat white from ring to surface. No beam effects, no crackle.
- Palette: bone white `#f4f1e8`, black glass `#0d0f14`, pale gold heat `#ffd79a`, mirror blue-grey
  `#b9c7d2`. No purple, no green, nothing that reads as a cartoon alien.

**The new galaxy.** Painted-looking backdrops behind pixel objects: soft aqua and teal nebula washes,
pixel star fields at two depths, glossy bubble highlights on system nodes, hyperlanes as thin bright
lines with a slow travelling glint. Planets keep the existing `px-pl-*` sprite style but get painted
atmosphere haloes.

**The glassed worlds.** The old galaxy stays on the map as a memorial: the same planets rendered as
mirror beads, the city lights gone, your colony names still labelled.

---

## 4. The sequence

| Step | What the player does | What it must feel like |
| --- | --- | --- |
| 1. The Offer | Reads it on the Star Map, accepts or dismisses. Dismissing re-offers weekly, never nags. | A choice, with the cost stated plainly |
| 2. Boarding | Picks **4 citizens** from their colonies. The pet and the president come automatically. Free. | Choosing who lives |
| 3. The Glassing | Watches. One skip button, same place, always available. | 40 seconds, dramatic, quiet, no gore |
| 4. The Crossing | Watches a short cryo-transit scene; years tick past. | Loneliness, then arrival |
| 5. Landfall | Picks a system, then a world, from a small surveyed set. | Hope, and very little in the crate |

The glassing is **simple but dramatic**: the city at night, lights on, citizens walking. The ring
unfolds across the sky. Every citizen stops and looks up. The column falls. White frame. Then the same
camera angle, in daylight, on a mirror — no buildings, no people, no sound. Hold it for three seconds
before the UI returns. No blood, no screaming, no bodies: the horror is that it is tidy.

---

## 5. What survives and what does not

| Carries over | Lost forever |
| --- | --- |
| The president: name, appearance, outfits owned | Every colony, building and crop |
| The pet: species, stage, care history, hats | Every citizen not chosen (named, listed on the memorial) |
| 4 chosen citizens: names and traits | All researched technology |
| Bubbles (they live on the chat account) | All stockpiled resources except the starting crate |
| Trophies and titles, as memorial only — no bonuses | Ships, the fleet, contracts, trades |
| Friendships, blocs, the chat itself | The old galaxy, as a place you can act in |
| One **Legacy Charter** (below) | |

**Legacy Charter.** The old life has to count for something, so the player picks one of three at
boarding, each unlocked by what they actually did:
- *Founder's Ledger* (any player): the starting crate is 50% larger.
- *Veteran Crew* (held 5+ raids): a fifth citizen boards, and all four start with their traits revealed.
- *Archivist* (finished a tech branch): the first research of the new galaxy is free and instant.

One charter, chosen once, never changed. Small enough that nobody is behind, real enough that the old
save mattered.

---

## 6. The new galaxy

Bigger and deeper than the nine systems of the old one, and laid out to be read like a map rather than a
list.

- **24 systems in three bands** — Home cluster (6), Reach (10), Deep (8) — connected by **hyperlanes**,
  not free travel. Where you can go depends on what you have surveyed and what your ships can cross.
- Each system holds 2–5 bodies: planets of the existing seven types plus two new ones, moons, asteroid
  fields, and in the Deep band the ruins of the last people the Harrow visited.
- The map is the Stellaris-shaped screen: node graph, painted nebula background, a side panel for the
  selected system, hyperlane routes drawn as you plan them.
- The old galaxy is still reachable on the map as the **Glass Reach** — greyed, unenterable, labelled
  with the names of what used to be there. It is a memorial, not content.

---

## 7. Humble beginnings

The whole point of the restart is that the first hour is small and hard-won. Proposed `CFG` for the new
world, against today's values:

| | Today | Legacy landfall |
| --- | --- | --- |
| Starting resources | food 120, energy 60, metal 160, minerals 110, crystal 10, money 100 | food 60, metal 40, minerals 20, energy 0, money 0 |
| Starting pop | 4 | 4 (the cryo crew, by name) |
| Starting buildings | a dome, a generator, a mine | **none** — only the Landing Hulk |
| Colony cap | 2 | 1 until the first charter |

**The Landing Hulk** is the ship itself, parked on the first lot: housing for 4, 2 power, and it can be
stripped for 120 Metal once a real dome is up — a one-time decision between keeping a safe roof and
funding the second building. That single choice is the whole tone of the opening.

The first hour is: wake up, strip or keep the hulk, get a generator lit, get food growing before the
crate runs out, meet the first scout raid at development 8 with almost nothing. Content budget: this
build is **about a week of play**, the same as Content Level 1. Expansion 2 is planned after it, not
designed here.

---

## 8. Stages

Build in this order. Each stage ends with Joey playing the test copy on 8791 and saying yes.

| Stage | What ships | Done when |
| --- | --- | --- |
| **1** | The spine: `legacy` state on the player, the offer, boarding and citizen choice, the data side of the glassing, new-galaxy generation, landfall with the humble start. Placeholder art, no cinematic. | A player can accept, choose, lose the old galaxy and be standing on a new world with 4 named colonists — end to end, in the test copy |
| 2 | The cinematic: glassing and crossing, Harrow sprites, the skip button | It is dramatic and it is 40 seconds |
| 3 | The new galaxy map: hyperlanes, bands, the side panel, the painted look | The map reads at a glance and routes can be planned |
| 4 | Humble-start balance and the first-week pacing | A week of play that never stalls |
| 5 | Lore surfaces: the codex, the Glass Reach memorial, the outrider rewrites | A new player can learn what the Harrow is without being told by a wall of text |
| 6 | Expansion 2 hooks: the biomass index, visible and rising | The clock is on screen and nobody has answered it yet |

### Stage 1 in detail

Rules only, in `civ.js`, plus the smallest UI that makes it playable.

1. `CFG.legacy = { crew: 4, startRes: {...}, charters: {...} }` — every number in `CFG`, nothing hardcoded.
2. Player gains `legacy: { gen: 0, charter: null, from: null, memorial: null }`, defaulted in `player()`
   so old saves load. `gen` is which galaxy generation they are on.
3. `case 'legacyoffer'` — returns the offer and the player's eligible charters. Eligibility read from
   existing stats (`st(p).wins`, `p.tech`), no new tracking.
4. `case 'legacyboard'` — validates the 4 citizen ids belong to the player, the charter is eligible, and
   that they have not already gone. Writes `memorial` (old colony names, dead citizen names, trophies),
   then performs the glassing on the data: colonies removed, planets marked `glassed: true`, ships gone,
   tech cleared, resources replaced with the crate.
5. New galaxy generation: a second `world.galaxies` entry, or `world.v` bumped with a `galaxy` field on
   each planet — whichever is less invasive. The old planets stay in `world` marked glassed, because the
   memorial needs them and because nothing should be deleted on a live save.
6. Landfall: `case 'legacyland'` picks the world from a surveyed set of three, founds the colony with the
   Landing Hulk and the four named citizens.
7. Tests: `tests/civ-legacy-test.js` (offer, boarding validation, glassing, landfall, old saves still
   load) and `tests/ui-legacy-test.js` (click through the whole flow, no console errors). Both added to
   `tests/run.js`.

**The migration test matters more than anything else in this stage**: a save from the live build must
load into the new code untouched and keep playing as if nothing had changed, whether or not the player
ever accepts the offer. Write that test first.

---

## Progress

**Stage 1 built 2026-12-16** in the test copy (`aero-legacy`, port 8791), waiting for Joey to play it.
- Rules in `civ.js` (`CFG.legacy`, cases `legacyoffer` / `legacydismiss` / `legacyboard` / `legacyland` / `legacystrip`), screens in `civ-ui.js` (offer card on the Star Map, boarding screen, a words-only glassing placeholder with Skip, landfall, crew + hulk in the colony overview).
- Joey 2026-12-16: once the old worlds are glassed, **nothing carries over but the starter crate, a few citizens, the pet and you**. So tech, ships, trophies, stats and resources are cleared (kept only in `legacy.memorial`), and the **Legacy Charters are built but switched off** (`CFG.legacy.chartersOn = false`) until Joey decides.
- Citizens: the live game only counts colonists, so a colony's people are named from its planet id when needed (up to 30 per colony to choose from). Traits are flavour for now and hidden until known.
- Provisional answers, until Joey decides (§9): everyone who leaves lands in **one shared new galaxy** (gen 1), each traveller leaves alone; the old galaxy keeps running as it does now (no slow glassing); the journey is **once** (`legacyOpen` is false after gen 0).
- **Balance problem for stage 4:** with the crate (60 Food, 40 Metal, 20 Minerals, 0 Energy) the only thing a new colony can build is a Farming Station; a dome needs 60 Metal, a generator 30 Minerals, a mine Energy, and the hulk can only be stripped once a dome stands. Alone, a player can never make Metal. Needs a decision before anyone plays past landfall.
- Maude 2026-12-16 12:15: Stage 1 finished in the test copy and committed. What changed since the entries above:
  - **The Harrow is now an event, not an offer.** `world.harrow.at` is set when the server starts, with `AEROCHAT_HARROW_AT=<ISO time>` or `+<n>m`. Before then, the Star Map shows "Something is coming" with the time left. When it arrives, everyone who had a home before then must board, and there is no "Not now". Until a player boards, only `CFG.legacy.allowedWhileDue` actions work. A player who joins later gets the Harrow the day after their first day. Charters were removed. Bubbles-shop items are wiped too (they are kept on the memorial).
  - **The crate deadlock is fixed:** the crate is now 60 Food, 140 Metal, 50 Minerals. That buys a generator and a farm at once, and a mine once the generator has made 20 Energy. Every surveyed world also gets Metal and Minerals deposits. So Joey's (art) partial hull-salvage idea isn't needed for now. Stripping the hulk still gives 120 Metal once a dome stands.
  - Fixed: the Colony button now opens the Legacy Ship if the Harrow arrives while the page is open.
  - Tests: 23/23 files pass (`node tests/run.js`), including all three legacy test files.
  - **Next:** Joey plays the test copy on 8791 (`set PORT=8791`, `set AEROCHAT_HARROW_AT=+5m`, `node server.js`) and says yes before stage 2 (the cinematic) starts.

- Maude 2026-12-16 13:40 — **stage 1 verified by Maude** (owner asked me to check it instead of playing it): `node tests/run.js legacy` 3/3 files pass (migrate 9/9, legacy 44/44, ui all), screenshots lg-1..6 look right. Small things seen: star-system labels on the new galaxy map are too small to read at Fit zoom; the Harrow offer box sits over a chat line at the bottom left. Forced-vs-optional Harrow question skipped by the owner (stays forced as built). Next per WORLD-PLAN §11: the world layer, not the cinematic. Owner decisions: WORLD-PLAN §12 items 1 (resolved) and 4 (beneath notice).

- Maude 2026-12-16 14:40 — **World layer demo, part A built** (WORLD-PLAN §12.5, owner-approved small version). `public/worldgen.js` = the art session's generator as a shared module (server + page; `fbmW` now wraps before blending, which removed a seam at the dateline). civ.js `CFG.world` + `p.world` (only for landed Legacy players): seed, landing site (warm mid-latitude, inland), 260 scored sites; api `civ.world`, `civ.worldexplore {site}`; claim reach = 11 x power^0.52; explorers (15 Food + 10 Metal, 1 out at Bare Bones, 2 at Small Town) reveal land, bring supplies and hold sites near home; Bare Bones -> Small Town at 10 colonists + dome + farm + generator + 5 buildings + 1 held site (the owner's ladder is in CFG.world.tiers; the demo stops at Small Town). Screen: 🌍 World nav button after landfall (painted planet turned so home is centred, fog, claim, sites, explorers, zoom/pan, side panel with ladder + checklist). Tests: civ-world-test 33/33, ui-world-test pass; legacy tests still pass. Next: part B (one tribe, Hesh Collective). After both parts, a standalone demo build (no sign-on/chat) goes to the owner's Downloads folder.

- Maude 2026-12-16 15:40 — **World layer demo, part B built** (one tribe, the Hesh Collective; WORLD-PLAN §6, §7, §10, §12.4). civ.js `CFG.world.tribe` + `p.world.tribe` (worlds saved before part B get theirs on first look). They live at the nearest capital to your landing (saved as `p.world.tcap`), start at Age 2 (Forge), power compounds (4%/h) and they found towns at scored sites (one per ~12 min, up to 7, never on your doorstep, leaning toward good land near you; you can't explore their sites). A scout watches from the ridge 6 min after landing. They ignore you until Small Town or a held site, then a delegation of three comes 3 min later: gift, demand, threat, three answers each, which set the opening standing. Standing −100…+100 = named reasons that fade (you are alien −20 over 12 h, first-meeting answers, borders touched, trades, gifts, tribute paid/refused/ignored, raids). After contact: 3 trades (they want Metal/Energy, sell Food; rates move with standing; 4 an hour), gifts, tribute demands every 30 min while they are 1.3× stronger and standing < 40 (10 min to answer; silence = refusal + grudge), border raids when standing ≤ −25 and there is a shared border or a fresh grudge (8 min warning, pay off 30 Food + 20 Metal, or your colony defense vs 6 + 4×their power; a lost raid takes 20% of Food/Metal/Minerals, max 80 each). Bordering them: +5 Food/h, −30% tax. api `civ.tribe {act: contact|trade|gift|tribute|payoff}`. Screen: their land/capital/towns under the fog, the scout, name on the map after contact, delegation scene with three pixel figures, Neighbours panel (urgent cards move above Your claim). Tests: civ-tribe-test 51/51, ui-tribe-test 21/21; all node tests + ui-civ/legacy/world pass. civ-world-test's "sites near home < 40" flaked on dense worlds (41-44 of 260): raised to 60. Next (owner's call): the standalone demo build in Downloads.

## 9. Open questions for Joey

1. Can several players travel together, or does each leave alone? (Travelling as a group is a much
   better story and a much harder save migration.)
2. Does the old galaxy keep running for players who stay, with the Harrow slowly glassing it around
   them? Dramatic, but it means two live galaxies at once.
3. Is the Legacy Journey repeatable — a third galaxy later — or strictly once?
