# Stage 32: the new chat layout (Discord-style), with the Aero Classic Layout kept

Written 2026-12-19 for Joey. **Nothing is built yet.** This file holds every decision so far, the mockup, and the prompt for the next chat.

Stage 32 is about the **chat**, not Star Colonies. The Star Colonies plan in `STAGE-31-PLAN.md` Part 2 (late-game materials, building levels 6 to 10, Wonders, ship upgrades) is on hold. When it is built later, it needs a new stage number.

## Where things are
- **Start branch:** `claude/project-thread-zv0yy7` at `f648fe0` (Star Colonies stages 28 to 31; 26 to 28 live, 29 to 31 built but maybe not live). The Stage 32 work goes on `claude/stage-32-chat-layout`, made from it.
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
8. **Gate:** the admin switch is the gate. It starts on the Aero Classic Layout, so nothing changes for anyone until the admin turns the new layout on. (Joey has not said no to this. Confirm it in the next chat.)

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

## Prompt for the next chat (paste this)

> Repo: github.com/mickyy212/TestBuild (AeroChat, code in AeroChat/). Read `AeroChat/STAGE-32-PLAN.md` first, then follow `CLAUDE.md`. Stage 32 is the new Discord-style chat layout, not Star Colonies. Every decision so far is in that file, with the mockup link. Work on branch `claude/stage-32-chat-layout`; today's layout is saved on branch `aero-classic-layout` and must stay in the app as the Aero Classic Layout that the admin can switch back to at any time. Before writing code: do the efficiency check, confirm with me that the admin switch is the gate (it starts on the Aero Classic Layout), and show me the build order (I'd suggest: the admin switch and the layout layer in Light, Dark and Auto; then DMs and Home; then channel categories; then threads; then status and profiles), pushing after each step. Never send anything live.
