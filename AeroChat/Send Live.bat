@echo off
rem Star Colonies: send a tested branch live from this PC. Double-click it. It asks "Send to live? Y/N" before anything goes live.
rem For a later update, change BRANCH below to the new branch name.
setlocal
set "BRANCH=claude/hybrid-port"
set "REPO=mickyy212/TestBuild"
set "GAME=C:\Users\Fekre\aero-chat"
set "PS1=%TEMP%\aero-send-live.ps1"
echo Getting the send-live script for %BRANCH% ...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ProgressPreference='SilentlyContinue'; [Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12; try { Invoke-WebRequest -UseBasicParsing -ErrorAction Stop -Uri 'https://raw.githubusercontent.com/%REPO%/%BRANCH%/AeroChat/tools/send-live.ps1' -OutFile '%PS1%' } catch { exit 1 }"
if errorlevel 1 (
  echo.
  echo STOPPED: I could not download the script from GitHub. Is the internet on? Nothing was sent to the live server.
  pause
  exit /b 1
)
powershell -NoProfile -ExecutionPolicy Bypass -File "%PS1%" -Branch "%BRANCH%" -Repo "%REPO%" -Game "%GAME%"
