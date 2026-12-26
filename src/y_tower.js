// ---------- Palmera Tower: der höchste Turm der Stadt, am Ostende des Strands ----------
// Aufzug unten am Eingang, Aussichtsplattform auf 100 m mit zwei Ferngläsern. Das Fernglas zeigt die Sonnenmünzen
// als goldene Lichtsäulen über den Dächern (5 Minuten lang) und trägt sie dauerhaft auf der Karte ein.
const TOWER = { x: 146, z: 140, deck: 100, beams: [], beamT: 0, lights: [], cabin: null, t: 0 };
const towerR = y => 4.6 - (y - 7.5) / 92.5 * 1.6;   // Schaftradius (verjüngt sich nach oben)
function buildTower() {
  const X = TOWER.x, Z = TOWER.z, D = TOWER.deck, WHITE = '#efe9df', STEEL = '#c9ced4', SKY = '#8fe3ff';
  // Palmen und Büsche auf dem Vorplatz weg
  const inside = (x, z) => x > X - 11 && x < X + 11 && z > Z - 11 && z < Z + 11;
  for (let i = palmList.length - 1; i >= 0; i--) { const [x, , z] = palmList[i]; if (inside(x, z)) { palmList.splice(i, 1); for (const b of queryBoxes(x - 0.3, z - 0.3, x + 0.3, z + 0.3)) if (Math.abs(b.min.x - (x - 0.25)) < 1e-3 && Math.abs(b.min.z - (z - 0.25)) < 1e-3) b.off = true; } }
  for (let i = bushList.length - 1; i >= 0; i--) if (inside(bushList[i][0], bushList[i][2])) bushList.splice(i, 1);
  // Vorplatz
  addBox(X - 10, 0.15, Z - 9, X + 9, 0.19, Z + 9, 'pavers', { solid: false });
  addBox(X - 10, 0.12, Z - 9, X + 9, 0.19, Z + 9, null, { visible: false });
  // Sockel mit Eingang (Aufzugtür im Westen, zur Straße)
  addBox(X - 6, 0.19, Z - 6, X + 6, 7.5, Z + 6, 'plain', { col: WHITE });
  addBox(X - 6.2, 7.5, Z - 6.2, X + 6.2, 7.9, Z + 6.2, 'metal', { col: '#8d9298' });
  addBox(X - 6.05, 1.0, Z - 5.2, X - 6.0, 6.6, Z - 2.0, 'glass', { solid: false });
  addBox(X - 6.05, 1.0, Z + 2.0, X - 6.0, 6.6, Z + 5.2, 'glass', { solid: false });
  addBox(X - 6.07, 0.19, Z - 1.25, X - 6.0, 3.2, Z + 1.25, 'metal', { col: '#b9c1ca', solid: false });
  addBox(X - 6.09, 0.19, Z - 0.02, X - 6.06, 3.2, Z + 0.02, 'metal', { col: '#5a636d', solid: false });
  addBox(X - 6.09, 3.2, Z - 1.4, X - 6.04, 3.32, Z + 1.4, 'glow', { col: SKY, solid: false });
  addBox(X - 8.6, 4.15, Z - 2.8, X - 6.0, 4.4, Z + 2.8, 'metal', { col: '#e8e4de', solid: false });   // Vordach
  addSign(textTex('PALMERA TOWER', { w: 1024, h: 160, size: 112, color: '#fff', glow: '#3fd0ff' }), X - 6.1, 5.55, Z, 7.2, 1.12, -Math.PI / 2);
  addSign(textTex('▲ 100 m', { w: 512, h: 128, size: 80, color: '#fff', glow: '#ffc93c' }), X - 6.1, 3.75, Z + 2.9, 1.6, 0.4, -Math.PI / 2);
  // Schaft: verjüngter Betonzylinder mit Ringen und einem leuchtenden Aufzugsband
  { const g = new THREE.CylinderGeometry(towerR(D), towerR(7.5), D - 7.5, 24, 1, false), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 6, uv.getY(i) * 22);
    addGeo('plain', g, M4(X, (D + 7.5) / 2, Z), WHITE); }
  addBox(X - 3.6, 7.9, Z - 3.6, X + 3.6, D, Z + 3.6, null, { visible: false });
  for (let y = 18; y < D - 6; y += 10) addGeo('metal', new THREE.CylinderGeometry(towerR(y) + 0.09, towerR(y) + 0.09, 0.35, 24), M4(X, y, Z), '#9aa1a8');
  { const tilt = -Math.atan(1.6 / 92.5); addGeo('glow', new THREE.BoxGeometry(0.1, D - 7.5, 1.3), M4(X - towerR((D + 7.5) / 2) - 0.02, (D + 7.5) / 2, Z, 0, 1, 1, 1, 0, tilt), SKY); }
  // Aufzugkabine fährt außen am Band auf und ab (nur Optik)
  { const cab = new THREE.Group(), gl = new THREE.MeshStandardMaterial({ color: '#cfefff', roughness: 0.1, metalness: 0.3, transparent: true, opacity: 0.55 }), fr = new THREE.MeshStandardMaterial({ color: '#d9dde2', roughness: 0.4, metalness: 0.8 });
    const glass = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.3, 1.5), gl), top = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.18, 1.6), fr), bot = top.clone();
    top.position.y = 1.2; bot.position.y = -1.2; cab.add(glass, top, bot);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 1.2), new THREE.MeshBasicMaterial({ color: '#fff2c4' })); lamp.position.y = 1.08; cab.add(lamp);
    scene.add(cab); TOWER.cabin = cab; }
  // Kanzel unter der Plattform: Fensterband mit Licht dahinter, darunter ein umgedrehter Pyramidenstumpf
  addGeo('plain', new THREE.CylinderGeometry(8.6 / Math.SQRT1_2, 3.6 / Math.SQRT1_2, 5, 4, 1), M4(X, 92.1, Z, Math.PI / 4), WHITE);
  addBox(X - 5.2, 89.6, Z - 5.2, X + 5.2, 94.6, Z + 5.2, null, { visible: false });
  addBox(X - 8.3, 94.6, Z - 8.3, X + 8.3, 99.4, Z + 8.3, 'glow', { col: '#ffd59a', solid: false });
  addBox(X - 8.6, 94.6, Z - 8.6, X + 8.6, 99.4, Z + 8.6, 'glass', { solid: false });
  addBox(X - 8.6, 94.6, Z - 8.6, X + 8.6, 99.4, Z + 8.6, null, { visible: false });
  for (let k = -4; k <= 4; k++) { const u = k * 2.1; for (const [x0, z0, x1, z1] of [[u - 0.06, -8.66, u + 0.06, -8.6], [u - 0.06, 8.6, u + 0.06, 8.66], [-8.66, u - 0.06, -8.6, u + 0.06], [8.6, u - 0.06, 8.66, u + 0.06]]) addBox(X + x0, 94.6, Z + z0, X + x1, 99.4, Z + z1, 'metal', { col: '#7c848d', solid: false }); }
  { const t = textTex('PALMERA TOWER', { w: 1024, h: 160, size: 112, color: '#fff', glow: '#ffb020' });
    for (const [dx, dz, ry] of [[0, -8.72, Math.PI], [0, 8.72, 0], [-8.72, 0, -Math.PI / 2], [8.72, 0, Math.PI / 2]]) addSign(t, X + dx, 97.6, Z + dz, 11, 1.7, ry); }
  // Plattform (Holzboden), Kern mit Aufzugtür, Glasgeländer, Dach
  addBox(X - 8.9, 99.4, Z - 8.9, X + 8.9, D, Z + 8.9, 'concrete', { col: '#ddd7cd', top: 'wood' });
  addBox(X - 3.1, D, Z - 3.1, X + 3.1, 105.2, Z + 3.1, 'plain', { col: WHITE });
  addBox(X - 3.17, D, Z - 1.1, X - 3.1, D + 2.9, Z + 1.1, 'metal', { col: '#b9c1ca', solid: false });
  addBox(X - 3.19, D, Z - 0.02, X - 3.16, D + 2.9, Z + 0.02, 'metal', { col: '#5a636d', solid: false });
  addBox(X - 3.19, D + 2.9, Z - 1.25, X - 3.14, D + 3.02, Z + 1.25, 'glow', { col: SKY, solid: false });
  // Glasgeländer als eigenes, leicht durchsichtiges Netz (das Stadt-Glas zeigt dahinter keine Lichtsäulen)
  const railMat = new THREE.MeshStandardMaterial({ color: '#cfeeff', transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.2, depthWrite: false });
  for (const [x0, z0, x1, z1] of [[-8.6, -8.6, 8.6, -8.54], [-8.6, 8.54, 8.6, 8.6], [-8.6, -8.54, -8.54, 8.54], [8.54, -8.54, 8.6, 8.54]]) {
    addBox(X + x0, D, Z + z0, X + x1, D + 1.15, Z + z1, null, { visible: false });
    { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 1.15, z1 - z0), railMat); m.position.set(X + (x0 + x1) / 2, D + 0.575, Z + (z0 + z1) / 2); m.renderOrder = 3; scene.add(m); }
    addBox(X + x0 - 0.03, D + 1.15, Z + z0 - 0.03, X + x1 + 0.03, D + 1.22, Z + z1 + 0.03, 'metal', { col: STEEL, solid: false });
    addBox(X + x0 - 0.3, D + 1.15, Z + z0 - 0.3, X + x1 + 0.3, 105.2, Z + z1 + 0.3, null, { visible: false });   // unsichtbare Wand: niemand fällt runter
  }
  for (let k = -4; k <= 4; k++) { const u = k * 2.1; for (const [x, z] of [[u, -8.57], [u, 8.57], [-8.57, u], [8.57, u]]) addGeo('metal', new THREE.BoxGeometry(0.07, 1.15, 0.07), M4(X + x, D + 0.575, Z + z), STEEL); }
  addBox(X - 7.4, 105.2, Z - 7.4, X + 7.4, 105.6, Z + 7.4, 'metal', { col: '#e8e4de' });
  addBox(X - 7.45, 105.0, Z - 7.45, X + 7.45, 105.2, Z + 7.45, 'glow', { col: '#fff1d0', solid: false });
  // Spitze mit Flugwarnlichtern
  addGeo('metal', new THREE.CylinderGeometry(0.12, 0.55, 28, 12), M4(X, 119.6, Z), STEEL);
  for (const y of [112, 120, 127]) addGeo('metal', new THREE.CylinderGeometry(0.7 - (y - 105) * 0.018, 0.7 - (y - 105) * 0.018, 0.12, 12), M4(X, y, Z), '#9aa1a8');
  { const red = new THREE.MeshBasicMaterial({ color: '#ff2a2a', fog: false, toneMapped: false }), s = new THREE.SphereGeometry(0.32, 12, 8);
    for (const [x, y, z, r] of [[0, 133.9, 0, 1.6], [-7.3, 105.85, -7.3, 1], [7.3, 105.85, -7.3, 1], [-7.3, 105.85, 7.3, 1], [7.3, 105.85, 7.3, 1], [-towerR(55) - 0.2, 55, 0, 1], [towerR(55) + 0.2, 55, 0, 1]]) {
      const m = new THREE.Mesh(s, red); m.position.set(X + x, y, Z + z); m.scale.setScalar(r); scene.add(m); TOWER.lights.push(m);
    } }
  // Ferngläser
  for (const [bx, bz, yaw] of [[X - 7.75, Z + 3.2, Math.PI / 2], [X - 3.2, Z - 7.75, 0]]) {
    const Y = '#f0b429';
    addGeo('metal', new THREE.CylinderGeometry(0.09, 0.16, 0.86, 10), M4(bx, D + 0.43, bz), '#5a636d');
    addGeo('metal', new THREE.BoxGeometry(0.42, 0.24, 0.3), M4(bx, D + 0.98, bz, yaw), Y);
    for (const s of [-0.12, 0.12]) { const ox = Math.cos(yaw) * s, oz = -Math.sin(yaw) * s, fx = -Math.sin(yaw) * 0.22, fz = -Math.cos(yaw) * 0.22;
      addGeo('metal', new THREE.CylinderGeometry(0.065, 0.085, 0.26, 12), M4(bx + ox + fx, D + 1.0, bz + oz + fz, yaw, 1, 1, 1, Math.PI / 2), '#2c3138'); }
    addBox(bx - 0.22, D, bz - 0.22, bx + 0.22, D + 1.1, bz + 0.22, null, { visible: false });
    switches.push({ enabled: true, pos: new Vector3(bx, D + 1.15, bz), label: ['Binoculars: look for sun coins', 'Fernglas: nach Sonnenmünzen Ausschau halten'], onUse: () => towerScope(yaw, bx, bz), btnMat: { emissive: new Color() } });
  }
  // Aufzug: unten am Eingang, oben am Kern
  switches.push({ enabled: true, pos: new Vector3(X - 6.4, 1.6, Z), label: ['Elevator up to the observation deck', 'Aufzug hoch zur Aussichtsplattform'], onUse: () => towerRide(true), btnMat: { emissive: new Color() } });
  switches.push({ enabled: true, pos: new Vector3(X - 3.5, D + 1.5, Z), label: ['Elevator down', 'Aufzug nach unten'], onUse: () => towerRide(false), btnMat: { emissive: new Color() } });
  // Lichtsäulen über den Sonnenmünzen (vom Fernglas eingeschaltet)
  // hoch genug, dass man sie von der Plattform aus auch über dem Horizont sieht (unten verdeckt der Boden der Plattform die Dächer)
  const bg = new THREE.CylinderGeometry(0.9, 0.9, 140, 14, 14, true); bg.translate(0, 70, 0);
  { const p = bg.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const y = p.getY(i), f = y < 95 ? 1 : Math.pow(Math.max(0, 1 - (y - 95) / 45), 1.2); c.push(1, 1, 1, f); } bg.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); }
  const bm = new THREE.MeshBasicMaterial({ color: '#ffb81f', vertexColors: true, transparent: true, opacity: 0.7, depthWrite: false, fog: false, side: THREE.DoubleSide, toneMapped: false });
  const om = new THREE.MeshBasicMaterial({ color: '#ffd24a', fog: false, toneMapped: false }), og = new THREE.SphereGeometry(0.9, 14, 10);
  for (const c of SECRETS.coins) {
    const m = new THREE.Mesh(bg, bm); m.position.copy(c.pos); m.position.y -= 0.6; m.visible = false; m.frustumCulled = false;
    const orb = new THREE.Mesh(og, om); orb.position.y = 6; m.add(orb);   // leuchtende Kugel über dem Dach, von weitem gut zu sehen
    scene.add(m); TOWER.beams.push([m, c]);
  }
  TOWER.beamMat = bm; TOWER.orbs = og;
  BLIP_HOOKS.push(L0 => {
    L0.push({ p: new Vector3(X, 0, Z), kind: 'tower', col: '#8fe3ff' });
    if (state.coinSpy) { const got = state.coins || []; for (const c of SECRETS.coins) if (!got.includes(c.id)) L0.push({ p: c.pos, kind: 'coin', col: '#ffc93c' }); }
  });
}
function towerRide(up) {
  if (player.ride || player.car) { toast(L('Get off first.', 'Erst absteigen.')); return; }
  sfx.button(); sfx.door(player.body.pos);
  fadeTo(() => {
    dropCrate();
    const X = TOWER.x, Z = TOWER.z;
    if (up) player.body.pos.set(X - 4.4, TOWER.deck + 0.9, Z); else player.body.pos.set(X - 7.6, 0.2 + 0.9, Z);
    player.body.vel.set(0, 0, 0); player.yaw = Math.PI / 2; player.pitch = up ? -0.05 : 0;
    sfx.ui('select');
    if (up) {
      showBanner('PALMERA TOWER', L('100 m – the tallest tower in Rift City', '100 m – der höchste Turm in Rift City'), 3.2);
      if (!state.towerUp) { state.towerUp = true; saveProgress(); sunny.queue = { line: SUNNY_LINES.tower[0], t: 3.4 }; }
    }
  });
}
function towerScope(yaw, bx, bz) {
  player.yaw = yaw; player.pitch = -0.1; if (settings.third) setThird(false, true);
  player.body.pos.x = bx + Math.sin(yaw) * 0.85; player.body.pos.z = bz + Math.cos(yaw) * 0.85; player.body.vel.set(0, 0, 0);
  ZOOM.level = 2.6; zoomInd(); TOWER.scope = [bx, bz];
  TOWER.beamT = 300;
  const first = !state.coinSpy; state.coinSpy = true; saveProgress();
  const left = SECRETS.coins.filter(c => !(state.coins || []).includes(c.id)).length;
  sfx.ui('select');
  if (!left) { toast(L('All sun coins found. Great view anyway!', 'Alle Sonnenmünzen gefunden. Schöne Aussicht trotzdem!')); return; }
  toast(L(`${left} sun coins now glow on the rooftops (golden beams, also on your map). Mouse wheel: zoom.`, `${left} Sonnenmünzen leuchten jetzt auf den Dächern (goldene Lichtsäulen, auch auf deiner Karte). Mausrad: zoomen.`));
  if (first) sunny.queue = { line: SUNNY_LINES.tower[1], t: 2.5 };
}
function updateTower(dt) {
  const T = TOWER; T.t += dt;
  // Warnlichter blinken
  const on = (T.t % 1.6) < 0.5; for (const m of T.lights) m.visible = on;
  // Kabine: rauf, kurz oben warten, runter
  if (T.cabin) { const ph = (T.t % 70) / 70, k = ph < 0.42 ? ph / 0.42 : ph < 0.5 ? 1 : ph < 0.92 ? 1 - (ph - 0.5) / 0.42 : 0, e = k * k * (3 - 2 * k), y = 9.4 + e * 83;
    T.cabin.position.set(T.x - towerR(y) - 0.62, y, T.z); }
  // Lichtsäulen
  if (T.beamT > 0) T.beamT -= dt;
  const vis = T.beamT > 0;
  for (const [m, c] of T.beams) m.visible = vis && c.mesh.visible;
  if (vis) { T.beamMat.opacity = (0.55 + 0.15 * Math.sin(T.t * 2.4)) * Math.min(1, T.beamT / 20); for (const [m] of T.beams) m.children[0].position.y = 6 + Math.sin(T.t * 2 + m.position.x) * 0.5; }
  // Fernglas verlassen: Zoom zurück
  if (T.scope && (Math.hypot(player.body.pos.x - T.scope[0], player.body.pos.z - T.scope[1]) > 1.8 || mode !== 'play')) { T.scope = null; ZOOM.level = 1; zoomInd(); }
  const so = !!T.scope && ZOOM.level > 1 && !settings.third; if (so !== !!T.scopeOn) { T.scopeOn = so; $('scopeOv').classList.toggle('on', so); }
  // weiter oben: weniger Dunst, damit man die ganze Stadt sieht
  const h = clamp((camera.position.y - 30) / 65, 0, 1), k = h * h * (3 - 2 * h);
  scene.fog.near = 110 + 330 * k; scene.fog.far = 520 + 980 * k;
}
