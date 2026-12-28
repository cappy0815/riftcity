// ===================================================================
// Teil X3: Gebrauchtwagen bei „Delgado Motors“ (Westende der Hafenpromenade,
// Ecke Bayfront Avenue) und Geld verdienen als UNDER-Fahrer mit dem eigenen
// Auto. Händler, Modellnamen und UNDER sind frei erfunden, nur Spiel.
// Ein gekauftes Auto gehört dir dauerhaft (Platz wird gespeichert); beim
// nächsten Kauf nimmt Rico es für 55 % des Kaufpreises in Zahlung.
// ===================================================================
const DEALER = { x0: -146.8, z0: 143.2, x1: -122.6, z1: 156.6, rowZ: 146.7, slots: [], buyK: -1, buyT: 0, sellT: 0, sign: null };
// Art, Name, Farben (zum Nachliefern), Preis, Baujahr, km
const DEAL_CARS = [
  ['hatch', 'Pipa', ['#f4d35e', '#7fc8a9', '#e86a92'], 8900, 2016, 98000],
  ['sedan', 'Solano', ['#9bb7d4', '#e9e4da', '#5a6470'], 12500, 2018, 76000],
  ['van', 'Mulo', ['#ffffff', '#3f6f9f', '#c9c2b4'], 14900, 2017, 112000],
  ['pickup', 'Arroyo', ['#c0392b', '#2f4f3a', '#d9cbb0'], 17900, 2019, 64000],
  ['suv', 'Cumbre', ['#1f3a5f', '#8c8f94', '#f1efe9'], 21500, 2020, 52000],
  ['muscle', 'Rayo GT', ['#e86a1a', '#16171c', '#2b59c3'], 32000, 2015, 71000],
  ['sport', 'Alba S', ['#16171c', '#d7263d', '#f5f5f5'], 46000, 2021, 23000]
];
const MYCAR = { car: null, inside: false };
const tradeIn = () => state.myCar ? Math.round(state.myCar.price * 0.55 / 100) * 100 : 0;
const deNum = v => Math.round(v).toLocaleString(LOCALE());
function carObj(kind, col, pos, yaw) {
  const mesh = carMesh(kind, col); mesh.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(mesh);
  const c = { kind, mesh, wheels: mesh.children.filter(o => !o.isMesh), spots: wheelSpots(kind), pos: pos.clone(), yaw, speed: 0, steer: 0, spin: 0, own: false,
    box: { min: new Vector3(), max: new Vector3(), solid: true, dyn: true, tag: 'car', off: false } };
  dynamics.push(c.box); placeCarObj(c); carBoxSet(c);
  return c;
}
function carObjRemove(c) {
  if (!c) return;
  scene.remove(c.mesh); c.mesh.traverse(o => { if (o.isMesh) o.geometry?.dispose?.(); });
  const di = dynamics.indexOf(c.box); if (di >= 0) dynamics.splice(di, 1);
  if (c.spot) { const si = switches.indexOf(c.spot); if (si >= 0) switches.splice(si, 1); }
}
// Preisschild: Name, Preis, Baujahr und km (oder „Verkauft“)
function dealTex(k, sold) {
  const [, nm, , price, yr, km] = DEAL_CARS[k];
  return canvasTex(512, 300, g => {
    g.fillStyle = '#fffdf6'; g.fillRect(0, 0, 512, 300); g.fillStyle = '#c8202a'; g.fillRect(0, 0, 512, 64);
    g.fillStyle = '#fff'; g.font = '700 40px Oswald, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DELGADO MOTORS', 256, 34);
    if (sold) { g.save(); g.translate(256, 180); g.rotate(-0.12); g.strokeStyle = '#c8202a'; g.lineWidth = 10; g.strokeRect(-200, -58, 400, 116); g.fillStyle = '#c8202a'; g.font = '400 96px Anton, Impact, sans-serif'; g.fillText(L('SOLD', 'VERKAUFT'), 0, 6); g.restore(); return; }
    g.fillStyle = '#16171c'; g.font = '400 62px Anton, Impact, sans-serif'; g.fillText(nm.toUpperCase(), 256, 112);
    g.fillStyle = '#c8202a'; g.font = '400 80px Anton, Impact, sans-serif'; g.fillText(`${deNum(price)} $`, 256, 190);
    g.fillStyle = '#4a4d55'; g.font = '600 32px Oswald, Arial, sans-serif'; g.fillText(L(`${yr} · ${deNum(km)} km`, `Bj. ${yr} · ${deNum(km)} km`), 256, 262);
  }, { repeat: false });
}
function buildDealer() {
  const D = DEALER, RED = '#c8202a', WHITE = '#f2efe8';
  // Platz: Asphalt, Parklinien
  addBox(D.x0, 0.15, D.z0, D.x1, 0.162, D.z1, 'asphalt', { solid: false, skip: 'b' });
  for (let k = 0; k <= DEAL_CARS.length; k++) { const x = -146.65 + k * 3.3; topQuad('paint', x - 0.06, D.rowZ - 2.9, x + 0.06, D.rowZ + 3.1, 0.168, '#f4f4f0'); }
  // Büro: weißer Pavillon mit dunklen Scheiben, rotem Band und Schriftzug
  const ox0 = -146.6, ox1 = -140.4, oz0 = 151.2, oz1 = 156.4;
  addBox(ox0, 0.15, oz0, ox1, 3.25, oz1, 'plain', { col: WHITE, tag: 'building' });
  addBox(ox0 - 0.15, 3.25, oz0 - 0.15, ox1 + 0.15, 3.85, oz1 + 0.15, 'plain', { col: RED, top: 'roof', topCol: '#ffffff' });
  for (const [a, b] of [[151.6, 153.3], [154.3, 156.0]]) addBox(ox1, 0.75, a, ox1 + 0.03, 2.8, b, 'plain', { col: '#2a4660', solid: false });
  for (const [a, b] of [[-146.2, -143.7], [-143.3, -140.8]]) addBox(a, 0.75, oz0 - 0.03, b, 2.8, oz0, 'plain', { col: '#2a4660', solid: false });
  addBox(ox1, 0.15, 153.45, ox1 + 0.04, 2.5, 154.15, 'plain', { col: '#3a3d44', solid: false });   // Tür
  addBox(ox1 + 0.04, 1.2, 154.0, ox1 + 0.08, 1.4, 154.05, 'metal', { col: '#d8dadf', solid: false });
  addBox(ox1, 2.75, 153.0, ox1 + 1.3, 2.85, 154.6, 'plain', { col: RED });   // Vordach
  const logo = textTex('DELGADO MOTORS', { w: 1024, h: 160, size: 118, color: '#fff', glow: '#ff8a8a' });
  addSign(logo, (ox0 + ox1) / 2, 3.55, oz0 - 0.18, 5.8, 0.82, Math.PI);
  addSign(logo, ox1 + 0.18, 3.55, (oz0 + oz1) / 2, 4.8, 0.68, Math.PI / 2);
  for (const z of [151.4, 156.2]) { addGeo('plain', new THREE.CylinderGeometry(0.3, 0.24, 0.55, 14), M4(ox1 + 0.45, 0.43, z), '#3a3d44'); bush(ox1 + 0.45, z, 0.6, 0.7); }
  // Werbe-Pylon an der Ecke, beidseitig beschriftet
  const px = -122.05, pz = 143.75; D.sign = new Vector3(px, 0.15, pz);
  addBox(px - 0.18, 0.15, pz - 0.18, px + 0.18, 6.2, pz + 0.18, 'metal', { col: '#2a2d34' });
  addBox(px - 1.75, 5.0, pz - 0.12, px + 1.75, 7.0, pz + 0.12, 'plain', { col: RED, solid: false });
  const pyl = canvasTex(1024, 584, g => {
    g.fillStyle = RED; g.fillRect(0, 0, 1024, 584); g.fillStyle = '#ffffff'; g.fillRect(24, 24, 976, 536); g.fillStyle = RED; g.fillRect(40, 40, 944, 504);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '400 168px Anton, Impact, sans-serif'; g.fillText('DELGADO', 512, 190);
    g.font = '700 92px Oswald, Arial, sans-serif'; g.fillText('MOTORS', 512, 330); g.fillStyle = '#ffd34d'; g.font = '600 64px Oswald, Arial, sans-serif'; g.fillText(L('USED CARS', 'GEBRAUCHTWAGEN'), 512, 460);
  }, { repeat: false });
  addSign(pyl, px, 6.0, pz - 0.14, 3.4, 1.94, Math.PI, false); addSign(pyl, px, 6.0, pz + 0.14, 3.4, 1.94, 0, false);
  // Wimpelkette über der Vorderkante
  addBox(D.x0 + 0.05, 0.15, D.z0 + 0.15, D.x0 + 0.17, 4.4, D.z0 + 0.27, 'metal', { col: '#d8dadf' });
  { const A = new Vector3(D.x0 + 0.11, 4.3, D.z0 + 0.21), B = new Vector3(px, 4.8, pz), n = Math.floor(A.distanceTo(B) / 0.55), COL = ['#d7263d', '#ffd34d', '#2b59c3', '#ffffff', '#20b26b'];
    for (let k = 0; k <= n; k++) {
      const t = k / n, p = A.clone().lerp(B, t); p.y -= Math.sin(t * Math.PI) * 0.75;
      const tri = new THREE.CircleGeometry(0.2, 3); tri.rotateZ(-Math.PI / 2);
      addGeo('cloth', tri, M4(p.x, p.y - 0.12, p.z, 0), COL[k % COL.length]);
      if (k < n) { const q = A.clone().lerp(B, (k + 1) / n); q.y -= Math.sin((k + 1) / n * Math.PI) * 0.75; const len = p.distanceTo(q), g = new THREE.CylinderGeometry(0.008, 0.008, len, 4); g.rotateZ(Math.PI / 2); addGeo('plain', g, M4((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2, -Math.atan2(q.z - p.z, q.x - p.x), 1, 1, 1, 0, Math.atan2(q.y - p.y, Math.hypot(q.x - p.x, q.z - p.z))), '#888'); }
    } }
  // Verkäufer Rico vor dem Büro
  spawnNPC('Business_Male_01', { x: ox1 + 1.2, z: 152.6, yaw: -Math.PI / 2 - 0.5, anim: 'idle', name: 'Rico', home: -Math.PI / 2 - 0.5 });
  hotspot(new Vector3(ox1 + 1.2, 1.2, 152.6), dealerTalkLabel, dealerTalk);
  // Wagenreihe, Nase zur Straße
  DEAL_CARS.forEach((d, k) => {
    const x = -145.0 + k * 3.3, S = { k, x, n: 0, car: null, boards: [] };
    addBox(x + 1.6, 0.15, D.z0 + 0.55, x + 1.7, 1.05, D.z0 + 0.65, 'metal', { col: '#2a2d34', solid: false });
    for (const ry of [Math.PI, 0]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.48), new THREE.MeshStandardMaterial({ map: dealTex(k), roughness: 0.6 })); m.position.set(x + 1.65, 1.25, D.z0 + 0.6 + (ry ? -0.012 : 0.012)); m.rotation.y = ry; scene.add(m); S.boards.push(m); }
    D.slots.push(S); dealerStock(S);
  });
  BLIP_HOOKS.push(Lb => {
    Lb.push({ p: D.sign, kind: 'car', col: '#ffc93c' });
    if (MYCAR.car && player.car !== MYCAR.car) Lb.push({ p: MYCAR.car.pos, kind: 'car', col: '#ff5a6e' });
    if (JOB.on && JOB.target) Lb.push({ p: JOB.target, kind: 'goal', col: JOB.phase === 'ride' ? '#62d667' : '#ffffff', edge: true });
  });
  if (state.myCar) {
    const M = state.myCar, p = M.p ? new Vector3(M.p[0], M.p[1] || 0, M.p[2]) : new Vector3(-133, 0, 149.5);
    spawnMyCar(p, typeof M.yaw === 'number' ? M.yaw : Math.PI / 2);
  }
}
function dealerStock(S) {
  const [kind, , cols] = DEAL_CARS[S.k];
  S.car = carObj(kind, cols[S.n % cols.length], new Vector3(S.x, 0, DEALER.rowZ), Math.PI / 2);
  S.car.spot = { enabled: true, pos: new Vector3(S.x, 1.1, DEALER.rowZ), label: () => dealerBuyLabel(S.k), onUse: () => dealerBuy(S.k), btnMat: { emissive: new Color() } };
  switches.push(S.car.spot);
  for (const m of S.boards) { m.material.map?.dispose(); m.material.map = dealTex(S.k); m.material.needsUpdate = true; }
}
function dealerBuyLabel(k) {
  const [, nm, , price, yr, km] = DEAL_CARS[k], ti = tradeIn(), net = price - ti;
  if (DEALER.buyT > 0 && DEALER.buyK === k) return ti ? L(`Really? Press again: ${nm} for ${fmt$(net)} (your ${state.myCar.name} counts ${fmt$(ti)})`, `Wirklich? Nochmal drücken: ${nm} für ${fmt$(net)} (dein ${state.myCar.name} zählt ${fmt$(ti)})`)
    : L(`Really buy? Press again: ${fmt$(price)}`, `Wirklich kaufen? Nochmal drücken: ${fmt$(price)}`);
  return L(`Buy ${nm} (${yr}, ${deNum(km)} km): ${fmt$(price)}${ti ? ` – trade-in ${fmt$(ti)}` : ''}`, `${nm} kaufen (Bj. ${yr}, ${deNum(km)} km): ${fmt$(price)}${ti ? ` – Inzahlungnahme ${fmt$(ti)}` : ''}`);
}
function dealerBuy(k) {
  const [kind, nm, , price] = DEAL_CARS[k], S = DEALER.slots[k], ti = tradeIn(), net = price - ti;
  if (!S || !S.car) return;
  if (mission) { toast(L('Finish your mission first.', 'Erst die Aufgabe zu Ende bringen.')); return; }
  if (state.money < net) { sfx.ui('error'); toast(L(`The ${nm} costs ${fmt$(net)} – you're ${fmt$(net - state.money)} short. Earn money with missions or as an UNDER driver.`, `Der ${nm} kostet ${fmt$(net)} – dir fehlen ${fmt$(net - state.money)}. Geld gibt's für Aufgaben – und mit eigenem Auto als UNDER-Fahrer.`)); DEALER.buyT = 0; return; }
  if (!(DEALER.buyT > 0 && DEALER.buyK === k)) { DEALER.buyK = k; DEALER.buyT = 4; sfx.ui('select'); return; }
  DEALER.buyT = 0;
  const old = state.myCar ? state.myCar.name : null;
  if (MYCAR.car) { if (player.car === MYCAR.car) return; carObjRemove(MYCAR.car); MYCAR.car = null; }
  const c = S.car; S.car = null; S.n++;
  const si = switches.indexOf(c.spot); if (si >= 0) switches.splice(si, 1); c.spot = null;
  for (const m of S.boards) { m.material.map?.dispose(); m.material.map = dealTex(k, true); m.material.needsUpdate = true; }
  state.money -= net;
  state.myCar = { kind, name: nm, col: '#' + DEAL_CARS[k][2][(S.n - 1) % DEAL_CARS[k][2].length].slice(1), price, slot: k, p: [c.pos.x, c.pos.y, c.pos.z], yaw: c.yaw };
  makeMine(c);
  sfx.cash(); saveProgress(); netProgress();
  showHelp(L(`<b>The ${nm} is yours!</b>${old ? ` Rico took your ${esc(old)} for ${fmt$(ti)}.` : ''} Get in with ${K('use')}. The car stays where you park it (map: red car symbol, phone → My car). With your own car you can earn money as an <b>UNDER driver</b>: sit in the car, phone → UNDER → “Drive for UNDER”.`,
    `<b>Der ${nm} gehört dir!</b>${old ? ` Rico hat deinen ${esc(old)} für ${fmt$(ti)} in Zahlung genommen.` : ''} Einsteigen mit ${K('use')}. Der Wagen bleibt dort, wo du ihn abstellst (Karte: rotes Autosymbol, Handy → Mein Auto). Mit eigenem Auto kannst du als <b>UNDER-Fahrer</b> Geld verdienen: einsteigen, Handy → UNDER → „Für UNDER fahren“.`));
}
function makeMine(c) {
  c.own = true; MYCAR.car = c;
  c.spot = { enabled: true, pos: new Vector3(c.pos.x, c.pos.y + 1.1, c.pos.z), label: () => L(`Get in (${state.myCar?.name || 'car'})`, `Einsteigen (${state.myCar?.name || 'Auto'})`), onUse: () => enterOwnCar(c), btnMat: { emissive: new Color() } };
  switches.push(c.spot);
}
function spawnMyCar(p, yaw) {
  const M = state.myCar; if (!M) return;
  const c = carObj(M.kind, M.col || '#cccccc', p, yaw); makeMine(c);
}
function dealerTalkLabel() {
  if (state.myCar) return DEALER.sellT > 0 ? L(`Really sell your ${state.myCar.name}? Press again: +${fmt$(tradeIn())}`, `${state.myCar.name} wirklich verkaufen? Nochmal drücken: +${fmt$(tradeIn())}`)
    : L(`Rico: sell your ${state.myCar.name} (+${fmt$(tradeIn())})`, `Rico: deinen ${state.myCar.name} verkaufen (+${fmt$(tradeIn())})`);
  return L('Talk to Rico (Delgado Motors)', 'Mit Rico reden (Delgado Motors)');
}
function dealerTalk() {
  if (!state.myCar) {
    toast(L('Rico: “Welcome to Delgado Motors! Every car checked, every price fair. Pick one – the price tag is next to it. And with your own wheels you can drive for UNDER and earn the money back.”',
      'Rico: „Willkommen bei Delgado Motors! Jeder Wagen geprüft, jeder Preis fair. Such dir einen aus – das Preisschild steht daneben. Und mit eigenem Wagen kannst du für UNDER fahren und das Geld wieder reinholen.“'));
    return;
  }
  if (player.car === MYCAR.car) return;
  if (MYCAR.car && MYCAR.car.pos.distanceTo(DEALER.sign) > 45) { sfx.ui('error'); toast(L(`Rico: “Bring the ${state.myCar.name} here first – I'd like to see it.”`, `Rico: „Bring den ${state.myCar.name} erst mal her – den will ich sehen.“`)); return; }
  if (!(DEALER.sellT > 0)) { DEALER.sellT = 4; sfx.ui('select'); return; }
  DEALER.sellT = 0;
  if (JOB.on) drvStop(null);
  const v = tradeIn(), nm = state.myCar.name;
  carObjRemove(MYCAR.car); MYCAR.car = null; state.myCar = null; state.money += v;
  sfx.cash(); saveProgress(); netProgress();
  toast(L(`Sold: your ${nm} for ${fmt$(v)}.`, `Verkauft: dein ${nm} für ${fmt$(v)}.`));
}
// Auto ans Telefon: Platz am nächsten Straßenrand neben dir (Abschleppdienst)
const CAR_FETCH = 80;
function myCarFetch() {
  if (!MYCAR.car) return;
  if (player.car || HOME.in || mission) { toast(L('Not possible right now.', 'Gerade nicht möglich.')); return; }
  if (state.money < CAR_FETCH) { sfx.ui('error'); toast(L(`The tow service costs ${fmt$(CAR_FETCH)}.`, `Der Abschleppdienst kostet ${fmt$(CAR_FETCH)}.`)); return; }
  const q = curbSpot(player.body.pos, 45); if (!q) { sfx.ui('error'); toast(L('No street nearby.', 'Keine Straße in der Nähe.')); return; }
  const c = MYCAR.car; c.pos.copy(q.car); c.yaw = q.yaw; placeCarObj(c); carBoxSet(c); c.spot.pos.set(c.pos.x, c.pos.y + 1.1, c.pos.z);
  state.money -= CAR_FETCH; state.myCar.p = [c.pos.x, c.pos.y, c.pos.z]; state.myCar.yaw = c.yaw; saveProgress(); netProgress();
  sfx.honk(c.pos); toast(L(`Your ${state.myCar.name} is parked at the curb next to you (${fmt$(CAR_FETCH)}).`, `Dein ${state.myCar.name} steht am Straßenrand neben dir (${fmt$(CAR_FETCH)}).`));
}
// ---------- Straßenrand finden (Spurnetz der Stadt) ----------
function sidewalkAt(x, z, rx, rz) {
  for (let d = 0.6; d < 7; d += 0.3) {
    const h = raycast(new Vector3(x + rx * d, 3, z + rz * d), new Vector3(0, -1, 0), 4);
    if (h && h.point.y > 0.12 && h.point.y < 0.4) return new Vector3(x + rx * (d + 0.9), h.point.y, z + rz * (d + 0.9));
  }
  return null;
}
function curbSpot(p, maxD) {
  const r = cabRoute(p, maxD); if (!r || r.valley) return null;
  const s = segAt(r.seg, r.s, [0, 0, 0]), cx = s[0] + r.right[0] * 2.2, cz = s[1] + r.right[1] * 2.2;
  const side = sidewalkAt(cx, cz, r.right[0], r.right[1]); if (!side) return null;
  return { car: new Vector3(cx, 0, cz), side, yaw: s[2], right: r.right };
}
// ---------- UNDER-Fahrer ----------
const JOB = { on: false, phase: '', t: 0, req: null, pax: null, drop: [], target: null, mk: null, out: 0, wait: 0 };
const PAX_LINES = [
  ['Thanks, that was quick!', 'Danke, das ging fix!'], ['Smooth ride – five stars!', 'Angenehme Fahrt – fünf Sterne!'], ['Nice car!', 'Schöner Wagen!'],
  ['Perfect, right on time.', 'Perfekt, genau pünktlich.'], ['See you next time!', 'Bis zum nächsten Mal!'], ['You know the city well!', 'Du kennst dich aus in der Stadt!']
];
const PAX_SLOW = [['Took a while, but okay.', 'Hat gedauert, aber okay.'], ['A bit of a detour, wasn\'t it?', 'War das nicht ein kleiner Umweg?']];
const jobCarOK = () => !!player.car && (player.car === MYCAR.car || (typeof VILLA !== 'undefined' && player.car === VILLA.car));
function npcRemove(n) { if (!n) return; scene.remove(n.g); const i = npcs.indexOf(n); if (i >= 0) npcs.splice(i, 1); }
function drvStart() {
  if (JOB.on) return;
  if (mission) { toast(L('Finish your mission first.', 'Erst die Aufgabe zu Ende bringen.')); return; }
  if (!jobCarOK()) { sfx.ui('error'); toast(L('UNDER only takes your own car – and you have to be sitting in it.', 'UNDER nimmt nur dein eigenes Auto – und du musst drinsitzen.')); return; }
  Object.assign(JOB, { on: true, phase: 'seek', t: 2.5, req: null, out: 0, wait: 0, count: 0 });
  if (!JOB.mk) { JOB.mk = makeMarker('#ffffff', ''); JOB.mk.visible = false; }
  sfx.ui('confirm'); phoneHand(false);
  toast(L('UNDER: you are online. The first ride request is coming in …', 'UNDER: Du bist online. Die erste Fahrtanfrage kommt gleich …'));
}
function drvStop(msg) {
  if (!JOB.on) return;
  if (JOB.pax) npcRemove(JOB.pax); JOB.pax = null;
  if (JOB.req && PHONE.dest && PHONE.dest.under) PHONE.dest = null;
  JOB.on = false; JOB.phase = ''; JOB.req = null; JOB.target = null; if (JOB.mk) JOB.mk.visible = false;
  if (msg !== null) toast(msg || L(`UNDER: you are offline. This shift: ${JOB.count || 0} rides.`, `UNDER: Du bist offline. Diese Schicht: ${JOB.count || 0} Fahrten.`));
}
function drvNewRequest() {
  const me = player.body.pos;
  for (let tries = 0; tries < 24; tries++) {
    const a = Math.random() * Math.PI * 2, d = 140 + Math.random() * 260;
    const p = new Vector3(clamp(me.x + Math.cos(a) * d, -136, 136), 0, clamp(me.z + Math.sin(a) * d, -136, 136));
    const pk = curbSpot(p, 30); if (!pk || pk.car.distanceTo(me) < 90) continue;
    // Ziel: bekannter Ort oder irgendeine Straße, mindestens 250 m weiter
    let dest = null, label = '';
    const named = UNDER_DEST().filter(q => !['valley', 'sunset', 'villa'].includes(q[0]));
    for (let t2 = 0; t2 < 12 && !dest; t2++) {
      if (Math.random() < 0.45) { const q = named[Math.floor(Math.random() * named.length)], s = curbSpot(q[2], 50); if (s && s.car.distanceTo(pk.car) > 250) { dest = s; label = tx(q[1]); } }
      else { const b = Math.random() * Math.PI * 2, e = 260 + Math.random() * 300, q = new Vector3(clamp(pk.car.x + Math.cos(b) * e, -136, 136), 0, clamp(pk.car.z + Math.sin(b) * e, -136, 136)), s = curbSpot(q, 30); if (s && s.car.distanceTo(pk.car) > 250) { dest = s; label = streetAt(s.car.x, s.car.z, 1, 0) || L('Palmera Bay', 'Palmera Bay'); } }
    }
    if (!dest) continue;
    const f = Math.random() < 0.5 ? 'f' : 'm', model = PEOPLE.NPC[f][Math.floor(Math.random() * PEOPLE.NPC[f].length)], name = NPC_NAMES[f][Math.floor(Math.random() * NPC_NAMES[f].length)];
    const dist = pk.car.distanceTo(dest.car), prem = Math.random() < 0.15, fare = Math.round((20 + dist * 0.16) * (prem ? 1.6 : 1));
    JOB.req = { pk, dest, label, model, name, dist, fare, prem, street: streetAt(pk.car.x, pk.car.z, 1, 0) || '', t0: 0 };
    const sx = pk.side.x - pk.car.x, sz = pk.side.z - pk.car.z;   // Blick zur Straße
    JOB.pax = spawnNPC(model, { x: pk.side.x, z: pk.side.z, yaw: Math.atan2(sx, sz), anim: 'phone', name, home: Math.atan2(sx, sz) });
    JOB.phase = 'pickup'; JOB.wait = 0; JOB.target = pk.car;
    PHONE.dest = { pos: pk.car.clone(), label: L(`UNDER: pick up ${name}`, `UNDER: ${name} abholen`), under: true };
    sfx.ui('confirm');
    toast((prem ? '★ PREMIUM · ' : '') + L(`UNDER request: ${name} on ${JOB.req.street} (${fmtDist(pk.car.distanceTo(me))}) → ${label}, about ${fmt$(fare)}. Route is in the navi.`,
      `UNDER-Anfrage: ${name}, ${JOB.req.street} (${fmtDist(pk.car.distanceTo(me))}) → ${label}, ca. ${fmt$(fare)}. Route steht im Navi.`));
    return true;
  }
  return false;
}
function drvTick(dt) {
  if (!JOB.on) return;
  if (mission || player.dead > 0) { drvStop(L('UNDER: offline (mission).', 'UNDER: offline (Aufgabe).')); return; }
  const inCar = jobCarOK(), car = player.car, me = player.body.pos, v = Math.hypot(player.body.vel.x, player.body.vel.z);
  if (!inCar) {
    JOB.out += dt;
    if (JOB.out > 0.5 && !JOB.outWarn) { JOB.outWarn = true; toast(JOB.phase === 'ride' ? L(`${JOB.req.name}: “Hey, where are you going?” Get back in within 30 seconds.`, `${JOB.req.name}: „Hey, wo willst du hin?“ Steig in 30 Sekunden wieder ein.`) : L('UNDER: get back in your car within 60 seconds or you go offline.', 'UNDER: Steig in 60 Sekunden wieder ein, sonst gehst du offline.')); }
    if (JOB.phase === 'ride' && JOB.out > 30) { const n = JOB.req.name; JOB.req = null; JOB.phase = 'seek'; JOB.t = 8; JOB.target = null; JOB.mk.visible = false; if (PHONE.dest?.under) PHONE.dest = null; toast(L(`${n} got out and left – without paying.`, `${n} ist ausgestiegen und gegangen – ohne zu zahlen.`)); }
    if (JOB.out > 60) { drvStop(); return; }
  } else { JOB.out = 0; JOB.outWarn = false; }
  if (JOB.mk && JOB.target) { JOB.mk.visible = true; JOB.mk.position.set(JOB.target.x, 0.15, JOB.target.z); if (JOB.mk.userData.arrow) JOB.mk.userData.arrow.rotation.y += dt * 2; }
  else if (JOB.mk) JOB.mk.visible = false;
  if (JOB.phase === 'seek') {
    if ((JOB.t -= dt) <= 0) { if (!inCar || !drvNewRequest()) JOB.t = 4; }
  } else if (JOB.phase === 'pickup') {
    const R = JOB.req; JOB.wait += dt;
    if (JOB.pax && JOB.pax.ready && inCar && me.distanceTo(R.pk.car) < 12) npcFaceTo(JOB.pax, me.x, me.z, dt);
    if (JOB.wait > 200) { npcRemove(JOB.pax); JOB.pax = null; JOB.phase = 'seek'; JOB.t = 6; JOB.target = null; if (PHONE.dest?.under) PHONE.dest = null; toast(L(`${R.name} cancelled the ride (waited too long).`, `${R.name} hat storniert (zu lange gewartet).`)); return; }
    if (inCar && Math.hypot(me.x - R.pk.car.x, me.z - R.pk.car.z) < 7 && v < 2.5) {
      npcRemove(JOB.pax); JOB.pax = null; sfx.metal(me, 0.4);
      JOB.phase = 'ride'; R.t0 = 0; JOB.target = R.dest.car;
      PHONE.dest = { pos: R.dest.car.clone(), label: `UNDER: ${R.label}`, under: true };
      toast(L(`${R.name} gets in: “${R.label}, please.” (${fmtDist(R.dist)})`, `${R.name} steigt ein: „${R.label}, bitte.“ (${fmtDist(R.dist)})`));
    }
  } else if (JOB.phase === 'ride') {
    const R = JOB.req; R.t0 += dt;
    if (inCar && Math.hypot(me.x - R.dest.car.x, me.z - R.dest.car.z) < 8 && v < 2.5) {
      const exp = R.dist * 1.4 / 9 + 20, fast = R.t0 < exp, ok = R.t0 < exp * 1.6;
      const tip = fast ? Math.round(R.fare * (0.15 + Math.random() * 0.1)) : ok ? Math.round(R.fare * 0.06) : 0, sum = R.fare + tip;
      state.money += sum; state.underRides = (state.underRides || 0) + 1; state.underEarned = (state.underEarned || 0) + sum; JOB.count = (JOB.count || 0) + 1;
      saveProgress(); netProgress(); sfx.cash(); countStat('under');
      const line = tx(rr(fast || ok ? PAX_LINES : PAX_SLOW)), stars = fast ? '★★★★★' : ok ? '★★★★☆' : '★★★☆☆';
      toast(L(`${stars} ${R.name}: “${line}” · fare ${fmt$(R.fare)}${tip ? ` + tip ${fmt$(tip)}` : ''}`, `${stars} ${R.name}: „${line}“ · Fahrpreis ${fmt$(R.fare)}${tip ? ` + Trinkgeld ${fmt$(tip)}` : ''}`));
      // Fahrgast steht kurz am Gehweg und winkt
      const s = R.dest.side, n = spawnNPC(R.model, { x: s.x, z: s.z, yaw: Math.atan2(s.x - R.dest.car.x, s.z - R.dest.car.z), anim: 'wave', name: R.name, home: 0 });
      JOB.drop.push({ n, t: 12 });
      JOB.req = null; JOB.phase = 'seek'; JOB.t = 5 + Math.random() * 6; JOB.target = null; if (PHONE.dest?.under) PHONE.dest = null;
    }
  }
}
function updateDealer(dt) {
  if (DEALER.buyT > 0) DEALER.buyT -= dt;
  if (DEALER.sellT > 0) DEALER.sellT -= dt;
  // Wagen nachliefern, sobald der gekaufte vom Platz ist
  for (const S of DEALER.slots) if (!S.car && (!MYCAR.car || Math.hypot(MYCAR.car.pos.x - S.x, MYCAR.car.pos.z - DEALER.rowZ) > 8) && player.body.pos.distanceTo(new Vector3(S.x, 0, DEALER.rowZ)) > 30) dealerStock(S);
  // eigenes Auto: Platz merken, sobald man aussteigt
  const inMine = !!MYCAR.car && player.car === MYCAR.car;
  if (MYCAR.inside && !inMine && MYCAR.car && state.myCar) { const c = MYCAR.car; state.myCar.p = [c.pos.x, c.pos.y, c.pos.z]; state.myCar.yaw = c.yaw; saveProgress(); }
  MYCAR.inside = inMine;
  drvTick(dt);
  for (let k = JOB.drop.length - 1; k >= 0; k--) { const q = JOB.drop[k]; q.t -= dt; if (q.t <= 0 || player.body.pos.distanceTo(new Vector3(q.n.x, 0, q.n.z)) > 60) { npcRemove(q.n); JOB.drop.splice(k, 1); } }
}
// ---------- Handy: Mein Auto, UNDER-Fahrer ----------
function carView(el) {
  const M = state.myCar, me = player.body.pos;
  const row = (title, sub, btns) => `<div class="immoRow"><b>${esc(title)}</b><span>${esc(sub)}</span>${btns ? `<div class="immoBtns">${btns}</div>` : ''}</div>`;
  const btn = (act, label, ok = true) => `<button class="chip" data-car="${act}"${ok ? '' : ' disabled style="opacity:.45"'}>${esc(label)}</button>`;
  let h = `<div class="unHead"><b>${esc(L('My car', 'Mein Auto'))}</b><span>Delgado Motors</span></div>`;
  if (!M) h += row(L('No car yet', 'Noch kein Auto'), L(`Delgado Motors (west end of the harbor, corner of Bayfront Avenue) sells used cars from ${fmt$(DEAL_CARS[0][3])}.`, `Delgado Motors (Westende des Hafens, Ecke Bayfront Avenue) hat Gebrauchte ab ${fmt$(DEAL_CARS[0][3])}.`), btn('dealer', L('Route to the dealer', 'Route zum Händler')));
  else {
    const c = MYCAR.car, d = c ? Math.hypot(c.pos.x - me.x, c.pos.z - me.z) : 0, inIt = player.car === c;
    const where = inIt ? L('You are driving it.', 'Du sitzt drin.') : `${fmtDist(d)}${c ? ' · ' + (streetAt(c.pos.x, c.pos.z, 1, 0) || 'Palmera Bay') : ''}`;
    h += row(`${M.name}`, `${where} · ${L('value', 'Wert')} ${fmt$(tradeIn())}`, inIt ? '' : btn('route', L('Route', 'Route')) + btn('fetch', L(`Bring it here (${fmt$(CAR_FETCH)})`, `Herholen (${fmt$(CAR_FETCH)})`), state.money >= CAR_FETCH));
  }
  h += row(L('UNDER driver', 'UNDER-Fahrer'), L(`${state.underRides || 0} rides, ${fmt$(state.underEarned || 0)} earned. Sit in your own car → UNDER app → “Drive for UNDER”.`, `${state.underRides || 0} Fahrten, ${fmt$(state.underEarned || 0)} verdient. Im eigenen Auto sitzen → UNDER-App → „Für UNDER fahren“.`), '');
  el.innerHTML = h;
}
function drvSection() {
  const ok = jobCarOK();
  let h = `<div class="unDrv"><b>${esc(L('Drive for UNDER', 'Für UNDER fahren'))}</b>`;
  if (JOB.on) {
    const R = JOB.req, s = !R ? L('Waiting for the next request …', 'Warte auf die nächste Anfrage …') : JOB.phase === 'pickup' ? L(`Pick up ${R.name}: ${R.street}`, `${R.name} abholen: ${R.street}`) : L(`${R.name} → ${R.label} · about ${fmt$(R.fare)}`, `${R.name} → ${R.label} · ca. ${fmt$(R.fare)}`);
    h += `<span>${esc(s)}</span><button class="unRow" data-drv="stop"><b>${esc(L('Go offline', 'Offline gehen'))}</b><span>${esc(L(`${JOB.count || 0} rides this shift`, `${JOB.count || 0} Fahrten in dieser Schicht`))}</span></button>`;
  } else {
    h += `<span>${esc(ok ? L('Your own car is ready. Passengers pay per distance, plus a tip if you are quick.', 'Dein eigenes Auto ist bereit. Fahrgäste zahlen nach Strecke, plus Trinkgeld, wenn du flott bist.') : L('Needs your own car (Delgado Motors) or the Volta One – and you have to be sitting in it.', 'Geht mit deinem eigenen Auto (Delgado Motors) oder dem Volta One – du musst drinsitzen.'))}</span>`;
    h += `<button class="unRow" data-drv="start"${ok ? '' : ' disabled style="opacity:.45"'}><b>${esc(L('Go online', 'Online gehen'))}</b><span>${esc(L(`${state.underRides || 0} rides · ${fmt$(state.underEarned || 0)}`, `${state.underRides || 0} Fahrten · ${fmt$(state.underEarned || 0)}`))}</span></button>`;
  }
  return h + '</div>';
}
function carClick(v) {
  if (v === 'dealer') { PHONE.dest = { pos: new Vector3(-133, 0.15, 141.6), label: 'Delgado Motors' }; phoneOpen('navi'); return; }
  if (v === 'route' && MYCAR.car) { PHONE.dest = { pos: MYCAR.car.pos.clone(), label: state.myCar?.name || L('My car', 'Mein Auto') }; phoneOpen('navi'); return; }
  if (v === 'fetch') { myCarFetch(); phoneAppView('mycar'); return; }
  if (v === 'start') { drvStart(); return; }
  if (v === 'stop') { drvStop(); phoneAppView('under'); return; }
}
