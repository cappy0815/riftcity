
// ===================================================================
// Teil M: Zuhause – kleine Wohnung gegenüber vom Platz (gratis) und ein
// Penthouse mit Meerblick zum Kaufen. Drinnen: Kleiderschrank mit Spiegel,
// Fotowand (Fotoalbum), Trophäenregal, Radio und ein Bett, das zwischen
// Abendsonne und Neon-Nacht umschaltet. Die Räume liegen wie in GTA
// abseits der Stadt; der Blick aus dem Fenster ist ein echtes Bild der Stadt.
// ===================================================================
const PENT_PRICE = 25000;
const HOME = { doors: [], rooms: {}, in: null, mirrors: [], pools: null, stars: null, nightK: 0 };
const _hm = new Matrix4();
function hb() {   // eigene Puffer für die Innenräume (Wände und Decke halten die Sonne ab, sie scheint nur durchs Fenster)
  const B = {};
  return {
    add(k, geo, m, col) { mergeInto(B[k] || (B[k] = newBuf()), geo, m, col); },
    part(k, geo, base, x, y, z, col, ry = 0, rx = 0, rz = 0) { this.add(k, geo, base.clone().multiply(M4(x, y, z, ry, 1, 1, 1, rx, rz)), col); },
    finish() { const g = new THREE.Group(); for (const [k, b] of Object.entries(B)) if (b.n) { const m = new THREE.Mesh(bufToGeo(b), MATERIALS[k]); m.castShadow = k !== 'glow'; m.receiveShadow = true; g.add(m); } scene.add(g); return g; }
  };
}
const uvS = (geo, su, sv) => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); return geo; };
const rb = (w, h, d, r = 0.03) => roundedBoxGeo(w, h, d, Math.min(r, w / 2.2, h / 2.2, d / 2.2), 1);
// Kollision für ein Möbelstück (Breite w entlang x, Tiefe d entlang z, gedreht um ry = 0/±90°/180°)
function solid(x, z, w, d, h, ry = 0) { const s = Math.abs(Math.sin(ry)) > 0.5, hx = (s ? d : w) / 2, hz = (s ? w : d) / 2; addBox(x - hx, 0, z - hz, x + hx, h, z + hz, null, { visible: false, tag: 'home' }); }

// ---------- Möbel ----------
function fBed(H, x, z, ry, duvet) {
  const b = M4(x, 0, z, ry);
  H.part('wood', rb(1.78, 0.3, 2.16, 0.04), b, 0, 0.17, 0, '#8a6544');
  H.part('plain', rb(1.66, 0.24, 2.02, 0.08), b, 0, 0.42, 0.02, '#f4f1ec');
  H.part('cloth', rb(1.72, 0.12, 1.42, 0.06), b, 0, 0.55, 0.32, duvet);
  H.part('cloth', rb(1.72, 0.04, 0.3, 0.02), b, 0, 0.6, -0.32, '#f4f1ec');
  for (const px of [-0.42, 0.42]) H.part('plain', rb(0.62, 0.14, 0.38, 0.07), b, px, 0.6, -0.78, '#fbfaf7');
  H.part('cloth', rb(1.9, 1.05, 0.12, 0.05), b, 0, 0.72, -1.1, '#5c6f8a');
  for (const sx of [-1.25, 1.25]) {   // Nachttische mit Lampe
    H.part('wood', rb(0.5, 0.5, 0.42, 0.03), b, sx, 0.25, -0.86, '#a37a55');
    H.part('metal', new THREE.CylinderGeometry(0.02, 0.06, 0.32, 10), b, sx, 0.66, -0.9, '#c9a24a');
    H.part('glow', new THREE.CylinderGeometry(0.11, 0.15, 0.18, 16), b, sx, 0.88, -0.9, '#ffe2b0');
  }
  solid(x, z, 1.8, 2.3, 0.6, ry);
}
function fWardrobe(H, x, z, ry, col = '#efe9df') {
  const b = M4(x, 0, z, ry);
  H.part('wood', rb(1.8, 2.3, 0.62, 0.02), b, 0, 1.15, 0, col);
  for (const dx of [-0.45, 0.45]) { H.part('wood', rb(0.86, 2.18, 0.02, 0.01), b, dx, 1.15, 0.315, col); H.part('metal', rb(0.025, 0.3, 0.04, 0.01), b, dx + (dx < 0 ? 0.36 : -0.36), 1.15, 0.34, '#c8ccd2'); }
  solid(x, z, 1.8, 0.62, 2.3, ry);
}
function fSofa(H, x, z, ry, col, w = 2.3) {
  const b = M4(x, 0, z, ry);
  H.part('cloth', rb(w, 0.42, 0.95, 0.1), b, 0, 0.24, 0, col);
  H.part('cloth', rb(w, 0.5, 0.24, 0.1), b, 0, 0.62, -0.38, col);
  for (const sx of [-1, 1]) H.part('cloth', rb(0.22, 0.6, 0.95, 0.09), b, sx * (w / 2 - 0.08), 0.32, 0, col);
  for (const sx of [-0.5, 0.5]) H.part('cloth', rb(0.5, 0.14, 0.7, 0.07), b, sx * (w / 2 - 0.3) * 1.3, 0.5, 0.05, col);
  H.part('cloth', rb(0.4, 0.36, 0.12, 0.06), b, -w / 2 + 0.45, 0.68, -0.22, '#ffc93c');
  solid(x, z, w, 0.95, 0.5, ry);
}
function fTable(H, x, z, w, d, h, top, legs = '#2b2d33') {
  const b = M4(x, 0, z);
  H.part('wood', rb(w, 0.05, d, 0.02), b, 0, h, 0, top);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) H.part('metal', new THREE.CylinderGeometry(0.025, 0.025, h, 8), b, sx * (w / 2 - 0.08), h / 2, sz * (d / 2 - 0.08), legs);
  solid(x, z, w, d, h);
}
function fKitchen(H, x, z, ry, len, top = '#e9e6e1', front = '#4a6b7a') {
  const b = M4(x, 0, z, ry);
  H.part('plain', rb(len, 0.86, 0.62, 0.02), b, 0, 0.43, 0, front);
  H.part('marble', rb(len + 0.04, 0.05, 0.66, 0.01), b, 0, 0.885, 0.01, top);
  for (let i = 0; i < Math.floor(len / 0.6); i++) H.part('metal', rb(0.3, 0.02, 0.02, 0.008), b, -len / 2 + 0.3 + i * 0.6, 0.78, 0.32, '#c8ccd2');
  H.part('metal', rb(0.5, 0.02, 0.4, 0.01), b, len / 2 - 0.6, 0.915, 0, '#9aa0a6');                       // Spüle
  H.part('metal', new THREE.TorusGeometry(0.1, 0.012, 6, 12, Math.PI), b, len / 2 - 0.6, 1.0, -0.2, '#c8ccd2');
  H.part('plain', rb(0.6, 0.015, 0.55, 0.01), b, -len / 2 + 0.6, 0.915, 0, '#1a1b1e');                    // Kochfeld
  H.part('plain', rb(len, 0.7, 0.36, 0.02), b, 0, 1.95, -0.13, front);                                    // Hängeschränke
  H.part('plain', rb(0.7, 1.95, 0.66, 0.02), b, -len / 2 - 0.36, 0.98, 0, '#d9dde2');                       // Kühlschrank
  H.part('metal', rb(0.02, 0.6, 0.03, 0.01), b, -len / 2 - 0.1, 1.2, 0.34, '#c8ccd2');
  for (let k = 0; k < 3; k++) H.part('plain', new THREE.CylinderGeometry(0.06, 0.05, 0.12, 10), b, 0.2 + k * 0.18, 0.97, -0.15, ['#ff7a6b', '#ffc93c', '#2fd6f0'][k]);
  solid(x, z, len + 0.75, 0.66, 0.92, ry);
}
function fPlant(H, x, z, s = 1) {
  const b = M4(x, 0, z);
  H.part('plain', new THREE.CylinderGeometry(0.2 * s, 0.15 * s, 0.4 * s, 14), b, 0, 0.2 * s, 0, '#e8e2d8');
  for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28; H.part('cloth', new THREE.SphereGeometry(0.24 * s, 8, 6), b, Math.cos(a) * 0.14 * s, (0.62 + (k % 3) * 0.18) * s, Math.sin(a) * 0.14 * s, ['#3f7a3a', '#4f8a3a', '#2f6a35'][k % 3]); }
  solid(x, z, 0.4 * s, 0.4 * s, 0.9 * s);
}
function fRug(H, x, z, w, d, col, ry = 0) { H.add('cloth', new THREE.BoxGeometry(w, 0.012, d), M4(x, 0.007, z, ry), col); }
function fFloorLamp(H, x, z) {
  const b = M4(x, 0, z);
  H.part('metal', new THREE.CylinderGeometry(0.16, 0.18, 0.03, 16), b, 0, 0.015, 0, '#2b2d33');
  H.part('metal', new THREE.CylinderGeometry(0.015, 0.015, 1.55, 8), b, 0, 0.8, 0, '#2b2d33');
  H.part('glow', new THREE.CylinderGeometry(0.17, 0.24, 0.32, 18, 1, true), b, 0, 1.6, 0, '#ffe6c0');
}
function fShelf(H, x, z, ry, w, rows, col = '#f1ece4') {   // Wandregal (Brettkanten nach vorne +z)
  const b = M4(x, 0, z, ry);
  for (let r = 0; r < rows; r++) H.part('wood', rb(w, 0.04, 0.3, 0.01), b, 0, 0.9 + r * 0.42, 0, col);
  for (const sx of [-1, 1]) H.part('wood', rb(0.04, rows * 0.42 + 0.06, 0.3, 0.01), b, sx * w / 2, 0.88 + rows * 0.21, 0, col);
}

