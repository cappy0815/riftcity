
// ===================================================================
// Teil P: Stadterweiterung „Sunset Point“ – Halbinsel östlich vom Strand,
// geschwungene Küste und Promenade statt Raster, Villen mit Pools,
// Riesenrad an der Spitze, Yachten in der Bucht.
// ===================================================================
const SP = { poly: [], inner: [], wheel: null, gondolas: [], boats: [] };
function spSpline(ctrl, per = 8) {
  const out = [], n = ctrl.length;
  for (let i = 0; i < n; i++) {
    const p0 = ctrl[(i - 1 + n) % n], p1 = ctrl[i], p2 = ctrl[(i + 1) % n], p3 = ctrl[(i + 2) % n];
    for (let k = 0; k < per; k++) { const t = k / per, t2 = t * t, t3 = t2 * t; out.push([0, 1].map(j => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); }
  }
  return out;
}
function spInside(x, z, P = SP.poly) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; }
// Normale nach innen an Punkt i
function spNormal(P, i) {
  const a = P[(i - 1 + P.length) % P.length], b = P[(i + 1) % P.length]; let nx = b[1] - a[1], nz = -(b[0] - a[0]); const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
  if (!spInside(P[i][0] + nx * 2, P[i][1] + nz * 2)) { nx = -nx; nz = -nz; } return [nx, nz];
}
function flatShapeGeo(pts, y, uvs) {
  const g = new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, z))), 1), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getY(i); p.setXYZ(i, x, y, z); uv.setXY(i, x * uvs, z * uvs); }
  const idx = g.index.array; for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
  g.computeVertexNormals(); return g;
}
// Band entlang eines Linienzugs (Liste [x, z, nx, nz]) zwischen zwei Abständen nach innen
function ribbonGeo(L, o0, o1, y, uvs, closed = false) {
  const pos = [], uv = [], idx = []; let s = 0;
  L.forEach(([x, z, nx, nz], i) => { if (i) s += Math.hypot(x - L[i - 1][0], z - L[i - 1][1]); pos.push(x + nx * o0, y, z + nz * o0, x + nx * o1, y, z + nz * o1); uv.push(0, s * uvs, (o1 - o0) * uvs, s * uvs); });
  const n = L.length; for (let i = 0; i < (closed ? n : n - 1); i++) { const a = i * 2, b = ((i + 1) % n) * 2; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  if (g.attributes.normal.getY(0) < 0) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } g.setIndex(idx); g.computeVertexNormals(); }
  return g;
}
function buildDistrict() {
  const ctrl = [[140, 96], [205, 94], [262, 98], [286, 126], [289, 166], [276, 202], [252, 230], [224, 243], [197, 236], [177, 208], [160, 184], [140, 170]];
  const P = SP.poly = spSpline(ctrl, 10);
  // Boden des Bezirks als Streifen aus Kollisionskästen (2 m Raster)
  for (let z = 94; z < 246; z += 2) {
    let run = null;
    for (let x = 138; x <= 292; x += 2) {
      const inside = x < 292 && spInside(x + 1, z + 1);
      if (inside && run == null) run = x;
      if (!inside && run != null) { addBox(run, -3, z, x, 0.15, z + 2, null, { visible: false }); run = null; }
    }
  }
  // Sicht: Sand, Rasen innen, Strand läuft ins Wasser aus
  const pts = P.map((p, i) => { const [nx, nz] = spNormal(P, i); return [p[0], p[1], nx, nz]; });
  SP.pts = pts;
  addGeo('sand', flatShapeGeo(P, 0.15, 1 / 6), new Matrix4(), '#ffffff');
  const inner = SP.inner = pts.map(([x, z, nx, nz]) => [x + nx * 18, z + nz * 18]).filter(([x, z]) => spInside(x, z) && P.every(([px, pz]) => (px - x) ** 2 + (pz - z) ** 2 > 16.5 ** 2));
  addGeo('grass', flatShapeGeo(inner, 0.165, 1 / 6), new Matrix4(), '#ffffff');
  { const shore = ribbonGeo(pts, 0, -6, 0, 1 / 6, true), p = shore.attributes.position; for (let i = 1; i < p.count; i += 2) p.setY(i, -1.6); for (let i = 0; i < p.count; i += 2) p.setY(i, 0.15); shore.computeVertexNormals(); addGeo('sand', shore, new Matrix4(), '#e9d6a8'); }
  // Fernboden und Meer neu verteilen: östlich der Stadt liegt jetzt Wasser statt Erde
  farGround.geometry.dispose(); farGround.geometry = new THREE.PlaneGeometry(1350, 1240); farGround.position.set(-525, -0.06, 167 - 620);
  const g2 = new THREE.Mesh(new THREE.PlaneGeometry(1050, 1163), farGround.material); g2.rotation.x = -Math.PI / 2; g2.position.set(675, -0.06, 90 - 581.5); scene.add(g2);
  const sea2 = new THREE.Mesh(new THREE.PlaneGeometry(1050, 78), waterMat); sea2.rotation.x = -Math.PI / 2; sea2.position.set(675, -0.7, 128); sea2.receiveShadow = true; scene.add(sea2);
  // Nordgrenze: Natursteinmauer mit Hecke
  addBox(144, 0, 88, 320, 4.5, 93, 'concrete', { col: '#c9b8a6' });
  for (let x = 152; x < 300; x += 5.5) bush(x, 94.6, 0.9);
  // Promenade entlang der Küste (nicht an der Mauer)
  const coast = pts.filter(([x, z]) => z > 108 && x > 143);
  addGeo('pavers', ribbonGeo(coast, 6, 11, 0.19, 1 / 3), new Matrix4(), '#e8d4c0');
  addGeo('plain', ribbonGeo(coast, 5.8, 6.05, 0.23, 1), new Matrix4(), '#f4f1ec');
  let acc = 0, k = 0;
  for (let i = 1; i < coast.length; i++) {
    const [x, z, nx, nz] = coast[i]; acc += Math.hypot(x - coast[i - 1][0], z - coast[i - 1][1]);
    if (acc < 8) continue; acc = 0; k++;
    if (k % 2 === 0) lamp(x + nx * 11.6, z + nz * 11.6, Math.atan2(-nx, -nz));
    else palm(x + nx * 3.2, z + nz * 3.2);
    if (k % 5 === 3) bench(x + nx * 12.2, z + nz * 12.2, Math.atan2(-nx, -nz) + Math.PI);
    if (k % 4 === 1) bush(x + nx * 14, z + nz * 14, 0.8);
  }
  // Palmen im Park
  for (let i = 0; i < 60; i++) { const x = 150 + rnd() * 135, z = 100 + rnd() * 140; if (spInside(x, z, inner) && !(x > 160 && x < 262 && z < 124)) palm(x, z); }
  // Platz an der Spitze mit Riesenrad
  const PX = 222, PZ = 214;
  addGeo('pavers', new THREE.CylinderGeometry(13, 13, 0.06, 48), M4(PX, 0.2, PZ), '#f0dcc6');
  addGeo('plain', new THREE.TorusGeometry(13, 0.12, 6, 64), M4(PX, 0.24, PZ, 0, 1, 1, 1, Math.PI / 2), '#f4f1ec');
  addGeo('concrete', new THREE.CylinderGeometry(2.2, 2.4, 0.6, 24), M4(PX - 6, 0.45, PZ - 2), '#e9dfcf');
  addGeo('glow', new THREE.CylinderGeometry(1.9, 1.9, 0.05, 24), M4(PX - 6, 0.76, PZ - 2), '#7fe3ff');
  addBox(PX - 8.2, 0.15, PZ - 4.2, PX - 3.8, 0.75, PZ + 0.2, null, { visible: false });
  for (const [dx, dz, ry] of [[-4, 9, 0], [5, 9, 0], [-11, 3, Math.PI / 2]]) bench(PX + dx, PZ + dz, ry);
  neonSign(PX - 6, 3.2, PZ - 2, Math.PI / 4, 'SUNSET POINT', '#ff7a3d');
  // Riesenrad (dreht sich, Gondeln bleiben waagerecht, nachts mit Lichterkranz)
  const WX = PX + 14, WY = 17.5, WZ = PZ - 6, R = 14;
  for (const sx of [-2.2, 2.2]) for (const sz of [-1, 1]) { const leg = new THREE.CylinderGeometry(0.28, 0.4, 19.5, 10); leg.rotateX(sz * 0.36); addGeo('metal', leg, M4(WX + sx, 9.2, WZ + sz * 3.4), '#f4f1ec'); addBox(WX + sx - 0.4, 0, WZ + sz * 6.8 - 0.4, WX + sx + 0.4, 3, WZ + sz * 6.8 + 0.4, null, { visible: false }); }
  addGeo('metal', new THREE.CylinderGeometry(0.5, 0.5, 5.4, 16), M4(WX, WY, WZ, 0, 1, 1, 1, 0, Math.PI / 2), '#c8ccd2');
  addBox(PX + 9, 0.15, PZ - 12, PX + 19, 0.5, PZ, 'concrete', { col: '#d9d4cc' });
  const wheel = new THREE.Group(); wheel.position.set(WX, WY, WZ);
  const rimMat = new THREE.MeshStandardMaterial({ color: '#f4f1ec', metalness: 0.5, roughness: 0.35 });
  for (const sx of [-1.3, 1.3]) { const t = new THREE.Mesh(new THREE.TorusGeometry(R, 0.22, 8, 72), rimMat); t.rotation.y = Math.PI / 2; t.position.x = sx; t.castShadow = true; wheel.add(t); const t2 = new THREE.Mesh(new THREE.TorusGeometry(R * 0.55, 0.12, 6, 48), rimMat); t2.rotation.y = Math.PI / 2; t2.position.x = sx; wheel.add(t2); }
  const spokeG = new THREE.CylinderGeometry(0.06, 0.06, R, 5); spokeG.translate(0, R / 2, 0);
  const lightG = new THREE.SphereGeometry(0.16, 8, 6), lightM = new THREE.MeshBasicMaterial({ color: '#ffd38a', toneMapped: false }); SP.lightM = lightM;
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; for (const sx of [-1.3, 1.3]) { const s = new THREE.Mesh(spokeG, rimMat); s.position.x = sx; s.rotation.x = a; wheel.add(s); } }
  for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; for (const sx of [-1.45, 1.45]) { const l = new THREE.Mesh(lightG, lightM); l.position.set(sx, Math.cos(a) * R, Math.sin(a) * R); wheel.add(l); } }
  mergeChildren(wheel);   // 148 Einzelteile (Felgen, Speichen, Lichter) → 2 Netze, das Rad dreht sich als Ganzes
  scene.add(wheel); SP.wheel = wheel;
  const gcols = ['#ff4fa0', '#2fd6f0', '#ffc93c', '#7dff6a', '#ff7a3d', '#8f7bff'];
  for (let i = 0; i < 16; i++) {
    const g = new THREE.Group(), c = new THREE.Mesh(roundedBoxGeo(1.6, 1.5, 1.4, 0.25, 2), new THREE.MeshStandardMaterial({ color: gcols[i % gcols.length], roughness: 0.4, metalness: 0.2 }));
    c.position.y = -1.3; c.castShadow = true; g.add(c);
    const w = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.55, 1.2), MATERIALS.glass); w.position.y = -1.05; g.add(w);
    const hang = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.6, 5), rimMat); hang.position.y = -0.3; g.add(hang);
    scene.add(g); SP.gondolas.push({ g, a: i / 16 * Math.PI * 2 });
  }
  // Villen mit Pool (moderne Kuben, Holz, Glas)
  [[173, 112, '#f4f1ec'], [198, 109, '#efe6da'], [223, 107, '#f4f1ec'], [248, 111, '#e9e6e1']].forEach(([x, z, col], i) => {
    addBox(x - 7, 0.15, z - 5, x + 7, 3.6, z + 3, 'plain', { col });
    addBox(x - 7.4, 3.6, z - 5.4, x + 7.4, 3.9, z + 3.4, 'plain', { col: '#f8f6f2' });
    addBox(x - 4.5 - (i % 2) * 2, 3.9, z - 5, x + 5.5 - (i % 2) * 2, 7.2, z + 2, 'plain', { col });
    addBox(x - 4.8 - (i % 2) * 2, 7.2, z - 5.3, x + 5.8 - (i % 2) * 2, 7.45, z + 2.3, 'plain', { col: '#f8f6f2' });
    addGeo('glass', new THREE.BoxGeometry(11, 2.6, 0.08), M4(x - 0.5, 1.6, z + 3.05), '#ffffff');
    addGeo('glass', new THREE.BoxGeometry(8.6, 2.5, 0.08), M4(x + 0.5 - (i % 2) * 2, 5.4, z + 2.05), '#ffffff');
    addGeo('wood', new THREE.BoxGeometry(2.6, 3.3, 0.1), M4(x + 5.3, 1.9, z + 3.07), '#a0724b');
    addGeo('glow', new THREE.BoxGeometry(10.6, 0.05, 0.05), M4(x - 0.4 - (i % 2) * 2, 3.86, z + 3.45), '#ffe2b0');
    // Terrasse und Pool
    addBox(x - 7, 0.15, z + 3, x + 7, 0.3, z + 12, 'wood', { col: '#b98a5a' });
    addGeo('plain', new THREE.BoxGeometry(8.4, 0.2, 4.4), M4(x - 1.2, 0.35, z + 8), '#f4f1ec');
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(8, 4), new THREE.MeshStandardMaterial({ color: '#34c3dd', roughness: 0.05, metalness: 0.1, normalMap: TEX.water, normalScale: new THREE.Vector2(0.25, 0.25), emissive: '#0b5a6a', emissiveIntensity: 0.25 }));
    pool.rotation.x = -Math.PI / 2; pool.position.set(x - 1.2, 0.46, z + 8); scene.add(pool);
    for (const dx of [3.8, 5.3]) addGeo('cloth', roundedBoxGeo(0.7, 0.25, 1.8, 0.08, 1), M4(x + dx, 0.45, z + 9.5, 0, 1, 1, 1, -0.15), '#f4f1ec');
    palm(x + 6.2, z + 11); palm(x - 6.5, z + 11);
    parkedCar(x - 9.5, z - 1, 0, i % 2 ? 'sport' : 'suv', i % 2 ? '#111113' : '#f2f2f2', 0.15);
  });
  // Segelyachten in der Bucht
  [[205, 268, 0.4, 1.2, 0], [300, 205, -1.2, 1, 1], [118, 205, 1.9, 0.9, 2], [262, 252, 2.4, 0.8, 3]].forEach(([x, z, ry, s, k]) => {
    const b = makeSailboat(k); b.position.set(x, WATER_Y + 0.02, z); b.rotation.y = ry; b.scale.setScalar(s); scene.add(b);
    SP.boats.push({ b, ph: rnd() * 6 });
  });
  // ein paar Leute am Platz
  NPC_SPOTS.still.push([PX - 2, PZ + 6, Math.PI, 'look'], [PX + 3.2, PZ + 4.5, -2.3, 'talk'], [PX + 2.2, PZ + 5.6, 0.85, 'listen'], [PX - 9, PZ - 6, 1.2, 'phone']);
}
function updateDistrict(dt) {
  const t = performance.now() / 1000;
  if (SP.wheel) {
    const a = t * 0.05; SP.wheel.rotation.x = a;
    for (const G of SP.gondolas) { const b = G.a + a, R = 14; G.g.position.set(SP.wheel.position.x, SP.wheel.position.y + Math.cos(b) * R, SP.wheel.position.z + Math.sin(b) * R); }
    SP.lightM.color.set(HOME.night ? '#ffe1a8' : '#ffd38a').multiplyScalar(HOME.night ? 2.6 : 1);
  }
  for (const B of SP.boats) { B.b.position.y = WATER_Y + 0.02 + Math.sin(t * 0.8 + B.ph) * 0.08; B.b.rotation.z = Math.sin(t * 0.6 + B.ph) * 0.035; B.b.rotation.x = Math.sin(t * 0.5 + B.ph * 1.7) * 0.015; }
}
// Karte: Halbinsel, Rasen und Promenade
function drawDistrictMap(g) {
  const T = ([x, z]) => [(x - MAP_X0) * MAP_S, (z - MAP_Z0) * MAP_S];
  const poly = (P, col) => { g.fillStyle = col; g.beginPath(); P.forEach((p, i) => { const [a, b] = T(p); i ? g.lineTo(a, b) : g.moveTo(a, b); }); g.closePath(); g.fill(); };
  poly(SP.poly, '#d6bd88'); poly(SP.inner, '#4f8a3a');
  g.strokeStyle = '#e8cdb4'; g.lineWidth = 5 * MAP_S / 2; g.beginPath();
  SP.pts.filter(([x, z]) => z > 108 && x > 143).forEach(([x, z, nx, nz], i) => { const [a, b] = T([x + nx * 8.5, z + nz * 8.5]); i ? g.lineTo(a, b) : g.moveTo(a, b); }); g.stroke();
}

