// ===================================================================
// Teil C: Stadtplan, Aufgaben-Schauplätze, Spielobjekte
// ===================================================================
const crates = [], buttons = [], doors = [], lasers = [], jammers = [], switches = [], pickups = [], dynamics = [];
const AREA = {};   // benannte Orte für Aufgaben

function makeMarkerMat(col) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false,
    uniforms: { col: { value: new Color(col) }, t: { value: 0 } },
    vertexShader: 'varying vec2 vu; void main(){ vu=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform vec3 col; uniform float t; varying vec2 vu; void main(){ float a = pow(1.-vu.y, 1.6)*.75; a *= .8+.2*sin(vu.y*30.-t*4.); gl_FragColor=vec4(col*a*1.4, a); }'
  });
}
const markerMats = [];
function makeMarker(col = '#ffcf3a', label = '') {
  const g = new THREE.Group();
  const mm = makeMarkerMat(col); markerMats.push(mm);
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 2.2, 32, 1, true), mm); cyl.position.y = 1.1; g.add(cyl);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1.25, 32), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.35, depthWrite: false, toneMapped: false }));
  disc.rotation.x = -Math.PI / 2; disc.position.y = 0.03; g.add(disc);
  const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.8, 4), new THREE.MeshBasicMaterial({ color: col, toneMapped: false }));
  arrow.rotation.x = Math.PI; arrow.position.y = 3.4; g.add(arrow); g.userData.arrow = arrow;
  if (label) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: textTex(label, { w: 256, h: 128, size: 92, color: '#fff', glow: '#000', stroke: '#000' }), depthWrite: false, toneMapped: false }));
    sp.scale.set(2, 1, 1); sp.position.y = 4.5; g.add(sp);
  }
  g.visible = false; scene.add(g); return g;
}

// ---------- Spielobjekte ----------
const crateGeo = roundedBoxGeo(0.8, 0.8, 0.8, 0.06, 3);
const crateMat = new THREE.MeshStandardMaterial({ map: TEX.crate, roughness: 0.8 });
function addCrate(id, x, y, z, mission) {
  const mesh = new THREE.Mesh(crateGeo, crateMat); mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh);
  const c = { id, mission, spawn: new Vector3(x, y + 0.4, z), mesh, owner: 0, remote: null, netT: 0, settled: 0 };
  c.body = makeBody(new Vector3(x, y + 0.4, z), new Vector3(0.4, 0.4, 0.4), 'crate');
  c.body.crate = c;
  c.box = { min: new Vector3(), max: new Vector3(), solid: true, dyn: true, tag: 'crate', crate: c };
  crates.push(c); return c;
}
function addButton(id, x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.14, 24), new THREE.MeshStandardMaterial({ color: '#3a3d44', roughness: 0.5, metalness: 0.5 }));
  base.position.y = 0.07; g.add(base);
  const plateMat = new THREE.MeshStandardMaterial({ color: '#d9312f', emissive: '#ff2a1f', emissiveIntensity: 0.6, roughness: 0.4 });
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.12, 24), plateMat); plate.position.y = 0.18; g.add(plate);
  base.receiveShadow = plate.receiveShadow = true; scene.add(g);
  const b = { id, pos: new Vector3(x, y, z), pressed: false, plate, plateMat, was: false };
  buttons.push(b); return b;
}
function addDoor(id, x0, y0, z0, x1, y1, z1, o = {}) {
  const min = new Vector3(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), max = new Vector3(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1));
  const size = max.clone().sub(min);
  const mat = o.mat === 'fence' ? new THREE.MeshStandardMaterial({ map: TEX.fence, alphaTest: 0.45, side: THREE.DoubleSide, metalness: 0.4, roughness: 0.6 })
    : new THREE.MeshStandardMaterial({ map: TEX.metal, color: o.col || '#9aa3ad', roughness: 0.45, metalness: 0.6 });
  if (o.mat === 'fence') { mat.map = TEX.fence.clone(); mat.map.needsUpdate = true; mat.map.repeat.set(size.x + size.z, size.y).multiplyScalar(0.4); }
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(size.x, size.y, size.z), mat);
  mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh);
  if (o.stripe) { const s = new THREE.Mesh(new THREE.BoxGeometry(size.x + 0.02, 0.25, size.z + 0.02), new THREE.MeshStandardMaterial({ map: TEX.stripes })); s.position.y = -size.y / 2 + 0.125; mesh.add(s); }
  const d = { id, cmin: min, cmax: max, size, mesh, open: 0, target: 0, travel: o.travel || size.y - 0.3, slide: o.slide || null, speed: o.speed || 0.7, cond: o.cond || null, timer: 0, shoot: o.mat === 'fence', box: { min: min.clone(), max: max.clone(), solid: true, dyn: true, tag: 'door', shoot: o.mat === 'fence' }, sndT: 0 };
  doors.push(d); dynamics.push(d.box); return d;
}
function addLaser(id, segs) {
  const g = new THREE.Group(); scene.add(g);
  const beamMat = new THREE.MeshBasicMaterial({ color: '#ff2020', toneMapped: false });
  const glowMat = new THREE.MeshBasicMaterial({ color: '#ff3030', transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const list = [];
  for (const [a, b] of segs) {
    const A = new Vector3(...a), B = new Vector3(...b), len = A.distanceTo(B), mid = A.clone().add(B).multiplyScalar(0.5);
    const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), B.clone().sub(A).normalize());
    const m1 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, len, 5, 1, true), beamMat); m1.position.copy(mid); m1.quaternion.copy(q); g.add(m1);
    const m2 = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, len, 6, 1, true), glowMat); m2.position.copy(mid); m2.quaternion.copy(q); g.add(m2);
    list.push([A, B]);
  }
  const l = { id, segs: list, active: true, group: g };
  lasers.push(l); return l;
}
const jamMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  uniforms: { t: { value: 0 } },
  vertexShader: 'varying vec3 wp; void main(){ vec4 w = modelMatrix*vec4(position,1.); wp=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
  fragmentShader: 'uniform float t; varying vec3 wp; void main(){ float s = sin((wp.x+wp.z)*6. + wp.y*3. - t*5.)*.5+.5; float f = sin(wp.y*22.+t*9.)*.5+.5; float a = .12 + s*.12 + f*.08; gl_FragColor = vec4(vec3(.35,.7,1.)*a*1.6, a); }'
});
function addJammer(x0, y0, z0, x1, y1, z1) {
  const box = { min: new Vector3(x0, y0, z0), max: new Vector3(x1, y1, z1) };
  const s = box.max.clone().sub(box.min);
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(s.x, s.y, s.z), jamMat); mesh.position.copy(box.min).add(s.clone().multiplyScalar(0.5)); scene.add(mesh);
  if (x1 - x0 >= z1 - z0) { addBox(x0 - 0.15, y0, z0 - 0.2, x0, y1 + 0.2, z1 + 0.2, 'metal', { col: '#6aa6ff' }); addBox(x1, y0, z0 - 0.2, x1 + 0.15, y1 + 0.2, z1 + 0.2, 'metal', { col: '#6aa6ff' }); }
  else { addBox(x0 - 0.2, y0, z0 - 0.15, x1 + 0.2, y1 + 0.2, z0, 'metal', { col: '#6aa6ff' }); addBox(x0 - 0.2, y0, z1, x1 + 0.2, y1 + 0.2, z1 + 0.15, 'metal', { col: '#6aa6ff' }); }
  jammers.push({ box, mesh, inside: false });
}
function addSwitch(id, x, y, z, ry, label, onUse) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry;
  const ped = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.1, 0.4), new THREE.MeshStandardMaterial({ color: '#2f3238', metalness: 0.5, roughness: 0.5 })); ped.position.y = 0.55; g.add(ped);
  const btnMat = new THREE.MeshStandardMaterial({ color: '#ffcf3a', emissive: '#ffb000', emissiveIntensity: 0.8 });
  const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 16), btnMat); btn.rotation.x = Math.PI / 2; btn.position.set(0, 0.95, 0.22); g.add(btn);
  ped.castShadow = true; scene.add(g);
  addBox(x - 0.3, y, z - 0.3, x + 0.3, y + 1.1, z + 0.3, null, { visible: false, tag: 'switch' });
  const s = { id, pos: new Vector3(x, y + 0.95, z), label, onUse, btnMat, used: false, enabled: true };
  switches.push(s); return s;
}
const cashGeo = new THREE.BoxGeometry(0.5, 0.18, 0.26);
const cashMat = new THREE.MeshStandardMaterial({ color: '#4caf50', emissive: '#2a7a2e', emissiveIntensity: 0.6, roughness: 0.6 });
function addCash(id, x, y, z, value = 500) {
  const g = new THREE.Group(); g.position.set(x, y, z);
  for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(cashGeo, cashMat); m.position.y = i * 0.19 - 0.19; m.rotation.y = i * 0.3; g.add(m); }
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW_TEX, color: '#7dff6a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.7 }));
  glow.scale.set(2, 2, 1); g.add(glow); scene.add(g);
  const p = { id, pos: new Vector3(x, y, z), value, mesh: g, taken: false };
  pickups.push(p); return p;
}
const packages = [];
const pkgGeo = roundedBoxGeo(0.62, 0.5, 0.62, 0.06, 2);
function addPackage(id, x, y, z, item) {
  const g = new THREE.Group(); g.position.set(x, y, z);
  const box = new THREE.Mesh(pkgGeo, new THREE.MeshStandardMaterial({ color: '#ff4fd8', roughness: 0.35, metalness: 0.1, emissive: '#5a0a48', emissiveIntensity: 0.5 })); g.add(box);
  const rib = new THREE.MeshStandardMaterial({ color: '#ffe36b', roughness: 0.3, metalness: 0.4 });
  const r1 = new THREE.Mesh(roundedBoxGeo(0.66, 0.54, 0.1, 0.03, 1), rib), r2 = new THREE.Mesh(roundedBoxGeo(0.1, 0.54, 0.66, 0.03, 1), rib); g.add(r1, r2);
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.035, 8, 16), rib); bow.position.y = 0.3; bow.rotation.y = 0.8; g.add(bow);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW_TEX, color: '#ff7ae6', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.8 })); glow.scale.set(2.4, 2.4, 1); g.add(glow);
  scene.add(g);
  const p = { id, pos: new Vector3(x, y, z), item, mesh: g, taken: false };
  packages.push(p); return p;
}
const GLOW_TEX = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.4, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }, { repeat: false });