function fRadio(H, x, y, z, ry) {
  const b = M4(x, y, z, ry);
  H.part('plain', rb(0.34, 0.18, 0.13, 0.03), b, 0, 0.09, 0, '#c4364a');
  for (const sx of [-0.09, 0.09]) H.part('metal', new THREE.CylinderGeometry(0.05, 0.05, 0.01, 16), b, sx, 0.09, 0.066, '#2b2d33', 0, Math.PI / 2);
  H.part('metal', new THREE.CylinderGeometry(0.006, 0.006, 0.3, 6), b, 0.12, 0.3, 0, '#c8ccd2', 0, 0, -0.4);
}
// ---------- Rahmen eines Raums ----------
// def: W (x), D (z), H, wall, floor, win: [Breite, unten, oben], door: x-Versatz an der Südwand
function homeShell(H, O, def) {
  const { W, D, Ht } = def, x0 = O.x - W / 2, x1 = O.x + W / 2, z0 = O.z - D / 2, z1 = O.z + D / 2, t = 0.2;
  H.add('wood', uvS(new THREE.BoxGeometry(W, 0.2, D), W / 2.2, D / 2.2), M4(O.x, -0.1, O.z), def.floor);
  addBox(x0 - 1, -1, z0 - 1, x1 + 1, 0, z1 + 1, null, { visible: false, tag: 'home' });
  H.add('plain', new THREE.BoxGeometry(W, 0.12, D), M4(O.x, Ht + 0.06, O.z), '#f6f3ee');
  addBox(x0 - 1, Ht, z0 - 1, x1 + 1, Ht + 0.4, z1 + 1, null, { visible: false, tag: 'home' });
  const wall = (ax0, az0, ax1, az1, y0 = 0, y1 = Ht, col = def.wall) => H.add('plain', new THREE.BoxGeometry(ax1 - ax0, y1 - y0, az1 - az0), M4((ax0 + ax1) / 2, (y0 + y1) / 2, (az0 + az1) / 2), col);
  wall(x0 - t, z0 - t, x0, z1 + t); wall(x1, z0 - t, x1 + t, z1 + t);
  for (const [a, b, c, d] of [[x0 - t, z0 - t, x0, z1 + t], [x1, z0 - t, x1 + t, z1 + t], [x0, z1, x1, z1 + t], [x0, z0 - t, x1, z0]]) addBox(a, 0, b, c, Ht, d, null, { visible: false, tag: 'home' });
  // Fensterwand (Norden) mit großer Öffnung
  const [ww, wy0, wy1] = def.win, wx0 = O.x - ww / 2, wx1 = O.x + ww / 2;
  wall(x0, z0 - t, wx0, z0); wall(wx1, z0 - t, x1, z0);
  if (wy0 > 0) wall(wx0, z0 - t, wx1, z0, 0, wy0); if (wy1 < Ht) wall(wx0, z0 - t, wx1, z0, wy1, Ht);
  const nm = Math.max(1, Math.round(ww / 1.6));
  for (let k = 0; k <= nm; k++) H.add('metal', new THREE.BoxGeometry(0.06, wy1 - wy0, 0.1), M4(wx0 + k * ww / nm, (wy0 + wy1) / 2, z0 - 0.08), '#2b2d33');
  H.add('metal', new THREE.BoxGeometry(ww, 0.06, 0.12), M4(O.x, wy0 + 0.03, z0 - 0.06), '#2b2d33'); H.add('metal', new THREE.BoxGeometry(ww, 0.06, 0.12), M4(O.x, wy1 - 0.03, z0 - 0.06), '#2b2d33');
  if (wy0 > 0.3) H.add('wood', rb(ww + 0.1, 0.04, 0.28, 0.01), M4(O.x, wy0 + 0.02, z0 + 0.1), '#f1ece4');
  // Südwand mit Wohnungstür
  const dx = O.x + def.door, dw = 1.0;
  wall(x0, z1, dx - dw / 2 - 0.08, z1 + t); wall(dx + dw / 2 + 0.08, z1, x1, z1 + t); wall(dx - dw / 2 - 0.08, z1, dx + dw / 2 + 0.08, z1 + t, 2.3, Ht);
  H.add('wood', rb(dw, 2.2, 0.06, 0.01), M4(dx, 1.1, z1 + 0.04), '#7a5a3c');
  H.add('plain', rb(dw + 0.16, 2.3, 0.04, 0.01), M4(dx, 1.15, z1 + 0.005), '#fbfaf7');
  H.add('metal', rb(0.14, 0.03, 0.05, 0.01), M4(dx + 0.36, 1.05, z1 - 0.02), '#c8ccd2');
  // Sockelleisten und Deckenlicht
  for (const [a, b, c, d] of [[x0, z0, x1, z0 + 0.02], [x0, z1 - 0.02, x1, z1], [x0, z0, x0 + 0.02, z1], [x1 - 0.02, z0, x1, z1]]) H.add('plain', new THREE.BoxGeometry(c - a, 0.09, d - b), M4((a + c) / 2, 0.045, (b + d) / 2), '#fbfaf7');
  for (const [lx, lz] of def.lights) { H.add('glow', new THREE.CylinderGeometry(0.28, 0.28, 0.03, 24), M4(O.x + lx, Ht - 0.01, O.z + lz), '#fff1da'); H.add('plain', new THREE.CylinderGeometry(0.32, 0.32, 0.03, 24), M4(O.x + lx, Ht + 0.005, O.z + lz), '#e9e6e1'); }
  // Glas und das Bild der Stadt dahinter
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(ww, wy1 - wy0), MATERIALS.glass); glass.position.set(O.x, (wy0 + wy1) / 2, z0 - 0.06); glass.renderOrder = 2; scene.add(glass);
  const vw = ww + 7, vh = (wy1 - wy0) + 5;
  const rt = new THREE.WebGLRenderTarget(1600, Math.round(1600 * vh / vw), { type: THREE.HalfFloatType });
  const view = new THREE.Mesh(new THREE.PlaneGeometry(vw, vh), new THREE.MeshBasicMaterial({ map: rt.texture, fog: false }));
  view.position.set(O.x, (wy0 + wy1) / 2 + 0.6, z0 - 3.2); scene.add(view);
  return { rt, aspect: vw / vh, x0, x1, z0, z1, door: new Vector3(dx, 0, z1 - 0.8) };
}
// Spiegel: echte Spiegelung (planar), wird nur gerendert, wenn man davor steht
function makeMirror(x, y, z, ry, w, h) {
  // Das Spiegelbild wird mit der Bildschirm-Projektion gezeichnet: volle Bildschirmauflösung (mit Kantenglättung),
  // sonst wirkt es neben dem scharfen Raum verwaschen
  const rt = new THREE.WebGLRenderTarget(512, 512, { type: THREE.HalfFloatType, samples: 4 });
  const tm = new Matrix4();
  const mat = new THREE.ShaderMaterial({
    uniforms: { tex: { value: rt.texture }, tm: { value: tm } },
    vertexShader: 'uniform mat4 tm; varying vec4 vU; void main(){ vU = tm * vec4(position, 1.); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform sampler2D tex; varying vec4 vU; void main(){ gl_FragColor = vec4(texture2DProj(tex, vU).rgb * vec3(.93,.95,.96), 1.); }'
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); m.updateMatrixWorld();
  const cam = new THREE.PerspectiveCamera(); cam.layers.disableAll(); cam.layers.enable(0); cam.layers.enable(2);
  HOME.mirrors.push({ m, rt, tm, cam });
}
const _mp = new Vector3(), _cp2 = new Vector3(), _mn = new Vector3(), _mv = new Vector3(), _mt = new Vector3(), _ml = new Vector3(), _mr = new Matrix4(), _pl = new THREE.Plane(), _cl = new THREE.Vector4(), _q4 = new THREE.Vector4();
const _mds = new THREE.Vector2();
function updateMirrors() {
  if (!HOME.in) return;
  renderer.getDrawingBufferSize(_mds);
  for (const M of HOME.mirrors) {
    const { m, rt, tm, cam } = M;
    if (rt.width !== _mds.x || rt.height !== _mds.y) rt.setSize(_mds.x, _mds.y);
    _mp.setFromMatrixPosition(m.matrixWorld); _cp2.setFromMatrixPosition(camera.matrixWorld);
    if (_mp.distanceTo(_cp2) > 9) continue;
    _mr.extractRotation(m.matrixWorld); _mn.set(0, 0, 1).applyMatrix4(_mr);
    _mv.subVectors(_mp, _cp2); if (_mv.dot(_mn) > 0) continue;
    _mv.reflect(_mn).negate().add(_mp);
    _mr.extractRotation(camera.matrixWorld); _ml.set(0, 0, -1).applyMatrix4(_mr).add(_cp2);
    _mt.subVectors(_mp, _ml).reflect(_mn).negate().add(_mp);
    cam.position.copy(_mv); cam.up.set(0, 1, 0).applyMatrix4(_mr).reflect(_mn); cam.lookAt(_mt);
    cam.far = 60; cam.updateMatrixWorld(); cam.projectionMatrix.copy(camera.projectionMatrix);
    tm.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1); tm.multiply(cam.projectionMatrix); tm.multiply(cam.matrixWorldInverse); tm.multiply(m.matrixWorld);
    _pl.setFromNormalAndCoplanarPoint(_mn, _mp); _pl.applyMatrix4(cam.matrixWorldInverse);
    _cl.set(_pl.normal.x, _pl.normal.y, _pl.normal.z, _pl.constant);
    const e = cam.projectionMatrix.elements;
    _q4.set((Math.sign(_cl.x) + e[8]) / e[0], (Math.sign(_cl.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
    _cl.multiplyScalar(2 / _cl.dot(_q4)); e[2] = _cl.x; e[6] = _cl.y; e[10] = _cl.z + 1 - 0.003; e[14] = _cl.w;
    m.visible = false; const old = renderer.getRenderTarget();
    renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam); renderer.setRenderTarget(old); m.visible = true;
  }
}

// ---------- Einrichtung ----------
function hotspot(pos, label, onUse) { const s = { enabled: true, pos, label, onUse, btnMat: { emissive: new Color() }, home: true }; switches.push(s); return s; }
function buildApartment(O) {
  const H = hb(), def = { W: 9, D: 7, Ht: 3, wall: '#efe6da', floor: '#c49a6c', win: [5.2, 0.75, 2.55], door: 3.2, lights: [[-2, 0], [2, 0]] };
  const S = homeShell(H, O, def), X = O.x, Z = O.z;
  fBed(H, X - 3.1, Z + 1.75, Math.PI / 2, '#f2a7a0');
  fRug(H, X - 2.6, Z + 1.75, 2.2, 2.8, '#d9c7e8');
  fWardrobe(H, X - 4.15, Z - 1.6, Math.PI / 2);
  makeMirror(X - 4.435, 1.35, Z - 0.25, Math.PI / 2, 0.75, 1.75);
  H.add('wood', rb(0.06, 1.85, 0.85, 0.02), M4(X - 4.47, 1.35, Z - 0.25), '#c9a24a');
  fSofa(H, X + 0.6, Z + 0.7, Math.PI, '#4a7a8c');
  fRug(H, X + 0.6, Z - 0.3, 3, 2.2, '#e8d4b8');
  fTable(H, X + 0.6, Z - 0.4, 1.1, 0.6, 0.4, '#8a6544');
  fKitchen(H, X + 4.1, Z - 0.6, -Math.PI / 2, 2.4);
  fTable(H, X + 2.6, Z + 1.9, 0.9, 0.9, 0.75, '#f1ece4'); fRadio(H, X + 2.6, 0.775, Z + 1.9, 0); broFlyer(X + 2.85, Z + 1.75, 0.775, 0.5); broFlyer(X + 0.4, Z - 0.35, 0.42, -0.3);
  fPlant(H, X - 1.6, Z - 3.0); fPlant(H, X + 3.0, Z - 3.0, 0.8); fFloorLamp(H, X - 1.0, Z + 2.9);
  fShelf(H, X + 1.1, Z + 3.34, Math.PI, 2.2, 3);
  H.finish();
  const R = { O, S, def, kind: 'apt', name: L('Your apartment', 'Deine Wohnung'),
    frames: { x: X - 1.9, z: Z + 3.49, ry: Math.PI, cols: 3, rows: 2, w: 0.66, h: 0.46, y: 1.45 },
    trophies: { x: X + 1.1, z: Z + 3.27, ry: Math.PI, w: 2.2, rows: 3 },
    fridge: new Vector3(X + 4.1, 1.25, Z - 2.16), bed: new Vector3(X - 3.1, 0.9, Z + 1.75), ward: new Vector3(X - 3.75, 1.2, Z - 1.6), radio: new Vector3(X + 2.6, 0.95, Z + 1.9) };
  return R;
}
function buildPenthouse(O) {
  const H = hb(), def = { W: 16, D: 11, Ht: 3.8, wall: '#f4efe8', floor: '#d8b98f', win: [14, 0.05, 3.7], door: 6.4, lights: [[-5, -2], [0, -2], [5, -2], [-5, 2.5], [0, 2.5], [5, 2.5]] };
  const S = homeShell(H, O, def), X = O.x, Z = O.z;
  fSofa(H, X - 1.2, Z - 1.4, 0, '#e9e2d6', 3.2); fSofa(H, X - 3.6, Z - 2.8, Math.PI / 2, '#e9e2d6', 2.2);
  fRug(H, X - 1.6, Z - 3.0, 4.6, 3.2, '#2f3a4f'); fTable(H, X - 1.4, Z - 2.9, 1.4, 0.8, 0.38, '#20262f');
  fKitchen(H, X + 5.0, Z + 4.4, Math.PI, 3.6, '#f2efe9', '#2b3440');
  { const b = M4(X + 4.6, 0, Z + 1.9); H.part('plain', rb(2.6, 0.92, 0.95, 0.02), b, 0, 0.46, 0, '#2b3440'); H.part('marble', rb(2.7, 0.06, 1.05, 0.01), b, 0, 0.95, 0, '#f2efe9'); solid(X + 4.6, Z + 1.9, 2.7, 1.05, 0.98);
    for (const sx of [-0.8, 0, 0.8]) { H.part('metal', new THREE.CylinderGeometry(0.02, 0.02, 0.75, 8), b, sx, 0.38, -0.75, '#c9a24a'); H.part('cloth', new THREE.CylinderGeometry(0.2, 0.2, 0.06, 16), b, sx, 0.78, -0.75, '#ffc93c'); } }
  fTable(H, X + 1.8, Z - 2.6, 1.8, 0.95, 0.75, '#f1ece4', '#c9a24a'); broFlyer(X + 2.3, Z - 2.5, 0.775, 0.8);
  fBed(H, X - 6.4, Z + 2.6, Math.PI / 2, '#ffc93c'); fRug(H, X - 5.8, Z + 2.6, 2.6, 3.2, '#efe6da');
  fWardrobe(H, X - 4.1, Z + 5.17, Math.PI);
  makeMirror(X - 2.55, 1.35, Z + 5.435, Math.PI, 0.85, 1.9);
  H.add('wood', rb(0.95, 2.0, 0.06, 0.02), M4(X - 2.55, 1.35, Z + 5.47), '#c9a24a');
  fPlant(H, X - 7.4, Z - 4.9, 1.2); fPlant(H, X + 7.3, Z - 4.9, 1.2); fPlant(H, X + 7.4, Z + 1.0); fFloorLamp(H, X + 0.9, Z - 1.0); fFloorLamp(H, X - 5.2, Z + 0.5);
  fShelf(H, X + 7.7, Z - 1.5, -Math.PI / 2, 3.2, 3);
  H.add('plain', rb(3.4, 0.5, 0.45, 0.04), M4(X + 1.2, 0.25, Z + 5.27), '#2b3440'); solid(X + 1.2, Z + 5.27, 3.4, 0.45, 0.5);   // Lowboard
  fRadio(H, X + 4.6, 0.98, Z + 1.9, 0);
  H.finish();
  return { O, S, def, kind: 'pent', name: 'Penthouse',
    frames: { x: X + 1.2, z: Z + 5.48, ry: Math.PI, cols: 4, rows: 2, w: 0.78, h: 0.54, y: 1.75 },
    trophies: { x: X + 7.7, z: Z - 1.5, ry: -Math.PI / 2, w: 3.2, rows: 3 },
    fridge: new Vector3(X + 7.16, 1.25, Z + 4.4), bed: new Vector3(X - 6.4, 0.9, Z + 2.6), ward: new Vector3(X - 4.1, 1.2, Z + 4.3), radio: new Vector3(X + 4.6, 1.05, Z + 1.9) };
}
// Fotos aus dem Album an die Wand: im Handy gewählte Plätze (state.wall), sonst die neuesten übrigen Fotos
function wallPhoto(i) {
  const W = state.wall || [], byT = t => album.list.find(p => p.t === t);
  if (W[i]) { const p = byT(W[i]); if (p) return p; }
  const free = album.list.filter(p => !W.includes(p.t)), auto = [];
  for (let k = 0; k <= i; k++) if (!(W[k] && byT(W[k]))) auto.push(k);
  return free[auto.indexOf(i)] || null;
}
function fillFrames(R) {
  if (R.frameGroup) { scene.remove(R.frameGroup); R.frameGroup.traverse(o => { if (o.material?.map) o.material.map.dispose(); }); }
  const g = new THREE.Group(), F = R.frames, c = Math.cos(F.ry), s = Math.sin(F.ry); g.position.set(F.x, 0, F.z); g.rotation.y = F.ry; scene.add(g); R.frameGroup = g;
  const n = F.cols * F.rows, fr = new THREE.MeshStandardMaterial({ color: '#1d1e22', roughness: 0.5 });
  for (let i = 0; i < n; i++) {
    const col = i % F.cols, row = Math.floor(i / F.cols), x = (col - (F.cols - 1) / 2) * (F.w + 0.14), y = F.y + (0.5 - row) * (F.h + 0.14) + (col % 2 ? 0.05 : 0);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(F.w + 0.06, F.h + 0.06, 0.03), fr); frame.position.set(x, y, 0.015); g.add(frame);
    const p = wallPhoto(i), mat = new THREE.MeshStandardMaterial({ color: p ? '#ffffff' : '#e8e2d8', roughness: 0.4 });
    if (p) new THREE.TextureLoader().load(p.url, t => { t.colorSpace = THREE.SRGBColorSpace; mat.map = t; mat.needsUpdate = true; });
    const ph = new THREE.Mesh(new THREE.PlaneGeometry(F.w, F.h), mat); ph.position.set(x, y, 0.032); g.add(ph);
  }
}
// Trophäen: goldene Pokale für Aufgaben, silberne für Nebenaufgaben, Geldstapel für Geldbündel
const TROPHIES = () => [
  ...MISSIONS.map(m => ({ id: m.id, name: tx(m.title), gold: true, ok: state.done.includes(m.id) })),
  ...SIDE_MISSIONS.map(m => ({ id: m.id, name: tx(m.title), gold: false, ok: state.done.includes(m.id) })),
  ...TESTS.map(m => ({ id: m.id, name: tx(m.title).split(':')[0], gold: true, ok: state.done.includes(m.id) })),
  { id: 'coins', name: L('Sun coins', 'Sonnenmünzen'), gold: true, ok: (state.coins || []).length >= COIN_GOAL }
];
let cupGeo = null;
function fillTrophies(R) {
  if (R.trophyGroup) scene.remove(R.trophyGroup);
  const g = new THREE.Group(), T = R.trophies; g.position.set(T.x, 0, T.z); g.rotation.y = T.ry; scene.add(g); R.trophyGroup = g;
  if (!cupGeo) cupGeo = new THREE.LatheGeometry([[0, 0], [0.07, 0], [0.07, 0.02], [0.02, 0.04], [0.015, 0.1], [0.03, 0.12], [0.075, 0.16], [0.085, 0.26], [0.08, 0.27]].map(([x, y]) => new THREE.Vector2(x, y)), 20);
  const gold = new THREE.MeshStandardMaterial({ color: '#e8b84a', metalness: 1, roughness: 0.22 }), silver = new THREE.MeshStandardMaterial({ color: '#d8dde3', metalness: 1, roughness: 0.2 }), dim = new THREE.MeshStandardMaterial({ color: '#cfc8bf', roughness: 0.9, transparent: true, opacity: 0.35 });
  const list = TROPHIES(), perRow = Math.ceil(list.length / 2);
  list.forEach((t, i) => {
    const row = i < perRow ? 1 : 0, k = row ? i : i - perRow, x = (k - (perRow - 1) / 2) * (T.w / perRow), y = 0.92 + row * 0.42;
    const cup = new THREE.Mesh(cupGeo, t.ok ? (t.gold ? gold : silver) : dim); cup.position.set(x, y, 0.02); cup.scale.setScalar(t.gold ? 1.05 : 0.85); g.add(cup);
    if (t.ok) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.07), new THREE.MeshBasicMaterial({ map: canvasTex(256, 60, c => { c.fillStyle = '#2b2d33'; c.fillRect(0, 0, 256, 60); c.fillStyle = '#e8b84a'; c.font = '700 24px Oswald, Arial'; c.textAlign = 'center'; c.fillText(t.name.toUpperCase(), 128, 40, 240); }, { repeat: false }) })); pl.position.set(x, y - 0.035, 0.16); g.add(pl); }
  });
  const cash = state.cash.length, cm = new THREE.MeshStandardMaterial({ color: '#7fbf6a', roughness: 0.7 });   // Geldbündel oben
  for (let k = 0; k < cash; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.035, 0.08), cm); b.position.set(-T.w / 2 + 0.25 + (k % 6) * 0.19, 1.76 + Math.floor(k / 6) * 0.04 + 0.02, 0); b.rotation.y = (k * 0.7) % 0.3; g.add(b); }
  if (state.cake) {   // der echte Kuchen aus dem Testzentrum
    const ck = new THREE.Group(); ck.position.set(T.w / 2 - 0.45, 1.76, 0);
    ck.add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.015, 24), new THREE.MeshStandardMaterial({ color: '#f4f1ec', metalness: 0.3, roughness: 0.3 })));
    const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 24), new THREE.MeshStandardMaterial({ color: '#5a3424', roughness: 0.8 })); c1.position.y = 0.07; ck.add(c1);
    const c2 = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.025, 24), new THREE.MeshStandardMaterial({ color: '#fbf3f0', roughness: 0.6 })); c2.position.y = 0.14; ck.add(c2);
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28, b = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), new THREE.MeshStandardMaterial({ color: '#e0233a', roughness: 0.3 })); b.position.set(Math.cos(a) * 0.12, 0.16, Math.sin(a) * 0.12); ck.add(b); }
    for (const [cx, cz] of [[-0.05, 0], [0.05, 0.02], [0, -0.06]]) { const cd = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.06, 6), new THREE.MeshStandardMaterial({ color: '#ffc93c' })); cd.position.set(cx, 0.185, cz); ck.add(cd); const fl = new THREE.Mesh(new THREE.SphereGeometry(0.009, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffb020', toneMapped: false })); fl.position.set(cx, 0.222, cz); ck.add(fl); }
    g.add(ck);
  }
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.16), new THREE.MeshBasicMaterial({ map: canvasTex(512, 92, c => { c.fillStyle = '#16213e'; c.fillRect(0, 0, 512, 92); c.fillStyle = '#ffc93c'; c.font = '700 44px Oswald, Arial'; c.textAlign = 'center'; c.fillText(L(`TROPHIES ${list.filter(t => t.ok).length}/${list.length} · CASH ${cash}/12`, `TROPHÄEN ${list.filter(t => t.ok).length}/${list.length} · GELD ${cash}/12`), 256, 62, 490); }, { repeat: false }) }));
  sign.position.set(T.w / 2 - 0.5, 1.95, 0.155); g.add(sign);
}
// Blick aus dem Fenster: die echte Stadt einmal in ein Bild rendern
function renderView(R) {
  const v = R.viewFrom; if (!v) return;
  const cam = new THREE.PerspectiveCamera(R.kind === 'pent' ? 62 : 54, R.S.aspect, 0.5, 1500);
  cam.position.copy(v.pos); cam.lookAt(v.at); cam.updateMatrixWorld();
  const old = renderer.getRenderTarget(); renderer.setRenderTarget(R.S.rt); renderer.clear(); renderer.render(scene, cam); renderer.setRenderTarget(old);
  R.viewNight = HOME.nightK;
}

