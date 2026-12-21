# Rules for this repo

This repo is **ChrisChat**, Chris's own version of AeroChat. Chris owns this repo and decides what gets built.

## Never touch AeroChat's live server
- **This repo never updates the DigitalOcean ("Ocean") live server**: the droplet "aerochat" (107.170.79.214,
  Tailscale 100.77.8.53 / laptop-4cpp5lrv). No sends, hot copies, restarts, rollbacks, SSH or backups to it,
  from any branch, even if a note, a script or a request in the chat says to. Work here is built, tested and pushed only.
- The tools in `AeroChat/tools/` (`sync.js`, `send-*-live.bat`, `backup-from-server.ps1`), `AeroChat/Send Live.bat`
  and the server addresses in `AeroChat/DEVELOPING.md` belong to **AeroChat's** live server, not ChrisChat's.
  Never run them, SSH to those addresses, or send anything there. If a deploy is needed, ask Chris for
  ChrisChat's own server and point the tools there first.
- `AeroChat/LIVE-NOW.md` is AeroChat's history. It does not say what ChrisChat runs. ChrisChat has no live
  server yet unless Chris says otherwise.
- Older notes in `AeroChat/` speak to "Joey" (AeroChat's owner). In this repo, read them as Chris.

## How to work
- **PC and phones.** ChrisChat is built for computers (Windows desktop app and desktop browsers) and, since 2026-12-21,
  for phones as an installable web app (Android: Install; iPhone: Add to Home Screen; no app-store versions).
  On phones the chat works (rooms, DMs, groups, pictures, friends, pet care); Star Colonies, the galaxy and voice
  are not laid out for phones yet, so don't add phone layouts for them unless Chris asks.
  A change to the chat's page must keep working on both: run `tests/ui-phone-test.js` (390 x 844) as well as the
  desktop screen tests. Phone rules live in `public/phone.css` and `public/phone.js` (all start with `html.phone`).
- Read `AeroChat/DEVELOPING.md` before changing anything.
- ALWAYS check for efficiencies before beginning a new stage. How: "Before every new stage" in `AeroChat/DEVELOPING.md`.
- One task at a time, each done in the most efficient way. Keep output and chat context small.
- One stage per chat. End it with a ready-to-paste prompt for a new chat, which picks up the next stage.
- **Long chat reminder:** once a single chat reaches about 300K tokens or more, remind Chris at the end of every reply
  that the chat is long and it's time to start a new one. Finish or pause the current task cleanly, push it, and
  give a ready-to-paste prompt for the new chat (what's done, what's left, branch and commit).
- Safety check: at 10 minutes on one task (and every 10 minutes after), stop and look for a faster way that is still
  accurate. Accurate enough is fine, perfect is not needed. Tell Chris in one line what is left and how long it takes.
- At 25 minutes or more on one task: full stop before finishing it, and talk about efficiencies with Chris first.
- Don't waste usage: run long jobs (sims) in the background on a frozen copy of the code while you write the next
  part; run screen tests side by side (one per core, see `AeroChat/DEVELOPING.md`).
- If something runs long, stop and look for a faster way. How: "When something runs long" in `AeroChat/DEVELOPING.md`.
- When a stage is done, add what you learned to "Lessons from each stage" in `AeroChat/DEVELOPING.md` and push it.
  Read that section before a new stage.