function bench(x, z, ry) {
  addGeo('wood', roundedBoxGeo(2.4, 0.12, 0.6, 0.05, 2), M4(x, 0.62, z, ry), '#c98d58');
  addGeo('wood', roundedBoxGeo(2.4, 0.5, 0.1, 0.04, 2), M4(x + Math.sin(ry) * 0.28, 0.95, z + Math.cos(ry) * 0.28, ry, 1, 1, 1, -0.15), '#c98d58');
  for (const t of [-1, 1]) addGeo('metal', roundedBoxGeo(0.1, 0.55, 0.55, 0.04, 2), M4(x + Math.cos(ry) * t, 0.42, z - Math.sin(ry) * t, ry), '#2a2c30');
  addBox(x - 1.2, 0.15, z - 0.3, x + 1.2, 0.68, z + 0.3, null, { visible: false });
}

// ---------- Stadt bauen ----------
function buildCity() {
  addBox(-147, -3, -147, 147, 0, 145, 'asphalt');
  addBox(-147, -3, 145, 60, 0.15, 167, 'pavers', { sideMat: 'concrete' });
  addBox(60, -3, 145, 147, 0.15, 167, 'sand', { sideMat: 'concrete' });
  // Geländer nur an der Hafenpromenade; am Strand läuft der Sand flach ins Wasser (buildShore)
  addBox(-147, 0.15, 166.75, 60, 1.15, 166.85, null, { visible: false, shoot: true });
  const rail = new THREE.CylinderGeometry(0.05, 0.05, 207, 8); rail.rotateZ(Math.PI / 2);
  addGeo('plain', rail, M4(-43.5, 1.12, 166.8), '#f4f4f4'); addGeo('plain', rail, M4(-43.5, 0.65, 166.8, 0, 1, 0.6, 0.6), '#f4f4f4');
  const post = new THREE.CylinderGeometry(0.05, 0.06, 1.0, 8);
  for (let x = -146; x <= 60; x += 3) addGeo('plain', post, M4(x, 0.65, 166.8), '#e0e0e0');
  // Grenzmauern
  addBox(-150, 0, -150, -147, 7, 167, 'brick', { col: '#e9d3b8' });
  addBox(147, 0, -150, 150, 7, -62, 'brick', { col: '#e9d3b8' }); addBox(147, 0, -50, 150, 7, 94, 'brick', { col: '#e9d3b8' });   // Tor zum Duo-Labor; Süden offen: dahinter liegt Sunset Point
  // Nordseite zum Palmera Valley: nur eine niedrige Natursteinmauer mit Abdeckung, breite Öffnung am Taleingang (Neon Street),
  // damit man die Hügel schon aus der Stadt sieht und ohne harte Kante ins Tal kommt
  for (const [a0, a1] of [[-150, -66], [10, 150]]) { addBox(a0, 0, -150, a1, 2.2, -147, 'concrete', { col: '#c9b8a6' }); addBox(a0, 2.2, -150.15, a1, 2.42, -146.85, 'plain', { col: '#e2d6c6', solid: false }); }
  roadMarkings();

  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
    const k = i + ',' + j;
    if (k === '2,2') plaza(); else if (k === '2,1') hotel(); else if (k === '1,2') site(); else if (k === '3,1') bank();
    else if (k === '1,3') park(); else if (k === '3,3') parkingLot(); else if (k === '3,2') station(); else genericBlock(i, j);
  }
  harbor();
  skyline();
  billboards();
}

function plaza() {
  addBox(-23, -1, -23, 23, 0.15, 23, 'sidewalk', { top: 'pavers' });
  addGeo('concrete', new THREE.CylinderGeometry(5, 5.2, 0.75, 32), M4(0, 0.5, 0), '#e9dfcf');
  addBox(-3.6, 0.15, -3.6, 3.6, 0.85, 3.6, null, { visible: false });
  const fw = new THREE.Mesh(new THREE.CircleGeometry(4.6, 32), waterMat); fw.rotation.x = -Math.PI / 2; fw.position.set(0, 0.82, 0); scene.add(fw);
  addGeo('concrete', new THREE.CylinderGeometry(0.5, 0.7, 2.6, 12), M4(0, 2, 0), '#e9dfcf');
  addGeo('concrete', new THREE.CylinderGeometry(1.6, 0.6, 0.5, 20), M4(0, 3.4, 0), '#e9dfcf');
  addBox(-0.6, 0.85, -0.6, 0.6, 3.6, 0.6, null, { visible: false });
  for (let a = 0; a < 10; a++) { const r = 12, an = a / 10 * Math.PI * 2 + 0.3; palm(Math.cos(an) * r, Math.sin(an) * r); }
  for (const [x, z, ry] of [[-8, 16, 0], [8, 16, 0], [-16, -8, Math.PI / 2], [16, 8, -Math.PI / 2]]) bench(x, z, ry);
  for (let a = 0; a < 10; a++) { const r = 12, an = a / 10 * Math.PI * 2 + 0.3 + Math.PI / 10; bush(Math.cos(an) * r, Math.sin(an) * r, 0.8 + rnd() * 0.4); }
  for (let a = 0; a < 16; a++) { const an = a / 16 * Math.PI * 2; bush(Math.cos(an) * 5.9, Math.sin(an) * 5.9, 0.45); }
  // Kiosk & großes Schild
  addBox(14, 0.15, 14, 19, 3.2, 19, null, { visible: false }); addGeo('plain', roundedBoxGeo(5, 3.05, 5, 0.4, 3), M4(16.5, 1.675, 16.5), '#ff70a6'); addGeo('plain', roundedBoxGeo(6.2, 0.35, 6.2, 0.15, 2), M4(16.5, 3.35, 16.5), '#ffffff');
  neonSign(16.5, 4.1, 19.65, 0, 'FIZZ!', '#43e6ff');
  addBox(-19, 0.15, -21.5, -18.6, 7, -21.1, 'metal'); addBox(-5, 0.15, -21.5, -4.6, 7, -21.1, 'metal', {});
  addSign(textTex('PALMERA BAY', { w: 1024, h: 192, size: 150, color: '#fff', glow: '#ff3f8e' }), -11.8, 7.6, -21.2, 15, 2.8, 0);
  addBox(-19, 6.2, -21.45, -4.6, 6.4, -21.15, 'metal', {});
  sidewalkDecor(0, 0, '');
  AREA.spawn = { pos: new Vector3(0, 0.15, 16.5), yaw: 0 };
  // Boutique: jetzt im Erdgeschoss des Hauses gegenüber (c2_boutique.js)
}

