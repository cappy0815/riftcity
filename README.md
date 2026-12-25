<img src="assets/icons/riftcity.png" width="96" align="right" alt="Rift City Icon">

# RIFT CITY – Palmera Bay

*an amazing world* – ein 3D-Browserspiel mit Portal-Rätseln in einer sonnigen Küstenstadt.

## ▶ Jetzt spielen

**https://cappy0815.github.io/riftcity/**

Läuft direkt im Browser (am besten Chrome oder Edge am PC, mit Maus und Tastatur). Wer den Link öffnet, spielt immer die neueste Version. Spielstand und Einstellungen bleiben nur lokal im eigenen Browser.

## Worum geht's?

Du bist neu in Palmera Bay und hast den **Portal-Launcher** in der Hand: Er öffnet zwei verbundene Portale – was in eins hineingeht, kommt aus dem anderen heraus, mitsamt Schwung. Damit löst du Aufgaben in der Stadt, im Hafen und im Testzentrum von Sungate Labs, sammelst versteckte Sonnenmünzen, richtest dir eine Wohnung ein und spielst am Strand.

- Sechs Spielfiguren (Mara, Zoe, Lina, Leon, Finn, Kai), über 20 Outfits je Figur, Haar- und Kleidungsfarbe frei wählbar
- E-Scooter zum Ausleihen – und ja, man kann damit durch Portale fahren
- Hauptaufgaben, Nebenaufgaben, Testkammern, Freizeit (Arcade, Portal-Korb, Angeln)
- Tag und Nacht, Verkehr, Leute zum Ansprechen, Radio
- Mehrspieler im LAN: mit `Rift City.exe` oder dem mitgelieferten Node-Server, drei Koop-Aufgaben (davon zwei im Sungate Duo-Labor)
- Verkehr mit Ampeln, Abbiegen, Bremslicht und Blinker, parkende Autos, Fußgänger am Zebrastreifen
- Portal-Netz auf über 30 Dächern mit Dach-Rallye und Dachkurier
- Englisch und Deutsch, Tastenbelegung frei einstellbar

## Am einfachsten: Rift City.exe (Windows)

**[RiftCity-Einfach.zip herunterladen](https://cappy0815.github.io/riftcity/download/RiftCity-Einfach.zip)**, entpacken, **`Rift City.exe`** doppelklicken. Fertig.

- holt das Spiel bei jedem Start in der neuesten Version von hier und startet es im Vollbild
- enthält den Mehrspieler-Server: im Spiel unter *Mehrspieler (LAN)* klickt einer **„Ich bin der Server“** (das Spiel zeigt seine Adresse an), die anderen **„Ich spiele mit“** und tippen die Adresse ein
- schließt sich mit „Spiel beenden“
- braucht Internet sowie Chrome oder Edge; nicht digital signiert, daher kann Windows beim ersten Start warnen („Weitere Informationen“ → „Trotzdem ausführen“)

Quelltext des Programms: [`launcher/`](launcher/) (Go).

## Herunterladen und lokal spielen

Oben auf **Code → Download ZIP** klicken oder mit Git holen:

```
git clone https://github.com/cappy0815/riftcity
```

Mit Git bleibt der Ordner aktuell: `RiftCity-Start.cmd` und `start-server.bat` holen bei jedem Start die neueste Version.

| Datei | Wozu |
|---|---|
| `RiftCity-Online.cmd` | Windows: **Online-Version im Vollbild** starten (Kioskmodus, immer neueste Version, kein Server nötig). Funktioniert auch einzeln heruntergeladen. |
| `RiftCity-Start.cmd` | Windows: Spiel im Vollbild starten (Kioskmodus, mit „Spiel beenden“) |
| `Desktop-Verknuepfungen.cmd` | Windows: Icons „Rift City“ und „Rift City Server“ auf den Desktop legen |
| `start-server.bat` / `start-server.sh` | LAN-Server starten (braucht [Node.js](https://nodejs.org)) |
| `LIESMICH.md` | Ausführliche Anleitung: Steuerung, Aufgaben, Mehrspieler, Herkunft |

`index.html` lässt sich nicht per Doppelklick öffnen; das Spiel braucht einen kleinen Server (macht `RiftCity-Start.cmd` automatisch).

## Mehrspieler im LAN

Ein Rechner startet `start-server.bat` (Windows) oder `./start-server.sh` (Linux, macOS, Raspberry Pi). Die anderen öffnen im Browser die Adresse, die der Server anzeigt, z. B. `http://192.168.1.20:8080`. So spielen alle dieselbe Version.

Von der Online-Version aus geht es auch: Im Menü **Mehrspieler** die Adresse des LAN-Servers eintragen. Chrome fragt dann einmal, ob die Seite auf das lokale Netzwerk zugreifen darf. Andere Browser können diese Verbindung blockieren; dann einfach direkt die Server-Adresse öffnen.

## Hinweise

Ein eigenständiges Fan-Spiel mit Portal-Mechanik. Alle Figuren, Orte, Firmen und Marken im Spiel sind erfunden. Figuren und Animationen stammen aus der [Microsoft Rocketbox Avatar Library](https://github.com/microsoft/Microsoft-Rocketbox) (MIT), Texturen von Poly Haven (CC0), Geräusche und Musik aus CC0-Quellen; alle Details in [`assets/LIZENZEN.txt`](assets/LIZENZEN.txt).

Weitere Projekte: **https://cappy0815.github.io/**
