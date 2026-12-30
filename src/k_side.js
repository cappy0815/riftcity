// ===================================================================
// Teil K: Nebenaufgaben von Passanten, Fotomodus und Fotoalbum
// ===================================================================
const giverPos = id => { const n = npcs.find(n => n.giver === id); return n ? new Vector3(n.x, 0.15, n.z) : new Vector3(); };
const SIDE = {};   // Requisiten der Nebenaufgaben

// ---------- Fotosafari: vier Motive für Kenji ----------
const FOTO_SPOTS = [
  { id: 'tor', name: ['The Palmera Bay Gate', 'Das Palmera-Bay-Tor'], pos: new Vector3(-12, 0.15, 8), target: new Vector3(-10.5, 6, -24.5), hint: ['the <em>Palmera Bay Gate</em> from the plaza', 'vom Platz aus aufs <em>Palmera-Bay-Tor</em>'] },
  { id: 'hotel', name: ['View from the hotel roof', 'Blick vom Hoteldach'], pos: new Vector3(-6, 12, -53), target: new Vector3(0, 2, 0), hint: ['the plaza from the <em>hotel roof</em>', 'vom <em>Hoteldach</em> runter auf den Platz'] },
  { id: 'hafen', name: ['The harbor', 'Der Hafen'], pos: new Vector3(2, 0.15, 164), target: new Vector3(8, 2, 186), hint: ['the <em>pier</em> from the harbor shore', 'vom Ufer am Hafen auf den <em>Pier</em>'] },
  { id: 'sender', name: ['The RIFT FM building', 'Die RIFT-FM-Zentrale'], pos: new Vector3(18, 0.15, 4), target: new Vector3(37, 5, 0), hint: ['from the east edge of the plaza, across the street onto the <em>RIFT FM broadcast center</em>', 'vom Ostrand des Platzes über die Straße auf die <em>RIFT-FM-Sendezentrale</em>'] }
];
// ---------- Mixtape: drei Kassetten für DJ Ray ----------
const TAPES = [new Vector3(-69.5, 5.45, -10.5), new Vector3(-29.5, 17.95, 154.5), new Vector3(-66, 0.5, 44)];
// ---------- Strandlauf: Ringe am Oststrand, zwischen Sonnenschirmen, Leuchtturm und Strandbar ----------
// (Burger Bro's am Strand steht bei x 92–108, z 151–163: die Runde führt hinten am Wasser daran vorbei)
const RUN_RINGS = [[118, 153], [132, 152], [142, 156], [140, 165], [124, 165.5], [111, 166], [96, 166.3], [80, 161], [66, 156], [78, 152.5], [88, 151.5]].map(([x, z]) => new Vector3(x, 1.5, z));
const RUN_GOLD = 22, RUN_SILVER = 28;
// ---------- Parkrunde: zehn Ringe am Rand des Parks (am Burger Bro's und am Teich vorbei) ----------
const PARK_RINGS = [[-62, 37.5], [-45, 35.8], [-36.2, 40.5], [-36.2, 55], [-50.5, 59], [-50.5, 77], [-63, 77.5], [-77, 75], [-77, 58], [-74, 40]].map(([x, z]) => new Vector3(x, 1.5, z));
const PARK_GOLD = 23, PARK_SILVER = 29;
const hideKids = () => npcs.filter(n => n.hideK);
// Strandputz: Müll am Strand, Tonne neben Nele
const LITTER_SPOTS = [[66, 160], [74.5, 149.6], [88, 163.4], [112.5, 163], [135.2, 158.5], [142, 151.6]], LITTER_BIN = { x: 137.7, z: 147.3 };
function litterMesh(i) {
  const g = new THREE.Group(), k = i % 3;
  if (k === 0) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.26, 10), new THREE.MeshStandardMaterial({ color: '#2f7a3c', roughness: 0.15, transparent: true, opacity: 0.85 })); m.rotation.z = Math.PI / 2; m.position.y = 0.05; g.add(m); }
  else if (k === 1) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.12, 12), new THREE.MeshStandardMaterial({ color: '#d33a2c', metalness: 0.6, roughness: 0.35 })); m.rotation.x = Math.PI / 2; m.position.y = 0.035; g.add(m); }
  else { const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshStandardMaterial({ color: '#f1f1ee', roughness: 0.6 })); m.scale.set(1.2, 0.45, 0.9); m.position.y = 0.06; g.add(m); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}
function buildLitterBin() {
  const { x, z } = LITTER_BIN; addGeo('plain', new THREE.CylinderGeometry(0.32, 0.28, 0.9, 16), M4(x, 0.6, z), '#2f8a4c'); addGeo('plain', new THREE.CylinderGeometry(0.34, 0.34, 0.06, 16), M4(x, 1.07, z), '#246b3b');
  addBox(x - 0.32, 0.15, z - 0.32, x + 0.32, 1.1, z + 0.32, null, { visible: false });
}
// Die alten Ringplätze rund um den Platz bleiben frei von Parkautos (sonst stünden plötzlich Autos auf den Wegen zum Hotel)
const PLAZA_KEEP = [[28, 10], [28, -28], [0, -28], [-28, -28], [-28, 28], [0, 28], [19, 6]].map(([x, z]) => new Vector3(x, 1.5, z));   // Ideallinie mit Dauersprint: gut 16 s
// ---------- Gartenzwerge im Park (der fünfte steht auf einem Relais-Dach, Ort erst zur Laufzeit) ----------
const GNOMES = [new Vector3(-73, 0.15, 74.5), new Vector3(-48.2, 0.42, 46.27), new Vector3(-63.9, 0.3, 69.8), new Vector3(-38, 0.15, 36), null];
// ---------- Eis für den Strand: Ausgabe an der Strandbar ----------
const ICE_SHOP = new Vector3(72.6, 0.15, 151.2);
// ---------- Drohne: auf dem Hoteldach gelandet ----------
const DRONE_POS = new Vector3(-5, 12.3, -50.6);

