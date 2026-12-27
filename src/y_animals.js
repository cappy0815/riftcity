// ===================================================================
// Teil Y2: Vögel – Enten auf dem Parkteich (mit Küken), Tauben auf dem
// Platz und Möwen am Strand. Selbst gebaut aus einfachen Formen (Fellfarben
// als Eckpunktfarben), mit Flügelschlag, Picken, Auffliegen, wenn man zu
// nah kommt oder rennt, und selbst erzeugten Lauten.
// ===================================================================
const BIRDS = [];
const BIRD_KIND = {
  pigeon: { s: 1.0, body: '#8e95a3', head: '#5d6474', neck: '#4f7d70', wing: '#a3aab5', bar: '#3e4350', tip: '#3a3f4a', beak: '#2b2b2b', leg: '#c4566a', tail: '#5d6474' },
  gull: { s: 1.65, body: '#f5f5f2', head: '#f7f7f4', neck: '#f5f5f2', wing: '#b8c0c9', bar: '#b8c0c9', tip: '#18191c', beak: '#e8c23a', leg: '#e2b250', tail: '#f5f5f2' },
  drake: { s: 1.5, body: '#b9b4ab', head: '#1d5a33', neck: '#f4f4ee', chest: '#6b3b24', wing: '#9c968c', bar: '#2f56b5', tip: '#5b544c', beak: '#d8c13a', leg: '#e8902e', tail: '#1c1c1f' },
  duck: { s: 1.45, body: '#8a6a48', head: '#7a5c3e', neck: '#8a6a48', chest: '#94744f', wing: '#7a5c40', bar: '#2f56b5', tip: '#5e4630', beak: '#c98a3a', leg: '#e8902e', tail: '#6e5236' },
  chick: { s: 0.62, body: '#dcc25a', head: '#cfae46', neck: '#dcc25a', chest: '#e6d27a', wing: '#c9a843', bar: '#c9a843', tip: '#b8963a', beak: '#3a3428', leg: '#e8902e', tail: '#c9a843' }
};
// Gruppen: [Art, Anzahl, Verhalten, Mitte/Daten]
const BIRD_GROUPS = [
  { kind: 'pigeon', n: 9, mode: 'ground', home: [7.5, -8.5], r: 3.6, scare: 3.2 },
  { kind: 'pigeon', n: 6, mode: 'ground', home: [-8.8, 7.2], r: 3.0, scare: 3.2 },
  { kind: 'gull', n: 5, mode: 'ground', home: [104, 165.2], r: 6.5, scare: 4.5, y: 0.15 },
  { kind: 'gull', n: 3, mode: 'soar', home: [112, 190], r: 22, h: 13 },
  { kind: 'gull', n: 3, mode: 'soar', home: [20, 178], r: 16, h: 10 },
  { kind: 'gull', n: 3, mode: 'soar', home: [62, 142], r: 18, h: 16 },
  { kind: 'gull', n: 3, mode: 'soar', home: [36, 182], r: 26, h: 19 },
  { kind: 'gull', n: 4, mode: 'ground', home: [28, 158.5], r: 5, scare: 4.5, y: 0.15 },   // Hafenpromenade
  { kind: 'drake', n: 2, mode: 'swim', home: [-69, 67.5], r: 3.6 },
  { kind: 'duck', n: 1, mode: 'swim', home: [-69, 67.5], r: 3.6, mom: true },
  { kind: 'chick', n: 4, mode: 'follow' }
];
const _bm = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new Vector3(sx, sy, sz));
// Teile zusammenfassen, jedes mit eigener Farbe (Eckpunktfarben), plus feines Rauschen fürs Gefieder
function birdMerge(parts) {
  const arrs = parts.map(([g, m, col]) => { const q = (g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(m); return [q.attributes.position.array, q.attributes.normal.array, new Color(col)]; });
  const n = arrs.reduce((a, [p]) => a + p.length, 0), P = new Float32Array(n), N = new Float32Array(n), C = new Float32Array(n);
  let o = 0;
  for (const [p, nn, c] of arrs) {
    P.set(p, o); N.set(nn, o);
    for (let i = 0; i < p.length; i += 3) { const nz = 1 + Math.sin(p[i] * 310 + p[i + 2] * 170) * Math.sin(p[i + 1] * 260) * 0.06; C[o + i] = clamp(c.r * nz, 0, 1); C[o + i + 1] = clamp(c.g * nz, 0, 1); C[o + i + 2] = clamp(c.b * nz, 0, 1); }
    o += p.length;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3));
  g.computeBoundingSphere(); return g;
}
const BIRD_MAT = new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.85 });
const BIRD_EYE = new THREE.MeshPhysicalMaterial({ color: '#0c0c0d', roughness: 0.15, clearcoat: 1 });
const BIRD_GEO = {};
function birdGeos(kind) {
  if (BIRD_GEO[kind]) return BIRD_GEO[kind];
  const K = BIRD_KIND[kind], S = (r, w = 12, h = 9) => new THREE.SphereGeometry(r, w, h), water = kind === 'drake' || kind === 'duck' || kind === 'chick';
  const chick = kind === 'chick';
  const body = [
    [S(1, 14, 10), _bm(0, 0.12, 0, 0, 0, 0, 0.068, 0.062, 0.125), K.body],
    [S(1, 12, 9), _bm(0, 0.125, 0.07, 0, 0, 0, 0.062, 0.064, 0.07), K.chest || K.neck],
    [S(1, 10, 8), _bm(0, 0.175, 0.085, -0.4, 0, 0, 0.038, 0.05, 0.04), K.neck],
    [S(chick ? 0.05 : 0.04, 12, 9), _bm(0, chick ? 0.2 : 0.205, chick ? 0.08 : 0.105), K.head],
    [new THREE.BoxGeometry(0.07, 0.012, 0.09), _bm(0, 0.13, -0.14, 0.22), K.tail],
    [new THREE.ConeGeometry(water ? 0.016 : 0.011, water ? 0.045 : 0.036, 8), _bm(0, chick ? 0.193 : 0.197, chick ? 0.13 : 0.15, Math.PI / 2, 0, 0, water ? 1.4 : 1, 1, water ? 0.45 : 1), K.beak]
  ];
  if (kind === 'gull') body.push([S(1, 8, 6), _bm(0, 0.188, 0.15, 0, 0, 0, 0.006, 0.006, 0.006), '#d0402a']);   // roter Fleck am Schnabel
  if (!water) for (const t of [-1, 1]) body.push([new THREE.CylinderGeometry(0.006, 0.006, 0.075, 5), _bm(t * 0.025, 0.04, 0.01), K.leg], [new THREE.BoxGeometry(0.03, 0.006, 0.04), _bm(t * 0.025, 0.004, 0.025), K.leg]);
  const eyes = new THREE.BufferGeometry().copy(birdMerge([[S(0.008, 8, 6), _bm(0.03, chick ? 0.21 : 0.215, chick ? 0.1 : 0.12), '#000'], [S(0.008, 8, 6), _bm(-0.03, chick ? 0.21 : 0.215, chick ? 0.1 : 0.12), '#000']]));
  // Flügel: Drehpunkt an der Schulter, Flügel liegt nach außen; Spitze dunkel, Spiegel/Binden farbig
  const wing = t => birdMerge([[S(1, 12, 8), _bm(t * 0.075, 0, -0.02, 0, 0, 0, 0.08, 0.012, 0.075), K.wing], [S(1, 10, 6), _bm(t * 0.06, 0.004, -0.035, 0, 0, 0, 0.05, 0.01, 0.025), K.bar], [S(1, 10, 6), _bm(t * 0.15, -0.002, -0.06, 0, t * 0.5, 0, 0.05, 0.008, 0.035), K.tip]]);
  return (BIRD_GEO[kind] = { body: birdMerge(body), eyes, wL: wing(1), wR: wing(-1), s: K.s, water });
}
function makeBird(kind) {
  const G = birdGeos(kind), root = new THREE.Group(), b = new THREE.Group(); root.add(b); root.scale.setScalar(G.s);
  const m = new THREE.Mesh(G.body, BIRD_MAT); m.castShadow = true; b.add(m); b.add(new THREE.Mesh(G.eyes, BIRD_EYE));
  const wl = new THREE.Group(), wr = new THREE.Group(); wl.position.set(0.045, 0.155, 0.02); wr.position.set(-0.045, 0.155, 0.02); b.add(wl, wr);
  const ml = new THREE.Mesh(G.wL, BIRD_MAT), mr = new THREE.Mesh(G.wR, BIRD_MAT); ml.castShadow = mr.castShadow = true; wl.add(ml); wr.add(mr);
  scene.add(root);
  return { kind, root, b, wl, wr, water: G.water, x: 0, y: 0, z: 0, yaw: Math.random() * 6.28, st: 'walk', t: Math.random() * 3, tgt: null, ph: Math.random() * 6, fly: null, callT: 4 + Math.random() * 20 };
}
function buildBirds() {
  buildFarm();
  let mom = null;
  for (const grp of BIRD_GROUPS) {
    for (let i = 0; i < grp.n; i++) {
      const B = makeBird(grp.kind); B.g = grp; B.mode = grp.mode;
      if (grp.mode === 'follow') { B.lead = i ? BIRDS[BIRDS.length - 1] : mom; const L = B.lead || { x: -69, z: 67.5 }; B.x = L.x - 0.4; B.z = L.z; B.y = 0.17; }
      else {
        const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * (grp.mode === 'soar' ? 1 : grp.r);
        B.x = grp.home[0] + Math.cos(a) * r * (grp.mode === 'soar' ? grp.r : 1); B.z = grp.home[1] + Math.sin(a) * r * (grp.mode === 'soar' ? grp.r : 1);
        B.y = grp.mode === 'soar' ? grp.h + Math.random() * 3 : grp.mode === 'swim' ? 0.17 : (grp.y ?? 0.15);
        if (grp.mode === 'soar') { B.st = 'soar'; B.a = a; B.w = (0.12 + Math.random() * 0.05) * (i % 2 ? 1 : -1); }
        if (grp.mode === 'swim') B.st = 'swim';
      }
      if (grp.mom) mom = B;
      BIRDS.push(B);
    }
  }
}
// Laute: Quaken (nasal, zwei Stöße), Gurren (tiefer Ton mit Vibrato), Möwenruf (gleitender Pfeifton), Flattern (Rauschstöße)
let _birdCallT = 0;
function birdSound(B, what) {
  const c = audio.ctx; if (!c || !audio.noise) return;
  // Rufe sparsam: höchstens einer alle 7 s (Möwen 12 s), sonst piepst es dauernd
  if (what !== 'flap') { const now = performance.now(), gap = what === 'gull' ? 12000 : 7000; if (now - _birdCallT < gap) return; _birdCallT = now; }
  if (what === 'gull' && playSnd('gull', { vol: 0.35, pos: _bv.set(B.x, B.y, B.z), rev: 0.2, vary: 0.1 })) return;   // echte Möwenaufnahme
  const pn = c.createPanner(); pn.panningModel = 'HRTF'; pn.distanceModel = 'inverse'; pn.refDistance = what === 'gull' ? 6 : 2.5; pn.rolloffFactor = 1.3; pn.maxDistance = 160;
  setPos3(pn, _bv.set(B.x, B.y + 0.2, B.z)); pn.connect(audio.sfx); { const sg = c.createGain(); sg.gain.value = 0.2; pn.connect(sg); sg.connect(audio.rev); }
  const t0 = c.currentTime + 0.02;
  if (what === 'flap') {
    for (let k = 0; k < 6; k++) { const t = t0 + k * 0.07, ns = c.createBufferSource(); ns.buffer = audio.noise; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 700 + Math.random() * 500; f.Q.value = 0.8;
      const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06); ns.connect(f); f.connect(g); g.connect(pn); ns.start(t, Math.random()); ns.stop(t + 0.07); }
    return;
  }
  return;   // keine künstlichen Vogelrufe mehr (klangen wie Piepen) – nur echte Möwen-Aufnahmen und Flügelschlag
  const N = what === 'quack' ? 2 + (Math.random() < 0.4 ? 1 : 0) : what === 'coo' ? 1 : 2;
  for (let k = 0; k < N; k++) {
    const t = t0 + k * (what === 'quack' ? 0.17 : what === 'gull' ? 0.3 : 0);
    const o = c.createOscillator(), g = c.createGain(); o.start(t);
    if (what === 'quack') {
      o.type = 'sawtooth'; o.frequency.setValueAtTime(310, t); o.frequency.exponentialRampToValueAtTime(240, t + 0.12);
      const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1300; f.Q.value = 3; o.connect(f); f.connect(g);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13); o.stop(t + 0.15);
    } else if (what === 'coo') {
      o.type = 'sine'; o.frequency.setValueAtTime(330, t); o.frequency.linearRampToValueAtTime(380, t + 0.25); o.frequency.linearRampToValueAtTime(300, t + 0.7);
      const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 18; lg.gain.value = 14; lfo.connect(lg); lg.connect(o.frequency); lfo.start(t); lfo.stop(t + 0.75);
      o.connect(g); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.72); o.stop(t + 0.75);
    } else {
      const f0 = 1050 + Math.random() * 200; o.type = 'sawtooth'; o.frequency.setValueAtTime(f0 * 0.75, t); o.frequency.exponentialRampToValueAtTime(f0, t + 0.06); o.frequency.exponentialRampToValueAtTime(f0 * 0.55, t + 0.24);   // heiseres „Kjaa“ statt Piepton
      const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 1.2; o.connect(f); f.connect(g);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.1, t + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24); o.stop(t + 0.26);
    }
    g.connect(pn);
  }
}
const _bv = new Vector3();
function birdTakeOff(B, me) {
  if (B.st === 'fly') return;
  const G = B.g, a = Math.atan2(B.z - me.z, B.x - me.x) + (Math.random() - 0.5) * 0.8;
  B.st = 'fly'; B.fly = { t: 0, dur: 5 + Math.random() * 4, cx: G.home[0], cz: G.home[1], R: G.r + 3 + Math.random() * 4, ang: Math.atan2(B.z - G.home[1], B.x - G.home[0]), dir: Math.random() < 0.5 ? 1 : -1, h: 3.5 + Math.random() * 3, x0: B.x, z0: B.z, y0: B.y, kick: a };
  if (Math.random() < 0.5) birdSound(B, 'flap');
}
function updateBirds(dt) {
  updateFarm(dt);
  if (!BIRDS.length) return;
  const me = player.body.pos, cam = cullCam().position, T = performance.now() / 1000, phs = Math.hypot(player.body.vel.x, player.body.vel.z);
  let flapped = 0;
  for (const B of BIRDS) {
    const dc = Math.hypot(B.x - cam.x, B.z - cam.z);
    const vis = dc < 95; B.root.visible = vis; if (!vis && B.st !== 'fly') continue;
    const dp = Math.hypot(B.x - me.x, B.z - me.z), G = B.g;
    B.ph += dt;
    let flap = 0, bob = 0, pitch = 0, headDown = 0;
    if (B.st === 'soar') {   // Möwen über dem Wasser: weite Kreise, meist gleiten, ab und zu ein paar Schläge
      B.a += B.w * dt; const R = G.r * (0.85 + Math.sin(B.ph * 0.13) * 0.15);
      const nx = G.home[0] + Math.cos(B.a) * R, nz = G.home[1] + Math.sin(B.a) * R;
      B.yaw = Math.atan2(nx - B.x, nz - B.z); B.x = nx; B.z = nz; B.y = G.h + Math.sin(B.ph * 0.4) * 1.5;
      flap = Math.sin(B.ph * 0.5) > 0.75 ? Math.sin(B.ph * 16) * 0.9 : 0.12; B.root.rotation.z = -Math.sign(B.w) * 0.35;
      B.callT -= dt; if (B.callT <= 0) { B.callT = 8 + Math.random() * 18; if (dc < 60) birdSound(B, 'gull'); }
    } else if (B.st === 'fly') {   // aufgeschreckt: hoch, eine Runde drehen, woanders landen
      const F = B.fly; F.t += dt; const u = F.t / F.dur;
      F.ang += F.dir * dt * 0.9;
      const tx = F.cx + Math.cos(F.ang) * F.R, tz = F.cz + Math.sin(F.ang) * F.R;
      const up = u < 0.15 ? u / 0.15 : u > 0.8 ? Math.max(0, (1 - u) / 0.2) : 1, k = Math.min(1, F.t / 1.2);
      const nx = (F.x0 + Math.cos(F.kick) * 2.5 * k) * (1 - k) + tx * k, nz = (F.z0 + Math.sin(F.kick) * 2.5 * k) * (1 - k) + tz * k;
      if (Math.hypot(nx - B.x, nz - B.z) > 1e-3) B.yaw = Math.atan2(nx - B.x, nz - B.z);
      B.x = nx; B.z = nz; B.y = (G.y ?? (B.water ? 0.17 : 0.15)) + F.h * Math.sin(up * Math.PI / 2);
      flap = Math.sin(B.ph * (u < 0.2 ? 30 : 20)) * (u > 0.85 ? 0.6 : 1); pitch = u < 0.15 ? -0.5 : u > 0.85 ? 0.3 : 0;
      if (F.t >= F.dur) { B.st = 'walk'; B.tgt = null; B.y = G.y ?? 0.15; B.t = 1 + Math.random() * 2; }
      flapped++;
    } else if (B.mode === 'swim' || B.mode === 'follow') {   // Enten: gemächlich paddeln, vor dem Spieler ausweichen, Küken folgen der Mutter
      let tx, tz, sp = 0.32;
      if (B.mode === 'follow') { const L = B.lead; tx = L.x - Math.sin(L.yaw) * 0.32; tz = L.z - Math.cos(L.yaw) * 0.32; sp = Math.min(0.9, Math.hypot(tx - B.x, tz - B.z) * 1.6); }
      else {
        if (!B.tgt || Math.hypot(B.tgt[0] - B.x, B.tgt[1] - B.z) < 0.4 || (B.t -= dt) < -12) { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * G.r; B.tgt = [G.home[0] + Math.cos(a) * r, G.home[1] + Math.sin(a) * r]; B.t = 0; }
        if (DUCK_LURE.p) { B.tgt = [DUCK_LURE.p.x, DUCK_LURE.p.z]; sp = 0.75; if (Math.random() < dt * 0.4) birdSound(B, 'quack'); }   // Futter: alle kommen ans Ufer
        else if (dp < 3.2) { const ax = B.x - me.x, az = B.z - me.z, l = Math.hypot(ax, az) || 1; B.tgt = [B.x + ax / l * 2, B.z + az / l * 2]; sp = 0.8; }
        [tx, tz] = B.tgt;
        B.callT -= dt; if (B.callT <= 0) { B.callT = 10 + Math.random() * 25; if (dc < 30) birdSound(B, 'quack'); }
      }
      // im Teich bleiben
      const hx = tx - G0x(B), hz = tz - G0z(B), hl = Math.hypot(hx, hz); if (hl > 3.9) { tx = G0x(B) + hx / hl * 3.9; tz = G0z(B) + hz / hl * 3.9; }
      const d = Math.hypot(tx - B.x, tz - B.z);
      if (d > 0.05) { const want = Math.atan2(tx - B.x, tz - B.z); let dy = want - B.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); B.yaw += clamp(dy, -2.5 * dt, 2.5 * dt); const v = Math.min(sp, d * 2) * dt; B.x += Math.sin(B.yaw) * v; B.z += Math.cos(B.yaw) * v; }
      B.y = 0.17 - 0.075 * BIRD_KIND[B.kind].s; bob = Math.sin(B.ph * 2.2) * 0.006; headDown = Math.sin(B.ph * 0.7) > 0.93 ? 0.5 : 0;
    } else {   // Tauben/Möwen am Boden: trippeln, picken, stehen; auffliegen bei Annäherung oder Rennen
      if (dp < G.scare || (phs > 3.6 && dp < G.scare * 2)) { for (const o of BIRDS) if (o.g === G && o.st !== 'fly' && Math.hypot(o.x - B.x, o.z - B.z) < 6) birdTakeOff(o, me); continue; }
      B.t -= dt;
      if (B.t <= 0) { const r = Math.random(); B.st = r < 0.45 ? 'walk' : r < 0.8 ? 'peck' : 'idle'; B.t = 1 + Math.random() * 2.5; if (B.st === 'walk') { const a = Math.random() * 6.283, rr2 = Math.sqrt(Math.random()) * G.r; B.tgt = [G.home[0] + Math.cos(a) * rr2, G.home[1] + Math.sin(a) * rr2]; } }
      if (B.st === 'walk' && B.tgt) {
        const d = Math.hypot(B.tgt[0] - B.x, B.tgt[1] - B.z);
        if (d > 0.1) { const want = Math.atan2(B.tgt[0] - B.x, B.tgt[1] - B.z); let dy = want - B.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); B.yaw += clamp(dy, -5 * dt, 5 * dt); const v = (B.kind === 'gull' ? 0.55 : 0.4) * dt; B.x += Math.sin(B.yaw) * v; B.z += Math.cos(B.yaw) * v; bob = Math.abs(Math.sin(B.ph * 9)) * 0.008; headDown = Math.max(0, Math.sin(B.ph * 9)) * 0.15; }
        else B.st = 'peck';
      } else if (B.st === 'peck') headDown = Math.max(0, Math.sin(B.ph * 7)) * 0.9;
      B.y = G.y ?? 0.15;
      B.callT -= dt; if (B.callT <= 0) { B.callT = 9 + Math.random() * 20; if (dc < 25) birdSound(B, B.kind === 'gull' ? 'gull' : 'coo'); }
    }
    B.root.position.set(B.x, B.y + bob, B.z); B.root.rotation.y = B.yaw; B.b.rotation.x = pitch + headDown * 0.35;
    if (B.st !== 'soar') B.root.rotation.z *= Math.max(0, 1 - dt * 4);
    const open = B.st === 'fly' || B.st === 'soar';
    B.wl.rotation.z = open ? -0.15 + flap * 0.9 : -0.05; B.wr.rotation.z = -B.wl.rotation.z;
    B.wl.rotation.y = open ? 0 : 0.95; B.wr.rotation.y = open ? 0 : -0.95;   // am Boden angelegt, im Flug ausgebreitet
  }
  if (flapped && Math.random() < dt * 0.6) { const B = BIRDS.find(b => b.st === 'fly'); if (B) birdSound(B, 'flap'); }
}
const G0x = B => (B.g.home ? B.g.home[0] : -69), G0z = B => (B.g.home ? B.g.home[1] : 67.5);

