# Building the Hybrid installer (stages 1 to 17), NOT going live

For Claude Code on the owner's PC. The owner decided on 2026-12-17: get the installer ready now, but nobody sees any Hybrid stage until all 20 are done.
This builds `AeroChat-Hybrid-<commit>-NOT-LIVE.exe` and stops. **It never installs, never stops or restarts AeroChat, never touches `%APPDATA%\AeroChat` (world.json, accounts.json), and never pushes anything.**
All commands are PowerShell. **Ask the owner before each numbered step and wait for the yes.** Don't edit `GO-LIVE.md` or `tools/golive-copy.js`, and don't push to any branch.

## Newer: one branch with stages 1 to 23 (2026-12-18)
`claude/hybrid-pets` has everything: Star Colonies 1 to 21 (stage 20 on, 9 and 10 never on), better pets 22a, 22b and 23, and the 7 live chat commits from `aerochat`. All tests pass in the cloud (`run.js node` 36/36, `run.js ui` 36/36), and `tools/hybrid-build.js --check` passes on it. There is no desktop pet (removed by the owner, 2026-12-18). To build from it, skip steps 1 and 2 and use this in step 3:
```powershell
cd $repo\AeroChat; git -C $repo fetch origin
node tools\hybrid-build.js --repo $repo --ref origin/claude/hybrid-pets --check
node tools\hybrid-build.js --repo $repo --ref origin/claude/hybrid-pets
```
Still NOT live: same rules as below. `STAGE-22-23-GO-LIVE-PROMPT.md` says how pets go live.

## Where the stages are (2026-12-17)
| Stages | Where | Built and tested | Live? |
|---|---|---|---|
| 1 to 7 (Hybrid: look, raids, factions, farming, choices, Bubbles and pet, projects) | `claude/aero-ultralight`, now inside `claude/aero-month1` | Yes | No |
| 8 War economy, plus the balance fixes | `claude/aero-balance-fixes`, now inside `claude/aero-month1` | Yes | No |
| 9 and 10 | Never built ("to be announced"), switched off for good (`CFG.stagesOff`) | - | - |
| 11 to 17 (Month 1 weeks 1 to 4, patrol weeks, Galaxy Market, Galaxy Exchange) | `claude/aero-month1` | Yes (quick tests pass at stage 17) | No |
| 18 | Another session is building it on `claude/aero-month1` | Not yet | No |
| 19, 20 | Plans only (`STAGE-19-PLAN.md`, `STAGE-20-MONEY-PLAN.md`) | No | No |
| 21 | Art fixes, looks only, no switch (`ULTRALIGHT-UPDATE.md`). On `claude/hybrid-art-fixes`, not merged into `claude/aero-month1` | Yes | No |

The live branch `aerochat` has **no** Hybrid stage. It does have 7 chat commits (voice rooms, screen sharing, Mod role, Requests room, deleting your own messages, the music disc) that `claude/aero-month1` doesn't. An installer without them would take those away, so step 2 merges them in, **locally only**. Checked in the cloud: the merge only clashes in `tests/run.js` (two test lists), and with it all 29 node test files pass.

