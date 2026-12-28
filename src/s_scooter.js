// ===================================================================
// Teil S: E-Scooter – ausleihen, fahren, durch Portale fahren
// Der Scooter ist kein eigener Körper: Wer fährt, bleibt der Spieler-Körper,
// nur Antrieb, Lenkung und Darstellung ändern sich. Schwung bleibt durch
// Portale erhalten, die Fahrtrichtung dreht sich mit dem Portal.
// ===================================================================
const SC = { max: 11, acc: 6.5, brake: 14, rev: 2.6, drag: 0.7, turn: 2.5, hop: 5.2, up: 0.14, half: 0.36 };
const scooters = [], stations = [];
const SCMAT = {
  frame: new THREE.MeshStandardMaterial({ color: '#2a2d34', roughness: 0.38, metalness: 0.65 }),
  accent: new THREE.MeshStandardMaterial({ color: '#ff9a3d', roughness: 0.42, metalness: 0.2 }),
  grip: new THREE.MeshStandardMaterial({ color: '#141416', roughness: 0.92 }),
  tire: new THREE.MeshStandardMaterial({ color: '#17171a', roughness: 0.88 }),
  hub: new THREE.MeshStandardMaterial({ color: '#b9bec6', roughness: 0.25, metalness: 0.9 }),
  lamp: new THREE.MeshStandardMaterial({ color: '#fffbe8', emissive: '#fff3cc', emissiveIntensity: 1.8 }),
  tail: new THREE.MeshStandardMaterial({ color: '#7a0a10', emissive: '#ff2230', emissiveIntensity: 1.3 }),
  screen: new THREE.MeshStandardMaterial({ color: '#0b1a22', emissive: '#26e6ff', emissiveIntensity: 0.9 })
};
// Scooter-Modell: vorne = -z, Ursprung am Boden zwischen den Rädern
const SC_GEO = (() => {
  const G = {};
  const cyl = (r0, r1, a, b, seg = 12) => {   // Zylinder von a nach b
    const A = new Vector3(...a), B = new Vector3(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r1, r0, d.length(), seg);
    g.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d.normalize())); g.translate(...A.clone().add(B).multiplyScalar(0.5).toArray()); return g;
  };
  const merge = list => { const B = newBuf(), I = new Matrix4(); for (const g of list) mergeInto(B, g, I, '#ffffff'); return bufToGeo(B); };
  const deck = roundedBoxGeo(0.17, 0.05, 0.76, 0.02, 2); deck.translate(0, 0.115, -0.01);
  const deckTop = new THREE.BoxGeometry(0.15, 0.006, 0.66); deckTop.translate(0, 0.143, 0.0);
  const stem = cyl(0.022, 0.02, [0, 0.16, -0.39], [0, 1.0, -0.33]);
  const fork = cyl(0.016, 0.016, [0, 0.17, -0.39], [0, 0.105, -0.445]);
  const neck = roundedBoxGeo(0.07, 0.09, 0.09, 0.015, 2); neck.translate(0, 0.16, -0.37);
  const bar = cyl(0.014, 0.014, [-0.24, 1.0, -0.33], [0.24, 1.0, -0.33]);
  const fender = new THREE.TorusGeometry(0.125, 0.014, 6, 16, Math.PI * 0.62); fender.rotateY(Math.PI / 2); fender.rotateX(Math.PI * 0.2); fender.translate(0, 0.105, 0.42);
  G.frame = merge([deck, stem, fork, neck, bar, fender]);
  const stripeL = new THREE.BoxGeometry(0.004, 0.018, 0.6); stripeL.translate(0.087, 0.115, 0);
  const stripeR = stripeL.clone(); stripeR.translate(-0.174, 0, 0);
  const collar = cyl(0.026, 0.026, [0, 0.82, -0.343], [0, 0.88, -0.339]);
  G.accent = merge([stripeL, stripeR, collar]);
  G.grip = merge([cyl(0.019, 0.019, [-0.25, 1.0, -0.33], [-0.15, 1.0, -0.33]), cyl(0.019, 0.019, [0.15, 1.0, -0.33], [0.25, 1.0, -0.33]), deckTop]);
  const lamp = new THREE.CylinderGeometry(0.03, 0.03, 0.025, 14); lamp.rotateX(Math.PI / 2); lamp.translate(0, 0.62, -0.375);
  G.lamp = lamp;
  const tail = new THREE.BoxGeometry(0.06, 0.02, 0.012); tail.translate(0, 0.205, 0.53); G.tail = tail;
  const scr = new THREE.BoxGeometry(0.06, 0.012, 0.045); scr.rotateX(-0.5); scr.translate(0, 1.025, -0.315); G.screen = scr;
  const tire = new THREE.TorusGeometry(0.083, 0.024, 8, 22); tire.rotateY(Math.PI / 2); G.tire = tire;
  const hub = new THREE.CylinderGeometry(0.058, 0.058, 0.034, 14); hub.rotateZ(Math.PI / 2); G.hub = hub;
  const stand = cyl(0.008, 0.008, [-0.09, 0.09, 0.08], [-0.16, 0.0, 0.12], 6); G.stand = stand;
  return G;
})();
function scooterMesh() {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const detail = [];
  const screenMat = SCMAT.screen.clone();
  for (const k of ['frame', 'accent', 'grip', 'lamp', 'tail', 'screen']) { const m = new THREE.Mesh(SC_GEO[k], k === 'screen' ? screenMat : SCMAT[k]); m.castShadow = k === 'frame'; body.add(m); if (k !== 'frame' && k !== 'accent') detail.push(m); }
  const wheels = [];
  for (const z of [-0.445, 0.42]) {
    const w = new THREE.Group(); w.position.set(0, 0.105, z);
    w.add(new THREE.Mesh(SC_GEO.tire, SCMAT.tire), new THREE.Mesh(SC_GEO.hub, SCMAT.hub));
    w.children[0].castShadow = true; body.add(w); wheels.push(w); detail.push(w.children[1]);
  }
  const stand = new THREE.Mesh(SC_GEO.stand, SCMAT.frame); body.add(stand);
  g.userData = { body, wheels, stand, detail, screenMat };
  scene.add(g); return g;
}
// ---------- Verleihstationen ----------
const scLabel = s => () => L(player.ride ? 'Get off (E)' : 'Ride e-scooter (E)', player.ride ? 'Absteigen (E)' : 'E-Scooter fahren (E)');
function spawnScooter(pos, yaw, station = null) {
  const mesh = scooterMesh();
  const s = { mesh, pos: pos.clone(), yaw, station, dock: station ? { pos: pos.clone(), yaw } : null, away: 0, spin: 0, lean: 0, fallen: 0, rider: null, bat: 0.12 + Math.pow(Math.random(), 0.8) * 0.88 };   // Akku: mal fast voll, mal knapp
  s.spot = { enabled: true, pos: new Vector3(), label: scLabel(s), onUse: () => mountScooter(s), btnMat: { emissive: new Color() }, scooter: s };
  switches.push(s.spot); scooters.push(s); placeScooter(s); return s;
}
function placeScooter(s) {
  s.mesh.position.copy(s.pos); s.mesh.rotation.set(0, s.yaw, 0);
  const B = s.mesh.userData.body; B.rotation.set(0, 0, s.fallen ? 1.35 : s.rider ? s.lean : 0.07); B.position.set(s.fallen ? 0.08 : 0, 0, 0);
  s.mesh.userData.stand.visible = !s.rider && !s.fallen;
  s.spot.pos.set(s.pos.x - Math.sin(s.yaw) * -0.15, s.pos.y + (s.fallen ? 0.25 : 0.75), s.pos.z - Math.cos(s.yaw) * -0.15);
}
// freie Stelle in der Nähe suchen (Boden waagerecht, nichts im Weg)
const spotBase = (x, z) => VAL.h && inValley({ x, z }) ? valleyY(x, z) : 0;   // im Valley liegt der Boden höher als in der Stadt
function freeSpot(x, z, w, d, ry, search = 6, minY = -1, base = null, top = 6) {   // top: Strahl beginnt so hoch über dem Boden (drinnen unter der Decke)
  const c = Math.abs(Math.cos(ry)), sn = Math.abs(Math.sin(ry)), hx = (w * c + d * sn) / 2, hz = (w * sn + d * c) / 2;
  for (let r = 0; r <= search; r += 0.5) for (let k = 0; k < (r ? 12 : 1); k++) {
    const a = k / 12 * Math.PI * 2, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
    const b0 = base ?? spotBase(px, pz);
    const g = raycast(new Vector3(px, b0 + top, pz), new Vector3(0, -1, 0), top + 2, { skip: b => !b.solid });
    if (!g || g.point.y > b0 + 0.5 || g.point.y < minY) continue;
    const y = g.point.y; let ok = true;
    if (minY > -1) for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {   // ganze Fläche erhöht (nicht halb auf der Fahrbahn)
      const q = raycast(new Vector3(px + sx * (hx + 0.2), b0 + top, pz + sz * (hz + 0.2)), new Vector3(0, -1, 0), top + 2, { skip: b => !b.solid });
      if (!q || q.point.y < minY || Math.abs(q.point.y - y) > 0.06) { ok = false; break; }
    }
    if (!ok) continue;
    for (const b of queryBoxes(px - hx - 0.3, pz - hz - 0.3, px + hx + 0.3, pz + hz + 0.3)) {
      if (!b.solid || b.dyn) continue;
      if (b.max.y > y + 0.05 && b.min.y < y + 2.1 && b.max.x > px - hx - 0.25 && b.min.x < px + hx + 0.25 && b.max.z > pz - hz - 0.25 && b.min.z < pz + hz + 0.25) { ok = false; break; }
    }
    if (ok) return new Vector3(px, y, pz);
  }
  return null;
}
function buildStation(name, x, z, ry, n = 3) {
  // Reihe aus n Scootern nebeneinander (quer zur Fahrtrichtung), dahinter Schild
  const p = freeSpot(x, z, n * 0.75 + 0.6, 1.6, ry, 6, 0.08); if (!p) return null;   // nur auf Gehweg/Platz, nie auf der Fahrbahn
  const side = new Vector3(Math.cos(ry), 0, -Math.sin(ry)), back = new Vector3(Math.sin(ry), 0, Math.cos(ry));
  const st = { name, pos: p.clone(), yaw: ry, list: [] };
  addBox(p.x - 0.05, p.y, p.z - 0.05, p.x + 0.05, p.y + 0.01, p.z + 0.05, null, { solid: false });
  const pad = new THREE.Mesh(new THREE.PlaneGeometry(n * 0.75 + 0.5, 1.5), new THREE.MeshStandardMaterial({ color: '#2b3a48', roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 }));
  pad.rotation.set(-Math.PI / 2, 0, ry); pad.position.copy(p).setY(p.y + 0.012); pad.receiveShadow = true; scene.add(pad);
  for (let i = 0; i < n; i++) {
    const o = p.clone().addScaledVector(side, (i - (n - 1) / 2) * 0.75);
    st.list.push(spawnScooter(o, ry, st));
  }
  // Schildmast hinter der Reihe
  const mp = p.clone().addScaledVector(side, (n / 2) * 0.75 + 0.15).addScaledVector(back, 0.55);
  addBox(mp.x - 0.05, p.y, mp.z - 0.05, mp.x + 0.05, p.y + 2.6, mp.z + 0.05, 'metal', { col: '#2a2d34' });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.55), new THREE.MeshBasicMaterial({ map: scSignTex(), toneMapped: false, side: THREE.DoubleSide }));
  sg.position.set(mp.x, p.y + 2.2, mp.z); sg.rotation.y = ry; scene.add(sg);
  // SUNNY-Ladesäule für den Portalwerfer neben dem Schildmast
  { const cp = mp.clone().addScaledVector(side, 0.55);
    addBox(cp.x - 0.16, p.y, cp.z - 0.13, cp.x + 0.16, p.y + 1.25, cp.z + 0.13, 'plain', { col: '#f4f1ec' });
    const pan = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.34), new THREE.MeshBasicMaterial({ color: '#26e6ff', toneMapped: false }));
    pan.position.copy(cp).setY(p.y + 0.95).addScaledVector(back, -0.135); pan.rotation.y = ry + Math.PI; scene.add(pan);
    switches.push({ enabled: true, pos: cp.clone().setY(p.y + 1.0).addScaledVector(back, -0.3), label: () => L(`Charge launcher – $${LBAT.price} (${Math.round(lbatVal())} %)`, `Werfer laden – ${LBAT.price} $ (${Math.round(lbatVal())} %)`), onUse: () => launcherCharge(false), btnMat: { emissive: new Color() } }); }
  stations.push(st); return st;
}
let _scSign = null;
function scSignTex() {
  if (_scSign) return _scSign;
  _scSign = canvasTex(512, 256, g => {
    g.fillStyle = '#16213e'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#ff9a3d'; g.fillRect(0, 0, 512, 18); g.fillRect(0, 238, 512, 18);
    g.fillStyle = '#ffc93c'; g.beginPath(); g.arc(70, 128, 44, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.font = '400 70px Anton, Impact, sans-serif'; g.textBaseline = 'middle'; g.fillText('SUNGATE RIDE', 130, 108);
    g.font = '700 34px Oswald, Arial, sans-serif'; g.fillStyle = '#9fe9ff'; g.fillText(L('E-SCOOTER · FREE RENTAL', 'E-SCOOTER · KOSTENLOS LEIHEN'), 132, 176);
  });
  return _scSign;
}
function buildScooters() {
  // Stationen: Platz, Hotel, Baustelle, Sendezentrale, Hafen, Strandbar, Sunset Point
  // (alle auf dem Gehweg, Reihe parallel zum Bordstein, Scooter schauen zur Straße)
  buildStation('plaza', -15, 20.3, 0);
  // über die ganze Stadt verteilt (Gehwege der Blöcke, Blockmitten liegen im 56-m-Raster)
  buildStation('north', 22, -91.7, 0);   // nicht vor die Penthouse-Tür (verdeckte deren Zeichen)
  buildStation('west', -90.6, 8, -Math.PI / 2);
  buildStation('east', 90.6, -8, Math.PI / 2);
  buildStation('nw', -60, -34.9, 0);
  buildStation('ne', 60, -34.9, 0);
  buildStation('sw', -90.6, 60, -Math.PI / 2);
  buildStation('se', 90.6, 52, Math.PI / 2);
  buildStation('south', -6, 91, Math.PI);
  buildStation('farnw', -112, -91.7, 0);
  buildStation('farne', 112, -91.7, 0);
  buildStation('harbor', 20, 163.6, 0);
  buildStation('beach', 56, 147.9, 0);
  buildStation('sunset', 214, 208, Math.PI / 4);
  buildPortalTrack();
}
// Portal-Übungsplatz auf dem Parkplatz (56, 56): zwei Fahrgassen, an beiden Enden Wände mit Portalplatten.
// Cyan auf die Ostwand der oberen Gasse, Pink auf die Westwand der unteren: Man fährt im Kreis durch die Wände.
function buildPortalTrack() {
  const W = [[74.2, 74.7, 1], [34.7, 35.2, -1]];   // x-Bereich, Seite der Platten (1 = Westseite der Ostwand)
  for (const [x0, x1, sd] of W) {
    addBox(x0, 0.15, 46, x1, 3.6, 65, 'concrete', { col: '#8d939a', top: 'concrete' });
    const fx = sd > 0 ? x0 : x1;
    for (const [z0, z1] of [[47, 53], [58, 64]]) panel(sd > 0 ? fx - 0.06 : fx, 0.15, z0, sd > 0 ? fx : fx + 0.06, 3.3, z1);
  }
  // Fahrtrichtung in beiden Gassen: nach Osten auf die Wand mit dem Schild zu
  const arrowMat = new THREE.MeshBasicMaterial({ color: '#ff9a3d', transparent: true, opacity: 0.75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
  for (const zc of [50, 61]) for (let x = 42; x <= 68; x += 6.5) {
    const tri = new THREE.Mesh(new THREE.CircleGeometry(0.7, 3), arrowMat);
    tri.rotation.set(-Math.PI / 2, 0, 0); tri.position.set(x, 0.165, zc); scene.add(tri);
  }
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.1), new THREE.MeshBasicMaterial({ map: textTex(L('PORTAL TRACK · RIDE THROUGH THE WALL', 'PORTAL-ÜBUNGSPLATZ · DURCH DIE WAND FAHREN'), { w: 1024, h: 256, size: 64, color: '#fff', bg: '#16213e', glow: '#ff9a3d' }), toneMapped: false }));
  sg.position.set(74.15, 4.4, 55.5); sg.rotation.y = -Math.PI / 2; scene.add(sg);
  addBox(74.2, 3.6, 53.6, 74.7, 5.1, 57.4, 'metal', { col: '#2a2d34' });
  buildStation('track', 38.5, 40.5, -Math.PI / 2);
}
// ---------- Auf- und Absteigen ----------
function mountScooter(s) {
  if (player.ride || s.rider || player.dead > 0) return;
  if (player.held) dropCrate();
  const b = player.body;
  const want = new Vector3(s.pos.x, s.pos.y + b.half.y + 0.02, s.pos.z);
  const list = queryBoxes(want.x - 1, want.z - 1, want.x + 1, want.z + 1);
  if (!freeAt(b, want.x, want.y, want.z, list)) { toast(L('No room to get on here.', 'Hier ist kein Platz zum Aufsteigen.')); return; }
  setCrouch(false);
  b.pos.copy(want); b.vel.set(0, 0, 0);
  s.fallen = 0; s.rider = 'me'; s.away = 0; s.lowWarn = s.bat < 0.15; s.emptyWarn = s.bat <= 0;
  player.ride = s; player.yaw = s.yaw; player.pitch = Math.min(player.pitch, 0.1);
  if (freeAt(b, b.pos.x, b.pos.y, b.pos.z, list)) { const h = b.half.x; b.half.x = b.half.z = SC.half; if (!freeAt(b, b.pos.x, b.pos.y, b.pos.z, queryBoxes(b.pos.x - 1, b.pos.z - 1, b.pos.x + 1, b.pos.z + 1))) b.half.x = b.half.z = h; }
  s.spot.enabled = false; scLast = player.body.pos.clone();
  sfx.metal(s.pos, 0.35); scHum(true);
  if (!state.scooterHint) { state.scooterHint = true; saveProgress(); showHelp(L(`E-scooter: ${K('forward')} accelerate, ${K('back')} brake/reverse, ${K('left')}${K('right')} steer, ${K('jump')} hop, ${K('use')} get off. Portals keep your speed – ride straight into one!`, `E-Scooter: ${K('forward')} Gas, ${K('back')} Bremse/Rückwärts, ${K('left')}${K('right')} lenken, ${K('jump')} hüpfen, ${K('use')} absteigen. Portale behalten den Schwung – fahr einfach hinein!`)); }
  else toast(s.bat < 0.15 ? L(`Battery almost empty (${Math.round(s.bat * 100)} %) – better take another one.`, `Akku fast leer (${Math.round(s.bat * 100)} %) – nimm lieber einen anderen.`) : L(`Ride on! Battery ${Math.round(s.bat * 100)} % · E = get off`, `Los geht’s! Akku ${Math.round(s.bat * 100)} % · E = absteigen`));
  netScooter();
}
function dismountScooter(how = '') {
  const s = player.ride; if (!s) return;
  const b = player.body;
  player.ride = null; s.rider = null; b.half.x = b.half.z = 0.3;
  s.pos.set(b.pos.x, b.pos.y - b.half.y, b.pos.z); s.yaw = s.yaw; s.lean = 0;
  if (how === 'crash' || how === 'thrown') s.fallen = 1;
  if (how === 'lost' && s.dock) { s.pos.copy(s.dock.pos); s.yaw = s.dock.yaw; s.fallen = 0; }
  if (how === 'lost' && s.own) { s.pos.copy(ownHomeSpot()); s.yaw = 0; s.fallen = 0; }
  if (s.own && how === '' && !s.fallen) ownDock(s, true);
  if (s.own) setTimeout(() => { ownScooterSave(); saveProgress(); }, 50);
  // neben den Scooter treten
  if (how === '' || how === 'crash') {
    const side = new Vector3(Math.cos(s.yaw), 0, -Math.sin(s.yaw)), list = queryBoxes(b.pos.x - 1.5, b.pos.z - 1.5, b.pos.x + 1.5, b.pos.z + 1.5);
    for (const k of [0.6, -0.6, 0.9, -0.9]) { const x = b.pos.x + side.x * k, z = b.pos.z + side.z * k; if (freeAt(b, x, b.pos.y, z, list)) { b.pos.x = x; b.pos.z = z; break; } }
    b.vel.multiplyScalar(how === 'crash' ? 0.2 : 0.3);
  }
  s.spot.enabled = true; placeScooter(s); scHum(false); netScooter();
}
// ---------- Fahren (in playerStep statt Laufen) ----------
const _sch = new Vector3(), _scr = new Vector3(), _scv = new Vector3();
function scooterDrive(dt, input) {
  const s = player.ride, b = player.body;
  setCrouch(false);
  _sch.set(-Math.sin(s.yaw), 0, -Math.cos(s.yaw)); _scr.set(Math.cos(s.yaw), 0, -Math.sin(s.yaw));
  _scv.set(b.vel.x, 0, b.vel.z);
  let v = _scv.dot(_sch), lat = _scv.dot(_scr);
  const grounded = b.onGround;
  // Akku: leer = nur noch mit dem Fuß anschieben, schwach = gedrosselt
  const cap = s.bat <= 0 ? 2.4 : s.bat < 0.15 ? SC.max * 0.55 : SC.max, acc = s.bat <= 0 ? SC.acc * 0.3 : SC.acc;
  if (grounded) {
    if (input.fwd > 0) { if (v < 0) v = Math.min(0, v + SC.brake * dt); else if (v < cap) v = Math.min(cap, v + acc * dt * (1 - v / (SC.max * 1.6))); }
    else if (input.fwd < 0) { if (v > 0.3) v = Math.max(0, v - SC.brake * dt); else v = Math.max(-SC.rev, v - SC.acc * 0.5 * dt); }
    else v -= Math.sign(v) * Math.min(Math.abs(v), SC.drag * dt);
    if (v > SC.max) v -= (v - SC.max) * 0.8 * dt;           // Schwung aus Portalen baut sich langsam ab
    lat *= Math.exp(-11 * dt);                                // Reifen haften seitlich
    b.vel.x = _sch.x * v + _scr.x * lat; b.vel.z = _sch.z * v + _scr.z * lat;
    player.coyote = 0.12;
  } else player.coyote -= dt;
  // Lenken: im Stand langsam, schnell weniger stark; rückwärts umgekehrt
  const rate = SC.turn * clamp(Math.abs(v) / 2, 0.35, 1) / (1 + Math.abs(v) / 14) * (grounded ? 1 : 0.35);
  const steer = -input.side * (v < -0.2 ? -1 : 1);
  s.yaw += steer * rate * dt; s.steer = lerp(s.steer || 0, steer, Math.min(1, dt * 8));
  s.lean = lerp(s.lean, s.steer * clamp(v / 9, 0, 1) * 0.28, Math.min(1, dt * 6));
  if (grounded && Math.abs(v) > 0.3) { const ang = s.yaw - (s.prevYaw ?? s.yaw); player.yaw += ang * 0.85; }   // Blick dreht beim Lenken etwas mit
  s.prevYaw = s.yaw;
  if (input.jump) player.jumpBuf = 0.14; else player.jumpBuf -= dt;
  if (player.jumpBuf > 0 && player.coyote > 0) { b.vel.y = SC.hop; player.jumpBuf = 0; player.coyote = 0; b.onGround = false; sfx.jump(); }
  s.spin += v * dt / 0.105;
  s.speed = v;
}
// nach dem Schritt: Landung (Richtung an die Bewegung anpassen) und Aufprall
function scooterAfterStep(before, wasGround) {
  const s = player.ride, b = player.body; if (!s) return;
  const hs = Math.hypot(b.vel.x, b.vel.z);
  if (b.onGround && !wasGround && hs > 2.5) {
    const a = Math.atan2(-b.vel.x, -b.vel.z); let d = a - s.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
    if (Math.abs(d) < 1.9) { s.yaw = a; s.prevYaw = a; }
  }
  if (before > 6.5 && hs < before * 0.35 && !s.tele) {
    sfx.thud(b.pos, Math.min(1, before / 12)); player.landKick = Math.min(0.3, before / 40);
    if (before > 10.5) { toast(L('Crash! You fell off.', 'Unfall! Du bist abgestiegen.')); dismountScooter('crash'); return; }
    b.vel.addScaledVector(_sch.set(-Math.sin(s.yaw), 0, -Math.cos(s.yaw)), -1.6);
    if (!scBumped) { scBumped = true; toast(L('Ouch – brake earlier!', 'Autsch – früher bremsen!')); }
  }
  s.tele = false;
}
let scBumped = false, scLast = null;
// Portal: Fahrtrichtung mitdrehen
function scooterTeleport(q) {
  const s = player.ride; if (!s) return;
  const f = new Vector3(-Math.sin(s.yaw), 0, -Math.cos(s.yaw)).applyQuaternion(q);
  if (Math.hypot(f.x, f.z) > 0.35) s.yaw = Math.atan2(-f.x, -f.z);
  else { const r = new Vector3(Math.cos(s.yaw), 0, -Math.sin(s.yaw)).applyQuaternion(q); s.yaw = Math.atan2(-r.z, r.x); }
  s.prevYaw = s.yaw; s.tele = true; scLast = null;
  if (!state.scooterPortal) { state.scooterPortal = true; saveProgress(); toast(L('Through the portal on wheels!', 'Mit Rädern durchs Portal!')); }
}
// ---------- Jedes Bild ----------
let scHumNodes = null;
function scHum(on) {
  const c = audio.ctx; if (!c) return;
  if (on && !scHumNodes) {
    const o = c.createOscillator(), o2 = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
    o.type = 'sawtooth'; o2.type = 'triangle'; f.type = 'lowpass'; f.frequency.value = 900; g.gain.value = 0;
    o.connect(f); o2.connect(f); f.connect(g); g.connect(audio.sfx);
    const n = c.createBufferSource(); n.buffer = audio.noise; n.loop = true; const nf = c.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 700; nf.Q.value = 0.7; const ng = c.createGain(); ng.gain.value = 0;
    n.connect(nf); nf.connect(ng); ng.connect(audio.sfx);
    o.start(); o2.start(); n.start(); scHumNodes = { o, o2, g, ng, n };
  }
  if (!on && scHumNodes) { const t = c.currentTime; scHumNodes.g.gain.setTargetAtTime(0, t, 0.05); scHumNodes.ng.gain.setTargetAtTime(0, t, 0.05); }
}
const _scq = new Vector3();
let scLodT = 0, scChargeT = 0, scSpeedHTML = '', scBlink = false;
function updateScooters(dt) {
  const b = player.body, s = player.ride;
  // Detailstufen: weiter weg nur Rahmen und Reifen, ganz weit weg gar nicht (jeder Scooter sind sonst 11 Zeichenaufrufe)
  if ((scLodT -= dt) <= 0) {
    scLodT = 0.25;
    for (const q of scooters) {
      const d = q.mesh.position.distanceTo(camera.position), far = d > 90 && q !== s;
      q.mesh.visible = !far; const det = d < 28 || q === s;
      for (const m of q.mesh.userData.detail) m.visible = det;
    }
  }
  if (s) {
    // Sprung ohne Portal (Tür, Neustart, Aufgabe): Scooter bleibt an der alten Stelle
    if (scLast && scLast.distanceTo(b.pos) > 6) { const keep = scLast.clone(); dismountScooter('left'); s.pos.set(keep.x, keep.y - 0.9, keep.z); placeScooter(s); }
    else if (player.dead > 0) dismountScooter('lost');
    else {
      s.pos.set(b.pos.x, b.pos.y - b.half.y, b.pos.z); placeScooter(s);
      const W = s.mesh.userData.wheels; for (const w of W) w.rotation.x = -s.spin;
      W[0].rotation.y = clamp(s.steer || 0, -1, 1) * 0.35;
      scLast = b.pos.clone();
    }
    const v = Math.abs(s.speed || 0); if (v > 0.5) countStat('ride', v * dt);
    // Akku entlädt sich mit dem Fahren (volle Fahrt: gut zwei Minuten)
    if (s.bat > 0) {
      s.bat = Math.max(0, s.bat - dt * (0.003 + 0.013 * v / SC.max) * (s.own ? 0.5 : 1));   // bei Vollgas etwa eine Minute
      if (s.bat < 0.15 && !s.lowWarn) { s.lowWarn = true; toast(L('Battery low – top speed reduced.', 'Akku schwach – Höchstgeschwindigkeit gedrosselt.')); sfx.ui('error'); }
      if (s.bat <= 0 && !s.emptyWarn) { s.emptyWarn = true; scHum(false); toast(L('Battery empty! You can still kick along – or get off, the rental service picks it up and charges it.', 'Akku leer! Mit dem Fuß anschieben geht noch – oder steig ab, der Verleih holt ihn ab und lädt ihn auf.')); }
    }
    if (scHumNodes && audio.ctx && s.bat > 0) {
      const t = audio.ctx.currentTime;
      scHumNodes.o.frequency.setTargetAtTime(70 + v * 26, t, 0.05); scHumNodes.o2.frequency.setTargetAtTime(140 + v * 52, t, 0.05);
      scHumNodes.g.gain.setTargetAtTime(b.onGround ? 0.012 + v * 0.0028 : 0.006, t, 0.08); scHumNodes.ng.gain.setTargetAtTime(b.onGround ? v * 0.006 : 0, t, 0.05);
    }
    const pc = Math.round(s.bat * 100), col = s.bat <= 0 ? '#ff4757' : s.bat < 0.15 ? '#ff9a3d' : s.bat < 0.4 ? '#ffd23f' : '#3ddc84';
    const html = `${Math.round(v * 3.6)}<small>km/h</small><div class="bat"><i><b style="width:${Math.max(0, Math.min(100, pc)) * 0.4}px;background:${col}"></b></i>${pc} %</div>`;
    if (html !== scSpeedHTML) { scSpeedHTML = html; $('speedo').innerHTML = html; }
    $('speedo').classList.remove('hide');
  } else $('speedo').classList.add('hide');
  // Verleih räumt auf: weit weg abgestellte (oder leer gefahrene) Scooter kommen zur Station zurück und laden dort
  scChargeT -= dt; const cdt = scChargeT <= 0 ? 0.5 : 0; if (cdt) scChargeT = 0.5;
  if (state.ownSc && !OWN_SC.s && HOME.doors.length) ownScooterSpawn();
  if (OWN_SC.callT > 0) OWN_SC.callT -= dt;
  ownScooterTick(dt, cdt);
  for (const q of scooters) {
    if (!cdt || q.rider || !q.dock) continue;
    const pd = q.pos.distanceTo(b.pos), atDock = q.pos.distanceTo(q.dock.pos) < 0.6;
    if (atDock) { q.bat = Math.min(1, q.bat + cdt * 0.006); q.lowWarn = q.emptyWarn = false; }
    const empty = q.bat < 0.05 && !atDock && pd > 25;
    q.away = (q.pos.distanceTo(q.dock.pos) > 30 && pd > 40) || empty ? q.away + cdt : 0;
    if (q.away > (empty ? 25 : 90)) { q.away = 0; q.pos.copy(q.dock.pos); q.yaw = q.dock.yaw; q.fallen = 0; placeScooter(q); }
  }
  // Display am Lenker zeigt den Akkustand
  if (cdt) for (const q of scooters) { const m = q.mesh.userData.screenMat, c = q.charging ? ((scBlink = !scBlink) ? 0x3dff7a : 0x0c4a22) : q.bat <= 0 ? 0xff3040 : q.bat < 0.15 ? 0xff9a3d : q.bat < 0.4 ? 0xffd23f : 0x26e6ff; if (m.userData.c !== c) { m.userData.c = c; m.emissive.setHex(c); } }   // lädt: blinkt grün
  // Mitspieler auf Scootern
  for (const r of net.players.values()) {
    if (r.sc != null && r.body) {
      if (!r.scooter) r.scooter = scooterMesh();
      r.scooter.visible = true; r.scooter.position.set(r.body.pos.x, r.body.pos.y - 0.9, r.body.pos.z); r.scooter.rotation.y = r.sc;
      r.scooter.userData.stand.visible = false;
    } else if (r.scooter) r.scooter.visible = false;
  }
}
function netScooter() { if (net.connected) net.sendT = 0; }
// ---------- Eigener E-Scooter „Palmera Glide“: in der Handy-App „Mein Roller“ kaufen (1.500 $) ----------
// Doppelte Reichweite, Farbe frei wählbar, lädt an jeder Roller-Station (dort abstellen = andocken) und zu Hause
// (mit reinnehmen), lässt sich per App herholen
const OWN_SC = { price: 1500, s: null, callT: 0, rate: 0.015, appT: 0 };   // laden: 1,5 % pro Sekunde
const OWN_MAT = new THREE.MeshStandardMaterial({ color: '#ffc72c', roughness: 0.35, metalness: 0.35 });
const OWN_FRAME = SCMAT.frame.clone();
const SC_COLS = [['gold', '#ffc72c', ['Gold', 'Gold']], ['black', '#2a2d34', ['Black', 'Schwarz']], ['white', '#ecebe6', ['White', 'Weiß']], ['silver', '#a9aeb6', ['Silver', 'Silber']],
  ['red', '#d42a32', ['Red', 'Rot']], ['orange', '#ff7f24', ['Orange', 'Orange']], ['pink', '#ff4f9a', ['Pink', 'Pink']], ['violet', '#8657ff', ['Violet', 'Violett']],
  ['blue', '#2e6fe6', ['Blue', 'Blau']], ['turq', '#1fc8d6', ['Turquoise', 'Türkis']], ['green', '#3aa84c', ['Green', 'Grün']], ['olive', '#6b7442', ['Olive', 'Oliv']]];
const ST_NAMES = { valley: ['Valley', 'Valley'], plaza: ['Plaza', 'Plaza'], north: ['North', 'Nord'], west: ['West', 'West'], east: ['East', 'Ost'], nw: ['North-West', 'Nordwest'], ne: ['North-East', 'Nordost'],
  sw: ['South-West', 'Südwest'], se: ['South-East', 'Südost'], south: ['South', 'Süd'], farnw: ['Far North-West', 'Weit Nordwest'], farne: ['Far North-East', 'Weit Nordost'], harbor: ['Harbour', 'Hafen'],
  beach: ['Beach', 'Strand'], sunset: ['Sunset Point', 'Sunset Point'], track: ['Portal track', 'Portal-Übungsplatz'] };
const stName = n => { const t = ST_NAMES[n]; return L(`Scooter station ${t ? t[0] : n}`, `Roller-Station ${t ? t[1] : n}`); };
function ownScooterPaint() {
  const S = state.ownSc || {}, col = k => (SC_COLS.find(q => q[0] === k) || [])[1];
  OWN_MAT.color.set(col(S.ca) || '#ffc72c');
  OWN_FRAME.color.set(col(S.cf) || '#2a2d34');
  const metal = !S.cf || S.cf === 'black' || S.cf === 'silver';   // farbig lackiert statt Metall
  OWN_FRAME.metalness = metal ? 0.65 : 0.25; OWN_FRAME.roughness = metal ? 0.38 : 0.32;
}
const homeKind = () => state.lastHome && HOME.rooms[state.lastHome] ? state.lastHome : state.villa ? 'villa' : state.pent ? 'pent' : 'apt';
function ownHomeSpot() {
  const k = homeKind(), dk = k === 'office' ? 'apt' : k;
  const d = HOME.doors.find(q => q.kind === dk) || HOME.doors[0];
  return (d && freeSpot(d.pos.x, d.pos.z, 0.5, 1.2, 0, 6)) || new Vector3(-15, 0.15, 21.5);
}
function ownScooterSpawn(at) {
  if (OWN_SC.s || !state.ownSc) return OWN_SC.s;
  const P = state.ownSc.pos, pos = at || (P ? new Vector3(P[0], P[1], P[2]) : ownHomeSpot());
  const s = spawnScooter(pos, P ? P[3] : 0, null); s.own = true; s.bat = state.ownSc.bat ?? 1;
  s.mesh.traverse(m => { if (m.isMesh && m.material === SCMAT.accent) m.material = OWN_MAT; else if (m.isMesh && m.material === SCMAT.frame) m.material = OWN_FRAME; });
  ownScooterPaint();
  s.spot.label = () => {
    const S = state.ownSc || {};
    if (S.home && HOME.in) return L(`Take your scooter outside (battery ${Math.round(s.bat * 100)} %)`, `Roller mit rausnehmen (Akku ${Math.round(s.bat * 100)} %)`);
    return L(player.ride ? 'Get off (E)' : 'Ride your own e-scooter (E)', player.ride ? 'Absteigen (E)' : 'Deinen E-Scooter fahren (E)');
  };
  s.spot.onUse = () => { if (state.ownSc?.home && HOME.in) ownTakeOut(); else mountScooter(s); };
  OWN_SC.s = s; return s;
}
function ownScooterSave() { const s = OWN_SC.s; if (!s || !state.ownSc) return; state.ownSc.pos = [+s.pos.x.toFixed(2), +s.pos.y.toFixed(2), +s.pos.z.toFixed(2), +s.yaw.toFixed(2)]; state.ownSc.bat = +s.bat.toFixed(3); }
function nearPlayerSpot() {   // vor dem Spieler, sonst ringsum – aber nie in ihm drin
  const b = player.body.pos;
  for (const r of [1.6, 2.2, 3]) for (let k = 0; k < 12; k++) {
    const a = player.yaw + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 6;
    const p = freeSpot(b.x - Math.sin(a) * r, b.z - Math.cos(a) * r, 0.5, 1.2, player.yaw, 0); if (p) return p;
  }
  return freeSpot(b.x - Math.sin(player.yaw) * 1.6, b.z - Math.cos(player.yaw) * 1.6, 0.5, 1.2, player.yaw, 4);
}
function buyScooter() {
  if (state.ownSc) return;
  if (state.money < OWN_SC.price) { sfx.ui('error'); toast(L(`The Palmera Glide costs $${OWN_SC.price.toLocaleString('en')} – you don't have enough money yet.`, `Der Palmera Glide kostet ${OWN_SC.price.toLocaleString('de')} $ – so viel Geld hast du noch nicht.`)); return; }
  addMoney(-OWN_SC.price); state.ownSc = { bat: 1 };
  const p = !HOME.in && !player.car ? nearPlayerSpot() : null; ownScooterSpawn(p || ownHomeSpot()); ownScooterSave(); saveProgress(); sfx.cash();
  toast(p ? L('Your own e-scooter is right in front of you. Have fun!', 'Dein eigener E-Scooter steht direkt vor dir. Viel Spaß!') : L('Your own e-scooter is waiting at your front door.', 'Dein eigener E-Scooter wartet vor deiner Haustür.'));
}
function callScooter() {
  const s = OWN_SC.s; if (!s) return;
  if (s.rider) { toast(L('You\'re already riding it.', 'Du fährst ja schon drauf.')); return; }
  if (HOME.in || player.car) { toast(L('Go outside first.', 'Geh erst nach draußen.')); return; }
  if (OWN_SC.callT > 0) { toast(L(`It's on its way – ${Math.ceil(OWN_SC.callT)} s.`, `Er ist unterwegs – noch ${Math.ceil(OWN_SC.callT)} s.`)); return; }
  const p = nearPlayerSpot(); if (!p) { sfx.ui('error'); toast(L('No room here for the scooter.', 'Hier ist kein Platz für den Roller.')); return; }
  s.pos.copy(p); s.yaw = player.yaw; s.fallen = 0; s.mesh.visible = true; placeScooter(s); state.ownSc.home = state.ownSc.st = null;
  OWN_SC.callT = 20; ownScooterSave(); saveProgress(); sfx.ui('confirm');
  toast(L('Your scooter rolled over to you.', 'Dein Roller ist zu dir gerollt.'));
}
// An einer Station abgestellt: in den Ladeplatz neben der Reihe (auf der Seite ohne Schildmast) und laden
function ownDock(s, say) {
  const S = state.ownSc; if (!S) return null;
  const st = stations.find(q => q.pos.distanceTo(s.pos) < 5 && Math.abs(q.pos.y - s.pos.y) < 1.5); if (!st) { S.st = null; return null; }
  const side = new Vector3(Math.cos(st.yaw), 0, -Math.sin(st.yaw)), n = st.list.length;
  s.pos.copy(st.pos).addScaledVector(side, -((n - 1) / 2 + 1) * 0.75); s.yaw = st.yaw; s.fallen = 0; placeScooter(s);
  S.st = st.name; S.home = null;
  if (say) toast(s.bat >= 0.995 ? L(`Parked at ${stName(st.name)} – the battery is full.`, `An der ${stName(st.name)} abgestellt – der Akku ist voll.`)
    : L(`Plugged in at ${stName(st.name)} – charging (${Math.round(s.bat * 100)} %). The app shows when it's full; just get back on to pick it up.`, `An der ${stName(st.name)} angesteckt – lädt (${Math.round(s.bat * 100)} %). Die App zeigt, wann er voll ist; zum Abholen einfach wieder aufsteigen.`));
  return st;
}
// Mit nach Hause nehmen: steht er (nicht gefahren) bis 6 m entfernt, kommt er beim Reingehen mit und lädt drinnen
function ownScooterNear() { const s = OWN_SC.s, S = state.ownSc; return !!(s && S && !s.rider && !S.home && s.pos.distanceTo(player.body.pos) < 6); }
function ownScooterIn(kind) {
  const s = OWN_SC.s, S = state.ownSc, R = HOME.rooms[kind]; if (!s || !S || !R) return;
  const D = R.S.door; let p = null;
  for (const r of [1.4, 1.9, 2.5]) { for (let k = 0; k < 8 && !p; k++) { const a = k / 8 * Math.PI * 2; p = freeSpot(D.x + Math.cos(a) * r, D.z + Math.sin(a) * r, 0.5, 1.2, 0, 0, -1, 0, 1.6); if (p && p.y > 0.12) p = null; } if (p) break; }   // nur auf dem Fußboden (nicht aufs Sofa)
  if (!p) return;
  s.pos.copy(p); s.yaw = Math.atan2(p.x - D.x, p.z - D.z) + Math.PI / 2; s.fallen = 0; placeScooter(s);
  S.home = kind; S.st = null; ownScooterSave(); saveProgress();
  toast(L('You took your scooter inside – it\'s charging here. To ride again: E at the scooter takes it outside with you.', 'Roller mit reingenommen – er lädt hier. Zum Weiterfahren: E am Roller nimmt ihn mit raus.'));
}
function ownTakeOut() { const R = HOME.in; if (!R) return; leaveHome(() => ownScooterOut(R)); }
function ownScooterOut(R) {
  const s = OWN_SC.s, S = state.ownSc; if (!s || !S) return;
  const p = nearPlayerSpot() || freeSpot(R.out.pos.x, R.out.pos.z, 0.5, 1.2, 0, 5);
  if (p) { s.pos.copy(p); s.yaw = player.yaw; s.fallen = 0; placeScooter(s); }
  S.home = null; ownScooterSave(); saveProgress();
}
// Laden und App aktuell halten
function ownScooterTick(dt, cdt) {
  const q = OWN_SC.s, S = state.ownSc; if (!q || !S) return;
  if (S.st) { const st = stations.find(x => x.name === S.st); if (q.rider || !st || st.pos.distanceTo(q.pos) > 3) S.st = null; }   // abgeholt
  if (S.home && (q.rider || q.pos.x < 500)) S.home = null;
  const was = q.charging; q.charging = !q.rider && q.bat < 1 && !!(S.st || S.home || HOME.doors.some(d => d.pos.distanceTo(q.pos) < 8));
  if (cdt && q.charging) {
    q.bat = Math.min(1, q.bat + cdt * OWN_SC.rate); q.lowWarn = q.emptyWarn = false;
    if (q.bat >= 1) { q.charging = false; ownScooterSave(); if (S.st || S.home) toast(S.st ? L(`Your scooter is fully charged – pick it up at ${stName(S.st)}.`, `Dein Roller ist voll geladen – abholen an der ${stName(S.st)}.`) : L('Your scooter is fully charged.', 'Dein Roller ist voll geladen.')); }
  }
  if (was && !q.charging) ownScooterSave();
  if (PHONE.hand && PHONE.view === 'myscoot' && (OWN_SC.appT -= dt) <= 0) { OWN_SC.appT = 1; ownAppRefresh(); }
}
function ownWhere() {
  const q = OWN_SC.s, S = state.ownSc || {}; if (!q) return '–';
  if (q.rider) return L('under you', 'unter dir');
  if (S.home) return S.home === HOME.in?.key || (HOME.in && HOME.rooms[S.home] === HOME.in) ? L('here, inside', 'hier drinnen') : L('at home', 'zu Hause');
  const d = `${Math.round(q.pos.distanceTo(player.body.pos))} m`;
  return S.st ? `${stName(S.st)} · ${d}` : d;
}
function ownFullIn() {
  const q = OWN_SC.s; if (!q) return '';
  if (q.bat >= 0.995) return L('full', 'voll');
  if (!q.charging) return L('not charging', 'lädt nicht');
  const t = (1 - q.bat) / OWN_SC.rate; return L(`full in ${t < 60 ? Math.ceil(t) + ' s' : Math.ceil(t / 60) + ' min'}`, `voll in ${t < 60 ? Math.ceil(t) + ' s' : Math.ceil(t / 60) + ' min'}`);
}
function ownAppRefresh() {
  const el = $('phApp'), q = OWN_SC.s; if (!el || !q) return;
  const set = (k, v) => { const e = el.querySelector(`[data-sc="${k}"]`); if (e && e.textContent !== v) e.textContent = v; };
  set('bat', `${Math.round(q.bat * 100)} %${q.charging ? ' ⚡' : ''}`); set('where', ownWhere()); set('full', ownFullIn());
  if (OWN_SC.showPos) ownMapDraw(el.querySelector('[data-sc="map"]'));
}
// Wo steht er? Straße, Station, zu Hause oder Valley – für die App (Position) und die Karte darin
function ownPlace() {
  const q = OWN_SC.s, S = state.ownSc || {}; if (!q) return '–';
  if (q.rider) return L('under you', 'unter dir');
  if (S.home) { const R = HOME.rooms[S.home]; return L(`at home (${R ? R.name : ''})`, `zu Hause (${R ? R.name : ''})`); }
  if (S.st) return stName(S.st);
  const p = q.pos;
  if (VAL.h && inValley(p)) { const v = valleyStreet(p.x, p.z); return v ? `Palmera Valley, ${v}` : 'Palmera Valley'; }
  const on = streetAt(p.x, p.z, 1, 0); if (on) return on;
  let best = null;   // sonst: an welcher Straße in der Nähe
  for (let i = 0; i < ROADS.length; i++) for (const [d, name] of [[Math.abs(p.x - ROADS[i]), STREET_NS[i]], [Math.abs(p.z - ROADS[i]), STREET_EW[i]]]) if (!best || d < best[0]) best = [d, name];
  return best && best[0] < 40 ? L(`near ${best[1]}`, `nahe ${best[1]}`) : L('off the streets', 'abseits der Straßen');
}
function ownMapDraw(cv) {
  const q = OWN_SC.s, S = state.ownSc || {}; if (!cv || !q) return;
  const g = cv.getContext('2d'), w = cv.width, h = cv.height, R = S.home && HOME.rooms[S.home], c = R ? R.out.pos : q.pos, z = 1.6;
  g.fillStyle = '#20232b'; g.fillRect(0, 0, w, h);
  g.save(); g.translate(w / 2, h / 2); g.scale(z, z); g.translate(-(c.x - MAP_X0) * MAP_S, -(c.z - MAP_Z0) * MAP_S); g.drawImage(mapImg, 0, 0);
  const me = player.body.pos, mx = (me.x - MAP_X0) * MAP_S, my = (me.z - MAP_Z0) * MAP_S;
  if (!HOME.in) drawBlip(g, mx, my, { kind: 'player', col: '#ffffff', yaw: player.yaw }, 1.1 / z);
  drawBlip(g, (c.x - MAP_X0) * MAP_S, (c.z - MAP_Z0) * MAP_S, { kind: 'scooter', col: '#ffc72c' }, 1.5 / z);
  g.restore();
  g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, h - 44, w, 44); g.fillStyle = '#fff'; g.font = '600 24px system-ui, Arial'; g.textBaseline = 'middle';
  g.fillText(ownPlace(), 14, h - 22, w - 28);
}
function ownScooterRoute() {
  const S = state.ownSc || {}, q = OWN_SC.s; if (!q) return;
  if (S.home) { const R = HOME.rooms[S.home]; if (R) PHONE.dest = { pos: R.out.pos.clone(), label: L('My scooter (at home)', 'Mein Roller (zu Hause)') }; }
  else PHONE.dest = { pos: q.pos.clone(), label: S.st ? stName(S.st) : L('My scooter', 'Mein Roller') };
  phoneOpen('navi');
}
// Karte
BLIP_HOOKS.push(Lst => { if (OWN_SC.s && !OWN_SC.s.rider && !state.ownSc?.home) Lst.push({ p: OWN_SC.s.pos, kind: 'scooter', col: '#ffc72c' }); });
BLIP_HOOKS.push(Lst => {
  for (const st of stations) Lst.push({ p: st.pos, kind: 'scooter', col: '#ff9a3d' });
  const mine = scooters.find(q => !q.rider && !q.dock?.pos.equals(q.pos) && q.pos.distanceTo(q.dock ? q.dock.pos : q.pos) > 3 && q.lastMine);
  if (mine) Lst.push({ p: mine.pos, kind: 'scooter', col: '#ffd9a8' });
});
