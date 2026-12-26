
// ===================================================================
// Teil L: SUNGATE LABS – die Portalforschung von Palmera Bay
// Eigene, erfundene Firma (Logo, Werbung, Info-Säulen) und SUNNY,
// die freundliche KI im Portal-Launcher. Kleine Seitenhiebe auf
// „gewisse andere Labore“ – ohne deren Namen, Figuren oder Logos.
// ===================================================================
const SG = { YEL: '#ffc93c', ORA: '#ff7a3d', NAVY: '#16213e', CYAN: '#2fd6f0', PINK: '#ff4fa0' };
// Logo: Torbogen mit aufgehender Sonne, links Cyan, rechts Pink (die beiden Portalfarben)
function sgLogo(g, x, y, s, { word = true, light = true } = {}) {
  const w = s * 0.42, top = y - s * 0.1, bot = y + s * 0.5, hz = y + s * 0.24;
  const arch = () => { g.beginPath(); g.moveTo(x - w, bot); g.lineTo(x - w, top); g.arc(x, top, w, Math.PI, 0); g.lineTo(x + w, bot); g.closePath(); };
  g.save();
  arch(); const bg = g.createLinearGradient(x, top - w, x, bot); bg.addColorStop(0, '#2b3a6b'); bg.addColorStop(1, '#ff9a6b'); g.fillStyle = bg; g.fill();
  g.save(); arch(); g.clip();
  const sun = g.createRadialGradient(x, hz, 0, x, hz, s * 0.27); sun.addColorStop(0, '#fff3b0'); sun.addColorStop(0.6, SG.YEL); sun.addColorStop(1, SG.ORA);
  g.fillStyle = sun; g.beginPath(); g.arc(x, hz, s * 0.25, Math.PI, 0); g.fill();
  g.strokeStyle = 'rgba(255,220,120,.9)'; g.lineWidth = s * 0.022; g.lineCap = 'round';
  for (let k = 0; k < 7; k++) { const a = Math.PI + (k + 0.5) / 7 * Math.PI; g.beginPath(); g.moveTo(x + Math.cos(a) * s * 0.3, hz + Math.sin(a) * s * 0.3); g.lineTo(x + Math.cos(a) * s * 0.38, hz + Math.sin(a) * s * 0.38); g.stroke(); }
  g.fillStyle = '#1b2d5a'; g.fillRect(x - w, hz, w * 2, bot - hz);
  g.fillStyle = 'rgba(255,255,255,.35)'; for (let k = 0; k < 3; k++) g.fillRect(x - w * (0.7 - k * 0.15), hz + (k + 1) * s * 0.06, w * (1.4 - k * 0.3), s * 0.012);
  g.restore();
  g.lineWidth = s * 0.06; g.lineJoin = 'round';
  g.strokeStyle = SG.CYAN; g.beginPath(); g.moveTo(x - w, bot); g.lineTo(x - w, top); g.arc(x, top, w, Math.PI, Math.PI * 1.5); g.stroke();
  g.strokeStyle = SG.PINK; g.beginPath(); g.arc(x, top, w, Math.PI * 1.5, 0); g.lineTo(x + w, bot); g.stroke();
  g.restore();
  if (word) {
    g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.fillStyle = light ? '#ffffff' : SG.NAVY; g.font = `800 ${s * 0.36}px Montserrat, "Arial Black", Arial, sans-serif`; g.fillText('SUNGATE', x + s * 0.62, y + s * 0.2);
    g.fillStyle = SG.YEL; g.font = `600 ${s * 0.2}px Montserrat, Arial, sans-serif`; g.fillText('L A B S', x + s * 0.65, y + s * 0.47);
  }
}
// Plakat: breit = Logo links, Text rechts; hoch = Logo oben, Text darunter
function sgPoster(w, h, head, sub, { bg = SG.NAVY, accent = SG.YEL } = {}) {
  return canvasTex(w, h, g => {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, bg); gr.addColorStop(1, '#3a2350'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,201,60,.08)'; g.beginPath(); g.arc(w * 0.85, h * 1.05, h * 0.9, 0, Math.PI * 2); g.fill();
    const lines = Array.isArray(head) ? head : [head], wide = w > h * 1.4;
    g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    const fit = (t, size, maxW, weight) => { let f = size; g.font = `${weight} ${f}px Montserrat, "Arial Black", Arial, sans-serif`; while (g.measureText(t).width > maxW && f > 8) { f -= 2; g.font = `${weight} ${f}px Montserrat, "Arial Black", Arial, sans-serif`; } return f; };
    if (wide) {
      const s = h * 0.62, lx = h * 0.42;
      sgLogo(g, lx, h * 0.42, s, { word: false });
      const x0 = h * 0.86, maxW = w - x0 - h * 0.08;
      g.fillStyle = '#ffffff'; g.font = `800 ${h * 0.1}px Montserrat, "Arial Black", Arial, sans-serif`; g.fillText('SUNGATE', x0, h * 0.2);
      const sw = g.measureText('SUNGATE ').width; g.fillStyle = accent; g.font = `600 ${h * 0.075}px Montserrat, Arial, sans-serif`; g.fillText('L A B S', x0 + sw, h * 0.2);
      let fs = Math.min(...lines.map(t => fit(t, Math.round(h * 0.17), maxW, 800)));
      g.fillStyle = '#ffffff'; g.font = `800 ${fs}px Montserrat, "Arial Black", Arial, sans-serif`;
      const y0 = h * 0.2 + fs * 1.35;
      lines.forEach((t, i) => g.fillText(t, x0, y0 + i * fs * 1.12));
      const ss = fit(sub, Math.round(h * 0.07), maxW, 600); g.fillStyle = accent; g.font = `600 ${ss}px Montserrat, Arial, sans-serif`;
      g.fillText(sub, x0, Math.min(h * 0.92, y0 + lines.length * fs * 1.12 + ss * 0.6));
    } else {
      const s = w * 0.46;
      sgLogo(g, w / 2, s * 0.62, s, { word: false });
      g.textAlign = 'center';
      g.fillStyle = '#ffffff'; g.font = `800 ${w * 0.13}px Montserrat, "Arial Black", Arial, sans-serif`; g.fillText('SUNGATE', w / 2, s * 1.2);
      g.fillStyle = accent; g.font = `600 ${w * 0.075}px Montserrat, Arial, sans-serif`; g.fillText('L A B S', w / 2, s * 1.2 + w * 0.1);
      const maxW = w * 0.88; let fs = Math.min(...lines.map(t => fit(t, Math.round(w * 0.15), maxW, 800)));
      g.fillStyle = '#ffffff'; g.font = `800 ${fs}px Montserrat, "Arial Black", Arial, sans-serif`;
      const y0 = s * 1.2 + w * 0.1 + fs * 1.5;
      lines.forEach((t, i) => g.fillText(t, w / 2, y0 + i * fs * 1.1));
      const ss = fit(sub, Math.round(w * 0.07), maxW, 600); g.fillStyle = accent; g.font = `600 ${ss}px Montserrat, Arial, sans-serif`;
      g.fillText(sub, w / 2, y0 + lines.length * fs * 1.1 + ss * 0.5);
    }
  }, { repeat: false });
}
// SUNNYs Gesicht auf den Info-Säulen: 3 Bilder nebeneinander (normal, blinzeln, sprechen)
const SUNNY_FACE = canvasTex(768, 256, g => {
  for (let f = 0; f < 3; f++) {
    const x = f * 256 + 128, y = 128;
    g.fillStyle = '#10162a'; g.fillRect(f * 256, 0, 256, 256);
    const gl = g.createRadialGradient(x, y, 20, x, y, 128); gl.addColorStop(0, 'rgba(255,200,80,.35)'); gl.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = gl; g.fillRect(f * 256, 0, 256, 256);
    g.strokeStyle = SG.YEL; g.lineWidth = 9; g.lineCap = 'round';
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.beginPath(); g.moveTo(x + Math.cos(a) * 84, y + Math.sin(a) * 84); g.lineTo(x + Math.cos(a) * 104, y + Math.sin(a) * 104); g.stroke(); }
    const sun = g.createRadialGradient(x - 20, y - 24, 8, x, y, 74); sun.addColorStop(0, '#fff4b8'); sun.addColorStop(0.7, SG.YEL); sun.addColorStop(1, SG.ORA);
    g.fillStyle = sun; g.beginPath(); g.arc(x, y, 72, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ff8f6b'; g.globalAlpha = 0.55; g.beginPath(); g.arc(x - 40, y + 16, 12, 0, Math.PI * 2); g.arc(x + 40, y + 16, 12, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
    g.fillStyle = '#2a1a10'; g.strokeStyle = '#2a1a10'; g.lineWidth = 7;
    if (f === 1) { for (const ex of [-24, 24]) { g.beginPath(); g.moveTo(x + ex - 10, y - 12); g.quadraticCurveTo(x + ex, y - 6, x + ex + 10, y - 12); g.stroke(); } }
    else for (const ex of [-24, 24]) { g.beginPath(); g.ellipse(x + ex, y - 14, 8, 12, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + ex + 3, y - 19, 3, 0, Math.PI * 2); g.fill(); g.fillStyle = '#2a1a10'; }
    if (f === 2) { g.beginPath(); g.ellipse(x, y + 22, 16, 13, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#ff6b6b'; g.beginPath(); g.ellipse(x, y + 28, 9, 5, 0, 0, Math.PI * 2); g.fill(); }
    else { g.beginPath(); g.arc(x, y + 8, 26, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }
  }
}, { repeat: false });

// Sprüche: [Englisch, Deutsch]
const SUNNY_LINES = {
  tower: [["Welcome to the top! A hundred metres of pure view. Take a look through the binoculars – they find the sun coins for you.", 'Willkommen ganz oben! Hundert Meter pure Aussicht. Schau mal durchs Fernglas – damit findest du die Sonnenmünzen.'],
    ["See the golden beams? A sun coin is waiting under each one. You get onto those roofs with two portals: one on the panel at the bottom of the facade, one on the panel up on the roof.", 'Siehst du die goldenen Lichtsäulen? Unter jeder wartet eine Sonnenmünze. Auf die Dächer kommst du mit zwei Portalen: eins auf die Platte unten an der Fassade, eins auf die Platte oben auf dem Dach.']],
  update: [["Psst, quick note from me: there's a fresh update for Rift City! You can reload in the pause menu – your progress stays.", 'Psst, kurze Info von mir: Es gibt ein frisches Update für Rift City! Im Pausenmenü kannst du neu laden – dein Spielstand bleibt erhalten.']],
  hello: [["Hi! I'm SUNNY, the assistant in your Sungate Portal Launcher. I'm here to cheer you on. Sincerely. Not sarcastically.", 'Hi! Ich bin SUNNY, die Assistentin in deinem Sungate-Portal-Launcher. Ich feuere dich an. Ehrlich gemeint. Nicht sarkastisch.']],
  done: [
    ['Test complete! A real cake is waiting for you. Not a metaphor. An actual cake.', 'Test bestanden! Ein echter Kuchen wartet auf dich. Keine Metapher. Ein richtiger Kuchen.'],
    ["Wonderful work! And I'm not just saying that. I'm programmed to mean it.", 'Wunderbar gemacht! Und das sage ich nicht nur so. Ich bin darauf programmiert, es ernst zu meinen.'],
    ["Mission accomplished. No test subjects were harmed. That's kind of our thing.", 'Aufgabe erledigt. Keine Testperson wurde verletzt. Das ist so unser Ding.'],
    ["Great job! I put a gold star in your file. We don't keep any other kind of file.", 'Super gemacht! Ich habe einen goldenen Stern in deine Akte geklebt. Andere Akten führen wir nicht.']
  ],
  idle: [
    ['Fun fact: Sungate Labs has never replaced a test subject with a robot. Not even once.', 'Wusstest du? Sungate Labs hat noch nie eine Testperson durch einen Roboter ersetzt. Nicht ein einziges Mal.'],
    ['Reminder: if you meet a talking potato, it is not one of ours.', 'Kleine Erinnerung: Falls du einer sprechenden Kartoffel begegnest, die gehört nicht zu uns.'],
    ['Some labs are buried deep underground. We have windows. And a beach.', 'Manche Labore liegen tief unter der Erde. Wir haben Fenster. Und einen Strand.'],
    ['Safety tip: momentum is your friend. Gravity is more of an acquaintance.', 'Sicherheitstipp: Schwung ist dein Freund. Die Schwerkraft eher so eine Bekannte.'],
    ['Other labs promise cake. We bake it. Every single day.', 'Andere Labore versprechen Kuchen. Wir backen ihn. Jeden einzelnen Tag.'],
    ["Today's science forecast: sunny, with a high chance of portals.", 'Die Wissenschafts-Wettervorhersage: sonnig, mit hoher Portalwahrscheinlichkeit.'],
    ['At Sungate, nobody asks you to say goodbye to your cubic friends. Keep them. Hug them.', 'Bei Sungate musst du dich nie von deinen würfelförmigen Freunden verabschieden. Behalte sie. Drück sie.'],
    ['Our moon program was cancelled. We prefer our test subjects right here on Earth.', 'Unser Mondprogramm wurde gestrichen. Wir haben unsere Testpersonen lieber hier auf der Erde.'],
    ['Our lab has zero lasers pointed at people. The bank downtown has several. Just saying.', 'In unserem Labor zeigt kein einziger Laser auf Menschen. Bei der Bank in der Innenstadt sieht das anders aus. Nur so.'],
    ["You're doing great. I checked my data three times, and it still says great.", 'Du machst das toll. Ich habe meine Daten dreimal geprüft, da steht immer noch toll.']
  ],
  terminal: [
    ['Welcome to Sungate Labs! Every test ends with a happy ending. And a snack.', 'Willkommen bei Sungate Labs! Hier endet jeder Test mit einem Happy End. Und einem Snack.'],
    ['Now hiring test subjects! Benefits include dental, real cake, and going home every evening.', 'Wir suchen Testpersonen! Mit Zahnzusatzversicherung, echtem Kuchen und pünktlichem Feierabend.'],
    ["Our lab AI was rated nice by one hundred percent of the humans we asked. That's me. I'm the AI.", 'Unsere Labor-KI wurde von hundert Prozent der Befragten als nett bewertet. Das bin ich. Ich bin die KI.'],
    ['No turrets. No tricks. Just science and sunshine.', 'Keine Geschütztürme. Keine Tricks. Nur Wissenschaft und Sonnenschein.'],
    ['Coming soon to Palmera Bay: the brand new Sungate test center. Look for the big sign at the construction site!', 'Bald in Palmera Bay: das brandneue Sungate-Testzentrum. Achte auf das große Schild an der Baustelle!']
  ],
  radio: [
    ['This program is brought to you by Sungate Labs. Portals are fun. Portals with common sense are even better.', 'Diese Sendung wird präsentiert von Sungate Labs. Portale machen Spaß. Portale mit Verstand machen noch mehr Spaß.'],
    ['Sungate Labs. Other labs promise cake. We bake it.', 'Sungate Labs. Andere Labore versprechen Kuchen. Wir backen ihn.']
  ]
};
const sunny = { idleT: 200 + Math.random() * 120, queue: null, subT: 0, terms: [], speakTerm: null, speakT: 0, used: {} };
// AI-Stimme: etwas heller, mit Chorus und „Lautsprecher“-Filter
let aiBusNode = null;
function aiBus() {
  const c = audio.ctx; if (!c) return undefined;
  if (aiBusNode) return aiBusNode;
  const inp = c.createGain(), hp = c.createBiquadFilter(), pk = c.createBiquadFilter(), out = c.createGain();
  hp.type = 'highpass'; hp.frequency.value = 220; pk.type = 'peaking'; pk.frequency.value = 2800; pk.gain.value = 4; pk.Q.value = 0.9;
  inp.connect(hp); hp.connect(pk); pk.connect(out);
  for (const [d, r, depth] of [[0.011, 0.33, 0.0018], [0.017, 0.21, 0.0024]]) {   // zwei leicht schwebende Kopien = künstlicher Klang
    const dl = c.createDelay(0.05), lfo = c.createOscillator(), lg = c.createGain(), mix = c.createGain();
    dl.delayTime.value = d; lfo.frequency.value = r; lg.gain.value = depth; lfo.connect(lg); lg.connect(dl.delayTime); lfo.start();
    mix.gain.value = 0.32; pk.connect(dl); dl.connect(mix); mix.connect(out);
  }
  out.gain.value = 0.95; out.connect(audio.sfx); aiBusNode = inp; return inp;
}
// Pick ohne direkte Wiederholung
function sunnyPick(kind) { const L0 = SUNNY_LINES[kind], u = sunny.used[kind] || (sunny.used[kind] = []); let c = L0.filter(l => !u.includes(l)); if (!c.length) { u.length = 0; c = L0; } const l = c[Math.floor(Math.random() * c.length)]; u.push(l); if (u.length > L0.length - 1) u.shift(); return l; }
function sunnySay(line, { pos = null, term = null, force = false } = {}) {
  const text = tx(line);
  if (!force && speaking()) return false;
  if (settings.voices !== false && audio.ctx) say([text], { voice: 'ai', pos }, pos ? 1.1 : 0.85, force);
  const el = $('sunny'); el.querySelector('span').textContent = text; el.classList.remove('hide');
  sunny.subT = 2.5 + text.length * 0.062; sunny.speakTerm = term; sunny.speakT = sunny.subT - 1.2;
  return true;
}
function sunnyEvent(kind) {
  if (kind === 'hello') { if (state.sunnyHi) return; state.sunnyHi = true; saveProgress(); sunny.queue = { line: SUNNY_LINES.hello[0], t: 1.2, force: true }; return; }
  if (kind === 'done') sunny.queue = { line: sunnyPick('done'), t: 4.6 };
}

// ---------- Bauten in der Stadt ----------
function sunnyTerminal(x, z, ry) {
  const c = Math.cos(ry), s = Math.sin(ry);
  addGeo('plain', roundedBoxGeo(0.62, 1.55, 0.34, 0.12, 2), M4(x, 0.15 + 0.775, z, ry), '#f4f1ec');
  addGeo('plain', roundedBoxGeo(0.64, 0.12, 0.36, 0.05, 1), M4(x, 0.62, z, ry), SG.ORA);
  addGeo('plain', new THREE.TorusGeometry(0.47, 0.06, 10, 36), M4(x, 2.2, z, ry), '#f4f1ec');
  addGeo('plain', new THREE.CylinderGeometry(0.46, 0.46, 0.16, 36), M4(x, 2.2, z, ry, 1, 1, 1, Math.PI / 2), '#20263a');
  addGeo('plain', new THREE.TorusGeometry(0.47, 0.022, 8, 36), M4(x + s * 0.07, 2.2, z + c * 0.07, ry), SG.YEL);
  const tex = SUNNY_FACE.clone(); tex.repeat.set(1 / 3, 1); tex.offset.set(0, 0); tex.needsUpdate = true;
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.43, 36), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  face.position.set(x + s * 0.085, 2.2, z + c * 0.085); face.rotation.y = ry; scene.add(face);
  const lab = canvasTex(512, 160, g => { g.fillStyle = '#f4f1ec'; g.fillRect(0, 0, 512, 160); sgLogo(g, 70, 70, 120, { light: false }); }, { repeat: false });
  addSign(lab, x + s * 0.175, 1.18, z + c * 0.175, 0.56, 0.175, ry, false);
  addBox(x - 0.4, 0.15, z - 0.4, x + 0.4, 2.7, z + 0.4, null, { visible: false });
  sunny.terms.push({ pos: new Vector3(x, 2.2, z), tex, cool: 0, blink: 2 + Math.random() * 3, face });
}
let SG_SITE_SIGN = null;
function buildSungate() {
  // große Werbetafeln an der Stadtmauer (wie die anderen Tafeln)
  const ads = [
    [L(['Other labs promise cake.', 'We bake it.'], ['Andere Labore versprechen Kuchen.', 'Wir backen ihn.']), L('Sungate Labs · Science with a happy ending', 'Sungate Labs · Wissenschaft mit Happy End')],
    [L(['100% of our test subjects', 'come home for dinner.'], ['100 % unserer Testpersonen', 'sind zum Abendessen zuhause.']), L('Sungate Labs · Now hiring', 'Sungate Labs · Wir stellen ein')],
    [L(['No turrets. No tricks.', 'Just science & sunshine.'], ['Keine Geschütztürme. Keine Tricks.', 'Nur Wissenschaft & Sonne.']), L('Sungate Labs · Palmera Bay', 'Sungate Labs · Palmera Bay')]
  ];
  [[-30, -146.9, 0], [110, -146.9, 0], [-146.9, 40, Math.PI / 2]].forEach(([x, z, ry], i) => {
    const dx = Math.sin(ry) * 0.3, dz = Math.cos(ry) * 0.3;
    addSign(sgPoster(1024, 384, ads[i][0], ads[i][1]), x + dx, 11, z + dz, 18, 6.75, ry, false);
    addBox(x - 0.3, 7, z - 0.3, x + 0.3, 14.6, z + 0.3, 'metal', { solid: false });
  });
  // Bauschild: hier entsteht das neue Testzentrum (Baustelle, Südseite)
  SG_SITE_SIGN = addSign(sgPoster(1024, 384, L(['Coming soon:', 'Sungate test center'], ['Demnächst hier:', 'Sungate-Testzentrum']), L('Now with windows, daylight and a cafeteria', 'Mit Fenstern, Tageslicht und Kantine'), { bg: '#1b2a4a' }), -56.5, 3.3, 20.25, 8, 3, 0, false);
  for (const x of [-60.2, -52.8]) addBox(x - 0.08, 0.15, 20.12, x + 0.08, 5.3, 20.22, 'metal', { solid: false });
  // Info-Säulen mit SUNNY: Platz, Hotel, Hafen
  sunnyTerminal(-3.2, 20.2, Math.PI);
  sunnyTerminal(-13, -44.4, 0);
  sunnyTerminal(18, 154, Math.PI);
}
// Plakat für Bushaltestellen
let sgBusT = null;
const sgBusTex = () => sgBusT || (sgBusT = sgPoster(256, 400, L(['We hire', 'test', 'subjects!'], ['Wir suchen', 'Test-', 'personen!']), L('Real cake. Real windows.', 'Echter Kuchen. Echte Fenster.')));

function updateSungate(dt) {
  if (mode !== 'play') return;
  const el = $('sunny');
  if (sunny.subT > 0) { sunny.subT -= dt; if (sunny.subT <= 0) el.classList.add('hide'); }
  if (sunny.speakT > 0) sunny.speakT -= dt;
  // Gesichter: blinzeln, beim Sprechen Mund auf/zu
  const p = player.body.pos;
  for (const t of sunny.terms) {
    t.cool -= dt; t.blink -= dt;
    let f = 0;
    if (sunny.speakTerm === t && sunny.speakT > 0) f = (performance.now() / 130 | 0) % 2 ? 2 : 0;
    else if (t.blink < 0.14) { f = 1; if (t.blink < 0) t.blink = 2.5 + Math.random() * 4; }
    if (t.f !== f) { t.f = f; t.tex.offset.x = f / 3; }
    const d = Math.hypot(p.x - t.pos.x, p.z - t.pos.z);
    if (d < 6.5 && t.cool <= 0) { if (sunnySay(sunnyPick('terminal'), { pos: t.pos, term: t })) t.cool = 75; else t.cool = 3; }
  }
  if (sunny.queue) { sunny.queue.t -= dt; if (sunny.queue.t <= 0) { if (sunnySay(sunny.queue.line, { force: sunny.queue.force })) sunny.queue = null; else sunny.queue.t = 2; } }
  sunny.idleT -= dt;
  if (sunny.idleT <= 0 && !photo.on) { sunny.idleT = sunnySay(sunnyPick('idle')) ? 240 + Math.random() * 200 : 15; }
}