## What the tool does (`tools/hybrid-build.js`)
Fetch, then STOP (nothing built) if: Galaxy 2.0 isn't switched off, the live branch has commits the build doesn't, the working copy `C:\Users\Fekre\aero-chat` differs from `origin/aerochat` (work that isn't on GitHub), or the build tools differ.
Then: a copy of the commit in `C:\Users\Fekre\aero-hybrid-builds\<date>-<commit>\`, the working copy's `desktop\node_modules` linked in (read only, nothing installed), **all** tests on that copy (the tests ask for `C:/Users/Fekre/aero-chat`; a hook points them at the copy, and the tool checks it does), then `electron-builder --win nsis`. `BUILD-INFO.txt` in that folder says what was built, the test result and the installer's sha256.

## 1. Get the files (changes nothing that runs)
```powershell
$repo = 'C:\Users\Fekre\Downloads\OutThereSharedWrecks'; $src = 'C:\Users\Fekre\aero-hybrid-src'
git -C $repo fetch origin
$base = git -C $repo log -1 --format=%H origin/claude/aero-month1 -- AeroChat/INSTALLER-BUILD.md   # the commit that added this file: stages 1 to 17, nothing of 18
git -C $repo show "${base}:AeroChat/civ.js" | Select-String 'lightStage:'                           # must say || 17
git -C $repo worktree add -b hybrid-1-17 $src $base
```
A worktree is a second folder of the same clone: the repo folder's own checkout stays as it is. If `hybrid-1-17` or `$src` already exist from an earlier try, ask the owner before removing them.

## 2. Merge the live chat commits in (local only, never pushed)
```powershell
cd $src
git merge --no-ff origin/aerochat -m "Local build: stages 1 to 17 with live chat"
```
Expected: one conflict, `AeroChat/tests/run.js`. Fix it by keeping the `claude/aero-month1` side (the HEAD part) and adding the live side's new tests:
`'msg-test', 'mention-test', 'chat345-test', 'roles-test', 'requests-test'` at the end of `NODE`, and `'ui-msg-test', 'ui-mention-test', 'ui-chat345-test', 'ui-voiceroom-test'` at the end of `UI_OTHER`. Then:
```powershell
git add AeroChat/tests/run.js; git commit --no-edit
git log --oneline -3
```
Any other conflict: stop and show the owner. **Don't push this branch.**

## 3. Check, then build (about 10 to 15 minutes, nothing goes live)
```powershell
cd $src\AeroChat
Remove-Item Env:AEROCHAT_LIGHT_STAGE, Env:AEROCHAT_GALAXY2 -ErrorAction SilentlyContinue
node tools\hybrid-build.js --repo $repo --ref hybrid-1-17 --check   # seconds
node tools\hybrid-build.js --repo $repo --ref hybrid-1-17           # all tests (6 to 9 min), then the installer (about 2 min)
```
Or double-click `Build Hybrid Installer.bat` in `$src\AeroChat` (same thing).
A STOP line: show it to the owner word for word, don't force it. A test that fails: show its log from the path the tool prints.
If electron-builder fails on the linked `node_modules`, ask the owner before running `npm ci` in the copy's `desktop` folder (that downloads the build tools again).
Look at two screenshots from the copy's `tests` folder: `li-13-tutorial.png` (does the tutorial's Back button show its arrow?) and one Exchange or Market screen.

## 4. Put it in Downloads (with the owner's yes)
```powershell
$b = Get-ChildItem C:\Users\Fekre\aero-hybrid-builds -Directory | Sort-Object Name | Select-Object -Last 1
Get-Content "$($b.FullName)\BUILD-INFO.txt"
Copy-Item "$($b.FullName)\AeroChat-Hybrid-*-NOT-LIVE.exe" $env:USERPROFILE\Downloads\
```
It keeps its NOT-LIVE name on purpose, so it can't be mixed up with `AeroChat-Setup.exe`. **Don't run it.** Running it would put stages 1 to 17 live for everyone, without Galaxy 2.0.

## Before this can ever go live (not now)
- **Galaxy 2.0 (full reset, admin button, Bubbles too)** is not built. The code still has the old version, switched off. It has to be built and tested first.
- Stages 18 to 20 built, tested and in the build, if the owner still wants all 20 at once.
- The owner's yes to merge `aerochat` into `claude/aero-month1` on GitHub (step 2 only does it on the PC), and a new go-live doc for 1 to 20 (`GO-LIVE.md` covers 1 to 8 and stays as it is).
- Going live itself: back up `%APPDATA%\AeroChat` after the owner quits from the tray, install, check. One step at a time, the owner's yes for each.

## Cleaning up afterwards (ask first)
`git -C $repo worktree remove $src` and `git -C $repo branch -D hybrid-1-17` remove the build folder and the local branch. The builds in `aero-hybrid-builds` can stay.
