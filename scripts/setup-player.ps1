# Player setup: installs BepInEx + the Shared Wrecks plugin and writes your config.
# Usage (or just double-click "Setup Player.bat"):
#   setup-player.ps1 [-ServerUrl http://100.x.y.z:8787] [-PilotName Name] [-GamePath "...\OutThereOmega"]
param([string]$ServerUrl = "", [string]$PilotName = "", [string]$GamePath = "")
$ErrorActionPreference = "Stop"
. (Join-Path $PSScriptRoot "common.ps1")
$repo = Split-Path $PSScriptRoot -Parent

Write-Step "Finding Out There: Omega Edition"
if (-not $GamePath) { $GamePath = Find-OutThere }
if (-not $GamePath -or -not (Test-Path "$GamePath\outthereomega.exe")) {
    $GamePath = Read-Host "Couldn't find the game. Paste the game folder (the one with outthereomega.exe)"
    if (-not (Test-Path "$GamePath\outthereomega.exe")) { throw "outthereomega.exe not found in $GamePath" }
}
Write-Ok $GamePath
if (Get-Process outthereomega -ErrorAction SilentlyContinue) { throw "Please close Out There first, then run setup again." }

Write-Step "Installing BepInEx 5 (mod loader)"
if (Test-Path "$GamePath\BepInEx\core\BepInEx.dll") { Write-Ok "already installed" }
else {
    $zip = Join-Path $env:TEMP "BepInEx_win_x86_5.4.23.6.zip"
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    Invoke-WebRequest "https://github.com/BepInEx/BepInEx/releases/download/v5.4.23.6/BepInEx_win_x86_5.4.23.6.zip" -OutFile $zip -UseBasicParsing
    Expand-Archive $zip $GamePath -Force
    Write-Ok "installed"
}

Write-Step "Installing the Shared Wrecks plugin"
New-Item -ItemType Directory -Force "$GamePath\BepInEx\plugins", "$GamePath\BepInEx\config" | Out-Null
Copy-Item (Join-Path $repo "plugin\SharedWrecks.dll") "$GamePath\BepInEx\plugins\SharedWrecks.dll" -Force
Write-Ok "BepInEx\plugins\SharedWrecks.dll"

Write-Step "Configuring"
$cfg = "$GamePath\BepInEx\config\outthere.sharedwrecks.cfg"
$old = @{}
if (Test-Path $cfg) {
    foreach ($line in Get-Content $cfg) { if ($line -match '^\s*(\w+)\s*=\s*(.*)$') { $old[$Matches[1]] = $Matches[2].Trim() } }
}
if (-not $ServerUrl) {
    $def = if ($old.Url) { $old.Url } else { "" }
    $ServerUrl = Read-Host "Server address from your host, e.g. http://100.101.102.103:8787 [$def]"
    if (-not $ServerUrl) { $ServerUrl = $def }
}
if (-not $ServerUrl) { throw "A server address is required (ask whoever hosts the server)." }
if ($ServerUrl -notmatch '^https?://') { $ServerUrl = "http://$ServerUrl" }
if ($ServerUrl -match '^http://[^/]+/?$' -and $ServerUrl -notmatch ':\d+/?$') { $ServerUrl = $ServerUrl.TrimEnd('/') + ":8787" }
$ServerUrl = $ServerUrl.TrimEnd('/')
if (-not $PilotName) {
    $def = if ($old.Name) { $old.Name } else { "Pilot-" + (Get-Random -Minimum 1000 -Maximum 9999) }
    $PilotName = Read-Host "Your pilot name (shown on your wrecks) [$def]"
    if (-not $PilotName) { $PilotName = $def }
}
$id = if ($old.Id) { $old.Id } else { [guid]::NewGuid().ToString() }

@"
[Player]

## Name shown to others on your wrecks.
Name = $PilotName

## Random id for your wrecks; generated automatically.
Id = $id

## Send your ship to the server when you die.
UploadMyWrecks = true

## Also receive your own uploaded wrecks (useful for testing alone).
ShowMyOwnWrecks = false

[Server]

## Shared Wrecks server address (no trailing slash).
Url = $ServerUrl

## How often to download new wrecks.
PollSeconds = 60
"@ | Set-Content $cfg -Encoding UTF8
Write-Ok "pilot '$PilotName', server $ServerUrl"

Write-Step "Checking the server"
try {
    $h = Invoke-RestMethod "$ServerUrl/health" -TimeoutSec 6
    Write-Ok "server reachable, $($h.count) wrecks on it"
} catch {
    Write-Warn2 "Can't reach $ServerUrl right now. That's fine if the host's server is off; wrecks queue up."
    Write-Warn2 "If it keeps failing: is Tailscale connected, has the host shared their PC with you, and is their server running?"
}

Write-Host ""
Write-Host "Done. Start the game, choose New Game and tick 'Cemetery' to meet other pilots' wrecks." -ForegroundColor Green