function buildSideProps() {
  // Ghettoblaster neben DJ Ray
  const dj = NPC_SPOTS.still.find(s => s[6] === 'tapes');
  const bb = new THREE.Group(), body = new THREE.MeshPhysicalMaterial({ color: '#c9ccd2', metalness: 0.7, roughness: 0.3 }), blk = new THREE.MeshStandardMaterial({ color: '#16171a', roughness: 0.6 });
  const box = new THREE.Mesh(roundedBoxGeo(0.62, 0.34, 0.16, 0.03, 2), body); bb.add(box);
  for (const sx of [-0.19, 0.19]) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 24), blk); sp.rotation.x = Math.PI / 2; sp.position.set(sx, -0.02, 0.08); bb.add(sp); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.025, 16), body); c.rotation.x = Math.PI / 2; c.position.set(sx, -0.02, 0.085); bb.add(c); }
  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.02), blk); deck.position.set(0, 0.04, 0.08); bb.add(deck);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.012, 6, 20, Math.PI), body); handle.position.y = 0.17; bb.add(handle);
  bb.position.set(dj[0] + 0.9, 0.32, dj[1] - 0.4); bb.rotation.y = dj[2]; bb.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(bb); SIDE.boombox = bb;
  // Kassetten
  const tapeMat = new THREE.MeshStandardMaterial({ color: '#ff3fb4', roughness: 0.45, emissive: '#5a0a3a', emissiveIntensity: 0.6 }), label = new THREE.MeshStandardMaterial({ color: '#fff4d6', roughness: 0.8 });
  SIDE.tapes = TAPES.map(p => {
    const g = new THREE.Group(); const t = new THREE.Mesh(roundedBoxGeo(0.34, 0.22, 0.05, 0.015, 2), tapeMat); g.add(t);
    const l = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.09), label); l.position.set(0, 0.035, 0.026); g.add(l);
    for (const sx of [-0.07, 0.07]) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.054, 12), blk); h.rotation.x = Math.PI / 2; h.position.set(sx, -0.02, 0); g.add(h); }
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: '#ff4fd8', blending: THREE.AdditiveBlending, depthWrite: false })); glow.scale.set(1.2, 1.2, 1); g.add(glow);
    g.position.copy(p); g.visible = false; scene.add(g); return g;
  });
  // Ringe für den Stadtlauf
  const ringMat = new THREE.MeshBasicMaterial({ color: '#ffcf3a', transparent: true, opacity: 0.9, toneMapped: false }), nextMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.35, toneMapped: false });
  SIDE.ringMat = ringMat; SIDE.nextMat = nextMat;
  SIDE.prRings = PARK_RINGS.map((p, i) => {
    const r = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.09, 10, 48), ringMat);
    r.position.copy(p); r.lookAt(PARK_RINGS[Math.min(i + 1, PARK_RINGS.length - 1)]); if (i === PARK_RINGS.length - 1) r.lookAt(PARK_RINGS[0]);
    r.visible = false; scene.add(r); return r;
  });
  SIDE.rings = RUN_RINGS.map((p, i) => {
    const r = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.09, 10, 48), ringMat);
    const nx = RUN_RINGS[(i + 1) % RUN_RINGS.length]; r.position.copy(p); r.lookAt(i + 1 < RUN_RINGS.length ? nx : RUN_RINGS[0]);
    r.visible = false; scene.add(r); return r;
  });
  // Drohne
  const dr = new THREE.Group(), dm = new THREE.MeshPhysicalMaterial({ color: '#f4f4f2', roughness: 0.3, clearcoat: 1 }), dk = new THREE.MeshStandardMaterial({ color: '#202226', roughness: 0.5 });
  dr.add(new THREE.Mesh(roundedBoxGeo(0.26, 0.08, 0.2, 0.03, 2), dm));
  SIDE.props = [];
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.02, 0.025), dk); arm.position.set(sx * 0.12, 0.02, sz * 0.1); arm.rotation.y = sx * sz * 0.7; dr.add(arm);
    const pr = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.004, 0.022), dk); pr.position.set(sx * 0.2, 0.05, sz * 0.16); dr.add(pr); SIDE.props.push(pr);
  }
  const cam = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), dk); cam.position.set(0, -0.05, -0.09); dr.add(cam);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), new THREE.MeshBasicMaterial({ color: '#ff3030', toneMapped: false })); led.position.set(0, 0.03, -0.1); dr.add(led);
  dr.position.copy(DRONE_POS); dr.visible = false; dr.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(dr); SIDE.drone = dr;
  // Fotomotive: Kamerasymbole
  SIDE.spots = FOTO_SPOTS.map(s => { const m = makeMarker('#7fdcff', 'F'); m.position.copy(s.pos); m.visible = false; return m; });
  // Liegestühle unter den Sonnenschirmen (Leute sitzen drauf) und Picknicktisch im Park
  for (const [x, z, yaw] of BEACH_CHAIRS) {
    const b = M4(x, 0, z, yaw), bx = Math.sin(yaw), bz = Math.cos(yaw);   // Rücklehne liegt hinter der Blickrichtung
    addGeo('wood', roundedBoxGeo(0.62, 0.06, 0.62, 0.02, 1), M4(x, 0.42, z, yaw), '#e9d8b4');
    addGeo('cloth', roundedBoxGeo(0.6, 0.04, 0.58, 0.02, 1), M4(x, 0.46, z, yaw), ['#ff7a6b', '#2fd6f0', '#ffc93c'][Math.abs(Math.round(x)) % 3]);
    addGeo('wood', roundedBoxGeo(0.62, 0.7, 0.05, 0.02, 1), M4(x + bx * 0.38, 0.75, z + bz * 0.38, yaw, 1, 1, 1, 0.35), '#e9d8b4');   // Lehne kippt nach hinten
    for (const [sx, sz] of [[-0.27, -0.25], [0.27, -0.25], [-0.27, 0.25], [0.27, 0.25]]) addGeo('wood', new THREE.CylinderGeometry(0.025, 0.025, 0.42, 6), new Matrix4().multiplyMatrices(b, M4(sx, 0.21, sz)), '#b98a5a');
    addGeo('cloth', new THREE.PlaneGeometry(0.8, 1.7).rotateX(-Math.PI / 2), M4(x - bz * 1.0, 0.16, z + bx * 1.0, yaw), ['#3a86ff', '#ff70a6', '#7dff6a'][Math.abs(Math.round(z)) % 3]);   // Handtuch daneben
  }
  { const [a, b] = PICNIC_SEATS, cx = (a[0] + b[0]) / 2, cz = a[1];
    addGeo('wood', roundedBoxGeo(1.0, 0.06, 1.9, 0.02, 1), M4(cx, 0.75, cz), '#b98a5a'); addBox(cx - 0.5, 0.15, cz - 0.95, cx + 0.5, 0.78, cz + 0.95, null, { visible: false });
    for (const sx of [-1, 1]) { addGeo('wood', roundedBoxGeo(0.34, 0.05, 1.9, 0.02, 1), M4(cx + sx * 1.6, 0.45, cz), '#a07448'); for (const sz of [-0.8, 0.8]) { addGeo('wood', new THREE.BoxGeometry(0.06, 0.6, 0.06), M4(cx + sx * 0.4, 0.45, cz + sz), '#8a6544'); addGeo('wood', new THREE.BoxGeometry(0.06, 0.3, 0.06), M4(cx + sx * 1.6, 0.3, cz + sz), '#8a6544'); } }
    addGeo('cloth', new THREE.PlaneGeometry(0.9, 0.9).rotateX(-Math.PI / 2), M4(cx, 0.785, cz + 0.3), '#ff4f5a');   // Decke mit Karomuster wäre schön, rot reicht
    addGeo('plain', new THREE.CylinderGeometry(0.16, 0.13, 0.22, 12), M4(cx, 0.89, cz - 0.5), '#c9a24a'); }
  // Gartenzwerge für Herrn Huber
  const gz = (col) => {
    const g = new THREE.Group(), skin = new THREE.MeshStandardMaterial({ color: '#f1c7a5', roughness: 0.7 });
    const m = (geo, c, x, y, z) => { const o = new THREE.Mesh(geo, c.isMaterial ? c : new THREE.MeshStandardMaterial({ color: c, roughness: 0.55 })); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
    m(new THREE.CylinderGeometry(0.1, 0.15, 0.26, 12), col, 0, 0.13, 0); m(new THREE.SphereGeometry(0.085, 12, 10), skin, 0, 0.33, 0);
    m(new THREE.ConeGeometry(0.075, 0.14, 12), '#f4f4f2', 0, 0.26, 0.05).rotation.x = Math.PI;   // Bart
    m(new THREE.ConeGeometry(0.095, 0.24, 12), '#d7263d', 0, 0.48, -0.01).rotation.x = -0.15;
    m(new THREE.SphereGeometry(0.02, 8, 6), '#e87a6b', 0, 0.33, 0.085);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: '#ffd23f', blending: THREE.AdditiveBlending, depthWrite: false })); glow.position.y = 0.3; glow.scale.set(1.3, 1.3, 1); g.add(glow);
    g.scale.setScalar(1.35); g.visible = false; scene.add(g); return g;
  };
  SIDE.gnomes = GNOMES.map((p, i) => { const g = gz(['#2f80ff', '#3dbb5a', '#8f5bd6', '#ff9a3d', '#2fd6f0'][i]); if (p) g.position.copy(p); return g; });
  // kleiner Stein im Teich (für einen der Zwerge)
  addGeo('concrete', new THREE.CylinderGeometry(0.55, 0.7, 0.3, 10), M4(-63.9, 0.15, 69.8), '#9a958c'); addBox(-64.4, 0.15, 69.3, -63.4, 0.3, 70.3, null, { visible: false });
  // Eis-Ausgabe an der Strandbar und das Eis in der Hand
  const ice = new THREE.Group(); { const c = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.18, 12), new THREE.MeshStandardMaterial({ color: '#d9a35b', roughness: 0.8 })); c.rotation.x = Math.PI; ice.add(c);
    for (const [y, col] of [[0.1, '#ffb3c6'], [0.17, '#fff2c9']]) { const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), new THREE.MeshStandardMaterial({ color: col, roughness: 0.6 })); s2.position.y = y; ice.add(s2); } }
  ice.visible = false; scene.add(ice); SIDE.ice = ice;
  SIDE.iceMarker = makeMarker('#ff8fc8', 'EIS'); SIDE.iceMarker.position.copy(ICE_SHOP); SIDE.iceMarker.visible = false;
  // Mias Ball (rot-weiß) und die Tüte Entenfutter
  { const cv = document.createElement('canvas'); cv.width = 128; cv.height = 64; const g = cv.getContext('2d'); for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? '#ffffff' : '#e8373c'; g.fillRect(k * 16, 0, 16, 64); }
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    SIDE.ball = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14), new THREE.MeshPhysicalMaterial({ map: tx, roughness: 0.4, clearcoat: 0.5 })); SIDE.ball.castShadow = true; SIDE.ball.visible = false; scene.add(SIDE.ball); }
  { const bag = new THREE.Group(), pm = new THREE.MeshStandardMaterial({ color: '#d8b46a', roughness: 0.95 });
    const b1 = new THREE.Mesh(roundedBoxGeo(0.16, 0.22, 0.08, 0.02, 2), pm); bag.add(b1);
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.08), new THREE.MeshBasicMaterial({ map: textTex('🦆', { w: 128, h: 96, size: 70 }), transparent: true })); lab.position.z = 0.041; bag.add(lab);
    bag.visible = false; scene.add(bag); SIDE.bag = bag; }
  SIDE.kioskMarker = makeMarker('#43e6ff', 'FIZZ'); SIDE.kioskMarker.position.copy(KIOSK_SPOT); SIDE.kioskMarker.visible = false;
  bench(-69, 74.4, 0);   // Bank am Ententeich (Oma Gerda)
}
const KIOSK_SPOT = new Vector3(16.5, 0.15, 20.6), DUCK_LURE = { p: null };
// Himmelsrichtung wie auf der Minikarte (Norden = -z, Osten = +x) als Text
function compassName(dx, dz) {
  const k = ((Math.round(Math.atan2(dx, -dz) / (Math.PI / 4)) % 8) + 8) % 8;
  return [['north', 'nördlich'], ['northeast', 'nordöstlich'], ['east', 'östlich'], ['southeast', 'südöstlich'], ['south', 'südlich'], ['southwest', 'südwestlich'], ['west', 'westlich'], ['northwest', 'nordwestlich']][k];
}
let _glow = null;
function glowTex() {
  if (_glow) return _glow;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(0.3, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return (_glow = new THREE.CanvasTexture(c));
}

// ---------- Nebenaufgaben (laufen über das normale Aufgabensystem) ----------
const SIDE_MISSIONS = [
  {
    id: 'foto', side: true, giver: 'foto', item: 'head:stroh', title: ['Photo Safari', 'Fotosafari'], sub: ['Four shots for Kenji', 'Vier Motive für Kenji'], reward: 2500,
    intro: ['Hey! I\'m Kenji, I\'m on vacation here. My battery is dead … Could you take four photos of Palmera Bay for me? Just use the photo mode.', 'Hey! Ich bin Kenji, ich mach Urlaub hier. Mein Akku ist leer … Kannst du mir vier Fotos von Palmera Bay machen? Einfach mit dem Fotomodus.'],
    hint: ['Not all the photos yet? The camera icons on the map show you the spots.', 'Noch nicht alle Fotos? Die Kamerasymbole auf der Karte zeigen dir die Stellen.'],
    thanks: ['These photos are awesome! Thanks again!', 'Die Fotos sind der Hammer! Danke nochmal!'],
    setup() { mstate.shots = []; SIDE.spots.forEach(m => m.visible = true); },
    update() {
      SIDE.spots.forEach((m, i) => { m.visible = !mstate.shots.includes(FOTO_SPOTS[i].id); m.userData.arrow.rotation.y += 0.03; });
      const left = FOTO_SPOTS.filter(s => !mstate.shots.includes(s.id));
      const k = giverPos('foto');
      if (!left.length) {
        if (player.body.pos.distanceTo(k.clone().setY(player.body.pos.y)) < 2.6) return { done: true };
        return { text: L('All four photos taken! Bring them to <em>Kenji</em> on the harbor promenade.', 'Alle vier Fotos im Kasten! Bring sie zu <em>Kenji</em> an der Hafenpromenade.'), goal: k };
      }
      const b = player.body.pos, s = left.slice().sort((a, c) => a.pos.distanceTo(b) - c.pos.distanceTo(b))[0];
      const near = b.distanceTo(s.pos) < 4;
      return { text: L(`Photos ${4 - left.length}/4. `, `Fotos ${4 - left.length}/4. `) + (near ? L(`You're there! Press ${K('photo')} and aim at ${tx(s.hint)}.`, `Du bist da! ${K('photo')} drücken und das Motiv anvisieren: ${tx(s.hint)}.`) : L(`Go to the <em>camera icon</em> and photograph ${tx(s.hint)}.`, `Geh zum <em>Kamerasymbol</em> und fotografiere ${tx(s.hint)}.`)), goal: s.pos };
    },
    pins() { return FOTO_SPOTS.filter(s => !mstate.shots.includes(s.id)).map(s => ({ p: s.pos, kind: 'camera', col: '#7fdcff' })); },
    cleanup() { SIDE.spots.forEach(m => m.visible = false); }
  },
  {
    id: 'tapes', side: true, giver: 'tapes', item: 'launcher:neon', title: ['Mixtape', 'Mixtape'], sub: ['DJ Ray\'s tapes', 'DJ Rays Kassetten'], reward: 3000,
    intro: ['Yo! DJ Ray here. My backpack burst open, and my three mixtapes are all over town. One on the construction site, one way up on the scaffold at the harbor, one in the park. Can you bring them back to me?', 'Yo! DJ Ray hier. Mein Rucksack ist aufgegangen, und meine drei Mixtapes sind überall in der Stadt. Eins auf der Baustelle, eins ganz oben auf dem Gerüst am Hafen, eins im Park. Bringst du sie mir?'],
    hint: ['The tapes glow pink. Construction site, harbor scaffold, park!', 'Die Kassetten leuchten pink. Baustelle, Hafengerüst, Park!'],
    thanks: ['Hear that? That\'s the Palmera sound! Thank you!', 'Hörst du das? Das ist Palmera-Sound! Danke dir!'],
    setup() { mstate.got = []; SIDE.tapes.forEach(t => t.visible = true); },
    update(dt) {
      SIDE.tapes.forEach((t, i) => { if (!mstate.got.includes(i)) { t.rotation.y += dt * 2; t.position.y = TAPES[i].y + Math.sin(performance.now() / 400 + i) * 0.08; if (player.body.pos.distanceTo(t.position) < 1.5) { mstate.got.push(i); t.visible = false; sfx.cassette(); burst(t.position, '#ff4fd8', 20, 3, 0.5); toast(L(`Tape ${mstate.got.length}/3 found`, `Kassette ${mstate.got.length}/3 gefunden`)); } } });
      const r = giverPos('tapes');
      if (mstate.got.length === 3) {
        if (player.body.pos.distanceTo(r.clone().setY(player.body.pos.y)) < 2.6) return { done: true };
        return { text: L('All three mixtapes! Off to <em>DJ Ray</em> in the park, at the playground.', 'Alle drei Mixtapes! Ab zu <em>DJ Ray</em> in den Park, am Spielplatz.'), goal: r };
      }
      const b = player.body.pos, left = TAPES.map((p, i) => [p, i]).filter(([, i]) => !mstate.got.includes(i)).sort((a, c) => a[0].distanceTo(b) - c[0].distanceTo(b));
      const names = [L('on the <em>construction site</em> (concrete platform)', 'auf der <em>Baustelle</em> (Betonplattform)'), L('way up on the <em>harbor scaffold</em>', 'ganz oben auf dem <em>Hafengerüst</em>'), L('in the <em>park</em>', 'im <em>Park</em>')];
      return { text: L(`Tapes ${mstate.got.length}/3. The next one is ${names[left[0][1]]}.`, `Kassetten ${mstate.got.length}/3. Die nächste liegt ${names[left[0][1]]}.`), goal: left[0][0] };
    },
    pins() { return TAPES.filter((p, i) => !mstate.got.includes(i)).map(p => ({ p, kind: 'tape', col: '#ff4fd8' })); },
    cleanup() { SIDE.tapes.forEach(t => t.visible = false); },
    after() { if (!radio.on) radioToggle(); else radioNext(); setTimeout(() => sfx.cheer(giverPos('tapes'), 0.7), 400); }
  },
  {
    id: 'run', side: true, giver: 'run', item: 'launcher:chrom', title: ['Beach Run', 'Strandlauf'], sub: ['Eleven rings along the beach', 'Elf Ringe am Strand'], reward: 1500, time: 75, replay: true,
    intro: [`Hi, I'm Mo! Every evening I run along the beach: past the lighthouse, down to the water and back to the beach bar. Can you make it through the eleven rings in under ${RUN_GOLD} seconds? Then there's something golden for you!`, `Hi, ich bin Mo! Ich lauf jeden Abend am Strand entlang: am Leuchtturm vorbei, runter ans Wasser und zurück zur Strandbar. Schaffst du die elf Ringe in unter ${RUN_GOLD} Sekunden? Dann gibt's was Goldenes!`],
    hint: ['Always head for the glowing ring, the white one shows where it goes next. And sprint!', 'Immer zum leuchtenden Ring, der weiße zeigt dir, wo es danach hingeht. Und sprinten!'],
    thanks: ['Great run! If you like, talk to me and we\'ll run again.', 'Starker Lauf! Wenn du willst, sprich mich an, dann laufen wir nochmal.'],
    setup() { mstate.ring = 0; mstate.go = 0; SIDE.rings.forEach(r => r.visible = false); showRings(0); },
    update(dt) {
      const i = mstate.ring;
      if (i >= RUN_RINGS.length) return { done: true };
      const r = RUN_RINGS[i], b = player.body.pos;
      if (b.distanceTo(r) < 1.9) {
        mstate.ring++; sfx.ui('confirm'); burst(r, '#ffcf3a', 18, 3, 0.4);
        if (mstate.ring >= RUN_RINGS.length) {
          const secs = (performance.now() - mstate.t0) / 1000; mstate.secs = secs;
          const medal = secs < RUN_GOLD ? 'GOLD' : secs < RUN_SILVER ? L('SILVER', 'SILBER') : 'BRONZE';
          setTimeout(() => showBanner(`${medal}!`, L(`Beach Run in ${secs.toFixed(1)} s`, `Strandlauf in ${secs.toFixed(1)} s`), 4), 4200);
          if (medal === 'GOLD') unlockItem('launcher:gold', 6000);
          return { done: true };
        }
        showRings(mstate.ring);
      }
      const secs = (performance.now() - mstate.t0) / 1000;
      return { text: L(`Ring <em>${i + 1}/${RUN_RINGS.length}</em> · ${secs.toFixed(1)} s · gold under ${RUN_GOLD} s, silver under ${RUN_SILVER} s · ${K('sprint')} sprint`, `Ring <em>${i + 1}/${RUN_RINGS.length}</em> · ${secs.toFixed(1)} s · Gold unter ${RUN_GOLD} s, Silber unter ${RUN_SILVER} s · ${K('sprint')} sprinten`), goal: r };
    },
    pins() { return RUN_RINGS.map((p, i) => [p, i]).filter(([, i]) => i >= mstate.ring).slice(0, 3).map(([p, i]) => ({ p, kind: 'ring', col: i === mstate.ring ? '#ffcf3a' : '#ffffff', label: String(i + 1) })); },
    cleanup() { SIDE.rings.forEach(r => r.visible = false); }
  },
  {
    id: 'parkrun', side: true, giver: 'parkrun', title: ['Park Lap', 'Parkrunde'], sub: ['Ten rings around the park', 'Zehn Ringe rund um den Park'], reward: 1200, time: 70, replay: true,
    intro: [`Hi, I'm Kim! I do my lap around the park every day: past the Burger Bro's, along the duck pond and back here. My record is ${PARK_GOLD} seconds. Do you think you can beat it?`, `Hi, ich bin Kim! Ich lauf jeden Tag meine Runde um den Park: am Burger Bro's vorbei, am Ententeich entlang und wieder hierher. Mein Rekord sind ${PARK_GOLD} Sekunden. Schaffst du das?`],
    hint: ['Glowing ring first, the white one is next. Sprint the whole way and cut the corners.', 'Erst der leuchtende Ring, der weiße kommt danach. Durchsprinten und die Kurven schneiden.'],
    thanks: ['Not bad at all! Talk to me if you want a rematch.', 'Gar nicht schlecht! Sprich mich an, wenn du eine Revanche willst.'],
    setup() { mstate.ring = 0; SIDE.prRings.forEach(r => r.visible = false); showRingSet(SIDE.prRings, 0); },
    update(dt) {
      const i = mstate.ring;
      if (i >= PARK_RINGS.length) return { done: true };
      const r = PARK_RINGS[i], b = player.body.pos;
      if (b.distanceTo(r) < 1.9) {
        mstate.ring++; sfx.ui('confirm'); burst(r, '#ffcf3a', 18, 3, 0.4);
        if (mstate.ring >= PARK_RINGS.length) {
          const secs = (performance.now() - mstate.t0) / 1000, medal = secs < PARK_GOLD ? 'GOLD' : secs < PARK_SILVER ? L('SILVER', 'SILBER') : 'BRONZE';
          setTimeout(() => showBanner(`${medal}!`, L(`Park lap in ${secs.toFixed(1)} s`, `Parkrunde in ${secs.toFixed(1)} s`), 4), 4200);
          return { done: true };
        }
        showRingSet(SIDE.prRings, mstate.ring);
      }
      const secs = (performance.now() - mstate.t0) / 1000;
      return { text: L(`Ring <em>${i + 1}/${PARK_RINGS.length}</em> · ${secs.toFixed(1)} s · Kim's record ${PARK_GOLD} s · ${K('sprint')} sprint`, `Ring <em>${i + 1}/${PARK_RINGS.length}</em> · ${secs.toFixed(1)} s · Kims Rekord ${PARK_GOLD} s · ${K('sprint')} sprinten`) };
    },
    pins() { return PARK_RINGS.map((p, i) => [p, i]).filter(([, i]) => i >= mstate.ring).slice(0, 3).map(([p, i]) => ({ p, kind: 'ring', col: i === mstate.ring ? '#ffcf3a' : '#ffffff', label: String(i + 1) })); },
    cleanup() { SIDE.prRings.forEach(r => r.visible = false); }
  },
  {
    id: 'hide', side: true, giver: 'hide', title: ['Hide and Seek', 'Verstecken'], sub: ['Find three kids in the park', 'Drei Kinder im Park finden'], reward: 800, time: 120, replay: true,
    intro: ['We\'re playing hide and seek, but I can never find Lotta, Paul and Ella! They\'re hiding somewhere in the park. Will you help me? But no peeking on the map!', 'Wir spielen Verstecken, aber ich finde Lotta, Paul und Ella nie! Die haben sich irgendwo im Park versteckt. Hilfst du mir? Aber nicht auf der Karte schummeln!'],
    hint: ['Look behind buildings, in the reeds and in the corners of the park. The text tells you if you\'re hot or cold.', 'Schau hinter Häusern, im Schilf und in den Ecken vom Park. Der Text sagt dir, ob es heiß oder kalt ist.'],
    thanks: ['You found them all! Next time I\'ll hide and you count.', 'Du hast alle gefunden! Nächstes Mal versteck ich mich und du zählst.'],
    setup() { mstate.found = 0; for (const n of hideKids()) { n.hid = false; n.found = false; } },
    update(dt) {
      const b = player.body.pos; let best = 1e9;
      for (const n of hideKids()) {
        if (n.found) continue;
        const d = Math.hypot(n.x - b.x, n.z - b.z);
        if (d < 2.2) {
          n.found = true; mstate.found++; sfx.ui('confirm'); burst(new Vector3(n.x, 1.0, n.z), '#ffcf3a', 14, 2.5, 0.4);
          npcReact(n, { anim: 'cheer', line: rr([L('Oh no, found!', 'Mist, gefunden!'), L('How did you see me?', 'Wie hast du mich gesehen?'), L('Hey! I was well hidden!', 'Hey! Ich war gut versteckt!')]), t: 3, face: true, voice: 'force' });
          toast(L(`${n.name} found (${mstate.found}/3).`, `${n.name} gefunden (${mstate.found}/3).`));
          continue;
        }
        best = Math.min(best, d);
      }
      if (mstate.found >= 3) return { done: true };
      const w = best < 9 ? L('<em>hot!</em>', '<em>heiß!</em>') : best < 18 ? L('warm', 'warm') : L('cold', 'kalt');
      return { text: L(`Found <em>${mstate.found}/3</em> · nearest hiding place: ${w}`, `Gefunden: <em>${mstate.found}/3</em> · nächstes Versteck: ${w}`) };
    },
    pins() { return []; },
    cleanup() { for (const n of hideKids()) n.hid = true; }
  },
  {
    id: 'drone', side: true, giver: 'drone', item: 'head:bucket', title: ['Crash Landing', 'Bruchlandung'], sub: ['Mrs. Weber\'s drone', 'Frau Webers Drohne'], reward: 2000,
    intro: ['Excuse me! My new drone got away from me and landed on the roof of the Hotel Palmera. I\'ll never get up there. But maybe you can? With your … portal thingy?', 'Entschuldigung! Meine neue Drohne ist mir abgehauen und auf dem Dach vom Hotel Palmera gelandet. Ich komm da nie rauf. Sie vielleicht? Mit Ihrem … Portaldings?'],
    hint: ['The drone is on the hotel roof. One portal on the bright panel at the hotel entrance, the other one up at the penthouse.', 'Die Drohne liegt auf dem Hoteldach. Portal an die helle Platte am Hoteleingang, das andere oben ans Penthouse.'],
    thanks: ['She\'s back! And not a single scratch. Thank you so, so much!', 'Sie ist wieder da! Und kein Kratzer. Vielen, vielen Dank!'],
    setup() { mstate.has = false; SIDE.drone.visible = true; SIDE.drone.position.copy(DRONE_POS); SIDE.drone.rotation.set(0.2, 0.6, 0.15); },
    update(dt) {
      const d = SIDE.drone, b = player.body.pos, w = giverPos('drone');
      SIDE.props.forEach((p, i) => p.rotation.y += dt * (mstate.has ? 40 : 0) * (i % 2 ? 1 : -1));
      if (!mstate.has) {
        if (b.distanceTo(d.position) < 1.6) { mstate.has = true; sfx.pick(); toast(L('Drone picked up. It follows you.', 'Drohne eingesammelt. Sie fliegt dir hinterher.')); d.rotation.set(0, 0, 0); }
        return { text: L('The <em>drone</em> is on the roof of the Hotel Palmera. One portal on the bright panel at the hotel entrance, the other one up at the penthouse.', 'Die <em>Drohne</em> liegt auf dem Dach vom Hotel Palmera. Portal an die helle Platte am Hoteleingang, das andere oben ans Penthouse.'), goal: DRONE_POS };
      }
      // folgt schwebend
      const f = fwdVec(player.yaw, 0), tgt = _sd.copy(b).addScaledVector(f, -0.9).add(_sd2.set(0.6, 1.1 + Math.sin(performance.now() / 300) * 0.08, 0));
      d.position.lerp(tgt, Math.min(1, dt * 4)); d.rotation.y = player.yaw;
      if (b.distanceTo(w.clone().setY(b.y)) < 2.6) return { done: true };
      return { text: L('Bring the drone back to <em>Mrs. Weber</em> in front of the Hotel Palmera.', 'Bring die Drohne zurück zu <em>Frau Weber</em> vor dem Hotel Palmera.'), goal: w };
    },
    pins() { return mstate.has ? [] : [{ p: DRONE_POS, kind: 'drone', col: '#ffffff' }]; },
    cleanup() { SIDE.drone.visible = false; }
  },
  {
    id: 'gnomes', side: true, giver: 'gnomes', title: ['Gnome Hunt', 'Zwergenjagd'], sub: ['Mr. Huber\'s garden gnomes', 'Herrn Hubers Gartenzwerge'], reward: 2200,
    intro: ['Psst! Somebody pinched my five garden gnomes and hid them. Four are somewhere here in the park – one is even in the pond. And the fifth? Up on a roof, with one of those turquoise relays. Would you bring them back to me?', 'Psst! Irgendwer hat meine fünf Gartenzwerge geklaut und versteckt. Vier sind hier irgendwo im Park – einer steht sogar im Teich. Und der fünfte? Oben auf einem Dach, bei so einem türkisen Relais. Bringen Sie sie mir zurück?'],
    hint: ['The gnomes glow yellow. Bushes, playground, pond, park entrance – and one on a roof with a relay.', 'Die Zwerge leuchten gelb. Büsche, Spielplatz, Teich, Parkeingang – und einer auf einem Dach mit Relais.'],
    thanks: ['All five! My garden is complete again. Here, for your trouble.', 'Alle fünf! Mein Garten ist wieder komplett. Hier, für die Mühe.'],
    setup() {
      mstate.got = [];
      // Dach-Zwerg: Relais am nächsten zum Park, neben der Bodenplatte
      const ctr = new Vector3(-56, 0, 56), r = PNET.slice().sort((a, b) => a.land.distanceTo(ctr) - b.land.distanceTo(ctr))[0];
      if (r) { GNOMES[4] = r.land.clone().addScaledVector(r.n, -0.6).setY(r.h + 0.02); mstate.gRelay = r; }   // dort, wo man aus dem Relais herauskommt
      else GNOMES[4] = new Vector3(-56, 0.15, 74);
      SIDE.gnomes.forEach((g, i) => { g.position.copy(GNOMES[i]); g.visible = true; });
    },
    update(dt) {
      SIDE.gnomes.forEach((g, i) => { if (mstate.got.includes(i)) return; g.rotation.y += dt * 1.2; if (player.body.pos.distanceTo(_sd.copy(g.position).setY(g.position.y + 0.5)) < 1.7) { mstate.got.push(i); g.visible = false; sfx.pick(); burst(g.position, '#ffd23f', 18, 3, 0.5); toast(L(`Gnome ${mstate.got.length}/5 found`, `Zwerg ${mstate.got.length}/5 gefunden`)); } });
      const h = giverPos('gnomes');
      if (mstate.got.length === 5) {
        if (player.body.pos.distanceTo(h.clone().setY(player.body.pos.y)) < 2.6) return { done: true };
        return { text: L('All five gnomes! Back to <em>Mr. Huber</em> in the park.', 'Alle fünf Zwerge! Zurück zu <em>Herrn Huber</em> in den Park.'), goal: h };
      }
      const b = player.body.pos, left = GNOMES.map((p, i) => [p, i]).filter(([, i]) => !mstate.got.includes(i)).sort((a, c) => a[0].distanceTo(b) - c[0].distanceTo(b));
      const names = [L('in the <em>bushes</em> (southwest corner of the park)', 'in den <em>Büschen</em> (Südwestecke vom Park)'), L('on the <em>playground</em>', 'auf dem <em>Spielplatz</em>'), L('on the stone in the <em>pond</em>', 'auf dem Stein im <em>Teich</em>'), L('at the <em>park entrance</em> (northeast)', 'am <em>Parkeingang</em> (Nordosten)'), L('up on a <em>roof with a relay</em> – facade panel and raised panel, like in the rooftop rally', 'oben auf einem <em>Dach mit Relais</em> – Fassadenplatte und erhöhte Platte, wie bei der Dach-Rallye')];
      const k = left[0][1];
      if (k === 4 && mstate.gRelay) { const R = mstate.gRelay; rallyFrame(0, onPanel(R.P2) ? null : R.P2); rallyFrame(1, onPanel(R.P1) ? null : R.P1); } else { rallyFrame(0, null); rallyFrame(1, null); }
      return { text: L(`Gnomes ${mstate.got.length}/5. The nearest one is ${names[k]}.`, `Zwerge ${mstate.got.length}/5. Der nächste ist ${names[k]}.`), goal: k === 4 && mstate.gRelay && b.y < mstate.gRelay.h - 1 ? mstate.gRelay.street.clone() : left[0][0] };
    },
    pins() { return GNOMES.filter((p, i) => p && !mstate.got.includes(i)).map(p => ({ p, kind: 'gnome', col: '#ffd23f' })); },
    cleanup() { SIDE.gnomes.forEach(g => g.visible = false); rallyFrame(0, null); rallyFrame(1, null); }
  },
  {
    id: 'ball', side: true, giver: 'ball', title: ['Ball on the Roof', 'Ball auf dem Dach'], sub: ['Mia\'s ball is up on a roof', 'Mias Ball liegt auf einem Dach'], reward: 1600, replay: true,
    intro: ['Oh dear – Mia kicked her ball so hard it landed on a roof. The one with the turquoise relay, not far from here. You and your portals could get it down, couldn\'t you?', 'Ach je – Mia hat ihren Ball so fest geschossen, dass er auf einem Dach gelandet ist. Auf dem mit dem türkisen Relais, gar nicht weit von hier. Du mit deinen Portalen kommst da doch hoch, oder?'],
    hint: ['Use the relay portals to get onto the roof, walk over the ball, then bring it back to Sabine on the bench by the playground.', 'Mit den Relais-Portalen aufs Dach, über den Ball laufen, dann zurück zu Sabine auf der Bank am Spielplatz.'],
    thanks: ['Mia, look – your ball! Thank you so much. Here, buy yourself something nice.', 'Mia, guck mal – dein Ball! Vielen, vielen Dank. Hier, gönn dir was Schönes.'],
    setup() {
      mstate.has = false;
      const ctr = new Vector3(PLAYGROUND.x, 0, PLAYGROUND.z), r = PNET.slice().sort((a, b) => a.land.distanceTo(ctr) - b.land.distanceTo(ctr))[0];
      mstate.bRelay = r || null;
      mstate.ballAt = r ? r.land.clone().add(new Vector3(r.n.z, 0, -r.n.x).multiplyScalar(1.3)).setY(r.h + 0.17) : new Vector3(PLAYGROUND.x + 2, 0.32, PLAYGROUND.z);   // neben dem Ausgang, nicht am Zwerg
      SIDE.ball.position.copy(mstate.ballAt); SIDE.ball.visible = true;
    },
    update(dt) {
      const b = player.body.pos, h = giverPos('ball');
      if (!mstate.has) {
        SIDE.ball.rotation.y += dt * 0.8;
        if (b.distanceTo(_sd.copy(mstate.ballAt).setY(b.y)) < 1.4 && Math.abs(b.y - 0.9 - mstate.ballAt.y) < 1.2) { mstate.has = true; sfx.pick(); burst(mstate.ballAt, '#ff6b6b', 12, 2, 0.5); toast(L('Got the ball! Back to Sabine.', 'Ball geschnappt! Zurück zu Sabine.')); }
        const R = mstate.bRelay; if (R) { rallyFrame(0, onPanel(R.P2) ? null : R.P2); rallyFrame(1, onPanel(R.P1) ? null : R.P1); }
        const dn = compassName(mstate.ballAt.x - PLAYGROUND.x, mstate.ballAt.z - PLAYGROUND.z);
        return { text: L(`Mia's ball is on the <em>roof with the relay</em> ${dn[0]} of the playground – use the relay portals (glowing frames).`, `Mias Ball liegt auf dem <em>Dach mit dem Relais</em> ${dn[1]} vom Spielplatz – nimm die Relais-Portale (leuchtende Rahmen).`), goal: R && b.y < R.h - 1 ? R.street.clone() : mstate.ballAt.clone() };
      }
      rallyFrame(0, null); rallyFrame(1, null);
      // Ball unterm Arm (vor der Kamera rechts unten)
      const e = eyePos(_sd), f = fwdVec(player.yaw, player.pitch, _sd2); SIDE.ball.position.copy(e).addScaledVector(f, 0.6).add(new Vector3(Math.cos(player.yaw) * 0.25, -0.32, -Math.sin(player.yaw) * 0.25));
      if (b.distanceTo(h.clone().setY(b.y)) < 2.6) {
        for (const n of npcs) if (n.kid && n.circle && Math.hypot(n.x - PLAYGROUND.x, n.z - PLAYGROUND.z) < 6) npcReact(n, { anim: 'cheer', line: n.name === 'Mia' ? L('My ball! Thank you!', 'Mein Ball! Danke!') : null, t: 2.5, face: true });
        return { done: true };
      }
      return { text: L('Bring the ball back to <em>Sabine</em> on the bench by the playground.', 'Bring den Ball zurück zu <em>Sabine</em> auf der Bank am Spielplatz.'), goal: h };
    },
    pins() { return mstate.has ? [] : [{ p: mstate.ballAt, kind: 'ball', col: '#ff6b6b' }]; },
    cleanup() { SIDE.ball.visible = false; rallyFrame(0, null); rallyFrame(1, null); }
  },
  {
    id: 'litter', side: true, giver: 'litter', title: ['Beach Cleanup', 'Strandputz'], sub: ['Six pieces of litter into the bin', 'Sechs Teile Müll in die Tonne'], reward: 600, time: 150, replay: true,
    intro: ['Hi, I\'m Nele! Every evening people leave stuff lying on the beach – bottles, cans, bags. Can you pick up the six pieces and throw them into the bin next to me? The turtles will thank you.', 'Hi, ich bin Nele! Jeden Abend lassen Leute Zeug am Strand liegen – Flaschen, Dosen, Tüten. Sammelst du die sechs Teile ein und wirfst sie in die Tonne neben mir? Die Schildkröten danken es dir.'],
    hint: ['The pink markers show the litter. Walk over it to pick it up, then back to the bin.', 'Die rosa Markierungen zeigen den Müll. Drüberlaufen hebt ihn auf, dann zurück zur Tonne.'],
    thanks: ['Spotless! Here\'s something for your trouble.', 'Blitzblank! Hier, für deine Mühe.'],
    setup() {
      mstate.got = 0; mstate.items = LITTER_SPOTS.map(([x, z], i) => { const g = litterMesh(i); g.position.set(x, 0.17, z); g.rotation.y = i * 1.7; scene.add(g); return { g, x, z, got: false }; });
    },
    update(dt) {
      const b = player.body.pos;
      for (const it of mstate.items) if (!it.got && Math.hypot(it.x - b.x, it.z - b.z) < 1.3) { it.got = true; scene.remove(it.g); mstate.got++; sfx.ui('select'); }
      if (mstate.got >= mstate.items.length && Math.hypot(LITTER_BIN.x - b.x, LITTER_BIN.z - b.z) < 2.2) { sfx.ui('confirm'); burst(new Vector3(LITTER_BIN.x, 1.1, LITTER_BIN.z), '#7dff6a', 16, 2.5, 0.4); return { done: true }; }
      return { text: mstate.got < mstate.items.length ? L(`Litter <em>${mstate.got}/${mstate.items.length}</em> · walk over it to pick it up`, `Müll <em>${mstate.got}/${mstate.items.length}</em> · drüberlaufen zum Aufheben`) : L('All collected – off to the <em>bin</em> next to Nele', 'Alles eingesammelt – ab zur <em>Tonne</em> neben Nele') };
    },
    pins() { return mstate.got >= (mstate.items || []).length ? [{ p: new Vector3(LITTER_BIN.x, 0.15, LITTER_BIN.z), kind: 'flag', col: '#7dff6a' }] : (mstate.items || []).filter(it => !it.got).map(it => ({ p: new Vector3(it.x, 0.15, it.z), kind: 'flag', col: '#ff8fc8' })); },
    cleanup() { for (const it of mstate.items || []) if (!it.got) scene.remove(it.g); }
  },
  {
    id: 'ducks', side: true, giver: 'ducks', title: ['Feeding the Ducks', 'Enten füttern'], sub: ['Duck food from the kiosk', 'Entenfutter vom Kiosk'], reward: 900, replay: true,
    intro: ['Hello, dear. My legs won\'t carry me to the kiosk today, and the ducks are waiting. Would you fetch a bag of duck food at the FIZZ! kiosk on the square? Not bread, mind – bread is bad for ducks!', 'Hallo, Kindchen. Meine Beine wollen heute nicht bis zum Kiosk, und die Enten warten schon. Holst du mir eine Tüte Entenfutter am Kiosk FIZZ! am Platz? Aber kein Brot – Brot ist schlecht für Enten!'],
    hint: ['Duck food at the FIZZ! kiosk on the central square (blue marker, $5), then stand at the pond and let the ducks come to you.', 'Entenfutter am Kiosk FIZZ! am Platz (blaue Markierung, 5 $), dann ans Ufer vom Ententeich stellen und die Enten kommen lassen.'],
    thanks: ['Look how happy they are! The little ones especially. Thank you, dear.', 'Schau, wie die sich freuen! Vor allem die Kleinen. Danke dir, Kindchen.'],
    setup() { mstate.has = false; mstate.feed = 0; SIDE.kioskMarker.visible = true; },
    update(dt) {
      const b = player.body.pos;
      if (!mstate.has) {
        SIDE.kioskMarker.visible = true; SIDE.bag.visible = false;
        if (b.distanceTo(_sd.copy(KIOSK_SPOT).setY(b.y)) < 1.8) {
          if (state.money < 5) return { text: L('You need $5 for the duck food.', 'Du brauchst 5 $ für das Entenfutter.'), goal: KIOSK_SPOT.clone() };
          addMoney(-5); mstate.has = true; sfx.cash(); toast(L('Duck food bought ($5).', 'Entenfutter gekauft (5 $).'));
        }
        return { text: L('Get duck food at the <em>FIZZ! kiosk</em> on the square (blue marker).', 'Hol Entenfutter am <em>Kiosk FIZZ!</em> am Platz (blaue Markierung).'), goal: KIOSK_SPOT.clone() };
      }
      SIDE.kioskMarker.visible = false; SIDE.bag.visible = true;
      const e = eyePos(_sd), f = fwdVec(player.yaw, player.pitch, _sd2); SIDE.bag.position.copy(e).addScaledVector(f, 0.55).add(new Vector3(Math.cos(player.yaw) * 0.22, -0.3, -Math.sin(player.yaw) * 0.22)); SIDE.bag.rotation.set(0, player.yaw, 0);
      const pd = Math.hypot(b.x - POND.x, b.z - POND.z), shore = pd < POND.r + 2.2;
      DUCK_LURE.p = shore ? new Vector3(b.x, 0.17, b.z) : null;
      if (shore) {
        mstate.feed += dt;
        if (Math.random() < dt * 3) burst(new Vector3(POND.x + (b.x - POND.x) * 0.82, 0.2, POND.z + (b.z - POND.z) * 0.82), '#e8d08a', 4, 1.2, 0.3);
        if (mstate.feed > 6) { DUCK_LURE.p = null; return { done: true }; }
        return { text: L(`Feeding the ducks … ${Math.ceil(6 - mstate.feed)} s`, `Enten füttern … ${Math.ceil(6 - mstate.feed)} s`), goal: new Vector3(POND.x, 0.17, POND.z) };
      }
      return { text: L('Off to the <em>duck pond</em> in the park (west part, by the gardener).', 'Ab zum <em>Ententeich</em> im Park (Westteil, beim Gärtner).'), goal: new Vector3(POND.x + POND.r + 1, 0.15, POND.z) };
    },
    pins() { return mstate.has ? [{ p: new Vector3(POND.x, 0.17, POND.z), kind: 'duck', col: '#e8d08a' }] : [{ p: KIOSK_SPOT, kind: 'duck', col: '#43e6ff' }]; },
    cleanup() { SIDE.kioskMarker.visible = false; SIDE.bag.visible = false; DUCK_LURE.p = null; }
  },
  {
    id: 'ice', side: true, giver: 'ice', title: ['Ice Cream Run', 'Eis-Lieferung'], sub: ['Three ice creams for the beach', 'Drei Eis für den Strand'], reward: 1800, time: 90, replay: true,
    intro: ['Hi, I\'m Jo, lifeguard. I can\'t leave my post, but three people on the deck chairs are dying for ice cream. Get it at the Sunset Shack and bring it to them – one at a time, and quick, it melts in the sun!', 'Hi, ich bin Jo, Rettungsschwimmerin. Ich kann hier nicht weg, aber drei Leute auf den Liegestühlen lechzen nach Eis. Hol es an der Strandbar Sunset Shack und bring es hin – eins nach dem anderen, und fix, in der Sonne schmilzt es!'],
    hint: ['Ice cream at the Sunset Shack (pink marker), then to the person with the pink arrow. Each ice cream lasts 25 seconds.', 'Eis an der Strandbar (pinke Markierung), dann zu der Person mit dem pinken Pfeil. Jedes Eis hält 25 Sekunden.'],
    thanks: ['Three happy faces! You\'re faster than any ice cream van. Thanks!', 'Drei glückliche Gesichter! Du bist schneller als jeder Eiswagen. Danke!'],
    setup() { mstate.k = 0; mstate.has = false; mstate.melt = 0; SIDE.iceMarker.visible = true; },
    update(dt) {
      const b = player.body.pos, C = BEACH_CHAIRS.map(([x, z]) => new Vector3(x, 0.15, z)), tgt = C[mstate.k];
      if (!mstate.has) {
        SIDE.iceMarker.visible = true; SIDE.ice.visible = false;
        if (b.distanceTo(_sd.copy(ICE_SHOP).setY(b.y)) < 1.6) { mstate.has = true; mstate.melt = 25; sfx.pick(); toast(L('Ice cream! Quick, before it melts.', 'Eis geholt! Schnell, bevor es schmilzt.')); }
        return { text: L(`Ice cream ${mstate.k}/3 · get one at the <em>Sunset Shack</em> (pink marker).`, `Eis ${mstate.k}/3 · hol eins an der <em>Strandbar Sunset Shack</em> (pinke Markierung).`), goal: ICE_SHOP.clone() };
      }
      SIDE.iceMarker.visible = false;
      mstate.melt -= dt;
      // Eis vor der Kamera halten
      const e = eyePos(_sd), f = fwdVec(player.yaw, player.pitch, _sd2); SIDE.ice.visible = true; SIDE.ice.position.copy(e).addScaledVector(f, 0.55).add(new Vector3(Math.cos(player.yaw) * 0.22, -0.28, -Math.sin(player.yaw) * 0.22)); SIDE.ice.rotation.set(0, player.yaw, 0);
      SIDE.ice.scale.setScalar(Math.max(0.35, mstate.melt / 25));
      if (mstate.melt <= 0) { mstate.has = false; SIDE.ice.visible = false; sfx.fizzle(); toast(L('Melted! Get a new one.', 'Geschmolzen! Hol ein neues.')); return { text: '', goal: ICE_SHOP.clone() }; }
      if (b.distanceTo(_sd.copy(tgt).setY(b.y)) < 2.0) {
        mstate.k++; mstate.has = false; SIDE.ice.visible = false; sfx.cash(); burst(tgt.clone().setY(1.2), '#ff8fc8', 16, 2.5, 0.5);
        const n = npcs.find(q => q.giver === undefined && Math.hypot(q.x - tgt.x, q.z - tgt.z) < 0.5); if (n) npcReact(n, { anim: n.baseAnim, line: [L('Oh, thank you!', 'Oh, danke!'), L('Yummy!', 'Lecker!'), L('Perfect timing!', 'Genau richtig!')][mstate.k - 1], t: 2.5 });
        if (mstate.k >= 3) return { done: true };
        toast(L(`Delivered ${mstate.k}/3`, `Geliefert ${mstate.k}/3`));
      }
      return { text: L(`Ice cream ${mstate.k}/3 · bring it to the <em>deck chair</em> (pink arrow) · melts in ${Math.ceil(mstate.melt)} s`, `Eis ${mstate.k}/3 · bring es zum <em>Liegestuhl</em> (pinker Pfeil) · schmilzt in ${Math.ceil(mstate.melt)} s`), goal: tgt.clone().setY(1.0) };
    },
    pins() { return mstate.has ? [{ p: BEACH_CHAIRS[mstate.k] ? new Vector3(BEACH_CHAIRS[mstate.k][0], 0.15, BEACH_CHAIRS[mstate.k][1]) : ICE_SHOP, kind: 'ice', col: '#ff8fc8' }] : [{ p: ICE_SHOP, kind: 'ice', col: '#ff8fc8' }]; },
    cleanup() { SIDE.iceMarker.visible = false; SIDE.ice.visible = false; }
  }
];
const _sd = new Vector3(), _sd2 = new Vector3();
function showRingSet(set, i) { set.forEach((r, k) => { r.visible = k === i || k === i + 1; r.material = k === i ? SIDE.ringMat : SIDE.nextMat; }); }
function showRings(i) {
  SIDE.rings.forEach((r, k) => { r.visible = k === i || k === i + 1; r.material = k === i ? SIDE.ringMat : SIDE.nextMat; });
}
for (const m of SIDE_MISSIONS) {
  const s = NPC_SPOTS.still.find(s => s[6] === m.giver);
  m.start = new Vector3(s[0], 0.15, s[1]); m.cp = { pos: new Vector3(s[0] - Math.sin(s[2]) * 1.5, 0.15, s[1] - Math.cos(s[2]) * 1.5), yaw: s[2] };
  MISSIONS.push(m);
}
const SIDE_LINES = { busy: ['Finish what you\'re doing first. I\'ll wait here.', 'Mach erst mal fertig, was du gerade machst. Ich warte hier.'], again: ['Again? Let\'s go, off to the first ring!', 'Nochmal? Na los, ab zum ersten Ring!'] };
const sideJobOpen = id => { const m = SIDE_MISSIONS.find(m => m.giver === id); return !!m && !state.done.includes(m.id) && !mission; };
// Mit einem Auftraggeber sprechen: Aufgabe annehmen, Tipp holen oder Dank
function sideTalk(n) {
  const m = SIDE_MISSIONS.find(m => m.giver === n.giver); if (!m) return false;
  const face = { look: _pt.clone(), t: 5, face: true, voice: 'force' };
  if (mission === m) { npcReact(n, Object.assign({ anim: 'talk', line: tx(m.hint) }, face)); return true; }
  if (mission) { npcReact(n, Object.assign({ anim: 'talk', line: tx(SIDE_LINES.busy) }, face)); return true; }
  if (state.done.includes(m.id) && !m.replay) { npcReact(n, Object.assign({ anim: 'wave', line: tx(m.thanks) }, face)); return true; }
  npcReact(n, Object.assign({ anim: 'talk', line: tx(state.done.includes(m.id) ? SIDE_LINES.again : m.intro), t: 7 }, face));
  sfx.side();
  setTimeout(() => { if (!mission) startMission(m); }, 900);
  return true;
}
// nach erfüllter Nebenaufgabe bedankt sich die Person
function sideDone(m) {
  const n = npcs.find(n => n.giver === m.giver); if (!n) return;
  npcReact(n, { anim: 'cheer', line: tx(m.thanks), look: _pt.clone(), t: 4, face: true, voice: 'force' });
}

// ---------- Fotomodus ----------
const photo = { on: false, fov: 60, capture: false };
function photoMode(on) {
  if (on === photo.on) return;
  if (on && (mode !== 'play' || player.dead > 0)) return;
  photo.on = on; photo.fov = settings.fov * 0.85;
  $('hud').classList.toggle('photo', on); $('photoui').classList.toggle('hide', !on);
  if (on) sfx.ui('select');
  if (!on && photo.orb) { photo.orb = false; settings.third = photo.wasThird; CAM.fy = CAM.fp = 0; }
}
// im Fotomodus mit B um die eigene Figur herumgehen (Kamera umkreist sie, Klick macht das Foto)
function photoOrbit() {
  photo.orb = !photo.orb; sfx.ui('select');
  if (photo.orb) { photo.wasThird = settings.third; settings.third = true; CAM.toFP = false; CAM.fy = Math.PI; CAM.fp = 0; toast(L('Walk around yourself with the mouse – click to take the photo, B to go back.', 'Mit der Maus um dich herumgehen – Klick macht das Foto, B zurück.')); }
  else { settings.third = photo.wasThird; CAM.fy = CAM.fp = 0; }
}
const ZOOM = { level: 1 };
// Mausrad als durchgehende Kamera-Kette (wie in Skyrim/Fallout): Fernglas-Zoom ⇄ Ich-Ansicht ⇄ Schulteransicht (näher/weiter).
// Umgeschaltet wird erst beim zweiten Raster am Anschlag, damit ein versehentliches Drehen nicht gleich die Ansicht wechselt.
const CAM = { push: 0, pushT: 0, toFP: false, auto: null, autoPrev: false };
function zoomInd() { const z = $('zoomInd'); z.textContent = ZOOM.level > 1 ? ZOOM.level.toFixed(1) + '×' : ''; }
function camWheel(d) {   // d = +1: weiter weg, -1: näher heran
  if (performance.now() - CAM.pushT > 650) CAM.push = 0;
  if (!settings.third) {
    if (d < 0) { ZOOM.level = clamp(ZOOM.level * 1.3, 1, 5); CAM.push = 0; zoomInd(); return; }
    if (ZOOM.level > 1) { ZOOM.level = ZOOM.level / 1.3; if (ZOOM.level < 1.05) ZOOM.level = 1; CAM.push = 0; zoomInd(); return; }
    if (player.dead > 0 || player.ride) return;
    if (++CAM.push >= 2) { CAM.push = 0; setThird(true, false); settings.camDist = Math.max(settings.camDist, 2.2); saveSettings(); }
    CAM.pushT = performance.now(); return;
  }
  if (d > 0) { settings.camDist = clamp(settings.camDist * 1.15, 1.3, 6); CAM.push = 0; saveSettings(); return; }
  if (settings.camDist > 1.32) { settings.camDist = clamp(settings.camDist / 1.15, 1.3, 6); CAM.push = 0; saveSettings(); return; }
  if (CAM.auto) return;   // automatisch gewählte Schulteransicht (Scooter) bleibt
  if (++CAM.push >= 2) { CAM.push = 0; CAM.toFP = true; }
  CAM.pushT = performance.now();
}
// Ansicht wechseln; bei Ich → Schulter fährt die Kamera weich aus dem Kopf heraus, umgekehrt weich hinein (CAM.toFP)
function setThird(on, quiet) {
  if (on === settings.third && !CAM.toFP) return;
  if (on) { settings.third = true; CAM.toFP = false; camDist = 0.05; }
  else { CAM.toFP = true; }
  ZOOM.level = 1; zoomInd();   // Fernglas-Zoom gehört zur Ich-Ansicht: beim Umschalten zurück auf normal
  if (!quiet) { saveSettings(); toast(on ? L('Over-the-shoulder view', 'Schulteransicht') : L('First-person view', 'Ich-Ansicht')); }
}
// In Gebäuden (Wohnung, Penthouse, Burger Bro's, Sungate-Testzentrum) automatisch in die Ich-Ansicht, draußen wieder zurück
function updateIndoorCam() {
  const p = player.body.pos;
  const inBro = typeof BRO_SITES !== 'undefined' && BRO_SITES.some(q => p.x > q.x0 + 0.3 && p.x < q.x1 - 0.3 && p.z > q.z0 + 0.3 && p.z < q.z1 - 0.3 && p.y < 4.5);
  const Q = BOUT.box, inShop = !!Q && p.x > Q.x0 && p.x < Q.x1 && p.z > Q.z0 + 1.6 && p.z < Q.z1 && p.y < 4;
  const indoor = !!HOME.in || inBro || inShop || !!(mission && mission.test);
  if (indoor === !!CAM.indoor) return;
  CAM.indoor = indoor;
  if (settings.autoCam === false || player.ride || player.car) return;
  if (indoor) { CAM.indoorPrev = settings.third; if (settings.third) setThird(false, true); }
  else if (CAM.indoorPrev && !settings.third) setThird(true, true);
}
// Automatik: beim Fahren (Scooter) Schulteransicht, danach zurück in die Ich-Ansicht, wenn man vorher dort war
function autoCam(reason) {
  if (!settings.autoCam) return;
  if (reason && !CAM.auto) { CAM.auto = reason; CAM.autoPrev = settings.third; if (!settings.third) setThird(true, true); }
  else if (!reason && CAM.auto) { const back = !CAM.autoPrev; CAM.auto = null; if (back) setThird(false, true); }
}
addEventListener('wheel', e => {
  const dir = Math.sign(e.deltaY) * (settings.invZoom ? -1 : 1);   // Einstellungen: Mausrad-Zoom umkehrbar
  if (photo.on) { photo.fov = clamp(photo.fov + dir * 4, 18, 100); e.preventDefault(); return; }
  if (mode === 'play' && document.pointerLockElement) { e.preventDefault(); if (dir) camWheel(dir > 0 ? 1 : -1); }
}, { passive: false });
const album = { list: store.get('album', []) };
// Wird direkt nach dem Rendern aufgerufen: Bild aus dem Canvas holen
function capturePhoto() {
  const src = renderer.domElement, selfie = typeof POSE !== 'undefined' && POSE.shot;
  let c;
  if (selfie) {   // Spiegel-Selfie im Hochformat (3:4) aus der Bildmitte
    POSE.shot = false;
    const sh = src.height, sw = Math.min(src.width, Math.round(sh * 0.75)), sx = Math.round((src.width - sw) / 2), H = Math.min(1600, sh), W = Math.round(H * sw / sh);
    c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(src, sx, 0, sw, sh, 0, 0, W, H);
  } else {
    const W = Math.min(1600, src.width), H = Math.round(W * src.height / src.width);
    c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(src, 0, 0, W, H);
  }
  const url = c.toDataURL('image/jpeg', 0.86);
  album.list.unshift({ t: Date.now(), url });
  // höchstens 12 Fotos; Fotos an der Fotowand bleiben, es fliegt das älteste andere raus
  const onWall = p => (state.wall || []).includes(p.t);
  while (album.list.length > 12) { let k = album.list.length - 1; while (k > 0 && onWall(album.list[k])) k--; album.list.splice(k, 1); }
  for (let k = 0; k < 4; k++) { try { store.set('album', album.list); break; } catch (e) { album.list.pop(); } }
  sfx.camera(); const fl = $('flash'); fl.classList.add('on'); setTimeout(() => fl.classList.remove('on'), 120);
  const pol = $('polaroid'); pol.querySelector('img').src = url; pol.classList.remove('on'); void pol.offsetWidth; pol.classList.add('on');
  clearTimeout(photo.polT); photo.polT = setTimeout(() => pol.classList.remove('on'), 2600);
  if (mission && mission.onPhoto) mission.onPhoto();
  // Fotosafari: richtiges Motiv?
  if (mission && mission.id === 'foto') {
    const d = new Vector3(); camera.getWorldDirection(d);
    for (const s of FOTO_SPOTS) {
      if (mstate.shots.includes(s.id)) continue;
      const to = s.target.clone().sub(camera.position).normalize();
      if (player.body.pos.distanceTo(s.pos) < 4.5 && d.dot(to) > 0.9) { mstate.shots.push(s.id); setTimeout(() => { toast(L(`Got it: ${tx(s.name)} (${mstate.shots.length}/4)`, `Motiv im Kasten: ${tx(s.name)} (${mstate.shots.length}/4)`)); sfx.ui('confirm'); }, 350); break; }
      else if (player.body.pos.distanceTo(s.pos) < 4.5) setTimeout(() => toast(L(`Nice photo, but the subject isn't quite in it. Aim more toward ${tx(s.name)}!`, `Schönes Foto, aber das Motiv ist nicht richtig drauf. Mehr in Richtung ${tx(s.name)}!`)), 350);
    }
  }
}
function buildAlbum() {
  const g = $('albumgrid');
  if (!album.list.length) { g.innerHTML = `<p class="note">${L(`No photos yet. In the game, press ${esc(bindLabel('photo'))} to open the photo mode, then click.`, `Noch keine Fotos. Im Spiel mit ${esc(bindLabel('photo'))} den Fotomodus öffnen und klicken.`)}</p>`; return; }
  g.innerHTML = album.list.map((p, i) => `<button class="ph" data-i="${i}" title="${L('Download', 'Herunterladen')}"><img src="${p.url}" alt="${L('Photo', 'Foto')} ${i + 1}"></button>`).join('');
  g.querySelectorAll('.ph').forEach(b => b.onclick = () => savePhoto(album.list[+b.dataset.i]));
}
// Foto speichern: in der veröffentlichten Seite über die Download-Freigabe, lokal als normaler Download
async function savePhoto(p) {
  const name = `RiftCity-Photo-${new Date(p.t).toISOString().slice(0, 16).replace(/[:T]/g, '-')}.jpg`;
  const blob = await (await fetch(p.url)).blob();
  if (window.claude && typeof window.claude.use === 'function') {
    const dl = await window.claude.use('downloads');
    if (dl) {
      try { await dl.save({ filename: name, data: blob }); toast(L('Photo saved.', 'Foto gespeichert.')); }
      catch (e) { if (e && e.code !== 'declined') toast(L('Saving didn\'t work here, sorry.', 'Speichern ging hier leider nicht.')); }
      return;
    }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

// ---------- Liste aller gesprochenen Zeilen (für die Erzeugung der Sprachaufnahmen, tools/voices) ----------
function voiceCatalog() {
  const out = [], seen = new Set(), keepLang = settings.lang, keepChar = state.char;
  const add = (lang, voices, text) => { for (const v of voices) { const k = lang + '|' + v + '|' + text; if (!seen.has(k)) { seen.add(k); out.push({ lang, voice: v, text }); } } };
  for (const lang of ['en', 'de']) {
    settings.lang = lang;
    for (const ch of ['f', 'm']) {
      state.char = ch;
      for (const g of ['f', 'm']) {
        const vs = [g + '1', g + '2'];
        for (const k of ['hi', 'small', 'launcher', 'holstered', 'portal', 'appear', 'fling', 'bump', 'block', 'wave', 'cheer']) for (const l of LINES[k]) add(lang, vs, tx(l));
        for (const l of Object.values(LINES.look)) add(lang, vs, tx(resLine(l)));
        for (const f of Object.values(LINES.fame)) add(lang, vs, tx(f()));
        for (const nm of NPC_NAMES[g]) add(lang, vs, tx(LINES.intro(nm)));
        for (const l of BRO_STAFF_LINES.concat(BRO_MEAL_LINES)) add(lang, vs, tx(l));
      }
      for (const s of NPC_SPOTS.still.filter(s => s[5])) {
        const g = /Female|Chef/.test(s[4]) ? 'f' : 'm', vs = [g + '1', g + '2'];
        add(lang, vs, tx(LINES.intro(tx(s[5]))));
        const m = SIDE_MISSIONS.find(m => m.giver === s[6]);
        if (m) for (const l of [m.intro, m.hint, m.thanks, SIDE_LINES.busy, SIDE_LINES.again]) add(lang, vs, tx(l));
        if (s[7] && s[7].lines) for (const l of s[7].lines) add(lang, vs, tx(l));
      }
      for (const [, title] of RADIO_TRACKS) for (const l of DJ_LINES(title)) add(lang, ['dj'], tx(l));
      for (const k of Object.keys(SUNNY_LINES)) for (const l of SUNNY_LINES[k]) add(lang, ['ai'], tx(l));
      for (const k of Object.keys(SUNNY_TEST)) for (const l of SUNNY_TEST[k]) add(lang, ['ai'], tx(l));
    }
  }
  settings.lang = keepLang; state.char = keepChar;
  return out;
}
