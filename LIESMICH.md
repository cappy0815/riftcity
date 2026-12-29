# RIFT CITY – Palmera Bay

Ein 3D-Browserspiel aus der Ich-Perspektive (oder über die Schulter): Rätsel mit zwei verbundenen Portalen in einer sonnigen Küstenstadt im Abendlicht, mit Palmen, Neonschildern, Verkehr und Radio. Du spielst eine von elf Figuren (**Mara**, **Zoe**, **Lina**, **Nia**, **Jule**, **Sofia**, **Leon**, **Finn**, **Kai**, **Malik** oder **Jonas**) und öffnest die Portale mit dem **Portal-Launcher**, einem zweihändigen Gerät mit Schulterstütze, aber ausdrücklich keine Waffe: Es verschießt nichts, es öffnet nur Durchgänge. Mit Maus und Tastatur spielbar, die Tastenbelegung ist frei einstellbar, und im LAN können mehrere Leute zusammen spielen.

Ein eigenständiges Fan-Spiel: Mechanik angelehnt an Portal-Rätselspiele, Optik an Open-World-Stadtspiele. Orte, Marken und Musik sind selbst erfunden bzw. werden live im Browser erzeugt. Die Menschen sind fertige 3D-Figuren mit Motion-Capture-Animationen aus der frei nutzbaren Microsoft-Rocketbox-Sammlung, die Oberflächen Fotomaterialien von Poly Haven (Details unter „Herkunft“).

**Online spielen (immer die neueste Version):** https://cappy0815.github.io/riftcity/

**Updates beim Spielen:** Kommt online eine neue Version, sagt SUNNY im Spiel Bescheid (das Spiel schaut alle 10 Minuten nach). Im Pausenmenü steht dann „Update jetzt laden“, dein Spielstand bleibt erhalten. Mit einer `Rift City.exe` älter als Version 1.2 kommt das Update erst beim nächsten Start. Ab Version 1.3 holt die EXE das Spielfenster nach dem Start automatisch in den Vordergrund. Ab Version 1.4 bringt auch ein einfaches Neuladen (F5) das Update, und eine neue EXE beendet beim Start eine noch laufende ältere.

**Version und Fehlersuche:** Die Version steht im Titel, im Pausenmenü und in den Einstellungen. `F9` blendet Messwerte ein (Position, Boden, gedrückte Tasten, letzte Fehler). Unter „Einstellungen“ setzt **„Alles zurücksetzen“** Fortschritt, Einstellungen, Tasten, Fotos und Outfits auf Anfang (zwei Klicks).

**Projektseite:** https://github.com/cappy0815/riftcity · **Weitere Projekte:** https://cappy0815.github.io/

