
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
  d3: [['All tests passed! Here is your cake. A real one. With candles. Enjoy it at home on your trophy shelf.', 'Alle Tests bestanden! Hier ist dein Kuchen. Ein echter. Mit Kerzen. Er steht jetzt zuhause in deinem Trophäenregal.']],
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
  TC.gate = addDoor('sgGate', -69.2, 0.15, 19.9, -64.8, 5, 20, { mat: 'fence', slide: new Vector3(4.3, 0, 0), speed: 0.5 });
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
  addBox(o.fx0 ?? x0 - 0.5, -1, z0 - 0.5, x1 + 0.5, 0, z1 + 0.5, 'concrete', CF);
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
    after() { state.cake = true; saveProgress(); nextTest(2); } }
];
function nextTest(i) {
  $('map').style.visibility = 'hidden';
  sunnySay(SUNNY_TEST['d' + (i + 1)][0], { force: true });
  setTimeout(() => fadeTo(() => { closeMyPortals(); dropCrate(); if (i + 1 < TESTS.length) startMission(TESTS[i + 1]); else outOfTests(); }), 5200);
}
function enterTests() {
  if (mission) return;
  const k = TESTS.findIndex(t => !state.done.includes(t.id)), t = TESTS[k < 0 ? 0 : k];
  fadeTo(() => { closeMyPortals(); dropCrate(); $('map').style.visibility = 'hidden'; startMission(t); });
}
function outOfTests() { player.checkpoint = { pos: TC.entry.clone(), yaw: 0 }; respawn(); $('map').style.visibility = ''; }
function leaveTests() {
  fadeTo(() => {
    if (mission?.test) { mission.cleanup?.(); mission = null; mstate = {}; goalMarker.visible = false; $('timer').classList.add('hide'); setObjective(''); }
    closeMyPortals(); dropCrate(); outOfTests();
  });
}