function hotel() {
  const cx = 0, cz = -56;
  addBox(cx - 23, -1, cz - 23, cx + 23, 0.15, cz + 23, 'sidewalk');
  building(-15, -72, 15, -48, 12, { facade: 'facade1', col: '#f7d6e0', noProps: true, parCol: '#ffffff', parH: 1.0, round: 3, parColl: true });
  addBox(-8, 12, -62, 8, 17.6, -54, 'facade2', { visible: false }); roundedPrism('facade2', -8, -62, 8, -54, 12, 17.6, 1.5, '#bfe7ff', { topMat: 'roof', topCol: '#ffffff' }); roundedPrism('plain', -8, -62, 8, -54, 17.4, 17.8, 1.5, '#ffffff', { out: 0.15, bottom: true, topMat: 'roof', topCol: '#ffffff' }); // Penthouse
  AREA.hotelRoofPanel = panel(-6, 12, -54, 6, 17.3, -53.7, { col: '#ffffff' });
  AREA.hotelDoorPanel = panel(6, 0.15, -48, 12, 4.4, -47.6);
  addSign(textTex('HOTEL PALMERA', { w: 1024, h: 160, size: 120, color: '#fff', glow: '#43e6ff' }), 0, 9.6, -47.9, 13, 2, 0);
  awning(-4, -48, 4, -45.5, '#1b998b');
  addBox(-2.5, 0.15, -48.02, 2.5, 3.3, -47.9, 'glass', { solid: false });
  // Pool im Vorhof
  addBox(-14, 0.15, -46, -4, 0.35, -38, 'plain', { col: '#ffffff' });
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(9, 7), new THREE.MeshStandardMaterial({ color: '#3fd0e6', roughness: 0.1, emissive: '#0a5a6a', emissiveIntensity: 0.4 })); pool.rotation.x = -Math.PI / 2; pool.position.set(-9, 0.36, -42); scene.add(pool);
  for (const x of [-18, 18]) for (const z of [-44, -38]) palm(x, z);
  for (let x = -14; x <= 14; x += 2.4) if (Math.abs(x) > 5 && (x < 5 || x > 13)) bush(x, -46.6, 0.75);
  for (const [x, z] of [[-15, -41], [-3, -40], [-3, -44], [2, -40], [5, -42]]) bush(x, z, 0.9);
  rooftopProps(-15, -72, 15, -63, 12);
  sidewalkDecor(cx, cz, '');
}

function site() {
  const cx = -56, cz = 0;
  addBox(-79, -1, -23, -33, 0.15, -20, 'sidewalk'); addBox(-79, -1, 20, -33, 0.15, 23, 'sidewalk');
  addBox(-79, -1, -20, -76, 0.15, 20, 'sidewalk'); addBox(-36, -1, -20, -33, 0.15, 20, 'sidewalk');
  addBox(-76, -1, -20, -36, 0.15, 20, 'sand', { col: '#b4977a' });
  const F = { shoot: true };
  // Südzaun mit Lücke für das Schiebetor des Sungate-Testzentrums (x −69,2 bis −64,8, Tor in n_tests.js)
  addBox(-76, 0.15, -20, -36, 5, -19.9, 'fence', F); addBox(-76, 0.15, 19.9, -69.2, 5, 20, 'fence', F); addBox(-64.8, 0.15, 19.9, -36, 5, 20, 'fence', F);
  addBox(-76, 0.15, -19.9, -75.9, 5, 19.9, 'fence', F);
  addBox(-36.1, 0.15, -19.9, -36, 5, -3, 'fence', F); addBox(-36.1, 0.15, 3, -36, 5, 19.9, 'fence', F);
  for (let z = -20; z <= 20; z += 5) { addBox(-36.15, 0.15, z - 0.08, -35.95, 5.2, z + 0.08, 'metal', { solid: false }); addBox(-76.05, 0.15, z - 0.08, -75.85, 5.2, z + 0.08, 'metal', { solid: false }); }
  for (let x = -76; x <= -36; x += 5) { addBox(x - 0.08, 0.15, -20.05, x + 0.08, 5.2, -19.85, 'metal', { solid: false }); if (x < -69.3 || x > -64.7) addBox(x - 0.08, 0.15, 19.85, x + 0.08, 5.2, 20.05, 'metal', { solid: false }); }
  AREA.siteGate = addDoor('siteGate', -36.1, 0.15, -3, -36, 4.9, 3, { mat: 'fence', slide: new Vector3(0, 0, 6.2), speed: 0.6 });
  // Bauschild-Wand draußen
  addBox(-35, 0.15, 5, -34.4, 5, 15, 'concrete', { col: '#bdb6aa' });
  AREA.sitePanelOut = panel(-34.4, 0.15, 5.5, -34.1, 4.6, 14.5);
  addBox(-35, 5, 4.6, -34.4, 7.2, 15.4, 'plain', { col: '#f4d35e' });
  addSign(textTex(L('CONSTRUCTION', 'BAUSTELLE'), { w: 512, h: 128, size: 92, color: '#1a1a1a', bg: '#f4d35e', glow: '#000' }), -34.38, 6.1, 10, 9, 2, Math.PI / 2, false);
  // Baucontainer (doppelt gestapelt)
  addBox(-48, 0.15, -12, -42, 2.8, -6, 'metal', { col: '#3a86ff' }); addBox(-48, 2.8, -12, -42, 5.45, -6, 'metal', { col: '#fb8500' });
  AREA.sitePanelIn = panel(-42, 0.15, -11.6, -41.7, 4.6, -6.4);
  // Gerüsttreppe auf den Container (Süd­seite): von oben sieht man die helle Wand auf der Betonplattform gut
  { const SC = { col: '#f4c430', shoot: true };
    for (let k = 0; k < 15; k++) { const top = 0.15 + 0.35 * (k + 1), x1 = -39.0 - 0.5 * k; addBox(x1 - 0.5, top - 0.3, -5.95, x1, top, -4.75, 'metal', SC); }
    addBox(-47.6, 5.15, -5.95, -46.5, 5.45, -4.75, 'metal', SC);
    addBox(-47.6, 0.15, -4.75, -38.9, 1.0, -4.65, 'fence', { shoot: true, solid: false });
    for (let k = 0; k <= 8; k++) { const x = -39.0 - k * 1.05, top = 0.15 + 0.35 * Math.min(15, (k * 1.05) / 0.5 + 1); addBox(x - 0.04, 0.15, -4.74, x + 0.04, top + 1.0, -4.66, 'metal', { col: '#d8b020', solid: false }); }
    { const g = new THREE.CylinderGeometry(0.03, 0.03, Math.hypot(8.6, 5.25), 6); g.rotateZ(Math.PI / 2); addGeo('metal', g, M4(-43.3, 3.3, -4.7, 0, 1, 1, 1, 0, -Math.atan2(5.25, 8.6)), '#d8b020'); }
    addBox(-47.7, 0.15, -4.75, -38.9, 6.5, -4.6, null, { visible: false, shoot: true }); }
  // Betonplattform mit Kiste
  addBox(-72, 0.15, -17, -64, 5, -9, 'concrete', { col: '#a8a39b' });
  addBox(-72, 5, -17, -71.6, 9, -9, 'concrete', { col: '#a8a39b', skip: 'b' });
  AREA.sitePanelHigh = panel(-71.6, 5, -16.5, -71.3, 8.8, -9.5);
  addBox(-64.05, 0.15, -17, -63.9, 5, -9, 'stripes', { solid: false });
  addCrate('siteCrate', -67, 5, -13, 'site');
  // Garage mit Rolltor
  const G = { col: '#8fa3b0' };
  addBox(-56, 0.15, 18.6, -44, 5, 19, 'metal', G); addBox(-56, 0.15, 10, -55.6, 5, 19, 'metal', G); addBox(-44.4, 0.15, 10, -44, 5, 19, 'metal', G);
  addBox(-56, 0.15, 10, -52.5, 5, 10.4, 'metal', G); addBox(-47.5, 0.15, 10, -44, 5, 10.4, 'metal', G); addBox(-52.5, 4.1, 10, -47.5, 5, 10.4, 'metal', G);
  addBox(-56.3, 5, 9.7, -43.7, 5.35, 19.3, 'metal', { col: '#5d6b75', skip: '' });
  AREA.siteButton = addButton('siteButton', -50, 0.15, 6.2);
  // Rolltor: geht über den Schalter draußen auf – und von innen immer (Sensor), damit niemand in der Garage eingesperrt wird
  const inGarage = () => { const p = player.body.pos; return p.x > -55.6 && p.x < -44.4 && p.z > 10.3 && p.z < 18.6 && p.y < 5; };
  AREA.siteDoor = addDoor('siteDoor', -52.5, 0.15, 10, -47.5, 4.1, 10.4, { col: '#c9d2da', stripe: true, cond: () => AREA.siteButton.pressed || inGarage() });
  addSwitch('siteGateSw', -38.5, 0.15, 5, -Math.PI / 2, ['Open gate', 'Tor öffnen'], () => { AREA.siteGate.timer = 12; sfx.button(); });
  // Deko
  addBox(-62, 0.15, 12, -58, 1.5, 17, 'plain', { col: '#f4c430' }); addBox(-61.5, 1.5, 13, -59, 2.8, 15.5, 'glass', { solid: false });
  addBox(-61.7, 1.5, 12.8, -58.8, 1.6, 15.7, 'plain', { col: '#f4c430', solid: false });
  for (let k = 0; k < 6; k++) addGeo('plain', new THREE.CylinderGeometry(0.4, 0.4, 6, 10), M4(-70 + k * 0.82, 0.55, 8, 0, 1, 1, 1, 0, Math.PI / 2), '#777d85');
  addBox(-73, 0.15, 5, -66, 1.0, 11, null, { visible: false });
  for (const [x, z] of [[-40, -16], [-38, -16], [-45, 15], [-70, -3]]) addGeo('plain', new THREE.ConeGeometry(0.25, 0.7, 10), M4(x, 0.5, z), '#ff6a00');
  addGeo('sand', new THREE.ConeGeometry(4, 3, 16), M4(-62, 1.5, -2), '#c8a982'); addBox(-65, 0.15, -5, -59, 2.0, 1, null, { visible: false });
  for (const [x, z] of [[-34.5, -18], [-34.5, 18], [-56, -21.6], [-56, 21.6], [-77.5, 0]]) lamp(x, z, x > -40 ? Math.PI / 2 : 0);
  palm(-77.5, -12); palm(-77.5, 12);
}

