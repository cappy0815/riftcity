
// ===================================================================
// Teil N: Sungate-Testzentrum – wächst auf der Baustelle mit jeder
// Hauptaufgabe und öffnet nach allen fünf. Drinnen: klassische
// Portal-Testkammern (Würfel, Knopf, Schwung, Störfeld), SUNNY moderiert,
// am Ende gibt es echten Kuchen und die Sungate-Lackierung.
// ===================================================================
const TC = { stages: [], boxes: [], stage: -1, gate: null, crates: {}, buttons: {}, doors: {}, entry: new Vector3(-67, 0.15, 19.2) };
const SUNNY_TEST = {
  open: [['Big news! The new Sungate test center at the construction site is finished. Come by, the first chamber is waiting for you.', 'Große Neuigkeiten! Das neue Sungate-Testzentrum auf der Baustelle ist fertig. Komm vorbei, die erste Kammer wartet auf dich.']],
  t1: [['Welcome to test chamber one. Portals, a cube and a button. You can shoot through the fence. Have fun, and please hold on to the cube.', 'Willkommen in Testkammer eins. Portale, ein Würfel und ein Knopf. Durch den Zaun kannst du schießen. Viel Spaß, und gut festhalten.']],
  t2: [['Chamber two is about momentum. Speedy thing goes in, speedy thing comes out. We did not invent that. We just made it safer.', 'In Kammer zwei geht es um Schwung. Was schnell reingeht, kommt schnell raus. Erfunden haben wir das nicht. Nur sicherer gemacht.']],
  t3: [['Chamber three. The blue field closes your portals, and cubes cannot pass it. Think first, then jump. The cake is already in the oven.', 'Kammer drei. Das blaue Feld schließt deine Portale, und Würfel kommen nicht hindurch. Erst denken, dann springen. Der Kuchen ist schon im Ofen.']],
  d1: [["Excellent! The cube is fine, and so are you. That's how we like our tests.", 'Ausgezeichnet! Dem Würfel geht es gut, und dir auch. So mögen wir unsere Tests.']],
  d2: [['What a flight! And you landed on solid ground. Not in a pit, not on the moon.', 'Was für ein Flug! Und du bist auf festem Boden gelandet. Nicht in einer Grube, nicht auf dem Mond.']],
  d3: [['Chambers one to three passed! Here is your cake. A real one, with candles, it is waiting on your trophy shelf at home. And because you are so good: three more chambers.', 'Kammern eins bis drei bestanden! Hier ist dein Kuchen. Ein echter, mit Kerzen, er wartet zuhause in deinem Trophäenregal. Und weil du so gut bist: drei Kammern mehr.']],
  t4: [['Chamber four. The switch opens the door for eight seconds. Eight. Not nine. Plan your portals before you press it.', 'Kammer vier. Der Schalter öffnet die Tür für acht Sekunden. Acht. Nicht neun. Plane deine Portale, bevor du drückst.']],
  d4: [['Just in time! The door and I are both impressed.', 'Gerade noch rechtzeitig! Die Tür und ich sind beeindruckt.']],
  t5: [['Chamber five. A laser. Completely harmless, it only looks dangerous. Send the beam through your portals to the receiver.', 'Kammer fünf. Ein Laser. Völlig harmlos, er sieht nur gefährlich aus. Schick den Strahl durch deine Portale zum Empfänger.']],
  d5: [['Beam received! You just redirected light through a hole in space. Write that on your CV.', 'Strahl empfangen! Du hast gerade Licht durch ein Loch im Raum umgeleitet. Schreib das in deinen Lebenslauf.']],
  t6: [['Chamber six. The catapult plate throws you across the room. Where you land is up to your portals.', 'Kammer sechs. Die Katapultplatte wirft dich quer durch den Raum. Wo du landest, entscheiden deine Portale.']],
  d6: [['Six chambers passed! Catapult, laser, countdown. But we did not stop building: three more chambers are waiting for you.', 'Sechs Kammern bestanden! Katapult, Laser, Countdown. Aber wir haben weitergebaut: Drei weitere Kammern warten auf dich.']],
  t7: [['Chamber seven. Two buttons, two cubes. One cube is resting on a shelf. It likes it up there. Please disturb it anyway.', 'Kammer sieben. Zwei Knöpfe, zwei Würfel. Ein Würfel ruht oben auf dem Regal. Er mag es da oben. Bitte stör ihn trotzdem.']],
  d7: [['Both buttons pressed! Two cubes, one plan. That is called teamwork, even if you did all the work.', 'Beide Knöpfe gedrückt! Zwei Würfel, ein Plan. Das nennt man Teamarbeit, auch wenn du alles allein gemacht hast.']],
  t8: [['Chamber eight. Seven seconds, one pit full of lemonade. Swimming is not part of the test.', 'Kammer acht. Sieben Sekunden, eine Grube voller Limonade. Schwimmen gehört nicht zum Test.']],
  d8: [['Fast and dry! The lemonade is a little disappointed.', 'Schnell und trocken! Die Limonade ist ein bisschen enttäuscht.']],
  t9: [['Chamber nine. The laser only works with a cube on its button. The cube is on the wrong side. Of course it is.', 'Kammer neun. Der Laser läuft nur mit einem Würfel auf seinem Knopf. Der Würfel liegt auf der falschen Seite. Natürlich.']],
  d9: [['Nine chambers passed! Three more are ready, but each one only opens after a certain job in town. Ask me in the chat which one.', 'Neun Kammern bestanden! Drei weitere sind fertig, aber jede öffnet erst nach einer bestimmten Aufgabe in der Stadt. Frag mich im Chat, welche.']],
  t10: [['Chamber ten. You helped Lio with his laser show, so this should feel familiar. Except the receiver hangs from the ceiling.', 'Kammer zehn. Du hast Lio bei seiner Lasershow geholfen, das kommt dir also bekannt vor. Nur hängt der Empfänger an der Decke.']],
  d10: [['Straight up! Physics says thank you.', 'Senkrecht nach oben! Die Physik sagt danke.']],
  t11: [['Chamber eleven. Two cages. The cube is in one, the button in the other. You know how locked doors work by now.', 'Kammer elf. Zwei Käfige. Der Würfel ist im einen, der Knopf im anderen. Wie verschlossene Türen funktionieren, weißt du ja inzwischen.']],
  d11: [['Out of both cages! Luca would be proud.', 'Raus aus beiden Käfigen! Luca wäre stolz.']],
  t12: [['Chamber twelve, the last one. Two ID scanners, and each one wants a different face. You know that trick from the harbor.', 'Kammer zwölf, die letzte. Zwei Ausweisscanner, und jeder will ein anderes Gesicht. Den Trick kennst du vom Hafen.']],
  d12: [['All twelve chambers passed! Cubes, lasers, cages and two faces. The Sungate test center is proud of you. And so am I.', 'Alle zwölf Kammern bestanden! Würfel, Laser, Käfige und zwei Gesichter. Das Sungate-Testzentrum ist stolz auf dich. Und ich auch.']],
  bath: [["Don't worry, that's not acid. It's lemonade. We tested it.", 'Keine Sorge, das ist keine Säure. Das ist Limonade. Haben wir getestet.']]
};

