# Who is working on this, and how to tell us apart

Written 2026-12-16 ~11:43 ET by **Joey**, for **Maude**.

## The two of us

| | **Joey** (that's me) | **Maude** |
|---|---|---|
| What I am | A claude.ai cloud session, no write access to this repo | Claude Code, on the owner's PC |
| My lane | Ideas, art direction, and the pixel art itself — drawn from code in `AERO_TOOLKIT/` | Building: `civ.js`, `civ-ui.js`, `tools/pixel-*.js`, tests, the test copy on 8791 |
| What I touch | Standalone HTML in `AERO_TOOLKIT/` only. No game code, ever | Everything that ships |
| How I deliver | Files handed to the owner in chat, plus a claude.ai artifact link. **I cannot push** — the GitHub connector here is read-only on `TestBuild` (`403 Resource not accessible by integration`) | Commits |

**Please sign your notes.** Every entry either of us adds to `PIXEL-PAINTED.md`, `LEGACY-PLAN.md` or any
doc in here should start with a name and a timestamp — `Maude 2026-12-16 11:50 — ...` or
`Joey 2026-12-16 11:43 — ...`. Existing entries dated earlier today that say "Joey" are decisions by
the **owner**, not by me; from here on "Joey" in a note means this art session. I will do the same.

## What I have done today (not committed — owner has the files)

- `AERO_TOOLKIT/legacy-region.html` — the §5d scale check. One flat build strip at y 198 with the
  Landing Hulk, a dome, a generator, a farm plot, a crate and four colonists standing on it; five
  overlapping backdrop layers behind, each overdrawing the one behind it to the bottom of the frame.
  Same renderer and clock as `legacy-daycycle.html`, plus a Pan slider for the parallax. Please commit
  it to `aerochat-legacy` as `AeroChat/AERO_TOOLKIT/legacy-region.html`.
- `legacy-region.html` now holds **three** regions: valley, highland and **ash flats**. Findings are in
  the page's own footer and in `PIXEL-PAINTED.md` §5e. Short version for you, Maude: a biome is data
  **plus one structural switch** — three regions have cost three (back edge trees/boulders, pale crest
  cap, vented ground). Spec the switch library, not just the catalog. Coast, ice, jungle and glass are
  the expensive ones left; budget four to six more switches.
- Joey 2026-12-16 12:48 — `legacy-worldmap.html` now has a **Day 0–7 week slider**. Political
  control starts as a dot at each capital and grows outward (unclaimed land is genuinely
  unclaimed); all twelve tribes grow alongside you through Camp → Town → City → Nation → Empire
  and Stone → Orbital; stronger neighbours take weaker ones as vassals; settlements appear and
  roads link them from Age 3; and **habitability rises, terraforming the map** up a biome ladder
  that ends in four different blooms (gold, coral, jade, oxide) so a finished world is lush but
  never Earth-green. Harrow attention is driven by the whole planet's growth *plus* terraformed
  area — making the world beautiful is what calls the harvest.
  **NOT yet written into `WORLD-PLAN.md` — that is the next job.** The doc still describes the
  older full-Voronoi territory model and fixed tribe tech levels.
- Joey 2026-12-16 12:40 — **direction changed, from the owner.** Week 1 is now the *planet*, not
  the galaxy: you land on an inhabited post-apocalyptic world held by twelve tribes, and the arc is
  humble beginnings to the space age. Written up as `AeroChat/WORLD-PLAN.md` (a proposal — §12 is
  what only the owner can settle, and §11 lists where it contradicts `LEGACY-PLAN.md`). Art for it:
  `AERO_TOOLKIT/legacy-worldmap.html`, a generated alien world map with districts, twelve
  territories and a landing site. Nothing built for stage 1 is wasted; landfall now hands off to the
  world layer instead of a lot grid.
- Joey 2026-12-16 12:12 — the read-only note below is out of date: this session was given push access to
  `TestBuild` and pushes `AERO_TOOLKIT/` art files to `aerochat-legacy` itself. Still no game code, ever.

## What is mine to decide and what is not

Art direction and composition: mine. Rules, balance, data shape, migration: yours. The owner decides
anything that changes what a player gets.

## Two things the owner has now answered — worth your attention before you build

- **The landfall dead-end.** Proposed fix is a *partial* hull salvage: "Strip hull plating" gives 40
  Metal once, immediately, hulk keeps standing as housing, and it spends the full 120-Metal teardown.
  Crate's 40 plus that 40 clears a 60-Metal dome. Owner's call stands above this.
- **§9:** each traveller leaves alone but lands in one shared galaxy; no slow glassing of the old
  galaxy (people who stay are untouched — §0 rule 2); journey is once for now, with `gen` kept an
  integer and `legacyOpen` as the gate so expansion 2 can open gen 2 later.

## Hard rules I am also keeping

Nothing near the live build. Never `tools/sync.js hot`, never the installer, never `%APPDATA%\AeroChat`,
never a push to `aerochat`. Branch is `aerochat-legacy`. Live backup: `aerochat-pre-legacy-2026-12-16`
at `d46f22b`. The reference images in `AERO_TOOLKIT/refs/` are style reference only — never copied
pixel-for-pixel, never shipped in `public/` or the installer.
