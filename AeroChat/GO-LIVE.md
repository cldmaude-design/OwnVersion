# Going live with Hybrid, stages 1 to 8: steps for the Claude Code agent on the PC

Branch `claude/aero-balance-fixes` (= `claude/aero-ultralight` plus the balance fixes, see "Balance" in `ULTRALIGHT-UPDATE.md`), set to stage 8 (`CFG.lightStage` in `civ.js`). The owner decided on 2026-12-16 that stages 1 to 8 go live together.
All commands are PowerShell. **Ask the owner before each numbered step and wait for the yes.** Never push to `aerochat` or `aerochat-legacy` without the owner's yes. Don't start stage 9 or 10, or the glassing.

## STOP: Galaxy 2.0 has to be rebuilt first
**On 2026-12-17 the owner changed Galaxy 2.0: a full reset of Star Colonies for every player, Bubbles included, no refund, and a button that only the admin sees.**
The code still has the old version (buildings and research only, a quarter refunded, a button for everyone). Leave `galaxy2` off and don't start the old one.
What to build: "Galaxy 2.0" in `ULTRALIGHT-UPDATE.md`. Once it is built and tested, replace this part with the steps for the admin's button.

## 1. Copy to the working copy
`tools/sync.js repo` copies the other way and would undo Hybrid, so don't run it before this step.
```powershell
$repo = 'C:\Users\Fekre\Downloads\OutThereSharedWrecks'; $work = 'C:\Users\Fekre\aero-chat'
git -C $repo fetch origin
cmd /c "git -C $repo show origin/claude/aero-balance-fixes:AeroChat/tools/golive-copy.js > %TEMP%\golive-copy.js"
node "$env:TEMP\golive-copy.js" $repo $work          # check only
node "$env:TEMP\golive-copy.js" $repo $work --copy   # after the owner's yes
```
If it says STOP, stop: the PC has work that isn't on GitHub. Show the owner the list. Don't force it.
**Don't** set `galaxy2: true`: that runs the old restart (see above).

## 2. Test on the PC (about 5 minutes)
```powershell
cd C:\Users\Fekre\aero-chat
Remove-Item Env:AEROCHAT_LIGHT_STAGE, Env:AEROCHAT_GALAXY2 -ErrorAction SilentlyContinue
node tests/run.js all
```
All 37 files must pass. (Open on 2026-12-17: `civ-light-test` finishes a project with gifts over the new daily limit and fails until the owner decides about that test.) Once the new Galaxy 2.0 is built, a test that fails only because of that line is worth a look, not a shrug: say which one and why.
Look at on screen: `li-13-tutorial.png` (does the tutorial's Back button show its arrow?) and `wa-1-raid.png`, `wa-5-nest.png` (stage 8), `wa-3b-foodfull.png`, `wa-3c-projectfull.png` (food limit, daily project limit).

## 3. Rebuild the installer (about 2 minutes, nothing goes live yet)
```powershell
cd C:\Users\Fekre\aero-chat\desktop
npx electron-builder --win nsis
Copy-Item dist\AeroChat-Setup.exe $env:USERPROFILE\Downloads\ -Force
```

## 4. The owner quits, then back up
Ask the owner to quit AeroChat **from the tray**. Don't force-close it: that loses the saved sign-in. The backup comes after quitting, because the running server keeps the world in memory.
```powershell
if (Get-Process AeroChat -ErrorAction SilentlyContinue) { 'STILL RUNNING: wait' } else {
  $b = "C:\Users\Fekre\aero-chat\data-backup-$(Get-Date -Format yyyy-MM-dd-HHmm)-before-hybrid"
  New-Item -ItemType Directory $b | Out-Null
  Copy-Item "$env:APPDATA\AeroChat\*.json" $b
  Copy-Item "$env:APPDATA\AeroChat\Local Storage" $b -Recurse
  Get-ChildItem $b
}
```
`world.json` and `accounts.json` must be in the list and not empty. If not, stop.

## 5. Install and start (this is the moment it goes live)
```powershell
Start-Process "$env:USERPROFILE\Downloads\AeroChat-Setup.exe" -ArgumentList '/S' -Wait
Start-Process "$env:LOCALAPPDATA\Programs\aerochat\AeroChat.exe"
```

## 6. Check
- `http://127.0.0.1:8790` and the Funnel URL both open, and signing in works.
- Star Colonies opens, colonies and resources are there, and the Overview tab shows the 🍲 meals line (that is stage 8).
- `node tools/sync.js` in the working copy says the installed app is in sync.
- No raids in the first 48 hours after the reset (once the admin has started it).
- Watch for a few days: do raids feel fair, can a lone player do something against a nest, do people run out of Food, or complain about the food limit?

Then, with the owner's yes, bring `aerochat` up to date (merge `claude/aero-balance-fixes` into it, or `claude/aero-ultralight` if the fixes were merged there first), so GitHub matches what is live.

## If something goes wrong
- **Only stage 8 is trouble:** `lightStage` in `civ.js` from 8 to 7, test, then steps 3 to 5 again. Nobody loses anything, except a nest that was open.
- **Everything is trouble:** quit from the tray, copy the backup's json files back to `%APPDATA%\AeroChat`, and install the old version: the old files are in
  `data-backup-before-hybrid` in the working copy (copy them back, rebuild). What was played since the backup is lost, so ask the owner first.
- **After Galaxy 2.0:** a lower stage does not bring the old world back. See "Galaxy 2.0" in `ULTRALIGHT-UPDATE.md`.