// ---------- Segelyacht (10 m): Rumpf mit spitzem Bug, Wasserpass-Streifen, Teakdeck, Kajüte, Mast mit Baum, Großsegel mit Bauch, Fock, Wanten ----------
function makeSailboat(k = 0) {
  const pal = [
    { hull: '#f6f6f3', band: '#13294b', sail: '#fbfaf5', jib: '#fbfaf5', trim: '#13294b' },
    { hull: '#13294b', band: '#e9e4d6', sail: '#f4eee0', jib: '#f4eee0', trim: '#c9a25a' },
    { hull: '#f6f6f3', band: '#b3262d', sail: '#fbfaf5', jib: '#ffd25e', trim: '#b3262d' },
    { hull: '#1f4a3c', band: '#f0ead8', sail: '#f7f2e6', jib: '#f7f2e6', trim: '#d8b25a' }][k % 4];
  const g = new THREE.Group(), L = 10, B = 3.3, NS = 26, NK = 14;
  const half = u => { const z = u * 2 - 1; return z > 0 ? B / 2 * Math.pow(1 - z, 0.55) * (1 - 0.15 * z) : B / 2 * (1 - 0.22 * z * z); };   // halbe Breite: vorn spitz, hinten breites Heck
  const sheer = u => 0.95 + 0.35 * Math.pow(Math.max(0, u * 2 - 1), 2) + 0.06 * Math.pow(Math.max(0, 1 - u * 2), 2);   // Deckslinie steigt zum Bug
  const draft = u => 0.75 * Math.sin(Math.PI * Math.min(1, u * 1.08)) + 0.1;
  const pos = [], col = [], idx = [], cH = new THREE.Color(pal.hull), cB = new THREE.Color(pal.band), cA = new THREE.Color('#7a1f1f');
  for (let i = 0; i <= NS; i++) {
    const u = i / NS, z = (u - 0.5) * L, w = Math.max(0.01, half(u)), h = sheer(u), d = draft(u);
    for (let j = 0; j <= NK; j++) {
      const f = -Math.PI / 2 + Math.PI * j / NK, c = Math.cos(f), x = w * Math.sin(f) * (0.75 + 0.25 * Math.pow(c, 0.3)), y = h - (h + d) * Math.pow(c, 1.6);
      pos.push(x, y, z); const cc = y < -0.02 ? cA : y < 0.22 ? cB : cH; col.push(cc.r, cc.g, cc.b);
    }
  }
  for (let i = 0; i < NS; i++) for (let j = 0; j < NK; j++) { const a = i * (NK + 1) + j, b2 = a + NK + 1; idx.push(a, b2, a + 1, a + 1, b2, b2 + 1); }
  const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); hg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); hg.setIndex(idx); hg.computeVertexNormals();
  const hull = new THREE.Mesh(hg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.25, metalness: 0.05, side: THREE.DoubleSide })); g.add(hull);
  // Heckspiegel
  const tr = new THREE.Shape(); for (let j = 0; j <= NK; j++) { const q = j * 3; j ? tr.lineTo(pos[q], pos[q + 1]) : tr.moveTo(pos[q], pos[q + 1]); }
  const trans = new THREE.Mesh(new THREE.ShapeGeometry(tr), new THREE.MeshStandardMaterial({ color: pal.hull, roughness: 0.3, side: THREE.DoubleSide })); trans.position.z = -L / 2; g.add(trans);
  // Teakdeck (Umriss der Deckskante)
  const dk = new THREE.Shape(); for (let i = 0; i <= NS; i++) { const u = i / NS; dk[i ? 'lineTo' : 'moveTo'](half(u) * 0.98, (u - 0.5) * L); } for (let i = NS; i >= 0; i--) { const u = i / NS; dk.lineTo(-half(u) * 0.98, (u - 0.5) * L); }
  const deckG = new THREE.ShapeGeometry(dk, 1); deckG.rotateX(Math.PI / 2);
  const deck = new THREE.Mesh(deckG, new THREE.MeshStandardMaterial({ color: '#b8875a', roughness: 0.75, side: THREE.DoubleSide })); deck.position.y = 0.97; g.add(deck);
  // Fußleiste und Relingsdraht
  const M = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.4 }, o)), steel = M('#c9ced6', { metalness: 0.8, roughness: 0.3 });
  const rail = []; for (const sd of [-1, 1]) for (let i = 2; i <= NS - 3; i += 3) { const u = i / NS, x = sd * half(u) * 0.93, z = (u - 0.5) * L, y = sheer(u); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.6, 5), steel); st.position.set(x, y + 0.3, z); g.add(st); rail.push(new Vector3(x, y + 0.6, z)); }
  // Kajüte mit Fensterband, Cockpit dahinter
  const cab = new THREE.Mesh(roundedBoxGeo(1.9, 0.55, 3.6, 0.18, 2), M('#f4f2ec', { roughness: 0.35 })); cab.position.set(0, 1.25, 0.4); g.add(cab);
  for (const sd of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.16, 2.4), M('#1b2430', { roughness: 0.1, metalness: 0.4 })); w.position.set(sd * 0.96, 1.3, 0.4); g.add(w); }
  const cock = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.3, 2.4), M('#8f6a46', { roughness: 0.8 })); cock.position.set(0, 0.88, -2.9); g.add(cock);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.03, 6, 20), steel); wheel.position.set(0, 1.45, -3.6); g.add(wheel);
  // Mast, Baum, Saling
  const mastH = 13, mx = 0, mz = 1.6;
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, mastH, 8), M('#d9dde3', { metalness: 0.6, roughness: 0.35 })); mast.position.set(mx, 1 + mastH / 2, mz); g.add(mast);
  const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.2, 6), M('#d9dde3', { metalness: 0.6, roughness: 0.35 })); boom.rotation.x = Math.PI / 2; boom.position.set(mx, 2.25, mz - 2.1); g.add(boom);
  const spr = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.05, 0.06), steel); spr.position.set(mx, 1 + mastH * 0.58, mz); g.add(spr);
  // Großsegel: Gitter zwischen Mast (Vorliek) und Baum (Unterliek) mit leichtem Bauch zur Leeseite
  const sp = [], si = [], NU = 10, NV = 12, top = 1 + mastH - 0.4, foot = 2.35;
  for (let a = 0; a <= NV; a++) for (let c = 0; c <= NU; c++) {
    const v = a / NV, uu = c / NU, y = foot + (top - foot) * v, len = 4.0 * (1 - v) + 0.25 * v, z = mz - 0.1 - uu * len;
    const belly = 0.42 * Math.sin(Math.PI * uu) * Math.sin(Math.PI * Math.min(1, v * 1.1 + 0.05)) * (1 - 0.6 * v);
    sp.push(mx + belly, y, z);
  }
  for (let a = 0; a < NV; a++) for (let c = 0; c < NU; c++) { const p0 = a * (NU + 1) + c, p1 = p0 + NU + 1; si.push(p0, p1, p0 + 1, p0 + 1, p1, p1 + 1); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); sg.setIndex(si); sg.computeVertexNormals();
  const sailM = M(pal.sail, { roughness: 0.85, side: THREE.DoubleSide }); g.add(new THREE.Mesh(sg, sailM));
  // Fock: vom Vorstag (Bug zur Mastspitze) nach achtern, ebenfalls gewölbt
  const bow = new Vector3(0, sheer(1) + 0.05, L / 2 - 0.15), head = new Vector3(mx, 1 + mastH * 0.86, mz + 0.05), clew = new Vector3(0.55, 1.35, mz - 0.6);
  const jp = [], ji = [], NJ = 10;
  for (let a = 0; a <= NJ; a++) for (let c = 0; c <= NJ - a; c++) {
    const v = a / NJ, uu = (NJ - a) ? c / (NJ - a) : 0;
    const luff = bow.clone().lerp(head, v), leech = clew.clone().lerp(head, v), p = luff.clone().lerp(leech, uu);
    p.x += 0.35 * Math.sin(Math.PI * uu) * (1 - v); jp.push(p.x, p.y, p.z);
  }
  let o0 = 0; for (let a = 0; a < NJ; a++) { const n = NJ - a + 1, o1 = o0 + n; for (let c = 0; c < n - 1; c++) { ji.push(o0 + c, o1 + c, o0 + c + 1); if (c < n - 2) ji.push(o0 + c + 1, o1 + c, o1 + c + 1); } o0 = o1; }
  const jg = new THREE.BufferGeometry(); jg.setAttribute('position', new THREE.Float32BufferAttribute(jp, 3)); jg.setIndex(ji); jg.computeVertexNormals();
  g.add(new THREE.Mesh(jg, M(pal.jib, { roughness: 0.85, side: THREE.DoubleSide })));
  // Takelage: Vorstag, Achterstag, Wanten über die Saling; Relingsdraht
  const mt = new Vector3(mx, 1 + mastH - 0.1, mz), lines = [bow, head, mt, new Vector3(0, sheer(0) + 0.1, -L / 2 + 0.1)];
  for (const sd of [-1, 1]) { const sl = new Vector3(mx + sd * 0.8, 1 + mastH * 0.58, mz), ch = new Vector3(sd * half(0.66) * 0.95, sheer(0.66), mz); lines.push(mt, sl, sl, ch); }
  for (const sd of [-1, 1]) { const R = rail.filter(p => Math.sign(p.x) === sd); for (let i = 0; i < R.length - 1; i++) lines.push(R[i], R[i + 1]); }
  g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(lines), new THREE.LineBasicMaterial({ color: '#3a3f46' })));
  // Zierstreifen unter der Deckskante
  const sl2 = []; for (const sd of [-1, 1]) for (let i = 0; i < NS; i++) { const u0 = i / NS, u1 = (i + 1) / NS; sl2.push(new Vector3(sd * half(u0) * 1.003, sheer(u0) - 0.1, (u0 - 0.5) * L), new Vector3(sd * half(u1) * 1.003, sheer(u1) - 0.1, (u1 - 0.5) * L)); }
  g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(sl2), new THREE.LineBasicMaterial({ color: pal.trim })));
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}
