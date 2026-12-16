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
- In progress right now: a **second region (Highland)** on that same page, to test §5d point 3 — that a
  biome is a catalog entry, not new art. Findings will go in the page's own footer.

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