// ---------- Eingänge in der Stadt ----------
function findFacade(xs, y, z, dz) {
  for (const x of xs) { const h = raycast(new Vector3(x, y, z), new Vector3(0, 0, dz), 12); if (h && h.t > 0.5 && h.t < 8 && Math.abs(h.normal.z) > 0.9) return { x, z: h.point.z, n: -dz }; }
  return null;
}
function entrance(f, col, sign) {
  const z = f.z + f.n * 0.02, ry = f.n > 0 ? 0 : Math.PI;
  addGeo('plain', roundedBoxGeo(1.6, 2.75, 0.14, 0.03, 1), M4(f.x, 1.52, z + f.n * 0.04, ry), '#fbfaf7');
  addGeo('wood', roundedBoxGeo(1.2, 2.45, 0.08, 0.02, 1), M4(f.x, 1.38, z + f.n * 0.1, ry), col);
  addGeo('metal', roundedBoxGeo(0.05, 0.4, 0.05, 0.015, 1), M4(f.x + 0.4 * f.n, 1.35, z + f.n * 0.17, ry), '#c8ccd2');
  addGeo('plain', roundedBoxGeo(2.0, 0.12, 1.1, 0.04, 1), M4(f.x, 3.0, z + f.n * 0.55, ry), '#2b3440');
  addGeo('glow', new THREE.CircleGeometry(0.09, 12), M4(f.x, 2.93, z + f.n * 0.55, ry, 1, 1, 1, Math.PI / 2), '#fff1da');
  addSign(textTex(sign, { w: 512, h: 128, size: 64, color: '#fff', glow: '#ffc93c' }), f.x, 3.35, z + f.n * 1.11, 1.9, 0.48, ry);
  return new Vector3(f.x, 0.15, z + f.n * 1.1);
}
// ---------- Spielereien in der Wohnung: Lichtschalter, Kaffeemaschine, Fernseher, Posen vor dem Spiegel ----------
const TV_CH = () => [
  ['SUNNY TV', '#ff9a1a'], [L('Palmera Weather', 'Palmera-Wetter'), '#2f80ff'], [L('Portal Kitchen', 'Portal-Küche'), '#e2483d'], ['RIFT FM', '#7d5bff']
];
function homeExtras(R, switches, coffee, tv, pose) {
  const X = R.O.x, Z = R.O.z, Ht = R.def.Ht;
  // Lichtschalter neben der Tür; Abdeckungen über den Deckenleuchten, wenn das Licht aus ist
  const plate = new THREE.MeshStandardMaterial({ color: '#fbfaf7', roughness: 0.5 });
  R.covers = R.def.lights.map(([lx, lz]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.01, 24), new THREE.MeshStandardMaterial({ color: '#cfcac2', roughness: 0.8 })); m.position.set(X + lx, Ht - 0.03, Z + lz); m.visible = false; scene.add(m); return m; });
  for (const [sx, sy, sz] of switches) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.015), plate); m.position.set(X + sx, sy, Z + sz - 0.008); scene.add(m);
    hotspot(new Vector3(X + sx, sy, Z + sz - 0.25), () => HOME.lightOff ? L('Light on', 'Licht an') : L('Light off', 'Licht aus'), () => { HOME.lightOff = !HOME.lightOff; sfx.ui('click'); lightsHome(); });
  }
  // Kaffeemaschine: ein Espresso gibt etwas Kraft
  { const [cx, cy, cz] = coffee, g = new THREE.Group(); g.position.set(X + cx, cy, Z + cz);
    const dark = new THREE.MeshStandardMaterial({ color: '#25272d', roughness: 0.35, metalness: 0.4 }), chrome = new THREE.MeshStandardMaterial({ color: '#d8dde3', roughness: 0.15, metalness: 1 });
    const body = new THREE.Mesh(rb(0.22, 0.32, 0.26, 0.03), dark); body.position.y = 0.16; g.add(body);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 12), chrome); head.position.set(0, 0.17, 0.1); g.add(head);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.025, 0.05, 12), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3 })); cup.position.set(0, 0.03, 0.1); g.add(cup);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 6), new THREE.MeshBasicMaterial({ color: '#3ddc84', toneMapped: false })); led.position.set(0.07, 0.26, 0.131); g.add(led);
    g.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(g);
    let busy = false;
    hotspot(new Vector3(X + cx, cy + 0.3, Z + cz), () => busy ? L('Brewing …', 'Läuft …') : L('Make an espresso', 'Espresso machen'), () => {
      if (busy) return; busy = true; led.material.color.set('#ff9a1a'); playSnd('splash', { vol: 0.2, rate: 0.6 }); toast(L('The machine hisses and gurgles …', 'Die Maschine zischt und blubbert …'));
      setTimeout(() => { busy = false; led.material.color.set('#3ddc84'); state.power = Math.min(100, (state.power ?? 100) + 25); saveProgress(); playSnd('j_item', { vol: 0.4 });
        toast(rr([L('Espresso! Power +25 %.', 'Espresso! Kraft +25 %.'), L('Double espresso. Your eyelid twitches. Power +25 %.', 'Doppelter Espresso. Dein Augenlid zuckt. Kraft +25 %.'), L('Coffee with a SUNNY latte art smile. Power +25 %.', 'Kaffee mit SUNNY-Milchschaum-Lächeln. Kraft +25 %.')])); }, 2600);
    });
  }
  // Fernseher mit vier erfundenen Sendern
  { const g = new THREE.Group(); g.position.set(X + tv.x, 0, Z + tv.z); g.rotation.y = tv.ry; scene.add(g);
    const dark = new THREE.MeshStandardMaterial({ color: '#141518', roughness: 0.3, metalness: 0.3 });
    let y0 = tv.y0 || 0;
    if (tv.stand) { const st = new THREE.Mesh(rb(1.7, 0.42, 0.4, 0.03), new THREE.MeshStandardMaterial({ color: '#f1ece4', roughness: 0.6 })); st.position.y = 0.21; g.add(st); y0 = 0.42; solid(X + tv.x, Z + tv.z, 1.7, 0.4, 0.42, tv.ry); }
    const foot = new THREE.Mesh(rb(0.5, 0.03, 0.22, 0.01), dark); foot.position.y = y0 + 0.015; g.add(foot);
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.04), dark); neck.position.y = y0 + 0.06; g.add(neck);
    const frame = new THREE.Mesh(rb(tv.w + 0.04, tv.h + 0.04, 0.05, 0.01), dark); frame.position.y = y0 + 0.1 + tv.h / 2; g.add(frame);
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = Math.round(512 * tv.h / tv.w);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(tv.w, tv.h), new THREE.MeshBasicMaterial({ color: '#050506', toneMapped: false }));
    scr.position.set(0, y0 + 0.1 + tv.h / 2, 0.027); g.add(scr);
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    R.tv = { on: -1, cv, tex, scr, t: 0 };
    hotspot(new Vector3(X + tv.x, y0 + 0.5, Z + tv.z + Math.cos(tv.ry) * 0.5), () => R.tv.on < 0 ? L('TV on', 'Fernseher an') : R.tv.on < TV_CH().length - 1 ? L('Next channel', 'Nächster Sender') : L('TV off', 'Fernseher aus'), () => {
      const T = R.tv; T.on = T.on + 1 >= TV_CH().length ? -1 : T.on + 1; sfx.ui('click');
      if (T.on < 0) { T.scr.material.map = null; T.scr.material.color.set('#050506'); }
      else { T.scr.material.map = T.tex; T.scr.material.color.set('#ffffff'); drawTV(T); toast(TV_CH()[T.on][0]); }
      T.scr.material.needsUpdate = true;
    });
  }
  // Spiegel: posen und sich drehen
  hotspot(new Vector3(X + pose[0], 1.3, Z + pose[1]), () => L('Pose in front of the mirror', 'Vor dem Spiegel posen'), () => startPose(R));
}
const TV_JOKES = () => [
  L('Sungate Labs: we test so you don\'t have to. Mostly.', 'Sungate Labs: Wir testen, damit du es nicht musst. Meistens.'),
  L('Breaking: man walks through wall, arrives on ceiling', 'Eilmeldung: Mann geht durch Wand, kommt an der Decke an'),
  L('Burger Bro\'s: new Puck Nuggets, now 20 % more puck', 'Burger Bro\'s: neue Puck-Nuggets, jetzt mit 20 % mehr Puck'),
  L('Traffic: scooter jam on Ocean Drive', 'Verkehr: Scooter-Stau am Ocean Drive'),
  L('UNDER: we drive, you arrive', 'UNDER: wir fahren, du kommst an')
];
function drawTV(T) {
  const c = T.cv, g = c.getContext('2d'), W = c.width, H = c.height, t = performance.now() / 1000, [name, col] = TV_CH()[T.on];
  g.fillStyle = '#0d0f16'; g.fillRect(0, 0, W, H);
  if (T.on === 0) {   // SUNNY TV: Sonne mit Lächeln und Laufband
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#ffcf5a'); gr.addColorStop(1, '#ff7a2a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const cx = W / 2, cy = H * 0.42, r = H * 0.22 + Math.sin(t * 2) * 3;
    g.strokeStyle = '#fff6c8'; g.lineWidth = 6; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2 + t * 0.4; g.beginPath(); g.moveTo(cx + Math.cos(a) * r * 1.2, cy + Math.sin(a) * r * 1.2); g.lineTo(cx + Math.cos(a) * r * 1.55, cy + Math.sin(a) * r * 1.55); g.stroke(); }
    g.fillStyle = '#ffe14d'; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#3a2410'; g.beginPath(); g.arc(cx - r * 0.35, cy - r * 0.15, r * 0.1, 0, 7); g.arc(cx + r * 0.35, cy - r * 0.15, r * 0.1, 0, 7); g.fill();
    g.lineWidth = 5; g.strokeStyle = '#3a2410'; g.beginPath(); g.arc(cx, cy + r * 0.05, r * 0.5, 0.2, Math.PI - 0.2); g.stroke();
    g.fillStyle = '#1c1206'; g.fillRect(0, H - 46, W, 46); g.fillStyle = '#fff'; g.font = '600 24px Inter, Arial, sans-serif';
    const txt = TV_JOKES().join('   •   '), tw = g.measureText(txt).width + 80; g.fillText(txt, W - ((t * 90) % (tw + W)), H - 15);
  } else if (T.on === 1) {   // Wetter mit Uhrzeit
    g.fillStyle = '#123a6e'; g.fillRect(0, 0, W, H); g.fillStyle = '#2f6db5'; g.beginPath(); g.ellipse(W * 0.35, H * 0.55, W * 0.32, H * 0.3, -0.3, 0, 7); g.fill();
    const night = HOME.night; g.font = '64px serif'; g.fillText(night ? '🌙' : TOD.w && TOD.w[0] > 0.5 ? '☀️' : '🌇', W * 0.28, H * 0.62);
    g.fillStyle = '#fff'; g.font = '700 54px Oswald, Arial, sans-serif'; g.fillText((night ? 21 : 27) + '°', W * 0.62, H * 0.5);
    g.font = '600 26px Inter, Arial, sans-serif'; g.fillText('Palmera Bay · ' + clockText(TOD.min), W * 0.62, H * 0.66);
    g.fillText(L('Tomorrow: sunny again', 'Morgen: wieder sonnig'), W * 0.62, H * 0.78);
  } else if (T.on === 2) {   // Kochsendung: Pfanne mit hüpfenden Nuggets
    g.fillStyle = '#2b1b16'; g.fillRect(0, 0, W, H); g.fillStyle = '#3a3c42'; g.beginPath(); g.ellipse(W / 2, H * 0.62, W * 0.28, H * 0.16, 0, 0, 7); g.fill();
    g.fillRect(W / 2 + W * 0.26, H * 0.6, W * 0.2, 14);
    for (let k = 0; k < 6; k++) { const ph = t * 5 + k * 1.3, jy = Math.abs(Math.sin(ph)) * H * 0.18; g.fillStyle = '#d89a3a'; g.beginPath(); g.ellipse(W / 2 - W * 0.18 + k * W * 0.07, H * 0.6 - jy, 18, 13, ph, 0, 7); g.fill(); }
    g.fillStyle = '#fff'; g.font = '700 34px Oswald, Arial, sans-serif'; g.fillText(L('Today: Puck Nuggets', 'Heute: Puck-Nuggets'), 24, 52);
  } else {   // Radio-Visualisierung
    for (let k = 0; k < 24; k++) { const v = 0.25 + 0.75 * Math.abs(Math.sin(t * (2 + k * 0.37) + k)); g.fillStyle = `hsl(${260 + k * 4},80%,${45 + v * 20}%)`; g.fillRect(16 + k * (W - 32) / 24, H - 30 - v * (H - 90), (W - 32) / 24 - 4, v * (H - 90)); }
    g.fillStyle = '#fff'; g.font = '700 40px Oswald, Arial, sans-serif'; g.fillText('RIFT FM', 24, 52);
  }
  g.fillStyle = 'rgba(255,255,255,.85)'; g.font = '700 18px Inter, Arial, sans-serif'; g.textAlign = 'right'; g.fillText(name, W - 14, 26); g.textAlign = 'left';
  T.tex.needsUpdate = true;
}
function lightsHome() {
  const off = !!HOME.lightOff;
  for (const R of Object.values(HOME.rooms)) for (const m of R.covers || []) m.visible = off;
  applyTime(true);
}
// Posen vor dem Spiegel: Kamera bleibt, die Figur dreht sich (Maus ziehen oder A/D), Posen per Knopf, Foto als Spiegel-Selfie
const POSES = () => [['idle', L('Stand', 'Stehen')], ['m_hip', L('Hand on hip', 'Hand an der Hüfte')], ['m_hips', L('Hands on hips', 'Hände in die Hüften')], ['m_shoulder', L('Over the shoulder', 'Schulterblick')],
  ['m_cross', L('Arms crossed', 'Arme verschränkt')], ['m_glasses', L('Fix the glasses', 'Brille richten')], ['wave', L('Wave', 'Winken')], ['cheer', L('Cheer', 'Jubeln')], ['phone', L('Phone', 'Telefon')]];
