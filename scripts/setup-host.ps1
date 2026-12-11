# Host setup: the one person who runs the wreck server.
# Installs Node.js and Tailscale if missing, signs in to Tailscale, opens the firewall
# to Tailscale only, sets up the mod for the host too, and starts the server.
# Usage: double-click "Setup Host.bat"
param([string]$PilotName = "")
$ErrorActionPreference = "Stop"
. (Join-Path $PSScriptRoot "common.ps1")
$repo = Split-Path $PSScriptRoot -Parent

function Refresh-Path {
    $env:Path = [Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [Environment]::GetEnvironmentVariable("Path", "User")
}

Write-Step "Node.js (runs the server)"
if (Get-Command node -ErrorAction SilentlyContinue) { Write-Ok (node --version) }
else {
    winget install --id OpenJS.NodeJS.LTS -e --silent --accept-source-agreements --accept-package-agreements
    Refresh-Path
    if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw "Node.js install failed. Install it from https://nodejs.org and run setup again." }
    Write-Ok (node --version)
}

Write-Step "Tailscale (private network between you and your friends)"
$ts = "C:\Program Files\Tailscale\tailscale.exe"
if (-not (Test-Path $ts)) {
    winget install --id Tailscale.Tailscale -e --silent --accept-source-agreements --accept-package-agreements
    if (-not (Test-Path $ts)) { throw "Tailscale install failed. Install it from https://tailscale.com/download and run setup again." }
}
Write-Ok "installed"
$ip = (& $ts ip -4 2>$null | Select-Object -First 1)
if (-not $ip) {
    Write-Host "   Sign in to Tailscale in the browser window (or open the link below). Waiting..." -ForegroundColor Yellow
    & $ts up
    $ip = (& $ts ip -4 2>$null | Select-Object -First 1)
    if (-not $ip) { throw "Tailscale isn't signed in. Sign in from the tray icon and run setup again." }
}
Write-Ok "signed in, your Tailscale address is $ip"

Write-Step "Windows Firewall (allow port 8787 from Tailscale only)"
if (Get-NetFirewallRule -DisplayName "Out There Shared Wrecks (Tailscale only)" -ErrorAction SilentlyContinue) { Write-Ok "rule already there" }
else {
    Write-Host "   Windows will ask for admin permission: click Yes." -ForegroundColor Yellow
    Start-Process powershell -Verb RunAs -Wait -ArgumentList "-NoProfile -ExecutionPolicy Bypass -File `"$PSScriptRoot\allow-tailscale-firewall.ps1`""
    if (Get-NetFirewallRule -DisplayName "Out There Shared Wrecks (Tailscale only)" -ErrorAction SilentlyContinue) { Write-Ok "rule added" }
    else { Write-Warn2 "Rule not added (admin prompt declined?). Friends won't be able to connect until it is: run setup again." }
}

Write-Step "Setting up the mod for you (the host plays through 127.0.0.1)"
$args2 = @{ ServerUrl = "http://127.0.0.1:8787" }
if ($PilotName) { $args2.PilotName = $PilotName }
& (Join-Path $PSScriptRoot "setup-player.ps1") @args2

Write-Step "Starting the server"
$listening = $false
try { Invoke-RestMethod "http://127.0.0.1:8787/health" -TimeoutSec 3 | Out-Null; $listening = $true } catch {}
if ($listening) { Write-Ok "already running" }
else { Start-Process (Join-Path $repo "Start Server.bat"); Write-Ok "opened the server window (keep it open while people play)" }

Write-Host ""
Write-Host "All set. Tell your friends:" -ForegroundColor Green
Write-Host "  1. Install Tailscale and sign in (https://tailscale.com/download)."
Write-Host "  2. Send you the email they signed in with. You share this PC with them at"
Write-Host "     https://login.tailscale.com/admin/machines  ->  ...  ->  Share"
Write-Host "  3. Clone the repo, double-click 'Setup Player.bat', and enter this server address:"
Write-Host ""
Write-Host "       http://${ip}:8787" -ForegroundColor White
Write-Host ""
Write-Host "Next time you play, just double-click 'Start Server.bat'."
