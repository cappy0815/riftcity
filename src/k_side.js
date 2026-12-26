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
// ---------- Stadtlauf: Ringe rund um den Platz ----------
const RUN_RINGS = [new Vector3(28, 1.5, 10), new Vector3(28, 1.5, -28), new Vector3(0, 1.5, -28), new Vector3(-28, 1.5, -28), new Vector3(-28, 1.5, 28), new Vector3(0, 1.5, 28), new Vector3(19, 1.5, 6)];
const RUN_GOLD = 34, RUN_SILVER = 44;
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
        return { text: L('All four photos taken! Bring them to <em>Kenji</em> at the northeast corner of the plaza.', 'Alle vier Fotos im Kasten! Bring sie zu <em>Kenji</em> an der Nordost-Ecke vom Platz.'), goal: k };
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
        return { text: L('All three mixtapes! Off to <em>DJ Ray</em> at the southwest corner of the plaza.', 'Alle drei Mixtapes! Ab zu <em>DJ Ray</em> an der Südwest-Ecke vom Platz.'), goal: r };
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
    id: 'run', side: true, giver: 'run', item: 'launcher:chrom', title: ['City Run', 'Stadtlauf'], sub: ['Seven rings around the plaza', 'Sieben Ringe um den Platz'], reward: 1500, time: 75, replay: true,
    intro: [`Hi, I'm Mo! I run once around the plaza every evening. Can you make it through the seven rings in under ${RUN_GOLD} seconds? Then there's something golden for you!`, `Hi, ich bin Mo! Ich lauf jeden Abend einmal um den Platz. Schaffst du die sieben Ringe in unter ${RUN_GOLD} Sekunden? Dann gibt's was Goldenes!`],
    hint: ['Always head for the glowing ring! And watch out for the cars.', 'Immer zum leuchtenden Ring! Und pass auf die Autos auf.'],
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
          setTimeout(() => showBanner(`${medal}!`, L(`City Run in ${secs.toFixed(1)} s`, `Stadtlauf in ${secs.toFixed(1)} s`), 4), 4200);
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
      return { text: L('Bring the drone back to <em>Mrs. Weber</em> at the northwest corner of the plaza.', 'Bring die Drohne zurück zu <em>Frau Weber</em> an der Nordwest-Ecke vom Platz.'), goal: w };
    },
    pins() { return mstate.has ? [] : [{ p: DRONE_POS, kind: 'drone', col: '#ffffff' }]; },
    cleanup() { SIDE.drone.visible = false; }
  }
];
const _sd = new Vector3(), _sd2 = new Vector3();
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
  if (!quiet) { saveSettings(); toast(on ? L('Over-the-shoulder view', 'Schulteransicht') : L('First-person view', 'Ich-Ansicht')); }
}
// In Gebäuden (Wohnung, Penthouse, Burger Bro's, Sungate-Testzentrum) automatisch in die Ich-Ansicht, draußen wieder zurück
function updateIndoorCam() {
  const p = player.body.pos;
  const inBro = typeof BRO_SITES !== 'undefined' && BRO_SITES.some(q => p.x > q.x0 + 0.3 && p.x < q.x1 - 0.3 && p.z > q.z0 + 0.3 && p.z < q.z1 - 0.3 && p.y < 4.5);
  const indoor = !!HOME.in || inBro || !!(mission && mission.test);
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
  const src = renderer.domElement, W = Math.min(1600, src.width), H = Math.round(W * src.height / src.width);
  const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(src, 0, 0, W, H);
  const url = c.toDataURL('image/jpeg', 0.86);
  album.list.unshift({ t: Date.now(), url });
  // höchstens 12 Fotos; Fotos an der Fotowand bleiben, es fliegt das älteste andere raus
  const onWall = p => (state.wall || []).includes(p.t);
  while (album.list.length > 12) { let k = album.list.length - 1; while (k > 0 && onWall(album.list[k])) k--; album.list.splice(k, 1); }
  for (let k = 0; k < 4; k++) { try { store.set('album', album.list); break; } catch (e) { album.list.pop(); } }
  sfx.camera(); const fl = $('flash'); fl.classList.add('on'); setTimeout(() => fl.classList.remove('on'), 120);
  const pol = $('polaroid'); pol.querySelector('img').src = url; pol.classList.remove('on'); void pol.offsetWidth; pol.classList.add('on');
  clearTimeout(photo.polT); photo.polT = setTimeout(() => pol.classList.remove('on'), 2600);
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
      }
      for (const [, title] of RADIO_TRACKS) for (const l of DJ_LINES(title)) add(lang, ['dj'], tx(l));
      for (const k of Object.keys(SUNNY_LINES)) for (const l of SUNNY_LINES[k]) add(lang, ['ai'], tx(l));
      for (const k of Object.keys(SUNNY_TEST)) for (const l of SUNNY_TEST[k]) add(lang, ['ai'], tx(l));
    }
  }
  settings.lang = keepLang; state.char = keepChar;
  return out;
}
