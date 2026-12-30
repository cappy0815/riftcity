// ===================================================================
// Teil P4: Hafen – Yachten an der Kaimauer, Ausflugsfähre „Palmera Express“ (legt regelmäßig an Pier B an)
// und die Aufgabe „Undercover“ (Hanne/Krabbe): Krabbe merkt sich die Figur, man muss eine andere schicken
// ===================================================================
const HB = { t: 0, ferry: null, docked: false };
const HB_KRABBE = new Vector3(-9, 1.0, 185.5), HB_PARCEL = new Vector3(15.3, 1.0, 201.6), HB_DOCK = new Vector3(25.4, 0, 188);
const HB_P0 = new Vector3(34, 0, 330), HB_P1 = new Vector3(30, 0, 240);
function hbCurve(t, out) {   // Anfahrt als Bézierkurve: aus dem Süden zur Ostseite von Pier B
  const a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t;
  return out.set(a * HB_P0.x + b * HB_P1.x + c * HB_DOCK.x, 0, a * HB_P0.z + b * HB_P1.z + c * HB_DOCK.z);
}
function hbYaw(t) {
  const dx = 2 * (1 - t) * (HB_P1.x - HB_P0.x) + 2 * t * (HB_DOCK.x - HB_P1.x), dz = 2 * (1 - t) * (HB_P1.z - HB_P0.z) + 2 * t * (HB_DOCK.z - HB_P1.z);
  return Math.atan2(dx, dz);
}
function makeFerry() {
  const g = new THREE.Group(), L = 15, B = 4.8;
  const sh = new THREE.Shape();   // Grundriss, Bug zeigt nach +z
  sh.moveTo(-B / 2, -L / 2); sh.lineTo(B / 2, -L / 2); sh.lineTo(B / 2, L / 2 - 4.5);
  sh.quadraticCurveTo(B / 2, L / 2 - 1, 0, L / 2); sh.quadraticCurveTo(-B / 2, L / 2 - 1, -B / 2, L / 2 - 4.5); sh.closePath();
  const deck = (y0, h, col, sc = 1) => {
    const geo = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 10 });
    geo.rotateX(Math.PI / 2); geo.translate(0, y0 + h, 0); geo.scale(sc, 1, sc);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, roughness: 0.45, metalness: 0.1 })); g.add(m); return m;
  };
  deck(-1.2, 1.35, '#13294b'); deck(0.15, 0.35, '#f4f4f0'); deck(0.5, 0.08, '#2bb3c0');   // Rumpf, weiße Bordwand, Zierstreifen
  deck(0.58, 0.06, '#c9b28a');   // Deck
  const box = (w, h, d, x, y, z, col, op = {}) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial(Object.assign({ color: col, roughness: 0.4 }, op))); m.position.set(x, y, z); g.add(m); return m; };
  box(B - 1.0, 1.9, 7.5, 0, 1.6, -1.5, '#f6f6f2');                                     // Salon
  box(B - 0.96, 0.75, 7.0, 0, 1.75, -1.5, '#1d2b38', { roughness: 0.1, metalness: 0.4 });   // Fensterband
  box(B - 1.4, 0.12, 8.3, 0, 2.62, -1.6, '#e9e9e4');                                    // Sonnendeck
  box(2.4, 1.1, 2.0, 0, 3.2, 0.9, '#f6f6f2'); box(2.42, 0.45, 1.6, 0, 3.35, 1.0, '#1d2b38', { roughness: 0.1, metalness: 0.4 });   // Brücke
  const fun = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 1.3, 12), new THREE.MeshStandardMaterial({ color: '#ffc83a', roughness: 0.5 })); fun.position.set(0, 3.3, -3.6); g.add(fun);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.2, 12), new THREE.MeshStandardMaterial({ color: '#13294b' })); top.position.set(0, 4.0, -3.6); g.add(top);
  const railM = new THREE.MeshStandardMaterial({ color: '#d8dde2', metalness: 0.6, roughness: 0.3 });
  for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 8.3, 6), railM); r.rotation.x = Math.PI / 2; r.position.set(s * (B / 2 - 0.75), 3.2, -1.6); g.add(r); }
  const sign = textTex('PALMERA EXPRESS', { w: 1024, h: 80, size: 70, color: '#13294b' });
  for (const s of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 0.42), new THREE.MeshBasicMaterial({ map: sign, transparent: true, toneMapped: false }));
    p.position.set(s * (B / 2 - 0.47), 2.34, -1.5); p.rotation.y = s * Math.PI / 2; g.add(p);
  }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}
