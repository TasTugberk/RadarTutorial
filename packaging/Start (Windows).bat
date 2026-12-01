@echo off
rem Starts the EW Tutorial with the PowerShell that ships with Windows. Nothing to install.
title EW Tutorial
set "EW_ROOT=%~dp0."
rem Run the script text through -Command so a restrictive script execution policy does not block it.
powershell -NoProfile -ExecutionPolicy Bypass -Command "Invoke-Expression ([System.IO.File]::ReadAllText($env:EW_ROOT + '\server.ps1'))"
if errorlevel 1 pause