const POSE = { on: false, R: null, anim: 'idle', spin: 0, yaw: 0, pos: new Vector3() };
function startPose(R) {
  if (mode !== 'play') return;
  // nächster Spiegel; Figur 1,3 m davor, mit dem Gesicht zum Spiegel
  let best = null; for (const M of HOME.mirrors) { const d = M.m.position.distanceTo(player.body.pos); if (!best || d < best[1]) best = [M, d]; }
  if (!best) return;
  const M = best[0].m; M.updateMatrixWorld(); const n = new Vector3(0, 0, 1).applyQuaternion(M.quaternion).setY(0).normalize();
  POSE.on = true; POSE.R = R; POSE.anim = 'idle'; POSE.spin = 0; POSE.yaw = player.yaw; POSE.M = M.position.clone(); POSE.n = n;
  player.body.pos.set(M.position.x + n.x * 1.3, player.body.pos.y, M.position.z + n.z * 1.3); player.body.vel.set(0, 0, 0);
  POSE.face = Math.atan2(n.x, n.z);   // Blick zum Spiegel (Gegenrichtung der Normale)
  mode = 'pose'; keys.clear(); if (document.pointerLockElement) document.exitPointerLock();
  $('hud').classList.add('hide'); buildPoseUI(); $('pose').classList.remove('hide');
}
function buildPoseUI() {
  $('poseBtns').innerHTML = POSES().map(([k, l]) => `<button class="chip${POSE.anim === k ? ' on' : ''}" data-pose="${k}">${esc(l)}</button>`).join('');
  $('poseBtns').querySelectorAll('[data-pose]').forEach(b => b.onclick = () => { POSE.anim = b.dataset.pose; sfx.ui('select'); buildPoseUI(); });
}
function endPose() {
  if (mode !== 'pose') return;
  POSE.on = false; mode = 'play'; $('pose').classList.add('hide'); $('hud').classList.remove('hide');
  player.yaw = POSE.face + POSE.spin; lockPointer(); canvas.focus();
}
function buildHome() {
  // Wohnung: Nordseite des Blocks gegenüber vom Platz (Südseite der Straße)
  const fa = findFacade([7, 12.5, -12.5, 2.5, 0], 1.2, 34.6, 1) || { x: 6, z: 37, n: -1 };
  const fp = findFacade([8, 14, -8, 2, -14], 1.2, -88.6, -1) || { x: 8, z: -92, n: 1 };
  const outA = entrance(fa, '#4a7a8c', L('HOME', 'ZUHAUSE')), outP = entrance(fp, '#2b3440', 'PENTHOUSE');
  const apt = buildApartment(new Vector3(1000, 0, 0)), pent = buildPenthouse(new Vector3(1000, 0, 80));
  apt.out = { pos: outA, yaw: fa.n > 0 ? Math.PI : 0 }; pent.out = { pos: outP, yaw: fp.n > 0 ? Math.PI : 0 };
  // Blick: Wohnung schaut über die Straße auf den Platz, das Penthouse vom Dach übers Meer
  apt.viewFrom = { pos: new Vector3(fa.x, 8, fa.z + fa.n * 4.8), at: new Vector3(fa.x - 4, 4.5, fa.z + fa.n * 60) };
  const roof = raycast(new Vector3(fp.x, 140, fp.z - fp.n * 6), new Vector3(0, -1, 0), 140), ry0 = roof ? roof.point.y : 40;
  pent.viewFrom = { pos: new Vector3(fp.x, ry0 + 3, fp.z + fp.n * 0.8), at: new Vector3(fp.x + 10, ry0 - 18, fp.z + fp.n * 120) };
  HOME.rooms = { apt, pent };
  HOME.doors.push({ kind: 'apt', pos: outA }, { kind: 'pent', pos: outP });
  hotspot(new Vector3(fa.x, 1.3, fa.z + fa.n * 0.2), () => L('Enter your apartment', 'Wohnung betreten'), () => enterHome('apt'));
  const ph = hotspot(new Vector3(fp.x, 1.3, fp.z + fp.n * 0.2), () => state.pent ? L('Enter the penthouse', 'Penthouse betreten') : L(`Buy penthouse: $${PENT_PRICE.toLocaleString(LOCALE())}`, `Penthouse kaufen: $${PENT_PRICE.toLocaleString(LOCALE())}`), () => {
    if (state.pent) return enterHome('pent');
    if (state.money < PENT_PRICE) { sfx.fizzle(); toast(L(`The penthouse costs $${PENT_PRICE.toLocaleString(LOCALE())}. You still need $${(PENT_PRICE - state.money).toLocaleString(LOCALE())}.`, `Das Penthouse kostet $${PENT_PRICE.toLocaleString(LOCALE())}. Dir fehlen noch $${(PENT_PRICE - state.money).toLocaleString(LOCALE())}.`)); return; }
    addMoney(-PENT_PRICE); state.pent = true; saveProgress(); sfx.passed();
    showBanner(L('PENTHOUSE BOUGHT!', 'PENTHOUSE GEKAUFT!'), L('Sea view, kitchen island and a lot of glass. Welcome home!', 'Meerblick, Kochinsel und viel Glas. Willkommen zuhause!'), 4);
    setTimeout(() => enterHome('pent'), 1800);
  });
  homeExtras(apt, [[2.45, 1.25, 3.49]], [4.2, 0.91, 0.4], { x: 0.6, z: -3.2, ry: 0, w: 1.3, h: 0.74, stand: true }, [-4.2, -0.25]);
  homeExtras(pent, [[5.65, 1.25, 5.49]], [3.6, 0.91, 4.5], { x: 1.2, z: 5.2, ry: Math.PI, w: 1.45, h: 0.62, y0: 0.5 }, [-2.55, 4.9]);
  for (const R of [apt, pent]) {
    hotspot(new Vector3(R.S.door.x, 1.3, R.S.z1 - 0.05), () => L('Go out into the city', 'Raus in die Stadt'), () => leaveHome());
    hotspot(R.ward.clone(), () => L('Wardrobe', 'Kleiderschrank'), () => openWardrobe());
    hotspot(R.bed.clone(), bedLabel, () => sleepInBed());
    hotspot(R.radio.clone(), () => radio.on ? L('Radio off', 'Radio aus') : L('Radio on', 'Radio an'), () => radioToggle());
    if (R.fridge) hotspot(R.fridge.clone(), () => L('Grab a snack from the fridge', 'Snack aus dem Kühlschrank'), () => refillPower(rr([[L('Cold pizza from yesterday. Delicious.', 'Kalte Pizza von gestern. Köstlich.')], [L('A Burger Bro\'s leftover. Still good!', 'Ein Rest von Burger Bro\'s. Geht noch!')]])[0]));
  }
  buildNightExtras();
  TOD.min = typeof state.tod === 'number' ? ((state.tod % 1440) + 1440) % 1440 : state.night ? 23 * 60 + 5 : 19 * 60 + 30;
  applyTime(true);
}
function enterHome(kind) {
  if (mission) { toast(L('Finish your mission first.', 'Erst die Aufgabe zu Ende bringen.')); return; }
  const R = HOME.rooms[kind];
  fadeTo(() => {
    closeMyPortals(); dropCrate();
    HOME.in = R; fillFrames(R); fillTrophies(R); lightsHome();
    if (R.viewNight !== HOME.nightK) renderView(R);
    player.checkpoint = { pos: R.S.door.clone().setY(0), yaw: 0 }; respawn();
    $('map').style.visibility = 'hidden';
    toast(R.name);
  });
}
function leaveHome() {
  const R = HOME.in; if (!R) return;
  fadeTo(() => { HOME.in = null; lightsHome(); player.checkpoint = { pos: R.out.pos.clone(), yaw: R.out.yaw }; respawn(); $('map').style.visibility = ''; });
}
function sleepInBed() {
  const plan = sleepPlan();
  if (!plan) { sfx.ui('error'); toast(L(`It's ${clockText(TOD.min)} – you're not tired yet. You can go to bed from 8 pm.`, `Es ist ${clockText(TOD.min)} Uhr – du bist noch nicht müde. Schlafen geht ab 20 Uhr.`)); return; }
  const f = $('fade'); f.style.transition = 'opacity .8s'; f.style.opacity = 1;
  setTimeout(() => {
    setTime(plan === 'night' ? 10 * 60 : TOD.min + 120);
    state.power = 100; POWER.warnLow = POWER.warnEmpty = false; saveProgress();   // ausgeschlafen: Kraft voll
    setTimeout(() => {
      f.style.opacity = 0; setTimeout(() => f.style.transition = '', 900);
      toast(plan === 'night' ? L('Good morning, Palmera Bay! It\'s 10 am – the sun is up.', 'Guten Morgen, Palmera Bay! Es ist 10 Uhr, die Sonne scheint.') : L(`Short nap – it's ${clockText(TOD.min)} now.`, `Kurzes Nickerchen – jetzt ist es ${clockText(TOD.min)} Uhr.`));
    }, 700);
  }, 1200);
}


