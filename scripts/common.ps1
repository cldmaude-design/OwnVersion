# Shared helpers for the setup scripts.

function Find-OutThere {
    # Look through every Steam library for the game.
    $roots = @()
    foreach ($key in 'HKCU:\Software\Valve\Steam', 'HKLM:\SOFTWARE\WOW6432Node\Valve\Steam', 'HKLM:\SOFTWARE\Valve\Steam') {
        $p = (Get-ItemProperty $key -ErrorAction SilentlyContinue)
        if ($p.SteamPath) { $roots += $p.SteamPath }
        if ($p.InstallPath) { $roots += $p.InstallPath }
    }
    $roots += "C:\Program Files (x86)\Steam", "C:\Program Files\Steam"
    $libs = @()
    foreach ($r in ($roots | Select-Object -Unique)) {
        $r = $r -replace '/', '\'
        $libs += $r
        $vdf = Join-Path $r "steamapps\libraryfolders.vdf"
        if (Test-Path $vdf) {
            foreach ($m in [regex]::Matches((Get-Content $vdf -Raw), '"path"\s+"([^"]+)"')) {
                $libs += ($m.Groups[1].Value -replace '\\\\', '\')
            }
        }
    }
    foreach ($l in ($libs | Select-Object -Unique)) {
        $g = Join-Path $l "steamapps\common\OutThereOmega"
        if (Test-Path (Join-Path $g "outthereomega.exe")) { return $g }
    }
    return $null
}

function Write-Step($text) { Write-Host ""; Write-Host "== $text" -ForegroundColor Cyan }
function Write-Ok($text) { Write-Host "   OK  $text" -ForegroundColor Green }
function Write-Warn2($text) { Write-Host "   !!  $text" -ForegroundColor Yellow }
