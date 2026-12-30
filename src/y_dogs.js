// ===================================================================
// Teil Y: Hunde – vier Hunde in der Stadt (Park, Strand, Platz). Selbst
// gebaut aus einfachen Formen, mit Laufbewegung, Schwanzwedeln, Bellen
// (selbst erzeugt) und Streicheln (E). Alle vier gestreichelt = Hundefreund.
// ===================================================================
const DOGS = [];
let dogTarget = null;
const DOG_DEF = [
  // Name, Fell, Ohren, Größe, Verhalten, Wegpunkte oder Mitte/Radius
  { name: 'Bello', breed: 'golden', fur: '#c8913f', belly: '#e6c48a', collar: '#2f7fd6', s: 1.0, mode: 'path', pts: [[-74, 56], [-38, 56], [-56, 56], [-56, 76], [-56, 56], [-50.2, 52.5], [-50.2, 40], [-50.2, 52.5], [-56, 56]] },   // am Schuppen vorbei statt hindurch
  { name: 'Luna', breed: 'lab', fur: '#1c1917', belly: '#2a2522', collar: '#e8473c', s: 0.85, mode: 'play', c: [-62.6, 44.2], r: 2.6 },   // tobt auf der Wiese im Süden (nicht im Sandkasten)
  { name: 'Rocky', breed: 'shepherd', fur: '#a8743e', belly: '#d2a76c', saddle: '#1e1610', collar: '#2fae5a', s: 1.1, mode: 'path', pts: [[112, 163.5], [145, 164], [143, 166], [112, 166]] },   // am Wasser, am Leuchtturm vorbei
  { name: 'Kalle', breed: 'terrier', fur: '#efe9de', belly: '#f6f2ea', spot: '#8a5a32', spots: [[0, 0.62, -0.18, 0.09, 'body'], [0.06, 0.05, 0.0, 0.07, 'head'], [0.075, 0.03, -0.01, 0.2, 'ear']], collar: '#f2b632', s: 0.8, mode: 'sleep', at: [-6.6, 14.6], yaw: 2.2 }
];
// Teile mit gleichem Material zu einem Netz zusammenfassen (weniger Zeichenaufrufe)
function dogMerge(parts) {
  const arrs = parts.map(([g, m]) => { const q = (g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(m); return [q.attributes.position.array, q.attributes.normal.array]; });
  const n = arrs.reduce((a, [p]) => a + p.length, 0), P = new Float32Array(n), N = new Float32Array(n);
  let o = 0; for (const [p, nn] of arrs) { P.set(p, o); N.set(nn, o); o += p.length; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  g.computeBoundingSphere(); return g;
}
const _dm = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new Vector3(sx, sy, sz));
// Fellfarbe je Eckpunkt: Bauch heller, Rücken/Sattel dunkler, Flecken, leichtes Rauschen (sieht nach Fell aus statt nach Plastik)
const _dc = new Color(), _dc2 = new Color();
function dogPaint(geo, d, part, M) {
  const P = geo.attributes.position, n = P.count, C = new Float32Array(n * 3), v = new Vector3();
  const base = new Color(d.fur), belly = new Color(d.belly || d.fur), dark = new Color(d.saddle || d.fur), spot = new Color(d.spot || d.fur);
  for (let i = 0; i < n; i++) {
    v.fromBufferAttribute(P, i); if (M) v.applyMatrix4(M);   // in Körperkoordinaten
    _dc.copy(base);
    if (part !== 'head' && part !== 'ear') { const b = clamp((0.47 - v.y) / 0.08, 0, 1); _dc.lerp(belly, b * 0.85); }
    if (d.saddle && part === 'body' && v.y > 0.55 && v.z < 0.2) _dc.lerp(dark, clamp((v.y - 0.55) / 0.08, 0, 1) * 0.9);
    if (d.saddle && part === 'head' && v.z > 0.07) _dc.lerp(dark, clamp((v.z - 0.07) / 0.06, 0, 1) * 0.8);   // dunkle Schnauze
    if (d.saddle && part === 'tail') _dc.lerp(dark, 0.55);
    if (d.spot) for (const [sx, sy, sz, r, pp] of d.spots) if (pp === part && (v.x - sx) ** 2 + (v.y - sy) ** 2 + (v.z - sz) ** 2 < r * r) _dc.copy(spot);
    if (part === 'paw' && d.socks) _dc.lerp(belly, 0.8);
    const nz = (Math.sin(v.x * 91 + v.y * 37) * Math.sin(v.z * 73 - v.y * 53)) * 0.07 + (Math.sin(v.y * 230 + v.z * 170) * 0.03);
    C[i * 3] = clamp(_dc.r * (1 + nz), 0, 1); C[i * 3 + 1] = clamp(_dc.g * (1 + nz), 0, 1); C[i * 3 + 2] = clamp(_dc.b * (1 + nz), 0, 1);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(C, 3)); return geo;
}
// Teile zusammenfassen und dabei gleich einfärben (part bestimmt die Farbregeln, base = Lage des Teils im Körper)
function dogPart(parts, d, part, base) {
  const g = dogMerge(parts); return dogPaint(g, d, part, base);
}
function makeDog(d) {
  const fur = new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.95 });
  const blk = new THREE.MeshPhysicalMaterial({ color: '#0b0b0c', roughness: 0.25, clearcoat: 0.6, clearcoatRoughness: 0.2 });
  const eyeM = new THREE.MeshPhysicalMaterial({ color: '#2a170c', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 });
  const pink = new THREE.MeshStandardMaterial({ color: '#d9647a', roughness: 0.45 });
  const coll = new THREE.MeshStandardMaterial({ color: d.collar || '#d23b3b', roughness: 0.6 }), gold = new THREE.MeshStandardMaterial({ color: '#e8c15a', roughness: 0.3, metalness: 0.9 });
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); root.scale.setScalar(d.s);
  const mesh = (g, m, parent) => { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o; };
  const S = (r, w = 14, h = 10) => new THREE.SphereGeometry(r, w, h), Cap = (r, l, rs = 10) => new THREE.CapsuleGeometry(r, l, 4, rs);
  const fluffy = d.breed === 'golden', bushy = d.breed === 'shepherd' || fluffy, slim = d.breed === 'terrier';
  // Rumpf: tiefe Brust, schmalere Taille, Hüfte; Hals schräg nach oben
  const tw = slim ? 0.85 : 1;
  const torso = [[S(1, 18, 12), _dm(0, 0.53, 0.02, 0, 0, 0, 0.145 * tw, 0.15, 0.3)], [S(1, 16, 12), _dm(0, 0.5, 0.17, 0, 0, 0, 0.165 * tw, 0.185, 0.17)], [S(1, 14, 10), _dm(0, 0.54, -0.2, 0, 0, 0, 0.14 * tw, 0.15, 0.15)],
    [Cap(0.08, 0.17), _dm(0, 0.66, 0.29, -0.8)]];
  if (fluffy) for (let k = 0; k < 7; k++) torso.push([S(0.06, 8, 6), _dm(Math.sin(k * 2.1) * 0.08, 0.42 + (k % 3) * 0.03, 0.2 + Math.cos(k * 1.7) * 0.06)]);   // Brustfell
  if (bushy) torso.push([S(1, 10, 8), _dm(0, 0.66, 0.24, -0.6, 0, 0, 0.1, 0.12, 0.09)]);   // Halskrause
  mesh(dogPart(torso, d, 'body'), fur, body);
  // Halsband mit Marke
  mesh(new THREE.TorusGeometry(0.085, 0.014, 6, 18).applyMatrix4(_dm(0, 0.69, 0.31, -0.8 + Math.PI / 2)), coll, body);
  mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.005, 12).applyMatrix4(_dm(0, 0.6, 0.38, Math.PI / 2 - 0.3)), gold, body);
  // Kopf (dreht sich zum Spieler)
  const head = new THREE.Group(); head.position.set(0, 0.76, 0.37); body.add(head);
  const ml = d.breed === 'shepherd' ? 0.17 : slim ? 0.11 : 0.14, mr = d.breed === 'shepherd' ? 0.05 : 0.058;
  const hp = [[S(1, 16, 12), _dm(0, 0, 0, 0, 0, 0, 0.105, 0.098, 0.115)], [S(1, 10, 8), _dm(0, 0.045, 0.06, 0, 0, 0, 0.09, 0.04, 0.05)],
    [new THREE.CylinderGeometry(mr * 0.78, mr, ml, 14), _dm(0, -0.04, 0.07 + ml / 2, Math.PI / 2 - 0.12)], [S(mr * 0.8, 12, 8), _dm(0, -0.035, 0.07 + ml, 0, 0, 0, 1, 0.9, 0.8)]];
  if (!slim && d.breed !== 'shepherd') for (const t of [-1, 1]) hp.push([S(0.035, 8, 6), _dm(t * 0.035, -0.07, 0.11 + ml * 0.4, 0, 0, 0, 1, 1, 1.6)]);   // Lefzen
  mesh(dogPart(hp, d, 'head'), fur, head);
  mesh(S(0.028, 12, 8).applyMatrix4(_dm(0, -0.022, 0.085 + ml, 0, 0, 0, 1.2, 0.85, 0.9)), blk, head);   // Nase
  for (const t of [-1, 1]) { mesh(S(0.019, 12, 10).applyMatrix4(_dm(t * 0.05, 0.03, 0.088)), eyeM, head); }
  const tongue = mesh(new THREE.CapsuleGeometry(0.022, 0.05, 3, 8).applyMatrix4(_dm(0, -0.1, 0.09 + ml * 0.8, 0.25, 0, 0, 1, 0.35, 1)), pink, head); tongue.visible = false;
  // Ohren: Schlappohren (Golden, Labrador, Terrier halb) oder Stehohren (Schäferhund), je eigene Gruppe zum Schwingen
  const ears = [];
  for (const t of [-1, 1]) {
    const eg = new THREE.Group(); eg.position.set(t * 0.075, 0.075, -0.01); head.add(eg); ears.push(eg);
    if (d.breed === 'shepherd') mesh(dogPaint(new THREE.ConeGeometry(0.045, 0.12, 10).applyMatrix4(_dm(t * 0.01, 0.06, 0, 0, 0, -t * 0.25, 1, 1, 0.45)), d, 'ear'), fur, eg);
    else mesh(dogPaint(S(1, 12, 10).applyMatrix4(_dm(t * 0.025, slim ? -0.015 : -0.055, 0.005, 0, 0, t * (slim ? 1.1 : 0.25), 0.028, slim ? 0.05 : 0.075, 0.05)), d, 'ear'), fur, eg);
    eg.userData.t = t;
  }
  // Beine: Oberschenkel/Oberarm am Schulter-/Hüftgelenk, darunter ein Kniegelenk mit Unterbein und Pfote
  const legs = [];
  for (const [x, z, ph, front] of [[0.085, 0.19, 0, true], [-0.085, 0.19, Math.PI, true], [0.08, -0.21, Math.PI, false], [-0.08, -0.21, 0, false]]) {
    const g = new THREE.Group(); g.position.set(x * tw, 0.47, z); body.add(g);
    const up = front ? [[Cap(0.048, 0.16), _dm(0, -0.1, 0)]] : [[Cap(0.06, 0.13), _dm(0, -0.08, -0.03, 0.35)]];
    if (fluffy) up.push([S(0.04, 8, 6), _dm(0, -0.13, front ? -0.04 : -0.07)]);
    mesh(dogPart(up, d, 'leg', new Matrix4().makeTranslation(x, 0.47, z)), fur, g);
    const knee = new THREE.Group(); knee.position.set(0, -0.2, front ? 0 : -0.06); g.add(knee);
    mesh(dogPart([[Cap(0.034, 0.15), _dm(0, -0.1, front ? 0.005 : 0.03, front ? 0 : -0.25)]], d, 'leg', new Matrix4().makeTranslation(x, 0.27, z)), fur, knee);
    const paw = [[S(1, 10, 8), _dm(0, -0.215, front ? 0.03 : 0.065, 0, 0, 0, 0.043, 0.028, 0.06)]];
    for (const tx of [-0.022, 0, 0.022]) paw.push([S(0.016, 6, 5), _dm(tx, -0.22, (front ? 0.03 : 0.065) + 0.05)]);
    mesh(dogPart(paw, d, 'paw', new Matrix4().makeTranslation(x, 0.25, z)), fur, knee);
    g.userData = { ph, knee, front }; legs.push(g);
  }
  // Schwanz aus drei Gliedern (biegt sich beim Wedeln)
  const tail = new THREE.Group(); tail.position.set(0, 0.58, -0.32); body.add(tail);
  const tr = d.breed === 'lab' ? 0.032 : slim ? 0.022 : 0.026, tl = slim ? 0.05 : 0.09, segs = [];
  let par = tail;
  for (let k = 0; k < 3; k++) {
    const sg = new THREE.Group(); if (k) sg.position.y = tl + tr; par.add(sg);
    const r = tr * (1 - k * 0.22), tp = [[Cap(r, tl), _dm(0, (tl + r) / 2, 0)]];
    if (bushy) tp.push([S(1, 10, 8), _dm(0, (tl + r) / 2, -0.01, 0, 0, 0, r * (fluffy ? 2.2 : 1.8), tl * 0.7, r * (fluffy ? 2.6 : 1.9))]);
    mesh(dogPart(tp, d, 'tail'), fur, sg); segs.push(sg); par = sg;
  }
  tail.userData.segs = segs; tail.rotation.x = -0.75;
  scene.add(root);
  return { d, root, body, head, legs, tail, ears, tongue, x: 0, z: 0, yaw: 0, speed: 0, ph: 0, wag: 0.5, happy: 0, state: d.mode === 'sleep' ? 'lie' : 'walk', wp: 0, pause: 0, barkT: 8 + Math.random() * 20, tgt: null, look: 0 };
}
function buildDogs() {
  for (const d of DOG_DEF) {
    const g = makeDog(d);
    if (d.mode === 'path') { [g.x, g.z] = d.pts[0]; } else if (d.mode === 'play') { [g.x, g.z] = d.c; } else { [g.x, g.z] = d.at; g.yaw = d.yaw; }
    DOGS.push(g);
  }
}
// Bellen: Sägezahn mit fallender Tonhöhe durch zwei Formantfilter, dazu ein Luftstoß. Räumlich am Hund.
function dogBark(g, happy = false) {
  const c = audio.ctx; if (!c) return;
  const pn = c.createPanner(); pn.panningModel = 'HRTF'; pn.distanceModel = 'inverse'; pn.refDistance = 3; pn.rolloffFactor = 1.2; pn.maxDistance = 200;
  setPos3(pn, _dv.set(g.x, 0.8, g.z)); pn.connect(audio.sfx); { const sg = c.createGain(); sg.gain.value = 0.25; pn.connect(sg); sg.connect(audio.rev); }
  const n = happy ? 2 : 1 + (Math.random() < 0.45 ? 1 : 0), f0 = (happy ? 640 : 470) * (1.25 - g.d.s * 0.3) * (0.92 + Math.random() * 0.16);
  for (let k = 0; k < n; k++) {
    const t = c.currentTime + 0.02 + k * (0.2 + Math.random() * 0.05);
    const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f0 * 0.8, t); o.frequency.exponentialRampToValueAtTime(f0, t + 0.03); o.frequency.exponentialRampToValueAtTime(f0 * 0.55, t + 0.15);
    const mix = c.createGain(); mix.gain.setValueAtTime(0.0001, t); mix.gain.exponentialRampToValueAtTime(0.3, t + 0.012); mix.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
    for (const [fq, q, gv] of [[950, 1.6, 1], [2300, 2.2, 0.55]]) { const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = fq * (0.95 + Math.random() * 0.1); b.Q.value = q; const gg = c.createGain(); gg.gain.value = gv; o.connect(b); b.connect(gg); gg.connect(mix); }
    const ns = c.createBufferSource(); ns.buffer = audio.noise; const nb = c.createBiquadFilter(); nb.type = 'bandpass'; nb.frequency.value = 1400; nb.Q.value = 0.9;
    const ng = c.createGain(); ng.gain.setValueAtTime(0.16, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.09); ns.connect(nb); nb.connect(ng); ng.connect(mix);
    mix.connect(pn); o.start(t); o.stop(t + 0.2); ns.start(t, Math.random()); ns.stop(t + 0.12);
  }
}
const _dv = new Vector3(), _dPrev = [new Vector3(), new Vector3()], _dPlaced = [false, false];
function petDog() {
  const g = dogTarget; if (!g) return false;
  g.happy = 3.2; g.state = 'sit'; g.pause = 3.2; dogBark(g, true);
  burst(_dv.set(g.x, 1.0 * g.d.s, g.z), new Color('#ff6fa8'), 12, 1.6, 0.6);
  const done = state.dogs || (state.dogs = []);
  if (!done.includes(g.d.name)) {
    done.push(g.d.name); saveProgress();
    if (done.length >= DOGS.length && !state.dogFriend) { state.dogFriend = true; addMoney(400); saveProgress(); showBanner(L('DOG FRIEND!', 'HUNDEFREUND!'), L('All four dogs petted · +$400', 'Alle vier Hunde gestreichelt · +400 $'), 4); sfx.passed(); }
    else toast(L(`${g.d.name} is happy! Dogs petted: ${done.length}/${DOGS.length}`, `${g.d.name} freut sich! Hunde gestreichelt: ${done.length}/${DOGS.length}`));
  } else toast(L(`${g.d.name} wags its tail.`, `${g.d.name} wedelt mit dem Schwanz.`));
  return true;
}
function updateDogs(dt) {
  const me = player.body.pos, T = performance.now() / 1000;
  // frisch gesetzte Portale in der Nähe: kurz bellen und hinschauen
  const fresh = [];
  for (let i = 0; i < 2; i++) { const p = myPortals[i]; if (p.placed && (!_dPlaced[i] || p.pos.distanceToSquared(_dPrev[i]) > 0.01)) fresh.push(p.pos.clone()); _dPlaced[i] = p.placed; _dPrev[i].copy(p.pos); }
  dogTarget = null; let best = 2.1;
  const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw);
  for (const g of DOGS) {
    const dxp = me.x - g.x, dzp = me.z - g.z, dp = Math.hypot(dxp, dzp), d = g.d;
    if (dp > 160) { g.root.visible = false; continue; }
    g.root.visible = !HOME.in;
    for (const fp of fresh) if (Math.hypot(fp.x - g.x, fp.z - g.z) < 14) { if (g.state !== 'lie') dogBark(g); g.look = 1.2; g.lookAt = fp; }
    if (g.happy > 0) g.happy -= dt;
    // Verhalten
    let want = 0, tx = g.x, tz = g.z;
    if (g.state === 'lie') {
      if (dp < 4) { g.state = 'sit'; g.pause = 2 + Math.random() * 2; }
    } else if (g.state === 'sit' || g.state === 'sniff') {
      g.pause -= dt; if (g.pause <= 0) g.state = d.mode === 'sleep' ? (dp < 4 ? 'sit' : 'lie') : 'walk';
      if (g.state === 'sit' && d.mode === 'sleep' && dp < 4) g.pause = Math.max(g.pause, 0.5);
    } else {
      if (d.mode === 'path') { const p = d.pts[g.wp]; tx = p[0]; tz = p[1]; if (Math.hypot(tx - g.x, tz - g.z) < 0.6) { g.wp = (g.wp + 1) % d.pts.length; if (Math.random() < 0.35) { g.state = 'sniff'; g.pause = 1.5 + Math.random() * 2; } } want = 1.25; }
      else if (d.mode === 'play' && dp < 2.4) { g.state = 'sit'; g.pause = 2.5; }   // kommt man näher, setzt sie sich hin und wartet aufs Streicheln
      else if (d.mode === 'play') {
        if (!g.tgt || Math.hypot(g.tgt[0] - g.x, g.tgt[1] - g.z) < 0.6) { const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * d.r; g.tgt = [d.c[0] + Math.cos(a) * r, d.c[1] + Math.sin(a) * r]; g.run = Math.random() < 0.45; if (Math.random() < 0.25) { g.state = 'sit'; g.pause = 1 + Math.random() * 1.5; } }
        tx = g.tgt[0]; tz = g.tgt[1]; want = g.run ? 3.6 : 1.4;
      }
      if (dp < 0.9) want = 0;   // nicht in den Spieler laufen
    }
    // Bewegung
    if (want > 0 && g.state === 'walk') {
      const ty = Math.atan2(tx - g.x, tz - g.z); let dy = ty - g.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      g.yaw += clamp(dy, -4 * dt, 4 * dt);
      g.speed += (want * (Math.abs(dy) > 1.2 ? 0.3 : 1) - g.speed) * Math.min(1, dt * 4);
    } else g.speed += (0 - g.speed) * Math.min(1, dt * 6);
    g.x += Math.sin(g.yaw) * g.speed * dt; g.z += Math.cos(g.yaw) * g.speed * dt;
    // Bellen ab und zu, wenn jemand in der Nähe ist
    g.barkT -= dt; if (g.barkT <= 0) { g.barkT = 14 + Math.random() * 30; if (dp < 30 && g.state !== 'lie') dogBark(g); }
    // Pose
    const sit = g.state === 'sit', lie = g.state === 'lie', sniff = g.state === 'sniff';
    g.ph += dt * (g.speed * 6.5 + (g.speed > 0.05 ? 2 : 0));
    const amp = Math.min(1, g.speed / 1.2) * (g.speed > 2 ? 0.75 : 0.5);
    g.root.position.set(g.x, 0.15 + (lie ? -0.26 : sit ? -0.06 : Math.abs(Math.sin(g.ph)) * 0.02 * Math.min(1, g.speed)) * d.s, g.z);
    g.root.rotation.y = g.yaw;
    g.body.rotation.x = sit ? -0.42 : lie ? 0 : 0;
    g.legs.forEach((l, k) => {
      const kn = l.userData.knee, fr = l.userData.front;
      if (lie) { l.rotation.x = fr ? 1.35 : -1.25; kn.rotation.x = fr ? -0.2 : 1.9; }
      else if (sit) { l.rotation.x = fr ? 0.3 : -1.1; kn.rotation.x = fr ? -0.1 : 1.75; }
      else {
        const p = g.ph + l.userData.ph + (fr ? 0 : 0.4); l.rotation.x = Math.sin(p) * amp;
        // Knie: vorn knickt das Unterbein beim Vorschwingen nach hinten, hinten das Sprunggelenk nach vorn
        kn.rotation.x = (fr ? -1 : 1) * Math.max(0, Math.sin(p + (fr ? 1.4 : -1.4))) * amp * 1.3 + (fr ? 0 : 0.12);
      }
    });
    // Atmen, Hecheln (Zunge raus beim Rennen oder wenn er sich freut), Ohren schwingen beim Laufen
    const pant = g.speed > 2 || g.happy > 0 || (sit && dp < 4);
    g.body.scale.y = 1 + Math.sin(T * (pant ? 9 : 2.2)) * (pant ? 0.012 : 0.008);
    g.tongue.visible = pant && !lie; if (g.tongue.visible) g.tongue.scale.y = 1 + Math.sin(T * 9) * 0.15;
    for (const e of g.ears) { const t = e.userData.t; e.rotation.x = (d.breed === 'shepherd' ? 0 : Math.sin(g.ph * 2) * 0.18 * Math.min(1, g.speed / 2) + (g.speed > 2.5 ? -0.35 : 0)); e.rotation.z = d.breed === 'shepherd' ? Math.sin(T * 0.7 + t) * 0.04 : t * (g.look > 0 ? -0.15 : 0); }
    g.wag += ((g.happy > 0 || (dp < 5 && !lie) ? 1 : 0.35) - g.wag) * Math.min(1, dt * 3);
    { const wa = Math.sin(T * (8 + g.wag * 8)) * (0.18 + g.wag * 0.32), sg = g.tail.userData.segs;
      g.tail.rotation.y = wa; for (let k = 1; k < sg.length; k++) { sg[k].rotation.z = Math.sin(T * (8 + g.wag * 8) - k * 0.9) * (0.2 + g.wag * 0.25); sg[k].rotation.x = d.breed === 'shepherd' ? 0.25 : d.breed === 'terrier' ? -0.1 : 0.12; }
      g.tail.rotation.x = lie ? -1.4 : (d.breed === 'terrier' ? -0.35 : d.breed === 'shepherd' ? -2.2 : -0.95) - g.wag * 0.25; }
    // Kopf: zum Spieler oder zu einem frischen Portal schauen, beim Schnüffeln zum Boden
    let hy = 0, hx = sniff ? 0.7 : lie ? 0.25 : 0;
    const lt = g.look > 0 && g.lookAt ? g.lookAt : dp < 7 ? me : null;
    if (g.look > 0) g.look -= dt;
    if (lt && !sniff) { const a = Math.atan2(lt.x - g.x, lt.z - g.z) - g.yaw; hy = clamp(Math.atan2(Math.sin(a), Math.cos(a)), -1.1, 1.1); hx = sit ? 0.25 : -0.1; }
    g.head.rotation.y += (hy - g.head.rotation.y) * Math.min(1, dt * 5); g.head.rotation.x += (hx - g.head.rotation.x) * Math.min(1, dt * 4);
    // Streichel-Ziel: nah dran und ungefähr davor
    if (dp < best && !player.held && !player.car && !player.ride && (dxp * -fx + dzp * -fz) / Math.max(dp, 0.01) > 0.35) { best = dp; dogTarget = g; }
  }
}
