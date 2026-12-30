@echo off
cd /d "%~dp0"
if not exist node_modules\.bin\vite.cmd call npm.cmd ci
if not exist dist\sw.js call npm.cmd run build
call npm.cmd run preview -- --open
pause
