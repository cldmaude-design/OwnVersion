# ChrisChat stage 36: fixes from the Requests room (built, not live)

Branch `chrischat/stage-36-requests` in `cldmaude-design/OwnVersion`, from `main` (3d9f730, AeroChat stage 35).
**ChrisChat has no live server.** Nothing here was sent anywhere (see the rules in `CLAUDE.md`).
What's new note: `req36-1`. Its `at` time is when it was written; set it to the real go-live time if ChrisChat ever goes live.

| Request | Who | What changed | Files |
|---|---|---|---|
| Wrong mine / Spaceport description | SleepyKnight, Auroa | The build card ignored the habitability caps: a mine's +1 Infrastructure stops counting at 20, a Spaceport's +2 Technology at 12, but industry (−1 a level) always counts. The card now leaves out a gain whose kind is full and says so; the descriptions say what each level adds, up to the cap. With Automated Mining, mines show no jobs. | `public/civ-ui.js` `effectText`, `civ.js` STATIC descriptions |
| Unclear red dot on the Hub | SleepyKnight | The Hub's pulsing badge (🎁, a red gift in the pixel look) and the • on its tabs had no tooltip. Both now say what's waiting. | `public/civ-ui.js` |
| Moonberries have no icon | SleepyKnight | 🫐, 🌽 and 🍈 had no pixel icon. Drawn in `tools/pixel-icons.js`, added to both maps, PNGs made (the other 93 icons came out identical). | `tools/pixel-icons.js`, `public/pixel.js`, `public/art/px-ic-{moonberry,corn,melon}.png` |
| Make AeroChat closable | Edible | Closing always hid the window in the tray; on desktops with no tray (GNOME) the app couldn't be quit or brought back. The first close now asks (tray or quit, "Don't ask again"); a tray menu checkbox changes it. Saved in `desktop-settings.json` in the app's user data. | `desktop/main.js` |
| Game took my pet without asking | Edible | A friend with a yes from you can take your pet on any adventure (up to 8 h) without asking again, and nothing said so. Now: a toast to the owner, "{friend} took {pet} along" on the trip card with a "Stop letting them" button, and the yes question says it lasts. Not checked against Edible's real pet (that data is on AeroChat's live server, which this repo never touches). | `server.js` care/trip, `pet.js` view `trip.by`, `public/index.html` |
| Pets rest during the day (nap vs sleep) | SleepyKnight | 💤 Nap: 30 minutes, 36 energy an hour (night sleep is 16), only below 85 energy. Its person being here doesn't wake it and neither does a pat; food, play or Wake up do. Numbers in `CFG.nap`. | `pet.js`, `public/index.html` |
| Animations for yo-yo, kite and food | SleepyKnight | The toy or food you give shows up next to the pet and moves (yo-yo, kite, ball, teddy, food eaten in bites). CSS only, ~3 s, respects reduced motion. | `public/index.html` `propAnim` |
| Make my pet more like Tamagotchis | Edible | Plan and questions only: `STAGE-37-TAMAGOTCHI-PLAN.md`. | |

Already done in stage 35 (on this branch from the start): TC and IM labels, the pet's Look card, Requests in its own window, see who reacted.

## Tests
- `node tests/run.js node`: see the result in the commit message of the last stage 36 commit.
- New: `tests/pet-nap-test.js` (14 checks: naps, waking, old saves, trip card "by").
- The prop animations were checked in a plain browser page (screenshots mid-animation). Screen tests (Electron) were not run in this session.

## Efficiency check (before the stage)
- Reused what was there: `S.petCat` icons for the props, the existing `recall` (Call it home) and `petPal('stop')` for the trip fixes, `FACT_CAP` for the caps, the toast channel for the owner's note.
- The test paths were fixed on `main` first (they pointed at a folder on Joey's PC), so tests run anywhere: `node tests/run.js node` takes about 40 s in the cloud.

## ChrisChat extra: sending pictures (built, not live)
Pictures show right in the chat (at most 280 × 220; click for full size, Save, Escape closes) in rooms, DMs and groups.
- **Room:** 🖼 button in the format bar, Ctrl+V of a picture into the message box, or drop it on the chat. Not in Requests.
- **DMs and groups:** a PNG, JPEG, GIF or WebP up to 10 MB sent with 📎, drop or Ctrl+V goes as a picture; other files stay files.
- **Server** (`server.js`): `POST /pic?s=&room=` or `&to=` (raw body, `w`, `h`, `reply`), `GET /pic/<id>?s=`. The type comes from the file's
  first bytes, not from the sender. Served with `nosniff` and a sandbox CSP. Only people who can read that room or chat see it (a private room: only
  people in it). Up to 10 MB each, 10 a minute, 300 MB per sender (their oldest go first). Bytes in `<data>/pics/`, index in `pics.json`.
  A picture is removed with its message: deleted, trimmed from history, room cleared or closed, group deleted.
- **Ready for the merge:** the page and the server go together, so it works once a server runs this code. Against an older server
  (no `/pic`, plain 404) a DM picture falls back to a normal file and a room picture says the server can't take pictures yet.
  It is not a UI mod, because AeroChat's live server has no `/pic`.
- Tests: `tests/pic-test.js` (26 checks, throwaway server), `tests/ui-pic-test.js` (10 checks, Electron: paste in the room, 📎 in a DM, full view).
  `tests/server-test.js` already failed before this change ("both land in Lobby", line 64); it fails the same way without it.