function bank() {
  const cx = 56, cz = -56;
  addBox(cx - 23, -1, cz - 23, cx + 23, 0.15, cz + 23, 'sidewalk');
  const W = { col: '#efe3cf' }, H = 10.5;
  addBox(38.5, 0.1, -73.5, 73.5, 0.16, -38.5, 'pavers', { col: '#f0e6dc', skip: 'b' });
  addBox(38, 0.15, -38.5, 54, H, -38, 'marble', W); addBox(58, 0.15, -38.5, 74, H, -38, 'marble', W); addBox(54, 3.8, -38.5, 58, H, -38, 'marble', W);
  addBox(38, 0.15, -74, 74, H, -73.5, 'marble', W); addBox(38, 0.15, -73.5, 38.5, H, -38.5, 'marble', W); addBox(73.5, 0.15, -73.5, 74, H, -38.5, 'marble', W);
  addBox(37.8, H, -74.2, 74.2, H + 0.6, -37.8, 'marble', { col: '#d8cab4', top: 'roof' });
  for (let x = 40; x <= 72; x += 4) if (x < 53 || x > 59) { addGeo('concrete', new THREE.CylinderGeometry(0.45, 0.5, H - 0.2, 20), M4(x, H / 2, -37.4), '#f7efe2'); addGeo('plain', new THREE.CylinderGeometry(0.62, 0.62, 0.35, 20), M4(x, 0.33, -37.4), '#efe6d8'); }
  addBox(37.8, H - 1.6, -37.9, 74.2, H, -36.9, 'concrete', { col: '#f7efe2', solid: false, bottom: true });
  addSign(textTex('BANK OF PALMERA', { w: 1024, h: 160, size: 110, color: '#3a2a10', bg: '#f7efe2', glow: '#000' }), 56, H - 0.8, -36.85, 16, 1.4, 0, false);
  for (let x = 41; x < 72; x += 6) if (x < 50 || x > 61) addBox(x, 4.5, -38.05, x + 3, 8, -37.95, 'glass', { solid: false });
  // Trennwand Lobby/Vorraum mit Störfeld
  addBox(38.5, 0.16, -52.5, 52, H, -52, 'marble', W); addBox(60, 0.16, -52.5, 73.5, H, -52, 'marble', W); addBox(52, 4.2, -52.5, 60, H, -52, 'marble', W);
  addJammer(52, 0.16, -52.4, 60, 4.2, -52.1);
  AREA.bankLobbyPanel = panel(40, 0.16, -52, 50, 4.6, -51.7);
  // Tresorwand
  addBox(38.5, 0.16, -64.5, 53, H, -64, 'marble', { col: '#b9c3cc' }); addBox(59, 0.16, -64.5, 73.5, H, -64, 'marble', { col: '#b9c3cc' }); addBox(53, 4.5, -64.5, 59, H, -64, 'marble', { col: '#b9c3cc' });
  AREA.bankAntePanel = panel(62, 0.16, -64, 72, 4.6, -63.7);
  AREA.bankVaultPanel = panel(46, 0.16, -64.8, 52, 4.6, -64.5);
  AREA.btnA = addButton('bankBtnA', 47, 0.16, -58); AREA.btnB = addButton('bankBtnB', 65, 0.16, -58);
  AREA.vaultDoor = addDoor('vaultDoor', 53, 0.16, -64.5, 59, 4.5, -64, { col: '#b8c0c8', stripe: true, slide: new Vector3(6.1, 0, 0), speed: 0.5, cond: () => AREA.btnA.pressed && AREA.btnB.pressed });
  // Empore im Tresor
  addBox(38.5, 0.16, -73.5, 45, 5, -64.5, 'marble', { col: '#cfc6b8' });
  AREA.bankLedgePanel = panel(38.5, 5, -73, 38.8, 9.8, -65);
  AREA.laserSwitch = addSwitch('laserSw', 42, 5, -71, Math.PI / 2, 'Laser abschalten', () => { AREA.laser.active = false; sfx.button(); sfx.power(); });
  // Beute hinter Lasern
  addBox(68.4, 0.16, -71.1, 69.6, 1.1, -69.9, 'metal', { col: '#2f3238' });
  const segs = [];
  for (const y of [0.45, 0.95, 1.45, 1.95, 2.45, 2.95]) { segs.push([[62, y, -73.5], [62, y, -66]]); segs.push([[62, y, -66], [73.5, y, -66]]); }
  AREA.laser = addLaser('vaultLaser', segs);
  addBox(61.85, 0.16, -66.15, 62.15, 3.3, -65.85, 'metal', { col: '#222' });
  // Schalter in der Lobby + Deko
  addBox(39, 0.16, -50, 45, 1.15, -42, 'wood', { col: '#7a4a2a' }); addBox(39, 1.15, -50, 45, 1.25, -42, 'plain', { col: '#f0e8dc' });
  BRO_LATE.push(() => { broFlyer(41.2, -44.5, 1.25, 0.6); broFlyer(43.6, -48.2, 1.25, -0.4); });   // Bestell-Flyer liegen sogar in der Bank
  for (const [x, z] of [[39.5, -40], [72.5, -40], [72.5, -50.5]]) { addGeo('plain', new THREE.CylinderGeometry(0.35, 0.3, 0.7, 10), M4(x, 0.5, z), '#9a5a3a'); addGeo('grass', new THREE.SphereGeometry(0.7, 8, 6), M4(x, 1.3, z), '#ffffff'); }
  addCrate('bankCrateA', 66, 0.16, -44, 'bank'); addCrate('bankCrateB', 69, 0.16, -46.5, 'bank');
  for (const z of [-45, -58, -69]) for (const x of [44, 56, 68]) addBox(x - 1.5, H - 0.12, z - 0.6, x + 1.5, H - 0.02, z + 0.6, 'glow', { col: '#fff1d6', solid: false, bottom: true });
  // der Fluchtwagen (64, -30.6) ist fahrbar: Teil X (buildGetaway)
  AREA.getaway = new Vector3(60.5, 0, -29);
  for (const x of [35.5, 76.5]) palm(x, -35.5);
  for (let x = 39; x <= 73; x += 2.2) if (x < 52 || x > 60) bush(x, -36.4, 0.6);
  sidewalkDecor(cx, cz, 's');
}

