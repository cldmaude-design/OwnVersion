[![Copyright © 2026 Nick Co. All rights reserved.](https://img.shields.io/badge/%C2%A9%202026-Nick%20Co%20%C2%B7%20All%20rights%20reserved-1565c0)](COPYRIGHT)

# ChrisChat

ChrisChat is Chris's own version of **AeroChat**: a classic-messenger-style group chat with a glossy
Frutiger Aero look, a virtual pet, and the Star Colonies galaxy-building game. It starts as an exact copy of
AeroChat and Chris develops it from here.

The code still uses the AeroChat name everywhere (folder, window titles, files). Renaming it to ChrisChat is
one of the first jobs for this repo.

## Where it started

| | |
|---|---|
| Copied from | `mickyy212/TestBuild`, branch `claude/stage-35-edible-requests`, commit `78ca09f` (2026-12-20) |
| Game state | Star Colonies stage 35 (`CFG.lightStage`): stage 34 as it ran live on AeroChat, plus Edible's requests (IM renamed TC, the pet's Look card, Requests as its own window). Stage 35 was built and tested but never sent live on AeroChat. |
| Tests at the copy | `node tests/run.js node`: 55/55 |

## Repo layout

| Path | What it is |
|---|---|
| `AeroChat/` | The whole app. Start with `AeroChat/README.md` (features, layout, how to run) and `AeroChat/DEVELOPING.md` (how to change it safely). |
| `AeroChat/server.js` | The chat server. Node.js, no dependencies. |
| `AeroChat/public/` | The chat page (`index.html`), Star Colonies screens (`civ-ui.js`), art. |
| `AeroChat/civ.js`, `pet.js` | Star Colonies and virtual-pet rules, run on the server. |
| `AeroChat/desktop/` | The Electron desktop app. |
| `AeroChat/tests/` | Tests (`node tests/run.js node` for the quick set). They use throwaway data and local ports. |
| `AeroChat/*-PLAN.md`, `DEVLOG.md` | AeroChat's design notes and history, kept as reference. |
| `whiterun-reference/` | The Whiterun Exchange minigame that Star Colonies' market (stages 17 and 20) was ported from. |

## Running it

You need Node.js. From `AeroChat/`:

```
node server.js
```

Then open the address it prints. `Start AeroChat.bat` does the same on Windows. See `AeroChat/README.md`
for hosting, Tailscale and the desktop app.

## Important: AeroChat's live server is not ChrisChat's

The deploy and backup tools in `AeroChat/tools/` (`sync.js`, `send-*-live.bat`, `backup-from-server.ps1`)
and `AeroChat/Send Live.bat` are set up for **AeroChat's** live server, which belongs to the AeroChat owner.
`AeroChat/LIVE-NOW.md` describes that server, not ChrisChat. Don't run those tools until they point at
ChrisChat's own server.

## Copyright

See [COPYRIGHT](COPYRIGHT).
