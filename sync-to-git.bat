@echo off
title SmartView - Sync to GitHub
cd /d "%~dp0"
set "PATH=C:\Program Files\Git\cmd;%PATH%"
echo Exporting latest MySQL catalog and photos...
node backend\src\exportToStatic.js
git add .
git commit -m "Sync SmartView catalog, photos, and updates"
git push origin main
echo.
echo Done! GitHub Pages will auto-update across all devices in ~1 minute.
pause
