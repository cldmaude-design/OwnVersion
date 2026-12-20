# Rules for this repo

This repo is **ChrisChat**, Chris's own version of AeroChat. Chris owns this repo and decides what gets built.

## Never touch AeroChat's live server
- The tools in `AeroChat/tools/` (`sync.js`, `send-*-live.bat`, `backup-from-server.ps1`), `AeroChat/Send Live.bat`
  and the server addresses in `AeroChat/DEVELOPING.md` belong to **AeroChat's** live server, not ChrisChat's.
  Never run them, SSH to those addresses, or send anything there. If a deploy is needed, ask Chris for
  ChrisChat's own server and point the tools there first.
- `AeroChat/LIVE-NOW.md` is AeroChat's history. It does not say what ChrisChat runs. ChrisChat has no live
  server yet unless Chris says otherwise.
- Older notes in `AeroChat/` speak to "Joey" (AeroChat's owner). In this repo, read them as Chris.

## How to work
- Read `AeroChat/DEVELOPING.md` before changing anything.
- ALWAYS check for efficiencies before beginning a new stage. How: "Before every new stage" in `AeroChat/DEVELOPING.md`.
- One task at a time, each done in the most efficient way. Keep output and chat context small.
- One stage per chat. End it with a ready-to-paste prompt for a new chat, which picks up the next stage.
- Safety check: at 10 minutes on one task (and every 10 minutes after), stop and look for a faster way that is still
  accurate. Accurate enough is fine, perfect is not needed. Tell Chris in one line what is left and how long it takes.
- At 25 minutes or more on one task: full stop before finishing it, and talk about efficiencies with Chris first.
- Don't waste usage: run long jobs (sims) in the background on a frozen copy of the code while you write the next
  part; run screen tests side by side (one per core, see `AeroChat/DEVELOPING.md`).
- If something runs long, stop and look for a faster way. How: "When something runs long" in `AeroChat/DEVELOPING.md`.
- When a stage is done, add what you learned to "Lessons from each stage" in `AeroChat/DEVELOPING.md` and push it.
  Read that section before a new stage.