// Koop-Aufgabe: RIFT FM Sendezentrale
function station() {
  const cx = 56, cz = 0, W = { col: '#e4d6c6' }, H = 9;
  addBox(33, -1, -23, 79, 0.15, 23, 'sidewalk', { top: 'concrete', topCol: '#d6cec4' });
  addBox(37, 0.15, -20, 77, H, -19.5, 'concrete', W); addBox(37, 0.15, 19.5, 77, H, 20, 'concrete', W); addBox(76.5, 0.15, -19.5, 77, H, 19.5, 'concrete', W);
  addBox(37, 0.15, -19.5, 37.5, H, -2.15, 'concrete', W); addBox(37, 0.15, 2.15, 37.5, H, 19.5, 'concrete', W); addBox(37, 4.4, -2.15, 37.5, H, 2.15, 'concrete', W);
  addJammer(37, 0.15, -2, 37.5, 4.2, 2);
  addSign(textTex('RIFT FM', { w: 1024, h: 192, size: 150, color: '#fff', glow: '#ff4fd8' }), 36.94, 6.6, -9, 9, 1.7, -Math.PI / 2);
  addSign(textTex(L('BROADCAST HQ · CO-OP', 'SENDEZENTRALE · KOOP'), { w: 1024, h: 128, size: 76, color: '#ffe36b', bg: '#1a1020', glow: '#000' }), 36.94, 6.7, 9, 8, 1, -Math.PI / 2, false);
  // Hof | Halle mit Rolltor
  addBox(52, 0.15, -19.5, 52.5, H, -2, 'concrete', W); addBox(52, 0.15, 2, 52.5, H, 19.5, 'concrete', W); addBox(52, 4.2, -2, 52.5, H, 2, 'concrete', W);
  AREA.K1 = addButton('coopK1', 40.5, 0.15, -16.5);
  AREA.K2 = addButton('coopK2', 56, 0.15, 14);
  AREA.coopD1 = addDoor('coopD1', 52, 0.15, -2, 52.5, 4.2, 2, { col: '#ff70a6', stripe: true, speed: 1.3, cond: () => AREA.K1.pressed || AREA.K2.pressed });
  parkedCar(46, 12, Math.PI / 2, 'van', '#ff70a6', 0.15);
  addGeo('plain', new THREE.CylinderGeometry(1.6, 0.2, 0.5, 16), M4(42, 3.2, 14, 0, 1, 1, 1, 0.6, 0), '#e8e8e8'); addBox(41.8, 0.15, 13.8, 42.2, 3, 14.2, 'metal', {});
  // Plattform mit Studio, Schott und Antenne
  addBox(66, 0.15, -8, 76.5, 5, 8, 'concrete', { col: '#b9b2a8' });
  const R = { col: '#f0f0f0', shoot: true };
  addBox(66, 5, -8, 66.15, 6, 8, 'plain', R); addBox(66.15, 5, -8, 72.3, 6, -7.85, 'plain', R); addBox(66.15, 5, 7.85, 72.3, 6, 8, 'plain', R);
  addBox(72.3, 5, -6, 76.5, 9.6, 6, 'metal', { col: '#2a2f3a', skip: 'b' });
  AREA.coopPanelHigh = panel(72, 5, -4.5, 72.3, 9.2, 4.5);
  AREA.coopShutter = addDoor('coopShutter', 71.6, 5, -4.7, 71.9, 9.5, 4.7, { col: '#d7263d', stripe: true, speed: 1.4, cond: () => AREA.K3.pressed || AREA.K4.pressed });
  AREA.coopShutter.fizzle = AREA.coopPanelHigh;
  AREA.K3 = addButton('coopK3', 55, 0.15, -16);
  AREA.coopPanelLow = panel(57, 0.15, 19.2, 63, 4.4, 19.5);
  AREA.K4 = addButton('coopK4', 68.3, 5, -6); AREA.K5 = addButton('coopK5', 68.3, 5, 6);
  addSign(textTex('RIFT FM 88.5', { w: 1024, h: 192, size: 140, color: '#fff', glow: '#ff4fd8' }), 65.94, 3, 0, 9, 1.7, -Math.PI / 2);
  AREA.onAir = addSign(textTex('ON AIR', { w: 512, h: 160, size: 120, color: '#fff', glow: '#ff2020' }), 72.2, 10.5, 0, 3.6, 1.1, -Math.PI / 2);
  AREA.onAir.material.opacity = 0.18;
  addBox(72.3, 9.6, -2, 72.5, 11.2, 2, 'metal', { col: '#2a2f3a', solid: false });
  addBox(74.2, 9.6, -0.15, 74.5, 24, 0.15, 'metal', { col: '#d0d0d0', solid: false });
  for (let y = 11; y < 24; y += 2.6) addBox(73.4, y, -0.06, 75.3, y + 0.12, 0.06, 'metal', { col: '#d0d0d0', solid: false });
  addBox(74.1, 24, -0.25, 74.6, 24.5, 0.25, 'glow', { col: '#ff2020', solid: false });
  for (const z of [-15, 15]) { addGeo('plain', new THREE.CylinderGeometry(2.2, 0.3, 0.6, 18), M4(72, 4.2, z, 0, 1, 1, 1, 0.5, 0), '#f2f2f2'); addBox(71.8, 0.15, z - 0.2, 72.2, 4, z + 0.2, 'metal', {}); }
  for (const z of [-12, -7, 7, 12]) bush(35.6, z, 0.7);
  sidewalkDecor(cx, cz, '');
}

