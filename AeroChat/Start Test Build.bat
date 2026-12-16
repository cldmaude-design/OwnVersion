@echo off
rem Legacy test build: port 8791, signs the TestBuild account on automatically, Harrow 5 minutes after start.
cd /d "%~dp0"
set PORT=8791
set AEROCHAT_TEST_AUTOLOGIN=TestBuild:testbuild1
if "%AEROCHAT_HARROW_AT%"=="" set AEROCHAT_HARROW_AT=+5m
start "" /min cmd /c "timeout /t 2 /nobreak >nul & start msedge http://127.0.0.1:8791/testlogin"
node server.js
