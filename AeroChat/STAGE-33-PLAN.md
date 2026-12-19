# Stage 33: the new chat layout (Discord-style), with the Aero Classic Layout kept

Written 2026-12-19 for Joey. **Stage 33 is built and tested, NOT live.** This file holds every decision so far, the mockup, the build progress and the prompt for the next chat.

**Numbering (Joey, 2026-12-19):** this was planned as Stage 32, but another chat built the Star Colonies late game as Stage 32 (`claude/stage-32-late-game`, `CFG.lightStage` 32). The late game keeps 32; **the chat layout is Stage 33**. Branch: `claude/stage-33-chat-layout` (the old `claude/stage-32-chat-layout` holds only the plan).

## Build progress
| Step | What | State |
|---|---|---|
| 1 | Admin switch (off = Aero Classic Layout by default, one switch for everyone, What's new note the first time it goes on), the layout layer (`public/dc.css`, `public/dc.js`), Light, Dark and Auto in Preferences > General | **Done.** Tests: `layout-test` 17/17, `ui-layout-test` 19/19; the classic chat tests (16 files) still pass |
| 2 | DMs and Home: the Friends button shows the Direct Messages list (friends and group chats, picture, status, mood, a count of new messages) on the left, the Friends page (Buddy List) or the open DM in the middle, the person's profile on the right (group chats: the members). A new DM counts in the list instead of popping a window. IMs still open in their own window | **Done.** `ui-layout-test` 31/31; DM and chat screen tests still pass |
| 3 | Channel categories: folding groups of rooms (default Text rooms, Star Colonies, Help), set up in the Admin panel (add, rename, move up and down, delete, and a category picker next to each room); each person's folds are kept on their computer; a folded category still shows the room you are in; a Voice group lists rooms with people in voice | **Done.** `layout-test` 28/28, `ui-layout-test` 35/35 |
| 4 | Threads: hover a room message and pick Thread (🧵); it opens in a side panel in place of the member list, with the message on top and the replies under it; replies arrive live for everyone in the room; the message shows "N replies" and the last reply, and clicking that reopens the thread. Threads are kept (threads.json, 500 replies each) | **Done.** `layout-test` 35/35, `ui-layout-test` 44/44 |
| 5 | Status and profiles: the member list is grouped (Admin, Mods, Online) with the mood under each name and the status dot on the picture (also in the DM list); clicking a name or picture in the member list, the chat, a DM or a thread opens a profile card (status, mood, About me, Member since, Send an IM, Message for friends, Get Info) instead of an IM window; Escape or a click elsewhere closes it | **Done.** `ui-layout-test` 53/53 |
| 6 | Tests, notes, zip, lessons | **Done.** Rebased on the live late game (`1b90f19`, stages 26 to 32 live). `run.js node` 50/50; all 16 chat screen tests plus `ui-civ-test` and `ui-stage-test` pass (`ui-mention-test` passed on its 2nd try: the known side-by-side flake). Game files are identical to the live branch, so the sim was not re-run. `tools/send-labs-and-citizens-live.bat` sends this branch (base `1b90f19`). Lessons added to `DEVELOPING.md` |

### How step 1 works (code map)
- Server: `layout = { on, onAt }` saved in `admin.json` next to `removedRooms`. `hello` sends `layout`. Admin action `layout` (`on: true/false`) sends event `layout { on, news }` to everyone online. `layoutNews(acc)` adds the note `whatsnew.js` `module.exports.layout` (not in the dated list) once, for accounts made before `onAt`; `whatsnew.seen` sets `acc.layoutSeen`. Turning it off and on again sends no second note.
- Page: `AeroDC.set(on)` builds or takes down the layer and puts every moved part back (`moved`, `titles`). `AeroDC.theme('light'|'dark'|'auto')` from `S.settings.prefs.theme` (default `auto`, dark 7 PM to 7 AM on the player's clock, checked each minute). `AeroDC.home(true)` shows the Buddy List in the left column (step 2 turns this into the full DM view). Room lines got `data-from` and a `.colon` span so the layer can group them and drop the colon with CSS.
- Admin panel: "Chat layout" card at the top, two clicks (the desktop app has no `confirm()`).

### How step 5 works (code map)
- `renderPeople` ends with `AeroDC.people()` (groups by `S.roles`). The dot is the row's own `.st`, moved onto the picture by CSS.
- dc.js listens for clicks (capture phase) on `#people li`, and on `.who` / `.bicon` of room, DM and thread lines, and opens `#dcCard`; it fills About me, Member since and the newest status and mood from api `info`.

### How step 4 works (code map)
- Server: `threads` Map `'room|msgId'` -> replies, saved in `threads.json`. Api type `thread`, `action: 'get'` (returns `parent` and `list`) or `'say'`; only for a message in the room you are in. A reply sends `thread { room, id, msg }` and `msgupd { room, id, thread: { n, last } }` to the room; the summary is kept on the message (`m.thread`, saved with the room).
- Page: `msgDecor` adds `.dc-th` ("N replies") for room messages (hidden outside the new layout); the hover tools get 🧵 Thread while the layout is on; `msgupd` copies `thread`. dc.js `openThread(m)` builds `#dcThread` in the right column (class `dc-thread` hides the member list); it closes when you change room, leave the rooms view or the layout goes off.
- Not done: deleting a message leaves its thread's replies in threads.json (nobody can open them). Threads don't send @mention alerts.

### How step 3 works (code map)
- Server: `cats` (`[{ id, name, rooms }]`, default `DEFAULT_CATS()`) saved in `admin.json`; `catsView()` drops rooms that no longer exist. `hello` and the admin `list` send `cats`; admin actions `catadd`, `catrename`, `catdel`, `catmove` (`dir` -1 or 1), `catroom` (`id` '' = no category) send event `cats` to everyone. At most 12 categories.
- Page: `S.cats`; `renderRooms` ends with `AeroDC.rooms()`, which regroups the room `li`s it just drew (rooms in no category first). Folds: `localStorage.aeroDcFolded`. Turning the layout off redraws the plain list.

### How step 2 works (code map)
- `index.html` hands dc.js what it needs as `window.AeroDCHooks` (S, api, openDM, openIM, openInfo, dmWins, iconEl, stateOf, subLine, groupOf, groupTitle, isGroupN, lower, fmtDate).
- `openDM` goes to `AeroDC.dm(name)` while the layout is on (`AeroDC.opening` lets dc.js call the real one). dc.js moves the DM window's parts (head, log, uploads, reply bar, form) into the chat column (`.dc-dmpart`), hides the window, and on leaving puts them back and closes it, so only the open DM is in `dmWins`.
- `onDM`: while the layout is on and that DM isn't open, it adds to `S.friends.unread` (or the group's `unread`) and redraws instead of opening a window. Opening it loads the history, which clears the count as before.
- `renderBuddies` also redraws the Direct Messages list (`AeroDC.friends()`).
- DM lines now carry `data-from`, a `.colon` span and a picture (`.dm-pic`), hidden outside the new layout.
- Views: `go('room' | 'friends' | 'dm', key)` in dc.js; classes `dc-room`, `dc-home`, `dc-dmview` on `<html>`. The profile card `#dcProf` goes between the member list and the (hidden) Buddy List window: a rule hides the stack's last window.

Stage 32 is about the **chat**, not Star Colonies. The Star Colonies plan in `STAGE-31-PLAN.md` Part 2 (late-game materials, building levels 6 to 10, Wonders, ship upgrades) is on hold. When it is built later, it needs a new stage number.

## Where things are
- **Start branch:** `claude/project-thread-zv0yy7` at `f648fe0` (Star Colonies stages 28 to 31; 26 to 28 live, 29 to 31 built but maybe not live). The work goes on `claude/stage-33-chat-layout`, made from it.
- **Aero Classic Layout saved:** branch `aero-classic-layout` points at `f648fe0`, the code of today's layout before any Stage 32 change. In the app, today's layout stays in the code untouched and is called **Aero Classic Layout**. The admin can switch back to it at any time.
- **Mockup (Joey has seen it):** https://claude.ai/artifact/Choc37RBgmTp3jV72gbvP6. It shows the Aero Classic Layout and the new layout in Light and Dark, plus Friends, Direct Messages and an IM window. The screenshots are of the real chat page, rearranged by `design-prototype/stage32/dc.css` and `dc.js`.
- An older first-try mockup on a design canvas (https://claude.ai/artifact/6kK5tzcVe7UUaA1ASc8DYm) is **not** the look Joey wants: it used new colours. Ignore it.

## Joey's decisions
1. **Look:** the new layout keeps the style, design and colours of today's AeroChat as much as possible: the same pixel frames, title bars, buttons, fonts, pixel art, avatars and pet corner. Only the places of things change, into a Discord-style layout: a server/channel layout and the things that go with it. Discord's logo, name and icon art are never copied.
2. **Light, Dark or Auto:** every person picks one in Preferences. **Auto is the default**: it turns dark at night and light in the day, by the clock on that person's own computer (the mockup used 7 PM to 7 AM). Dark is the same art and frames with dark blue panels and title bars and a starry sky behind the chat.
3. **Admin switch:** only the admin sees it. It switches **everyone** between the **Aero Classic Layout** and the new layout at once, and back at any time. People cannot opt out on their own.
4. **Features to add:** channel categories (folding groups the admin sets up), threads (start one from any message; it opens in a side panel), and status and profiles shown the Discord way (status dot on the picture, mood under the name, a profile card when you click a name). Plus the new layout itself.
5. **Star Colonies and My Pet:** buttons on the left rail open them in their current windows, unchanged.
6. **DMs work the way they do in Discord, layout-wise.** The Friends button at the top of the rail opens Home. On the left is the Direct Messages list (each friend and group chat, picture, status, mood, a count of new messages). The open DM fills the middle like a room. The other person's profile is on the right. The Friends page (today's Buddy List groups) is part of Home.
7. **IMs stay as they are:** an IM still opens in its own small window that can be moved, over the new layout.
8. **Gate (confirmed by Joey):** the admin switch is the gate. It is off by default (Aero Classic Layout). As soon as the admin turns it on, it is on for everyone, and a note goes out in What's new explaining the updated layout, like any new feature.

## The layout (as in the mockup)
- **Left rail** (new column of pixel buttons): Friends and DMs, then AeroChat, My Pet, Pet Shop, My Little Galaxy, Star Colonies, then Create a room. These replace the Pet Shop, Galaxy and Star Colonies buttons under the pet.
- **Channel column:** Chat Rooms becomes the channel list with folding groups: Text rooms, Star Colonies (Galaxy News), Help (Requests), Voice (who is in voice shows under it). The new-room box stays. The pet corner, then the me-panel (name, status, mood) sit at the bottom like Discord's user panel.
- **Chat:** the title bar shows `# Room` and the topic; the Voice, Pins, Search, Topic, Invite and sound buttons stay there. Each message is a full-width plate: picture on the left, name and time on top, the words below. Messages from the same person run together. Reactions and "N replies" (threads) sit under the message. The pet strip, format bar and composer stay as they are.
- **Members (right):** People Here becomes the member list, grouped (Admin, Mods, Online, Offline), with each person's mood under their name. The Buddy List moves to Home.
- **Home / DMs:** see decision 6. In the DM view, the DM window's own parts (log, uploads, reply bar, form) move into the chat column, and the title bar shows `@ Name`.

## How to build it (findings from the prototype)
- Build the new layout as a **layer**, like `pixel.js`/`handmade.js`: a class on `<html>` (the prototype used `dc`, `dcdark`) plus a new stylesheet and script. Keep every existing id and element, so the old tests, the tutorial and the Aero Classic Layout keep working. Move elements with script, don't rebuild them.
- `#app` is already a CSS grid. `handmade.css` sets `grid-template-columns ... !important`, so the new one needs `!important` too.
- Pixel and handmade rules use `html.px.hm body.ph ...` with `!important`. Dark rules need a higher weight; the prototype repeated a class (`html.dc.dcdark.dcdark.dcdark`) or used `#app`/`#dcRail` ids.
- Panes use `border-image: url(/art/px-frame.png)`, which is light. In Dark, the prototype swapped it for a plain 3px `#4a7fc0` border.
- Title bars have a white gloss `::before`; tone it down in Dark.
- The server's security rules block a `<style>` tag injected into the page. Serve real files (`/dc.css`, `/dc.js`) and add them to `STATIC` in `server.js`.
- Message lines (`#log .line`, and DM lines from `dmLine`) are `.ts`, `.bicon`, `.who` (text ends in ": "), `.msg-body`. DM lines have no picture: add one.
- People's chosen text colours are dark; in Dark the prototype made message text light. Decide in the build: a lighter version of each colour, or plain light text.
- Today: `openIM` (index.html about line 2331) makes IM windows; `openDM` (about line 2584) makes DM and group windows. Both use `makeWindow`.
- Server: `friend`, `dm`, `dmhist`, `group`, `im` cases in `server.js`. Statuses exist (`available`, `away`, `busy`, `invisible`), the mood line (`s.mood`) and profiles (`acc.profile`). New server data is needed for: the admin switch (keep it with the other admin settings in `admin.json`, push it to everyone online), channel categories, threads, and each person's theme (Light, Dark or Auto in `acc.settings`).
- To see the real page in the cloud: `design-prototype/stage32/run.sh` starts the server on port 8799 with throwaway data and signs up sample people with Playwright (`proto.py` for rooms, `dm.py` for DMs). Paths in those files are for the cloud workspace (`/tmp/proto`, `/tmp/shot`).

## Rules from Joey for this stage
- Follow `CLAUDE.md`: read `LIVE-NOW.md` and `DEVELOPING.md` first, do the efficiency check before the stage, one task at a time, and add lessons at the end.
- Add tests in the repo's style for each feature (switch, layout, categories, threads, status and profiles, DMs, theme, the Aero Classic Layout still working), and run `node tests/run.js node`. Run the screen tests that cover the chat as well.
- `tools/hybrid-sim.js` covers the game only. Run it once (regular, casual and `SMART_PREP=1` advanced) to show Money, building levels and raids did not change.
- Write all player-facing text and every `whatsnew.js` note in plain, complete sentences that make sense to a player.
- Always save to GitHub first. Then make a zip of the AeroChat files changed since `fffe416`, with `tools/send-labs-and-citizens-live.bat` pointed at the new branch, plus a short README.
- **Never send anything live.** That needs Joey's yes.

## Sending it live (needs Joey's yes)
- Double-click `AeroChat/tools/send-labs-and-citizens-live.bat` on Joey's PC. It downloads `claude/stage-33-chat-layout`, copies the files changed since `1b90f19` (server.js, whatsnew.js, public/index.html, public/dc.css, public/dc.js, tests, notes), runs the node tests, shows the dry run, and sends only after YES. `server.js` changes, so the chat restarts for a few seconds.
- Nothing changes for players until the admin opens Admin > Chat layout and clicks "Turn on the new layout" twice. "Switch back to Aero Classic" (twice) undoes it at any time. Undo the whole update: `node tools/sync.js rollback`.
- If the live branch moved on after `1b90f19`, rebase this branch onto it first (see the shallow-clone lesson in `DEVELOPING.md`).

## Prompt for the next chat (paste this)

> Repo: github.com/mickyy212/TestBuild (AeroChat, code in AeroChat/). Follow `CLAUDE.md`. Stage 33 (the new chat layout behind the admin switch, on `claude/stage-33-chat-layout`) is built and tested but NOT live; read `AeroChat/STAGE-33-PLAN.md` for what it does and how to send it live (only with my yes). For the next stage, read `AeroChat/LIVE-NOW.md` and the lessons in `AeroChat/DEVELOPING.md`, do the efficiency check, check `git branch -r` for a branch that already uses the next stage number (34), and ask me what Stage 34 should be before writing code. Never send anything live without my yes.
