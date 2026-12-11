@echo off
title Out There - Shared Wrecks: player setup
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\setup-player.ps1" %*
pause
