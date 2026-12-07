@echo off
title SmartView - Sync to GitHub
cd /d "%~dp0"
set "PATH=C:\Program Files\Git\cmd;%PATH%"
git add .
git commit -m "Auto sync SmartView updates"
git push origin main
echo.
echo Done! Changes pushed to GitHub and GitHub Pages will auto-update.
pause
