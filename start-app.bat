@echo off
title SmartView Cctv Solution - Launcher
echo Starting Backend (port 5000)...
start "SmartView Backend" /D "%~dp0backend" cmd /k "npm run dev"
echo Starting Frontend (port 5173)...
start "SmartView Frontend" /D "%~dp0frontend" cmd /k "npm run dev"
timeout /t 3 /nobreak >nul
start http://localhost:5173
