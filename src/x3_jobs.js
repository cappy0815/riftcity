// ===================================================================
// Teil X4: Jobs zum Geldverdienen – Auftragsbörse „Palmera Jobs“ am Rechner
// (im Büro am eigenen Schreibtisch, als Laptop in Wohnung, Penthouse und Villa).
// Drei Arten: Kurierfahrt (Paket abholen und mit Zeitlimit zustellen),
// Fahrzeugüberführung (Wagen abholen und abliefern) und Detektiv-Auftrag
// für eine Versicherung (Simulanten in Aktion fotografieren, ohne aufzufallen).
// Alle Personen, Firmen und Fälle sind frei erfunden.
// ===================================================================
const JB = { offers: [], until: -1, open: false, cars: [], npc: null, pcs: [], mk: null };
function jbMark(p) { if (!JB.mk) { JB.mk = makeMarker('#ffc93a', ''); } JB.mk.visible = !!p; if (p) JB.mk.position.set(p.x, p.y ?? 0.15, p.z); }
const JB_CARGO = [
  [['spare parts for a garage', 'Ersatzteile für eine Werkstatt'], 0],
  [['documents for a notary', 'Unterlagen fürs Notariat'], 0],
  [['a birthday cake (don\'t shake it!)', 'eine Geburtstagstorte (nicht schütteln!)'], 1],
  [['a bouquet of flowers', 'einen Blumenstrauß'], 0],
  [['lab samples for Sungate Labs', 'Laborproben für Sungate Labs'], 1],
  [['concert tickets', 'Konzertkarten'], 0],
  [['a forgotten laptop', 'einen vergessenen Laptop'], 0],
  [['fresh coffee beans', 'frische Kaffeebohnen'], 0]
];
const JB_RIDE = [
  [['Leasing return', 'Leasing-Rückgabe'], ['The customer moved away – the car goes back.', 'Der Kunde ist weggezogen – der Wagen geht zurück.']],
  [['Wedding car', 'Hochzeitsauto'], ['Please without scratches – the couple is waiting!', 'Bitte ohne Kratzer – das Brautpaar wartet!']],
  [['Workshop transfer', 'Werkstattfahrt'], ['New brakes are fitted, the owner wants the car back.', 'Neue Bremsen sind drin, der Besitzer will den Wagen zurück.']],
  [['Rental car', 'Mietwagen'], ['Bring it to the next customer.', 'Bring ihn zum nächsten Kunden.']]
];
const JB_SUSPECTS = [
  ['Bruno Kessler', 'Male_Adult_05'], ['Dieter Brand', 'Male_Adult_11'], ['Ralf Pohl', 'Male_Adult_14'], ['Sandra Vogt', 'Female_Adult_09'], ['Petra Lenz', 'Female_Adult_13']
];
// Orte für Detektiv-Aufträge: wo der „Kranke“ aktiv ist (auf freiem Boden geprüft)
const JB_SPOTS = () => [
  [L('on the beach', 'am Strand'), new Vector3(100, 0.15, 163.5), L('playing beach volleyball', 'beim Beachvolleyball')],
  [L('on the harbor promenade', 'an der Hafenpromenade'), new Vector3(-91, 0.15, 160), L('jogging and stretching', 'beim Joggen und Dehnen')],
  [L('at Palmera Plaza', 'am Palmera Plaza'), new Vector3(-9.5, 0.15, -14.5), L('dancing at the fountain', 'beim Tanzen am Brunnen')]
];
function jbPlaces() {
  const P = UNDER_DEST().filter(d => !['valley', 'villa', 'sunset'].includes(d[0])).map(d => [tx(d[1]), d[2].clone()]);
  for (const s of BRO_SITES) if (s.entry && s.id !== 'valley') P.push([s.name, s.entry.clone()]);
  if (typeof BRO_TRUCK !== 'undefined' && BRO_TRUCK.entry) P.push(["Bro's Truck", BRO_TRUCK.entry.clone()]);
  P.push(['Delgado Motors', new Vector3(-133, 0.15, 144.4)]);
  if (BOUT.door) P.push([L('Boutique', 'Boutique'), BOUT.door.clone()]);
  return P;
}
const jbFrom = () => HOME.in && HOME.in.out ? HOME.in.out.pos : player.body.pos;
const jbRound = v => Math.round(v / 10) * 10;
function jbMakeOffers() {
  const me = jbFrom(), P = jbPlaces(), O = [], pick = a => a[Math.floor(Math.random() * a.length)];
  // Kurierfahrt
  for (let t = 0; t < 40; t++) {
    const a = pick(P), b = pick(P), dA = a[1].distanceTo(me), dAB = a[1].distanceTo(b[1]);
    if (a === b || dA > 480 || dAB < 220 || dAB > 720) continue;
    const [cg, fragile] = pick(JB_CARGO), express = Math.random() < 0.35;
    const time = Math.round((dA + dAB) / (express ? 5.2 : 4.2) + (express ? 25 : 45));
    O.push({ type: 'courier', a, b, cargo: tx(cg), fragile, express, time, pay: jbRound((90 + dAB * 0.34) * (express ? 1.5 : 1)) });
    break;
  }
  // Fahrzeugüberführung
  for (let t = 0; t < 40; t++) {
    const a = pick(P), b = pick(P); if (a === b) continue;
    const ca = curbSpot(a[1], 40), cb = curbSpot(b[1], 40); if (!ca || !cb) continue;
    const dA = ca.car.distanceTo(me), dAB = ca.car.distanceTo(cb.car); if (dA > 500 || dAB < 250 || dAB > 800) continue;
    const kind = pick(['sedan', 'suv', 'sport', 'muscle', 'van', 'pickup', 'hatch']), [ttl, why] = pick(JB_RIDE);
    O.push({ type: 'car', a, b, ca, cb, kind, col: pick(['#d7263d', '#1f3a5f', '#f4f4f0', '#2e8b7a', '#16171c', '#f4d35e']), title: tx(ttl), why: tx(why), time: Math.round(dA / 5 + dAB / 8 + 70), pay: jbRound(150 + dAB * 0.45) });
    break;
  }
  // Detektiv-Auftrag
  { const S = pick(JB_SPOTS()), [nm, model] = pick(JB_SUSPECTS);
    O.push({ type: 'spy', spot: S, name: nm, model, time: 300, pay: jbRound(480 + Math.random() * 180) }); }
  JB.offers = O; JB.until = TOD.abs + 120;
}
// ---------- Rechner in den Wohnungen und im Büro ----------
function buildJobPCs() {
  const R = HOME.rooms || {}, at = [];
  if (R.apt) at.push([R.apt.O.x + 0.85, 0.42, R.apt.O.z - 1.05, 0.3]);
  if (R.pent) at.push([R.pent.O.x + 1.75, 0.775, R.pent.O.z - 2.6, 0]);
  if (R.villa) at.push([R.villa.O.x + 2.6, 0.775, R.villa.O.z - 2.4, 0]);
  const scr = canvasTex(256, 160, g => {
    const gr = g.createLinearGradient(0, 0, 256, 160); gr.addColorStop(0, '#173a5e'); gr.addColorStop(1, '#2b6f9e'); g.fillStyle = gr; g.fillRect(0, 0, 256, 160);
    g.fillStyle = '#ffc93c'; g.font = '400 52px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.fillText('JOBS', 128, 84);
    g.fillStyle = '#e6f1ff'; g.font = '600 20px Oswald, Arial, sans-serif'; g.fillText('Palmera Jobs', 128, 120);
  }, { repeat: false });
  const dark = new THREE.MeshStandardMaterial({ color: '#2a2d34', roughness: 0.4, metalness: 0.5 }), glow = new THREE.MeshBasicMaterial({ map: scr, toneMapped: false });
  for (const [x, y, z, ry] of at) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry;
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.02, 0.25), dark); base.position.y = 0.01; g.add(base);
    const lid = new THREE.Group(); lid.position.set(0, 0.02, -0.12); lid.rotation.x = -0.28; g.add(lid);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.012), dark); back.position.y = 0.12; lid.add(back);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(0.33, 0.21), glow); s.position.set(0, 0.12, 0.007); lid.add(s);
    scene.add(g); JB.pcs.push(new Vector3(x, 1.0, z));
  }
  if (R.office && R.office.pc) {   // im Büro steht der Bildschirm schon auf dem eigenen Schreibtisch: Startbild drauf
    const p = R.office.pc, s = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.32), glow); s.position.set(p.x - 0.33, 1.0, p.z); s.rotation.y = Math.PI / 2; scene.add(s);
    JB.pcs.push(p.clone());
  }
  for (const p of JB.pcs) hotspot(p.clone().setY(1.1), () => L('Job board (Palmera Jobs)', 'Auftragsbörse (Palmera Jobs)'), () => jbOpen());
}
// ---------- Auftragsbörse (Fenster) ----------
function jbUI() {
  if ($('jobs')) return;
  const d = document.createElement('div'); d.id = 'jobs'; d.className = 'hide';
  d.innerHTML = `<div class="jbWin"><div class="jbBar"><i></i><i></i><i></i><b>Palmera Jobs</b><span id="jbSub"></span><button id="jbX">✕</button></div><div id="jbList"></div><small id="jbFoot"></small></div>`;
  document.body.appendChild(d);
  $('jbX').onclick = () => jbClose();
  d.addEventListener('click', e => { const b = e.target.closest('[data-jb]'); if (b) { sfx.ui('confirm'); jbAccept(+b.dataset.jb); } });
}
function jbOpen() {
  if (mode !== 'play') return;
  if (mission) { sfx.ui('error'); toast(L('Finish your current mission first.', 'Erst die laufende Aufgabe beenden.')); return; }
  jbUI();
  if (!JB.offers.length || TOD.abs > JB.until || TOD.abs < JB.until - 200) jbMakeOffers();
  mode = 'jobs'; JB.open = true; keys.clear(); dropCrate();
  $('hud').classList.add('hide'); $('jobs').classList.remove('hide');
  if (document.pointerLockElement) document.exitPointerLock();
  jbRender(); sfx.ui('select');
}
function jbClose() {
  if (!JB.open) return;
  JB.open = false; $('jobs').classList.add('hide'); $('hud').classList.remove('hide');
  if (mode === 'jobs') { mode = 'play'; lockPointer(); canvas.focus(); }
}
function jbRender() {
  const me = jbFrom(), icon = { courier: '📦', car: '🚗', spy: '📷' };
  $('jbSub').textContent = L('Jobs in Palmera Bay', 'Aufträge in Palmera Bay');
  $('jbList').innerHTML = JB.offers.map((o, i) => {
    let t = '', d = '', where = '';
    if (o.type === 'courier') {
      t = (o.express ? L('EXPRESS courier run', 'EXPRESS-Kurierfahrt') : L('Courier run', 'Kurierfahrt'));
      d = L(`Pick up ${o.cargo} at ${o.a[0]} and deliver it to ${o.b[0]}.`, `Hol ${o.cargo} bei ${o.a[0]} ab und bring es zu ${o.b[0]}.`);
      where = `${fmtDist(o.a[1].distanceTo(me))} → ${fmtDist(o.a[1].distanceTo(o.b[1]))}`;
    } else if (o.type === 'car') {
      t = L(`Vehicle transfer: ${o.title}`, `Fahrzeugüberführung: ${o.title}`);
      d = `${o.why} ` + L(`Car waiting near ${o.a[0]}, deliver it to ${o.b[0]}.`, `Wagen steht bei ${o.a[0]}, abliefern bei ${o.b[0]}.`);
      where = `${fmtDist(o.ca.car.distanceTo(me))} → ${fmtDist(o.ca.car.distanceTo(o.cb.car))}`;
    } else {
      t = L('Detective job for Coral Insurance', 'Detektiv-Auftrag der Coral-Versicherung');
      d = L(`${o.name} is on sick leave with a “bad back”. A tip says: ${o.spot[0]}, ${o.spot[2]}. Take a photo of it – without being seen.`,
        `${o.name} ist mit „Rückenleiden“ krankgeschrieben. Laut Hinweis ${o.spot[0]}, ${o.spot[2]}. Mach ein Foto davon – ohne gesehen zu werden.`);
      where = fmtDist(o.spot[1].distanceTo(me));
    }
    return `<div class="jbJob"><div class="jbIco">${icon[o.type]}</div><div class="jbTxt"><b>${esc(t)}</b><span>${esc(d)}</span><em>${esc(where)} · ${L('time', 'Zeit')} ${fmtTime(o.time)}</em></div><button class="jbGo" data-jb="${i}"><b>${fmt$(o.pay)}</b><span>${esc(L('Accept', 'Annehmen'))}</span></button></div>`;
  }).join('');
  const left = Math.max(1, Math.round(JB.until - TOD.abs));
  $('jbFoot').textContent = L(`New jobs in about ${left} game minutes · done so far: ${state.jobsDone || 0} jobs, ${fmt$(state.jobsEarned || 0)}`, `Neue Aufträge in etwa ${left} Spielminuten · bisher erledigt: ${state.jobsDone || 0} Aufträge, ${fmt$(state.jobsEarned || 0)}`);
}
function jbAccept(i) {
  const o = JB.offers[i]; if (!o) return;
  JB.offers.splice(i, 1); jbClose();
  const m = jbMission(o);
  const go = () => { m.cp = { pos: player.body.pos.clone().setY(Math.max(0.15, player.body.pos.y - 0.9)), yaw: player.yaw }; startMission(m); };
  if (HOME.in) leaveHome(go); else go();
}
// ---------- Aufträge als Aufgaben ----------
function jbMission(o) {
  const base = { id: 'job', job: true, side: false, reward: o.pay, time: o.time };
  if (o.type === 'courier') return Object.assign(base, {
    title: [o.express ? 'Express courier run' : 'Courier run', o.express ? 'Express-Kurierfahrt' : 'Kurierfahrt'], sub: [o.cargo, o.cargo],
    setup() { mstate.ph = 'pick'; },
    update() {
      const b = player.body.pos;
      if (mstate.ph === 'pick') {
        if (Math.hypot(b.x - o.a[1].x, b.z - o.a[1].z) < 2.2 && Math.abs(b.y - o.a[1].y) < 3) { mstate.ph = 'drop'; sfx.pick(); toast(L(`Picked up ${o.cargo}. Off to ${o.b[0]}!`, `${o.cargo} abgeholt. Ab zu ${o.b[0]}!`)); }
        jbMark(o.a[1]);
        return { text: L(`Pick up <em>${esc(o.cargo)}</em> at <em>${esc(o.a[0])}</em>.`, `Hol <em>${esc(o.cargo)}</em> bei <em>${esc(o.a[0])}</em> ab.`), goal: o.a[1], reach: null, pinA: true };
      }
      jbMark(null);
      return { text: L(`Deliver it to <em>${esc(o.b[0])}</em>.`, `Bring es zu <em>${esc(o.b[0])}</em>.`) + (o.fragile ? L(' Careful, fragile!', ' Vorsicht, zerbrechlich!') : ''), goal: o.b[1], reach: o.b[1].clone().setY(o.b[1].y) };
    },
    pins() { return [{ p: mstate.ph === 'pick' ? o.a[1] : o.b[1], kind: 'goal', col: '#ffc93a' }]; },
    cleanup() { jbMark(null); }
  });
  if (o.type === 'car') return Object.assign(base, {
    title: [`Vehicle transfer`, `Fahrzeugüberführung`], sub: [o.title, o.title],
    setup() {
      const c = carObj(o.kind, o.col, o.ca.car, o.ca.yaw); c.own = true; mstate.car = c; JB.cars.push(c);
      c.spot = { enabled: true, pos: new Vector3(c.pos.x, 1.1, c.pos.z), label: () => L('Get in (transfer)', 'Einsteigen (Überführung)'), onUse: () => enterOwnCar(c), btnMat: { emissive: new Color() } };
      switches.push(c.spot); mstate.ph = 'car';
    },
    update() {
      const c = mstate.car, b = player.body.pos, v = Math.hypot(player.body.vel.x, player.body.vel.z);
      if (player.car === c) {
        const d = Math.hypot(c.pos.x - o.cb.car.x, c.pos.z - o.cb.car.z);
        if (d < 7 && v < 2.5) { c.speed = 0; player.body.vel.set(0, 0, 0); exitOwnCar(); return { done: true }; }
        jbMark(new Vector3(o.cb.car.x, 0.15, o.cb.car.z));
        return { text: L(`Drive the car to <em>${esc(o.b[0])}</em> and stop at the marker.`, `Fahr den Wagen zu <em>${esc(o.b[0])}</em> und halte an der Markierung.`), goal: o.cb.car };
      }
      jbMark(null);
      return { text: L(`The car is waiting near <em>${esc(o.a[0])}</em>. Get in with ${K('use')}.`, `Der Wagen steht bei <em>${esc(o.a[0])}</em>. Einsteigen mit ${K('use')}.`), goal: c.pos };
    },
    pins() { const c = mstate.car; return [{ p: player.car === c ? o.cb.car : c ? c.pos : o.ca.car, kind: 'goal', col: '#ffc93a' }]; },
    cleanup() { jbMark(null); const c = mstate.car; if (c && player.car === c) { c.speed = 0; player.body.vel.set(0, 0, 0); exitOwnCar(); } if (c && c.spot) c.spot.enabled = false; }
  });
  return Object.assign(base, {   // Detektiv
    title: ['Detective job', 'Detektiv-Auftrag'], sub: [o.name, o.name],
    setup() {
      const p = o.spot[1];
      JB.npc && npcRemove(JB.npc);
      JB.npc = spawnNPC(o.model, { x: p.x, z: p.z, yaw: Math.random() * 6.28, anim: 'idle', name: o.name, home: 0 });
      mstate.next = 3; mstate.seen = false;
    },
    update(dt) {
      const n = JB.npc, b = player.body.pos;
      if (!n) return { fail: L('The person is gone.', 'Die Person ist weg.') };
      // macht abwechselnd Pause und ist „aktiv“ (genau dann zählt ein Foto)
      if (!n.react && (mstate.next -= dt) <= 0) { npcReact(n, { anim: 'cheer', t: 3.8, voice: false }); mstate.next = 5 + Math.random() * 4; }
      const d = Math.hypot(b.x - n.x, b.z - n.z);
      if (mstate.ok) return { done: true };
      if (d < 6.5 && !player.car) { npcReact(n, { anim: 'talk', line: L('Hey! Are you taking pictures of me?!', 'Hey! Fotografieren Sie mich etwa?!'), look: new Vector3(b.x, b.y + 0.7, b.z), t: 3, face: true }); return { fail: L(`${o.name} spotted you – the photos are worthless now.`, `${o.name} hat dich bemerkt – die Fotos sind jetzt wertlos.`) }; }
      return { text: L(`Photograph <em>${esc(o.name)}</em> ${esc(o.spot[0])}, ${esc(o.spot[2])} – phone camera (${K('photo')}), zoom with the mouse wheel. Keep your distance!`,
        `Fotografiere <em>${esc(o.name)}</em> ${esc(o.spot[0])} ${esc(o.spot[2])} – Handy-Kamera (${K('photo')}), Zoom mit dem Mausrad. Abstand halten!`), goal: new Vector3(n.x, 0.15, n.z) };
    },
    onPhoto() {
      const n = JB.npc; if (!n) return;
      const t = new Vector3(n.x, (n.g.position.y || 0) + 1.3, n.z), cp = camera.position, d = t.distanceTo(cp);
      const dir = new Vector3(); camera.getWorldDirection(dir); const to = t.clone().sub(cp).normalize();
      const ang = Math.acos(clamp(dir.dot(to), -1, 1)), lim = THREE.MathUtils.degToRad(camera.fov) * 0.33;
      const h = raycast(cp.clone(), to, d - 0.6, { shot: true });
      if (ang > lim) { toast(L(`${o.name} isn't really in the picture.`, `${o.name} ist nicht richtig im Bild.`)); return; }
      if (h) { toast(L('Something is in the way.', 'Da ist etwas im Weg.')); return; }
      if (d > 55) { toast(L('Too far away – you can\'t recognise anyone. Zoom in or get a bit closer.', 'Zu weit weg – man erkennt niemanden. Zoom ran oder geh etwas näher.')); return; }
      if (!(n.react && n.react.anim === 'cheer')) { toast(L('On this photo they are just standing there – that proves nothing. Wait until they move.', 'Auf dem Foto steht die Person nur herum – das beweist nichts. Warte, bis sie sich bewegt.')); return; }
      mstate.ok = true; toast(L('Got it! The insurance will be pleased.', 'Erwischt! Die Versicherung wird sich freuen.'));
    },
    pins() { const n = JB.npc; return n ? [{ p: new Vector3(n.x, 0.15, n.z), kind: 'camera', col: '#ffc93a' }] : []; },
    cleanup() { const n = JB.npc; JB.npc = null; if (n) setTimeout(() => npcRemove(n), 4000); }
  });
}
// abgelieferte Wagen verschwinden, sobald man weg ist
function updateJobs(dt) {
  if (JB.mk && JB.mk.visible && JB.mk.userData.arrow) JB.mk.userData.arrow.rotation.y += dt * 2;
  for (let k = JB.cars.length - 1; k >= 0; k--) {
    const c = JB.cars[k]; if (player.car === c || (mission && mission.job && mstate.car === c)) continue;
    if (player.body.pos.distanceTo(c.pos) > 45) { carObjRemove(c); JB.cars.splice(k, 1); }
  }
}