**Am einfachsten (Windows):** [RiftCity-Einfach.zip](https://cappy0815.github.io/riftcity/download/RiftCity-Einfach.zip) laden, entpacken und **`Rift City.exe`** doppelklicken. Das Programm holt das Spiel immer in der neuesten Version von GitHub, startet es im Vollbild und enthält den Mehrspieler-Server: Im Spiel unter „Mehrspieler (LAN)“ klickt einer „Ich bin der Server“ (das Spiel zeigt seine Adresse an), die anderen „Ich spiele mit“ und klicken „Im Heimnetz suchen“ (oder tippen die Adresse ein). Mit „Spiel beenden“ schließt sich das Programm mit. Voraussetzung: Internet sowie Edge oder Chrome (bei neuen Installationen nimmt das Programm Edge, wegen der natürlicheren Stimmen; wer schon mit Chrome gespielt hat, bleibt bei Chrome, damit der Spielstand erhalten bleibt). Das Programm ist nicht digital signiert, deshalb kann Windows beim ersten Start warnen („Weitere Informationen“ → „Trotzdem ausführen“) und nach dem Netzwerkzugriff fragen (für Mehrspieler „Zulassen“).

---

## Inhalt des Ordners

| Datei | Wozu |
|---|---|
| `RiftCity-Start.cmd` | **Windows: Spiel per Doppelklick starten** – Vollbild (Kioskmodus) in Chrome oder Edge, mit „Spiel beenden“ im Menü |
| `RiftCity-Online.cmd` | **Windows: Online-Version im Vollbild** (immer der neueste Stand von GitHub, kein Server nötig) |
| `Desktop-Verknuepfungen.cmd` | Legt auf dem Desktop „Rift City“, „Rift City Online“ und „Rift City Server“ mit eigenen Icons an |
| `assets/icons/` | Icons für Spiel und Server (`.ico` für Windows, `.png`) |
| `tools/` | Hilfsdateien für den Kiosk-Start (`launch.ps1`, `server.ps1`) |
| `index.html` | Das komplette Spiel (nicht per Doppelklick öffnen, siehe unten) |
| `three.module.min.js`, `three.addons.js` | 3D-Bibliothek three.js (r170) mit Ladern und Nachbearbeitung |
| `assets/people/` | Figuren, Outfits und Animationen (ca. 19 MB, werden nach Bedarf geladen) |
| `assets/voice/` | Gesprochene Sätze der Leute und des Radio-DJs, Englisch und Deutsch |
| `assets/tex/`, `assets/env/` | Fotomaterialien und Himmelslicht |
| `assets/sfx/` | Geräusche, Atmo und Radiomusik (echte Aufnahmen, ca. 11 MB) |
| `asset-urls.js` | Bleibt lokal leer; nur die veröffentlichte Seite trägt dort ein, wo die Figuren liegen |
| `assets/LIZENZEN.txt` | Herkunft und Lizenzen aller fremden Bestandteile |
| `fonts/` | Schriften Anton und Oswald (SIL Open Font License) |
| `server.js` | LAN-Server: liefert das Spiel aus und verbindet die Mitspieler (keine npm-Pakete nötig). Immer den Server aus derselben Version wie das Spiel verwenden. |
| `start-server.bat` | Server unter Windows per Doppelklick starten (holt vorher die neueste Version, wenn der Ordner mit Git geklont wurde) |
| `start-server.sh` | Server unter Linux, macOS oder auf dem Raspberry Pi starten |
| `src/`, `build.sh` | Quelltext in Teilen, falls du etwas umbauen willst |

## Allein spielen

**Windows:** ZIP entpacken und **`RiftCity-Start.cmd`** doppelklicken. Das startet einen kleinen Server nur für diesen Rechner und öffnet das Spiel in Chrome (oder Edge, falls kein Chrome da ist) im **Vollbild ohne Browserleisten** (Kioskmodus). Beenden mit **„Spiel beenden“**: oben rechts als roter Knopf, sobald ein Menü offen ist (`Esc` drücken), und ganz unten im Hauptmenü und Pause-Menü, notfalls `Alt+F4`. Das Startskript schließt dann das Vollbildfenster, und der Server geht von selbst aus. Node.js wird dafür nicht gebraucht (ist es installiert, wird es benutzt).

- Windows zeigt beim ersten Mal eventuell „Der Computer wurde durch Windows geschützt“ (SmartScreen), weil die Datei aus dem Internet stammt: **Weitere Informationen → Trotzdem ausführen**. Alternativ vorher die ZIP-Datei mit Rechtsklick → Eigenschaften → „Zulassen“ entsperren.
- Der Kiosk-Start benutzt ein eigenes Browserprofil (`%LOCALAPPDATA%\RiftCity\Browser`), dort bleibt auch der Spielstand.
- Hinweis: Die Startdateien konnte ich hier nicht unter Windows ausprobieren. Falls sie hakeln, geht immer der Weg über `start-server.bat`.

**Online im Vollbild (Windows):** **`RiftCity-Online.cmd`** doppelklicken. Das öffnet https://cappy0815.github.io/riftcity/ direkt in Chrome (oder Edge) im Kioskmodus, ganz ohne lokalen Server und ohne PowerShell; du spielst damit immer die neueste Version. Beenden wie oben mit „Spiel beenden“ oder `Alt+F4`. Der Spielstand liegt im eigenen Browserprofil (`%LOCALAPPDATA%\RiftCity\Browser`). Die Datei funktioniert auch einzeln, du brauchst dafür nicht den ganzen Ordner.

**Desktop-Icons (Windows):** Einmal `Desktop-Verknuepfungen.cmd` doppelklicken. Danach liegen „Rift City“ (lokal im Vollbild), „Rift City Online“ (neueste Version im Vollbild) und „Rift City Server“ (LAN-Server) mit eigenen Icons auf dem Desktop. Wenn du den Ordner verschiebst, das Skript noch einmal starten. Auch das konnte ich nicht unter Windows testen; von Hand geht es so: Rechtsklick auf die Datei → Senden an → Desktop, dann Rechtsklick auf die Verknüpfung → Eigenschaften → Anderes Symbol → `assets\icons\riftcity.ico`.

**Ohne Kioskmodus / Linux / macOS:** Server starten (siehe unten) und `http://localhost:8080` öffnen. Oder einfach online spielen: https://cappy0815.github.io/riftcity/

**Immer aktuell bleiben:** Wer den Ordner nicht als ZIP lädt, sondern mit Git holt (`git clone https://github.com/cappy0815/riftcity`), bekommt bei jedem Start über `RiftCity-Start.cmd` oder `start-server.bat` automatisch die neueste Version. Ohne Git einfach auf GitHub unter **Code → Download ZIP** neu herunterladen.

**Spielstand und Einstellungen** speichert der Browser nur auf deinem Rechner, getrennt nach Adresse: Online (github.io), lokal über den Kiosk-Start und über einen LAN-Server hat jeweils einen eigenen Spielstand.

Ein Doppelklick auf `index.html` funktioniert nicht: Der Browser blockiert dann das Laden von Figuren und Texturen. Das Spiel zeigt in dem Fall einen Hinweis, wie es richtig geht.

## Sprache

Das Spiel startet auf **Englisch**. Unter **Settings → Language / Sprache** auf **Deutsch** umstellen; Menüs, Aufgaben, Texte und Stimmen wechseln sofort, die Schilder in der Stadt beim nächsten Start. Beim ersten Start werden rund 28 MB geladen (die Radiomusik erst, wenn du das Radio einschaltest), danach kommt das meiste aus dem Browser-Speicher.

## Mehrspieler im LAN

**Im Heimnetz suchen:** Im Menü „Mehrspieler (LAN)“ sucht der Knopf nach laufenden Spielen im selben Netz (UDP-Port 47615) und zeigt sie mit Rechnername und Spielerzahl an – ein Klick verbindet. Das geht im Rift-City-Programm (EXE) und wenn das Spiel über `server.js` geöffnet wurde, nicht in der reinen Browser-Version.

Am einfachsten geht es mit **`Rift City.exe`** (siehe oben): Alle starten das Programm, einer wählt „Ich bin der Server“, die anderen „Ich spiele mit“. Der Weg mit Node.js:

1. **Node.js** (Version 18 oder neuer) auf **einem** Rechner installieren: <https://nodejs.org> (LTS).
2. Den Ordner dort entpacken und `start-server.bat` (Windows) bzw. `./start-server.sh` starten.
   Das Fenster zeigt die Adressen an, z. B.:

   ```
   Im LAN:   http://192.168.1.20:8080
   ```

3. Auf **allen** Rechnern (auch auf dem Server-Rechner) diese Adresse im Browser öffnen, im Menü **Mehrspieler (LAN)** den Namen eintragen und auf **Verbinden** klicken. Die Server-Adresse ist dort schon vorausgefüllt.

Hinweise:

- **Windows-Firewall:** Beim ersten Start fragt Windows nach. Zugriff in **privaten Netzwerken** erlauben.
- **Anderer Port:** `node server.js 9000` (oder `start-server.bat 9000`).
- Der Server läuft auch auf einem Raspberry Pi oder einem kleinen Linux-Server im Heimnetz (Node.js genügt).
- Bis zu 8 Spieler. Jeder hat ein eigenes Portal-Farbpaar, alle können die Portale der anderen benutzen, Kisten werden geteilt, und alle sehen die Outfits der anderen.
- Chat mit `T`, Spielerliste und große Karte mit `Tab` (gedrückt halten).
- Über die veröffentlichte claude.ai-Seite geht kein Mehrspieler, weil der Browser dort keine Verbindungen ins LAN erlaubt. Dafür immer die Adresse des LAN-Servers öffnen.

## Steuerung (Standard, frei änderbar unter „Tastenbelegung“)

| Aktion | Taste |
|---|---|
| Gehen (zügig) | `W` `A` `S` `D` |
| Umsehen | Maus (oder Pfeiltasten) |
| Portal Cyan / Kiste werfen | Linksklick |
| Portal Pink | Rechtsklick |
| Springen | Leertaste |
| Ducken | Strg links oder `C` |
| Rennen | Shift links |
| Kiste aufheben/ablegen, Schalter, Leute ansprechen | `E` oder `F` |
| Eigene Portale schließen | `Q` |
| Launcher wegstecken / ziehen (Klicken zieht ihn automatisch) | `X` |
| Zurück zum Kontrollpunkt | `R` gedrückt halten |
| Ich-Ansicht / Schulteransicht | `V` |
| Figur von allen Seiten ansehen (Schulteransicht) | Mausrad-Taste oder `B` halten + Maus |
| Karte & Spielerliste | `Tab` gedrückt halten |
| Radio RIFT FM an/aus | `M` |
| Radio: nächster Song | `N` |
| Winken / Jubeln | `G` / `H` |
| Fotomodus (Klick = Foto, Mausrad = Zoom, `B` = um die eigene Figur herumgehen) | `P` |
| E-Scooter: aufsteigen/absteigen · Gas · Bremse · lenken · hüpfen | `E` · `W` · `S` · `A`/`D` · Leertaste |
| Handy in die Hand nehmen / weglegen (Apps mit der Maus, Mausrad scrollt; Linkshänder-Belegung: `Y`) | `J` |
| Zoomen (bis 5-fach); in der Ich-Ansicht ganz rauszoomen wechselt in die Schulteransicht, dort ganz reinzoomen zurück | Mausrad |
| Chat (Mehrspieler) | `T` oder Enter |
| Pause / Menü (in den Menüs: eine Ebene zurück, im Pausenmenü zurück ins Spiel) | `Esc` |

Vorlagen: **WASD**, **Linkshänder (IJKL)** und **Pfeiltasten**. Jede Aktion hat zwei Plätze, auch Maustasten (inkl. Mausrad-Klick und Seitentasten) sind belegbar. Unter „Einstellungen“: Mausempfindlichkeit, Y-Achse umkehren, Mausrad-Zoom umkehren, Sichtfeld, Kopfwippen, Grafikqualität und Lautstärken.

## Figur und Kleiderschrank

Beim ersten Start wählst du eine von **elf Figuren**: **Mara**, **Zoe**, **Lina**, **Nia**, **Jule** und **Sofia** oder **Leon**, **Finn**, **Kai**, **Malik** und **Jonas**. Jede Figur behält ihr Gesicht, ihre Frisur und ihren Hautton; beim Wechsel des Outfits passt das Spiel die Haut an Armen, Händen und Beinen automatisch an die gewählte Figur an. Dazu wählst du die **Haarfarbe** (Natur, Schwarz, Dunkelbraun, Braun, Kupfer, Blond, Platinblond, Grau, Pink, Blau, Lila, Grün) und unter **Farben** für **Oberteil, Unterteil und Schuhe getrennt** eine von 18 Farben oder „Original“; Falten und Muster des Stoffs bleiben dabei sichtbar. So sieht im Mehrspieler jeder anders aus; die Namen über den Köpfen leuchten zusätzlich in der Farbe des jeweiligen Spielers. Jede Figur hat ihren eigenen gespeicherten Look. Mit **✎** neben den Namen benennst du die gewählte Figur um (bis 16 Zeichen, „Standard“ holt den ursprünglichen Namen zurück). Der Kleiderschrank hat Reiter: Unter **Outfit** wählst du ein komplettes Outfit, unter **Oberteil**, **Unterteil** (Hose, Rock, Shorts) und **Schuhe** kombinierst du die Teile aus allen Outfits frei („Wie Oberteil“ nimmt wieder die passenden Teile). Bei den Frauen gibt es unter Schuhe außerdem **High Heels** (klassische schwarze Pumps), **Stiefeletten** (spitz, mit Pfennigabsatz), **Riemchen-Sandaletten**, **Stiefel mit Absatz** und **weiße Stiefel mit Absatz**; das sind die mitmodellierten Absatzschuhe aus den Figuren-Dateien, unverändert übernommen. Zu Rock, Kleid oder Shorts kommen die nackten Beine dabei aus einem Outfit, dessen Beine bis unter den Saum frei sind – die Naht liegt unter dem Stoff, es bleiben keine Sockenränder oder Striche an der Wade. Beim Kombinieren schneidet das Spiel die Teile an festen Höhen und nach der Farbe der Haut zu, und was vom Oberteil des Hosen-Outfits unter dem neuen Oberteil hervorschauen würde (Hemdsaum, Zierstreifen), wird in der Hosenfarbe gezeichnet: Enge Hosen und nackte Beine stecken im Stiefelschaft, weite Hosen fallen über die Stiefel, und wer zu Rock-mit-Stiefeln-Outfits flache Schuhe oder Heels wählt, bekommt nackte Waden im Hautton der Figur. Die Frauen haben **22 Outfits**, die Männer **24** (u. a. Freizeit, Lässig, Sommer, Wochenende, Gemütlich, City, Schick, Street, Herbst, Festival, Kleid bzw. Retro, Adrett, Hoodie, Strand – und als „Beruf & Sport“: Sport, Baustelle, Uniform, Business, Feuerwehr, Praxis, Rettungsdienst, Küche/Lieferdienst). Dazu kommen **Brille** (Sonnen-, Piloten-, Retro-Brille), **Kopf** (Mütze, Palmera-Cap, RIFT-FM-Kopfhörer, Strohhut, Fischerhut) und die **Lackierung des Portal-Launchers** (Weiß, Chrom, Gold, Neon, Carbon). Outfits mit eigenem Helm oder eigener Mütze lassen die Kopf-Auswahl weg. Später geht das jederzeit in der **Boutique** am Platz (pinke Markierung) oder über **Pause → Kleiderschrank**. Mit der Schulteransicht (`V`) siehst du deine Figur auch beim Spielen.

Die Figuren sind echte 3D-Menschen mit Skelett und Motion-Capture-Animationen (Stehen, Gehen, Laufen, Sprinten, Ducken). Beim Zielen dreht sich der Oberkörper mit, und beide Hände greifen per Gelenkberechnung an die Griffe des Portal-Launchers. In der Ich-Ansicht siehst du deine eigenen Arme und Ärmel.

Die **Boutique** ist ein Laden im Erdgeschoss des Hauses gegenüber vom Platz, gleich neben deiner Wohnung (pinkes Symbol auf der Karte): Schaufenster mit Schneiderpuppen, Schiebetür, Kleiderstangen, Regale, Schuhwand, Kasse und Umkleiden. Wer aufs Podest vor dem großen Spiegel tritt, öffnet den Kleiderschrank.

18 Extras sind am Anfang gesperrt:

- **6 Belohnungen** für die Aufgaben: Palmera-Cap, die Outfits Sport, Baustelle, Uniform und Business, und die RIFT-FM-Kopfhörer für die Koop-Aufgabe.
- **6 Belohnungen** für die Nebenaufgaben der Leute am Platz (siehe unten) und für alle 12 Geldbündel.
- **6 Outfit-Pakete** (pinke Geschenkkartons) sind in der Stadt versteckt, oft an Orten, die man nur mit Portalen erreicht. Eins davon liegt so, dass man es nur zu zweit erreicht. Die Pakete stehen nicht auf der Karte.

## Die Stadt

### Leute

- **Ansprechen:** Geh auf jemanden zu und drück `E`. Die Leute reden über dich, dein Outfit, deine erledigten Aufgaben und die Stadt, mit Sprechblase und Stimme. Die Stimmen sind vorab aufgenommene, natürlich klingende Sprachausgaben (je Sprache zwei Frauen- und zwei Männerstimmen, jede Person klingt etwas anders), die aus der Richtung der Person kommen. Abschalten unter Einstellungen → „Stimmen“.
- **Sie schauen dich an,** wenn du in der Nähe bist, und weichen aus oder drehen um, wenn du im Weg stehst. Rempeln mögen sie nicht.
- **Portale und Stunts:** Wer in der Nähe steht, staunt über neue Portale, Handyleute machen Fotos, und nach einem weiten Flug aus einem Portal jubeln alle.
- **Winken und Jubeln** (`G`, `H`): Die Leute winken zurück oder jubeln mit.
- **Mehr Leben:** Rund um viele Häuserblocks sind über 50 Passanten unterwegs, mit mehr verschiedenen Gesichtern und Kleidern (sechs weitere Rocketbox-Modelle).
- **Kinder:** Auf dem neuen **Spielplatz** im Park (Schaukel, Rutsche, Sandkasten, Wippe, Bank für die Eltern) spielen Mia und Ben Fangen, Noah buddelt im Sandkasten, Luna tobt mit; am Strand rennen Amira und Leo, Emma baut eine Sandburg. Sprich sie an, sie haben eigene Sprüche.
- **Flirten:** Spielst du eine der Frauen, sagt dir ab und zu jemand im Vorbeigehen ein nettes Kompliment.

### Portal-Netz

Auf über 30 Dächern stehen **türkise Relais** (Leuchtsignal oben drauf). Jedes hat drei Platten: eine erhöhte Platte zur Straße hin (von der anderen Straßenseite oder von einem Nachbardach aus zu treffen, mit Zoom leichter), eine **Bodenplatte auf dem Dach** zum Weiterspringen und eine Platte unten an der Fassade. Vor der erhöhten Platte steht ein Fanggitter an der Dachkante, durch das man hindurchschießen kann. So geht es von Dach zu Dach: Bodenplatte auf deinem Dach, das andere Portal aufs nächste Relais, reinspringen.

- **Dach-Rallye** (türkise Markierung **R**): sieben Relais der Reihe nach, so schnell wie möglich. Beliebig oft spielbar, die Bestzeit zählt. **So geht's:** Am Start (auf der Straße) ein Portal auf die helle Platte unten an der Fassade, dann ein paar Schritte zurück auf die andere Straßenseite und das andere Portal hoch auf die erhöhte Platte neben dem türkisen Licht; in die Fassadenplatte laufen, und du stehst auf dem Dach. Ab da: ein Portal auf die Bodenplatte hinter dem Relais-Kasten, das andere vom Rand der Bodenplatte aus auf die erhöhte Platte am nächsten Relais, dann in die Bodenplatte springen. **Leuchtende Rahmen** in deinen Portalfarben zeigen bei jedem Schritt genau die zwei Platten, und oben steht, was als Nächstes kommt. Wer runterfällt, fängt am Haus des nächsten Relais wieder auf der Straße an.
- **Dachkurier** (orange Markierung **P**): ein Paket vom Dach über dir drei Relais weiter bringen, in zweieinhalb Minuten. Das Ziel ist ein **grüner Ring mit Lichtsäule** auf dem Dach, von weitem zu sehen. Kisten kann man durch Portale tragen, aber mit dem Paket in den Händen gehen keine Portale: also Paket kurz abstellen (`E`), die zwei Portale setzen (Leuchtrahmen zeigen die Platten), Paket wieder aufheben und hineinspringen. Oben steht bei jedem Schritt, was zu tun ist.

In vielen **schmalen Gassen** zwischen den Häusern hängen zusätzliche Portalplatten (unten an der Wand oder hoch oben), damit man auch dort mit Portalen weiterkommt.

Über dem Hafen und dem Strand kreisen Möwen.

### Verkehr

Die Autos fahren auf einem Spurnetz und entscheiden an jeder Kreuzung neu: geradeaus, rechts oder links. Die Ampeln haben einen Versatz von Kreuzung zu Kreuzung, sodass nach Osten und Süden eine Grüne Welle entsteht. Linksabbieger warten in der Kreuzung auf eine Lücke im Gegenverkehr, niemand fährt in eine volle Kreuzung, und rechts abbiegen bei Rot ist nach dem Anhalten erlaubt (wie in den USA). An den Einmündungen in die Ringstraße am Stadtrand hat der Ring Vorfahrt (gelbes Blinklicht), die einmündende Straße hält an (rotes Blinklicht). Die Autos bremsen weich und fahren weich an, zeigen Bremslichter und blinken vor dem Abbiegen. Am Straßenrand parken Autos, an den Kreuzungen hängen grüne Straßenschilder.

Fußgänger gehen an den Ecken über den Zebrastreifen, wenn ihre Seite Rot für die Autos hat, und die Autos halten für sie an. Wie weit man die Leute sieht, hängt von der Grafikstufe ab.

### Handy: Navi und Hilfe

Die **Navi-App** wählt den Weg nach Fortbewegung: **zu Fuß** auch durch die schmalen Gassen zwischen den Häusern und quer über Plätze, mit dem **Roller** bevorzugt über Straßen, im **Auto** nur über Straßen. Unten steht, womit gerechnet wird (zu Fuß, Roller, Auto).

Die **Taschenlampe** im Handy leuchtet wirklich: Antippen nimmt das Handy in die rechte Hand, der Launcher kommt auf den Rücken, und das Licht fällt dahin, wo du hinschaust. Aus geht sie, wenn du die App nochmal antippst, schießt, den Launcher ziehst oder einsteigst.

In **UNDER** bringt dich „Zuhause“ dahin, wo du wohnst: Villa vor Penthouse vor der ersten Wohnung.

Die **Hilfe-App** zeigt oben die laufende Aufgabe mit dem aktuellen Hinweis und allen Schritten, darunter die offenen Aufgaben (antippen: Schritte und „Route dorthin“) und Hilfethemen von Steuerung bis Speichern. Das Suchfeld durchsucht Aufgaben und Themen, z. B. „Portal“, „Geld“ oder „Roller“.

**SUNNY Chat** ist eine Chat-App im Handy: Du schreibst eine Frage („Was soll ich als Nächstes machen?“, „Wo sind die Sonnenmünzen?“, „Wo finde ich Nele?“, „Wie kaufe ich ein Auto?“), und SUNNY antwortet aus deinem Spielstand und der Spielhilfe: laufende Aufgabe mit allen Schritten, nächste Hauptaufgabe mit Belohnung, offene Nebenaufgaben, Sammelstand, Geld, Kraft, Uhrzeit, Standort. Unter vielen Antworten stehen Knöpfe für Folgefragen oder „Route dorthin“. Das ist eine **simulierte KI**: Sie erkennt Stichwörter, läuft komplett im Spiel, braucht kein Internet und kostet nichts. Was sie nicht weiß, sagt sie, statt zu raten.

### Testfigur: Lina als MakeHuman-Modell

In der Boutique läuft eine **Test-Lina** zwischen Schaufenster und Kasse hin und her, gebaut mit MakeHuman (freie CC0-Teile), in schwarzen Stiletto-Stiefeletten aus dem freien MakeHuman-Schuhpaket (CC0, echte Pumps gibt es dort nicht) – zum Vergleich mit den heutigen Figuren. Sie bewegt sich mit den Bewegungen der bisherigen Figuren (Gehen, Stehen, Umschauen, Winken, wenn du in ihrer Nähe bist); das Spiel überträgt sie beim Laden auf ihr MakeHuman-Skelett. Das Schild „TEST“ steht im rechten Schaufenster. Vor der Boutique läuft außerdem ein **Test-Finn** (MakeHuman, T-Shirt, Jeans, Turnschuhe) auf dem Gehweg hin und her. Das ist der erste Schritt des Umbaus auf MakeHuman.

**Neue Figuren (Beta):** Standard sind die bisherigen Figuren. In den Einstellungen schaltet „Neue Figuren (MakeHuman, Beta)“ für alle elf Figuren die MakeHuman-Version als Spielfigur ein (wer die Beta vor Version 2026-12-29.4 an hatte, bekommt sie einmal ausgeschaltet). Im Kleiderschrank stellst du die Kleidung dann frei zusammen: **Oberteil** (Frauen: V-Top, Trägertop, Crop-Top, Top mit Puffärmeln, Neckholder-Top, Bandeau-Top, Stehkragen-Crop-Top, Knotenbluse, Spaghetti-Top, Korsage – oder ein **Kleid**: Neckholderkleid, Kleines Schwarzes, Leo-Kleid, Kostüm, Zebrakleid, schulterfreies Rüschenkleid; Männer: T-Shirt, Tanktop, Poloshirt, Strickpulli), **Unterteil** (Frauen: Skinny-Jeans, Jeans-Shorts, Karo-Minirock, Stufen-Minirock, langer Rock, Leggings, Schlagjeans; Männer: Jeans klassisch, Jeans gerade, Cargohose, Stoffhose) und **Schuhe** (Frauen: Absatz-Stiefeletten, hohe Absatzstiefel, Kniestiefel, Stiletto-Stiefeletten, Pumps, Ballerinas, Keilabsatz-Overknees, Overknee-Stiefel, weiße Stiefeletten; Männer: Turnschuhe, Bikerboots). Unter „Outfit“ gibt es fertige Kombinationen. Die Frauen haben eine schlanke, sportliche Figur, die Kleidung ist darauf angepasst; die Augenhöhe in der Ich-Ansicht richtet sich nach Größe und Absatz der Figur. Der Körper und innen liegende Kleidung werden unter jedem Teil ausgeblendet, Absätze heben die Figur an. Unter „Körper“ stellst du mit Reglern Oberweite, Hüfte und Po (Frauen) bzw. die Muskeln (Männer) ein, die Kleidung passt sich an. Unter „Haare“ wählst du Frisur und Haarfarbe (Frauen: lang, Pferdeschwanz, Zopf, Bob seitlich, kurzer Bob, Locken, lange Wellen, lang gestuft, sehr lang, Lockenmähne, schulterlang wellig, Bob mit Pony, langer Zopf, Flechtzopf, Flechtdutt; Männer: kurz, mittellang, Seitenscheitel, sehr kurz, zurückgekämmt, Tolle, Pferdeschwanz; „Natur“ ist die eigene Haarfarbe der Figur; die Haare schwingen beim Laufen, Anhalten und Drehen nach), unter „Brille“ die Brille, unter „Farben“ bekommt jedes Teil seine eigene Farbe, „Zufall“ würfelt alles aus. Zielen, Launcher-Griff, Ich-Ansicht, Laufen und das Sofa funktionieren; Hüte gibt es bei den Beta-Figuren noch nicht. Enge Hosen stecken in Stiefeln, Hosenbünde verschwinden unter dem Oberteil. Die Gesichter sind MakeHuman-Gesichter und sehen den bisherigen Figuren nur ähnlich (Hautton, Frisur, Haarfarbe); Lina ist der alten Lina nachempfunden (honigblond, graugrüne Augen, helle Brauen).

### E-Scooter

An neun orangen **Sungate-Ride**-Stationen stehen E-Scooter zum kostenlosen Ausleihen (Scooter-Symbol auf der Karte): am Platz, am Hotel, an der Baustelle, an der Sendezentrale, am Hafen, an der Strandbar, auf Sunset Point, am Portal-Übungsplatz und im Palmera Valley. Scooter anschauen und `E` drücken. `W` gibt Gas (bis gut 39 km/h), `S` bremst und fährt rückwärts, `A`/`D` lenken, die Leertaste lässt dich hüpfen, `E` steigt wieder ab. Unten in der Mitte zeigt ein Tacho die Geschwindigkeit.

**Eigener Roller:** In der Handy-App **„Mein Roller“** kannst du den **Palmera Glide** kaufen (1.500 $): doppelte Reichweite, **Farbe frei wählbar** (Rahmen und Akzente je 12 Farben, in der App). **Laden:** an einer Roller-Station abstellen – er steckt sich neben der Reihe selbst an, das Display am Lenker blinkt grün, die App zeigt Station, Akku und „voll in …“, und ist er voll, kommt eine Meldung; zum Abholen einfach wieder aufsteigen. Oder **mit nach Hause nehmen:** Steht er beim Reingehen (Wohnung, Penthouse, Büro, Villa) neben dir, kommt er mit rein und lädt dort; `E` am Roller nimmt ihn beim Rausgehen wieder mit. **Position** zeigt ihn auf einer kleinen Karte mit Ort (Straße, Station, zu Hause, Valley); „Herholen“ holt ihn zu dir, „Route“ zeigt den Weg dorthin – auch ins Palmera Valley und über die Zufahrten; auf der Karte ist er ein goldener Punkt.

**Durch Portale fahren:** Der Schwung bleibt erhalten, und die Fahrtrichtung dreht sich mit dem Portal. Fahr in ein Wandportal, und du kommst mit derselben Geschwindigkeit aus dem anderen heraus. Auf dem **Portal-Übungsplatz** (Parkplatz südöstlich vom Platz) gibt es zwei Fahrgassen mit Portalwänden an beiden Enden: Cyan auf die Ostwand der oberen Gasse, Pink auf die Westwand der unteren, und du fährst im Kreis durch die Wände.

Wer mit voller Fahrt frontal gegen etwas fährt, fällt herunter; Autos werfen einen ebenfalls vom Scooter. Abgestellte Scooter bleiben stehen, wo du sie lässt. Steht einer länger weit weg von seiner Station, holt der Verleih ihn nach einer Weile zurück. Beim Fahren steckt der Launcher auf dem Rücken, beide Hände sind am Lenker. Der **Akku** (Anzeige unter dem Tacho und am Lenker-Display) ist nicht immer voll und bei Vollgas nach gut einer Minute leer: unter 15 % ist das Tempo gedrosselt, bei 0 % geht nur noch Anschieben mit dem Fuß. Leer gefahrene Scooter holt der Verleih bald ab; an den Stationen laden sie langsam wieder auf. Im Mehrspieler sehen die anderen, wenn du Scooter fährst.

### Sonnenmünzen und versteckte Portalplatten

Auf acht Dächern in der Stadt liegt je eine goldene **Sonnenmünze**. Hinkommen kann man nur mit Portalen: Auf diesen Dächern steht ein Dachaufbau mit einer Portalplatte, die zur Straße zeigt. Am besten sieht man sie von der gegenüberliegenden Straßenseite, mit dem Mausrad-Zoom wird es leichter. Unten an der Fassade desselben Hauses ist eine zweite Platte. Alle acht Münzen bringen 5.000 $ und eine Trophäe; der Stand steht im Handy.

**Tipp: der Palmera Tower.** Im Park am Ostende des Strands steht der höchste Turm der Stadt (100 m, auf der Karte als Turm-Symbol). Der Aufzug am Eingang (`E`) bringt dich auf die Aussichtsplattform, von dort siehst du die ganze Stadt. Die beiden **Ferngläser** (`E`) zoomen heran und lassen über allen noch fehlenden Münzen 5 Minuten lang goldene Lichtsäulen leuchten. Ab dann stehen die Münzen auch dauerhaft als Symbol auf der Karte.

Nach dem **Hafensprung** bringt einen kein Boot mehr zurück: Auf dem Pier liegt eine Bodenplatte, und an der Kaimauer neben dem gelben Gerüst steht eine Wandplatte, die man vom Pier aus mit Zoom gut findet. Wer nicht weiterkommt, hält `R`.

### Sunset Point (neuer Stadtteil)

Hinter dem Strand geht es jetzt weiter: Die alte Ostmauer ist im Süden offen, und eine **Halbinsel** mit geschwungener Küste schließt an, ganz ohne Schachbrett. Eine **Promenade** mit Laternen, Palmen und Bänken führt am Wasser entlang um die Halbinsel. Im Norden stehen **vier moderne Villen** mit Pools und Sonnenliegen, in der Mitte liegt ein Palmenpark, an der Spitze der Platz **Sunset Point** mit Brunnen und einem **Riesenrad**, das sich dreht und nachts mit einem Lichterkranz leuchtet. In der Bucht schaukeln Segelyachten. Wer über die Küste hinausläuft, landet im Wasser. Die Karte zeigt den neuen Stadtteil mit.

### Freizeit am Strand

- **Sunset Shack:** Strandbar am Anfang des Strands (östlich vom Hafen). Am **Retro-Automaten** läuft **SUN BREAKER** (Steine abräumen, Maus oder ←/→, Klick oder Leertaste zum Aufschlag, Esc oder `E` beendet). Der Rekord wird gespeichert.
- **Portal-Korb:** Korb am Strand, Start auf dem gelben Kreis davor (`E`). 60 Sekunden, Ball aufheben, ungefähr auf den Korb schauen und mit Linksklick werfen: Vor dem Korb (bis 14 m) zielt der Wurf von selbst, eine gepunktete Bahn zeigt, wohin er fliegt – je genauer du hinschaust, desto sicherer der Treffer. Nach jedem Wurf kommt der Ball von allein zu dir zurück. Ein Korb zählt 2 Punkte, ein Wurf durch ein Portal 3.
- **Hunde:** Vier Hunde sind unterwegs: **Bello** (Golden Retriever) läuft die Parkwege ab, **Luna** (Labrador) tobt mit den Kindern auf dem Spielplatz, **Rocky** (Schäferhund) läuft am Wasser entlang, und **Kalle** (Terrier) döst am Platz neben der Bank. Sie schauen dich an, wedeln, wenn du näher kommst, und bellen, wenn neben ihnen ein Portal aufgeht. Mit `E` streicheln; wer alle vier gestreichelt hat, ist **Hundefreund** (400 $).
- **Strandleben:** Liegestühle unter den Sonnenschirmen mit Leuten drauf, Handtücher im Sand, Rettungsturm bei Jo, Surfbretter an der Strandbar, Sandburg, Wasserball, Strandusche, Muscheln und Seesterne am Wassersaum; im Park ein Picknicktisch.
- **Vögel:** Auf dem **Ententeich** im Park (Westteil) schwimmen Enten mit vier Küken, auf dem Platz picken **Tauben** (komm zu nah oder renn vorbei, dann fliegen sie auf und landen woanders), am Strand und an der Hafenpromenade stehen **Möwen**, weitere kreisen über dem Wasser und rufen.
- **Angeln:** an der Kaimauer an der Promenade (Schild „Angeln“). `E` wirft die Angel aus, beim Biss schnell nochmal `E`. Acht Fänge fürs Fangbuch, darunter ein paar Überraschungen; jeder neue Fang bringt 100 $.

### Sungate-Testzentrum

Auf der Baustelle wächst mit jeder erledigten Hauptaufgabe das neue **Sungate-Testzentrum**: erst Fundament und Kran, dann Stockwerk um Stockwerk, Glasfassade und Logo. Nach allen fünf Hauptaufgaben ist es fertig, SUNNY lädt dich ein, und das Tor im Südzaun der Baustelle geht auf. Drinnen warten sechs klassische Portal-Testkammern:

1. **Erste Schritte:** Würfel durch die Portale tragen und auf den Knopf hinter dem Zaun stellen (durch den Zaun kann man schießen).
2. **Schwung:** vom hohen Sims ins Bodenportal springen und aus der Wand über das Limonadenbecken fliegen.
3. **Kombination:** den Würfel hinter dem blauen Störfeld mit Portalen herausholen und auf den Knopf oben auf der Galerie bringen.
4. **Countdown:** Der Schalter öffnet die Tür hinter dem Zaun nur für 8 Sekunden – erst beide Portale setzen, dann drücken und durch.
5. **Umlenkung:** Den Laser aus der Westwand mit zwei Portalen auf den Empfänger hoch an der Südwand lenken (der Strahl ist harmlos).
6. **Katapult:** Die Katapultplatte wirft dich auf die Ostwand; mit einem Portal dort und einem oben am Sims landest du am Ausgang.

Wer die ersten drei schafft, bekommt einen **echten Kuchen** fürs Trophäenregal und die **Sungate-Lackierung** für den Portal-Launcher; die Kammern 4 bis 6 bringen weiteres Geld und je einen Pokal. An jedem Kammerstart kann man das Testzentrum über `E` verlassen; beim nächsten Besuch geht es mit der nächsten offenen Kammer weiter.

### Zuhause, Penthouse und Nacht

Gegenüber vom Platz (Südseite der Straße, grünes Haus-Symbol auf der Karte) liegt deine **Wohnung** mit Bett, Sofa, Küche, Kleiderschrank, einem echten **Spiegel**, einer **Fotowand** mit deinen Fotos aus dem Album, einem **Trophäenregal** (Pokale für erledigte Aufgaben und Nebenaufgaben, gefundene Geldbündel) und einem Radio. Aufs **Sofa** setzt du dich mit `E` (auch im Penthouse und in der Villa): Die Kamera geht in die Außenansicht, Frauen schlagen die Beine übereinander, Männer lehnen sich breitbeinig zurück, einen Arm auf der Lehne; `E`, Springen oder Losgehen lässt dich aufstehen. Mit dem verdienten Geld kannst du das **Penthouse** kaufen (150.000 $, Eingang nördlich vom Hotel oder in der Immobilien-App): riesige Fensterfront mit echtem Blick über die Stadt bis zum Meer (live gezeichnet, verschiebt sich beim Herumgehen wie durch echtes Glas), großer Wandspiegel, großer Fernseher, offene Küche an der Ostwand mit Kochinsel, ein **Bad** mit Dusche (`E` duscht, bringt 10–14 % Kraft, ein Espresso genauso) und Spiegel überm Waschbecken und eine Treppe hoch zur **Dachterrasse** oben auf dem 40-m-Turm (Holzdeck, Liegen, Whirlpool, Grill, Lichterkette, Sonnenschirm; auf der Liege kann man ein Nickerchen machen – scheint die Sonne, erst den Schirm aufstellen; abends und nachts schläft man dort nur 4 Stunden, Kraft +55, und vorher in die Wetter-App schauen; über den Dachausstieg geht es zurück ins Penthouse). Mitten auf der Terrasse steht eine 22 m hohe **Portalsäule** mit Platten auf allen vier Seiten: die oberen sieht man von weitem über die Dächer (von Süden und Osten am besten, von Norden und Westen nur von wenigen Stellen aus), die unteren dienen zum Hineinlaufen; unten am Turm hängen dazu Fassadenplatten. So kommt jeder mit Portalen aufs Dach, ins Penthouse aber nur, wer es gekauft hat. Wem Penthouse oder Villa gehört, der kann die alte **Wohnung verkaufen** (35.000 $, Schild neben der Wohnungstür, zweimal `E`, oder in der Immobilien-App) oder sie für 20.000 $ **zum Büro umbauen**: Dann zieht ein Start-up ein und zahlt jeden Morgen um 6 Uhr 450 $ Miete; verkauft man das Büro später, bringt es 12.000 $ mehr. Alles wird mit `E` bedient. Die **Uhr** (oben rechts und im Handy) läuft durch den ganzen Tag, ein Spieltag dauert 72 Minuten: heller **Tag** mit blauem Himmel (etwa 8:30 bis 17 Uhr), goldenes **Abendlicht** (auch frühmorgens) und **Nacht** (22 bis 5 Uhr) mit Sternen, Mond, Lichtkegeln der Laternen und viel mehr erleuchteten Fenstern. Im **Bett** schläfst du von 20 bis 3 Uhr bis 10 Uhr morgens; von 3 bis 15 Uhr gibt es ein Nickerchen von 2 Stunden; zwischen 15 und 20 Uhr bist du nicht müde. Die Nacht füllt die Kraft ganz auf, ein Nickerchen bringt nur +35. Neben der Tür ist ein **Lichtschalter**, in der Küche eine **Espressomaschine** (+25 % Kraft), dazu ein **Fernseher** mit vier Sendern (SUNNY TV, Palmera-Wetter, Portal-Küche, RIFT FM; `E` schaltet weiter). Am Spiegel gibt es **„Vor dem Spiegel posen“**: mit der Maus oder `A`/`D` drehen, neun Posen, darunter Modelposen wie Hand an der Hüfte, Schulterblick oder Arme verschränkt (Knöpfe oder `1`–`9`), Leertaste macht ein Spiegel-Selfie fürs Fotoalbum: Die Figur hält das Handy hoch, und das Foto entsteht aus Sicht des Handys in den Spiegel (Hochformat). Welches Foto an welchem Platz der **Fotowand** hängt, wählst du im Handy (Foto-App, Foto antippen, Platz wählen): In der Wohnung hat die Wand 6 Rahmen, im Penthouse 8; belegte Plätze zeigen ihr Foto als kleines Bild, der Platz des gerade geöffneten Fotos ist hervorgehoben. Wer mit einem Spielstand weiterspielt, startet in der Wohnung, mit gekauftem Penthouse im Penthouse. In Gebäuden schaltet die Kamera automatisch in die Ich-Ansicht (abschaltbar mit „Kamera wechselt automatisch“; mit dem Mausrad kannst du drinnen trotzdem in die Schulteransicht herauszoomen). Während einer Aufgabe bleibt die Tür zu.

Im Penthouse und in der Villa dauert **Duschen** etwa zehn Sekunden: Die Kamera schaut von außen auf die Milchglas-Kabine, man sieht nur einen verschwommenen Umriss, dazu Wasser und Dampf. Danach gibt es 10 bis 14 % Kraft.

### Immobilien und die Villa im Valley

Die **Immobilien-App** im Handy zeigt Wohnung, Penthouse und Villa mit Preis, Stand und Knöpfen zum Kaufen, Verkaufen und Umbauen (sowie eine Route zur Villa). Die **Casa Palmera** im Westen des Palmera Valley kostet 240.000 $ (an der Haustür oder in der App kaufen; vorher steht ein „Zu verkaufen“-Schild an der Zufahrt). Drinnen: großes Wohnzimmer mit Fensterfront ins Tal, Küche, Bett, Kleiderschrank, Spiegel, Fotowand, Fernseher und Bad mit Dusche. Ausbauten, alle in der App:

- **Pool** (38.000 $) vor der Terrasse; „Eine Runde schwimmen“ gibt 14–19 % Kraft.
- **Solaranlage** (24.000 $) auf dem Dach: Das E-Auto lädt tagsüber (7–19 Uhr) gratis, und jeden Morgen gibt es 90 $ Einspeisevergütung.
- **Wallbox** (2.800 $) neben dem Carport: Das E-Auto ist in etwa einer Spielstunde voll statt in sechs an der Haussteckdose.
- **E-Auto Volta One** (52.000 $, erfundene Marke): steht unter dem Carport, `E` steigt ein. Der Akku reicht für etwa 3 km; leer geht es nur noch im Kriechgang. Laden nur am Carport der Villa; Netzstrom kostet 1 $ je Prozent. Unten in der Mitte zeigt eine Anzeige den Akkustand.

### Luftschiff und Feuerwerk

Über Stadt und Bucht kreist das **SUNNY-Luftschiff** (nachts leuchtet die Hülle). Jede Nacht von **22 bis 23 Uhr** gibt es ein **Feuerwerk** über der Bucht, am schönsten vom Strand oder von der Aussichtsplattform des Palmera Tower.

### Sungate Labs und SUNNY

Der Portal-Launcher stammt von **Sungate Labs**, der (frei erfundenen) Portalforschung von Palmera Bay. In der Stadt hängen ihre Werbetafeln, an den Bushaltestellen Plakate, und an der Baustelle entsteht ihr neues Testzentrum. Am Platz, vor dem Hotel und am Hafen stehen Info-Säulen mit **SUNNY**, der gut gelaunten Labor-KI. Sie spricht dich an, wenn du vorbeikommst, meldet sich ab und zu über den Launcher und lobt dich nach jeder Aufgabe. Ihre Sprüche nehmen „gewisse andere Labore“ auf die Schippe: Bei Sungate ist der Kuchen echt, es gibt keine Geschütztürme, und alle Testpersonen kommen pünktlich zum Abendessen nach Hause. SUNNYs Sätze stehen oben im Bild auch als Text.

### Nebenaufgaben

Leute in der ganzen Stadt haben ein gelbes **!** über dem Kopf (auch auf der Karte). Ansprechen, und los geht's:

| Wer | Aufgabe | Belohnung |
|---|---|---|
| **Kenji** (Hafenpromenade) | **Fotosafari:** vier Motive in der Stadt mit dem Fotomodus fotografieren | Strohhut |
| **DJ Ray** (Park, am Spielplatz) | **Mixtape:** drei Kassetten auf der Baustelle, auf dem Hafengerüst und im Park finden | Launcher in Neon, danach läuft das Radio |
| **Mo** (Oststrand) | **Strandlauf:** elf Ringe am Strand entlang, am Leuchtturm vorbei und zurück zur Strandbar, Medaillen nach Zeit, beliebig oft wiederholbar | Launcher in Chrom, unter 22 s Gold |
| **Frau Weber** / Mrs. Weber (vor dem Hotel Palmera) | **Bruchlandung:** ihre Drohne vom Hoteldach holen | Fischerhut |
| **Herr Huber** / Mr. Huber (Park, am Ententeich) | **Zwergenjagd:** fünf Gartenzwerge finden – in den Büschen (Südwestecke), auf dem Spielplatz (Sandkasten), auf dem Stein am Ententeich, am Parkeingang und einer oben auf einem Relais-Dach | 2.200 $ |
| **Jo** (Oststrand, Rettungsschwimmerin) | **Eis-Lieferung:** drei Eis von der Strandbar zu den Leuten auf den Liegestühlen bringen, jedes Eis schmilzt nach 25 Sekunden, beliebig oft wiederholbar | 1.800 $ |
| **Sabine** (Park, Bank am Spielplatz) | **Ball auf dem Dach:** Mias Ball liegt auf dem Dach mit dem Relais; mit den Relais-Portalen hoch, Ball holen, zurückbringen, beliebig oft wiederholbar | 1.600 $ |
| **Oma Gerda** / Granny Gerda (Park, Bank am Ententeich) | **Enten füttern:** eine Tüte Entenfutter am Kiosk FIZZ! am Platz holen (5 $) und am Ufer die Enten füttern, beliebig oft wiederholbar | 900 $ |
| **Kim** (Park, Südrand) | **Parkrunde:** zehn Ringe rund um den Park, am Burger Bro's und am Ententeich vorbei; Kims Rekord sind 23 Sekunden, beliebig oft wiederholbar |
| **Nele** (Strand, Ostende) | **Strandputz:** sechs Teile Müll (Flaschen, Dosen, Tüten) einsammeln und in die grüne Tonne neben ihr werfen |
| **Bauer Toni** (Palmera Valley, am Weidetor) | **Das Ausreißer-Schaf:** Wolke grast hinter dem Weinberg; geh zu ihr, dann läuft sie dir nach – führ sie durchs Tor zurück auf die Weide (nicht zu schnell, sonst bleibt sie stehen) |
| **Emil** (Park, am Spielplatz) | **Verstecken:** Lotta, Paul und Ella haben sich im Park versteckt – in 2 Minuten alle finden; der Text sagt „kalt“, „warm“ oder „heiß“ |

Wer alle 12 Geldbündel findet, bekommt den Launcher in **Carbon**.

### Fotomodus und Album

`P` blendet alles aus, mit dem Mausrad zoomst du, ein Klick macht das Foto. Die letzten 12 Fotos liegen im **Pause-Menü → Fotoalbum** und in der **Fotos**-App auf dem Handy; ein Klick lädt ein Foto als JPG herunter (auf dem Handy: Foto antippen, dann „Speichern“). Dort gibt es auch „Groß“ (Foto bildschirmfüllend, Klick oder `Esc` schließt) und „Löschen“ (zweimal tippen; das Foto verschwindet auch von der Fotowand). Der **Schrittzähler** legt die Zählung jeden Morgen um 6 Uhr Spielzeit selbst ins Archiv.

### Ton

Die meisten Geräusche sind echte Aufnahmen: Schritte klingen je nach Untergrund anders (Stein, Gras, Metall, Holz), die Stadt rauscht, am Platz hört man Leute und Vögel, am Hafen Wellen und Möwen, oben auf den Dächern den Wind. Autos kommen mit 3D-Ton und Dopplereffekt vorbei, und überall liegt ein leichter Stadthall. Das Radio RIFT FM spielt vier echte Songs (`N` springt weiter), der DJ sagt zwischendurch etwas an, ab und zu läuft Werbung von Sungate Labs. Selbst erzeugt (synthetisch, keine Aufnahmen) sind das Bellen der Hunde, die Laute von Enten, Tauben, Möwen, Schafen und Kühen sowie Brandung am Strand, Wind auf Dächern und im Tal und nachts das Grillenzirpen im Park und im Valley.

### Burger Bro's

Die Imbisskette **Burger Bro's** hat vier Filialen, über die Stadt verteilt: am Park (Neon Street), zwei an der Flamingo Street im Norden (West und Ost) und am Strand (Bayfront Avenue). Auf der Karte haben sie ein Burger-Symbol, und die **Burger-Bro's-App** im Handy ist ein Filialfinder: Sie zeigt die Entfernung über die Straßen, und „Route“ schickt dich mit dem Navi hin. Man kann hineingehen: Theke mit Kassen, leuchtende Menütafeln, Bestell-Terminals, Getränkeautomat, Küche mit Fritteusen und Grill, Sitzplätze und ein Mitarbeiter hinter der Theke. Kaufen kann man nichts – Terminals, Automat und Personal haben nur Sprüche. Lieferwagen mit Logo fahren im Verkehr mit, und **Bestell-Flyer** liegen in den Filialen, in deiner Wohnung, im Penthouse und sogar in der Bank (anschauen und `E`). Dazu steht an der Hafenpromenade (Westteil, am Meer) der kleine **Bro's Truck**: ein Imbisswagen auf einem Holzdeck mit offener Klappe, zwei Tischen und Gästen. In allen Läden sitzen jetzt Leute an den Tischen.

### Palmera Valley

Durch das Tor in der Nordmauer (am Ende der Neon Street) geht es ins **Palmera Valley**, ein Tal mit echten Hügeln. Die **Valley Road** schlängelt sich vom Platz am Taleingang (Burger Bro's, Scooter-Station) hinauf bis zum See mit Aussichtspunkt und Fernglas. Am Hang stehen Villen mit Pool, ein Weinberg, ein Funkmast und der große **PALMERA-VALLEY**-Schriftzug, den man auch aus der Stadt sieht. Zu steile Hänge kommt man nicht hoch.

Am Taleingang, am Wiesenhang östlich neben dem Platz, liegt eine **Weide** mit Schafen und Kühen: Holzzaun mit offenem Tor, Unterstand, Tränke und Heuballen. Die Tiere grasen, ziehen langsam umher, gehen dir aus dem Weg und rufen ab und zu „Mäh“ und „Muh“. Das Tal ist mediterran bepflanzt: Pinien mit breitem Schirm an den Hängen, Olivenhaine unten, eine Zypressen-Allee entlang der Straße, Weinreben in Reihen; das Gras hat trockene und saftige Flecken, neben der Straße liegt ein Schotterbankett. Die Valley Road liegt überall eben auf dem Gelände; dazu kamen die **Seerunde** um den See, Einfahrten zu den Villen, ein **Wendeplatz** am Straßenende mit Bootssteg und Ruderbooten, Leitplanken an steilen Kanten, Felsen und Wildblumen.

Vier Nebenaufgaben gibt es dort (Auftraggeber am Platz, auf der Karte mit „!“):
- **Bergrennen** (Tina, bei den Scootern): durch alle Ringe die Valley Road hinauf, Gold unter 56 Sekunden (einmalig 3.000 $ Bonus), beliebig oft wiederholbar.
- **Shake-Express** (Earl, vor Burger Bro's): drei Milchshakes zu den markierten Villen, bevor die Zeit abläuft.
- **Weinlese** (Rosa, am Weinberg): sechs Kisten zwischen den Reben und eine weiter oben am Hang einsammeln und zurückbringen.
- **Licht an!** (Herr Brandt): drei Sicherungen einschalten, zwei an den Pfosten vom Schriftzug, eine oben auf dem Funkmast (nur mit Portalen: Platte am Mastsockel und Platte an der Hütte oben; der Boden vor der Sockelplatte ist eben, damit sie ganz frei liegt). Danach leuchtet der Schriftzug.

### Jobs: Auftragsbörse „Palmera Jobs“

Der Laptop in Wohnung, Penthouse oder Villa und der Rechner am eigenen Schreibtisch im Büro öffnen mit `E` die Auftragsbörse. Es gibt immer drei Angebote, alle zwei Spielstunden neue:

- **Kurierfahrt:** Paket abholen (gelbe Markierung) und mit Zeitlimit zustellen. Express-Fahrten sind knapper und zahlen mehr.
- **Fahrzeugüberführung:** Der Wagen steht am Straßenrand. Einsteigen, zum Ziel fahren und an der Markierung halten.
- **Detektiv-Auftrag (Coral-Versicherung):** Eine krankgeschriebene Person mit „Rückenleiden“ ist laut Hinweis gerade aktiv. Mit der Handy-Kamera fotografieren, während sie sich bewegt, und mindestens 7 m Abstand halten, sonst bemerkt sie dich.

Bezahlt wird sofort. Wer den Auftrag annimmt, während er drinnen ist, steht danach direkt vor der Tür. Alle Firmen, Personen und Fälle sind frei erfunden.

### Autos und UNDER

Steht oder rollt ein Auto aus dem Verkehr neben dir, übernimmst du es mit `E` (der Fahrer schimpft). Gefahren wird mit `W`/`S`/`A`/`D`, `E` hält an und lässt dich aussteigen; der Wagen bleibt stehen, und du kannst ihn wieder nehmen. Nimmst du ein anderes Auto, verschwindet das alte. Die Handy-App **UNDER** ist der Fahrdienst: Ziel antippen, nach ein paar Sekunden holt dich ein Wagen ab und bringt dich hin Der Wagen hält am Rand der nächsten Straße, mit `E` steigst du ein. Am Ziel steigst du am Straßenrand aus, und der Wagen fährt auf seiner Spur weiter. Die erste Fahrt ist gratis, danach kostet jede ein paar Dollar (ohne genug Geld keine Fahrt). Während einer Aufgabe nimmt UNDER keine Fahrten an.

**Delgado Motors** (frei erfunden) ist ein Gebrauchtwagenhändler am Westende des Hafens, Ecke Bayfront Avenue (gelbes Autosymbol auf der Karte). Sieben Wagen stehen mit Preisschild in der Reihe, von 8.900 $ bis 46.000 $. `E` an einem Wagen zeigt Preis, Baujahr und km, nochmal `E` kauft ihn. Der Wagen gehört dir dauerhaft und bleibt dort stehen, wo du aussteigst (rotes Autosymbol). Kaufst du einen anderen, nimmt Verkäufer Rico deinen für 55 % des Kaufpreises in Zahlung; verkaufen kannst du ihn ihm auch. Die Handy-App **Mein Auto** zeigt, wo er steht, führt dich hin oder lässt ihn für 80 $ an die nächste Straße bringen.

**Als UNDER-Fahrer Geld verdienen:** Im eigenen Auto (oder im Volta One der Villa) sitzen, Handy → UNDER → „Online gehen“. Eine Anfrage nennt Fahrgast, Straße und Fahrpreis, das Navi führt hin. Neben der Person anhalten, sie steigt ein; dann zum Ziel fahren und dort halten. Bezahlt wird nach Strecke, flotte Fahrten bringen Trinkgeld, ★-Premium-Fahrten zahlen mehr. Steigst du während einer Fahrt aus, geht der Fahrgast nach 30 Sekunden – ohne zu zahlen. UNDER ist frei erfunden, kein echter Fahrdienst.

### Kraft-Pegel

Links über der Karte zeigt ein Balken mit Blitz deine **Kraft** (Idee von Linus). Sprinten und Springen kosten Kraft, normales Gehen nur ganz wenig. Bei 0 % geht nur noch Gehen – kein Sprinten, kein Springen. Auftanken: bei **Burger Bro's** (Bestell-Terminal: Bro-Menü 9 $, Getränkeautomat: Rift-Cola 3 $, oder Puck-Nuggets an der Theke für 9 $) oder **zu Hause** (Snack aus dem Kühlschrank oder schlafen). In Aufgaben bleibt immer ein Rest von 15 %, damit man nicht mitten im Parcours festsitzt. Unter „Einstellungen“ lässt sich der Kraft-Pegel abschalten.

### Trailer

Ein 38-Sekunden-Trailer aus echten Spielszenen liegt unter https://cappy0815.github.io/riftcity/download/RiftCity-Trailer.mp4 (Musik: „Cyber Runner“ von ansimuz, CC0, OpenGameArt.org – derselbe Titel wie im Spielradio).

### Leistung

Das Spiel passt die Grafik selbst an, ohne gleich die Auflösung zu senken: Bleibt die Bildrate länger unter etwa 45 fps, schaltet es zuerst die Umgebungsverdeckung (weiche Schatten in Ecken) ab, dann den Glüheffekt, und erst danach rendert es mit etwas weniger Pixeln (höchstens auf 85 %). Läuft es wieder flüssig, kommt alles zurück. Auf Bildschirmen mit Windows-Skalierung (125 % oder 150 %) probiert „Mittel“ einmal die volle Bildschirmauflösung, wenn die Grafikkarte länger locker mitkommt, und bleibt dabei, solange es flüssig läuft. Gras und Büsche werden in der Ferne ausgeblendet, die Bäume im Valley ab etwa 90 m vereinfacht gezeichnet, Schatten werden in einem Umkreis von 55 m berechnet. Ruckelt es trotzdem, hilft die Grafikstufe „niedrig“ oder „mittel“ in den Einstellungen. Auf Laptops mit zwei Grafikchips lohnt sich in Windows unter *Einstellungen → System → Anzeige → Grafik* für Chrome bzw. die Rift-City-EXE „Hohe Leistung“.

### Geld ausgeben

- **Karussell** mitten im Park (Kreuzung der Wege): 3 $ pro Fahrt, gut 20 Sekunden; `E` oder Springen steigt ab.
- **Werfer-Akku:** Jedes Portal kostet 1 % (Anzeige neben „Portal-Launcher“ oben rechts). Ist der Akku leer, geht der Werfer in den **Sparmodus** – Portale gehen weiter, nur höchstens eins alle 1,2 Sekunden. Laden: an der weißen **SUNNY-Ladesäule** jeder Roller-Station (15 $, sofort voll) oder kostenlos über Nacht im Bett.
- **Kühlschrank:** sechs Snacks (je +20 % Kraft). Ist er leer, bestellst du Lebensmittel für 20 $; der Lieferdienst klingelt nach etwa 25 Sekunden.
- **Fotowand:** Jedes neue Bild an der Wand ist ein Abzug für 5 $ (Umhängen ist kostenlos).
- Dazu Burger Bro's, UNDER und der eigene Roller.

### Launcher und Leute

Mit `X` steckst du den Portal-Launcher weg (er hängt dann auf dem Rücken); ein Klick zum Schießen holt ihn automatisch wieder. Solange du ihn in der Hand hast, fragen dich Leute in der Nähe ständig, was das für ein Ding ist. Sprechblasen erscheinen knapp über dem Kopf und bleiben immer im Bild. Das Stimmengewirr auf dem Platz ist nur so laut, wie dort auch Leute stehen.

### Stimmen

Passanten sprechen mit eigenen Aufnahmen (Piper). Hat der Browser **natürliche Online-Stimmen** (z. B. Microsoft Edge: „… Online (Natural)“), nutzen die Passanten diese – abschaltbar unter „Einstellungen“, dort steht auch, wie viele gefunden wurden. SUNNY und das Radio bleiben bei den eigenen Aufnahmen. Alle Sätze der Passanten sind jetzt aufgenommen; fehlt doch einmal einer, nimmt das Spiel in Chrome bevorzugt die Google-Stimmen statt der älteren Windows-Stimmen.

### Grafik und Verkehr

- **Verkehr:** Rund 150 Autos in acht Bauarten, angelehnt an echte Fahrzeugtypen, aber ohne Marken: Limousine, Kleinwagen, SUV, Sportwagen, Muscle-Car, Pick-up, Transporter und Taxi, mit Alufelgen, Bremsscheiben, Scheinwerfern, Rückleuchten und Kennzeichen aus Palmera Bay. Sie fahren um die Blocks und über die Kreuzungen, halten Abstand, bremsen vor Kurven, warten an roten Ampeln (die Ampeln schalten wirklich) und hupen, wenn du auf der Fahrbahn stehst. Die Räder drehen sich passend zum Tempo, die Vorderräder lenken ein. Die Autos fahren wie echte: Vorder- und Hinterachse folgen der Spur, die Hinterräder schneiden die Kurve leicht, und die Karosserie federt (sie nickt beim Bremsen und Anfahren und neigt sich in Kurven nach außen). Das gilt auch für dein eigenes Auto und das UNDER-Taxi; bei hohem Tempo schiebt das Heck in Kurven ein wenig nach. Im LAN-Spiel sieht jeder seinen eigenen Verkehr.
- **Auflösung:** Mit der Grafikstufe „Hoch“ werden die Hausfassaden in doppelter Auflösung erzeugt, und Texturen werden schärfer gefiltert. Wer genug Grafikleistung hat, sollte „Hoch“ einstellen.
- **Details:** Klimageräte und Satellitenschüsseln an den Fassaden, Feuertreppen an Altbauten, Flicken und Ölflecken auf den Straßen, Blumenkübel an den Ecken.
- **Umland:** Hinter den Stadtmauern geht Palmera Bay im gleichen Straßenraster weiter: Straßen mit Zebrastreifen, Höfe mit Bäumen, niedrige Häuser mit Dachaufbauten, dazwischen Parkplätze und kleine Parks; die Hochhäuser stehen auf Grundstücken an den Straßen statt einzeln auf einer leeren Fläche. Die Küste westlich der Stadt und östlich von Sunset Point hat Landzungen, Buchten und Sandstrand. Das Umland ist nur Kulisse (man kommt nicht hin).
- **Stadtmauern:** Die Mauern im Westen und Osten sind aus Klinker mit hellen Lisenen, Gesims, Sockel und Abdeckung. Die Hügel des Valleys laufen an der Nordmauer bis auf Straßenhöhe aus, an der Ost- und Westkante des Tals führt ein Grashang ins Umland.
- **Wände:** Bank, RIFT-FM-Sendezentrale und Portal-Übungsplatz haben zur Straße hin Fenster, Lisenen, Sockel und Gesims statt glatter Flächen. Beton wirkt an Wänden ruhiger (weniger fleckig). Portalplatten an Glasfassaden sitzen in einem dunklen Metallrahmen. Die Burger-Bro's-Filialen haben auch an Seiten und Rückseite Fenster, Logo, Personaltür und Lüftung.
- **Grafik:** Dunst über der Stadt, der zur Sonne hin warm leuchtet, Fenster mit echten Räumen dahinter (je nach Blickwinkel sieht man in die Zimmer, manche sind beleuchtet), Fotomaterialien für Straßen, Gehwege, Pflaster und Dächer, Palmen mit gefiederten Wedeln und Rinde, Blätterbüsche, ein echtes Himmelslicht für Spiegelungen, dazu Umgebungsverdeckung (weiche Schatten in Ecken und Fugen), Leuchten von Neon und Sonne, Farbabstimmung und Kantenglättung.
- **Grafikqualität** (Einstellungen): „Niedrig“ schaltet die Nachbearbeitung und Schatten ab, „Mittel“ ist der Standard, „Hoch“ rechnet in höherer Auflösung mit feineren Schatten. Bei Rucklern auf Laptops eine Stufe runter.
- **Flüssiger:** Passanten werden nur gezeichnet und animiert, wenn sie im Blickfeld sind; die vielen Einzelteile jeder Figur sind zu wenigen Netzen mit einem gemeinsamen Skelett zusammengefasst; Shader neuer Figuren werden im Hintergrund vorbereitet, bevor sie erscheinen (kein kurzes Hängen, wenn jemand Neues ins Bild kommt); der Verkehr rechnet sparsamer, und weit entfernte E-Scooter werden vereinfacht. Am Hals der Spielfiguren schließt ein hautfarbener Übergang die Lücke zwischen Kopf und Kleidung (keine durchsichtigen Stellen mehr in Nacken und Ausschnitt).

## Regeln

- Portale halten nur auf den **hellen Portal-Platten** mit den türkisen Ecken.
- Durch **Gitterzäune** und das Gerüst kann man hindurchschießen.
- **Störfelder** (blau flimmernd) schließen deine Portale und zerlegen Kisten.
- **Rote Laser** sind tödlich, das **Hafenbecken** auch: Neustart am Kontrollpunkt.
- Schwung bleibt erhalten: Fällst du tief in ein Bodenportal, fliegst du mit voller Wucht aus der Wand.
- Autos fahren dich nicht um, sie schubsen dich nur weg.

## Aufgaben

Die Aufgaben werden nacheinander freigeschaltet und starten an den gelben Markierungen (Karte unten links). Die Startpunkte liegen über die Stadt verteilt und nicht immer direkt am Ort des Geschehens: Wo die Portalplatten sind, muss man oft erst selbst herausfinden.

1. **Erster Riss** – vom Platz aufs Dach des Hotel Palmera.
2. **Express-Lieferung** – eine Kiste mit Zeitlimit durch die Portale aufs Hoteldach bringen.
3. **Die Baustelle** – über den Zaun, die Kiste von der Betonplattform holen, den Schalter drücken. Tipp: Über die gelbe Treppe auf den Baucontainer steigen – von dort trifft man die helle Wand oben auf der Plattform gut.
4. **Hafensprung** – vom Gerüst ins Bodenportal und mit Schwung rüber auf den Pier.
5. **Der Tresor** – zwei Kisten am Störfeld vorbei, Laser aus, Beute holen, dann ab zum Fluchtwagen vor der Bank und mit `E` einsteigen. Zwei Streifenwagen der (frei erfundenen) Palmera Bay Police kommen mit Blaulicht und Sirene, aber aus größerer Entfernung, etwas langsamer als dein Wagen und ohne dich abzudrängen: abhängen (etwa 55 m Abstand für drei Sekunden, dann geben sie auf) und den Wagen im **Versteck** auf dem Parkplatz am Portal-Übungsplatz abstellen – dort leuchtet ein **grüner Ring mit Lichtsäule**: reinfahren und mit `S` bremsen, bis er steht. Wer länger als dreieinhalb Sekunden stehen bleibt, während eine Streife dicht dran ist, wird gestellt.

**Koop-Aufgabe „Sendeschluss“** (pinke Markierung **K** an der RIFT-FM-Sendezentrale östlich vom Platz): nur zu zweit oder mehr im LAN, unabhängig von den anderen Aufgaben spielbar. Beide stellen sich in die Markierung, damit jeder die Belohnung bekommt. Schalter, die nur solange etwas öffnen, wie jemand draufsteht, ein Schott, das Portale schließt, und am Ende müssen beide gleichzeitig auf Sendung gehen. Allein ist sie nicht zu schaffen.

**Sungate Duo-Labor** (Tor in der Ostmauer, gegenüber der Ringstraße auf Höhe der Bank): zwei weitere Koop-Aufgaben, ebenfalls nur zu zweit.

- **K2 „Kontrollraum“**: Einer geht die Treppe hoch auf die Steuer-Galerie, der andere läuft unten den Parcours über zwei Lasergruben. Auf der Galerie liegen drei Schalter weit auseinander: **Gelb** fährt die Brücken aus, **Rot** schaltet das Lasergitter ab, **Blau** öffnet das Schott vor der Portalplatte am Turm. Es geht immer nur ein Schalter gleichzeitig, also müsst ihr euch absprechen (Chat mit `T`). Wer in eine Grube fällt, fängt am letzten sicheren Absatz wieder an. Oben auf dem Turm öffnet der Läufer per Schalter das Tor zur Galerie, und beide treffen sich am Ziel. **Solo-Weg:** Ohne Mitspieler kannst du K2 auch allein spielen. Dann steuert SUNNY den Kontrollraum, aber stur nach ihrem eigenen Takt: Brücken, Lasergitter und Schott gehen im Wechsel an und aus, die Aufgabe zeigt einen Countdown, und du musst den richtigen Moment abpassen (Rennen hilft). Belohnung wie zu zweit.
- **K3 „Synchron“**: Zwei Bahnen nebeneinander, getrennt durch ein Gitter. Jede Tür geht nur über einen Schalter auf der **anderen** Bahn auf (Farbe am Schalter = Farbe der Tür drüben). Auf Bahn B liegt ein Schalter auf einer Plattform, da kommt man nur mit Portalen hoch. Zum Schluss muss die Kiste von Bahn A auf Bahn B: Durchs Gitter kann man schießen, also ein Portal auf die Bodenplatte neben der Kiste und eins auf die Platte an der Rückwand von Bahn B, dann die Kiste ins Bodenportal fallen lassen. Kiste auf den mittleren grünen Schalter, beide auf ihre grünen Schalter, drei Sekunden halten. **Solo-Weg:** Allein nimmst du Bahn A; SUNNY spielt den Partner, hält aber jede Tür nach deinem Schalter nur 6,5 Sekunden offen (renn!). Zum Schluss muss die Kiste per Portal durchs Gitter auf Bahn B, während du auf dem grünen Schalter stehst.

Außerdem liegen 12 **Geldbündel** in der Stadt verteilt. Erledigte Aufgaben verschwinden von der Karte (die gelbe Säule ist dann weg), die Bestzeiten stehen in der Tab-Übersicht. Das **Handy** rechts oben zeigt die zuletzt gewählte App. Mit `J` nimmst du es in die Hand: Die Maus wird frei, du tippst Apps an, scrollst mit dem Mausrad, und `J`, `Esc` oder ein Klick ins Spiel legen es wieder weg. Apps: **Notizen** (aktuelle Aufgabe und To-do-Liste), **Navi**, **Radio**, **Kamera** (Fotomodus), **Wetter**, **Schritte** (deine Statistik), **Taschenlampe**, **Fotos** (dein Fotoalbum), **Burger Bro's** (Filialfinder mit Route; bestellen geht weiterhin nicht), **UNDER** (Fahrdienst) und **Wegstecken**. Das Navi zeigt die Karte in Laufrichtung, führt über die Straßen zum Ziel der aktuellen Aufgabe (ohne Aufgabe zu einer in der Burger-Bro's-App gewählten Filiale, sonst zur nächsten offenen Markierung) und sagt die nächste Abbiegung mit Straßennamen an. Unten stehen die Straße, auf der du gerade bist, und die Entfernung. Liegt das Ziel auf einem Dach, steht dort „Ziel – weiter oben“. Der Spielstand wird im Browser gespeichert.

## Selbst umbauen

Das Spiel steckt in `src/` (Welt, Physik/Portale, Aufgaben, Figuren in `i_people.js`, Passanten in `j_npc.js`, Nebenaufgaben und Fotomodus in `k_side.js`, Autos und Verkehr in `b2_cars.js`, Sungate Labs und SUNNY in `l_sungate.js`, HUD/Sound, Netzwerk). `i_char.js` ist die alte, selbst gebaute Figur und wird nicht mehr eingebaut. Nach Änderungen `./build.sh` ausführen, das baut `index.html` neu. Neue Portal-Platten entstehen mit `panel(x0, y0, z0, x1, y1, z1)` in `src/c_city.js`.

Benötigt einen aktuellen Browser mit WebGL 2 (Chrome, Edge, Firefox, Safari).

## Herkunft

- **Figuren und Animationen:** [Microsoft Rocketbox Avatar Library](https://github.com/microsoft/Microsoft-Rocketbox), Copyright (c) 2020 Microsoft, MIT-Lizenz (Text in `assets/people/LICENSE-Rocketbox.txt`). Für das Spiel umgewandelt und verkleinert; für die Outfits wurden Körper und Kleidung von den Köpfen getrennt und die Hautfarbe an Mara bzw. Leon angepasst. Für Zoe, Lina, Finn und Kai färbt das Spiel diese Hautflächen beim Laden passend um (Hautmasken in `assets/people/skinmask.png`, Haarflächen in `hairmask.png`). Die Gesichter und Haare der sechs Figuren nutzen die vollen Originaltexturen (Zoe: Female_Party_02, Lina: Female_Adult_08 mit blond umgefärbten Haaren, Finn: Male_Adult_06, Kai: Male_Adult_09).
- **Stimmen:** erzeugt mit der Sprachsynthese [Piper](https://github.com/rhasspy/piper); Stimmmodelle siehe `assets/LIZENZEN.txt`.
- **Fotomaterialien, Himmelslicht, Blätter:** [Poly Haven](https://polyhaven.com), CC0.
- **Geräusche:** [Freesound](https://freesound.org) und Kenney (CC0), Möwen von OpenGameArt (CC0). **Radiomusik:** The Cynic Project, ansimuz und omfgdude über OpenGameArt (CC0). Einzelnachweise in `assets/LIZENZEN.txt`.
- **3D-Bibliothek:** three.js (MIT), Umgebungsverdeckung n8ao (CC0).
- Alles Weitere steht in `assets/LIZENZEN.txt`.