// ---------- Gebäude auf der Baustelle (Stufen 0–5) ----------
function tcStage(n, fn) { const H = hb(); const boxes = []; fn(H, (x0, y0, z0, x1, y1, z1) => boxes.push(addBox(x0, y0, z0, x1, y1, z1, null, { visible: false }))); const g = H.finish(); if (n !== 'base') TC.stages[n] = { g, boxes }; }
function buildTestCenter() {
  const X0 = -74, X1 = -60, Z0 = 4, Z1 = 18, CX = -67, CZ = 11;
  const cols = []; for (const x of [X0 + 0.3, CX, X1 - 0.3]) for (const z of [Z0 + 0.3, CZ, Z1 - 0.3]) cols.push([x, z]);
  const floorStage = (H, B, y) => {
    for (const [x, z] of cols) { H.add('metal', new THREE.BoxGeometry(0.4, 4, 0.4), M4(x, y + 2, z), '#c84b2f'); B(x - 0.2, y, z - 0.2, x + 0.2, y + 4, z + 0.2); }
    H.add('concrete', new THREE.BoxGeometry(14.4, 0.3, 14.4), M4(CX, y + 4.15, CZ), '#b9b4ab'); B(X0 - 0.2, y + 4, Z0 - 0.2, X1 + 0.2, y + 4.3, Z1 + 0.2);
    for (const z of [Z0 + 0.3, Z1 - 0.3]) H.add('metal', new THREE.BoxGeometry(14, 0.35, 0.25), M4(CX, y + 3.85, z), '#c84b2f');
  };
  // 0: Fundament, Kran, Baumaterial (bis zur Eröffnung)
  tcStage('base', (H, B) => { H.add('concrete', new THREE.BoxGeometry(14.6, 0.4, 14.6), M4(CX, 0.35, CZ), '#a8a39b'); B(X0 - 0.3, 0.15, Z0 - 0.3, X1 + 0.3, 0.55, Z1 + 0.3); });
  tcStage(0, (H, B) => {
    for (let k = 0; k < 9; k++) H.add('metal', new THREE.CylinderGeometry(0.03, 0.03, 1.2, 5), M4(cols[k][0], 1.1, cols[k][1]), '#8a5a3a');
    const mx = X1 - 2, mz = Z0 + 2.5;   // Turmdrehkran
    for (let y = 0; y < 26; y += 2) { H.add('metal', new THREE.BoxGeometry(1.4, 0.08, 0.08), M4(mx, y + 0.6, mz - 0.7), '#ffc93c'); H.add('metal', new THREE.BoxGeometry(1.4, 0.08, 0.08), M4(mx, y + 0.6, mz + 0.7), '#ffc93c'); H.add('metal', new THREE.BoxGeometry(0.08, 0.08, 1.4), M4(mx - 0.7, y + 0.6, mz), '#ffc93c'); H.add('metal', new THREE.BoxGeometry(0.08, 0.08, 1.4), M4(mx + 0.7, y + 0.6, mz), '#ffc93c'); }
    for (const [dx, dz] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) H.add('metal', new THREE.BoxGeometry(0.12, 26, 0.12), M4(mx + dx, 13.6, mz + dz), '#ffc93c');
    B(mx - 0.8, 0.15, mz - 0.8, mx + 0.8, 26.5, mz + 0.8);
    H.add('metal', new THREE.BoxGeometry(24, 0.9, 0.9), M4(mx - 7, 27, mz), '#ffc93c'); H.add('metal', new THREE.BoxGeometry(2, 2, 2.4), M4(mx, 28.2, mz), '#f4f1ec');
    H.add('concrete', new THREE.BoxGeometry(2.5, 1.6, 2.5), M4(mx + 6, 27.2, mz), '#8d8a86'); H.add('metal', new THREE.CylinderGeometry(0.02, 0.02, 14, 4), M4(mx - 14, 20, mz), '#2b2d33');
    H.add('wood', new THREE.BoxGeometry(2.4, 0.5, 1.2), M4(mx - 14, 12.6, mz), '#c49a6c');
    for (let k = 0; k < 4; k++) H.add('metal', new THREE.BoxGeometry(5, 0.25, 0.3), M4(X0 + 3, 0.28 + k * 0.26, Z1 + 1.2 + (k % 2) * 0.05), '#c84b2f');
  });
  tcStage(1, (H, B) => floorStage(H, B, 0.55));
  tcStage(2, (H, B) => floorStage(H, B, 4.85));
  tcStage(3, (H, B) => { floorStage(H, B, 9.15); for (const [x0, z0, x1, z1] of [[X0, Z0, X1, Z0 + 0.25], [X0, Z1 - 0.25, CX - 1.4, Z1], [CX + 1.4, Z1 - 0.25, X1, Z1], [X0, Z0, X0 + 0.25, Z1], [X1 - 0.25, Z0, X1, Z1]]) { H.add('glass', new THREE.BoxGeometry(x1 - x0, 4, z1 - z0), M4((x0 + x1) / 2, 2.55, (z0 + z1) / 2), '#ffffff'); B(x0, 0.55, z0, x1, 4.55, z1); } });
  // 4: Fassade (weiße Bänder, Glas), Logo noch dunkel
  tcStage(4, (H, B) => {
    for (const y of [4.55, 8.85, 13.15]) { H.add('plain', new THREE.BoxGeometry(14.6, 0.7, 14.6), M4(CX, y, CZ), '#f4f1ec'); }
    for (const y of [6.7, 11]) for (const [x0, z0, x1, z1] of [[X0, Z0, X1, Z0 + 0.25], [X0, Z1 - 0.25, X1, Z1], [X0, Z0, X0 + 0.25, Z1], [X1 - 0.25, Z0, X1, Z1]]) H.add('glass', new THREE.BoxGeometry(x1 - x0, 3.6, z1 - z0), M4((x0 + x1) / 2, y, (z0 + z1) / 2), '#ffffff');
    H.add('plain', new THREE.BoxGeometry(14.6, 0.5, 14.6), M4(CX, 13.6, CZ), '#e9e6e1');
  });
  // 5: fertig – Vordach, Eingang, leuchtendes Logo
  tcStage(5, (H, B) => {
    H.add('plain', rb(6, 0.3, 3, 0.05), M4(CX, 4.0, Z1 + 1.3), '#16213e'); for (const x of [CX - 2.7, CX + 2.7]) H.add('metal', new THREE.CylinderGeometry(0.08, 0.08, 3.5, 10), M4(x, 2.25, Z1 + 2.5), '#c8ccd2');
    H.add('glow', new THREE.BoxGeometry(5.6, 0.05, 0.1), M4(CX, 3.84, Z1 + 2.75), '#ffe2b0');
    H.add('plain', rb(2.6, 3.4, 0.12, 0.02), M4(CX, 2.25, Z1 + 0.05), '#2b3440'); H.add('glass', new THREE.BoxGeometry(2.2, 3.0, 0.05), M4(CX, 2.1, Z1 + 0.13), '#ffffff');
    H.add('glow', new THREE.BoxGeometry(2.2, 0.06, 0.06), M4(CX, 3.7, Z1 + 0.15), '#ffc93c');
  });
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.6), new THREE.MeshBasicMaterial({ map: canvasTex(1024, 296, g => { g.clearRect(0, 0, 1024, 296); sgLogo(g, 150, 140, 250); }, { repeat: false }), transparent: true, toneMapped: false }));
  logo.position.set(CX + 1.2, 15.6, Z1 + 0.05); scene.add(logo); TC.logo = logo;
  const logoBack = new THREE.Mesh(new THREE.BoxGeometry(9.6, 3, 0.25), new THREE.MeshStandardMaterial({ color: '#16213e', roughness: 0.6 })); logoBack.position.set(CX + 1.2, 15.6, Z1 - 0.1); scene.add(logoBack); TC.logoBack = logoBack;
  // Tor im Südzaun, öffnet zur Eröffnung
  // knapp vor der Zaunlinie: offen schiebt es sich vor den Zaun (in derselben Ebene flackerten beide Gitter)
  TC.gate = addDoor('sgGate', -69.2, 0.15, 20.06, -64.8, 5, 20.16, { mat: 'fence', slide: new Vector3(4.3, 0, 0), speed: 0.5 });
  hotspot(new Vector3(CX, 1.3, Z1 + 1.2), () => L('Enter the Sungate test center', 'Sungate-Testzentrum betreten'), () => enterTests()).tc = true;
  buildChambers();
  updateTestCenter(true);
}
function tcLevel() { return soloDone(); }
function updateTestCenter(force) {
  const n = soloDone(); if (n === TC.stage && !force) return;
  const was = TC.stage; TC.stage = n;
  const open = n >= SOLO.length;
  TC.stages.forEach((s, i) => { const vis = i === 0 ? !open : i === 5 ? open : n >= i; s.g.visible = vis; for (const b of s.boxes) b.off = !vis; });
  TC.logo.visible = TC.logoBack.visible = n >= 4; TC.logo.material.color.set(open ? '#ffffff' : '#555a66');
  TC.gate.forceOpen = open;
  for (const h of switches) if (h.tc) h.enabled = open;
  if (open && SG_SITE_SIGN && !TC.signSwapped) { TC.signSwapped = true; SG_SITE_SIGN.material.map = sgPoster(1024, 384, L(['Now open:', 'Sungate test center'], ['Jetzt geöffnet:', 'Sungate-Testzentrum']), L('Real cake. Real windows. Come on in!', 'Echter Kuchen. Echte Fenster. Komm rein!'), { bg: '#1b2a4a' }); SG_SITE_SIGN.material.needsUpdate = true; }
  if (open && was >= 0 && was < n && !state.tcOpen) { state.tcOpen = true; saveProgress(); sunny.queue = { line: SUNNY_TEST.open[0], t: 9, force: true }; }
  if (open) state.tcOpen = true;
}

