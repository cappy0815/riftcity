// ===================================================================
// Teil Y: Hunde – vier Hunde in der Stadt (Park, Strand, Platz). Selbst
// gebaut aus einfachen Formen, mit Laufbewegung, Schwanzwedeln, Bellen
// (selbst erzeugt) und Streicheln (E). Alle vier gestreichelt = Hundefreund.
// ===================================================================
const DOGS = [];
let dogTarget = null;
const DOG_DEF = [
  // Name, Fell, Ohren, Größe, Verhalten, Wegpunkte oder Mitte/Radius
  { name: 'Bello', fur: '#c8913f', ear: '#a8742c', s: 1.0, mode: 'path', pts: [[-74, 56], [-38, 56], [-56, 56], [-56, 76], [-56, 38], [-56, 56]] },
  { name: 'Luna', fur: '#1f1b19', ear: '#1f1b19', s: 0.85, mode: 'play', c: [-44, 46], r: 7 },
  { name: 'Rocky', fur: '#6b4528', ear: '#4a2f1a', s: 1.1, mode: 'path', pts: [[112, 163.5], [145, 164], [143, 166], [112, 166]] },   // am Wasser, am Leuchtturm vorbei
  { name: 'Kalle', fur: '#e9e2d6', ear: '#8a5a32', s: 0.8, mode: 'sleep', at: [-6.6, 14.6], yaw: 2.2 }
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
function makeDog(d) {
  const fur = new THREE.MeshStandardMaterial({ color: d.fur, roughness: 0.92 }), ear = new THREE.MeshStandardMaterial({ color: d.ear, roughness: 0.92 });
  const blk = new THREE.MeshStandardMaterial({ color: '#0d0d0f', roughness: 0.35 });
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); root.scale.setScalar(d.s);
  const mesh = (g, m, parent) => { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o; };
  // Rumpf, Brust, Hals
  mesh(dogMerge([[new THREE.CapsuleGeometry(0.15, 0.42, 6, 14), _dm(0, 0.5, -0.02, Math.PI / 2)], [new THREE.SphereGeometry(0.17, 14, 10), _dm(0, 0.52, 0.17, 0, 0, 0, 1, 1.05, 1)],
    [new THREE.CapsuleGeometry(0.075, 0.16, 4, 10), _dm(0, 0.66, 0.28, -0.75)]]), fur, body);
  // Kopf (dreht sich zum Spieler), Ohren hängen
  const head = new THREE.Group(); head.position.set(0, 0.74, 0.36); body.add(head);
  mesh(dogMerge([[new THREE.SphereGeometry(0.115, 14, 10), _dm(0, 0, 0, 0, 0, 0, 1, 0.95, 1.08)], [new THREE.CapsuleGeometry(0.06, 0.09, 4, 10), _dm(0, -0.035, 0.12, Math.PI / 2 - 0.12, 0, 0, 1.15, 1, 0.9)]]), fur, head);
  mesh(dogMerge([[new THREE.SphereGeometry(0.05, 10, 8), _dm(0.1, -0.02, -0.01, 0, 0, 0.35, 0.5, 1.3, 0.28)], [new THREE.SphereGeometry(0.05, 10, 8), _dm(-0.1, -0.02, -0.01, 0, 0, -0.35, 0.5, 1.3, 0.28)]]), ear, head);
  mesh(dogMerge([[new THREE.SphereGeometry(0.026, 8, 6), _dm(0, -0.02, 0.215)], [new THREE.SphereGeometry(0.017, 8, 6), _dm(0.05, 0.035, 0.085)], [new THREE.SphereGeometry(0.017, 8, 6), _dm(-0.05, 0.035, 0.085)]]), blk, head);
  // Beine: Drehpunkt an Schulter/Hüfte
  const legGeo = dogMerge([[new THREE.CapsuleGeometry(0.045, 0.2, 4, 8), _dm(0, -0.13, 0)], [new THREE.CapsuleGeometry(0.035, 0.16, 4, 8), _dm(0, -0.32, 0.01)], [new THREE.SphereGeometry(0.045, 8, 6), _dm(0, -0.43, 0.025, 0, 0, 0, 1, 0.7, 1.25)]]);
  const legs = [[0.085, 0.2, 0], [-0.085, 0.2, Math.PI], [0.085, -0.2, Math.PI], [-0.085, -0.2, 0]].map(([x, z, ph]) => { const g = new THREE.Group(); g.position.set(x, 0.46, z); body.add(g); mesh(legGeo, fur, g); g.userData.ph = ph; return g; });
  // Schwanz
  const tail = new THREE.Group(); tail.position.set(0, 0.56, -0.3); body.add(tail);
  mesh(new THREE.CapsuleGeometry(0.025, 0.24, 4, 8).translate(0, 0.14, 0), fur, tail); tail.rotation.x = -0.75;
  scene.add(root);
  return { d, root, body, head, legs, tail, x: 0, z: 0, yaw: 0, speed: 0, ph: 0, wag: 0.5, happy: 0, state: d.mode === 'sleep' ? 'lie' : 'walk', wp: 0, pause: 0, barkT: 8 + Math.random() * 20, tgt: null, look: 0 };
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
      if (lie) l.rotation.x = k < 2 ? 1.35 : -1.35;
      else if (sit) l.rotation.x = k < 2 ? 0.42 : -1.15;
      else l.rotation.x = Math.sin(g.ph + l.userData.ph + (k >= 2 ? 0.4 : 0)) * amp;
    });
    g.wag += ((g.happy > 0 || (dp < 5 && !lie) ? 1 : 0.35) - g.wag) * Math.min(1, dt * 3);
    g.tail.rotation.y = Math.sin(T * (8 + g.wag * 8)) * (0.25 + g.wag * 0.5); g.tail.rotation.x = lie ? -0.2 : -0.75 - g.wag * 0.25;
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
