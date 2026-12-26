// ===================================================================
// Teil T: Sungate Duo-Labor – zwei neue Koop-Aufgaben östlich der Stadt
//  K2 „Kontrollraum“: Einer steuert von der Galerie Brücken, Laser und ein
//      Schott (immer nur ein Schalter gleichzeitig), der andere läuft den
//      Parcours. Am Ende holt der Läufer den Steuermann per Tor nach oben.
//  K3 „Synchron“: zwei Bahnen hinter einem Gitter. Jede Tür geht nur über
//      einen Schalter auf der anderen Bahn auf; zum Schluss muss eine Kiste
//      per Portal durchs Gitter, und beide halten gemeinsam die Schalter.
// ===================================================================
const DUO = { k2: {}, k3: {} };
// Solo-Weg im Kontrollraum: Ohne Mitspieler steuert SUNNY – aber stur nach ihrem Takt. Brücken, Laser und Schott gehen
// im Wechsel auf und zu, man muss den richtigen Moment abpassen (länger und schwieriger als zu zweit).
const DUO_SOLO = { on: false, t: 0, bridge: false, laserOff: false, shutter: false };
const SOLO_CYCLE = { bridge: [5, 6], laser: [2.4, 4.6], shutter: [6, 7] };   // [an, aus] in Sekunden
function duoSoloTick(dt) {
  const S = DUO_SOLO; S.t += dt;
  const ph = (c, off = 0) => { const T = c[0] + c[1], u = ((S.t + off) % T + T) % T; return [u < c[0], u < c[0] ? c[0] - u : T - u]; };
  let r;
  r = ph(SOLO_CYCLE.bridge); S.bridge = r[0]; S.bridgeLeft = r[1];
  r = ph(SOLO_CYCLE.laser, 1.3); S.laserOff = r[0]; S.laserLeft = r[1];
  r = ph(SOLO_CYCLE.shutter, 2.1); S.shutter = r[0]; S.shutterLeft = r[1];
}
// Solo-Weg in Synchron: Auf Bahn A hält SUNNY nach jedem Schalter die nächste Tür nur kurz offen (Zeitschalter)
const K3_SOLO = { w1: 0, w2: 0, w3: 0 }, K3_LATCH = 6.5;
function duoSoloStop() { K3_SOLO.w1 = K3_SOLO.w2 = K3_SOLO.w3 = 0; Object.assign(DUO_SOLO, { on: false, t: 0, bridge: false, laserOff: false, shutter: false }); }
const DUO_WALL = { col: '#f3efe8' }, DUO_DARK = { col: '#3a3f48' };
function duoSign(text, x, y, z, w, h, ry, glow, color = '#ffffff', bg = null) {
  return addSign(textTex(text, { w: 1024, h: Math.round(1024 * h / w), size: Math.round(1024 * h / w * 0.62), color, glow, bg }), x, y, z, w, h, ry, !bg);
}
function duoLaserGrid(id, x0, x1, z0, z1, ys, step = 1.0) {
  const segs = [];
  for (const y of ys) for (let z = z0 + 0.4; z < z1; z += step) segs.push([[x0, y, z], [x1, y, z]]);
  return addLaser(id, segs);
}
function buildDuoLab() {
  // ---------- Gelände, Tor in der Stadtmauer ----------
  addBox(147, -1, -62, 150, 0.15, -50, 'concrete', { col: '#cfc6ba' });   // Torweg
  addBox(150, -1, -128, 246, 0.15, -120, 'concrete', { col: '#cfc6ba' });
  addBox(150, -1, -120, 160, 0.15, -72, 'concrete', { col: '#cfc6ba' });
  addBox(236, -1, -120, 246, 0.15, -72, 'concrete', { col: '#cfc6ba' });
  addBox(150, -1, -72, 246, 0.15, 2, 'concrete', { col: '#cfc6ba' });
  addBox(150, 0.15, -128.5, 246.5, 5, -128, 'plain', DUO_WALL); addBox(246, 0.15, -128.5, 246.5, 5, 2.5, 'plain', DUO_WALL); addBox(150, 0.15, 2, 246.5, 5, 2.5, 'plain', DUO_WALL);
  for (const z of [-62.6, -50.4]) addBox(146.6, 0, z - 0.6, 150.4, 9, z + 0.6, 'concrete', { col: '#f0e8dc' });
  addBox(146.6, 7, -63.2, 150.4, 9, -49.8, 'concrete', { col: '#f0e8dc' });
  duoSign('SUNGATE DUO-LAB', 146.5, 8, -56, 11, 1.5, -Math.PI / 2, '#ff4fd8');
  duoSign(L('CO-OP TESTS · FOR TWO', 'KOOP-TESTS · NUR ZU ZWEIT'), 146.5, 6.4, -56, 9, 0.8, -Math.PI / 2, '#000', '#ffe36b', '#1a1020');
  AREA.duoGate = new Vector3(143, 0.15, -56);
  // Hof zwischen den Hallen: Bänke, Lampen, Wegweiser
  for (const x of [158, 190, 222]) lamp(x, -61, Math.PI);
  duoSign(L('← CONTROL ROOM (C2)', '← KONTROLLRAUM (K2)'), 168, 3.2, -71.9, 6, 0.7, 0, '#000', '#ffffff', '#1d3557');
  duoSign(L('SYNCHRON (C3) →', 'SYNCHRON (K3) →'), 197, 3.2, -48.4, 6, 0.7, Math.PI, '#000', '#ffffff', '#1d3557');

  // Sungate-Streifen an den Außenwänden der Hallen und Leuchtleisten
  const band = (x0, z0, x1, z1, y, col) => addBox(x0, y, z0, x1, y + 0.35, z1, 'plain', { col, solid: false });
  band(159.9, -120.1, 236.1, -119.9, 1.2, '#20c9c0'); band(159.9, -72.1, 236.1, -71.9, 1.2, '#20c9c0'); band(235.9, -120.1, 236.1, -71.9, 1.2, '#20c9c0');
  band(161.4, -48.6, 232.6, -48.4, 1.2, '#ff4fd8'); band(161.4, -5.6, 232.6, -5.4, 1.2, '#ff4fd8'); band(232.4, -48.6, 232.6, -5.4, 1.2, '#ff4fd8');
  for (const [x, z] of [[163, -71.6], [233, -71.6], [164.5, -48.3], [229.5, -48.3]]) addBox(x - 1, 9.2, z - 0.1, x + 1, 9.5, z + 0.1, 'glow', { col: '#fff1da', solid: false });
  // Bodenmarkierungen im Hof: Weg vom Tor zu den Hallen
  for (let x = 152; x < 196; x += 3) { addBox(x, 0.152, -56.4, x + 1.6, 0.165, -55.6, 'paint', { col: '#ffcf3a', solid: false }); }
  // ---------- K2 „Kontrollraum“ (x 160–236, z -120 … -72) ----------
  const K = DUO.k2;
  addBox(160, 0.15, -120, 160.5, 10, -72, 'plain', DUO_WALL); addBox(235.5, 0.15, -120, 236, 10, -72, 'plain', DUO_WALL);
  addBox(160, 0.15, -120, 236, 10, -119.5, 'plain', DUO_WALL);
  addBox(160, 0.15, -72.5, 166, 10, -72, 'plain', DUO_WALL); addBox(170, 0.15, -72.5, 236, 10, -72, 'plain', DUO_WALL); addBox(166, 4.4, -72.5, 170, 10, -72, 'plain', DUO_WALL);
  duoSign(L('CONTROL ROOM', 'KONTROLLRAUM'), 200, 7.4, -71.9, 14, 2, 0, '#43e6ff');
  // Galerie (Steuerstand) im Norden, Höhe 5
  addBox(160.5, -1, -119.5, 235.5, 5, -100, 'concrete', { col: '#b9b2a8' });
  for (let k = 1; k <= 16; k++) addBox(161, -1, -100, 164, 0.15 + k * 0.303, -84 - (k - 1), 'concrete', { col: '#c9c2b8' });
  addBox(164, 5, -100.05, 231, 9, -99.95, 'fence', { shoot: true });
  for (let x = 164; x <= 231; x += 6) addBox(x - 0.08, 5, -100.12, x + 0.08, 9.2, -99.88, 'metal', { solid: false, col: '#2a2f3a' });
  addBox(164, 5, -100.25, 231, 5.25, -99.75, 'metal', { col: '#2a2f3a' });
  // Boden mit zwei Gruben (unten Laser)
  addBox(160.5, -4, -100, 182, 0.15, -72.5, 'concrete', { col: '#cfc6ba' });
  addBox(192, -4, -100, 202, 0.15, -72.5, 'concrete', { col: '#cfc6ba' });
  addBox(212, -4, -100, 235.5, 0.15, -72.5, 'concrete', { col: '#cfc6ba' });
  addBox(182, -4, -100, 192, -2, -72.5, 'metal', DUO_DARK); addBox(202, -4, -100, 212, -2, -72.5, 'metal', DUO_DARK);
  K.pit1 = duoLaserGrid('k2pit1', 182, 192, -100, -72.5, [-0.55, -1.35]);
  K.pit2 = duoLaserGrid('k2pit2', 202, 212, -100, -72.5, [-0.55, -1.35]);
  // Schalter auf der Galerie: gelb = Brücken, rot = Laser, blau = Schott
  K.bBridge = addButton('k2bridge', 187, 5, -104);
  K.bLaser = addButton('k2laser', 199, 5, -110);
  K.bShutter = addButton('k2shutter', 224, 5, -104);
  const tag = (b, text, col) => { duoSign(text, b.pos.x, 7.6, -119.4, 5.2, 1.1, 0, '#000', col, '#14161c'); addBox(b.pos.x - 1.3, 5, -119.5, b.pos.x + 1.3, 5.05, -116.5, 'glow', { col, solid: false }); };
  tag(K.bBridge, L('BRIDGES', 'BRÜCKEN'), '#ffcf3a'); tag(K.bLaser, 'LASER', '#ff3030'); tag(K.bShutter, L('SHUTTER', 'SCHOTT'), '#3a86ff');
  // Brücken fahren aus dem Sockel der Galerie, solange Gelb gedrückt ist
  K.br1 = addDoor('k2br1', 181.8, -0.2, -104, 192.2, 0.15, -100, { col: '#ffcf3a', stripe: true, slide: new Vector3(0, 0, 14), speed: 0.55, cond: () => K.bBridge.pressed || DUO_SOLO.bridge });
  K.br2 = addDoor('k2br2', 201.8, -0.2, -104, 212.2, 0.15, -100, { col: '#ffcf3a', stripe: true, slide: new Vector3(0, 0, 14), speed: 0.55, cond: () => K.bBridge.pressed || DUO_SOLO.bridge });
  // Lasergitter quer über den Gang, aus, solange Rot gedrückt ist
  const curtain = [];
  for (let y = 0.45; y < 4.8; y += 0.45) curtain.push([[199.15, y, -99.9], [199.15, y, -72.6]]);
  for (let z = -98.5; z < -73; z += 3) curtain.push([[199.15, 0.3, z], [199.15, 4.6, z]]);
  K.curtain = addLaser('k2curtain', curtain); K.curtain.cond = () => !K.bLaser.pressed && !DUO_SOLO.laserOff;
  addBox(198.9, 0.15, -100, 199.4, 5, -99.6, 'metal', { col: '#2a2f3a' }); addBox(198.9, 0.15, -72.9, 199.4, 5, -72.5, 'metal', { col: '#2a2f3a' });
  // Turm mit Zielplattform (Höhe 5), Portalplatte hinter dem blauen Schott, Bodenplatte davor
  addBox(231, -1, -100, 235.5, 5, -90, 'concrete', { col: '#b9b2a8' });
  K.panelHigh = panel(235.3, 5, -97.2, 235.5, 7.45, -92.8);
  K.shutter = addDoor('k2shutter', 234.95, 5, -97.4, 235.3, 7.7, -92.6, { col: '#3a86ff', stripe: true, speed: 1.4, cond: () => K.bShutter.pressed || DUO_SOLO.shutter });
  K.shutter.fizzle = K.panelHigh;
  K.panelFloor = panel(214, -0.5, -92, 217.4, 0.17, -86);
  K.bGate = addButton('k2gate', 233.2, 5, -98.2);
  K.gate = addDoor('k2gate', 231, 5, -100.05, 235.5, 9, -99.95, { mat: 'fence', speed: 0.9, cond: () => K.bGate.pressed });
  duoSign(L('GOAL', 'ZIEL'), 233.25, 9.2, -90.1, 4, 1.1, Math.PI, '#7dff6a');
  addBox(231, 5, -90.4, 235.5, 6.1, -90, 'plain', { col: '#f0f0f0' });

  // Laufweg-Pfeile im Parcours
  for (const x of [178, 195.5, 216, 222]) for (const dz of [-0.6, 0.6]) addBox(x, 0.152, -88 + dz - 0.12, x + 1.4, 0.165, -88 + dz + 0.12, 'paint', { col: '#ffffff', solid: false });
  // ---------- K3 „Synchron“ (x 162–232, z -48 … -6) ----------
  const S = DUO.k3;
  addBox(161.5, 0.15, -48.5, 170, 9, -48, 'plain', DUO_WALL); addBox(174, 0.15, -48.5, 220, 9, -48, 'plain', DUO_WALL); addBox(224, 0.15, -48.5, 232.5, 9, -48, 'plain', DUO_WALL);
  addBox(170, 4.4, -48.5, 174, 9, -48, 'plain', DUO_WALL); addBox(220, 4.4, -48.5, 224, 9, -48, 'plain', DUO_WALL);
  addBox(161.5, 0.15, -6, 232.5, 9, -5.5, 'plain', DUO_WALL); addBox(161.5, 0.15, -48, 162, 9, -6, 'plain', DUO_WALL); addBox(232, 0.15, -48, 232.5, 9, -6, 'plain', DUO_WALL);
  addBox(196.9, 0.15, -48, 197.1, 9, -6, 'fence', { shoot: true });
  for (let z = -48; z <= -6; z += 6) addBox(196.85, 0.15, z - 0.1, 197.15, 9.2, z + 0.1, 'metal', { solid: false, col: '#2a2f3a' });
  duoSign('SYNCHRON', 197, 7.6, -48.6, 12, 2, Math.PI, '#ff4fd8');
  duoSign('A', 172, 5.4, -48.6, 1.6, 1.6, Math.PI, '#43e6ff'); duoSign('B', 222, 5.4, -48.6, 1.6, 1.6, Math.PI, '#ff9a3d');
  // Querwände mit Türen (Bahn A: x 177–181, Bahn B: x 213–217)
  for (const z of [-38, -28, -18]) {
    addBox(162, 0.15, z - 0.25, 177, 6, z + 0.25, 'plain', DUO_WALL); addBox(181, 0.15, z - 0.25, 196.9, 6, z + 0.25, 'plain', DUO_WALL);
    addBox(197.1, 0.15, z - 0.25, 213, 6, z + 0.25, 'plain', DUO_WALL); addBox(217, 0.15, z - 0.25, 232, 6, z + 0.25, 'plain', DUO_WALL);
    addBox(177, 4.4, z - 0.25, 181, 6, z + 0.25, 'plain', DUO_WALL); addBox(213, 4.4, z - 0.25, 217, 6, z + 0.25, 'plain', DUO_WALL);
  }
  S.bW0 = addButton('k3w0', 170, 0.15, -43);
  S.platform = addBox(222, 0.15, -37.5, 232, 3.2, -29.5, 'concrete', { col: '#b9b2a8' });
  S.bE1 = addButton('k3e1', 227.5, 3.2, -33.5);
  S.panelE1f = panel(205, -0.5, -36, 209, 0.17, -31);
  S.panelE1w = panel(231.8, 3.2, -35.6, 232, 5.6, -31.4);
  S.bW1 = addButton('k3w1', 190, 0.15, -33);
  S.bE2 = addButton('k3e2', 225, 0.15, -23);
  S.bW2 = addButton('k3w2', 168, 0.15, -23);
  S.bE3 = addButton('k3e3', 202, 0.15, -12.5);
  S.fW = addButton('k3fw', 172, 0.15, -12); S.fE = addButton('k3fe', 228, 0.15, -10); S.fM = addButton('k3fm', 217, 0.15, -9);
  S.panelW3 = panel(181, -0.5, -12, 185, 0.17, -8);          // Bodenplatte auf Bahn A neben der Kiste
  S.panelE3 = panel(205, 0.15, -6.2, 209, 2.6, -6);          // Platte an der Rückwand von Bahn B
  S.crate = addCrate('k3crate', 189, 0.15, -12, 'k3');
  dynamics.push(S.crate.box); S.crate.box.min.copy(S.crate.body.pos).sub(S.crate.body.half); S.crate.box.max.copy(S.crate.body.pos).add(S.crate.body.half);
  const doorA = (z, cond) => addDoor('k3a' + z, 177, 0.15, z - 0.2, 181, 4.4, z + 0.2, { col: '#43e6ff', stripe: true, speed: 1.2, cond });
  const doorB = (z, cond) => addDoor('k3b' + z, 213, 0.15, z - 0.2, 217, 4.4, z + 0.2, { col: '#ff9a3d', stripe: true, speed: 1.2, cond });
  S.e1 = doorB(-38, () => S.bW0.pressed); S.w1 = doorA(-38, () => S.bE1.pressed || K3_SOLO.w1 > 0);
  S.e2 = doorB(-28, () => S.bW1.pressed); S.w2 = doorA(-28, () => S.bE2.pressed || K3_SOLO.w2 > 0);
  S.e3 = doorB(-18, () => S.bW2.pressed); S.w3 = doorA(-18, () => S.bE3.pressed || K3_SOLO.w3 > 0);
  // Bahnfarben am Boden
  addBox(178.2, 0.152, -48, 179.8, 0.165, -6, 'paint', { col: '#43e6ff', solid: false }); addBox(214.2, 0.152, -48, 215.8, 0.165, -6, 'paint', { col: '#ff9a3d', solid: false });
  // Farbmarken: Schalter auf Bahn A öffnen orange Türen (Bahn B) und umgekehrt
  for (const b of [S.bW0, S.bW1, S.bW2]) addBox(b.pos.x - 1.2, b.pos.y, b.pos.z - 1.2, b.pos.x + 1.2, b.pos.y + 0.02, b.pos.z + 1.2, 'glow', { col: '#ff9a3d', solid: false });
  for (const b of [S.bE1, S.bE2, S.bE3]) addBox(b.pos.x - 1.2, b.pos.y, b.pos.z - 1.2, b.pos.x + 1.2, b.pos.y + 0.02, b.pos.z + 1.2, 'glow', { col: '#43e6ff', solid: false });
  for (const b of [S.fW, S.fE, S.fM]) addBox(b.pos.x - 1.2, b.pos.y, b.pos.z - 1.2, b.pos.x + 1.2, b.pos.y + 0.02, b.pos.z + 1.2, 'glow', { col: '#7dff6a', solid: false });
  duoSign(L('FINAL: BOTH + CRATE', 'FINALE: BEIDE + KISTE'), 197, 5.2, -6.1, 8, 0.9, 0, '#7dff6a');
}

