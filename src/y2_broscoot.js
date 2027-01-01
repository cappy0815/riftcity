// ===================================================================
// Teil Y2: Burger Bro's Lieferroller im Verkehr – kleiner Motorroller mit Warmhaltebox.
// Er fährt als eigene Fahrzeugart 'broscoot' im normalen Verkehr mit (Spur, Ampeln, Abstand),
// wird aber nicht über die Auto-Instanzen gezeichnet, sondern als eigenes Modell mit sitzender Fahrerfigur.
// ===================================================================
VEH.broscoot = { L: 0.95, W: 0.38, wx: [0.62, -0.6], R: 0.22, pf: 2, pr: 2, tumble: 0.6, scoot: true,
  top: [[0.95, 1.2], [-0.95, 1.2]], bot: [[0.95, 0.2], [-0.95, 0.2]] };   // Profil nur für Kollisionshöhe (mit Fahrer)
const BRO_SCOOT = [];
const BRO_RIDERS = ['Male_Adult_05', 'Female_Adult_05'];
function broScootMesh() {
  const g = new THREE.Group();   // vorn = −z (wie die Figuren)
  const M = (col, r = 0.45, m = 0.1) => new THREE.MeshStandardMaterial({ color: col, roughness: r, metalness: m });
  const red = M(BRO.red, 0.35), dark = M('#24262b', 0.6), chrome = M('#c9ced4', 0.25, 0.8), tire = M('#18181a', 0.9), lamp = M('#fff6d0', 0.2);
  const add = (geo, mat, x, y, z, rx = 0, par = g) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.x = rx; m.castShadow = true; m.receiveShadow = true; par.add(m); return m; };
  add(new THREE.BoxGeometry(0.34, 0.07, 0.66), dark, 0, 0.25, -0.06);                       // Trittbrett
  const rear = new THREE.CapsuleGeometry(0.19, 0.36, 6, 14); rear.rotateX(Math.PI / 2); rear.scale(1, 0.9, 1);
  add(rear, red, 0, 0.47, 0.36);                                                             // Heck unter dem Sitz
  add(new THREE.BoxGeometry(0.38, 0.66, 0.1), red, 0, 0.56, -0.4, -0.2);                    // Beinschild
  add(new THREE.BoxGeometry(0.3, 0.09, 0.56), dark, 0, 0.72, 0.3);                           // Sitzbank
  add(new THREE.CylinderGeometry(0.035, 0.035, 0.6, 8), chrome, 0, 0.78, -0.5, -0.3);       // Lenksäule
  add(new THREE.BoxGeometry(0.2, 0.12, 0.12), red, 0, 1.03, -0.6);                           // Lenkerkopf
  add(new THREE.BoxGeometry(0.62, 0.035, 0.035), chrome, 0, 1.05, -0.56);                    // Lenker
  for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.022, 0.022, 0.11, 8), dark, s * 0.28, 1.05, -0.56).rotation.z = Math.PI / 2;   // Griffe
  add(new THREE.CylinderGeometry(0.065, 0.065, 0.04, 16), lamp, 0, 1.03, -0.665, Math.PI / 2);   // Scheinwerfer
  add(new THREE.BoxGeometry(0.2, 0.06, 0.34), red, 0, 0.36, -0.62);                          // Kotflügel vorn
  // Warmhaltebox mit Logo
  add(new THREE.BoxGeometry(0.46, 0.42, 0.44), red, 0, 1.01, 0.56);
  add(new THREE.BoxGeometry(0.4, 0.05, 0.36), dark, 0, 0.78, 0.56);                          // Träger
  const logoMat = new THREE.MeshStandardMaterial({ map: broTextures().van, transparent: true, roughness: 0.45, polygonOffset: true, polygonOffsetFactor: -2 });
  for (const [x, z, ry] of [[0.231, 0.56, Math.PI / 2], [-0.231, 0.56, -Math.PI / 2], [0, 0.781, 0]]) {
    const pg = new THREE.PlaneGeometry(0.34, 0.34), uv = pg.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, uv.getX(i) * 0.25, uv.getY(i) * 0.5);
    const p = new THREE.Mesh(pg, logoMat); p.position.set(x, 1.01, z); p.rotation.y = ry; g.add(p);
  }
  const wheels = [];
  for (const z of [-0.6, 0.5]) {
    const w = new THREE.Group(); w.position.set(0, 0.22, z); g.add(w);
    const tg = new THREE.TorusGeometry(0.17, 0.055, 8, 18); tg.rotateY(Math.PI / 2); add(tg, tire, 0, 0, 0, 0, w);
    const rg = new THREE.CylinderGeometry(0.12, 0.12, 0.07, 12); rg.rotateZ(Math.PI / 2); add(rg, chrome, 0, 0, 0, 0, w);
    wheels.push(w);
  }
  return { g, wheels };
}
// ein paar Autos im Verkehr werden zu Lieferrollern (nach den Lieferflitzern)
function broScoots(list) {
  let n = 0;
  for (const c of list) {
    if (n >= 3) break;
    if (c.kind === 'taxi' || VEH[c.kind]?.bro || c.id % 17 !== 3) continue;
    const S = VEH.broscoot; c.kind = 'broscoot'; c.len = S.L; c.wid = S.W; c.vmax = Math.min(c.vmax, 9.5); c.hw = Math.max(c.hw, 1.0);
    const { g, wheels } = broScootMesh(); scene.add(g);
    const holder = new THREE.Group(); g.add(holder); holder.visible = false;
    const r = { c, g, wheels, holder, P: null };
    PEOPLE.instance(BRO_RIDERS[n % BRO_RIDERS.length], holder).then(P => PEOPLE.precompile(P.root).then(() => P)).then(P => {
      r.P = P; holder.visible = true; (P.actions.sit || P.actions.idle).play();
    }).catch(e => console.warn('Lieferroller-Fahrer', e));
    BRO_SCOOT.push(r); n++;
  }
}
const _bsT = new Vector3(), _bsP = new Vector3(), _bsQ = new Quaternion();
function updateBroScoots(dt) {
  if (!BRO_SCOOT.length) return;
  const cam = camera.position;
  for (const r of BRO_SCOOT) {
    const c = r.c, d2 = (c.x - cam.x) ** 2 + (c.z - cam.z) ** 2;
    r.g.visible = d2 < 200 * 200; if (!r.g.visible) continue;
    r.g.position.set(c.x, 0, c.z); r.g.rotation.set(0, c.yaw - Math.PI / 2, 0);
    r.g.rotateZ(clamp(-(c.steer || 0) * Math.min(1, (c.v || 0) / 6) * 0.5, -0.3, 0.3));   // in die Kurve legen
    const spin = (r.spin = (r.spin || 0) + (c.v || 0) * dt / VEH.broscoot.R);
    for (const w of r.wheels) w.rotation.x = -spin;
    if (!r.P) continue;
    // Fahrer: Sitz-Animation, Wurzel so gesetzt, dass das Becken auf der Sitzbank liegt; Hände per IK an die Griffe
    r.holder.position.set(0, 0.3, 0.06);
    if (d2 < 60 * 60) r.P.mixer.update(dt);
    else { r.acc = (r.acc || 0) + dt; if (r.acc > 0.25 || !r.posed) { r.P.mixer.update(r.acc); r.acc = 0; } }   // weit weg: seltener, aber nie in der Grundhaltung
    r.posed = true;
    const B = r.P.bones; if (!B.Bip01_L_UpperArm || d2 > 45 * 45) continue;
    r.g.updateMatrixWorld(true);
    for (const [S, sx] of [['L', -1], ['R', 1]]) {
      const up = B[`Bip01_${S}_UpperArm`], fo = B[`Bip01_${S}_Forearm`], ha = B[`Bip01_${S}_Hand`]; if (!up || !fo || !ha) continue;
      r.g.localToWorld(_bsT.set(sx * 0.27, 1.06, -0.55));
      _bsP.set(sx * 0.6, -0.8, 0.3).applyQuaternion(r.g.getWorldQuaternion(_bsQ)).normalize();
      ikArm(up, fo, ha, _bsT, _bsP);
    }
  }
}