function harbor() {
  // Hafenbüro mit Kaimauer-Platte
  building(-12, 147, 12, 160.5, 13, { facade: 'brick', col: '#ffffff', noProps: false });
  AREA.harborWallPanel = panel(-11, 6.2, 160.5, 11, 12.5, 160.8);
  addSign(textTex(L('HARBOR OFFICE', 'HAFENBÜRO'), { w: 512, h: 128, size: 84, color: '#fff', glow: '#ffb43a' }), 0, 4.2, 160.55, 6, 1.5, 0);
  // Gerüstturm mit Zickzack-Treppen
  const SC = { col: '#f4c430', shoot: true };
  for (let f = 0; f < 5; f++) {
    const base = 0.15 + 3.5 * f, laneA = f % 2 === 0, z0 = laneA ? 150 : 153, z1 = laneA ? 153 : 156;
    for (let s = 0; s < 10; s++) {
      const top = base + 0.35 * (s + 1);
      const x0 = laneA ? -32 + 0.5 * s : -27.5 - 0.5 * s;
      addBox(x0, top - 0.3, z0, x0 + 0.5, top, z1, 'metal', SC);
    }
    const lt = base + 3.5;
    if (laneA) addBox(-27, lt - 0.3, 150, -25, lt, 156, 'metal', SC); else addBox(-34, lt - 0.3, 150, -32, lt, 156, 'metal', SC);
  }
  addBox(-34, 17.35, 153, -27, 17.65, 156, 'metal', SC);
  AREA.scaffoldTop = new Vector3(-26, 17.65, 153);
  addBox(-25, 17.4, 152.4, -20.6, 17.65, 153.6, 'wood', { col: '#e0b080', shoot: true });   // Sprungbrett
  addBox(-34, 0.15, 149.9, -25, 18.8, 150, 'fence', { shoot: true }); addBox(-34, 0.15, 156, -25, 18.8, 156.1, 'fence', { shoot: true });
  addBox(-34.1, 0.15, 150, -34, 18.8, 156, 'fence', { shoot: true });
  for (const [x, z] of [[-34, 150], [-34, 156], [-25, 150], [-25, 156], [-29.5, 150], [-29.5, 156]]) addBox(x - 0.1, 0.15, z - 0.1, x + 0.1, 18.9, z + 0.1, 'metal', { col: '#d8b020', solid: false });
  addBox(-27, 17.65, 149.9, -25, 18.7, 150, 'plain', { col: '#d8b020' }); addBox(-27, 17.65, 156, -25, 18.7, 156.1, 'plain', { col: '#d8b020' });
  AREA.harborFloorPanel = panel(-23.5, 0.15, 150, -17.5, 0.22, 156);
  addSign(textTex(L('HARBOR JUMP', 'HAFENSPRUNG'), { w: 512, h: 128, size: 80, color: '#fff', glow: '#ff3f8e' }), -29.5, 19.4, 156.15, 6, 1.5, 0);
  // Pier B (Insel)
  addBox(-20, -3, 175, 20, 1.0, 205, 'wood', { sideMat: 'concrete', col: '#c99a6a' });
  for (let x = -18; x <= 18; x += 6) for (const z of [176, 204]) addGeo('concrete', new THREE.CylinderGeometry(0.5, 0.5, 4, 8), M4(x, -2, z), '#888');
  for (const [a, b, c, d] of [[-20, 175, -19.9, 205], [19.9, 175, 20, 205], [-20, 204.9, 20, 205]]) addBox(a, 1, b, c, 2.0, d, 'plain', { col: '#f0f0f0', shoot: true });
  building(-14, 192, 14, 204, 9, { facade: 'metal', col: '#5b8fa8', y0: 1.0, noParapet: true });
  addBox(-19.5, 1.0, 178, -16.5, 3.6, 190, 'metal', { col: '#d7263d' }); addBox(-19.5, 3.6, 178, -16.5, 6.2, 190, 'metal', { col: '#1b998b' });
  addBox(16.5, 1.0, 178, 19.5, 3.6, 190, 'metal', { col: '#3a86ff' }); addBox(16.5, 1.0, 191, 19.5, 3.6, 203, 'metal', { col: '#fb8500' });
  AREA.pierGoal = new Vector3(2, 1.0, 188);
  // Rückweg vom Pier: Bodenplatte auf dem Pier, Wandplatte an der Kaimauer (mit Zoom gut zu finden)
  AREA.pierBackPanel = panel(6, 0.98, 179.5, 9.5, 1.05, 183);
  addBox(-34.2, 0.15, 163.6, -30.6, 3.7, 164.2, 'concrete', { col: '#cfc6b8' });
  AREA.quayPanel = panel(-34, 0.15, 164.2, -30.8, 3.4, 164.5);
  addBox(-36, 1.15, 166.6, -29, 3.6, 166.9, null, { visible: false, shoot: true });   // unsichtbare Sicherung über dem Geländer vor der Platte
  // Leuchtturm & Strand
  addGeo('plain', new THREE.CylinderGeometry(1.8, 2.4, 16, 16), M4(130, 8, 160), '#f2f2f2');
  for (let k = 0; k < 3; k++) addGeo('plain', new THREE.CylinderGeometry(2.0 - k * 0.15, 2.1 - k * 0.15, 1.5, 16), M4(130, 3 + k * 4.5, 160), '#d7263d');
  addGeo('glow', new THREE.CylinderGeometry(1.2, 1.2, 1.6, 12), M4(130, 16.8, 160), '#fff2b0');
  addBox(127.8, 0.15, 157.8, 132.2, 16, 162.2, null, { visible: false });
  for (let k = 0; k < 9; k++) {   // Strandschirme (pick verbraucht die Zufallszahl auch für Schirme, die an der Burger-Filiale wegfallen)
    const x = 70 + k * 7, z = 152 + (k % 3) * 4, col = pick(['#ff70a6', '#3a86ff', '#f4d35e', '#1b998b']);
    if (BRO_SITES.some(q => x > q.x0 - 1.7 && x < q.x1 + 1.7 && z > q.z0 - 1.7 && z < q.z1 + 1.7)) continue;
    addGeo('plain', new THREE.CylinderGeometry(0.04, 0.04, 2.4, 6), M4(x, 1.35, z), '#ddd'); addGeo('plain', new THREE.ConeGeometry(1.5, 0.6, 10), M4(x, 2.6, z), col); }
  for (let k = 0; k < 8; k++) palm(-140 + k * 9, 158 + (k % 2) * 4);
  for (let x = -130; x <= 50; x += 22) if (x < -40 || x > 20) lamp(x, 165.5, 0);
  for (let k = 0; k < 6; k++) parkedCar(-120 + k * 6.5, 148.5, Math.PI / 2, null, null, 0.15);
}

