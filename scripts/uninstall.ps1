# Removes the Shared Wrecks plugin. Add -RemoveBepInEx to also remove the mod loader.
param([switch]$RemoveBepInEx, [string]$GamePath = "")
$ErrorActionPreference = "Stop"
. (Join-Path $PSScriptRoot "common.ps1")
if (-not $GamePath) { $GamePath = Find-OutThere }
if (-not $GamePath) { throw "Game not found; pass -GamePath." }
if (Get-Process outthereomega -ErrorAction SilentlyContinue) { throw "Please close Out There first." }

Remove-Item "$GamePath\BepInEx\plugins\SharedWrecks.dll" -ErrorAction SilentlyContinue
Remove-Item "$GamePath\BepInEx\config\outthere.sharedwrecks.cfg", "$GamePath\BepInEx\config\sharedwrecks_*" -ErrorAction SilentlyContinue
Write-Ok "Shared Wrecks removed"
if ($RemoveBepInEx) {
    Remove-Item "$GamePath\BepInEx" -Recurse -Force -ErrorAction SilentlyContinue
    Remove-Item "$GamePath\winhttp.dll", "$GamePath\doorstop_config.ini", "$GamePath\.doorstop_version", "$GamePath\changelog.txt" -ErrorAction SilentlyContinue
    Write-Ok "BepInEx removed"
}
