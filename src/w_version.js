// ---------- Version und Neuerungen (Hinweis beim Start nach einem Update) ----------
const VERSION = '2026-12-26.2';
const CHANGES = [
  { v: '2026-12-26.2', en: [
      "Power meter (Linus's idea): sprinting and jumping cost power – at 0 % you can only walk. Refuel at Burger Bro's (counter, order terminal, drinks) or at home (fridge, bed). Can be switched off in the settings.",
      "Burger Bro's logo: cap closed all round, smoother picture, lettering follows the banner"
    ], de: [
      "Kraft-Pegel (Idee von Linus): Rennen und Springen kosten Kraft – bei 0 % geht nur noch Gehen. Auftanken bei Burger Bro's (Theke, Bestell-Terminal, Getränke) oder zu Hause (Kühlschrank, Bett). In den Einstellungen abschaltbar.",
      "Burger-Bro's-Logo: Cap rundum geschlossen, glatteres Bild, Schriftzug folgt dem Band"
    ] },
  { v: '2026-12-26.1', en: [
      "Burger Bro's: four restaurants to walk into, delivery vans in traffic, order flyers everywhere",
      'Bank heist: drive the getaway car, shake off the Palmera Bay Police (sirens and lights), park in the hideout',
      'Phone: J takes it in your hand – tap apps with the mouse (notes, navigation, radio, camera, weather, steps …)',
      'Launcher: X puts it away (it comes back when you click) – people keep asking what that thing is',
      'E-scooter: hands on the handlebar, launcher on your back, battery runs low and charges at the stations',
      'Camera: zoom out of first person into the shoulder view and back with the mouse wheel; scooter and waving switch automatically',
      'Speech bubbles sit just above the head and stay on screen',
      'Voices: natural online voices for passers-by if the browser has them (e.g. Edge); no more children in the background noise',
      'Multiplayer: “Search the home network” finds running games',
      'Missions: every instruction also appears as a subtitle',
      'Characters: no more see-through gaps at the neck and on hems; Lina with long, straight blonde hair',
      'Smoother graphics, compact controls window, this update notice'
    ], de: [
      "Burger Bro's: vier Filialen zum Reingehen, Lieferwagen im Verkehr, Bestell-Flyer überall",
      'Bankraub: Fluchtwagen fahren, die Palmera Bay Police abhängen (Sirenen und Blaulicht), im Versteck parken',
      'Handy: J nimmt es in die Hand – Apps mit der Maus antippen (Notizen, Navi, Radio, Kamera, Wetter, Schritte …)',
      'Launcher: X steckt ihn weg (beim Klicken kommt er wieder) – die Leute fragen ständig, was das ist',
      'E-Scooter: Hände am Lenker, Launcher auf dem Rücken, Akku wird leer und lädt an den Stationen',
      'Kamera: mit dem Mausrad aus der Ich-Ansicht in die Schulteransicht zoomen und zurück; Scooter und Winken schalten automatisch',
      'Sprechblasen sitzen knapp über dem Kopf und bleiben im Bild',
      'Stimmen: natürliche Online-Stimmen für Passanten, wenn der Browser sie hat (z. B. Edge); keine Kinder mehr im Hintergrundlärm',
      'Mehrspieler: „Im Heimnetz suchen“ findet laufende Spiele',
      'Aufgaben: Jede Anweisung erscheint auch als Untertitel',
      'Figuren: keine durchsichtigen Stellen mehr an Hals und Säumen; Lina mit langen, glatten, blonden Haaren',
      'Flüssigere Grafik, kompakte Tastenbelegung, dieser Update-Hinweis'
    ] }
];
const verNewer = (a, b) => String(a).localeCompare(String(b), 'en', { numeric: true }) > 0;
function showNews() {
  // wer schon vor dem Update-Hinweis gespielt hat (Spielstand vorhanden), sieht die Neuerungen auch
  const seen = store.get('seenVersion', null) || (store.get('progress', null) ? '0' : null), box = $('news');
  $('verTag').textContent = 'Version ' + VERSION;
  if (seen && verNewer(VERSION, seen)) {
    const list = CHANGES.filter(c => verNewer(c.v, seen)).flatMap(c => settings.lang === 'de' ? c.de : c.en);
    box.innerHTML = `<h3>${L('Updated to version ', 'Aktualisiert auf Version ')}${esc(VERSION)}</h3><ul>${list.map(t => `<li>${esc(t)}</li>`).join('')}</ul><button class="btn" id="newsOk">${L('Got it', 'Alles klar')}</button>`;
    box.classList.remove('hide'); $('newsOk').onclick = () => box.classList.add('hide');
  }
  store.set('seenVersion', VERSION);
  // Lokale Kopie (z. B. aus einer ZIP mit eigenem LAN-Server): online nachsehen, ob es schon eine neuere Version gibt
  if (location.hostname !== 'cappy0815.github.io' && location.protocol !== 'file:') {
    fetch('https://cappy0815.github.io/riftcity/version.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => {
      if (!j || !j.version || !verNewer(j.version, VERSION)) return;
      const n = document.createElement('div'); n.className = 'newer';
      n.innerHTML = `${L('A newer version is available: ', 'Es gibt eine neuere Version: ')}<b>${esc(j.version)}</b> · <a href="https://cappy0815.github.io/riftcity/" target="_blank" rel="noopener">${L('play online', 'online spielen')}</a> · <a href="https://cappy0815.github.io/riftcity/download/RiftCity-Einfach.zip" target="_blank" rel="noopener">${L('download ZIP', 'ZIP laden')}</a>`;
      $('pTitle').insertBefore(n, $('pTitle').querySelector('.foot'));
    }).catch(() => { });
  }
}
