// ===================================================================
// Teil X2: Autos übernehmen und UNDER (Fahrdienst-App)
// Mit E steigt man in ein Auto aus dem Verkehr (der Fahrer schimpft), fährt
// selbst und steigt mit E wieder aus; der Wagen bleibt stehen und lässt sich
// wieder nehmen. UNDER im Handy: Ziel wählen, der Wagen hält auf der nächsten
// Straße, mit E einsteigen, Überblendung, am Ziel neben dem Wagen aussteigen. Kein echter Fahrdienst – nur Spiel.
// ===================================================================
const OWN = { car: null, engine: null, under: null, cabs: [] };
const STEAL_LINES = [
  ['Hey! That\'s my car!', 'Hey! Das ist mein Auto!'],
  ['My coffee is still in there!', 'Da steht noch mein Kaffee drin!'],
  ['Bring it back with a full tank!', 'Aber vollgetankt zurückbringen!'],
  ['Unbelievable. In broad daylight!', 'Unglaublich. Am helllichten Tag!'],
  ['I only just washed it …', 'Den hab ich gerade erst gewaschen …'],
  ['Fine, I\'ll take the scooter.', 'Na gut, nehm ich halt den Scooter.']
];
const _bodyT = new Matrix4();
function placeCarObj(c) {
  c.mesh.position.set(c.pos.x, c.pos.y, c.pos.z); c.mesh.rotation.set(0, c.yaw, 0);
  // Karosserie (alle Teile außer den Rädern) federt: Nicken beim Bremsen/Gasgeben, Neigen in Kurven
  if (c.pitch || c.roll || c.tilted) {
    tiltMatrix(_bodyT, c.pitch || 0, c.roll || 0); c.tilted = !!(c.pitch || c.roll);
    for (const o of c.mesh.children) if (o.isMesh) { if (!o.userData.base) { o.updateMatrix(); o.userData.base = o.matrix.clone(); o.matrixAutoUpdate = false; } o.matrix.multiplyMatrices(_bodyT, o.userData.base); o.matrixWorldNeedsUpdate = true; }
  }
  c.spots.forEach((sp, k) => { wheelMatrix(c.wheels[k].matrix, _hI, c.kind, sp, c.spin, c.steer); c.wheels[k].matrixWorldNeedsUpdate = true; });
}
function carBoxSet(c) {
  const S = VEH[c.kind] || VEH.sedan, cs = Math.abs(Math.cos(c.yaw)), sn = Math.abs(Math.sin(c.yaw)), hx = S.L * cs + S.W * sn, hz = S.L * sn + S.W * cs;
  c.box.min.set(c.pos.x - hx, c.pos.y, c.pos.z - hz); c.box.max.set(c.pos.x + hx, c.pos.y + prof(S.top, 0) + 0.1, c.pos.z + hz);
}
// Auto aus dem Verkehr in Reichweite (vor einem, höchstens langsam unterwegs)
function nearTrafficCar() {
  if (player.car || player.ride || player.held || mode !== 'play' || HEIST.state !== 'idle') return null;
  const p = player.body.pos; let best = null, bd = 3.4;
  for (const c of traffic) { if (VEH[c.kind]?.scoot) continue; const d = Math.hypot(c.x - p.x, c.z - p.z); if (d < bd && c.v < 6) { bd = d; best = c; } }   // Lieferroller kann man nicht übernehmen
  return best;
}
function stealCar(tc) {
  const S = VEH[tc.kind] || VEH.sedan;
  // aus dem Verkehr nehmen
  traffic.splice(traffic.indexOf(tc), 1);
  const G = TRAFFIC_GFX[tc.kind]; if (G) { const k = G.cars.indexOf(tc); if (k >= 0) G.cars.splice(k, 1); }
  const di = dynamics.indexOf(tc.box); if (di >= 0) dynamics.splice(di, 1);
  // altes eigenes Auto verschwindet
  if (OWN.car) dropOwnCar();
  const mesh = carMesh(tc.kind, '#' + tc.color.getHexString()); mesh.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(mesh);
  const c = { kind: tc.kind, mesh, wheels: mesh.children.filter(o => !o.isMesh), spots: wheelSpots(tc.kind), pos: new Vector3(tc.x, 0, tc.z), yaw: tc.yaw, speed: 0, steer: 0, spin: 0, own: true,
    box: { min: new Vector3(), max: new Vector3(), solid: true, dyn: true, tag: 'car', off: true } };
  dynamics.push(c.box);
  c.spot = { enabled: false, pos: new Vector3(), label: () => L('Get in', 'Einsteigen'), onUse: () => enterOwnCar(c), btnMat: { emissive: new Color() } };
  switches.push(c.spot);
  OWN.car = c; placeCarObj(c);
  sfx.honk(c.pos); toast(tx(rr(STEAL_LINES)));
  enterOwnCar(c);
}
function enterOwnCar(c) {
  const b = player.body; if (player.car || player.ride) return;
  if (player.held) dropCrate();
  setCrouch(false);
  c.box.off = true; c.spot.enabled = false;
  b.half.copy(CARX.half); b.pos.set(c.pos.x, c.pos.y + CARX.half.y + 0.02, c.pos.z); b.vel.set(0, 0, 0);
  player.car = c; player.yaw = c.yaw - Math.PI / 2; player.pitch = -0.15;
  sfx.metal(c.pos, 0.4);
  OWN.engine = playSnd('engine', { loop: true, vol: 0.45, vary: 0, rev: 0.05, rate: 0.75 });
  if (!state.carHint) { state.carHint = true; saveProgress(); showHelp(L(`Car: ${K('forward')} gas, ${K('back')} brake/reverse, ${K('left')}${K('right')} steer, ${K('use')} get out.`, `Auto: ${K('forward')} Gas, ${K('back')} Bremse/Rückwärts, ${K('left')}${K('right')} lenken, ${K('use')} aussteigen.`), 7); }
}
function exitOwnCar() {
  const c = player.car, b = player.body; if (!c || !c.own) return;
  if (Math.abs(c.speed) > 2) { OWN.exitReq = true; return; }   // erst abbremsen, dann aussteigen (updateCars)
  player.car = null; c.pos.set(b.pos.x, Math.max(b.pos.y - b.half.y, 0), b.pos.z); c.speed = 0;
  b.half.set(0.3, 0.9, 0.3);
  if (OWN.engine) { try { OWN.engine.stop(); } catch (e) { } OWN.engine = null; }
  const side = new Vector3(Math.sin(c.yaw), 0, Math.cos(c.yaw)), list = queryBoxes(c.pos.x - 4, c.pos.z - 4, c.pos.x + 4, c.pos.z + 4);
  b.pos.set(c.pos.x, c.pos.y + 0.92, c.pos.z);
  for (const k of [1.6, -1.6, 2.2, -2.2, 3, -3]) { const x = c.pos.x + side.x * k, z = c.pos.z + side.z * k; if (freeAt(b, x, b.pos.y, z, list)) { b.pos.x = x; b.pos.z = z; break; } }
  b.vel.set(0, 0, 0);
  placeCarObj(c); carBoxSet(c); c.box.off = false; c.spot.pos.set(c.pos.x, c.pos.y + 1.1, c.pos.z); c.spot.enabled = true;
}
function dropOwnCar() {
  const c = OWN.car; if (!c) return;
  scene.remove(c.mesh); c.mesh.traverse(o => { if (o.isMesh) o.geometry?.dispose?.(); });
  const di = dynamics.indexOf(c.box); if (di >= 0) dynamics.splice(di, 1);
  const si = switches.indexOf(c.spot); if (si >= 0) switches.splice(si, 1);
  OWN.car = null;
}
// ---------- UNDER ----------
// „Zuhause“ ist die beste eigene Bleibe: Villa vor Penthouse vor der ersten Wohnung (verkauft oder zum Büro umgebaut zählt sie nicht)
const HOME_NAMES = { villa: ['Casa Palmera', 'Casa Palmera'], pent: ['Penthouse', 'Penthouse'], apt: ['apartment', 'Wohnung'] };
function homeNow() { return state.villa ? 'villa' : state.pent ? 'pent' : !state.aptSold && !state.aptOffice ? 'apt' : null; }
const homeDoor = k => (HOME.doors.find(d => d.kind === k) || {}).pos;
const UNDER_DEST = () => [
  ['plaza', ['Palmera Plaza', 'Palmera Plaza'], AREA.spawn.pos],
  ...(() => { const k = homeNow(); return k ? [['home', [`Home (${HOME_NAMES[k][0]})`, `Zuhause (${HOME_NAMES[k][1]})`], homeDoor(k)]] : []; })(),
  ['pent', ['Penthouse', 'Penthouse'], state.pent && homeNow() !== 'pent' ? homeDoor('pent') : null],
  ['tower', ['Palmera Tower', 'Palmera Tower'], new Vector3(TOWER.x - 9, 0.2, TOWER.z)],
  ['harbor', ['Harbor', 'Hafen'], new Vector3(26, 0.15, 162)],
  ['beach', ["Beach (Burger Bro's)", "Strand (Burger Bro's)"], (BRO_SITES.find(s => s.id === 'beach') || {}).entry],
  ['tests', ['Sungate test center', 'Sungate-Testzentrum'], TC.entry],
  ['sunset', ['Sunset Point', 'Sunset Point'], new Vector3(210, 0.15, 203)],
  ['valley', ['Palmera Valley', 'Palmera Valley'], new Vector3(-36, 0.05, -158)],
  ['villa', ['Casa Palmera (your villa)', 'Casa Palmera (deine Villa)'], state.villa && VILLA.out && homeNow() !== 'villa' ? VILLA.out.pos : null]
].filter(d => d[2]);
const UNDER_DRIVERS = ['Sam', 'Aylin', 'Marco', 'Jo', 'Priya', 'Kemal', 'Lotte', 'Nico'];
function underPrice(p) { return 6 + Math.round(Math.hypot(p.x - player.body.pos.x, p.z - player.body.pos.z) * 0.035); }
function underView(el) {
  const me = player.body.pos;
  el.innerHTML = `<div class="unHead"><b>UNDER</b><span>${esc(L('Where to?', 'Wohin soll\'s gehen?'))}</span></div>` + drvSection()
    + UNDER_DEST().map(([id, nm, p]) => { const d = Math.hypot(p.x - me.x, p.z - me.z); return `<button class="unRow" data-under="${id}"><b>${esc(tx(nm))}</b><span>${fmtDist(d)} · ${state.underFree ? underPrice(p) + ' $' : L('free', 'gratis')}</span></button>`; }).join('')
    + `<small class="unFoot">${esc(state.underFree ? L(`Balance: $${state.money}`, `Guthaben: ${state.money} $`) : L('Your first ride is free.', 'Deine erste Fahrt ist gratis.'))} · ${esc(L('UNDER – we drive, you arrive. Not a real service.', 'UNDER – wir fahren, du kommst an. Kein echter Fahrdienst.'))}</small>`;
}
// UNDER-Wagen fahren auf echten Fahrspuren: Stadt = Spurnetz des Verkehrs, Valley = Valley Road (rechte Spur)
function nearestLane(p, maxD) {
  let best = null;
  for (const ln of LANES) {
    const A = ln.pts[0], B = ln.pts[ln.pts.length - 1], dx = B[0] - A[0], dz = B[1] - A[1], L2 = dx * dx + dz * dz || 1;
    const t = clamp(((p.x - A[0]) * dx + (p.z - A[1]) * dz) / L2, 0, 1), d = Math.hypot(p.x - (A[0] + dx * t), p.z - (A[1] + dz * t));
    if (d < maxD && (!best || d < best.d)) best = { ln, s: t * ln.L, d };
  }
  return best;
}
// Strecke für einen Wagen bei Punkt p: { seg (polySeg), s (Haltepunkt), right (Richtung zum Gehweg), valley }
function cabRoute(p, maxD) {
  if (VAL.road.length && inValley(p)) {
    const R = VAL.road, i = roadNear(p.x, p.z).i, i0 = Math.max(0, i - 20), i1 = Math.min(R.length - 1, i + 45), pts = [];
    for (let k = i0; k <= i1; k++) pts.push([R[k].x - R[k].tz * LANE, R[k].z + R[k].tx * LANE]);
    if (pts.length < 3) return null;
    const seg = polySeg(pts), sStop = clamp(seg.cum[i - i0] || 0, 16, seg.L - 16);
    return { seg, s: sStop, valley: true, right: [-R[i].tz, R[i].tx], shift: 1.4 };
  }
  const n = nearestLane(p, maxD); if (!n) return null;
  // Haltepunkt auf der Spur, danach geradeaus über die Kreuzung in die nächste Spur (zum Weiterfahren)
  // Haltepunkt am Fahrbahnrand (Parkstreifen), nicht neben einem geparkten Auto
  const ln = n.ln, RT = TD[(ln.d + 1) % 4], A = ln.pts[0], D = TD[ln.d];
  let sStop = clamp(n.s, 14, ln.L - 6);
  for (const off of [0, 6, -6, 12, -12, 18, -18, 24, -24]) {
    const sc = clamp(n.s + off, 14, ln.L - 6), x = A[0] + D[0] * sc + RT[0] * 2.2, z = A[1] + D[1] * sc + RT[1] * 2.2;
    if (!PARKED.some(c => (c.x - x) ** 2 + (c.z - z) ** 2 < 5.6 * 5.6)) { sStop = sc; break; }
  }
  const conn = ln.next.find(c => c.kind === 's') || ln.next[0], pts = ln.pts.map(q => q.slice());
  if (conn) { pts.push(...conn.pts.slice(1)); pts.push(...conn.outLane.pts.slice(1)); }
  return { seg: polySeg(pts), s: sStop, valley: false, right: [RT[0], RT[1]], shift: 2.2 };
}
function cabGroundY(x, z) { return VAL.h && inValley({ x, z }) ? valleyY(x, z) : 0; }
function makeCab(route, s) {
  const mesh = carMesh('sedan', '#141414'); mesh.traverse(o => { if (o.isMesh) o.castShadow = true; }); mesh.rotation.order = 'YZX'; scene.add(mesh);
  const c = { kind: 'sedan', mesh, wheels: mesh.children.filter(o => !o.isMesh), spots: wheelSpots('sedan'), pos: new Vector3(), yaw: 0, speed: 0, steer: 0, spin: 0,
    route, s, v: 0, phase: 'arrive', t: 0, box: { min: new Vector3(), max: new Vector3(), solid: true, dyn: true, tag: 'car', off: false } };
  dynamics.push(c.box); poseCab(c, 0); return c;
}
const _cs = [0, 0, 0];
// seitlicher Versatz: auf der Spur anfahren, zum Halten an den Rand ziehen, beim Losfahren zurück auf die Spur
const cabLat = (c, s) => (c.route.shift || 0) * (s <= c.route.s ? smooth01((s - (c.route.s - 14)) / 14) : 1 - smooth01((s - c.route.s) / 14));
function poseCab(c, dt) {
  segAt(c.route.seg, c.s, _cs);
  const lat = cabLat(c, c.s), dl = cabLat(c, c.s + 0.5) - cabLat(c, c.s - 0.5);
  const x = _cs[0] + c.route.right[0] * lat, z = _cs[1] + c.route.right[1] * lat, fx = Math.cos(_cs[2]), fz = -Math.sin(_cs[2]);
  // sanft in die Kurve drehen statt an Knicken zu springen
  const want = _cs[2] - Math.atan(dl);
  let dy = want - c.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); c.yaw += dt ? dy * Math.min(1, dt * 8) : dy;
  if (dt) { carTilt(c, dt, (c.v - (c.vPrev ?? c.v)) / dt, c.v * dy * Math.min(1, dt * 8) / dt); c.vPrev = c.v; }
  const y = cabGroundY(x, z), yf = cabGroundY(x + fx * 1.4, z + fz * 1.4), yb = cabGroundY(x - fx * 1.4, z - fz * 1.4);
  c.pos.set(x, y, z); c.spin += c.v * dt / VEH.sedan.R; c.steer = clamp(dy * 2, -0.5, 0.5);
  placeCarObj(c); c.mesh.rotation.z = Math.atan2(yf - yb, 2.8);
  carBoxSet(c);
}
function removeCab(c) {
  scene.remove(c.mesh); c.mesh.traverse(o => { if (o.isMesh) o.geometry?.dispose?.(); });
  const di = dynamics.indexOf(c.box); if (di >= 0) dynamics.splice(di, 1);
  if (c.spot) { const si = switches.indexOf(c.spot); if (si >= 0) switches.splice(si, 1); }
  const k = OWN.cabs.indexOf(c); if (k >= 0) OWN.cabs.splice(k, 1);
}
function orderUnder(id) {
  const d = UNDER_DEST().find(q => q[0] === id); if (!d) return;
  if (mission) { toast(L('UNDER does not take rides during a mission.', 'Während einer Aufgabe nimmt UNDER keine Fahrten an.')); return; }
  if (player.car || player.ride) { toast(L('Get out first.', 'Erst aussteigen.')); return; }
  if (OWN.under) { toast(L('Your UNDER is already on its way.', 'Dein UNDER ist schon unterwegs.')); return; }
  const price = underPrice(d[2]), free = !state.underFree;   // die erste Fahrt ist ein Willkommensgeschenk, danach kostet es
  if (!free && state.money < price) { sfx.ui('error'); toast(L(`This ride costs $${price} – you don't have enough money.`, `Diese Fahrt kostet ${price} $ – du hast nicht genug Geld.`)); return; }
  const route = cabRoute(player.body.pos, 70);
  if (!route) { toast(L('No street nearby – UNDER can\'t pick you up here.', 'Keine Straße in der Nähe – hier kann UNDER dich nicht abholen.')); sfx.ui('error'); return; }
  const who = rr(UNDER_DRIVERS); OWN.under = { d, t: 3, who, price, free, route, cab: null };
  phoneHand(false); sfx.ui('confirm');
  const st = streetAt(...segAt(route.seg, route.s, [0, 0, 0]).slice(0, 2), 1, 0);
  toast(L(`UNDER: ${who} (★ 4.9) is on the way${st ? ' – waiting on ' + st : ''}.`, `UNDER: ${who} (★ 4,9) ist unterwegs${st ? ' – hält in der ' + st : ''}.`));
}
// Einsteigen: Überblendung, am Ziel neben dem Wagen am Straßenrand aussteigen; der Wagen fährt auf seiner Spur weiter
function underBoard() {
  const U = OWN.under; if (!U || !U.cab || U.cab.phase !== 'wait') return;
  if (mission || player.car || player.ride) return;
  U.cab.phase = 'gone'; if (U.cab.spot) U.cab.spot.enabled = false;
  sfx.metal(U.cab.pos, 0.4);
  fadeTo(() => {
    removeCab(U.cab); OWN.under = null;
    const p = U.d[2], r = cabRoute(p, 45);
    dropCrate(); setCrouch(false);
    let q;
    if (r) {
      const c = makeCab(r, r.s); OWN.cabs.push(c); c.phase = 'leave'; c.t = 0;
      const cx = c.pos.x + r.right[0] * 2.4, cz = c.pos.z + r.right[1] * 2.4;
      q = freeSpot(cx, cz, 0.8, 0.8, 0, 4) || new Vector3(cx, cabGroundY(cx, cz), cz);
      player.yaw = Math.atan2(c.pos.x - q.x, c.pos.z - q.z) + Math.PI;   // Blick weg vom Wagen, Richtung Ziel
      const to = Math.atan2(-(p.x - q.x), -(p.z - q.z)); if (Math.hypot(p.x - q.x, p.z - q.z) > 4) player.yaw = to;
    } else q = freeSpot(p.x, p.z, 0.8, 0.8, 0, 5) || p;
    player.body.pos.set(q.x, Math.max(q.y || 0, cabGroundY(q.x, q.z)) + 1.0, q.z); player.body.vel.set(0, 0, 0); player.pitch = -0.05;
    const paid = !U.free && state.money >= U.price; if (paid) state.money -= U.price; if (U.free) state.underFree = true; saveProgress(); netProgress();
    toast(paid ? L(`Arrived: ${tx(U.d[1])} · ${U.price} $ · ★★★★★ for ${U.who}`, `Angekommen: ${tx(U.d[1])} · ${U.price} $ · ★★★★★ für ${U.who}`) : L(`Arrived: ${tx(U.d[1])} · this one is on the house (UNDER welcome bonus)`, `Angekommen: ${tx(U.d[1])} · diese Fahrt geht aufs Haus (UNDER-Willkommensbonus)`));
  });
}
function updateCars(dt) {
  const c = player.car;
  if (c && c.own && OWN.exitReq) { const b = player.body, k = Math.exp(-5 * dt); b.vel.x *= k; b.vel.z *= k; if (Math.hypot(b.vel.x, b.vel.z) < 1.5) { OWN.exitReq = false; c.speed = 0; exitOwnCar(); } }
  if (!player.car) OWN.exitReq = false;
  if (c && c.own && player.car) { const b = player.body; c.pos.set(b.pos.x, b.pos.y - b.half.y, b.pos.z); placeCarObj(c); if (OWN.engine) OWN.engine.playbackRate && (OWN.engine.playbackRate.value = 0.7 + Math.min(1, Math.abs(c.speed) / CARX.max) * 0.7); }
  const U = OWN.under;
  if (U && (mission || player.car || player.ride || player.dead > 0) && (!U.cab || U.cab.phase !== 'gone')) {
    if (U.cab) { U.cab.phase = 'leave'; U.cab.t = 1.5; if (U.cab.spot) U.cab.spot.enabled = false; }
    OWN.under = null; toast(L('UNDER ride cancelled.', 'UNDER-Fahrt storniert.'));
  } else if (U && !U.cab && (U.t -= dt) <= 0) {
    // Wagen kommt auf der Spur angefahren und hält am Haltepunkt
    const c = makeCab(U.route, Math.max(0, U.route.s - 38)); c.sStop = U.route.s; OWN.cabs.push(c); U.cab = c;
    c.spot = { enabled: false, pos: new Vector3(), label: () => L('Get in (UNDER)', 'Einsteigen (UNDER)'), onUse: underBoard, btnMat: { emissive: new Color() } };
    switches.push(c.spot);
  } else if (U && U.cab && U.cab.phase === 'wait') {
    U.wait = (U.wait || 0) + dt;
    if (U.wait > 90 || player.body.pos.distanceTo(U.cab.pos) > 120) { U.cab.phase = 'leave'; U.cab.t = 1.5; U.cab.spot.enabled = false; OWN.under = null; toast(L('Your UNDER drove off without you.', 'Dein UNDER ist ohne dich weitergefahren.')); }
  }
  for (let k = OWN.cabs.length - 1; k >= 0; k--) {
    const cb = OWN.cabs[k];
    if (cb.phase === 'arrive') {
      const rem = cb.sStop - cb.s, vT = Math.min(11, Math.sqrt(Math.max(0, 2 * 3.2 * rem)));
      cb.v += clamp(vT - cb.v, -7 * dt, 4 * dt); cb.s = Math.min(cb.sStop, cb.s + cb.v * dt);
      if (rem < 0.08) {
        cb.s = cb.sStop; cb.v = 0; cb.phase = 'wait'; sfx.honk(cb.pos);
        cb.spot.enabled = true; cb.spot.pos.set(cb.pos.x, cb.pos.y + 1.1, cb.pos.z);
        toast(L(`Your UNDER is here – get in with ${bindLabel('use')}.`, `Dein UNDER ist da – einsteigen mit ${bindLabel('use')}.`));
      }
    } else if (cb.phase === 'leave') {
      cb.t += dt;
      if (cb.t > 1.6) { cb.v = Math.min(12, cb.v + 3.2 * dt); cb.s += cb.v * dt; }
      const far = cb.pos.distanceTo(player.body.pos) > 70;
      if (cb.s >= cb.route.seg.L - 0.5 || cb.t > 40 || far) { removeCab(cb); continue; }
    } else if (cb.phase === 'gone') continue;
    poseCab(cb, dt);
    if (cb.spot && cb.spot.enabled) cb.spot.pos.set(cb.pos.x, cb.pos.y + 1.1, cb.pos.z);
  }
}