// Spielplatz im Park: Sandfläche, Schaukel, Rutsche, Sandkasten, Wippe und eine Bank für die Eltern
const PLAYGROUND = { x: -45, z: 44.5 }, POND = { x: -69, z: 67.5, r: 4.6 };
function buildPlayground() {
  const X = PLAYGROUND.x, Z = PLAYGROUND.z, s = 0.158;
  topQuad('sand', X - 6.5, Z - 6, X + 6.5, Z + 6, s, '#f2dfb8');
  for (const [x0, z0, x1, z1] of [[X - 6.7, Z - 6.2, X + 6.7, Z - 6], [X - 6.7, Z + 6, X + 6.7, Z + 6.2], [X - 6.7, Z - 6, X - 6.5, Z + 6], [X + 6.5, Z - 6, X + 6.7, Z + 6]])
    addBox(x0, 0.15, z0, x1, 0.3, z1, 'wood', { col: '#a8794e', solid: false });
  // Schaukel (Nordrand): zwei A-Böcke, Querholm, zwei Sitze an Ketten
  const sz = Z - 4.6, sx0 = X - 3.4, sx1 = X + 0.6, top = 2.45;
  for (const x of [sx0, sx1]) {
    for (const t of [-1, 1]) addGeo('metal', new THREE.CylinderGeometry(0.05, 0.05, 2.55, 8), M4(x, 1.38, sz + t * 0.42, 0, 1, 1, 1, t * 0.34), '#2e6fb5');
    addBox(x - 0.08, 0.15, sz - 0.08, x + 0.08, top, sz + 0.08, null, { visible: false });
  }
  addGeo('metal', new THREE.CylinderGeometry(0.06, 0.06, sx1 - sx0 + 0.2, 10), M4((sx0 + sx1) / 2, top, sz, 0, 1, 1, 1, 0, Math.PI / 2), '#2e6fb5');
  for (const [x, c] of [[sx0 + 1.2, '#e8473c'], [sx0 + 2.8, '#f2b632']]) {
    for (const t of [-1, 1]) addGeo('metal', new THREE.BoxGeometry(0.02, top - 0.58, 0.02), M4(x + t * 0.22, (top + 0.58) / 2, sz), '#9aa0a6');
    addGeo('plain', roundedBoxGeo(0.5, 0.05, 0.22, 0.02, 2), M4(x, 0.56, sz), c);
  }
  // Rutsche (Ostseite): Podest mit Geländer, Leiter, Rutschbahn nach Süden
  const rx = X + 4.3, rz = Z - 2.2, ph = 1.55;
  addBox(rx - 0.6, ph - 0.08, rz - 0.6, rx + 0.6, ph, rz + 0.6, 'wood', { col: '#c98d58' });
  for (const [dx, dz] of [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]]) addBox(rx + dx - 0.05, 0.15, rz + dz - 0.05, rx + dx + 0.05, ph + 0.9, rz + dz + 0.05, 'wood', { col: '#8a5a36' });
  addBox(rx - 0.6, ph + 0.75, rz - 0.62, rx + 0.6, ph + 0.82, rz - 0.56, 'wood', { col: '#e8473c', solid: false });
  for (const dx of [-0.62, 0.56]) addBox(rx + dx, ph + 0.75, rz - 0.6, rx + dx + 0.06, ph + 0.82, rz + 0.6, 'wood', { col: '#e8473c', solid: false });
  for (let k = 0; k < 5; k++) addBox(rx - 0.4, 0.4 + k * 0.3, rz - 1.25 + k * 0.1, rx + 0.4, 0.45 + k * 0.3, rz - 1.12 + k * 0.1, 'wood', { col: '#c98d58', solid: false });
  for (const dx of [-0.42, 0.38]) addGeo('wood', new THREE.BoxGeometry(0.05, 1.9, 0.06), M4(rx + dx + 0.02, 0.95, rz - 1.0, 0, 1, 1, 1, 0.33), '#8a5a36');
  { const L = 2.9, a = Math.atan2(ph - 0.3, 2.6);
    addGeo('plain', new THREE.BoxGeometry(0.62, 0.05, L), M4(rx, (ph + 0.3) / 2 + 0.02, rz + 0.6 + 1.3, 0, 1, 1, 1, a), '#f2b632');
    for (const dx of [-0.31, 0.31]) addGeo('plain', new THREE.BoxGeometry(0.04, 0.16, L), M4(rx + dx, (ph + 0.3) / 2 + 0.09, rz + 0.6 + 1.3, 0, 1, 1, 1, a), '#f2b632'); }
  // Sandkasten (Südwesten) mit Eimer, Schaufel und kleiner Burg
  const bx = X - 3.2, bz = Z + 3.3;
  for (const [x0, z0, x1, z1] of [[bx - 1.6, bz - 1.6, bx + 1.6, bz - 1.45], [bx - 1.6, bz + 1.45, bx + 1.6, bz + 1.6], [bx - 1.6, bz - 1.45, bx - 1.45, bz + 1.45], [bx + 1.45, bz - 1.45, bx + 1.6, bz + 1.45]])
    addBox(x0, 0.15, z0, x1, 0.42, z1, 'wood', { col: '#b07a4a', solid: false });
  topQuad('sand', bx - 1.45, bz - 1.45, bx + 1.45, bz + 1.45, 0.3, '#f6e6c6');
  addGeo('plain', new THREE.CylinderGeometry(0.11, 0.08, 0.16, 12), M4(bx + 0.6, 0.38, bz - 0.5), '#2fa8e0');
  addGeo('plain', new THREE.BoxGeometry(0.07, 0.02, 0.34), M4(bx + 0.85, 0.32, bz - 0.25, 0.6), '#e8473c');
  for (const [dx, dz, h] of [[-0.5, 0.3, 0.32], [-0.2, 0.3, 0.24], [-0.5, 0.6, 0.24], [-0.2, 0.6, 0.2]]) addGeo('sand', new THREE.CylinderGeometry(0.11, 0.13, h, 10), M4(bx + dx, 0.3 + h / 2, bz + dz), '#e9cf9c');
  // Wippe (Südosten)
  const wx = X + 3.4, wz = Z + 3.4;
  addGeo('metal', new THREE.CylinderGeometry(0.12, 0.16, 0.45, 10), M4(wx, 0.37, wz), '#2e6fb5');
  addGeo('wood', roundedBoxGeo(3.2, 0.08, 0.28, 0.03, 2), M4(wx, 0.62, wz, 0, 1, 1, 1, 0, 0.16), '#e8473c');
  for (const t of [-1, 1]) addGeo('metal', new THREE.TorusGeometry(0.12, 0.018, 4, 10, Math.PI), M4(wx + t * 1.25, 0.62 - t * 0.2 + 0.12, wz, 0, 1, 1, 1, 0, 0), '#2a2c30');
  addBox(wx - 1.6, 0.15, wz - 0.16, wx + 1.6, 0.6, wz + 0.16, null, { visible: false });
  // Bank für die Eltern am Rand
  bench(X + 7.6, Z + 0.4, Math.PI / 2);
}
function park() {
  const cx = -56, cz = 56;
  addBox(cx - 23, -1, cz - 23, cx + 23, 0.15, cz + 23, 'sidewalk', { top: 'grass', topCol: '#ffffff' });
  topQuad('pavers', cx - 20, cz - 1.5, cx + 20, cz + 1.5, 0.155, '#e8d4c0'); topQuad('pavers', cx - 1.5, cz - 20, cx + 1.5, cz + 20, 0.156, '#e8d4c0');
  const freePG = (x, z) => Math.hypot(x - PLAYGROUND.x, z - PLAYGROUND.z) > 9.5 && Math.hypot(x - POND.x, z - POND.z) > POND.r + 1.2 && Math.hypot(x + 56, z - 56) > 5.5;   // + Karussell   // Spielplatz und Teich frei halten (Zufallsfolge bleibt gleich)
  for (let k = 0; k < 18; k++) { const x = cx + (rnd() - 0.5) * 38, z = cz + (rnd() - 0.5) * 38; if (Math.abs(x - cx) > 3 && Math.abs(z - cz) > 3 && freePG(x, z)) palm(x, z); }
  for (let k = 0; k < 26; k++) { const x = cx + (rnd() - 0.5) * 38, z = cz + (rnd() - 0.5) * 38; if (Math.abs(x - cx) > 2.5 && Math.abs(z - cz) > 2.5 && Math.hypot(x - cx - 10, z - cz - 10) > 7) { const sc = 0.7 + rnd() * 0.8; if (freePG(x, z)) bush(x, z, sc); } }
  buildPlayground();
  bush(-74.4, 75.4, 1.15); bush(-71.6, 75.9, 0.95); bush(-73.2, 73.3, 0.8);   // Büsche in der Südwestecke (dort versteckt sich ein Gartenzwerg)
  // Ententeich (stand früher unter dem Burger Bro's): Wasser, Ufersteine, Schilf
  const pond = new THREE.Mesh(new THREE.CircleGeometry(POND.r, 40), waterMat); pond.rotation.x = -Math.PI / 2; pond.position.set(POND.x, 0.17, POND.z); scene.add(pond);
  topQuad('sand', POND.x - POND.r - 0.6, POND.z - POND.r - 0.6, POND.x + POND.r + 0.6, POND.z + POND.r + 0.6, 0.152, '#cdbb92');
  for (let k = 0; k < 34; k++) { const a = k / 34 * Math.PI * 2, r = POND.r + 0.15 + (k % 3) * 0.08, sz = 0.18 + ((k * 7) % 5) * 0.05; addGeo('concrete', new THREE.SphereGeometry(1, 8, 6), M4(POND.x + Math.cos(a) * r, 0.17, POND.z + Math.sin(a) * r, a, sz * 1.3, sz * 0.7, sz), '#8f8a80'); }
  for (let k = 0; k < 22; k++) { const a = 2.2 + k / 22 * 1.9, r = POND.r - 0.35 + (k % 2) * 0.2; for (let q = 0; q < 3; q++) addGeo('grass', new THREE.CylinderGeometry(0.008, 0.015, 0.9 + ((k + q) % 4) * 0.15, 4), M4(POND.x + Math.cos(a) * r + q * 0.06, 0.6, POND.z + Math.sin(a) * r, 0, 1, 1, 1, (q - 1) * 0.12, 0), '#5f7a32'); }
  for (let k = 0; k < 5; k++) { const a = k * 1.3 + 0.4, r = 1.5 + (k % 3) * 0.9; addGeo('grass', new THREE.CircleGeometry(0.28, 12), M4(POND.x + Math.cos(a) * r, 0.178, POND.z + Math.sin(a) * r, 0, 1, 1, 1, -Math.PI / 2), '#4e7a3a'); }   // Seerosenblätter
  addBox(POND.x - POND.r, -0.5, POND.z - POND.r * 0.7, POND.x + POND.r, 0.17, POND.z + POND.r * 0.7, null, { visible: false, tag: 'water' });
  addBox(cx - 15, 0.15, cz - 15, cx - 7, 0.25, cz - 7, 'plain', { col: '#c0563a' });
  for (const [x, z] of [[cx - 15, cz - 11], [cx - 7, cz - 11]]) { addBox(x - 0.1, 0.15, z - 0.1, x + 0.1, 3.4, z + 0.1, 'metal', {}); addBox(x - 0.1, 2.8, z - 0.7, x + 0.1, 3.8, z + 0.7, 'plain', { col: '#fff' }); }
  sidewalkDecor(cx, cz, '');
}