// ---------- Aufgaben ----------
const teamPos = () => [...net.players.values()].filter(r => r.body).map(r => r.body.pos);
const needTeam = () => (!net.connected || net.players.size === 0) ? { fail: L('Your teammate is gone.', 'Dein Mitspieler ist nicht mehr da.') } : null;
const K2X = { onGallery: p => p.z < -100.1 && p.y > 4.6 && p.x > 160.5 && p.x < 235.5, onLedge: p => p.x > 230.9 && p.x < 235.5 && p.z > -100 && p.z < -90 && p.y > 4.7,
  stage: p => p.y > 4.6 ? (p.x > 230.9 && p.z > -100 ? 4 : -1) : p.z < -100 || p.z > -72.5 || p.x < 160.5 || p.x > 235.5 ? -2 : p.x < 182 ? 0 : p.x < 192 ? 0.5 : p.x < 199.15 ? 1 : p.x < 202 ? 2 : p.x < 212 ? 2.5 : 3 };
const K2_MISSION = {
  id: 'coop2', coop: true, label: L('C2', 'K2'), color: '#ff4fd8', title: ['Control Room', 'Kontrollraum'], sub: ['Co-op (or solo with SUNNY): one steers, one runs', 'Koop (oder solo mit SUNNY): einer steuert, einer läuft'], reward: 12000,
  start: new Vector3(168, 0.15, -68), cp: { pos: new Vector3(168, 0.15, -76), yaw: 0 },
  soloOk: true, cleanup() { duoSoloStop(); },
  setup() { mstate.hold = 0; mstate.cpStage = -9; mstate.solo = !(net.connected && net.players.size > 0); duoSoloStop(); DUO_SOLO.on = mstate.solo;
    if (mstate.solo) { showHelp(L('Solo run: no teammate, so SUNNY steers the control room – strictly on her own timer. The bridges, the laser grid and the blue shutter go on and off in turn. Watch the countdown in the objective and time your moves. Sprint helps.', 'Solo-Lauf: Ohne Mitspieler steuert SUNNY den Kontrollraum – stur nach ihrem eigenen Takt. Brücken, Lasergitter und das blaue Schott gehen im Wechsel an und aus. Achte auf den Countdown in der Aufgabe und pass den richtigen Moment ab. Rennen hilft.')); return; }
    showHelp(L('Co-op: one of you goes up the stairs to the control gallery, the other runs the course below. Your teammate should start the mission at the marker too to get the reward.', 'Koop: Einer geht die Treppe hoch auf die Steuer-Galerie, der andere läuft unten den Parcours. Dein Mitspieler sollte die Aufgabe ebenfalls an der Markierung starten, damit er auch die Belohnung bekommt.'), 10); },
  update(dt) {
    if (mstate.solo) return k2Solo(dt);
    const f = needTeam(); if (f) return f;
    const D = DUO.k2, me = player.body.pos, others = teamPos(), st = K2X.stage(me);
    // Kontrollpunkte für den Läufer
    if ((st === 1 || st === 2 || st === 3) && st !== mstate.cpStage) { mstate.cpStage = st; player.checkpoint = { pos: new Vector3([195.5, 200.6, 214][st - 1], 0.15, -88), yaw: -Math.PI / 2 }; }
    if (K2X.onLedge(me) && others.some(K2X.onLedge)) { mstate.hold += dt; if (mstate.hold > 1) return { done: true }; return { text: L('Both of you made it!', 'Ihr habt es beide geschafft!') }; }
    mstate.hold = 0;
    const runner = others.map(K2X.stage).filter(s => s >= 0).sort((a, b) => b - a)[0];
    if (K2X.onGallery(me) || st === 4) {
      if (st === 4) return { text: L('Stand on the <em>switch</em> next to the gate: it opens the gate to the gallery for your teammate.', 'Stell dich auf den <em>Schalter</em> neben dem Tor: Er öffnet das Tor zur Galerie für deinen Mitspieler.'), goal: D.bGate.pos };
      if (runner === undefined) return { text: L('You are in the control room. Wait until your teammate is on the course below, then steer: <em>yellow</em> = bridges, <em>red</em> = laser grid, <em>blue</em> = shutter.', 'Du bist im Kontrollraum. Warte, bis dein Mitspieler unten im Parcours ist, dann steuerst du: <em>Gelb</em> = Brücken, <em>Rot</em> = Lasergitter, <em>Blau</em> = Schott.'), goal: D.bBridge.pos };
      if (runner < 1) return { text: L('Your teammate waits at the first pit. Stand on <em>yellow</em> so the bridges come out, and stay there until they are across.', 'Dein Mitspieler wartet an der ersten Grube. Stell dich auf <em>Gelb</em>, damit die Brücken ausfahren, und bleib stehen, bis er drüben ist.'), goal: D.bBridge.pos };
      if (runner === 1) return { text: L('Now the <em>red</em> switch: it turns the laser grid off. Only one switch at a time, so run!', 'Jetzt der <em>rote</em> Schalter: Er schaltet das Lasergitter ab. Immer nur ein Schalter gleichzeitig, also lauf!'), goal: D.bLaser.pos };
      if (runner === 2 || runner === 2.5) return { text: L('Back to <em>yellow</em> for the second bridge.', 'Zurück auf <em>Gelb</em> für die zweite Brücke.'), goal: D.bBridge.pos };
      if (runner === 3) return { text: L('Hold <em>blue</em>: the shutter on the tower opens. Do not step off until your teammate is up on the goal platform, or the portal closes.', 'Halte <em>Blau</em>: Das Schott am Turm geht auf. Nicht runtergehen, bevor dein Mitspieler oben auf der Zielplattform ist, sonst geht das Portal zu.'), goal: D.bShutter.pos };
      return { text: L('Your teammate is up! Walk along the gallery to the <em>gate at the far end</em>. They will open it for you.', 'Dein Mitspieler ist oben! Lauf auf der Galerie bis zum <em>Tor ganz hinten</em>. Er öffnet es dir.'), goal: new Vector3(232, 5, -101) };
    }
    if (st === 0 || st === 0.5) return { text: L('You run the course. Wait at the edge until the <em>yellow bridge</em> is out, then cross. Your teammate steers from the gallery (stairs in the lobby).', 'Du läufst den Parcours. Warte an der Kante, bis die <em>gelbe Brücke</em> draußen ist, dann rüber. Dein Mitspieler steuert von der Galerie (Treppe in der Eingangshalle).'), goal: new Vector3(194, 0.15, -88) };
    if (st === 1) return { text: L('Wait in front of the <em>laser grid</em> until your teammate switches it off with red.', 'Warte vor dem <em>Lasergitter</em>, bis dein Mitspieler es mit Rot abschaltet.'), goal: new Vector3(200.6, 0.15, -88) };
    if (st === 2 || st === 2.5) return { text: L('Second pit: wait for the <em>yellow bridge</em>.', 'Zweite Grube: Warte auf die <em>gelbe Brücke</em>.'), goal: new Vector3(214, 0.15, -88) };
    if (st === 3) return { text: L(`While the <em>blue shutter</em> on the tower is open: one portal on the panel up there, the other on the <em>floor panel</em> in front of you (${K('portalA')} / ${K('portalB')}). Then step into the floor portal.`, `Solange das <em>blaue Schott</em> am Turm offen ist: ein Portal auf die Platte dort oben, das andere auf die <em>Bodenplatte</em> vor dir (${K('portalA')} / ${K('portalB')}). Dann rein ins Bodenportal.`), goal: D.panelHigh.max.clone().setY(6.2) };
    return { text: L('Go in through the door of the control room. One goes up to the gallery, the other runs the course.', 'Geht durch die Tür in den Kontrollraum. Einer geht hoch auf die Galerie, der andere läuft den Parcours.'), goal: new Vector3(168, 0.15, -74) };
  }
};
function k2Solo(dt) {
  duoSoloTick(dt);
  const S = DUO_SOLO, me = player.body.pos, st = K2X.stage(me), sec = v => Math.max(1, Math.ceil(v));
  if ((st === 1 || st === 2 || st === 3) && st !== mstate.cpStage) { mstate.cpStage = st; player.checkpoint = { pos: new Vector3([195.5, 200.6, 214][st - 1], 0.15, -88), yaw: -Math.PI / 2 }; }
  if (K2X.onLedge(me)) { mstate.hold += dt; if (mstate.hold > 1) { duoSoloStop(); return { done: true }; } return { text: L('Made it – alone!', 'Geschafft – ganz allein!') }; }
  mstate.hold = 0;
  const br = S.bridge ? L(`bridge <em>out</em>, ${sec(S.bridgeLeft)} s left`, `Brücke <em>draußen</em>, noch ${sec(S.bridgeLeft)} s`) : L(`bridge comes out in ${sec(S.bridgeLeft)} s`, `Brücke kommt in ${sec(S.bridgeLeft)} s`);
  if (st === 0 || st === 0.5) return { text: L(`Solo: SUNNY steers on her timer. First pit: ${br}. Cross quickly (${K('sprint')}).`, `Solo: SUNNY steuert nach Takt. Erste Grube: ${br}. Schnell rüber (${K('sprint')}).`), goal: new Vector3(195.5, 0.15, -88) };
  if (st === 1) return { text: S.laserOff ? L(`Laser grid <em>off</em> – go! ${sec(S.laserLeft)} s`, `Lasergitter <em>aus</em> – los! ${sec(S.laserLeft)} s`) : L(`Laser grid on. It switches off in ${sec(S.laserLeft)} s – stand ready.`, `Lasergitter an. Es geht in ${sec(S.laserLeft)} s aus – mach dich bereit.`), goal: new Vector3(200.6, 0.15, -88) };
  if (st === 2 || st === 2.5) return { text: L(`Second pit: ${br}.`, `Zweite Grube: ${br}.`), goal: new Vector3(214, 0.15, -88) };
  if (st === 3) return { text: (S.shutter ? L(`Blue shutter <em>open</em>, ${sec(S.shutterLeft)} s: `, `Blaues Schott <em>offen</em>, ${sec(S.shutterLeft)} s: `) : L(`Shutter opens in ${sec(S.shutterLeft)} s. Then quickly: `, `Schott geht in ${sec(S.shutterLeft)} s auf. Dann schnell: `)) + L(`one portal on the panel behind the shutter, the other on the <em>floor panel</em> in front of you, and in you go. If it closes, the portal fizzles.`, `ein Portal auf die Platte hinter dem Schott, das andere auf die <em>Bodenplatte</em> vor dir, und rein. Geht es zu, verpufft das Portal.`), goal: new Vector3(222, 0.15, -88) };
  return { text: L('Solo run: go in through the door of the control room and take the course on the ground floor – SUNNY steers.', 'Solo-Lauf: Durch die Tür in den Kontrollraum und unten den Parcours nehmen – SUNNY steuert.'), goal: new Vector3(168, 0.15, -76) };
}
const K3X = { lane: p => p.x < 197 ? 'A' : 'B', zone: p => p.z > -48 && p.z < -6 && p.x > 162 && p.x < 232 && p.y < 5 ? (p.z < -38 ? 0 : p.z < -28 ? 1 : p.z < -18 ? 2 : 3) : -1 };
const K3_MISSION = {
  id: 'coop3', coop: true, label: L('C3', 'K3'), color: '#ff4fd8', title: ['Synchron', 'Synchron'], sub: ['Co-op (or solo with SUNNY): two lanes, one plan', 'Koop (oder solo mit SUNNY): zwei Bahnen, ein Plan'], reward: 14000,
  start: new Vector3(197, 0.15, -54), cp: { pos: new Vector3(197, 0.15, -56), yaw: Math.PI },
  soloOk: true, cleanup() { duoSoloStop(); },
  setup() { mstate.hold = 0; mstate.solo = !(net.connected && net.players.size > 0); duoSoloStop();
    if (mstate.solo) { resetCrate(DUO.k3.crate, false); showHelp(L('Solo run: take lane A. SUNNY plays your partner, but she only holds each door open for a few seconds after you step on a switch – then run! At the end the crate has to get through the fence to lane B while you stand on the green switch.', 'Solo-Lauf: Nimm Bahn A. SUNNY spielt deinen Partner, hält aber jede Tür nur ein paar Sekunden offen, nachdem du auf einen Schalter getreten bist – dann renn! Zum Schluss muss die Kiste durchs Gitter auf Bahn B, während du auf dem grünen Schalter stehst.')); return; } resetCrate(DUO.k3.crate, false); netCrate(DUO.k3.crate, true); showHelp(L('Co-op: one takes lane A, the other lane B. Every door opens only with a switch on the OTHER lane.', 'Koop: Einer nimmt Bahn A, der andere Bahn B. Jede Tür geht nur über einen Schalter auf der ANDEREN Bahn auf.'), 10); },
  update(dt) {
    if (mstate.solo) return k3Solo(dt);
    const f = needTeam(); if (f) return f;
    const S = DUO.k3, me = player.body.pos, z = K3X.zone(me), lane = K3X.lane(me), crateOk = (() => { const b = S.fM, c = S.crate.body.pos; return Math.abs(c.x - b.pos.x) < 1.1 && Math.abs(c.z - b.pos.z) < 1.1 && c.y < 1.4; })();
    if (S.fW.pressed && S.fE.pressed && S.fM.pressed && crateOk) {
      mstate.hold += dt; if (mstate.hold >= 3) return { done: true };
      return { text: L(`Hold it! <em>${Math.ceil(3 - mstate.hold)}</em> …`, `Haltet durch! <em>${Math.ceil(3 - mstate.hold)}</em> …`) };
    }
    mstate.hold = 0;
    if (z < 0) return { text: L('Pick a lane: one goes through door <em>A</em>, the other through door <em>B</em>.', 'Teilt euch auf: Einer geht durch Tür <em>A</em>, der andere durch Tür <em>B</em>.'), goal: new Vector3(lane === 'A' ? 172 : 222, 0.15, -50) };
    const A = lane === 'A';
    const steps = A ? [
      [L('Stand on the switch: it opens the <em>orange door</em> on lane B. Then wait until your teammate opens yours.', 'Stell dich auf den Schalter: Er öffnet die <em>orange Tür</em> auf Bahn B. Dann warte, bis dein Mitspieler deine öffnet.'), S.bW0.pos],
      [L('Next switch: it opens the second door on lane B.', 'Nächster Schalter: Er öffnet die zweite Tür auf Bahn B.'), S.bW1.pos],
      [L('Stand on the switch so your teammate gets through. Then they open your last door.', 'Stell dich auf den Schalter, damit dein Mitspieler durchkommt. Dann öffnet er dir die letzte Tür.'), S.bW2.pos],
      null] : [
      [L('Wait until your teammate opens the <em>orange door</em> in front of you.', 'Warte, bis dein Mitspieler die <em>orange Tür</em> vor dir öffnet.'), S.e1.mesh.position],
      [L(`The switch for lane A is up on the platform. Get up with your portals: <em>floor panel</em> and the panel on the wall above the platform.`, `Der Schalter für Bahn A liegt oben auf der Plattform. Rauf mit deinen Portalen: <em>Bodenplatte</em> und die Platte an der Wand über der Plattform.`), S.bE1.pos],
      [L('Stand on the switch: it opens the next blue door on lane A.', 'Stell dich auf den Schalter: Er öffnet die nächste blaue Tür auf Bahn A.'), S.bE2.pos],
      null];
    if (z < 3) { const [t, g] = steps[z]; return { text: t, goal: g }; }
    // Finale
    const crateInB = S.crate.body.pos.x > 197.2;
    if (A) {
      if (!crateInB) return { text: L(`The <em>crate</em> must get to lane B, but it does not fit through the fence. Put one portal on the <em>floor panel</em> next to the crate, the other through the fence onto the panel on the <em>back wall of lane B</em>. Then drop the crate into the floor portal (${K('use')} pick up/put down).`, `Die <em>Kiste</em> muss auf Bahn B, passt aber nicht durchs Gitter. Ein Portal auf die <em>Bodenplatte</em> neben der Kiste, das andere durchs Gitter auf die Platte an der <em>Rückwand von Bahn B</em>. Dann die Kiste ins Bodenportal fallen lassen (${K('use')} aufheben/ablegen).`), goal: S.crate.body.pos };
      return { text: L('Stand on the <em>green switch</em> on your lane and hold together for three seconds.', 'Stell dich auf den <em>grünen Schalter</em> auf deiner Bahn und haltet gemeinsam drei Sekunden.'), goal: S.fW.pos };
    }
    if (!S.bE3.pressed && !teamPos().some(p => K3X.lane(p) === 'A' && K3X.zone(p) === 3)) return { text: L('Stand on the switch: it opens the last door for your teammate.', 'Stell dich auf den Schalter: Er öffnet die letzte Tür für deinen Mitspieler.'), goal: S.bE3.pos };
    if (!crateInB) return { text: L('Your teammate sends the <em>crate</em> through a portal on the panel at your back wall. Wait for it.', 'Dein Mitspieler schickt dir die <em>Kiste</em> per Portal durch die Platte an deiner Rückwand. Warte darauf.'), goal: new Vector3(207, 0.15, -7) };
    if (!crateOk) return { text: L(`Put the crate on the <em>middle green switch</em> (${K('use')}).`, `Stell die Kiste auf den <em>mittleren grünen Schalter</em> (${K('use')}).`), goal: S.fM.pos };
    return { text: L('Now stand on the <em>green switch</em> at the wall and hold together for three seconds.', 'Jetzt auf den <em>grünen Schalter</em> an der Wand und gemeinsam drei Sekunden halten.'), goal: S.fE.pos };
  }
};
function k3Solo(dt) {
  const S = DUO.k3, me = player.body.pos, z = K3X.zone(me), lane = K3X.lane(me), Q = K3_SOLO, sec = v => Math.max(1, Math.ceil(v));
  for (const k of ['w1', 'w2', 'w3']) Q[k] = Math.max(0, Q[k] - dt);
  if (S.bW0.pressed) Q.w1 = K3_LATCH; if (S.bW1.pressed) Q.w2 = K3_LATCH; if (S.bW2.pressed) Q.w3 = K3_LATCH;
  const c = S.crate.body.pos, crateInB = c.x > 197.2 && c.z > -18 && c.z < -4;
  if (S.fW.pressed && crateInB) { mstate.hold += dt; if (mstate.hold >= 3) { duoSoloStop(); return { done: true }; } return { text: L(`Hold it! SUNNY holds the other side. <em>${Math.ceil(3 - mstate.hold)}</em> …`, `Halt durch! SUNNY hält die andere Seite. <em>${Math.ceil(3 - mstate.hold)}</em> …`) }; }
  mstate.hold = 0;
  if (z < 0) return { text: L('Solo: go through door <em>A</em> (left).', 'Solo: Geh durch Tür <em>A</em> (links).'), goal: new Vector3(172, 0.15, -50) };
  if (lane === 'B') return { text: L('Solo works on lane <em>A</em> only – SUNNY covers lane B. Back to lane A.', 'Solo geht nur auf Bahn <em>A</em> – Bahn B übernimmt SUNNY. Zurück auf Bahn A.'), goal: new Vector3(172, 0.15, -45) };
  const door = (open, t, sw, d) => open > 0 ? { text: L(`Door open for <em>${sec(open)} s</em> – run!`, `Tür <em>${sec(open)} s</em> offen – renn!`), goal: d } : { text: t, goal: sw };
  if (z === 0) return door(Q.w1, L('Step on the switch: SUNNY opens the door ahead for a few seconds.', 'Tritt auf den Schalter: SUNNY öffnet die Tür vor dir für ein paar Sekunden.'), S.bW0.pos, new Vector3(179, 0.15, -38));
  if (z === 1) return door(Q.w2, L('Next switch – then sprint to the door.', 'Nächster Schalter – dann zur Tür sprinten.'), S.bW1.pos, new Vector3(179, 0.15, -28));
  if (z === 2) return door(Q.w3, L('Last switch on this lane.', 'Letzter Schalter auf dieser Bahn.'), S.bW2.pos, new Vector3(179, 0.15, -18));
  if (!crateInB) return { text: L(`The <em>crate</em> has to get through the fence to lane B: one portal on the <em>floor panel</em> next to the crate, the other through the fence on the panel at the <em>back wall of lane B</em>, then push the crate in (${K('use')}).`, `Die <em>Kiste</em> muss durchs Gitter auf Bahn B: ein Portal auf die <em>Bodenplatte</em> neben der Kiste, das andere durchs Gitter auf die Platte an der <em>Rückwand von Bahn B</em>, dann die Kiste hineinbringen (${K('use')}).`), goal: c.clone() };
  return { text: L('Crate is on lane B! Now stand on the <em>green switch</em> on your lane for three seconds.', 'Die Kiste ist auf Bahn B! Jetzt drei Sekunden auf den <em>grünen Schalter</em> auf deiner Bahn.'), goal: S.fW.pos };
}
for (const m of [K2_MISSION, K3_MISSION]) {
  MISSIONS.push(m);
  const g = makeMarker(m.color, m.label); g.position.copy(m.start); startMarkers[MISSIONS.length - 1] = g;
}
