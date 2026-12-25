# Rift City – kleiner Webserver für Windows ohne Installation (PowerShell 5.1+)
# Liefert die Spieldateien nur an diesen Rechner aus (127.0.0.1). Für Mehrspieler im LAN: server.js mit Node.js.
param([int]$Port = 8080, [string]$Root = '', [string]$QuitFile = '')
if (-not $Root) { $Root = Split-Path -Parent $PSScriptRoot }
$Root = [IO.Path]::GetFullPath($Root).TrimEnd('\') + '\'
$types = @{
  '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.json' = 'application/json; charset=utf-8'
  '.css' = 'text/css; charset=utf-8'; '.txt' = 'text/plain; charset=utf-8'; '.md' = 'text/plain; charset=utf-8'
  '.glb' = 'model/gltf-binary'; '.jpg' = 'image/jpeg'; '.png' = 'image/png'; '.webp' = 'image/webp'; '.ico' = 'image/x-icon'
  '.mp3' = 'audio/mpeg'; '.ogg' = 'audio/ogg'; '.woff2' = 'font/woff2'; '.svg' = 'image/svg+xml'
}
$handler = {
  param($client, $Root, $types, $QuitFile)
  try {
    $client.ReceiveTimeout = 5000; $client.SendTimeout = 30000; $client.NoDelay = $true
    $stream = $client.GetStream()
    $reader = New-Object System.IO.StreamReader($stream, [Text.Encoding]::ASCII, $false, 8192, $true)
    $line = $reader.ReadLine()
    if (-not $line) { return }
    while ($true) { $h = $reader.ReadLine(); if ($h -eq $null -or $h -eq '') { break } }
    $parts = $line.Split(' ')
    $method = $parts[0]; $url = if ($parts.Length -gt 1) { $parts[1] } else { '/' }
    $path = [Uri]::UnescapeDataString(($url -split '\?')[0])
    if ($path -eq '/' -or $path -eq '') { $path = '/index.html' }
    if ($path -eq '/__quit' -and $QuitFile) {
      # Knopf „Spiel beenden“: Startskript schließt dann das Browserfenster
      try { [IO.File]::WriteAllText($QuitFile, 'quit') } catch { }
      $body = [Text.Encoding]::UTF8.GetBytes('ok')
      $head = "HTTP/1.1 200 OK`r`nContent-Type: text/plain; charset=utf-8`r`nContent-Length: $($body.Length)`r`nCache-Control: no-store`r`nConnection: close`r`n`r`n"
      $hb = [Text.Encoding]::ASCII.GetBytes($head); $stream.Write($hb, 0, $hb.Length); $stream.Write($body, 0, $body.Length); return
    }
    $full = [IO.Path]::GetFullPath((Join-Path $Root ($path.TrimStart('/') -replace '/', '\')))
    if (-not $full.StartsWith($Root, [StringComparison]::OrdinalIgnoreCase) -or -not [IO.File]::Exists($full)) {
      $body = [Text.Encoding]::UTF8.GetBytes('404 – nicht gefunden')
      $head = "HTTP/1.1 404 Not Found`r`nContent-Type: text/plain; charset=utf-8`r`nContent-Length: $($body.Length)`r`nConnection: close`r`n`r`n"
      $hb = [Text.Encoding]::ASCII.GetBytes($head); $stream.Write($hb, 0, $hb.Length); $stream.Write($body, 0, $body.Length); return
    }
    $ext = [IO.Path]::GetExtension($full).ToLower()
    $type = $types[$ext]; if (-not $type) { $type = 'application/octet-stream' }
    $fs = [IO.File]::OpenRead($full)
    try {
      $head = "HTTP/1.1 200 OK`r`nContent-Type: $type`r`nContent-Length: $($fs.Length)`r`nCache-Control: no-cache`r`nConnection: close`r`n`r`n"
      $hb = [Text.Encoding]::ASCII.GetBytes($head); $stream.Write($hb, 0, $hb.Length)
      if ($method -ne 'HEAD') { $fs.CopyTo($stream, 65536) }
      $stream.Flush()
    } finally { $fs.Dispose() }
  } catch { } finally { $client.Close() }
}
$listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $Port)
$listener.Start()
$pool = [runspacefactory]::CreateRunspacePool(1, 12); $pool.Open()
$jobs = New-Object System.Collections.ArrayList
Write-Host "Rift City laeuft auf http://localhost:$Port/  (Fenster schliessen = Server aus)"
while ($true) {
  $client = $listener.AcceptTcpClient()
  $ps = [powershell]::Create(); $ps.RunspacePool = $pool
  [void]$ps.AddScript($handler).AddArgument($client).AddArgument($Root).AddArgument($types).AddArgument($QuitFile)
  [void]$jobs.Add(@{ ps = $ps; h = $ps.BeginInvoke() })
  # erledigte Aufträge aufräumen
  for ($i = $jobs.Count - 1; $i -ge 0; $i--) { if ($jobs[$i].h.IsCompleted) { try { $jobs[$i].ps.EndInvoke($jobs[$i].h) } catch { }; $jobs[$i].ps.Dispose(); $jobs.RemoveAt($i) } }
}