function buildHarbor2() {
  // Yachten mit dem Heck zur Kaimauer, Festmacher an Pollern hinter dem Geländer
  const lineM = new THREE.MeshStandardMaterial({ color: '#e8e1cf', roughness: 0.9 });
  for (const [x, k, s] of [[-64, 1, 1], [-55, 3, 0.95], [-46, 0, 1.05], [30, 2, 0.9], [39, 1, 1]]) {
    const b = makeSailboat(k); b.scale.setScalar(s); b.position.set(x, WATER_Y + 0.02, 168.6 + 5 * s); scene.add(b);
    SP.boats.push({ b, ph: Math.random() * 6 });
    for (const dx of [-1, 1]) {
      const bx = x + dx * 1.4;
      addGeo('metal', new THREE.CylinderGeometry(0.13, 0.17, 0.42, 10), M4(bx, 0.36, 166.3), '#2b2f35');
      const a = new Vector3(bx, 0.52, 166.3), c = new Vector3(x + dx * 1.0 * s, WATER_Y + 0.02 + 1.0 * s, 168.8), d = c.clone().sub(a);
      const ln = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, d.length(), 5), lineM);
      ln.position.copy(a).addScaledVector(d, 0.5); ln.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), d.normalize()); scene.add(ln);
    }
  }
  HB.ferry = makeFerry(); HB.ferry.visible = false; scene.add(HB.ferry);
  // Paket hinter dem orangen Container (nur während „Undercover“ sichtbar)
  const pk = new THREE.Group(), card = new THREE.MeshStandardMaterial({ color: '#b78a55', roughness: 0.85 });
  const bx = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.42, 0.45), card); bx.position.y = 0.21; pk.add(bx);
  const tape = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.43, 0.08), new THREE.MeshStandardMaterial({ color: '#d7263d', roughness: 0.6 })); tape.position.y = 0.21; pk.add(tape);
  pk.position.copy(HB_PARCEL); pk.visible = false; scene.add(pk); HB.parcel = pk;
}
// Fähre: alle 210 s ein Umlauf – anfahren, 30 s am Pier, rückwärts ablegen, wenden, aufs Meer
const HB_CYCLE = 210;
const _hbP = new Vector3();
function hbHorn(pos) { playSnd('horn', { vol: 1, pos, ref: 35, rev: 0.6, rate: 0.5, vary: 0 }) || synth.honk(); }
function updateHarbor2(dt) {
  const F = HB.ferry; if (!F) return;
  const prev = HB.t; HB.t = (HB.t + dt) % HB_CYCLE; const t = HB.t, crossed = s => prev < s && t >= s;
  const ease = u => u * u * (3 - 2 * u);
  let u = null, yaw = 0;
  if (t < 45) { u = 1 - Math.pow(1 - t / 45, 2); }   // Anfahrt, zum Pier hin langsamer
  else if (t < 75) u = 1;
  else if (t < 95) { u = 1 - 0.4 * ease((t - 75) / 20); }
  else if (t < 103) { u = 0.6; yaw = Math.PI * ease((t - 95) / 8); }
  else if (t < 140) { u = 0.6 * (1 - Math.pow((t - 103) / 37, 1.4)); yaw = Math.PI; }
  F.visible = u !== null;
  if (u !== null) {
    hbCurve(u, _hbP); F.position.set(_hbP.x, WATER_Y + 0.6 + Math.sin(TOD.abs * 0.9) * 0.05, _hbP.z);
    F.rotation.set(Math.sin(TOD.abs * 0.7) * 0.012, hbYaw(Math.min(u, 0.999)) + yaw, Math.sin(TOD.abs * 0.5) * 0.02);
  }
  const near = player.body.pos.distanceTo(F.position) < 90;
  if (crossed(40)) { hbHorn(F.position); if (near) toast(L('The Palmera Express is docking at Pier B.', 'Die Palmera Express legt an Pier B an.')); }
  if (crossed(73)) hbHorn(F.position);
}

const HB_K = {   // Krabbes Sätze (stehen auch im Sprachkatalog, damit sie eine Stimme bekommen)
  burn: ["Hey, I saw you chatting with Hanne! Snooping around for her, huh? Get lost, there's nothing here.", "Hey, dich hab ich doch mit Hanne quatschen sehen! Schnüffelst für sie rum, was? Verzieh dich, hier gibt's nichts."],
  tell: ["New around here? Looking for work? There's a parcel behind the orange container. Take it to the boat tonight and keep your mouth shut.", "Neu hier? Suchst du Arbeit? Hinter dem orangen Container liegt ein Paket. Bring's heute Nacht zum Boot und halt die Klappe."],
  again: ['You again? I said get lost!', 'Du schon wieder? Ich hab gesagt, verzieh dich!'] };
