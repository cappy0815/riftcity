@echo off
rem Rift City ONLINE im Vollbild (Kioskmodus) starten: immer die neueste Version von GitHub, kein Server noetig.
rem Starts Rift City ONLINE in kiosk mode (full screen): always the latest version from GitHub, no server needed.
rem Beenden: Knopf "Spiel beenden" (Esc oeffnet das Menue) oder Alt+F4.
setlocal
set "URL=https://cappy0815.github.io/riftcity/?kiosk=1"
set "PROFIL=%LOCALAPPDATA%\RiftCity\Browser"
set "B="
for %%P in ("%ProgramFiles%\Google\Chrome\Application\chrome.exe" "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" "%LocalAppData%\Google\Chrome\Application\chrome.exe" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe") do if not defined B if exist "%%~P" set "B=%%~P"
if not defined B (
  echo Chrome oder Edge wurde nicht gefunden, das Spiel oeffnet sich im Standardbrowser.
  start "" "%URL%"
  exit /b
)
rem eigenes Browserprofil: Vollbild greift auch, wenn der Browser schon offen ist; Spielstand bleibt dort gespeichert
start "" "%B%" --kiosk "%URL%" --user-data-dir="%PROFIL%" --no-first-run --no-default-browser-check --disable-features=Translate,TranslateUI --autoplay-policy=no-user-gesture-required --overscroll-history-navigation=0 --disable-pinch --disable-session-crashed-bubble
