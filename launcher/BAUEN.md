# Rift City.exe bauen

Ein Programm für alles: holt das Spiel von https://cappy0815.github.io/riftcity (mit Zwischenspeicher unter `%LOCALAPPDATA%\RiftCity\cache`), liefert es auf `http://localhost:47800` aus, öffnet es in Chrome/Edge im Kioskmodus und enthält den LAN-Server (WebSocket `/ws`, gleiches Protokoll wie `server.js`).

Bauen (Go 1.22 oder neuer, keine Zusatzpakete):

```
python3 mkres.py rsrc_windows_amd64.syso 1.0.0.0 ../assets/icons/riftcity.ico "Rift City" "Rift City.exe"
GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -trimpath -ldflags "-H windowsgui -s -w" -o "Rift City.exe" .
```

`mkres.py` erzeugt die Windows-Ressourcen (Icon, Versionsinfo, Manifest) ohne weitere Werkzeuge.
Zum Testen kann die Spielquelle mit der Umgebungsvariable `RIFTCITY_BASE` umgestellt werden (z. B. `http://127.0.0.1:8093`).

Endpunkte: `/__info` (Starter-Kennung, Port, IP-Adressen), `/__alive` (Lebenszeichen des Spiels), `/__quit` (Spiel beenden).
Das Programm beendet sich, wenn das Spiel 40 Sekunden kein Lebenszeichen sendet und niemand verbunden ist.