// ===================================================================
// Weide am Taleingang (Palmera Valley): Schafe und Kühe hinter einem
// Holzzaun, mit Unterstand, Tränke und Heuballen. Grasen, langsam
// umherziehen, mit dem Schwanz schlagen, ab und zu „Mäh“ und „Muh“.
// ===================================================================
const FARM = { x0: 11, x1: 25, z0: -163, z1: -149, herd: [] };   // Hangweide neben dem Platz am Taleingang (nicht auf dem Parkplatz)
const _fm = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => _bm(x, y, z, rx, ry, rz, sx, sy, sz);
// Teile mit eigener Lage zusammenfügen (Eckpunktfarben bleiben erhalten)
const fPart = (g, m) => { const q = g.clone(); q.applyMatrix4(m); return q; };
const fCol = (g, col) => colored(g, col);
function farmGeo(kind) {
  const S = (w = 16, h = 12) => new THREE.SphereGeometry(1, w, h), Cap = (r, l) => new THREE.CapsuleGeometry(r, l, 5, 10);
  if (kind === 'sheep') {   // dicke, wolkige Wolle, schwarzes Gesicht mit Schlappohren, dünne schwarze Beine
    const body = mergeGeos([fPart(blobGeo(0.33, 3, 11, 0.42, '#cfc9bb', '#f7f4ee'), _fm(0, 0.62, -0.02, 0, 0, 0, 0.95, 0.85, 1.35)),
      fPart(blobGeo(0.2, 2, 17, 0.4, '#d6d0c3', '#f4f1ea'), _fm(0, 0.7, 0.3))]);
    const head = mergeGeos([fPart(fCol(S(), '#2b2623'), _fm(0, 0, 0.07, -0.2, 0, 0, 0.08, 0.09, 0.14)), fPart(fCol(S(), '#3a3330'), _fm(0, -0.035, 0.18, 0, 0, 0, 0.055, 0.05, 0.05)),
      fPart(blobGeo(0.08, 2, 23, 0.4, '#dcd6c9', '#f6f3ec'), _fm(0, 0.07, 0.0)),
      fPart(fCol(S(10, 8), '#2b2623'), _fm(0.085, 0.02, -0.01, 0, 0.3, -0.9, 0.065, 0.022, 0.035)), fPart(fCol(S(10, 8), '#2b2623'), _fm(-0.085, 0.02, -0.01, 0, -0.3, 0.9, 0.065, 0.022, 0.035))]);
    const leg = mergeGeos([fPart(fCol(Cap(0.028, 0.34), '#2b2623'), _fm(0, -0.2, 0)), fPart(fCol(new THREE.CylinderGeometry(0.03, 0.034, 0.05, 10), '#141210'), _fm(0, -0.4, 0.005))]);
    const tail = blobGeo(0.07, 1, 29, 0.3, '#d6d0c3', '#f1eee6'); tail.scale(0.8, 1.3, 0.7); tail.translate(0, -0.06, 0);
    return { body, head, leg, tail, hy: 0.74, hz: 0.44, legY: 0.42, lx: 0.1, lz: 0.22, tz: -0.42, ty: 0.68 };
  }
  // Kuh (Holstein): glatter, kräftiger Rumpf mit schwarzen Flecken, Euter, Kopf mit heller Schnauze, Hörnchen und Ohren
  const body = mergeGeos([fPart(fCol(S(22, 16), '#f3f0e9'), _fm(0, 1.0, -0.02, 0, 0, 0, 0.37, 0.4, 0.78)), fPart(fCol(S(18, 12), '#f3f0e9'), _fm(0, 0.98, 0.52, 0, 0, 0, 0.33, 0.37, 0.32)),
    fPart(fCol(S(16, 12), '#f3f0e9'), _fm(0, 1.04, -0.55, 0, 0, 0, 0.33, 0.34, 0.28)), fPart(fCol(S(12, 10), '#e7b3a6'), _fm(0, 0.66, -0.28, 0, 0, 0, 0.14, 0.09, 0.14))]);
  { const P = body.attributes.position, C = body.attributes.color; const spots = [[0.28, 1.15, 0.15, 0.3], [-0.32, 1.02, -0.3, 0.32], [0.12, 1.33, -0.5, 0.26], [-0.22, 0.92, 0.48, 0.24], [0.33, 0.86, -0.52, 0.2], [-0.05, 1.38, 0.35, 0.18]];
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); for (const [sx, sy, sz, r] of spots) { const d = Math.hypot(x - sx, y - sy, z - sz) + (vnoise3(x * 9, y * 9, z * 9) - 0.5) * 0.12; if (d < r) { C.setXYZ(i, 0.08, 0.075, 0.07); break; } } } }
  const head = mergeGeos([fPart(fCol(S(18, 14), '#f3f0e9'), _fm(0, 0.02, 0.12, -0.15, 0, 0, 0.16, 0.19, 0.27)), fPart(fCol(S(14, 10), '#e7b3a6'), _fm(0, -0.08, 0.34, 0, 0, 0, 0.125, 0.1, 0.09)),
    fPart(fCol(S(12, 10), '#141312'), _fm(0, 0.1, 0.06, 0, 0, 0, 0.15, 0.11, 0.15)),
    fPart(fCol(S(10, 8), '#141312'), _fm(0.2, 0.08, 0.02, 0, 0.4, 0.3, 0.1, 0.035, 0.06)), fPart(fCol(S(10, 8), '#141312'), _fm(-0.2, 0.08, 0.02, 0, -0.4, -0.3, 0.1, 0.035, 0.06)),
    fPart(fCol(new THREE.ConeGeometry(0.022, 0.1, 8), '#e8dcc0'), _fm(0.1, 0.2, 0.0, 0, 0, -0.6)), fPart(fCol(new THREE.ConeGeometry(0.022, 0.1, 8), '#e8dcc0'), _fm(-0.1, 0.2, 0.0, 0, 0, 0.6))]);
  const leg = mergeGeos([fPart(fCol(Cap(0.07, 0.52), '#f3f0e9'), _fm(0, -0.32, 0)), fPart(fCol(new THREE.CylinderGeometry(0.075, 0.08, 0.1, 12), '#1c1a18'), _fm(0, -0.67, 0))]);
  const tail = mergeGeos([fPart(fCol(Cap(0.02, 0.6), '#f3f0e9'), _fm(0, -0.32, 0)), fPart(blobGeo(0.055, 1, 37, 0.3, '#141312', '#2a2826'), _fm(0, -0.68, 0))]);
  return { body, head, leg, tail, hy: 1.12, hz: 0.82, legY: 0.72, lx: 0.2, lz: 0.48, tz: -0.78, ty: 1.2 };
}
const FARM_GEO = {}, FARM_MAT = new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.9 });
function makeFarmAnimal(kind) {
  const G = FARM_GEO[kind] || (FARM_GEO[kind] = farmGeo(kind)), root = new THREE.Group();
  const mk = (g, parent) => { const m = new THREE.Mesh(g, FARM_MAT); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
  mk(G.body, root);
  const head = new THREE.Group(); head.position.set(0, G.hy, G.hz); root.add(head); mk(G.head, head);
  for (const t of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(kind === 'cow' ? 0.022 : 0.014, 8, 6), BIRD_EYE); e.position.set(t * (kind === 'cow' ? 0.14 : 0.07), kind === 'cow' ? 0.04 : 0.02, kind === 'cow' ? 0.27 : 0.15); head.add(e); }
  const legs = [];
  for (const [x, z, ph] of [[G.lx, G.lz, 0], [-G.lx, G.lz, Math.PI], [G.lx, -G.lz, Math.PI], [-G.lx, -G.lz, 0]]) { const l = new THREE.Group(); l.position.set(x, G.legY, z); root.add(l); mk(G.leg, l); l.userData.ph = ph; legs.push(l); }
  const tail = new THREE.Group(); tail.position.set(0, G.ty, G.tz); root.add(tail); mk(G.tail, tail);
  scene.add(root);
  return { kind, root, head, legs, tail, x: 0, z: 0, y: 0, yaw: Math.random() * 6.28, st: 'graze', t: Math.random() * 4, tgt: null, ph: Math.random() * 6, callT: 6 + Math.random() * 30 };
}
function buildFarm() {
  if (typeof valleyY !== 'function' || valleyY(FARM.x0, FARM.z0) == null) return;
  const F = FARM, gy = (x, z) => valleyY(x, z) ?? 0;
  // Zaun: Pfosten alle 2 m, zwei Latten; Tor an der Straßenseite (Osten) offen
  const post = (x, z) => { const y = gy(x, z); addGeo('wood', new THREE.BoxGeometry(0.12, 1.2, 0.12), M4(x, y + 0.6, z), '#7a5636'); addBox(x - 0.08, y, z - 0.08, x + 0.08, y + 1.15, z + 0.08, null, { visible: false }); };
  const rail = (x0, z0, x1, z1) => { const ya = gy(x0, z0), yb = gy(x1, z1), y = (ya + yb) / 2, L = Math.hypot(x1 - x0, z1 - z0, yb - ya);
    const q = new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), new Vector3(x1 - x0, yb - ya, z1 - z0).normalize());
    for (const h of [0.45, 0.9]) addGeo('wood', new THREE.BoxGeometry(0.05, 0.1, L), new Matrix4().compose(new Vector3((x0 + x1) / 2, y + h, (z0 + z1) / 2), q, new Vector3(1, 1, 1)), '#9a7048');
    addBox(Math.min(x0, x1) - 0.05, y, Math.min(z0, z1) - 0.05, Math.max(x0, x1) + 0.05, y + 1.0, Math.max(z0, z1) + 0.05, null, { visible: false }); };
  const side = (ax, az, bx, bz, gapAt) => { const L = Math.hypot(bx - ax, bz - az), n = Math.round(L / 2);
    for (let k = 0; k <= n; k++) post(ax + (bx - ax) * k / n, az + (bz - az) * k / n);
    for (let k = 0; k < n; k++) { if (gapAt != null && k === gapAt) continue; rail(ax + (bx - ax) * k / n, az + (bz - az) * k / n, ax + (bx - ax) * (k + 1) / n, az + (bz - az) * (k + 1) / n); } };
  side(F.x0, F.z0, F.x1, F.z0); side(F.x0, F.z1, F.x1, F.z1); side(F.x0, F.z0, F.x0, F.z1, 3); side(F.x1, F.z0, F.x1, F.z1);
  // Unterstand mit Pultdach, Tränke, Heuballen
  { const x = F.x0 + 2.6, z = F.z0 + 2.4, y = gy(x, z);
    for (const [dx, dz, h] of [[-2, -1.6, 2.6], [2, -1.6, 2.6], [-2, 1.6, 2.1], [2, 1.6, 2.1]]) { addGeo('wood', new THREE.BoxGeometry(0.16, h, 0.16), M4(x + dx, y + h / 2, z + dz), '#6a4a2e'); addBox(x + dx - 0.1, y, z + dz - 0.1, x + dx + 0.1, y + h, z + dz + 0.1, null, { visible: false }); }
    addGeo('roof', new THREE.BoxGeometry(4.6, 0.1, 3.8), M4(x, y + 2.42, z, 0, 1, 1, 1, -0.13), '#8a3b2c');
    addGeo('wood', new THREE.BoxGeometry(4.1, 1.6, 0.08), M4(x, y + 1.3, z - 1.62), '#8a6240'); }
  { const x = F.x1 - 3, z = F.z0 + 3, y = gy(x, z); addGeo('metal', roundedBoxGeo(2.2, 0.5, 0.7, 0.08, 2), M4(x, y + 0.25, z), '#8b939c'); addBox(x - 1.1, y, z - 0.35, x + 1.1, y + 0.5, z + 0.35, null, { visible: false });
    const w = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.5), waterMat); w.rotation.x = -Math.PI / 2; w.position.set(x, y + 0.45, z); scene.add(w); }
  for (const [x, z] of [[F.x0 + 5.8, F.z0 + 1.8], [F.x0 + 7.2, F.z0 + 1.6], [F.x1 - 2.2, F.z1 - 2.4]]) { const y = gy(x, z); addGeo('cloth', new THREE.CylinderGeometry(0.7, 0.7, 1.1, 16), M4(x, y + 0.7, z, 0, 1, 1, 1, Math.PI / 2), '#d9b45a'); addBox(x - 0.55, y, z - 0.7, x + 0.55, y + 1.4, z + 0.7, null, { visible: false }); }
  // Tiere
  const kinds = ['sheep', 'sheep', 'sheep', 'sheep', 'sheep', 'cow', 'cow'];
  kinds.forEach((k, i) => { const A = makeFarmAnimal(k); A.x = F.x0 + 3 + ((i * 5.3) % (F.x1 - F.x0 - 6)); A.z = F.z0 + 6 + ((i * 7.1) % (F.z1 - F.z0 - 9)); F.herd.push(A); });
}
function farmSound(A) {
  const c = audio.ctx; if (!c) return;
  const pn = c.createPanner(); pn.panningModel = 'HRTF'; pn.distanceModel = 'inverse'; pn.refDistance = A.kind === 'cow' ? 6 : 3; pn.rolloffFactor = 1.1; pn.maxDistance = 200;
  setPos3(pn, _bv.set(A.x, A.y + 1, A.z)); pn.connect(audio.sfx); { const sg = c.createGain(); sg.gain.value = 0.25; pn.connect(sg); sg.connect(audio.rev); }
  const t = c.currentTime + 0.02, o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter(); o.start(t);
  if (A.kind === 'cow') {   // Muh: tiefer Ton, der langsam ansteigt und abfällt, durch ein Formantfilter
    o.type = 'sawtooth'; o.frequency.setValueAtTime(105, t); o.frequency.linearRampToValueAtTime(140, t + 0.5); o.frequency.linearRampToValueAtTime(95, t + 1.3);
    f.type = 'lowpass'; f.frequency.setValueAtTime(380, t); f.frequency.linearRampToValueAtTime(900, t + 0.5); f.frequency.linearRampToValueAtTime(300, t + 1.3);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.4, t + 0.15); g.gain.setValueAtTime(0.4, t + 1.0); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.35); o.stop(t + 1.4);
  } else {   // Mäh: zittriger mittlerer Ton
    o.type = 'sawtooth'; o.frequency.setValueAtTime(420, t); o.frequency.linearRampToValueAtTime(380, t + 0.6);
    const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 9; lg.gain.value = 30; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + 0.7);
    f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 2;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.3, t + 0.06); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.65); o.stop(t + 0.7);
  }
  o.connect(f); f.connect(g); g.connect(pn);
}
function updateFarm(dt) {
  const F = FARM; if (!F.herd.length) return;
  const me = player.body.pos, cam = cullCam().position, T = performance.now() / 1000, far = Math.hypot((F.x0 + F.x1) / 2 - cam.x, (F.z0 + F.z1) / 2 - cam.z) > 110;
  for (const A of F.herd) {
    A.root.visible = !far; if (far) continue;
    A.t -= dt; A.ph += dt;
    const dp = Math.hypot(A.x - me.x, A.z - me.z), cow = A.kind === 'cow';
    if (A.t <= 0) { A.st = Math.random() < 0.6 ? 'graze' : 'walk'; A.t = 3 + Math.random() * 6; if (A.st === 'walk') A.tgt = [F.x0 + 1.5 + Math.random() * (F.x1 - F.x0 - 3), F.z0 + 1.5 + Math.random() * (F.z1 - F.z0 - 3)]; }
    let v = 0;
    if (dp < (cow ? 2.2 : 1.8)) { A.st = 'walk'; const ax = A.x - me.x, az = A.z - me.z, l = Math.hypot(ax, az) || 1; A.tgt = [clamp(A.x + ax / l * 3, F.x0 + 1, F.x1 - 1), clamp(A.z + az / l * 3, F.z0 + 1, F.z1 - 1)]; A.t = Math.max(A.t, 1.5); }
    if (A.st === 'walk' && A.tgt) {
      const d = Math.hypot(A.tgt[0] - A.x, A.tgt[1] - A.z);
      if (d > 0.3) { const want = Math.atan2(A.tgt[0] - A.x, A.tgt[1] - A.z); let dy = want - A.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); A.yaw += clamp(dy, -1.2 * dt, 1.2 * dt); v = (cow ? 0.7 : 0.6) * (Math.abs(dy) > 1 ? 0.3 : 1); A.x += Math.sin(A.yaw) * v * dt; A.z += Math.cos(A.yaw) * v * dt; }
      else A.st = 'graze';
    }
    // nicht ineinander laufen
    for (const B of F.herd) if (B !== A) { const dx = A.x - B.x, dz = A.z - B.z, dd = Math.hypot(dx, dz), mn = (A.kind === 'cow' || B.kind === 'cow') ? 1.6 : 0.9; if (dd < mn && dd > 1e-3) { A.x += dx / dd * (mn - dd) * 0.5; A.z += dz / dd * (mn - dd) * 0.5; } }
    A.x = clamp(A.x, F.x0 + 0.8, F.x1 - 0.8); A.z = clamp(A.z, F.z0 + 0.8, F.z1 - 0.8);
    A.y = valleyY(A.x, A.z) ?? 0;
    A.root.position.set(A.x, A.y, A.z); A.root.rotation.y = A.yaw;
    const graze = A.st === 'graze', amp = v > 0.05 ? 0.35 : 0;
    A.legs.forEach(l => { l.rotation.x = Math.sin(A.ph * (cow ? 4 : 6) + l.userData.ph) * amp; });
    const hd = graze ? 0.85 + Math.sin(A.ph * 3) * 0.08 : dp < 8 ? -0.1 : 0.1;
    A.head.rotation.x += (hd - A.head.rotation.x) * Math.min(1, dt * 2.5);
    if (!graze && dp < 8) { const a = Math.atan2(me.x - A.x, me.z - A.z) - A.yaw; A.head.rotation.y += (clamp(Math.atan2(Math.sin(a), Math.cos(a)), -0.8, 0.8) - A.head.rotation.y) * Math.min(1, dt * 3); } else A.head.rotation.y *= 1 - Math.min(1, dt * 2);
    A.tail.rotation.z = Math.sin(T * (cow ? 2.2 : 5) + A.ph) * (cow ? 0.35 : 0.2); A.tail.rotation.x = cow ? 0.12 : -0.4;
    A.callT -= dt; if (A.callT <= 0) { A.callT = (cow ? 18 : 12) + Math.random() * 30; if (dp < 45) farmSound(A); }
  }
}
