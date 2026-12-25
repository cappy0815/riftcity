@echo off
title RIFT CITY - LAN-Server
cd /d "%~dp0"
rem Neueste Version von GitHub holen, wenn der Ordner mit Git geklont wurde (git clone https://github.com/cappy0815/riftcity).
rem Danach startet sich das Skript neu (alles in einem Block, damit eine geaenderte Datei nicht mitten im Lauf gelesen wird).
if not "%~1"=="--updated" if exist ".git\" ( (where git >nul 2>nul && echo  Suche nach Updates auf GitHub / Checking GitHub for updates && git pull --ff-only) & call "%~f0" --updated %* & exit /b )
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  Node.js ist nicht installiert. Bitte von https://nodejs.org die LTS-Version installieren
  echo  und dieses Fenster danach erneut starten.
  echo.
  pause
  exit /b
)
node server.js %*
pause
