# Rift City – Start im Kioskmodus (Vollbild ohne Browserleisten)
# Startet einen lokalen Server (Node.js, falls installiert, sonst PowerShell) und öffnet Chrome (oder Edge) im Kioskmodus.
# Wenn das Browserfenster geschlossen wird (Knopf "Beenden" im Spiel oder Alt+F4), wird der Server wieder beendet.
$ErrorActionPreference = 'SilentlyContinue'
$root = Split-Path -Parent $PSScriptRoot
Add-Type -AssemblyName System.Windows.Forms
function Info($t) { [void][System.Windows.Forms.MessageBox]::Show($t, 'Rift City') }
function PortFree($p) { try { $l = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $p); $l.Start(); $l.Stop(); return $true } catch { return $false } }
$port = 8080; while (-not (PortFree $port) -and $port -lt 8200) { $port++ }
# Signaldatei: der Knopf „Spiel beenden“ im Spiel legt sie über den lokalen Server an
$quit = Join-Path $env:TEMP "riftcity-quit-$port.flag"
Remove-Item -LiteralPath $quit -Force -ErrorAction SilentlyContinue

$node = Get-Command node -ErrorAction SilentlyContinue
if ($node) {
  $srv = Start-Process -FilePath $node.Source -ArgumentList "`"$root\server.js`" $port --local --quit-file `"$quit`"" -WorkingDirectory $root -WindowStyle Hidden -PassThru
} else {
  $srv = Start-Process -FilePath 'powershell.exe' -ArgumentList "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$root\tools\server.ps1`" -Port $port -Root `"$root`" -QuitFile `"$quit`"" -WindowStyle Hidden -PassThru
}
$ok = $false
for ($i = 0; $i -lt 60; $i++) { try { $c = New-Object System.Net.Sockets.TcpClient('127.0.0.1', $port); $c.Close(); $ok = $true; break } catch { Start-Sleep -Milliseconds 200 } }
if (-not $ok) { Info "Der lokale Server ist nicht gestartet (Port $port).`nThe local server did not start."; if ($srv) { Stop-Process -Id $srv.Id -Force }; exit 1 }

$cands = @(
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
  "$env:LocalAppData\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe"
)
$browser = $cands | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
$url = "http://127.0.0.1:$port/?kiosk=1"
if (-not $browser) {
  Start-Process $url
  Info "Chrome wurde nicht gefunden, das Spiel läuft jetzt im Standardbrowser.`nZum Beenden dieses Fenster mit OK schließen.`n`nChrome not found, the game opened in your default browser. Click OK to stop the game server."
  Stop-Process -Id $srv.Id -Force; exit 0
}
# eigenes Browserprofil: Spielstand bleibt erhalten, und der Kioskmodus greift auch, wenn Chrome schon offen ist
$prof = Join-Path $env:LocalAppData 'RiftCity\Browser'
New-Item -ItemType Directory -Force -Path $prof | Out-Null
$bargs = @('--kiosk', $url, "--user-data-dir=`"$prof`"", '--no-first-run', '--no-default-browser-check', '--disable-features=Translate,TranslateUI',
  '--autoplay-policy=no-user-gesture-required', '--overscroll-history-navigation=0', '--disable-pinch', '--disable-session-crashed-bubble')
$p = Start-Process -FilePath $browser -ArgumentList $bargs -PassThru
Start-Sleep -Seconds 2
# warten, bis alle Browserfenster dieses Profils zu sind oder im Spiel „Spiel beenden“ gedrückt wurde
while ($true) {
  $alive = Get-CimInstance Win32_Process -Filter "Name='chrome.exe' OR Name='msedge.exe'" | Where-Object { $_.CommandLine -like "*RiftCity\Browser*" }
  if (-not $alive) { break }
  if (Test-Path -LiteralPath $quit) {
    Start-Sleep -Milliseconds 400
    foreach ($b in $alive) { Stop-Process -Id $b.ProcessId -Force -ErrorAction SilentlyContinue }
    break
  }
  Start-Sleep -Milliseconds 700
}
Remove-Item -LiteralPath $quit -Force -ErrorAction SilentlyContinue
if ($srv) { Stop-Process -Id $srv.Id -Force }
