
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
  // Yachten in der Bucht
  for (const [x, z, ry, s] of [[205, 268, 0.4, 1.2], [300, 205, -1.2, 1], [118, 205, 1.9, 0.9], [262, 252, 2.4, 0.8]]) {
    const b = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.1, 10, 12, 1, false, 0, Math.PI), new THREE.MeshStandardMaterial({ color: '#f8f8f6', roughness: 0.3, side: THREE.DoubleSide }));
    hull.rotation.z = Math.PI / 2; hull.rotation.y = Math.PI / 2; hull.scale.set(1, 1, 0.9); hull.position.y = 0.4; b.add(hull);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.15, 9.2), new THREE.MeshStandardMaterial({ color: '#b98a5a', roughness: 0.7 })); deck.position.y = 0.45; b.add(deck);
    const cab = new THREE.Mesh(roundedBoxGeo(2.2, 1.2, 4, 0.3, 2), new THREE.MeshStandardMaterial({ color: '#f4f1ec', roughness: 0.4 })); cab.position.set(0, 1.1, -0.5); b.add(cab);
    const win = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.4, 3.2), MATERIALS.glass); win.position.set(0, 1.25, -0.5); b.add(win);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 9, 6), rimMat); mast.position.set(0, 5, 1); b.add(mast);
    const sail = new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([new Vector3(0, 1.6, 1.2), new Vector3(0, 9.2, 1.1), new Vector3(0, 1.6, 4.4)]), new THREE.MeshStandardMaterial({ color: '#fbfaf7', side: THREE.DoubleSide, roughness: 0.8 }));
    sail.geometry.computeVertexNormals(); b.add(sail);
    b.position.set(x, -0.55, z); b.rotation.y = ry; b.scale.setScalar(s); b.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(b);
    SP.boats.push({ b, ph: rnd() * 6 });
  }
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
  for (const B of SP.boats) { B.b.position.y = -0.55 + Math.sin(t * 0.8 + B.ph) * 0.12; B.b.rotation.z = Math.sin(t * 0.6 + B.ph) * 0.03; }
}
// Karte: Halbinsel, Rasen und Promenade
function drawDistrictMap(g) {
  const T = ([x, z]) => [(x - MAP_X0) * MAP_S, (z - MAP_Z0) * MAP_S];
  const poly = (P, col) => { g.fillStyle = col; g.beginPath(); P.forEach((p, i) => { const [a, b] = T(p); i ? g.lineTo(a, b) : g.moveTo(a, b); }); g.closePath(); g.fill(); };
  poly(SP.poly, '#d6bd88'); poly(SP.inner, '#4f8a3a');
  g.strokeStyle = '#e8cdb4'; g.lineWidth = 5 * MAP_S / 2; g.beginPath();
  SP.pts.filter(([x, z]) => z > 108 && x > 143).forEach(([x, z, nx, nz], i) => { const [a, b] = T([x + nx * 8.5, z + nz * 8.5]); i ? g.lineTo(a, b) : g.moveTo(a, b); }); g.stroke();
}
