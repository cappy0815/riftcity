@echo off
rem Rift City im Kioskmodus starten (Vollbild). Beenden: Knopf "Spiel beenden" im Menue oder Alt+F4.
rem Starts Rift City in kiosk mode (full screen). Quit: "Exit game" in the menu or Alt+F4.
rem Wurde der Ordner mit Git geklont, wird vorher die neueste Version von GitHub geholt (danach Neustart des Skripts in einem Block).
if not "%~1"=="--updated" if exist "%~dp0.git\" ( (where git >nul 2>nul && git -C "%~dp0." pull --ff-only -q) & call "%~f0" --updated & exit /b )
start "" powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "%~dp0tools\launch.ps1"
