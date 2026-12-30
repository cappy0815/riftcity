// ===================================================================
// Teil V2: Hilfe-App im Handy – Hilfe zur laufenden Aufgabe, offene Aufgaben mit Route, Themen mit Suche
// Die Schritte einer Aufgabe stammen aus deren eigenen Hinweistexten (dieselben wie auf dem Notizzettel).
// ===================================================================
const HELP = { q: '', open: null };
// Hilfethemen: [Titel, Text]; Tasten kommen aus der aktuellen Belegung (K)
const HELP_TOPICS = () => [
  [['Moving around', 'Bewegen'], L(`Walk with ${K('forward')}${K('left')}${K('back')}${K('right')}, sprint with ${K('sprint')}, jump with ${K('jump')}, crouch with ${K('crouch')}. ${K('use')} uses things: doors, switches, people, vehicles. ${K('view')} switches between first person and shoulder view.`,
    `Laufen mit ${K('forward')}${K('left')}${K('back')}${K('right')}, Sprinten mit ${K('sprint')}, Springen mit ${K('jump')}, Ducken mit ${K('crouch')}. ${K('use')} benutzt Dinge: Türen, Schalter, Leute, Fahrzeuge. ${K('view')} wechselt zwischen Ich- und Schulteransicht.`)],
  [['Portals', 'Portale'], L(`${K('portalA')} shoots the cyan portal, ${K('portalB')} the pink one – only onto the bright portal panels. Walk, jump or ride through one and you come out of the other; your speed stays. ${K('closePortals')} closes both. Carried crates go through too.`,
    `${K('portalA')} schießt das cyanfarbene Portal, ${K('portalB')} das pinke – nur auf die hellen Portalplatten. Durch eins hindurch (laufen, springen, fahren) kommst du aus dem anderen; der Schwung bleibt. ${K('closePortals')} schließt beide. Getragene Kisten gehen mit.`)],
  [['Portal launcher', 'Portal-Launcher'], L(`${K('holster')} puts the launcher on your back; shooting takes it out again. Its battery is shown at the top right; charge it at the white SUNNY columns next to the scooter stations.`,
    `${K('holster')} steckt den Launcher auf den Rücken; Schießen holt ihn wieder heraus. Der Akku steht oben rechts; laden an den weißen SUNNY-Säulen neben den Roller-Stationen.`)],
  [['Missions', 'Aufgaben'], L(`Yellow markers on the map are missions, the others side jobs. Walk into a marker to start. ${K('restart')} (hold) restarts at the last checkpoint. The Notes app shows what is still open.`,
    `Gelbe Markierungen auf der Karte sind Aufgaben, die anderen Nebenjobs. In die Markierung laufen startet sie. ${K('restart')} (halten) startet am letzten Kontrollpunkt neu. Die Notizen-App zeigt, was noch offen ist.`)],
  [['Laser Show (Lio, park)', 'Lasershow (Lio, Park)'], L(`Lio stands on the west lawn of the park, next to a laser box, a grey wall and a tall tower with a mirror ball behind it. Talk to him (${K('use')}). His laser shines onto the grey wall. A laser goes into one portal and comes out of the other one: put one portal on the white panel on the grey wall (on the side facing the laser) and the other one on the white panel high up on the tower (it faces the mirror ball). Then the beam hits the receiver under the ball and the show starts. During the job the panels glow until a portal sits on them.`,
    `Lio steht auf der Westwiese im Park, bei einem Laserkasten, einer grauen Wand und einem hohen Turm, dahinter die Discokugel. Sprich ihn an (${K('use')}). Sein Laser strahlt auf die graue Wand. Ein Laser geht in das eine Portal hinein und kommt aus dem anderen heraus: Ein Portal auf die weiße Platte an der grauen Wand (auf der Seite zum Laser hin), das andere auf die weiße Platte oben am Turm (sie zeigt zur Discokugel). Dann trifft der Strahl den Empfänger unter der Kugel und die Show beginnt. Während der Aufgabe leuchten die Platten, bis ein Portal drauf ist.`)],
  [['Undercover (Hanne, harbor)', 'Undercover (Hanne, Hafen)'], L(`Hanne stands on the quay in front of the harbor office. Talk to her (${K('use')}). Cargo is disappearing from Pier B, and she suspects Crabby, who hangs around the containers there. Get to Pier B like in the Harbor Jump: one portal high up on the bright quay wall of the harbor office, the other on the floor panel under the diving board of the yellow scaffold, then jump off the diving board into the floor portal. Crabby recognises the character you came with and sends you away. That is the point: go home to your wardrobe (office, penthouse or villa) and pick another character; switching characters only works there. He has never seen that face and tells you where the stolen goods are: a parcel behind the orange container. Bring it to Hanne. Way back: one portal on the floor panel on the pier, the other on the panel on the quay wall.`,
    `Hanne steht auf dem Kai vor dem Hafenbüro. Sprich sie an (${K('use')}). Von Pier B verschwindet Ladung, und sie hat Krabbe im Verdacht, der dort bei den Containern rumhängt. Auf Pier B kommst du wie beim Hafensprung: ein Portal hoch oben auf die helle Kaimauer des Hafenbüros, das andere auf die Bodenplatte unter dem Sprungbrett am gelben Gerüst, dann vom Sprungbrett ins Bodenportal springen. Krabbe erkennt die Figur, mit der du kommst, und schickt dich weg. Genau darum geht's: Geh nach Hause an deinen Kleiderschrank (Büro, Penthouse oder Villa) und wähl eine andere Figur; die Figur wechseln geht nur dort. Dieses Gesicht kennt er nicht und verrät dir, wo die geklaute Ware liegt: ein Paket hinter dem orangen Container. Bring es Hanne. Rückweg: ein Portal auf die Bodenplatte auf dem Pier, das andere auf die Platte an der Kaimauer.`)],
  [['Locked Out (Luca, park)', 'Ausgesperrt (Luca, Park)'], L(`Luca stands in front of his wooden shed in the park, north of the carousel. His keys are on the table inside, and during the job the door is shut. Put one portal on the white panel on the outside of the back wall and shoot the other one through the window grille on the side onto the white panel inside. Walk into the portal on the back wall, pick up the keys by walking over them, open the door with the switch next to it (or walk back through the portal) and bring the keys to Luca. Outside the job the door stays open and the switch always works.`,
    `Luca steht vor seinem Holzschuppen im Park, nördlich vom Karussell. Seine Schlüssel liegen drinnen auf dem Tisch, während der Aufgabe ist die Tür zu. Ein Portal auf die weiße Platte außen an der Rückwand, das andere durchs Fenstergitter an der Seite auf die weiße Platte innen. Lauf in das Portal an der Rückwand, nimm die Schlüssel (einfach drüberlaufen), öffne die Tür mit dem Schalter daneben (oder geh durchs Portal zurück) und bring die Schlüssel zu Luca. Außerhalb der Aufgabe steht die Tür offen und der Schalter funktioniert immer.`)],
  [['Sungate test center', 'Sungate-Testzentrum'], L(`Opens when all main missions are done: the building grows on the construction site west of the plaza (Palmera Plaza). The entrance is on the south side, which is the lower side of the map: go through the open gate in the site fence and press ${K('use')} at the glass door under the canopy. The orange marker T on the map shows it, the Navi takes you there when no other mission is open, and UNDER has it as a destination. Inside are twelve test chambers one after another; the Notes app shows how many you have passed. Chambers 10 to 12 only open after a side job each: 10 after Laser Show (Lio, park), 11 after Locked Out (Luca, park), 12 after Undercover (Hanne, harbor). In chamber 12 you need two different characters: switch at the wardrobe at home (office, penthouse or villa); the scanners remember the first person in the meantime.`,
    `Öffnet, wenn alle Hauptaufgaben erledigt sind: Das Gebäude wächst auf der Baustelle westlich vom Platz (Palmera Plaza). Der Eingang liegt an der Südseite, auf der Karte also unten: durchs offene Tor im Bauzaun und an der Glastür unter dem Vordach ${K('use')} drücken. Die orange Markierung T auf der Karte zeigt es, das Navi führt hin, wenn sonst keine Aufgabe offen ist, und bei UNDER ist es als Ziel drin. Drinnen warten zwölf Testkammern nacheinander; die Notizen-App zeigt, wie viele du geschafft hast. Die Kammern 10 bis 12 öffnen erst nach je einer Nebenaufgabe: 10 nach der Lasershow (Lio, Park), 11 nach Ausgesperrt (Luca, Park), 12 nach Undercover (Hanne, Hafen). In Kammer 12 brauchst du zwei verschiedene Figuren: Wechsel am Kleiderschrank zu Hause (Büro, Penthouse oder Villa); die Scanner merken sich die erste Person so lange.`)],
  [['Map and navigation', 'Karte und Navi'], L(`Hold ${K('map')} for the big map. The Navi app guides you to the next mission or a destination you chose; on foot it also uses alleys and squares, on the scooter it prefers streets, in a car it only uses streets.`,
    `${K('map')} halten zeigt die große Karte. Die Navi-App führt zur nächsten Aufgabe oder zu einem gewählten Ziel; zu Fuß auch durch Gassen und über Plätze, mit dem Roller bevorzugt über Straßen, im Auto nur über Straßen.`)],
  [['Phone', 'Handy'], L(`${K('notes')} takes the phone out. Apps: Notes, Navi, SUNNY Chat (ask questions about the game – a simulated AI, offline and free), Radio, Camera and Album, Weather, Stats, Flashlight (lights the way at night; the launcher goes on your back), My car, My scooter, Real estate, UNDER (ride service and driving for UNDER), Burger Bro's and this help.`,
    `${K('notes')} holt das Handy heraus. Apps: Notizen, Navi, SUNNY Chat (Fragen zum Spiel stellen – eine simulierte KI, offline und kostenlos), Radio, Kamera und Album, Wetter, Statistik, Taschenlampe (leuchtet nachts den Weg, der Launcher kommt dafür auf den Rücken), Mein Auto, Mein Roller, Immobilien, UNDER (Fahrdienst und selbst fahren), Burger Bro's und diese Hilfe.`)],
  [['E-scooters', 'E-Scooter'], L(`Rental scooters stand at the orange stations: ${K('use')} gets on and off, ${K('jump')} hops. Your own Palmera Glide ($1,500) is in the My scooter app: colour, position, route, call it to you. It charges at every station (just park it there) or at home when you take it inside.`,
    `Leih-Roller stehen an den orangen Stationen: ${K('use')} auf- und absteigen, ${K('jump')} hüpfen. Den eigenen Palmera Glide (1.500 $) gibt es in der App „Mein Roller“: Farbe, Position, Route, herholen. Er lädt an jeder Station (einfach dort abstellen) oder zu Hause, wenn du ihn mit reinnimmst.`)],
  [['Cars', 'Autos'], L(`${K('use')} next to a parked car gets in. Driving: ${K('forward')} gas, ${K('back')} brake/reverse, ${K('left')}${K('right')} steer. UNDER in the phone calls a ride. Stealing cars calls the Palmera Bay Police.`,
    `${K('use')} neben einem geparkten Auto steigt ein. Fahren: ${K('forward')} Gas, ${K('back')} Bremse/rückwärts, ${K('left')}${K('right')} lenken. UNDER im Handy ruft einen Fahrdienst. Wer Autos klaut, bekommt es mit der Palmera Bay Police zu tun.`)],
  [['Power and sleep', 'Kraft und Schlaf'], L('The power bar at the bottom left drops slowly. Snacks from the fridge, swimming in the villa pool and sleeping refill it. You can go to bed from 8 pm.',
    'Der Kraftbalken unten links sinkt langsam. Snacks aus dem Kühlschrank, Schwimmen im Villa-Pool und Schlafen füllen ihn auf. Ins Bett geht es ab 20 Uhr.')],
  [['Home', 'Zuhause'], L('Your apartment is opposite the plaza (green house on the map): bed, fridge, wardrobe, mirror and a photo wall. Saved photos from the album can hang there. Sit on the sofa with E (apartment, penthouse, villa); E, jump or walking gets you up again.',
    'Deine Wohnung liegt gegenüber vom Platz (grünes Haus auf der Karte): Bett, Kühlschrank, Kleiderschrank, Spiegel und eine Fotowand. Gespeicherte Fotos aus dem Album können dort hängen. Mit E setzt du dich aufs Sofa (Wohnung, Penthouse, Villa); E, Springen oder Losgehen lässt dich wieder aufstehen.')],
  [['Real estate', 'Immobilien'], L('In the Real estate app you buy the penthouse ($150,000) or the villa Casa Palmera in the valley ($240,000), sell the apartment or turn it into an office that pays rent. The villa gets a pool, solar panels, a wallbox and an e-car as upgrades.',
    'In der Immobilien-App kaufst du das Penthouse (150.000 $) oder die Villa Casa Palmera im Valley (240.000 $), verkaufst die Wohnung oder baust sie zum Büro um, das Miete bringt. Die Villa bekommt Pool, Solaranlage, Wallbox und E-Auto als Ausbau.')],
  [['Wardrobe', 'Kleiderschrank'], L('In the boutique opposite the plaza (ground floor next to your apartment; step onto the podium in front of the mirror) or via Pause → Wardrobe: pick a character, complete outfits, or top, bottoms and shoes from different outfits, colours, hair colour, glasses and hats. ✎ next to the names renames your character.',
    'In der Boutique gegenüber vom Platz (Erdgeschoss neben deiner Wohnung; aufs Podest vor dem Spiegel treten) oder über Pause → Kleiderschrank: Figur wählen, komplette Outfits oder Oberteil, Unterteil und Schuhe aus verschiedenen Outfits, Farben, Haarfarbe, Brille und Kopf. ✎ neben den Namen benennt deine Figur um.')],
  [['Money', 'Geld'], L('Money comes from missions, side jobs, jobs from the job board, UNDER rides with your own car, cash bundles hidden in the city, the office rent and solar feed-in. The big map shows how many bundles you found.',
    'Geld gibt es für Aufgaben, Nebenjobs, Aufträge aus der Auftragsbörse, UNDER-Fahrten mit dem eigenen Auto, in der Stadt versteckte Geldbündel, die Büro-Miete und die Solar-Einspeisung. Die große Karte zeigt, wie viele Bündel du gefunden hast.')],
  [['Buying a car', 'Auto kaufen'], L(`Delgado Motors at the west end of the harbor (corner of Bayfront Avenue, yellow car symbol on the map) sells used cars from $8,900 to $46,000. ${K('use')} at a car shows price, year and mileage; press twice to buy. Your car stays where you park it (red car symbol, phone → My car: route, or have it brought to the nearest street for $80). Buying another one, Rico takes yours for 55 % of its price; you can also sell it to him.`,
    `Delgado Motors am Westende des Hafens (Ecke Bayfront Avenue, gelbes Autosymbol auf der Karte) hat Gebrauchte von 8.900 $ bis 46.000 $. ${K('use')} an einem Wagen zeigt Preis, Baujahr und km; zweimal drücken kauft ihn. Dein Auto bleibt dort, wo du es abstellst (rotes Autosymbol, Handy → Mein Auto: Route oder für 80 $ an die nächste Straße bringen lassen). Kaufst du ein anderes, nimmt Rico deines für 55 % des Preises in Zahlung; verkaufen kannst du es ihm auch.`)],
  [['UNDER driver', 'UNDER-Fahrer'], L('Sit in your own car (or the Volta One), phone → UNDER → “Go online”. A request shows the passenger, the street and the fare; the navi leads you there. Stop next to the person, drive to the destination and stop there. Fare by distance, plus a tip if you are quick; ★ Premium rides pay more. If you get out during a ride, the passenger leaves after 30 seconds without paying.',
    'Im eigenen Auto (oder dem Volta One) sitzen, Handy → UNDER → „Online gehen“. Eine Anfrage zeigt Fahrgast, Straße und Fahrpreis; das Navi führt hin. Neben der Person anhalten, zum Ziel fahren und dort halten. Bezahlt wird nach Strecke, flotte Fahrten bringen Trinkgeld; ★ Premium-Fahrten zahlen mehr. Steigst du während der Fahrt aus, geht der Fahrgast nach 30 Sekunden – ohne zu zahlen.')],
  [['Jobs (job board)', 'Jobs (Auftragsbörse)'], L(`The laptop in your apartment, penthouse or villa and the computer at your own desk in the office open “Palmera Jobs” (${K('use')}). Three offers at a time, new ones every two game hours: courier runs (pick up a package and deliver it in time), vehicle transfers (fetch a car from the curb and drive it to the destination) and detective jobs for an insurance company (photograph a person on sick leave while they are active – phone camera, zoom, keep at least 7 m away or they notice you). Paid immediately when done.`,
    `Der Laptop in Wohnung, Penthouse oder Villa und der Rechner am eigenen Schreibtisch im Büro öffnen „Palmera Jobs“ (${K('use')}). Drei Angebote auf einmal, alle zwei Spielstunden neue: Kurierfahrten (Paket abholen und rechtzeitig zustellen), Fahrzeugüberführungen (Wagen am Straßenrand holen und zum Ziel fahren) und Detektiv-Aufträge einer Versicherung (eine krankgeschriebene Person fotografieren, während sie aktiv ist – Handy-Kamera, Zoom, mindestens 7 m Abstand, sonst bemerkt sie dich). Bezahlt wird sofort.`)],
  [['Shower', 'Duschen'], L('In the penthouse and the villa: about ten seconds behind frosted glass, then power +10 to 14 %.', 'Im Penthouse und in der Villa: etwa zehn Sekunden hinter Milchglas, danach Kraft +10 bis 14 %.')],
  [['Palmera Valley', 'Palmera Valley'], L('North of the city (through the gate on Neon Street): hills, vineyard, lake, villas and side jobs. The Valley Road leads up to the radio mast.',
    'Nördlich der Stadt (durchs Tor an der Neon Street): Hügel, Weinberg, See, Villen und Nebenjobs. Die Valley Road führt bis hoch zum Funkmast.')],
  [['Multiplayer', 'Mehrspieler'], L(`In the menu under Multiplayer you play with friends in the same network. ${K('chat')} opens the chat. Co-op missions (pink markers) need two players.`,
    `Im Menü unter Mehrspieler spielst du mit Freunden im selben Netzwerk. ${K('chat')} öffnet den Chat. Koop-Aufgaben (pinke Markierungen) brauchen zwei Spieler.`)],
  [['Graphics and performance', 'Grafik und Leistung'], L('Settings → Graphics: Low (no shadows and effects, 75 % resolution), Medium or High. If the frame rate drops, the game first lowers effects and resolution by itself.',
    'Einstellungen → Grafik: Niedrig (keine Schatten und Effekte, 75 % Auflösung), Mittel oder Hoch. Sinkt die Bildrate, nimmt das Spiel zuerst selbst Effekte und Auflösung zurück.')],
  [['Saving', 'Speichern'], L('The game saves by itself in this browser (money, missions, outfits, homes). Another browser or computer starts fresh.',
    'Das Spiel speichert selbst in diesem Browser (Geld, Aufgaben, Outfits, Wohnungen). Ein anderer Browser oder Rechner fängt neu an.')]
];
// Schritte einer Aufgabe: ihre Hinweistexte aus update(), in Ablaufreihenfolge (im Code stehen die späten Schritte oben)
const helpPlain = h => String(h).replace(/<kbd>(.*?)<\/kbd>/g, '[$1]').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
function missionSteps(m) {
  if (m.steps) return m.steps.map(t => helpPlain(tx(t)));   // ausdrücklich in der richtigen Reihenfolge angegeben
  if (m._steps) return m._steps[settings.lang === 'de' ? 1 : 0];
  const src = String(m.update || ''), out = [[], []];
  const re = /L\(\s*(`(?:[^`\\]|\\.)*`|'(?:[^'\\]|\\.)*')\s*,\s*(`(?:[^`\\]|\\.)*`|'(?:[^'\\]|\\.)*')\s*\)/g;
  const clean = q => q.slice(1, -1).replace(/\$\{K\('(\w+)'\)\}/g, (_, a) => `[${bindLabel(a)}]`).replace(/\$\{[^}]*\}/g, '…').replace(/\\'/g, "'");
  for (let r; (r = re.exec(src));) { out[0].push(helpPlain(clean(r[1]))); out[1].push(helpPlain(clean(r[2]))); }
  for (const a of out) { a.reverse(); for (let k = a.length - 1; k > 0; k--) if (a.indexOf(a[k]) < k) a.splice(k, 1); }
  m._steps = out; return out[settings.lang === 'de' ? 1 : 0];
}
const missionWhere = m => {
  if (SIDE_WHERE[m.giver || m.id]) return tx(SIDE_WHERE[m.giver || m.id]);
  const p = m.start; if (!p) return ''; const s = streetAt(p.x, p.z, 1, 0); return s || '';
};
const missionPos = m => m.start || (m.giver && typeof giverPos === 'function' ? giverPos(m.giver) : null);
function helpView(el) {
  const q = HELP.q.trim().toLowerCase(), norm = t => t.toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss');
  const hit = t => !q || norm(t).includes(norm(q));
  let html = `<div class="hpHead"><b>${esc(L('Help', 'Hilfe'))}</b><input id="hpQ" type="search" placeholder="${esc(L('Search help …', 'Hilfe durchsuchen …'))}" value="${esc(HELP.q)}"></div>`;
  // 1. laufende Aufgabe
  if (mission && !q) {
    const st = missionSteps(mission);
    html += `<div class="hpCard now"><b>${esc(L('Now', 'Jetzt'))}: ${esc(tx(mission.title))}</b><span>${esc(helpPlain(objHTML || ''))}</span>`
      + (st.length > 1 ? `<details><summary>${esc(L('All steps of this mission', 'Alle Schritte dieser Aufgabe'))}</summary><ol>${st.map(t => `<li>${esc(t)}</li>`).join('')}</ol></details>` : '')
      + `<small>${esc(L(`Stuck? Hold ${bindLabel('restart')} to restart at the checkpoint.`, `Festgefahren? ${bindLabel('restart')} halten startet am Kontrollpunkt neu.`))}</small></div>`;
  }
  // 2. offene Aufgaben
  const open = MISSIONS.map((m, i) => [m, i]).filter(([m, i]) => !state.done.includes(m.id) && (m.side || missionAvailable(i)) && m !== mission && !m.hidden);
  const list = open.filter(([m]) => hit(tx(m.title) + ' ' + tx(m.sub || ['', '']) + ' ' + missionSteps(m).join(' ')));
  if (list.length) {
    html += `<div class="hpSec">${esc(q ? L('Missions', 'Aufgaben') : L('Open missions', 'Offene Aufgaben'))}</div>`;
    for (const [m, i] of list.slice(0, q ? 12 : 30)) {
      const st = missionSteps(m), wh = missionWhere(m), op = HELP.open === m.id;
      html += `<div class="hpCard${m.side ? ' side' : ''}"><button class="hpT" data-hp="m:${i}"><b>${esc(tx(m.title))}</b><span>${esc(tx(m.sub || ['', '']))}${wh ? ' · ' + esc(wh) : ''}</span></button>`
        + (op ? (st.length ? `<ol>${st.map(t => `<li>${esc(t)}</li>`).join('')}</ol>` : '') + (missionPos(m) ? `<button class="chip" data-hp="r:${i}">${esc(L('Route there', 'Route dorthin'))}</button>` : '') : '') + `</div>`;
    }
  }
  // 3. Themen
  const T = HELP_TOPICS().filter(([t, b]) => hit(tx(t) + ' ' + helpPlain(b)));
  if (T.length) {
    html += `<div class="hpSec">${esc(L('Topics', 'Themen'))}</div>`;
    for (const [t, b] of T) { const id = 't:' + tx(t), op = HELP.open === id || !!q; html += `<div class="hpCard"><button class="hpT" data-hp="${esc(id)}"><b>${esc(tx(t))}</b></button>${op ? `<p>${b}</p>` : ''}</div>`; }
  }
  if (q && !list.length && !T.length) html += `<div class="hpCard"><span>${esc(L('Nothing found. Try another word, e.g. “portal”, “money” or “scooter”.', 'Nichts gefunden. Versuch ein anderes Wort, z. B. „Portal“, „Geld“ oder „Roller“.'))}</span></div>`;
  el.innerHTML = html;
  const inp = el.querySelector('#hpQ');
  if (inp) {
    inp.oninput = () => { HELP.q = inp.value; const pos = inp.selectionStart; helpView(el); const i2 = el.querySelector('#hpQ'); if (i2) { i2.focus(); try { i2.setSelectionRange(pos, pos); } catch (e) { } } };
    inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') inp.blur(); };
  }
}
function helpClick(v) {
  if (v.startsWith('r:')) { const m = MISSIONS[+v.slice(2)], p = m && missionPos(m); if (p) { PHONE.dest = { pos: p.clone(), label: tx(m.title) }; phoneOpen('navi'); } return; }
  const id = v.startsWith('m:') ? MISSIONS[+v.slice(2)]?.id : v;
  HELP.open = HELP.open === id ? null : id; helpView($('phApp'));
}
