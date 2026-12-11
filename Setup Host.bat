@echo off
title Out There - Shared Wrecks: host setup
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\setup-host.ps1" %*
pause