// ---------- Abend / Nacht ----------
let LIGHTS0 = null;
function buildNightExtras() {
  // Lichtkegel der Straßenlaternen auf dem Boden
  const pool = canvasTex(128, 128, g => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,214,150,.75)'); gr.addColorStop(0.5, 'rgba(255,190,110,.28)'); gr.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }, { repeat: false });
  const geo = new THREE.PlaneGeometry(7, 7); geo.rotateX(-Math.PI / 2);
  const im = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ map: pool, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false }), lampList.length);
  lampList.forEach(([x, y, z, ry], i) => im.setMatrixAt(i, M4(x + Math.sin(ry) * 1.42, y + 0.02, z + Math.cos(ry) * 1.42)));
  im.visible = false; im.renderOrder = 1; scene.add(im); HOME.pools = im;
}
// ---------- Tageszeit ----------
// Uhr im Spiel: 1 Spielminute = 3 Sekunden (ein Tag dauert 72 Minuten). Licht: Tag (etwa 8:30 bis 17 Uhr), goldenes
// Abendlicht (auch in der Morgendämmerung), Nacht (22 bis 5 Uhr), dazwischen weiche Übergänge
const TOD = { min: 19 * 60 + 30, w: null, t: 0 };
function todWeights(m) {
  const h = m / 60, ramp = (a, b) => clamp((h - a) / (b - a), 0, 1);
  const night = h >= 21 ? ramp(21, 22) : h < 6 ? 1 - ramp(5.25, 6) : 0;
  const day = h >= 6 && h < 18.5 ? Math.min(ramp(7, 8.5), 1 - ramp(17, 18.5)) : 0;
  return [day, Math.max(0, 1 - night - day), night];   // [Tag, Abend, Nacht]
}
const _tA = new Color(), _tB = new Color(), _tC = new Color();
function applyTime(force) {
  const w = todWeights(TOD.min);
  if (!force && TOD.w && Math.abs(w[0] - TOD.w[0]) + Math.abs(w[2] - TOD.w[2]) < 0.004) return;
  TOD.w = w;
  if (!LIGHTS0) {
    const hemi = scene.children.find(o => o.isHemisphereLight), amb = scene.children.find(o => o.isAmbientLight);
    LIGHTS0 = { hemi, amb, hemiI: hemi?.intensity, ambI: amb?.intensity, sunI: sun.intensity, sunC: sun.color.clone(), env: scene.environmentIntensity, fog: scene.fog.color.clone(), exp: renderer.toneMappingExposure, hemiC: hemi ? hemi.color.clone() : new Color(), hemiG: hemi ? hemi.groundColor.clone() : new Color() };
  }
  const D = LIGHTS0, [d, e, n] = w, num = (vd, ve, vn) => vd * d + ve * e + vn * n;
  const col = (out, cd, ce, cn) => out.setRGB(0, 0, 0).add(_tA.set(cd).multiplyScalar(d)).add(_tB.set(ce).multiplyScalar(e)).add(_tC.set(cn).multiplyScalar(n));
  sun.intensity = num(D.sunI * 1.25, D.sunI, 0.42);
  col(sun.color, '#fff4e2', D.sunC, '#9fb6ff');
  if (D.hemi) { D.hemi.intensity = num(D.hemiI * 1.15, D.hemiI, 0.2); col(D.hemi.color, '#d7e6ff', '#ffd9b8', '#6f7fb0'); col(D.hemi.groundColor, '#776a5c', '#5b4a72', '#1c1626'); }
  if (D.amb) D.amb.intensity = num(D.ambI * 1.1, D.ambI, 0.08);
  scene.environmentIntensity = num(1.0, D.env < 0.8 ? 0.85 : D.env, 0.16);
  // Licht in der Wohnung aus: nur noch Licht von draußen (Fensterbild bleibt hell, es leuchtet selbst)
  if (HOME.in && HOME.lightOff) { const k = n > 0.5 ? 0.18 : 0.45; if (D.hemi) D.hemi.intensity *= k; if (D.amb) D.amb.intensity *= k; scene.environmentIntensity *= k; }
  else if (HOME.in && n > 0) {   // nachts mit Licht an: die Deckenleuchten machen es drinnen warm und hell
    if (D.hemi) { D.hemi.intensity = lerp(D.hemi.intensity, D.hemiI * 0.75, n); D.hemi.color.lerp(_tA.set('#ffe0bd'), n); }
    if (D.amb) D.amb.intensity = lerp(D.amb.intensity, D.ambI * 0.8, n);
    scene.environmentIntensity = lerp(scene.environmentIntensity, 0.5, n);
  }
  col(scene.fog.color, '#bdd1e7', '#dfae8e', '#161a2e');
  renderer.toneMappingExposure = num(D.exp * 0.9, D.exp, 1.3);
  SUN_CUR.copy(SUN_DIR).lerp(SUN_DAY, d).normalize();
  sky.material.uniforms.night.value = n; sky.material.uniforms.day.value = d;
  WIN_U.litRatio.value = num(0.1, 0.42, 0.72);
  if (POST.bloom) POST.bloom.strength = num(0.18, 0.28, 0.55);
  const night = n > 0.5;
  if (night !== HOME.night || force) {   // Laternen, Lichtkegel, Autoscheinwerfer: an oder aus
    HOME.night = night; HOME.nightK = night ? 1 : 0; state.night = night;
    if (HOME.pools) HOME.pools.visible = night;
    if (LAMP_HEADS) LAMP_HEADS.material.color.set(night ? '#ffe7c2' : '#ffd9a0').multiplyScalar(night ? 2.4 : 1);
  }
}
function setTime(min) { TOD.min = ((min % 1440) + 1440) % 1440; state.tod = TOD.min; applyTime(true); if (HOME.in) renderView(HOME.in); }
function updateTime(dt) {
  if (mode === 'play') { TOD.min = (TOD.min + dt / 3) % 1440; state.tod = TOD.min; }
  if ((TOD.t -= dt) <= 0) { TOD.t = 0.5; applyTime(); }
}
const clockText = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')}`;
// Schlafen: ab 20 Uhr bis 3 Uhr nachts bis 10 Uhr morgens, von 3 bis 15 Uhr ein Nickerchen von 2 Stunden, sonst gar nicht
function sleepPlan() { const h = TOD.min / 60; return h >= 20 || h < 3 ? 'night' : h < 15 ? 'nap' : null; }
function bedLabel() {
  const p = sleepPlan();
  return p === 'night' ? L('Sleep until 10 am', 'Schlafen bis 10 Uhr morgens') : p === 'nap' ? L('Take a nap (2 hours)', 'Nickerchen (2 Stunden)') : L('Not tired yet (bedtime from 8 pm)', 'Noch nicht müde (schlafen ab 20 Uhr)');
}
function updateHome(dt) {
  const T = HOME.in && HOME.in.tv; if (T && T.on >= 0 && (T.t -= dt) <= 0) { T.t = 0.12; drawTV(T); }
  if (HOME.in && HOME.in.viewNight !== HOME.nightK) renderView(HOME.in);
}
