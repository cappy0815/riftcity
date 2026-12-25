@echo off
rem Legt auf dem Desktop Verknuepfungen mit Icons an: "Rift City" (Spiel lokal), "Rift City Online" (neueste Version von GitHub) und "Rift City Server" (LAN-Server).
rem Creates desktop shortcuts with icons: "Rift City" (local), "Rift City Online" (latest version from GitHub) and "Rift City Server" (LAN server).
rem Wird der Ordner verschoben, das Skript einfach noch einmal starten. / If you move the folder, just run it again.
setlocal
set "RC_DIR=%~dp0"
powershell.exe -NoProfile -Command "$d=[Environment]::GetFolderPath('Desktop'); $r=$env:RC_DIR; $w=New-Object -ComObject WScript.Shell; foreach($e in @(@('Rift City','RiftCity-Start.cmd','riftcity.ico',7),@('Rift City Online','RiftCity-Online.cmd','riftcity.ico',7),@('Rift City Server','start-server.bat','riftcity-server.ico',1))){ $s=$w.CreateShortcut((Join-Path $d ($e[0]+'.lnk'))); $s.TargetPath=(Join-Path $r $e[1]); $s.WorkingDirectory=$r; $s.IconLocation=(Join-Path $r ('assets\icons\'+$e[2]))+',0'; $s.WindowStyle=$e[3]; $s.Save() }"
if errorlevel 1 goto fehler
echo.
echo  Fertig: "Rift City", "Rift City Online" und "Rift City Server" liegen jetzt auf dem Desktop.
echo  Done: "Rift City", "Rift City Online" and "Rift City Server" are now on your desktop.
echo.
pause
exit /b 0
:fehler
echo.
echo  Die Verknuepfungen konnten nicht angelegt werden.
echo  The shortcuts could not be created.
echo  Von Hand: Rechtsklick auf RiftCity-Start.cmd - Senden an - Desktop (Verknuepfung erstellen),
echo  dann Rechtsklick auf die Verknuepfung - Eigenschaften - Anderes Symbol - assets\icons\riftcity.ico
echo.
pause
exit /b 1
