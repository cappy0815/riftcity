// ===================================================================
// Teil X: Bankraub – Fluchtwagen fahren, Polizei abhängen, im Versteck parken.
// Der Wagen ist (wie der Scooter) kein eigener Körper: Der Spieler-Körper wird
// so breit wie das Auto, Antrieb und Lenkung kommen von hier. Die Streifenwagen
// fahren über das Straßennetz hinterher (Navi-Routen, in der Nähe auf deiner
// Spur), mit Blaulicht und Sirene. Alles frei erfunden: „Palmera Bay Police“.
// ===================================================================
const CARX = { max: 17, acc: 7.5, brake: 18, rev: 5, drag: 1.4, half: new Vector3(1.05, 0.72, 1.05) };
const HIDEOUT = new Vector3(60, 0.15, 44);   // freie Parkbucht auf dem Parkplatz am Portal-Übungsplatz
const HEIST = { car: null, cops: [], trail: [], trailT: 0, state: 'idle', caughtT: 0, engine: null, flashT: 0 };
const _hx = new Vector3(), _hy = new Vector3(), _hI = new Matrix4();

// ---------- Fluchtwagen ----------
function buildGetaway() {
  const kind = 'sedan', S = VEH[kind], home = { x: 64, z: -30.6, yaw: Math.PI };
  const mesh = carMesh(kind, '#26262a'); mesh.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(mesh);
  const car = { kind, mesh, wheels: mesh.children.filter(c => !c.isMesh), spots: wheelSpots(kind), home, pos: new Vector3(home.x, 0, home.z), yaw: home.yaw, speed: 0, steer: 0, spin: 0 };
  const box = (x, z, ry) => { const c = Math.abs(Math.cos(ry)), s = Math.abs(Math.sin(ry)), hx = S.L * c + S.W * s, hz = S.L * s + S.W * c; return addBox(x - hx, 0, z - hz, x + hx, prof(S.top, 0) + 0.1, z + hz, null, { visible: false, tag: 'car' }); };
  car.boxHome = box(home.x, home.z, home.yaw);
  car.boxHide = box(HIDEOUT.x, HIDEOUT.z, -Math.PI / 2); car.boxHide.off = true;
  car.spot = { enabled: false, pos: new Vector3(home.x, 1.1, home.z), label: () => L('Get in (E)', 'Einsteigen (E)'), onUse: () => enterCar(), btnMat: { emissive: new Color() } };
  switches.push(car.spot);
  HEIST.car = car; placeCar();
  // Versteck: Markierung auf dem Boden (nur während der Flucht sichtbar)
  const ring = new THREE.Mesh(new THREE.RingGeometry(3.4, 4.0, 48), new THREE.MeshBasicMaterial({ color: '#ffcf3a', transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4 }));
  ring.rotation.x = -Math.PI / 2; ring.position.copy(HIDEOUT).setY(HIDEOUT.y + 0.02); ring.visible = false; scene.add(ring); HEIST.ring = ring;
  { // Lichtsäule über dem Versteck: von weitem sichtbar (Farbe wie der Ring)
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(3.7, 3.7, 14, 32, 1, true), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
    beam.rotation.x = Math.PI / 2; beam.position.z = 7; ring.add(beam); HEIST.beam = beam; }
}
function placeCar() {
  const c = HEIST.car; c.mesh.position.set(c.pos.x, c.pos.y, c.pos.z); c.mesh.rotation.set(0, c.yaw, 0);
  c.spot.pos.set(c.pos.x, c.pos.y + 1.1, c.pos.z);
  c.spots.forEach((sp, k) => { wheelMatrix(c.wheels[k].matrix, _hI, c.kind, sp, c.spin, c.steer); c.wheels[k].matrixWorldNeedsUpdate = true; });
}
function carHome() {
  const c = HEIST.car; if (!c) return;
  c.pos.set(c.home.x, 0, c.home.z); c.yaw = c.home.yaw; c.speed = c.steer = 0;
  c.boxHome.off = false; c.boxHide.off = true; c.spot.enabled = false; placeCar();
}
function enterCar() {
  const c = HEIST.car, b = player.body; if (player.car || player.ride || !c) return;
  if (player.held) dropCrate();
  setCrouch(false);
  c.boxHome.off = c.boxHide.off = true;
  b.half.copy(CARX.half); b.pos.set(c.pos.x, c.pos.y + CARX.half.y + 0.02, c.pos.z); b.vel.set(0, 0, 0);
  player.car = c; player.yaw = c.yaw - Math.PI / 2; player.pitch = -0.15; c.spot.enabled = false;
  sfx.metal(c.pos, 0.4);
  HEIST.engine = playSnd('engine', { loop: true, vol: 0.5, vary: 0, rev: 0.05, rate: 0.7 });
  if (HEIST.state === 'wait') { HEIST.state = 'chase'; for (const k of HEIST.cops) k.mode = 'chase'; }
  showHelp(L(`Getaway car: ${K('forward')} gas, ${K('back')} brake/reverse, ${K('left')}${K('right')} steer. Lose the police, then park in the hideout!`, `Fluchtwagen: ${K('forward')} Gas, ${K('back')} Bremse/Rückwärts, ${K('left')}${K('right')} lenken. Häng die Polizei ab und park dann im Versteck!`), 8);
}
function exitCar(parked) {
  const c = player.car, b = player.body; if (!c) return;
  player.car = null; c.pos.set(b.pos.x, b.pos.y - b.half.y, b.pos.z); c.speed = 0;
  if (parked) { c.pos.set(HIDEOUT.x, HIDEOUT.y, HIDEOUT.z); c.yaw = -Math.PI / 2; c.boxHide.off = false; }   // erst den Wagen hinstellen, dann aussteigen
  b.half.set(0.3, 0.9, 0.3);
  if (HEIST.engine) { try { HEIST.engine.stop(); } catch (e) { } HEIST.engine = null; }
  // neben den Wagen (Fahrerseite) stellen
  const side = new Vector3(Math.sin(c.yaw), 0, Math.cos(c.yaw)), list = queryBoxes(c.pos.x - 4, c.pos.z - 4, c.pos.x + 4, c.pos.z + 4);
  b.pos.set(c.pos.x, Math.max(c.pos.y, 0.15) + 0.92, c.pos.z);
  for (const k of [1.6, -1.6, 2.2, -2.2, 3, -3]) { const x = c.pos.x + side.x * k, z = c.pos.z + side.z * k; if (freeAt(b, x, b.pos.y, z, list)) { b.pos.x = x; b.pos.z = z; break; } }
  b.vel.set(0, 0, 0);
  placeCar();
}
// ---------- Fahren (statt Laufen, in playerStep) ----------
function carDrive(dt, input) {
  const c = player.car, b = player.body;
  const fx = Math.cos(c.yaw), fz = -Math.sin(c.yaw), rx = -fz, rz = fx;
  let v = b.vel.x * fx + b.vel.z * fz, lat = b.vel.x * rx + b.vel.z * rz;
  if (b.onGround) {
    if (input.fwd > 0) { if (v < -0.2) v = Math.min(0, v + CARX.brake * dt); else v = Math.min(CARX.max, v + CARX.acc * dt * (1 - v / (CARX.max * 1.35))); }
    else if (input.fwd < 0) { if (v > 0.3) v = Math.max(0, v - CARX.brake * dt); else v = Math.max(-CARX.rev, v - CARX.acc * 0.6 * dt); }
    else v -= Math.sign(v) * Math.min(Math.abs(v), CARX.drag * dt);
    lat *= Math.exp(-(9 - 3.5 * Math.min(1, Math.abs(v) / 25)) * dt);   // bei Tempo schiebt das Heck in Kurven ein wenig nach
    b.vel.x = fx * v + rx * lat; b.vel.z = fz * v + rz * lat;
  }
  // Lenken: Einschlag nimmt bei Tempo ab, Drehung wie bei einem Auto (Radstand 2,85 m)
  const want = -input.side * 0.6 / (1 + Math.abs(v) / 14);
  c.steer = lerp(c.steer, want, Math.min(1, dt * 6));
  let yr = 0; if (b.onGround) { yr = v * Math.tan(c.steer) / 2.85; c.yaw += yr * dt; player.yaw += yr * dt; }
  carTilt(c, dt, dt > 0 ? (v - (c.vPrev ?? v)) / dt : 0, v * yr); c.vPrev = v;   // Karosserie nickt und neigt sich
  c.speed = v; c.spin += v * dt / (VEH[c.kind] || VEH.sedan).R;
}
function carAfterStep(before) {
  const c = player.car, b = player.body; if (!c) return;
  const hs = Math.hypot(b.vel.x, b.vel.z);
  if (before > 6 && hs < before * 0.45) { sfx.thud(b.pos, Math.min(1, before / 14)); player.landKick = Math.min(0.3, before / 50); b.vel.multiplyScalar(0.3); if (!HEIST.bumpHint && !c.own) { HEIST.bumpHint = true; toast(L('Crash! Careful, the police are close behind.', 'Rums! Vorsicht, die Polizei ist dicht hinter dir.')); } }
}
// Fahrende Autos: kein Wegschleudern, sondern Zusammenstoß (beide bremsen)
function carBump(t) {
  const b = player.body, dx = b.pos.x - t.mesh.position.x, dz = b.pos.z - t.mesh.position.z, d = Math.hypot(dx, dz) || 1;
  b.pos.x += dx / d * 0.25; b.pos.z += dz / d * 0.25; b.vel.multiplyScalar(0.4); b.vel.x += dx / d * 2; b.vel.z += dz / d * 2;
  t.v = 0; if (t.honk <= 0) { sfx.honk(t.mesh.position); sfx.thud(b.pos, 0.6); t.honk = 2.5; }
}