function parkingLot() {
  const cx = 56, cz = 56;
  addBox(cx - 23, -1, cz - 23, cx + 23, 0.15, cz + 23, 'sidewalk', { top: 'asphalt' });
  for (let r = 0; r < 3; r++) for (let k = 0; k < 8; k++) {
    const x = cx - 18 + k * 4.4, z = cz - 12 + r * 11;
    topQuad('paint', x - 0.06, z - 2.6, x + 0.06, z + 2.6, 0.165, '#eee');
    if (rnd() < 0.6 && k < 7) parkedCar(x + 2.2, z, Math.PI / 2 * (r % 2 ? 1 : -1), null, null, 0.15);
  }
  building(cx - 20, cz + 14, cx + 4, cz + 20, 5, { facade: 'facade0', col: '#e8a0a8', noProps: true });
  addSign(textTex('DINER', { w: 512, h: 128, size: 96, color: '#fff', glow: '#43e6ff' }), cx - 8, 6.6, cz + 14, 7, 1.7, Math.PI);
  addBox(cx - 20, 5, cz + 15, cx - 18, 9, cz + 17, 'metal', {});
  sidewalkDecor(cx, cz, '');
}

const OUTER_TOWERS = [];   // Hochhäuser im Umland (Grundriss), damit die Außenbezirke drumherum bauen (q3_outer.js)
function skyline() {
  for (let k = 0; k < 70; k++) {
    const a = rnd() * Math.PI * 1.3 - Math.PI * 1.15, r = 210 + rnd() * 260;
    const x0 = Math.cos(a) * r, z0 = Math.sin(a) * r * 0.9 - 20;
    if (z0 > 150) continue;
    const w0 = 14 + rnd() * 26, h = 20 + rnd() * (r < 300 ? 70 : 110), fm = pick(['facade0', 'facade2', 'facade1']), fc = pick(['#c9a9b8', '#a9b8c9', '#d6b9a0', '#b0a6c8']);
    // auf ein Grundstück im Straßenraster der Außenbezirke setzen (Straßen alle 56 m wie in der Stadt), statt quer auf freier Fläche
    const w = Math.min(w0, 36), bx = Math.round(x0 / 56) * 56, bz = Math.round(z0 / 56) * 56, m = 19.5 - w / 2;
    const x = bx + clamp(x0 - bx, -m, m), z = bz + clamp(z0 - bz, -m, m);
    if (x + w / 2 > 140 && x - w / 2 < 262 && z + w / 2 > -142 && z - w / 2 < 16) continue;   // Platz für das Duo-Labor
    if (z - w / 2 < VAL.z1 + 4) continue;   // nördlich der Stadt liegt das Tal (Hochhäuser würden über die Kämme ragen)
    if (x > 140 && z + w / 2 > 86) continue;   // östlich der Stadtmauer liegt dort schon Sunset Point bzw. das Meer
    if (OUTER_TOWERS.some(t => x - w / 2 < t[2] + 3 && x + w / 2 > t[0] - 3 && z - w / 2 < t[3] + 3 && z + w / 2 > t[1] - 3)) continue;   // nicht ineinander
    addBox(x - w / 2, -0.1, z - w / 2, x + w / 2, h, z + w / 2, fm, { col: fc, solid: false, top: 'roof' });
    OUTER_TOWERS.push([x - w / 2, z - w / 2, x + w / 2, z + w / 2, h]);
  }
  const mm = new THREE.MeshStandardMaterial({ color: '#7a5a78', roughness: 1, flatShading: true });
  for (let k = 0; k < 14; k++) { const m = new THREE.Mesh(new THREE.ConeGeometry(120 + rnd() * 140, 90 + rnd() * 120, 7), mm); m.position.set(-700 + k * 110 + rnd() * 40, 20, -720 - rnd() * 140); m.rotation.y = rnd() * 3; scene.add(m); }
}

function billboards() {
  const ads = [['FIZZ!', L('The soda with a rift', 'Die Limo mit Riss'), '#43e6ff', '#20103a'], [L('DELGADO MOTORS', 'AUTOHAUS DELGADO'), L('Every car a dream', 'Jeder Wagen ein Traum'), '#ffcf3a', '#3a0d1a'], ['RIFT FM 88.5', L('Synthwave around the clock', 'Synthwave rund um die Uhr'), '#ff4fa0', '#0d1a3a'], [L('SUN. BEACH. RIFTS.', 'SONNE. STRAND. RISSE.'), 'Palmera Bay', '#ffffff', '#ff5a3c']];
  const spots = [[-100, -146.9, 0], [40, -146.9, 0], [-146.9, -60, Math.PI / 2], [146.9, 40, -Math.PI / 2]];
  spots.forEach(([x, z, ry], i) => {
    const [t1, t2, c, bg] = ads[i % ads.length];
    const tex = canvasTex(1024, 384, g => { g.fillStyle = bg; g.fillRect(0, 0, 1024, 384); g.textAlign = 'center'; g.fillStyle = c; g.font = '150px Anton, Impact, sans-serif'; g.fillText(t1, 512, 190, 980); g.fillStyle = '#fff'; g.font = '700 54px Oswald, Arial, sans-serif'; g.fillText(t2, 512, 300, 900); }, { repeat: false });
    const dx = Math.sin(ry) * 0.3, dz = Math.cos(ry) * 0.3;
    addSign(tex, x + dx, 11, z + dz, 18, 6.75, ry, false);
    addBox(x - 0.3 + dx * 0, 7, z - 0.3, x + 0.3, 14.6, z + 0.3, 'metal', { solid: false });
  });
}
