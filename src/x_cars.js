// ===================================================================
// Teil X2: Autos übernehmen und UNDER (Fahrdienst-App)
// Mit E steigt man in ein Auto aus dem Verkehr (der Fahrer schimpft), fährt
// selbst und steigt mit E wieder aus; der Wagen bleibt stehen und lässt sich
// wieder nehmen. UNDER im Handy: Ziel wählen, kurz warten, Überblendung, man
// steht am Ziel, der Wagen fährt weiter. Kein echter Fahrdienst – nur Spiel.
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
function placeCarObj(c) {
  c.mesh.position.set(c.pos.x, c.pos.y, c.pos.z); c.mesh.rotation.set(0, c.yaw, 0);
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
  for (const c of traffic) { const d = Math.hypot(c.x - p.x, c.z - p.z); if (d < bd && c.v < 6) { bd = d; best = c; } }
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
const UNDER_DEST = () => [
  ['plaza', ['Palmera Plaza', 'Palmera Plaza'], AREA.spawn.pos],
  ['home', ['Home', 'Zuhause'], (HOME.doors.find(d => d.kind === 'apt') || {}).pos],
  ['tower', ['Palmera Tower', 'Palmera Tower'], new Vector3(TOWER.x - 9, 0.2, TOWER.z)],
  ['harbor', ['Harbor', 'Hafen'], new Vector3(26, 0.15, 162)],
  ['beach', ["Beach (Burger Bro's)", "Strand (Burger Bro's)"], (BRO_SITES.find(s => s.id === 'beach') || {}).entry],
  ['tests', ['Sungate test center', 'Sungate-Testzentrum'], TC.entry],
  ['sunset', ['Sunset Point', 'Sunset Point'], new Vector3(210, 0.15, 203)],
  ['valley', ['Palmera Valley', 'Palmera Valley'], new Vector3(-36, 0.05, -158)]
].filter(d => d[2]);
const UNDER_DRIVERS = ['Sam', 'Aylin', 'Marco', 'Jo', 'Priya', 'Kemal', 'Lotte', 'Nico'];
function underPrice(p) { return 6 + Math.round(Math.hypot(p.x - player.body.pos.x, p.z - player.body.pos.z) * 0.035); }
function underView(el) {
  const me = player.body.pos;
  el.innerHTML = `<div class="unHead"><b>UNDER</b><span>${esc(L('Where to?', 'Wohin soll\'s gehen?'))}</span></div>`
    + UNDER_DEST().map(([id, nm, p]) => { const d = Math.hypot(p.x - me.x, p.z - me.z); return `<button class="unRow" data-under="${id}"><b>${esc(tx(nm))}</b><span>${fmtDist(d)} · ${underPrice(p)} $</span></button>`; }).join('')
    + `<small class="unFoot">${esc(L('UNDER – we drive, you arrive. Not a real service.', 'UNDER – wir fahren, du kommst an. Kein echter Fahrdienst.'))}</small>`;
}
function orderUnder(id) {
  const d = UNDER_DEST().find(q => q[0] === id); if (!d) return;
  if (mission) { toast(L('UNDER does not take rides during a mission.', 'Während einer Aufgabe nimmt UNDER keine Fahrten an.')); return; }
  if (player.car || player.ride) { toast(L('Get out first.', 'Erst aussteigen.')); return; }
  if (OWN.under) { toast(L('Your UNDER is already on its way.', 'Dein UNDER ist schon unterwegs.')); return; }
  const who = rr(UNDER_DRIVERS); OWN.under = { d, t: 3.5, who, price: underPrice(d[2]) };
  phoneHand(false); sfx.ui('confirm');
  toast(L(`UNDER: ${who} (★ 4.9) picks you up in a few seconds.`, `UNDER: ${who} (★ 4,9) holt dich in ein paar Sekunden ab.`));
}
function updateCars(dt) {
  const c = player.car;
  if (c && c.own && OWN.exitReq) { const b = player.body, k = Math.exp(-5 * dt); b.vel.x *= k; b.vel.z *= k; if (Math.hypot(b.vel.x, b.vel.z) < 1.5) { OWN.exitReq = false; c.speed = 0; exitOwnCar(); } }
  if (!player.car) OWN.exitReq = false;
  if (c && c.own && player.car) { const b = player.body; c.pos.set(b.pos.x, b.pos.y - b.half.y, b.pos.z); placeCarObj(c); if (OWN.engine) OWN.engine.playbackRate && (OWN.engine.playbackRate.value = 0.7 + Math.min(1, Math.abs(c.speed) / CARX.max) * 0.7); }
  const U = OWN.under;
  if (U && (U.t -= dt) <= 0) {
    OWN.under = null;
    if (mission || player.car || player.ride) { toast(L('UNDER ride cancelled.', 'UNDER-Fahrt storniert.')); return; }
    fadeTo(() => {
      const p = U.d[2], q = freeSpot(p.x, p.z, 0.8, 0.8, 0, 5) || p;
      dropCrate(); player.body.pos.set(q.x, Math.max(q.y, p.y) + 1.0, q.z); player.body.vel.set(0, 0, 0);
      const paid = state.money >= U.price; if (paid) { state.money -= U.price; saveProgress(); netProgress(); }
      toast(paid ? L(`Arrived: ${tx(U.d[1])} · ${U.price} $ · ★★★★★ for ${U.who}`, `Angekommen: ${tx(U.d[1])} · ${U.price} $ · ★★★★★ für ${U.who}`) : L(`Arrived: ${tx(U.d[1])} · this one is on the house (UNDER welcome bonus)`, `Angekommen: ${tx(U.d[1])} · die Fahrt geht aufs Haus (UNDER-Startbonus)`));
      // Wagen hält kurz neben dir und fährt dann weiter
      const m = carMesh('sedan', '#141414'); const yaw = player.yaw + Math.PI / 2, f = new Vector3(Math.cos(yaw), 0, -Math.sin(yaw)), s = new Vector3(Math.sin(yaw), 0, Math.cos(yaw));
      m.position.set(q.x + s.x * 2.6, Math.max(q.y, p.y) - 0.02, q.z + s.z * 2.6); m.rotation.y = yaw; scene.add(m);
      OWN.cabs.push({ m, f, t: 0 }); sfx.honk(m.position);
    });
  }
  for (let k = OWN.cabs.length - 1; k >= 0; k--) {
    const cb = OWN.cabs[k]; cb.t += dt;
    if (cb.t > 2.2) { const v = Math.min(12, (cb.t - 2.2) * 6); cb.m.position.addScaledVector(cb.f, v * dt); }
    if (cb.t > 6) { scene.remove(cb.m); OWN.cabs.splice(k, 1); }
  }
}
