# Builds SharedWrecks.dll with the C# compiler that ships with Windows (.NET Framework 4).
# Needs BepInEx already installed in the game folder.
param([string]$Game = "C:\Program Files (x86)\Steam\steamapps\common\OutThereOmega", [string]$CorePath = "")
$ErrorActionPreference = "Stop"
$m = "$Game\outthereomega_Data\Managed"
$core = if ($CorePath) { $CorePath } else { "$Game\BepInEx\core" }
$refs = @(
  "$core\BepInEx.dll", "$core\0Harmony.dll",
  "$m\GAMECODE.dll", "$m\netstandard.dll",
  "$m\UnityEngine.UI.dll", "$m\UnityEngine.dll", "$m\UnityEngine.CoreModule.dll", "$m\UnityEngine.IMGUIModule.dll", "$m\UnityEngine.UIModule.dll", "$m\UnityEngine.TextRenderingModule.dll",
  "$m\UnityEngine.UnityWebRequestModule.dll", "$m\UnityEngine.JSONSerializeModule.dll"
) | ForEach-Object { "/r:$_" }
$out = Join-Path $PSScriptRoot "SharedWrecks.dll"
& C:\Windows\Microsoft.NET\Framework\v4.0.30319\csc.exe /nologo /target:library /optimize /nostdlib- /out:$out @refs (Join-Path $PSScriptRoot "SharedWrecks.cs")
if ($LASTEXITCODE -ne 0) { throw "Build failed" }
Write-Host "Built $out"