// ---------- Testkammern (abseits der Stadt, wie die Wohnungen) ----------
const CW = { col: '#c3c8cf' }, CF = { col: '#dfe2e6' };
function chamberShell(x0, z0, x1, z1, h, title, num, o = {}) {
  addBox(o.fx0 ?? x0 - 0.5, -1, z0 - 0.5, o.fx1 ?? x1 + 0.5, 0, z1 + 0.5, 'concrete', CF);
  addBox(x0 - 0.5, 0, z0 - 0.5, x0, h, z1 + 0.5, 'concrete', CW);
  if (o.gx) { addBox(x1, 0, z0 - 0.5, x1 + 0.5, h, o.gx[0], 'concrete', CW); addBox(x1, 0, o.gx[1], x1 + 0.5, h, z1 + 0.5, 'concrete', CW); addBox(x1, 3.2, o.gx[0], x1 + 0.5, h, o.gx[1], 'concrete', CW); }
  else addBox(x1, 0, z0 - 0.5, x1 + 0.5, h, z1 + 0.5, 'concrete', CW);
  addBox(x0, 0, z0 - 0.5, x1, h, z0, 'concrete', CW);
  if (o.gz) { addBox(x0, 0, z1, o.gz[0], h, z1 + 0.5, 'concrete', CW); addBox(o.gz[1], 0, z1, x1, h, z1 + 0.5, 'concrete', CW); addBox(o.gz[0], 3.2, z1, o.gz[1], h, z1 + 0.5, 'concrete', CW); }
  else addBox(x0, 0, z1, x1, h, z1 + 0.5, 'concrete', CW);
  addBox(x0 - 0.5, h, z0 - 0.5, x1 + 0.5, h + 0.15, z1 + 0.5, 'glass');
  for (const [a, b, c, d] of [[x0, z0, x1, z0 + 0.06], [x0, z1 - 0.06, x1, z1], [x0, z0, x0 + 0.06, z1], [x1 - 0.06, z0, x1, z1]]) addGeo('glow', new THREE.BoxGeometry(c - a, 0.12, d - b), M4((a + c) / 2, h - 0.3, (b + d) / 2), '#e8f6ff');
  // Kammerschild mit Logo und Nummer
  const t = canvasTex(512, 640, g => { g.fillStyle = '#f4f1ec'; g.fillRect(0, 0, 512, 640); sgLogo(g, 120, 110, 150, { light: false }); g.fillStyle = '#16213e'; g.font = '800 230px Montserrat, Arial'; g.textAlign = 'left'; g.fillText(num, 40, 430); g.fillStyle = '#ff7a3d'; g.fillRect(40, 470, 432, 10); g.fillStyle = '#16213e'; g.font = '700 44px Montserrat, Arial'; g.fillText(title, 40, 550, 440); g.font = '500 28px Montserrat, Arial'; g.fillStyle = '#6b7280'; g.fillText(L('Real cake guaranteed', 'Echter Kuchen garantiert'), 40, 600); }, { repeat: false });
  return t;
}
function exitBooth(x, z, ry) {   // Ausgangsbereich mit Licht
  addGeo('glow', new THREE.CircleGeometry(1.1, 24), M4(x, 0.02, z, ry, 1, 1, 1, -Math.PI / 2), '#9be8ff');
}
function buildChambers() {
  // Kammer 1 – Würfel durch Portale auf den Knopf hinter dem Zaun
  { const X = 1300, Z = 0;
    const sign = chamberShell(X, Z, X + 14, Z + 20, 7, L('First steps', 'Erste Schritte'), '01', { gz: [X + 9, X + 12] });
    addSign(sign, X + 0.52, 3, Z + 4, 1.6, 2, Math.PI / 2, false);
    addBox(X, 0, Z + 10, X + 14, 7, Z + 10.1, 'fence', { shoot: true });   // Zaun: sehen und schießen ja, durchgehen nein
    TC.p1a = panel(X, 0, Z + 5, X + 0.3, 4, Z + 8.5);
    TC.p1b = panel(X + 13.7, 0, Z + 13, X + 14, 4, Z + 16.5);
    TC.crates.t1 = addCrate('t1Crate', X + 9, 0, Z + 4, 'test1');
    TC.buttons.t1 = addButton('t1Btn', X + 5, 0, Z + 15);
    TC.doors.t1 = addDoor('t1Door', X + 9.4, 0, Z + 19.6, X + 11.6, 3, Z + 19.9, { col: '#ffc93c', stripe: true, cond: () => TC.buttons.t1.pressed });
    addBox(X + 9, 0, Z + 20.4, X + 12, 0.02, Z + 24, 'concrete', CF); addBox(X + 8.5, 0, Z + 20, X + 9, 4, Z + 24.5, 'concrete', CW); addBox(X + 12, 0, Z + 20, X + 12.5, 4, Z + 24.5, 'concrete', CW); addBox(X + 8.5, 0, Z + 24, X + 12.5, 4, Z + 24.5, 'concrete', CW); addBox(X + 8.5, 4, Z + 20, X + 12.5, 4.2, Z + 24.5, 'concrete', CW);
    exitBooth(X + 10.5, Z + 22.5, 0); TC.goal1 = new Vector3(X + 10.5, 0.9, Z + 22.5);
    TC.start1 = { pos: new Vector3(X + 3, 0, Z + 2.5), yaw: Math.PI };
    hotspot(new Vector3(X + 1.2, 1.3, Z + 1), () => L('Leave the test center', 'Testzentrum verlassen'), () => leaveTests()).tc = true;
  }
  // Kammer 2 – Schwung: vom Sims ins Bodenportal, aus der Westwand über das Limonadenbecken
  { const X = 1300, Z = 60, W = 12;
    const sign = chamberShell(X, Z, X + 30, Z + W, 14, L('Momentum', 'Schwung'), '02', { fx0: X + 6, gz: [X + 12, X + 14.5] });
    TC.c2X = X;
    addSign(sign, X + 29.48, 10.5, Z + 3, 1.6, 2, -Math.PI / 2, false);
    addBox(X + 22, 0, Z, X + 30, 8, Z + W, 'concrete', CW);   // hoher Sims (oben 8 m)
    TC.p2floor = panel(X + 16.5, -0.02, Z + 3.5, X + 21.5, 0.05, Z + 8.5);
    addBox(X + 15, 0, Z, X + 15.1, 14, Z + W, 'fence', { shoot: true });   // Zaun zwischen Grube und Landeplatz
    addBox(X, -8, Z, X + 6, -7.6, Z + W, 'concrete', CW);                       // Beckenboden (Landeplatz x 6–15 ist der normale Boden)
    const goo = new THREE.Mesh(new THREE.PlaneGeometry(6, W), new THREE.MeshStandardMaterial({ color: '#ffe066', emissive: '#ffb400', emissiveIntensity: 0.35, roughness: 0.15, transparent: true, opacity: 0.92 }));
    goo.rotation.x = -Math.PI / 2; goo.position.set(X + 3, -2.2, Z + W / 2); scene.add(goo);
    addBox(X, -8, Z - 0.5, X + 6, 0, Z, 'concrete', CW); addBox(X, -8, Z + W, X + 6, 0, Z + W + 0.5, 'concrete', CW); addBox(X - 0.5, -8, Z, X, 0, Z + W, 'concrete', CW); addBox(X + 6, -8, Z, X + 6.05, 0, Z + W, 'concrete', CW);
    TC.p2wall = panel(X + 0.0, 1.0, Z + 4.2, X + 0.3, 5.6, Z + 7.8);
    TC.doors.t2 = addDoor('t2Door', X + 12.2, 0, Z + W - 0.4, X + 14.3, 3, Z + W - 0.1, { col: '#ffc93c', stripe: true, cond: () => player.body.pos.x < X + 15 && player.body.pos.x > X + 6 && player.body.pos.y < 3 && Math.abs(player.body.pos.z - Z - W / 2) < W });
    addBox(X + 12, 0, Z + W, X + 14.5, 0.02, Z + W + 4, 'concrete', CF); addBox(X + 11.5, 0, Z + W, X + 12, 4, Z + W + 4.5, 'concrete', CW); addBox(X + 14.5, 0, Z + W, X + 15, 4, Z + W + 4.5, 'concrete', CW); addBox(X + 11.5, 0, Z + W + 4, X + 15, 4, Z + W + 4.5, 'concrete', CW); addBox(X + 11.5, 4, Z + W, X + 15, 4.2, Z + W + 4.5, 'concrete', CW);
    exitBooth(X + 13.25, Z + W + 2.2, 0); TC.goal2 = new Vector3(X + 13.25, 0.9, Z + W + 2.2);
    TC.start2 = { pos: new Vector3(X + 27.5, 8, Z + 6), yaw: Math.PI / 2 };
    hotspot(new Vector3(X + 29.4, 9.3, Z + 1.2), () => L('Leave the test center', 'Testzentrum verlassen'), () => leaveTests()).tc = true;
  }
  // Kammer 3 – Würfel hinter dem Störfeld, Knopf oben auf der Galerie
  { const X = 1300, Z = 120;
    const sign = chamberShell(X, Z, X + 22, Z + 16, 11, L('Combination', 'Kombination'), '03', { gx: [Z + 8, Z + 11.5] });
    addSign(sign, X + 21.48, 3, Z + 13, 1.6, 2, -Math.PI / 2, false);
    addBox(X, 0, Z + 4.5, X + 5, 11, Z + 4.8, 'concrete', CW);   // Spender-Raum (x 0..5, z 0..4.5), offen nach Osten über das Störfeld
    addJammer(X + 5, 0, Z + 0.2, X + 5.3, 4, Z + 4.3);
    addBox(X + 5, 4, Z, X + 5.3, 11, Z + 4.5, 'concrete', CW);
    TC.p3disp = panel(X, 0, Z + 1, X + 0.3, 3.6, Z + 3.6);
    TC.crates.t3 = addCrate('t3Crate', X + 2.5, 0, Z + 2.2, 'test3');
    TC.p3floor = panel(X + 9, -0.02, Z + 8, X + 11.5, 0.05, Z + 10.5);
    addBox(X + 13, 0, Z, X + 22, 6, Z + 5, 'concrete', CW);   // Galerie (oben 6 m) mit Gittergeländer (durchschießbar)
    addBox(X + 13, 6, Z + 4.9, X + 22, 7.2, Z + 5, 'fence', { shoot: true }); addBox(X + 12.9, 6, Z, X + 13, 7.2, Z + 5, 'fence', { shoot: true });
    TC.p3high = panel(X + 15.5, 6.8, Z, X + 19.5, 10.8, Z + 0.3);
    TC.buttons.t3 = addButton('t3Btn', X + 17.5, 6, Z + 3.7);
    TC.doors.t3 = addDoor('t3Door', X + 21.6, 0, Z + 8.4, X + 21.9, 3, Z + 11.1, { col: '#ffc93c', stripe: true, cond: () => TC.buttons.t3.pressed });
    addBox(X + 22, 0, Z + 8, X + 26, 0.02, Z + 11.5, 'concrete', CF); addBox(X + 22, 0, Z + 7.5, X + 26.5, 4, Z + 8, 'concrete', CW); addBox(X + 22, 0, Z + 11.5, X + 26.5, 4, Z + 12, 'concrete', CW); addBox(X + 26, 0, Z + 7.5, X + 26.5, 4, Z + 12, 'concrete', CW); addBox(X + 22, 4, Z + 7.5, X + 26.5, 4.2, Z + 12, 'concrete', CW);
    exitBooth(X + 24, Z + 9.75, 0); TC.goal3 = new Vector3(X + 24, 0.9, Z + 9.75);
    TC.start3 = { pos: new Vector3(X + 12, 0, Z + 14), yaw: 0 };
    hotspot(new Vector3(X + 13.5, 1.3, Z + 15.4), () => L('Leave the test center', 'Testzentrum verlassen'), () => leaveTests()).tc = true;
  }
  buildChambers2(); buildChambers3(); buildChambers4();
}
// Ausgang hinter einer Tür: kurzer Gang mit Lichtfeld (Tür in der Ostwand bei x1, Öffnung z0..z1)
function exitEast(x1, z0, z1, n) {
  addBox(x1 + 0.5, 0, z0, x1 + 4.5, 0.02, z1, 'concrete', CF);
  addBox(x1 + 0.5, 0, z0 - 0.5, x1 + 5, 4, z0, 'concrete', CW); addBox(x1 + 0.5, 0, z1, x1 + 5, 4, z1 + 0.5, 'concrete', CW); addBox(x1 + 4.5, 0, z0 - 0.5, x1 + 5, 4, z1 + 0.5, 'concrete', CW);
  addBox(x1 + 0.5, 4, z0 - 0.5, x1 + 5, 4.15, z1 + 0.5, 'glass');
  exitBooth(x1 + 2.5, (z0 + z1) / 2, 0); TC['goal' + n] = new Vector3(x1 + 2.5, 0.9, (z0 + z1) / 2);
}
function exitSouth(x0, x1, z1, n) {
  addBox(x0, 0, z1 + 0.5, x1, 0.02, z1 + 4.5, 'concrete', CF);
  addBox(x0 - 0.5, 0, z1 + 0.5, x0, 4, z1 + 5, 'concrete', CW); addBox(x1, 0, z1 + 0.5, x1 + 0.5, 4, z1 + 5, 'concrete', CW); addBox(x0 - 0.5, 0, z1 + 4.5, x1 + 0.5, 4, z1 + 5, 'concrete', CW);
  addBox(x0 - 0.5, 4, z1 + 0.5, x1 + 0.5, 4.15, z1 + 5, 'glass');
  exitBooth((x0 + x1) / 2, z1 + 2.5, 0); TC['goal' + n] = new Vector3((x0 + x1) / 2, 0.9, z1 + 2.5);
}
function buildChambers2() {
  // Kammer 4 – Countdown: der Schalter öffnet die Tür hinter dem Zaun für 8 Sekunden
  { const X = 1300, Z = 180;
    const sign = chamberShell(X, Z, X + 24, Z + 14, 8, L('Countdown', 'Countdown'), '04', { gx: [Z + 5, Z + 7.5] });
    addSign(sign, X + 0.52, 3, Z + 7, 1.6, 2, Math.PI / 2, false);
    addBox(X + 12, 0, Z, X + 12.1, 8, Z + 14, 'fence', { shoot: true });
    TC.p4a = panel(X + 6, 0, Z, X + 9, 3.6, Z + 0.3);
    TC.p4b = panel(X + 15, 0, Z + 13.7, X + 18, 3.6, Z + 14);
    TC.sw4 = addSwitch('t4Sw', X + 2.5, 0, Z + 11.5, Math.PI, L('Open the door (8 s)', 'Tür öffnen (8 s)'), () => { TC.t4until = performance.now() + 8000; TC.t4tick = 9; sfx.button(); });
    TC.doors.t4 = addDoor('t4Door', X + 23.6, 0, Z + 5.4, X + 23.9, 3, Z + 7.1, { col: '#ffc93c', stripe: true, speed: 2.2, cond: () => performance.now() < (TC.t4until || 0) });
    exitEast(X + 24, Z + 5, Z + 7.5, 4);
    TC.start4 = { pos: new Vector3(X + 3, 0, Z + 3), yaw: -Math.PI / 2 };
    hotspot(new Vector3(X + 1.2, 1.3, Z + 1), () => L('Leave the test center', 'Testzentrum verlassen'), () => leaveTests()).tc = true;
  }
  // Kammer 5 – Laser: Strahl aus der Westwand durch die Portale zum Empfänger hoch an der Südwand
  { const X = 1300, Z = 240;
    const sign = chamberShell(X, Z, X + 20, Z + 16, 10, L('Redirection', 'Umlenkung'), '05', { gz: [X + 15, X + 17.5] });
    addSign(sign, X + 0.52, 3, Z + 10, 1.6, 2, Math.PI / 2, false);
    TC.t5emit = new Vector3(X + 0.6, 1.5, Z + 3);
    addBox(X, 0.9, Z + 2.4, X + 0.55, 2.1, Z + 3.6, 'metal', { col: '#2f343b' });   // Sender
    addGeo('glow', new THREE.CylinderGeometry(0.16, 0.16, 0.06, 16), M4(X + 0.58, 1.5, Z + 3, 0, 1, 1, 1, 0, Math.PI / 2), '#ff3030');
    TC.p5a = panel(X + 19.7, 0, Z + 2.2, X + 20, 3.2, Z + 3.8);
    TC.p5b = panel(X + 9, 5, Z, X + 11, 8, Z + 0.3);
    TC.t5catch = { min: new Vector3(X + 8.6, 5.6, Z + 15.2), max: new Vector3(X + 11.4, 8.4, Z + 16.1) };   // Empfänger (großzügig, der Strahl trifft je nach Portalsitz etwas versetzt)
    addBox(X + 8.8, 5.8, Z + 15.75, X + 11.2, 8.2, Z + 16, 'metal', { col: '#2f343b' });
    TC.t5ring = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.09, 10, 40), new THREE.MeshBasicMaterial({ color: '#ff5050', toneMapped: false }));
    TC.t5ring.position.set(X + 10, 7, Z + 15.7); scene.add(TC.t5ring);
    TC.t5lens = new THREE.Mesh(new THREE.CircleGeometry(0.6, 32), new THREE.MeshBasicMaterial({ color: '#401010', toneMapped: false }));
    TC.t5lens.position.set(X + 10, 7, Z + 15.72); TC.t5lens.rotation.y = Math.PI; scene.add(TC.t5lens);
    TC.doors.t5 = addDoor('t5Door', X + 15.4, 0, Z + 15.6, X + 17.1, 3, Z + 15.9, { col: '#ffc93c', stripe: true, cond: () => !!TC.t5on });
    exitSouth(X + 15, X + 17.5, Z + 16, 5);
    TC.start5 = { pos: new Vector3(X + 5, 0, Z + 12), yaw: 0 };
    hotspot(new Vector3(X + 1.2, 1.3, Z + 15), () => L('Leave the test center', 'Testzentrum verlassen'), () => leaveTests()).tc = true;
    TC.t5segs = beamSegs();
  }
  // Kammer 6 – Katapult: die Platte wirft dich zur Ostwand; mit Portalen landest du oben auf dem Sims über dem Start
  { const X = 1300, Z = 300, W = 12;
    const sign = chamberShell(X, Z, X + 32, Z + W, 16, L('Catapult', 'Katapult'), '06', { fx1: X + 10 });
    addSign(sign, X + 0.52, 3, Z + 3, 1.6, 2, Math.PI / 2, false);
    TC.c6X = X;
    // Grube mit Limonade (x 10..32)
    addBox(X + 10, -8.4, Z - 0.5, X + 32.5, -8, Z + W + 0.5, 'concrete', CW);
    addBox(X + 10, -8, Z - 0.5, X + 32, 0, Z, 'concrete', CW); addBox(X + 10, -8, Z + W, X + 32, 0, Z + W + 0.5, 'concrete', CW); addBox(X + 32, -8, Z - 0.5, X + 32.5, 0, Z + W + 0.5, 'concrete', CW);
    addBox(X + 10, -8, Z, X + 10.05, 0, Z + W, 'concrete', CW);
    const goo = new THREE.Mesh(new THREE.PlaneGeometry(22, W), new THREE.MeshStandardMaterial({ color: '#ffe066', emissive: '#ffb400', emissiveIntensity: 0.35, roughness: 0.15, transparent: true, opacity: 0.92 }));
    goo.rotation.x = -Math.PI / 2; goo.position.set(X + 21, -2.2, Z + W / 2); scene.add(goo);
    addBox(X + 9.9, 0, Z, X + 10.1, 1.1, Z + W, 'fence', { shoot: true });   // Geländer an der Grubenkante
    // Katapultplatte
    TC.t6pad = new Vector3(X + 6, 0, Z + 6);
    addBox(X + 4.9, 0, Z + 4.9, X + 7.1, 0.12, Z + 7.1, 'metal', { col: '#2f343b' });
    TC.t6glow = new THREE.Mesh(new THREE.CircleGeometry(0.85, 32), new THREE.MeshBasicMaterial({ color: '#7ff3ff', transparent: true, opacity: 0.85, toneMapped: false }));
    TC.t6glow.rotation.x = -Math.PI / 2; TC.t6glow.position.set(X + 6, 0.13, Z + 6); scene.add(TC.t6glow);
    for (let k = 0; k < 3; k++) addGeo('glow', new THREE.BoxGeometry(0.5, 0.02, 0.12), M4(X + 7.4 + k * 0.7, 0.03, Z + 6), '#ffc93c');   // Pfeile Richtung Ostwand
    // Zielplatte an der Ostwand (knapp portalgroß: das Portal sitzt dann genau in der Flugbahn)
    TC.p6a = panel(X + 31.7, 5.9, Z + 5.2, X + 32, 8.5, Z + 6.8);
    // Sims über dem Start (oben 10 m) mit Platte an der Nordwand und dem Ausgang am Südende
    addBox(X, 9.5, Z, X + 2.2, 10, Z + W, 'concrete', CW);
    addBox(X + 2.1, 10, Z + 1.2, X + 2.2, 11.1, Z + W, 'fence', { shoot: true });
    TC.p6b = panel(X + 0.2, 10.6, Z, X + 2.0, 14, Z + 0.3);   // etwas über dem Sims, damit man sie von der Grubenkante aus sieht
    exitBooth(X + 1.1, Z + W - 1.6, 0); TC.goal6 = new Vector3(X + 1.1, 10.9, Z + W - 1.6);
    TC.start6 = { pos: new Vector3(X + 7.5, 0, Z + 9.5), yaw: -Math.PI / 2 };
    hotspot(new Vector3(X + 1.2, 1.3, Z + W - 1), () => L('Leave the test center', 'Testzentrum verlassen'), () => leaveTests()).tc = true;
  }
}
function buildChambers3() {
  // Kammer 7 – Doppelt: zwei Würfel, zwei Knöpfe hinter dem Zaun; der zweite Würfel liegt oben auf dem Regal
  { const X = 1300, Z = 360;
    const sign = chamberShell(X, Z, X + 24, Z + 16, 10, L('Double', 'Doppelt'), '07', { gx: [Z + 6, Z + 8.5] });
    addSign(sign, X + 0.52, 3, Z + 8, 1.6, 2, Math.PI / 2, false);
    addBox(X + 12, 0, Z, X + 12.1, 10, Z + 16, 'fence', { shoot: true });
    addBox(X, 0, Z + 11, X + 5, 6, Z + 16, 'concrete', CW);   // Regal (oben 6 m)
    TC.p7shelf = panel(X, 6, Z + 12, X + 0.3, 9.6, Z + 15);
    TC.p7a = panel(X + 5, 0, Z, X + 8.5, 3.6, Z + 0.3);
    TC.p7b = panel(X + 15, 0, Z + 15.7, X + 18.5, 3.6, Z + 16);
    TC.crates.t7a = addCrate('t7CrateA', X + 8, 0, Z + 4, 'test7');
    TC.crates.t7b = addCrate('t7CrateB', X + 2.5, 6, Z + 13.5, 'test7');
    TC.buttons.t7a = addButton('t7BtnA', X + 16, 0, Z + 4);
    TC.buttons.t7b = addButton('t7BtnB', X + 20, 0, Z + 11);
    TC.doors.t7 = addDoor('t7Door', X + 23.6, 0, Z + 6.4, X + 23.9, 3, Z + 8.1, { col: '#ffc93c', stripe: true, cond: () => TC.buttons.t7a.pressed && TC.buttons.t7b.pressed });
    exitEast(X + 24, Z + 6, Z + 8.5, 7);
    TC.start7 = { pos: new Vector3(X + 3, 0, Z + 3), yaw: -Math.PI / 2 };
    hotspot(new Vector3(X + 1.2, 1.3, Z + 1), () => L('Leave the test center', 'Testzentrum verlassen'), () => leaveTests()).tc = true;
  }
  // Kammer 8 – Sprint: der Schalter öffnet die Tür jenseits der Limonadengrube für 7 Sekunden
  { const X = 1300, Z = 420, W = 12;
    const sign = chamberShell(X, Z, X + 30, Z + W, 12, L('Sprint', 'Sprint'), '08', { fx1: X + 8, gx: [Z + 4.75, Z + 7.25] });
    addSign(sign, X + 0.52, 3, Z + 3, 1.6, 2, Math.PI / 2, false);
    addBox(X + 22, -1, Z - 0.5, X + 30.5, 0, Z + W + 0.5, 'concrete', CF);   // Boden jenseits der Grube
    addBox(X + 8, -8.4, Z - 0.5, X + 22, -8, Z + W + 0.5, 'concrete', CW);
    addBox(X + 8, -8, Z - 0.5, X + 22, 0, Z, 'concrete', CW); addBox(X + 8, -8, Z + W, X + 22, 0, Z + W + 0.5, 'concrete', CW);
    addBox(X + 8, -8, Z, X + 8.05, 0, Z + W, 'concrete', CW); addBox(X + 21.95, -8, Z, X + 22, 0, Z + W, 'concrete', CW);
    const goo = new THREE.Mesh(new THREE.PlaneGeometry(14, W), new THREE.MeshStandardMaterial({ color: '#ffe066', emissive: '#ffb400', emissiveIntensity: 0.35, roughness: 0.15, transparent: true, opacity: 0.92 }));
    goo.rotation.x = -Math.PI / 2; goo.position.set(X + 15, -2.2, Z + W / 2); scene.add(goo);
    addBox(X + 7.9, 0, Z, X + 8.1, 1.1, Z + W, 'fence', { shoot: true }); addBox(X + 21.9, 0, Z, X + 22.1, 1.1, Z + W, 'fence', { shoot: true });
    TC.p8a = panel(X + 4, 0, Z + W - 0.3, X + 7.5, 3.6, Z + W);
    TC.p8b = panel(X + 24, 0, Z + W - 0.3, X + 27.5, 3.6, Z + W);
    TC.sw8 = addSwitch('t8Sw', X + 2.5, 0, Z + W - 1.5, Math.PI, L('Open the door (7 s)', 'Tür öffnen (7 s)'), () => { TC.t8until = performance.now() + 7000; TC.t8tick = 8; sfx.button(); });
    TC.doors.t8 = addDoor('t8Door', X + 29.6, 0, Z + 5.15, X + 29.9, 3, Z + 6.85, { col: '#ffc93c', stripe: true, speed: 2.2, cond: () => performance.now() < (TC.t8until || 0) });
    exitEast(X + 30, Z + 4.75, Z + 7.25, 8);
    TC.c8X = X;
    TC.start8 = { pos: new Vector3(X + 3, 0, Z + 4), yaw: -Math.PI / 2 };
    hotspot(new Vector3(X + 1.2, 1.3, Z + 1), () => L('Leave the test center', 'Testzentrum verlassen'), () => leaveTests()).tc = true;
  }
  // Kammer 9 – Staffel: erst den Würfel hinter dem Zaun holen (er schaltet den Laser ein), dann den Strahl zum Empfänger lenken
  { const X = 1300, Z = 480;
    const sign = chamberShell(X, Z, X + 22, Z + 18, 10, L('Relay', 'Staffel'), '09', { gz: [X + 6, X + 8.5] });
    addSign(sign, X + 0.52, 3, Z + 12, 1.6, 2, Math.PI / 2, false);
    addBox(X + 11, 0, Z, X + 11.1, 10, Z + 18, 'fence', { shoot: true });
    TC.t9emit = new Vector3(X + 0.6, 1.5, Z + 4);
    addBox(X, 0.9, Z + 3.4, X + 0.55, 2.1, Z + 4.6, 'metal', { col: '#2f343b' });
    TC.t9lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 16), new THREE.MeshBasicMaterial({ color: '#401010', toneMapped: false }));
    TC.t9lamp.position.set(X + 0.58, 1.5, Z + 4); TC.t9lamp.rotation.z = Math.PI / 2; scene.add(TC.t9lamp);
    TC.buttons.t9 = addButton('t9Btn', X + 4, 0, Z + 10);
    TC.crates.t9 = addCrate('t9Crate', X + 18, 0, Z + 9, 'test9');
    TC.p9a = panel(X + 2, 0, Z, X + 5, 3.6, Z + 0.3);
    TC.p9b = panel(X + 14, 0, Z + 17.7, X + 17.5, 3.6, Z + 18);
    TC.p9east = panel(X + 21.7, 0, Z + 3.2, X + 22, 3.2, Z + 4.8);
    TC.p9high = panel(X + 6.2, 5.5, Z + 17.7, X + 8.2, 8.5, Z + 18);
    TC.t9catch = { min: new Vector3(X + 5.6, 5.6, Z - 0.1), max: new Vector3(X + 8.8, 8.4, Z + 0.8) };
    addBox(X + 6, 5.8, Z, X + 8.4, 8.2, Z + 0.25, 'metal', { col: '#2f343b' });
    TC.t9ring = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.09, 10, 40), new THREE.MeshBasicMaterial({ color: '#ff5050', toneMapped: false }));
    TC.t9ring.position.set(X + 7.2, 7, Z + 0.3); scene.add(TC.t9ring);
    TC.t9lens = new THREE.Mesh(new THREE.CircleGeometry(0.6, 32), new THREE.MeshBasicMaterial({ color: '#401010', toneMapped: false }));
    TC.t9lens.position.set(X + 7.2, 7, Z + 0.28); scene.add(TC.t9lens);
    TC.doors.t9 = addDoor('t9Door', X + 6.4, 0, Z + 17.6, X + 8.1, 3, Z + 17.9, { col: '#ffc93c', stripe: true, cond: () => !!TC.t9on });
    exitSouth(X + 6, X + 8.5, Z + 18, 9);
    TC.start9 = { pos: new Vector3(X + 5, 0, Z + 13), yaw: 0 };
    hotspot(new Vector3(X + 1.2, 1.3, Z + 15), () => L('Leave the test center', 'Testzentrum verlassen'), () => leaveTests()).tc = true;
    TC.t9segs = beamSegs();
  }
}
// Kammern 10–12: jede öffnet erst nach einer Nebenaufgabe in der Stadt (Lasershow, Ausgesperrt, Undercover)
function t10Ring(x, y, z) {
  TC.t10ring = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.09, 10, 40), new THREE.MeshBasicMaterial({ color: '#ff5050', toneMapped: false }));
  TC.t10ring.rotation.x = Math.PI / 2; TC.t10ring.position.set(x, y, z); scene.add(TC.t10ring);
  TC.t10lens = new THREE.Mesh(new THREE.CircleGeometry(0.6, 32), new THREE.MeshBasicMaterial({ color: '#401010', toneMapped: false }));
  TC.t10lens.rotation.x = Math.PI / 2; TC.t10lens.position.set(x, y + 0.02, z); scene.add(TC.t10lens);
}
function t12Scanner(x, y, z, ry, k) {
  addBox(x - 0.25, y, z - 0.25, x + 0.25, y + 1.1, z + 0.25, 'metal', { col: '#2f343b' });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.32), new THREE.MeshBasicMaterial({ color: '#ff4040', toneMapped: false }));
  scr.position.set(x - Math.sin(ry) * 0.26, y + 1.2, z - Math.cos(ry) * 0.26); scr.rotation.y = ry + Math.PI; scene.add(scr);
  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.42, 0.06), new THREE.MeshStandardMaterial({ color: '#2f343b', roughness: 0.5 }));
  cap.position.set(x - Math.sin(ry) * 0.22, y + 1.2, z - Math.cos(ry) * 0.22); cap.rotation.y = ry; scene.add(cap);
  TC['t12scr' + k] = scr; TC['t12pos' + k] = new Vector3(x, y, z);
  hotspot(new Vector3(x, y + 1.2, z), () => L(`Scan ID (scanner ${k})`, `Ausweis scannen (Scanner ${k})`), () => t12Scan(k)).tc = true;
}
function t12Scan(k) {
  if (!(mission && mission.id === 'test12')) return;
  const me = state.char, other = k === 'A' ? TC.t12b : TC.t12a;
  if (other === me) {
    sfx.ui('error');
    showHelp(L(`Scanner ${k}: <b>${esc(charName(me))}</b> is already registered at the other scanner. This one needs a second person: leave the test center, switch character at your <b>wardrobe</b> at home (office, penthouse or villa) and come back. The scanners remember the first person.`,
      `Scanner ${k}: <b>${esc(charName(me))}</b> ist schon am anderen Scanner erfasst. Dieser braucht eine zweite Person: Verlass das Testzentrum, wechsle am <b>Kleiderschrank</b> zu Hause (Büro, Penthouse oder Villa) die Figur und komm zurück. Die Scanner merken sich die erste Person.`), 12);
    return;
  }
  TC[k === 'A' ? 't12a' : 't12b'] = me; state.t12 = { a: TC.t12a, b: TC.t12b }; saveProgress(); TC['t12scr' + k].material.color.set('#5dff8a'); sfx.button();
  toast(L(`Scanner ${k}: ${charName(me)} registered.`, `Scanner ${k}: ${charName(me)} erfasst.`));
  if (TC.t12a && TC.t12b && !TC.t12ok) { TC.t12ok = true; sfx.power(); }
}
function buildChambers4() {
  // Kammer 10 – Senkrecht: Laser über die Ostwand in ein Bodenportal, von dort nach oben in den Empfänger an der Decke
  { const X = 1300, Z = 540;
    const sign = chamberShell(X, Z, X + 20, Z + 16, 12, L('Vertical', 'Senkrecht'), '10', { gz: [X + 4, X + 6.5] });
    addSign(sign, X + 0.52, 3, Z + 12, 1.6, 2, Math.PI / 2, false);
    addBox(X + 11, 0, Z, X + 11.1, 12, Z + 16, 'fence', { shoot: true });
    TC.t10emit = new Vector3(X + 0.6, 1.5, Z + 4);
    addBox(X, 0.9, Z + 3.4, X + 0.55, 2.1, Z + 4.6, 'metal', { col: '#2f343b' });
    TC.t10lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 16), new THREE.MeshBasicMaterial({ color: '#401010', toneMapped: false }));
    TC.t10lamp.position.set(X + 0.58, 1.5, Z + 4); TC.t10lamp.rotation.z = Math.PI / 2; scene.add(TC.t10lamp);
    TC.p10east = panel(X + 19.7, 0, Z + 3.2, X + 20, 3.2, Z + 4.8);
    TC.p10floor = panel(X + 14.5, 0, Z + 9.5, X + 17.5, 0.07, Z + 12.5);
    addBox(X + 15.1, 11.3, Z + 10.1, X + 16.9, 12, Z + 11.9, 'metal', { col: '#2f343b' });   // Empfänger an der Decke
    t10Ring(X + 16, 11.24, Z + 11);
    TC.t10catch = { min: new Vector3(X + 14.3, 10.6, Z + 9.3), max: new Vector3(X + 17.7, 12.1, Z + 12.7) };
    TC.doors.t10 = addDoor('t10Door', X + 4.4, 0, Z + 15.6, X + 6.1, 3, Z + 15.9, { col: '#ffc93c', stripe: true, cond: () => !!TC.t10on });
    exitSouth(X + 4, X + 6.5, Z + 16, 10);
    TC.start10 = { pos: new Vector3(X + 4, 0, Z + 9), yaw: -Math.PI / 2 };
    hotspot(new Vector3(X + 1.2, 1.3, Z + 14), () => L('Leave the test center', 'Testzentrum verlassen'), () => leaveTests()).tc = true;
    TC.t10segs = beamSegs();
  }
  // Kammer 11 – Zwei Käfige: Würfel im Käfig A (Nordwest), Knopf im Käfig B (Südost), beide mit Gitter
  { const X = 1300, Z = 600; TC.c11 = { X, Z };
    const sign = chamberShell(X, Z, X + 24, Z + 16, 10, L('Two cages', 'Zwei Käfige'), '11', { gx: [Z + 8, Z + 10.5] });
    addSign(sign, X + 0.52, 3, Z + 10, 1.6, 2, Math.PI / 2, false);
    addBox(X + 2, 0, Z + 10, X + 2.2, 3.2, Z + 16, 'concrete', CW);
    addBox(X + 2, 0, Z + 10, X + 8, 3.2, Z + 10.2, 'fence', { shoot: true }); addBox(X + 7.8, 0, Z + 10, X + 8, 3.2, Z + 16, 'fence', { shoot: true });
    addBox(X + 2, 3.2, Z + 10, X + 8, 3.45, Z + 16, 'concrete', CW);
    TC.p11a = panel(X + 3, 0, Z + 15.7, X + 7, 3, Z + 16);
    TC.crates.t11 = addCrate('t11Crate', X + 5, 0, Z + 12.5, 'test11');
    addBox(X + 16, 0, Z, X + 16.2, 3.2, Z + 6, 'fence', { shoot: true }); addBox(X + 16, 0, Z + 5.8, X + 22, 3.2, Z + 6, 'fence', { shoot: true });
    addBox(X + 21.8, 0, Z, X + 22, 3.2, Z + 6, 'concrete', CW); addBox(X + 16, 3.2, Z, X + 22, 3.45, Z + 6, 'concrete', CW);
    TC.p11b = panel(X + 17, 0, Z, X + 21, 3, Z + 0.3);
    TC.buttons.t11 = addButton('t11Btn', X + 19, 0, Z + 3.2);
    TC.p11w = panel(X, 0, Z + 2, X + 0.3, 3.4, Z + 6);
    TC.doors.t11 = addDoor('t11Door', X + 23.6, 0, Z + 8.4, X + 23.9, 3, Z + 10.1, { col: '#ffc93c', stripe: true, cond: () => TC.buttons.t11.pressed });
    exitEast(X + 24, Z + 8, Z + 10.5, 11);
    TC.start11 = { pos: new Vector3(X + 4, 0, Z + 5), yaw: -Math.PI / 2 };
    hotspot(new Vector3(X + 1.2, 1.3, Z + 7.5), () => L('Leave the test center', 'Testzentrum verlassen'), () => leaveTests()).tc = true;
  }
  // Kammer 12 – Zwei Gesichter: zwei Ausweisscanner, jeder will eine andere Figur; Scanner B steht oben auf der Empore
  { const X = 1300, Z = 660;
    const sign = chamberShell(X, Z, X + 22, Z + 16, 10, L('Two faces', 'Zwei Gesichter'), '12', { gz: [X + 6, X + 8.5] });
    addSign(sign, X + 0.52, 3, Z + 12, 1.6, 2, Math.PI / 2, false);
    addBox(X + 15, 0, Z + 8, X + 22, 4, Z + 16, 'concrete', CW);   // Empore, oben 4 m
    TC.p12up = panel(X + 21.7, 4.3, Z + 10, X + 22, 7.6, Z + 14);
    TC.p12w = panel(X, 0, Z + 2, X + 0.3, 3.4, Z + 6);
    t12Scanner(X + 4, 0, Z + 13, Math.PI / 2, 'A');
    t12Scanner(X + 16.8, 4, Z + 15.1, -Math.PI / 2, 'B');
    TC.doors.t12 = addDoor('t12Door', X + 6.4, 0, Z + 15.6, X + 8.1, 3, Z + 15.9, { col: '#ffc93c', stripe: true, cond: () => !!TC.t12ok });
    exitSouth(X + 6, X + 8.5, Z + 16, 12);
    TC.start12 = { pos: new Vector3(X + 4, 0, Z + 4), yaw: -Math.PI / 2 };
    hotspot(new Vector3(X + 1.2, 1.3, Z + 8), () => L('Leave the test center', 'Testzentrum verlassen'), () => leaveTests()).tc = true;
  }
}
// Strahl: bis zu 4 Teilstücke, jedes Bild neu gelegt
function beamSegs() {
  const beamMat = new THREE.MeshBasicMaterial({ color: '#ff2020', toneMapped: false });
  const glowMat = new THREE.MeshBasicMaterial({ color: '#ff3030', transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const segs = [];
  for (let k = 0; k < 4; k++) {
    const g = new THREE.Group(), a = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 6, 1, true), beamMat), b = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1, 8, 1, true), glowMat);
    g.add(a, b); g.visible = false; scene.add(g); segs.push(g);
  }
  return segs;
}
// Laser durch die Portale verfolgen: Rückgabe Endpunkt des Strahls
const _t5o = new Vector3(), _t5d = new Vector3(), _t5q = new Vector3(), _t5M = new Matrix4(), _t5up = new Vector3(0, 1, 0);
function t5Trace() { return beamTrace(TC.t5emit, 1, 0, 0, TC.t5segs); }
function beamTrace(emit, dx, dy, dz, segs) {
  const pts = [], o = _t5o.copy(emit), d = _t5d.set(dx, dy, dz);
  let end = null;
  for (let k = 0; k < 4; k++) {
    const h = raycast(o, d, 90, { shot: true, skip: b => b.tag === 'player' || !!b.crate });
    const tH = h ? h.t : 90;
    let best = null;
    for (const p of myPortals) {
      if (!p.linked()) continue;
      const den = d.dot(p.n); if (den > -1e-4) continue;
      const t = _t5q.copy(p.pos).sub(o).dot(p.n) / den; if (t < 0.02 || t > tH + 0.06) continue;
      _t5q.copy(o).addScaledVector(d, t).sub(p.pos);
      const lx = _t5q.dot(p.right) / (PW / 2), ly = _t5q.dot(p.up) / (PH / 2);
      if (lx * lx + ly * ly <= 1 && (!best || t < best.t)) best = { t, p };
    }
    if (best) {
      const hp = o.clone().addScaledVector(d, best.t); pts.push([o.clone(), hp]);
      portalMatrix(best.p, best.p.partner, _t5M); o.copy(hp).applyMatrix4(_t5M); d.transformDirection(_t5M); o.addScaledVector(d, 0.03);
      continue;
    }
    end = h ? h.point.clone() : o.clone().addScaledVector(d, 90); pts.push([o.clone(), end]); break;
  }
  segs.forEach((g, i) => {
    const s = pts[i]; g.visible = !!s; if (!s) return;
    const [A, B] = s, len = Math.max(0.01, A.distanceTo(B));
    g.position.copy(A).add(B).multiplyScalar(0.5); g.quaternion.setFromUnitVectors(_t5up, _t5q.copy(B).sub(A).normalize()); g.scale.set(1, len, 1);
  });
  return end;
}
// Hinweise, die man im Handy und unten liest
const TESTS = [
  { id: 'test1', test: true, title: ['Test 01: First Steps', 'Test 01: Erste Schritte'], sub: ['Sungate test center', 'Sungate-Testzentrum'], reward: 1500,
    get cp() { return TC.start1; },
    setup() { resetCrate(TC.crates.t1, false); respawn(); sunnySay(SUNNY_TEST.t1[0], { force: true }); },
    update() {
      const c = TC.crates.t1, p = player.body.pos, behind = p.z > TC.start1.pos.z + 7.6;
      if (TC.buttons.t1.pressed) return { text: L('The door is open. Off to the exit!', 'Die Tür ist offen. Ab zum Ausgang!'), reach: TC.goal1, goal: TC.goal1 };
      if (c.body.pos.z > TC.start1.pos.z + 7.6) return { text: L('Put the cube on the <em>red button</em>.', 'Stell den Würfel auf den <em>roten Knopf</em>.'), goal: TC.buttons.t1.pos };
      return { text: L(`One portal on the bright panel on <em>your side</em>, one on the panel <em>behind the fence</em> (you can shoot through it). Carry the cube through (${K('use')}).`, `Ein Portal auf die helle Platte auf <em>deiner Seite</em>, eins auf die Platte <em>hinter dem Zaun</em> (durch den Zaun kann man schießen). Trag den Würfel hindurch (${K('use')}).`), goal: behind ? TC.buttons.t1.pos : c.body.pos };
    },
    after() { nextTest(0); } },
  { id: 'test2', test: true, title: ['Test 02: Momentum', 'Test 02: Schwung'], sub: ['Sungate test center', 'Sungate-Testzentrum'], reward: 2000,
    get cp() { return TC.start2; },
    setup() { respawn(); sunnySay(SUNNY_TEST.t2[0], { force: true }); },
    update() {
      const p = player.body.pos;
      if (p.x > TC.c2X + 6 && p.x < TC.c2X + 15 && p.y < 3 && p.y > -0.5) return { text: L('Landed! The exit is right there.', 'Gelandet! Der Ausgang ist gleich da.'), reach: TC.goal2, goal: TC.goal2 };
      return { text: L(`One portal on the <em>floor panel</em> down in the pit, one on the panel on the <em>far wall</em> above the lemonade. Then jump off the ledge into the floor portal. Stuck? Hold ${K('restart')}.`, `Ein Portal auf die <em>Bodenplatte</em> unten in der Grube, eins auf die Platte an der <em>Wand ganz hinten</em> über der Limonade. Dann vom Sims ins Bodenportal springen. Festgesteckt? ${K('restart')} halten.`), goal: TC.goal2 };
    },
    after() { nextTest(1); } },
  { id: 'test3', test: true, title: ['Test 03: Combination', 'Test 03: Kombination'], sub: ['Sungate test center', 'Sungate-Testzentrum'], reward: 3000, item: 'launcher:sungate',
    get cp() { return TC.start3; },
    setup() { resetCrate(TC.crates.t3, false); respawn(); sunnySay(SUNNY_TEST.t3[0], { force: true }); },
    update() {
      const c = TC.crates.t3, X = TC.start3.pos.x - 12;
      if (TC.buttons.t3.pressed) return { text: L('The door is open. Jump down from the gallery and head to the exit.', 'Die Tür ist offen. Spring von der Galerie und ab zum Ausgang.'), reach: TC.goal3, goal: TC.goal3 };
      if (c.body.pos.x > X + 5.4) return { text: L('Now get the cube onto the <em>button up on the gallery</em>. The panel above it helps.', 'Jetzt muss der Würfel auf den <em>Knopf oben auf der Galerie</em>. Die Platte darüber hilft.'), goal: TC.buttons.t3.pos };
      return { text: L('The cube is behind the <em>blue field</em> and cannot pass it. Get it out with portals: the room behind the field has a panel too.', 'Der Würfel liegt hinter dem <em>blauen Feld</em> und kommt da nicht durch. Hol ihn mit Portalen raus: Auch der Raum hinter dem Feld hat eine Platte.'), goal: c.body.pos };
    },
    after() { state.cake = true; saveProgress(); nextTest(2); } },
  { id: 'test4', test: true, title: ['Test 04: Countdown', 'Test 04: Countdown'], sub: ['Sungate test center', 'Sungate-Testzentrum'], reward: 3500,
    get cp() { return TC.start4; },
    setup() { TC.t4until = 0; respawn(); sunnySay(SUNNY_TEST.t4[0], { force: true }); },
    update() {
      const p = player.body.pos, X = 1300, left = Math.max(0, (TC.t4until || 0) - performance.now()) / 1000;
      if (left > 0) { const s = Math.ceil(left); if (s !== TC.t4tick) { TC.t4tick = s; sfx.ui(s <= 3 ? 'error' : 'click'); } }
      if (p.x > X + 23.4) return { text: L('Made it! On to the exit.', 'Geschafft! Ab zum Ausgang.'), reach: TC.goal4, goal: TC.goal4 };
      if (left > 0) return { text: L(`Door open: <em>${Math.ceil(left)} s</em> – through the portal and out!`, `Tür offen: <em>${Math.ceil(left)} s</em> – durchs Portal und raus!`), goal: TC.goal4, timer: left };
      if (p.x > X + 12.1) return { text: L('Too late, the door is shut. Back through the portal and press the switch again.', 'Zu spät, die Tür ist zu. Zurück durchs Portal und den Schalter noch mal drücken.'), goal: TC.sw4.pos };
      return { text: L(`The switch opens the door behind the fence for <em>8 seconds</em>. Place one portal on <em>your side</em> and one on the panel <em>behind the fence</em> first, then press the switch (${K('use')}).`, `Der Schalter öffnet die Tür hinter dem Zaun für <em>8 Sekunden</em>. Erst ein Portal auf <em>deiner Seite</em> und eins auf die Platte <em>hinter dem Zaun</em>, dann den Schalter drücken (${K('use')}).`), goal: TC.sw4.pos };
    },
    after() { nextTest(3); } },
  { id: 'test5', test: true, title: ['Test 05: Redirection', 'Test 05: Umlenkung'], sub: ['Sungate test center', 'Sungate-Testzentrum'], reward: 4000,
    get cp() { return TC.start5; },
    setup() { TC.t5on = false; respawn(); sunnySay(SUNNY_TEST.t5[0], { force: true }); },
    update() {
      const end = t5Trace(), c = TC.t5catch, hit = !!end && end.x > c.min.x && end.x < c.max.x && end.y > c.min.y && end.y < c.max.y && end.z > c.min.z && end.z < c.max.z;
      if (hit && !TC.t5on) { sfx.power(); sfx.button(); }
      TC.t5on = hit; TC.t5ring.material.color.set(hit ? '#5dff8a' : '#ff5050'); TC.t5lens.material.color.set(hit ? '#bfffd0' : '#401010');
      if (hit) return { text: L('Beam received, the door is open. Head to the exit!', 'Strahl empfangen, die Tür ist offen. Ab zum Ausgang!'), reach: TC.goal5, goal: TC.goal5 };
      return { text: L('The laser hits the <em>east wall</em>. Put one portal on the panel there and the other one high up on the <em>north wall</em>, so the beam reaches the <em>receiver</em> on the south wall.', 'Der Laser trifft die <em>Ostwand</em>. Ein Portal auf die Platte dort, das andere hoch an die <em>Nordwand</em>, damit der Strahl den <em>Empfänger</em> an der Südwand trifft.'), goal: TC.t5ring.position };
    },
    cleanup() { for (const g of TC.t5segs) g.visible = false; TC.t5on = false; },
    after() { for (const g of TC.t5segs) g.visible = false; nextTest(4); } },
  { id: 'test6', test: true, title: ['Test 06: Catapult', 'Test 06: Katapult'], sub: ['Sungate test center', 'Sungate-Testzentrum'], reward: 5000,
    get cp() { return TC.start6; },
    setup() { respawn(); sunnySay(SUNNY_TEST.t6[0], { force: true }); },
    update(dt) {
      const b = player.body, P = TC.t6pad, X = TC.c6X;
      TC.t6glow.material.opacity = 0.55 + 0.3 * Math.sin(performance.now() / 180);
      if (player.dead <= 0 && b.onGround && Math.hypot(b.pos.x - P.x, b.pos.z - P.z) < 1.0 && b.pos.y < 1.3 && !(player.flingT > 0)) {
        // Wurf so, dass die Körpermitte nach 1,35 s die Mitte der Zielplatte erreicht
        const T = 1.35, tx = X + 31.8, ty = 7.2, tz = P.z;
        b.vel.set((tx - b.pos.x) / T, (ty - b.pos.y + 0.5 * GRAV * T * T) / T, (tz - b.pos.z) / T); b.onGround = false;
        player.flingT = 2.2; sfx.jump(); sfx.whoosh(); burst(new Vector3(P.x, 0.3, P.z), '#7ff3ff', 26, 5, 0.5);
      }
      if (b.pos.y > 9.6 && b.pos.x < X + 2.4) return { text: L('Landed on the ledge! The exit is right there.', 'Auf dem Sims gelandet! Der Ausgang ist gleich da.'), reach: TC.goal6, goal: TC.goal6 };
      return { text: L('The <em>catapult plate</em> throws you at the <em>panel on the east wall</em>. Put a portal there and the other one on the panel <em>up on the ledge</em> by the west wall (best aimed from the edge of the pit), then step on the plate.', 'Die <em>Katapultplatte</em> wirft dich auf die <em>Platte an der Ostwand</em>. Ein Portal dorthin, das andere auf die Platte <em>oben am Sims</em> an der Westwand (am besten von der Grubenkante aus zielen), dann auf die Katapultplatte treten.'), goal: TC.p6a.min.clone().add(TC.p6a.max).multiplyScalar(0.5) };
    },
    after() { nextTest(5); } },
  { id: 'test7', test: true, title: ['Test 07: Double', 'Test 07: Doppelt'], sub: ['Sungate test center', 'Sungate-Testzentrum'], reward: 5500,
    get cp() { return TC.start7; },
    setup() { resetCrate(TC.crates.t7a, false); resetCrate(TC.crates.t7b, false); respawn(); sunnySay(SUNNY_TEST.t7[0], { force: true }); },
    update() {
      const A = TC.crates.t7a.body.pos, B = TC.crates.t7b.body.pos, bA = TC.buttons.t7a, bB = TC.buttons.t7b, fx = TC.start7.pos.x + 9.1;
      if (bA.pressed && bB.pressed) return { text: L('Both buttons pressed, the door is open. Off to the exit!', 'Beide Knöpfe gedrückt, die Tür ist offen. Ab zum Ausgang!'), reach: TC.goal7, goal: TC.goal7 };
      const goal = B.y > 5 ? B : A.x < fx ? A : B.x < fx ? B : !bA.pressed ? bA.pos : bB.pos;
      return { text: L(`Two cubes on the <em>two buttons</em> behind the fence open the door. The second cube is up on the <em>shelf</em>: a portal on the panel above it and one on the panel on <em>your side</em> take you up. The panel <em>behind the fence</em> gets you and the cubes across (${K('use')} carries).`,
        `Zwei Würfel auf den <em>zwei Knöpfen</em> hinter dem Zaun öffnen die Tür. Der zweite Würfel liegt oben auf dem <em>Regal</em>: Ein Portal auf die Platte darüber und eins auf die Platte auf <em>deiner Seite</em> bringen dich hoch. Über die Platte <em>hinter dem Zaun</em> kommen du und die Würfel rüber (${K('use')} trägt).`), goal };
    },
    after() { nextTest(6); } },
  { id: 'test8', test: true, title: ['Test 08: Sprint', 'Test 08: Sprint'], sub: ['Sungate test center', 'Sungate-Testzentrum'], reward: 6000,
    get cp() { return TC.start8; },
    setup() { TC.t8until = 0; respawn(); sunnySay(SUNNY_TEST.t8[0], { force: true }); },
    update() {
      const p = player.body.pos, X = TC.c8X, left = Math.max(0, (TC.t8until || 0) - performance.now()) / 1000;
      if (left > 0) { const s = Math.ceil(left); if (s !== TC.t8tick) { TC.t8tick = s; sfx.ui(s <= 3 ? 'error' : 'click'); } }
      if (p.x > X + 29.4) return { text: L('Made it! On to the exit.', 'Geschafft! Ab zum Ausgang.'), reach: TC.goal8, goal: TC.goal8 };
      if (left > 0) return { text: L(`Door open: <em>${Math.ceil(left)} s</em> – through the portal and across!`, `Tür offen: <em>${Math.ceil(left)} s</em> – durchs Portal und rüber!`), goal: TC.goal8, timer: left };
      if (p.x > X + 22) return { text: L('Too late, the door is shut. Back through the portal and press the switch again.', 'Zu spät, die Tür ist zu. Zurück durchs Portal und den Schalter noch mal drücken.'), goal: TC.sw8.pos };
      return { text: L(`The switch opens the door on the <em>far side of the pit</em> for <em>7 seconds</em>. Put one portal on the panel next to the switch and one on the panel <em>across the pit</em> first, then press the switch (${K('use')}).`,
        `Der Schalter öffnet die Tür auf der <em>anderen Seite der Grube</em> für <em>7 Sekunden</em>. Erst ein Portal auf die Platte neben dem Schalter und eins auf die Platte <em>jenseits der Grube</em>, dann den Schalter drücken (${K('use')}).`), goal: TC.sw8.pos };
    },
    after() { nextTest(7); } },
  { id: 'test9', test: true, title: ['Test 09: Relay', 'Test 09: Staffel'], sub: ['Sungate test center', 'Sungate-Testzentrum'], reward: 7000,
    get cp() { return TC.start9; },
    setup() { TC.t9on = false; resetCrate(TC.crates.t9, false); respawn(); sunnySay(SUNNY_TEST.t9[0], { force: true }); },
    update() {
      const powered = TC.buttons.t9.pressed, c = TC.t9catch;
      TC.t9lamp.material.color.set(powered ? '#ff3030' : '#401010');
      let hit = false;
      if (powered) { const end = beamTrace(TC.t9emit, 1, 0, 0, TC.t9segs); hit = !!end && end.x > c.min.x && end.x < c.max.x && end.y > c.min.y && end.y < c.max.y && end.z > c.min.z && end.z < c.max.z; }
      else for (const g of TC.t9segs) g.visible = false;
      if (hit && !TC.t9on) { sfx.power(); sfx.button(); }
      TC.t9on = hit; TC.t9ring.material.color.set(hit ? '#5dff8a' : '#ff5050'); TC.t9lens.material.color.set(hit ? '#bfffd0' : '#401010');
      if (hit) return { text: L('Beam received, the door is open. Head to the exit!', 'Strahl empfangen, die Tür ist offen. Ab zum Ausgang!'), reach: TC.goal9, goal: TC.goal9 };
      if (!powered) return { text: L(`The laser only runs with a cube on its <em>button</em>. The cube is <em>behind the fence</em>: one portal on the panel on your side, one on the panel behind the fence. Carry it back with ${K('use')}.`,
        `Der Laser läuft nur mit einem Würfel auf seinem <em>Knopf</em>. Der Würfel liegt <em>hinter dem Zaun</em>: ein Portal auf die Platte auf deiner Seite, eins auf die Platte hinter dem Zaun. Trag ihn mit ${K('use')} zurück.`), goal: TC.crates.t9.body.pos.x > TC.start9.pos.x + 6 ? TC.crates.t9.body.pos : TC.buttons.t9.pos };
      return { text: L('Laser on! It hits the <em>east wall</em>. One portal on the panel there, the other high up on the <em>south wall</em> above the exit, so the beam reaches the <em>receiver</em> on the north wall.', 'Laser an! Er trifft die <em>Ostwand</em>. Ein Portal auf die Platte dort, das andere hoch an die <em>Südwand</em> über dem Ausgang, damit der Strahl den <em>Empfänger</em> an der Nordwand trifft.'), goal: TC.t9ring.position };
    },
    cleanup() { for (const g of TC.t9segs) g.visible = false; TC.t9on = false; },
    after() { for (const g of TC.t9segs) g.visible = false; nextTest(8); } },
  { id: 'test10', test: true, need: 'laser', title: ['Test 10: Vertical', 'Test 10: Senkrecht'], sub: ['Sungate test center', 'Sungate-Testzentrum'], reward: 7500,
    get cp() { return TC.start10; },
    setup() { TC.t10on = false; respawn(); sunnySay(SUNNY_TEST.t10[0], { force: true }); },
    update() {
      const c = TC.t10catch, end = beamTrace(TC.t10emit, 1, 0, 0, TC.t10segs);
      TC.t10lamp.material.color.set('#ff3030');
      const hit = !!end && end.x > c.min.x && end.x < c.max.x && end.y > c.min.y && end.y < c.max.y && end.z > c.min.z && end.z < c.max.z;
      if (hit && !TC.t10on) { sfx.power(); sfx.button(); }
      TC.t10on = hit; TC.t10ring.material.color.set(hit ? '#5dff8a' : '#ff5050'); TC.t10lens.material.color.set(hit ? '#bfffd0' : '#401010');
      if (hit) return { text: L('Beam received, the door is open. Head to the exit!', 'Strahl empfangen, die Tür ist offen. Ab zum Ausgang!'), reach: TC.goal10, goal: TC.goal10 };
      const a = onPanel(TC.p10east), b = onPanel(TC.p10floor);
      return { text: L(`The laser hits the <em>east wall</em> behind the fence: one portal on the panel there${a ? ' ✓' : ''}. The receiver hangs from the <em>ceiling</em>: put the other portal on the <em>floor panel</em> right below it${b ? ' ✓' : ''}, so the beam shoots straight up.`,
        `Der Laser trifft die <em>Ostwand</em> hinter dem Zaun: ein Portal auf die Platte dort${a ? ' ✓' : ''}. Der Empfänger hängt an der <em>Decke</em>: Setz das andere Portal auf die <em>Bodenplatte</em> direkt darunter${b ? ' ✓' : ''}, dann schießt der Strahl senkrecht nach oben.`),
        goal: !a ? TC.p10east.min.clone().add(TC.p10east.max).multiplyScalar(0.5) : TC.p10floor.min.clone().add(TC.p10floor.max).multiplyScalar(0.5) };
    },
    cleanup() { for (const g of TC.t10segs) g.visible = false; TC.t10on = false; TC.t10lamp.material.color.set('#401010'); },
    after() { for (const g of TC.t10segs) g.visible = false; nextTest(9); } },
  { id: 'test11', test: true, need: 'keys', title: ['Test 11: Two cages', 'Test 11: Zwei Käfige'], sub: ['Sungate test center', 'Sungate-Testzentrum'], reward: 8000,
    get cp() { return TC.start11; },
    setup() { resetCrate(TC.crates.t11, false); respawn(); sunnySay(SUNNY_TEST.t11[0], { force: true }); },
    update() {
      const { X, Z } = TC.c11, me = player.body.pos, cube = TC.crates.t11, held = player.held === cube;
      const inB = me.x > X + 16 && me.x < X + 22 && me.z > Z && me.z < Z + 6, inA = me.x > X + 2 && me.x < X + 8 && me.z > Z + 10 && me.z < Z + 16;
      const mid = p => p.min.clone().add(p.max).multiplyScalar(0.5);
      if (TC.buttons.t11.pressed) {
        if (inB) return { text: L('Cube on the button, the door is open! Get out of the cage: one portal on the panel on the <em>west wall</em>, then walk through.', 'Würfel auf dem Knopf, die Tür ist offen! Raus aus dem Käfig: ein Portal auf die Platte an der <em>Westwand</em>, dann durchgehen.'), goal: mid(TC.p11w) };
        return { text: L('Cube on the button, the door is open. Off to the exit!', 'Würfel auf dem Knopf, die Tür ist offen. Ab zum Ausgang!'), reach: TC.goal11, goal: TC.goal11 };
      }
      if (held || inA) return { text: L(`Now into the <em>cage with the button</em>. First shoot a portal through both grilles onto the panel inside it, then pick up the cube (${K('use')}) and walk through the portal behind you with it. Put the cube on the button.`,
        `Jetzt in den <em>Käfig mit dem Knopf</em>. Schieß zuerst ein Portal durch beide Gitter auf die Platte darin, dann nimm den Würfel (${K('use')}) und geh mit ihm durch das Portal hinter dir. Stell ihn auf den Knopf.`), goal: onPanel(TC.p11b) ? cube.body.pos : mid(TC.p11b) };
      return { text: L('The cube is locked in the <em>cage on the left</em>, the button in the <em>cage on the right</em>. One portal on the panel on the <em>west wall</em>, the other through the grille onto the panel inside the <em>cube cage</em>.',
        'Der Würfel ist im <em>linken Käfig</em> eingesperrt, der Knopf im <em>rechten Käfig</em>. Ein Portal auf die Platte an der <em>Westwand</em>, das andere durchs Gitter auf die Platte im <em>Würfel-Käfig</em>.'), goal: cube.body.pos };
    },
    after() { nextTest(10); } },
  { id: 'test12', test: true, need: 'spy', title: ['Test 12: Two faces', 'Test 12: Zwei Gesichter'], sub: ['Sungate test center', 'Sungate-Testzentrum'], reward: 9000,
    get cp() { return TC.start12; },
    setup() { TC.t12a = state.t12?.a || null; TC.t12b = state.t12?.b || null; TC.t12ok = !!(TC.t12a && TC.t12b); TC.t12scrA.material.color.set(TC.t12a ? '#5dff8a' : '#ff4040'); TC.t12scrB.material.color.set(TC.t12b ? '#5dff8a' : '#ff4040'); respawn(); sunnySay(SUNNY_TEST.t12[0], { force: true }); },
    update() {
      if (TC.t12ok) return { text: L('Both scanners accepted, two different faces. The door is open!', 'Beide Scanner haben angenommen, zwei verschiedene Gesichter. Die Tür ist offen!'), reach: TC.goal12, goal: TC.goal12 };
      const posA = TC.t12posA, posB = TC.t12posB, upWay = L('one portal on the panel on the <em>west wall</em>, the other on the panel above the <em>gallery</em>', 'ein Portal auf die Platte an der <em>Westwand</em>, das andere auf die Platte über der <em>Empore</em>');
      if (!TC.t12a && !TC.t12b) return { text: L(`Two <em>ID scanners</em>, and each one wants a <em>different person</em>. Start at scanner A (${K('use')}). Scanner B is up on the gallery: ${upWay}.`, `Zwei <em>Ausweisscanner</em>, und jeder will eine <em>andere Person</em>. Fang an Scanner A an (${K('use')}). Scanner B steht oben auf der Empore: ${upWay}.`), goal: posA };
      const who = TC.t12a || TC.t12b, todo = TC.t12a ? 'B' : 'A';
      if (state.char === who) return { text: L(`Scanner ${TC.t12a ? 'A' : 'B'} has <b>${esc(charName(who))}</b>. Scanner ${todo} wants someone else: leave the test center, switch character at your <em>wardrobe</em> at home (office, penthouse or villa) and come back. The scan is saved.`, `Scanner ${TC.t12a ? 'A' : 'B'} hat <b>${esc(charName(who))}</b>. Scanner ${todo} will jemand anderen: Verlass das Testzentrum, wechsle am <em>Kleiderschrank</em> zu Hause (Büro, Penthouse oder Villa) die Figur und komm zurück. Der Scan bleibt gespeichert.`) };
      return { text: todo === 'B' ? L(`New face! Up to scanner B on the gallery: ${upWay}. Then scan (${K('use')}).`, `Neues Gesicht! Hoch zu Scanner B auf der Empore: ${upWay}. Dann scannen (${K('use')}).`) : L(`New face! Scan at scanner A (${K('use')}).`, `Neues Gesicht! Scanne an Scanner A (${K('use')}).`), goal: todo === 'B' ? posB : posA };
    },
    cleanup() { TC.t12ok = false; },
    after() { state.t12 = null; nextTest(11); } }
];
// Kammern mit Voraussetzung: erst nach der passenden Nebenaufgabe
const TC_NEED = { laser: ['Laser Show (Lio, park)', 'Lasershow (Lio, Park)'], keys: ['Locked Out (Luca, park)', 'Ausgesperrt (Luca, Park)'], spy: ['Undercover (Hanne, harbor)', 'Undercover (Hanne, Hafen)'] };
const tcNext = () => TESTS.find(t => !state.done.includes(t.id));
const tcLocked = t => !!(t && t.need && !state.done.includes(t.need));
const tcLockText = t => L(`<b>${tx(t.title)}</b> is still locked. It opens once you have done the side job <b>${tx(TC_NEED[t.need])}</b>.`, `<b>${tx(t.title)}</b> ist noch gesperrt. Sie öffnet, sobald du die Nebenaufgabe <b>${tx(TC_NEED[t.need])}</b> erledigt hast.`);
function nextTest(i) {
  $('map').style.visibility = 'hidden';
  sunnySay(SUNNY_TEST['d' + (i + 1)][0], { force: true });
  setTimeout(() => fadeTo(() => { closeMyPortals(); dropCrate(); const n = TESTS[i + 1]; if (n && !tcLocked(n)) startMission(n); else { outOfTests(); if (n) setTimeout(() => showHelp(tcLockText(n), 10), 600); } }), 5200);
}
function enterTests() {
  if (mission) return;
  const k = TESTS.findIndex(t => !state.done.includes(t.id)), t = TESTS[k < 0 ? 0 : k];
  if (tcLocked(t)) { sfx.ui('error'); showHelp(tcLockText(t), 10); return; }
  fadeTo(() => { closeMyPortals(); dropCrate(); $('map').style.visibility = 'hidden'; startMission(t); });
}
function outOfTests() { player.checkpoint = { pos: TC.entry.clone(), yaw: 0 }; respawn(); $('map').style.visibility = ''; }
function leaveTests() {
  fadeTo(() => {
    if (mission?.test) { mission.cleanup?.(); mission = null; mstate = {}; goalMarker.visible = false; $('timer').classList.add('hide'); setObjective(''); }
    closeMyPortals(); dropCrate(); outOfTests();
  });
}