// ---------- Polizei ----------
let copSideTex = null;
function copMesh() {
  const g = carMesh('sedan', '#f2f3f5');
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  if (!copSideTex) copSideTex = canvasTex(512, 128, x => {
    x.clearRect(0, 0, 512, 128); x.fillStyle = '#1d3a8a'; x.fillRect(0, 86, 512, 22);
    x.fillStyle = '#16244d'; x.font = '400 62px Anton, Impact, sans-serif'; x.textAlign = 'center'; x.fillText('POLICE', 256, 70);
    x.fillStyle = '#ffffff'; x.font = '700 15px Oswald, Arial, sans-serif'; x.fillText('PALMERA BAY', 256, 103);
  }, { repeat: false });
  const sm = new THREE.MeshStandardMaterial({ map: copSideTex, transparent: true, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2 });
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.65), sm); p.position.set(-0.25, 0.72, s * 0.935); p.rotation.y = s > 0 ? 0 : Math.PI; g.add(p); }
  // Lichtbalken: rot / blau, blinken im Wechsel
  const bar = new THREE.Mesh(roundedBoxGeo(0.32, 0.09, 1.2, 0.03, 2), new THREE.MeshStandardMaterial({ color: '#1b1d22', roughness: 0.5 })); bar.position.set(-0.55, 1.49, 0); g.add(bar);
  const R = new THREE.MeshBasicMaterial({ color: '#ff1830', toneMapped: false }), B = new THREE.MeshBasicMaterial({ color: '#1f5bff', toneMapped: false });
  const lr = new THREE.Mesh(roundedBoxGeo(0.26, 0.1, 0.5, 0.03, 2), R), lb = new THREE.Mesh(roundedBoxGeo(0.26, 0.1, 0.5, 0.03, 2), B);
  lr.position.set(-0.55, 1.56, 0.3); lb.position.set(-0.55, 1.56, -0.3); g.add(lr, lb);
  g.userData = { lr, lb, R, B, wheels: g.children.filter(c => !c.isMesh) };
  scene.add(g); return g;
}
function makeSiren() {
  const c = audio.ctx; if (!c) return null;
  const o = c.createOscillator(), lfo = c.createOscillator(), lg = c.createGain(), f = c.createBiquadFilter(), g = c.createGain(), p = c.createPanner();
  o.type = 'sawtooth'; o.frequency.value = 980; lfo.type = 'triangle'; lfo.frequency.value = 0.21 + Math.random() * 0.05; lg.gain.value = 380;
  lfo.connect(lg); lg.connect(o.frequency); f.type = 'lowpass'; f.frequency.value = 2300; f.Q.value = 0.6;
  p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = 10; p.rolloffFactor = 1.1;
  o.connect(f); f.connect(g); g.connect(p); p.connect(audio.sfx); g.gain.value = 0;
  o.start(); lfo.start(); return { o, lfo, g, p };
}
function spawnCops() {
  clearCops();
  // zwei Streifenwagen kommen aus verschiedenen Richtungen über die Straßen (weit weg, damit man Zeit zum Einsteigen hat)
  const c = HEIST.car.pos, nodes = NAV.P.map(p => [p, Math.hypot(p.x - c.x, p.z - c.z)]).filter(([, d]) => d > 120 && d < 210).sort((a, b) => a[1] - b[1]);
  const picked = [];
  for (const [p] of nodes) { if (picked.every(q => q.distanceTo(p) > 60)) picked.push(p); if (picked.length >= 2) break; }
  picked.forEach((p, i) => {
    const mesh = copMesh();
    HEIST.cops.push({ mesh, pos: new Vector3(p.x + 1.75, 0, p.z + 1.75), yaw: 0, v: 0, path: null, pathT: i * 0.3, mode: 'wait', lostT: 0, siren: makeSiren(), spin: 0, steer: 0, idx: i });
  });
}
function clearCops() {
  for (const k of HEIST.cops) { scene.remove(k.mesh); k.mesh.traverse(o => { if (o.isMesh && o.geometry.type === 'PlaneGeometry') o.geometry.dispose(); }); if (k.siren) { try { k.siren.o.stop(); k.siren.lfo.stop(); k.siren.p.disconnect(); } catch (e) { } } }
  HEIST.cops.length = 0;
}
// Weg zum Ziel: über die Kreuzungen; nah dran auf der Spur des Fluchtwagens (die ist sicher befahrbar)
function copPath(k, target) {
  const tr = HEIST.trail;
  if (k.pos.distanceTo(target) < 70 && tr.length) {
    let best = -1, bd = 9;
    for (let i = tr.length - 1; i >= 0; i--) { const d = Math.hypot(tr[i].x - k.pos.x, tr[i].z - k.pos.z); if (d < bd) { bd = d; best = i; } }
    if (best >= 0) return tr.slice(best).map(p => p.clone()).concat([target.clone()]);
  }
  const R = navRoute(k.pos, target, 'road');
  return R;
}
function updateCops(dt) {
  const car = player.car ? player.body.pos : HEIST.car.pos, flash = (HEIST.flashT += dt) % 0.3 < 0.15;
  let chasing = 0, nearest = 1e9;
  for (const k of HEIST.cops) {
    const dP = Math.hypot(k.pos.x - car.x, k.pos.z - car.z);
    // Warten: vor der Bank in sicherem Abstand stehen bleiben, bis der Fluchtwagen losfährt
    const target = k.mode === 'wait' ? car : k.mode === 'gone' ? k.home || k.pos : car;
    if ((k.pathT -= dt) <= 0 || !k.path) { k.pathT = 0.8; k.path = copPath(k, target); k.pi = 1; }
    const P = k.path; while (k.pi < P.length - 1 && Math.hypot(P[k.pi].x - k.pos.x, P[k.pi].z - k.pos.z) < 3.5) k.pi++;
    const tp = P[Math.min(k.pi, P.length - 1)];
    let want = Math.atan2(-(tp.z - k.pos.z), tp.x - k.pos.x), d = want - k.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
    // Streifen fahren etwas langsamer als der Fluchtwagen (17 m/s) und halten Abstand: verfolgen statt rammen
    let vmax = k.mode === 'gone' ? 8 : k.mode === 'wait' ? 7 : 12.5 - Math.min(6, Math.abs(d) * 6);
    if (k.mode === 'wait' && dP < 45) vmax = 0;
    if (k.mode === 'chase' && dP < 12) vmax = Math.min(vmax, Math.max(0, (dP - 7) * 1.5) + Math.abs(player.car ? player.car.speed : 0) * 0.9);
    k.v = k.v < vmax ? Math.min(vmax, k.v + 6 * dt) : Math.max(vmax, k.v - 14 * dt);
    k.yaw += clamp(d, -1, 1) * Math.min(1, dt * 3.2) * clamp(k.v / 4, 0.3, 1);
    k.pos.x += Math.cos(k.yaw) * k.v * dt; k.pos.z -= Math.sin(k.yaw) * k.v * dt;
    k.steer = lerp(k.steer, clamp(d, -0.5, 0.5), Math.min(1, dt * 6)); k.spin += k.v * dt / (VEH[k.kind] || VEH.sedan).R;
    // Darstellung: Blaulicht, Räder, Sirene
    const U = k.mesh.userData; k.mesh.position.set(k.pos.x, 0, k.pos.z); k.mesh.rotation.y = k.yaw;
    const on = k.mode !== 'gone'; U.lr.visible = on && flash; U.lb.visible = on && !flash;
    U.wheels.forEach((w, i) => { wheelMatrix(w.matrix, _hI, 'sedan', wheelSpots('sedan')[i], k.spin, k.steer); w.matrixWorldNeedsUpdate = true; });
    if (k.siren) { setPos3(k.siren.p, _hx.set(k.pos.x, 1.4, k.pos.z)); k.siren.g.gain.setTargetAtTime(on ? 0.05 : 0, audio.ctx.currentTime, 0.3); }
    // abgehängt? Weit weg (oder lange außer Sicht): Streife gibt auf
    if (k.mode === 'chase') {
      k.lostT = dP > 55 ? k.lostT + dt : Math.max(0, k.lostT - dt * 2);
      if (k.lostT > 3 || dP > 95) { k.mode = 'gone'; k.home = NAV.P.slice().sort((a, b) => b.distanceTo(car) - a.distanceTo(car))[0].clone(); toast(L('One patrol car lost you!', 'Eine Streife hat dich verloren!')); }
      else { chasing++; nearest = Math.min(nearest, dP); }
    }
  }
  // gestellt: Streife dicht dran, Fluchtwagen steht
  if (player.car && nearest < 9 && Math.abs(player.car.speed) < 2) HEIST.caughtT += dt; else HEIST.caughtT = Math.max(0, HEIST.caughtT - dt * 2);
  // Fluchtwagen gegen Streifenwagen: nicht durcheinander durchfahren
  if (player.car) for (const k of HEIST.cops) {
    const b = player.body, dx = b.pos.x - k.pos.x, dz = b.pos.z - k.pos.z, d = Math.hypot(dx, dz);
    if (d < 3.4 && d > 0.01) { k.pos.x -= dx / d * (3.4 - d); k.pos.z -= dz / d * (3.4 - d); k.v *= 0.5; if (Math.hypot(b.vel.x, b.vel.z) > 6) { sfx.thud(b.pos, 0.5); b.vel.multiplyScalar(0.85); } }
  }
  return { chasing, nearest };
}
// ---------- Ablauf der Flucht (aus der Bank-Aufgabe heraus) ----------
function heistAlarm() { HEIST.state = 'wait'; HEIST.trail.length = 0; HEIST.caughtT = 0; HEIST.car.spot.enabled = true; spawnCops(); }
function heistUpdate(dt) {
  const b = player.body;
  if (player.car) {
    if ((HEIST.trailT -= dt) <= 0) { HEIST.trailT = 0.25; const last = HEIST.trail[HEIST.trail.length - 1]; if (!last || last.distanceTo(b.pos) > 1.5) { HEIST.trail.push(b.pos.clone().setY(0)); if (HEIST.trail.length > 240) HEIST.trail.shift(); } }
    const c = player.car; c.pos.set(b.pos.x, b.pos.y - b.half.y, b.pos.z); placeCar();
    if (HEIST.engine) HEIST.engine.playbackRate.value = 0.65 + Math.abs(c.speed) / CARX.max * 0.9;
  }
  const { chasing, nearest } = updateCops(dt);
  HEIST.ring.visible = HEIST.state === 'chase';
  HEIST.ring.material.color.set(chasing ? '#ff5a4a' : '#5aff7a'); if (HEIST.beam) HEIST.beam.material.color.copy(HEIST.ring.material.color);
  if (HEIST.caughtT > 3.5) return { fail: L('The police caught you.', 'Die Polizei hat dich gestellt.') };
  if (HEIST.state !== 'chase') return null;
  const atHide = Math.hypot(b.pos.x - HIDEOUT.x, b.pos.z - HIDEOUT.z) < 4;
  if (atHide && !chasing && player.car && Math.abs(player.car.speed) < 1.5) return { done: true };
  if (chasing) return { text: L(`Lose the <em>police</em>: drive fast and take many turns until the patrol cars give up (still behind you: <em>${chasing}</em>${nearest < 25 ? ' – right behind you!' : ''}). Then park in the <em>green circle</em> on the parking lot.`, `Häng die <em>Polizei</em> ab: schnell fahren und oft abbiegen, bis die Streifen aufgeben (noch hinter dir: <em>${chasing}</em>${nearest < 25 ? ' – dicht dran!' : ''}). Danach im <em>grünen Kreis</em> auf dem Parkplatz parken.`), goal: HIDEOUT };
  return { text: atHide ? L(`In the hideout! Brake to a stop with ${K('back')} – that's it.`, `Im Versteck! Mit ${K('back')} bis zum Stillstand bremsen – fertig.`) : L('Police lost! Drive to the <em>green circle</em> on the parking lot (marker) and stop there.', 'Polizei abgehängt! Fahr zum <em>grünen Kreis</em> auf dem Parkplatz (Markierung) und halte dort an.'), goal: HIDEOUT };
}
function heistReset(success) {
  if (player.car) {
    const b = player.body;
    if (success || Math.hypot(b.pos.x - player.car.pos.x, b.pos.z - player.car.pos.z) < 6) exitCar(!!success);
    else { player.car = null; b.half.set(0.3, 0.9, 0.3); b.pos.y += 0.2; if (HEIST.engine) { try { HEIST.engine.stop(); } catch (e) { } HEIST.engine = null; } }   // Neustart: Spieler steht schon am Kontrollpunkt
  }
  clearCops(); HEIST.state = 'idle'; HEIST.trail.length = 0; HEIST.ring.visible = false; HEIST.car.spot.enabled = false;
  if (!success) carHome();
}
