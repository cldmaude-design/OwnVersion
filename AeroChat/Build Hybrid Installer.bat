@echo off
rem Builds the Hybrid installer (NOT live) from the local branch hybrid-1-17. See INSTALLER-BUILD.md. Installs nothing.
node "%~dp0tools\hybrid-build.js" --repo "C:\Users\Fekre\Downloads\OutThereSharedWrecks" --ref hybrid-1-17 %*
pause
