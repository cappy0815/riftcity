#!/bin/sh
# RIFT CITY – LAN-Server starten (Linux, macOS, Raspberry Pi)
cd "$(dirname "$0")"
# Neueste Version von GitHub holen, wenn der Ordner mit Git geklont wurde
if [ -d .git ] && command -v git >/dev/null 2>&1; then
  echo "Suche nach Updates auf GitHub / Checking GitHub for updates ..."
  git pull --ff-only || true
fi
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js fehlt. Installieren z. B. mit:  sudo apt install nodejs   oder von https://nodejs.org"
  exit 1
fi
exec node server.js "$@"