NPC_SPOTS.still.push(
  [16, 163, Math.PI / 2, 'wait', 'Female_Adult_08', 'Hanne', 'spy'],                         // Kai vor dem Hafenbüro
  [HB_KRABBE.x, HB_KRABBE.z, 2.4, 'phone', 'Male_Adult_13', ['Crabby', 'Krabbe'], null, { gy: 1.0, hbSpy: true, lines: Object.values(HB_K) }]);   // Pier B, vor den Containern
Object.assign(SIDE_WHO, { spy: 'Hanne' });
Object.assign(SIDE_WHERE, { spy: ['quay in front of the harbor office', 'Kai vor dem Hafenbüro'] });

const HB_PIER_WAY = ['one portal <em>high up</em> on the bright quay wall of the harbor office, the other on the <em>floor panel</em> under the diving board of the yellow scaffold. Jump off the diving board into the floor portal',
  'ein Portal <em>hoch oben</em> auf die helle Kaimauer des Hafenbüros, das andere auf die <em>Bodenplatte</em> unter dem Sprungbrett am gelben Gerüst. Spring vom Sprungbrett ins Bodenportal'];
const HB_MISSIONS = [
  { id: 'spy', side: true, giver: 'spy', title: ['Undercover', 'Undercover'], sub: ['Who is stealing cargo from Pier B?', 'Wer klaut Ladung von Pier B?'], reward: 4000, replay: true,
    intro: ["Cargo keeps disappearing from Pier B. I bet Crabby is behind it, the guy hanging around the containers. Go over and have a look, but careful: he watches everyone who talks to me.",
      'Von Pier B verschwindet ständig Ladung. Ich wette, Krabbe steckt dahinter, der Typ, der bei den Containern rumhängt. Schau dich drüben mal um, aber Vorsicht: Er beobachtet jeden, der mit mir redet.'],
    hint: ['Crabby remembers faces. Once he has seen you, send another character: go home to your wardrobe (office, penthouse or villa) and pick someone else. With a new face he talks.',
      'Krabbe merkt sich Gesichter. Hat er dich einmal gesehen, schick eine andere Figur: Geh nach Hause an deinen Kleiderschrank (Büro, Penthouse oder Villa) und wähl jemand anderen. Einem neuen Gesicht erzählt er alles.'],
    thanks: ['That is our stolen cargo! Crabby will have some explaining to do. Great undercover work, here you go.', 'Das ist unsere geklaute Ladung! Krabbe hat einiges zu erklären. Starke Undercover-Arbeit, hier, bitte.'],
    steps: [['Talk to Hanne on the quay in front of the harbor office.', 'Sprich Hanne auf dem Kai vor dem Hafenbüro an.'],
      ['Get to Pier B: one portal high up on the quay wall of the harbor office, the other on the floor panel under the diving board of the yellow scaffold. Jump off the diving board into the floor portal.',
        'Komm auf Pier B: ein Portal hoch oben auf die Kaimauer des Hafenbüros, das andere auf die Bodenplatte unter dem Sprungbrett am gelben Gerüst. Spring vom Sprungbrett ins Bodenportal.'],
      ['Walk up to Crabby by the containers. He recognises you as Hanne\'s helper and sends you away.', 'Geh zu Krabbe bei den Containern. Er erkennt dich als Hannes Helfer und schickt dich weg.'],
      ['Switch character at the wardrobe at home (office, penthouse or villa): pick someone Crabby has not seen yet.', 'Wechsle die Figur am Kleiderschrank zu Hause (Büro, Penthouse oder Villa): Wähl jemanden, den Krabbe noch nicht gesehen hat.'],
      ['Go back to Crabby with the new character. He tells a stranger where the stolen goods are.', 'Geh mit der neuen Figur wieder zu Krabbe. Einem Fremden verrät er, wo die geklaute Ware liegt.'],
      ['Grab the parcel behind the orange container and bring it to Hanne. Way back: floor panel on the pier and the panel on the quay wall.', 'Hol das Paket hinter dem orangen Container und bring es Hanne. Rückweg: Bodenplatte auf dem Pier und die Platte an der Kaimauer.']],
    setup() { mstate.known = []; mstate.ph = 0; mstate.sayT = 0; HB.parcel.visible = false; HB.parcel.position.copy(HB_PARCEL); },
    update(dt) {
      const b = player.body.pos, K = npcs.find(n => n.hbSpy), me = state.char, known = mstate.known.includes(me);
      const onPier = b.z > 174 && b.y > 0.8, near = onPier && Math.hypot(b.x - HB_KRABBE.x, b.z - HB_KRABBE.z) < 4.5;
      mstate.sayT -= dt;
      if (mstate.ph <= 1 && near && (!known || mstate.sayT <= 0)) {   // neues Gesicht sofort, Wiederholungen höchstens alle 6 s
        mstate.sayT = 6;
        if (mstate.ph === 0) {
          mstate.known.push(me); mstate.ph = 1;
          if (K) npcSay(K, tx(HB_K.burn), 'force');
          showHelp(L(`<b>Crabby knows your face now.</b> Send someone he has not seen: go home to your <b>wardrobe</b> (office, penthouse or villa) and pick another character. Then come back to him.`,
            `<b>Krabbe kennt jetzt dein Gesicht.</b> Schick jemanden, den er nicht kennt: Geh nach Hause an deinen <b>Kleiderschrank</b> (Büro, Penthouse oder Villa) und wähl eine andere Figur. Dann komm wieder zu ihm.`), 12);
        } else if (!known) {
          mstate.known.push(me); mstate.ph = 2; HB.parcel.visible = true;
          if (K) npcSay(K, tx(HB_K.tell), 'force');
        } else if (K) npcSay(K, tx(HB_K.again), 'force');
      }
      if (mstate.ph === 0) {
        if (onPier) return { text: L('You are on Pier B. Walk over to <em>Crabby</em> by the containers.', 'Du bist auf Pier B. Geh zu <em>Krabbe</em> bei den Containern.'), goal: HB_KRABBE };
        return { text: L(`Get to <em>Pier B</em>: ${HB_PIER_WAY[0]}.`, `Komm auf <em>Pier B</em>: ${HB_PIER_WAY[1]}.`), goal: !onPanel(AREA.harborWallPanel) ? new Vector3(0, 0.15, 164) : AREA.scaffoldTop };
      }
      if (mstate.ph === 1) {
        if (known) return { text: L(`Crabby knows <b>${esc(charName(me))}</b>. Go home to your <em>wardrobe</em> (office, penthouse or villa) and pick another character.`, `Krabbe kennt <b>${esc(charName(me))}</b>. Geh nach Hause an deinen <em>Kleiderschrank</em> (Büro, Penthouse oder Villa) und wähl eine andere Figur.`) };
        if (onPier) return { text: L('New face! Crabby has never seen this one. Walk up to <em>Crabby</em>.', 'Neues Gesicht! Diese Figur hat Krabbe noch nie gesehen. Geh zu <em>Krabbe</em>.'), goal: HB_KRABBE };
        return { text: L(`New face! Go to <em>Crabby</em> on Pier B: ${HB_PIER_WAY[0]}.`, `Neues Gesicht! Geh zu <em>Krabbe</em> auf Pier B: ${HB_PIER_WAY[1]}.`), goal: !onPanel(AREA.harborWallPanel) ? new Vector3(0, 0.15, 164) : AREA.scaffoldTop };
      }
      if (mstate.ph === 2) {
        HB.parcel.rotation.y += dt;
        if (b.distanceTo(_hbP.copy(HB_PARCEL).setY(b.y)) < 1.2 && Math.abs(b.y - HB_PARCEL.y) < 1.3) { mstate.ph = 3; HB.parcel.visible = false; sfx.pick(); toast(L('Got the parcel!', 'Paket geschnappt!')); }
        else return { text: L('Crabby gave it away: grab the <em>parcel behind the orange container</em>.', 'Krabbe hat\'s verraten: Schnapp dir das <em>Paket hinter dem orangen Container</em>.'), goal: HB_PARCEL };
      }
      const h = giverPos('spy');
      if (Math.hypot(b.x - h.x, b.z - h.z) < 2.6 && b.z < 170) return { done: true };
      if (onPier) return { text: L('Bring the parcel to <em>Hanne</em>. Way back: one portal on the <em>floor panel on the pier</em>, the other on the <em>panel on the quay wall</em> (zoom helps).', 'Bring das Paket zu <em>Hanne</em>. Rückweg: ein Portal auf die <em>Bodenplatte auf dem Pier</em>, das andere auf die <em>Platte an der Kaimauer</em> (Zoom hilft).'), goal: AREA.pierBackPanel.min.clone().add(AREA.pierBackPanel.max).multiplyScalar(0.5) };
      return { text: L('Bring the parcel to <em>Hanne</em> in front of the harbor office.', 'Bring das Paket zu <em>Hanne</em> vor dem Hafenbüro.'), goal: h };
    },
    cleanup() { HB.parcel.visible = false; } }
];
for (const m of HB_MISSIONS) {
  const s = NPC_SPOTS.still.find(s => s[6] === m.giver);
  m.start = new Vector3(s[0], 0.15, s[1]); m.cp = { pos: new Vector3(s[0] - Math.sin(s[2]) * 1.5, 0.15, s[1] - Math.cos(s[2]) * 1.5), yaw: s[2] };
  SIDE_MISSIONS.push(m); MISSIONS.push(m);
}
