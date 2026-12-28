// ---------- Testfigur: Lina als MakeHuman-Modell (CC0), zum Vergleich mit den bisherigen Figuren ----------
// Steht im rechten Schaufenster der Boutique, noch ohne Animation; die Pumps sind selbst gebaut (keine freien in den Paketen)
const MHTEST = { root: null, pos: null, yaw: Math.PI };   // Platz: rechtes Schaufenster (gesetzt in buildMhTest)
function buildMhTest() {
  buildMhFinn();
  const Q = BOUT.box; MHTEST.pos = Q ? new Vector3(Q.x1 - 2.1, 0.45, Q.z0 + 0.7) : new Vector3(14.8, 0.15, 22.4);
  // Weg durch die Boutique (vom Schaufenster zur Kasse und zurück), frei von Ständer, Hockern, Spiegel und Schuhbank
  MHTEST.path = Q ? [new Vector3(Q.x1 - 3.5, 0.19, Q.z0 + 2.05), new Vector3(Q.x1 - 3.5, 0.19, Q.z1 - 2.75)] : null;
  MHTEST.signAt = MHTEST.pos.clone();
  const url = (window.ASSET_URLS && window.ASSET_URLS['test/lina_makehuman.glb']) || 'assets/people/test/lina_makehuman.glb';
  const ld = new ADD.GLTFLoader(); ld.setMeshoptDecoder(ADD.MeshoptDecoder);
  ld.load(url, gl => {
    const m = gl.scene; m.position.copy(MHTEST.path ? MHTEST.path[0] : MHTEST.pos); m.rotation.y = MHTEST.path ? 0 : MHTEST.yaw; MHTEST.k = 1; MHTEST.mode = 'pause'; MHTEST.pauseT = 3;
    m.traverse(o => {
      if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; o.frustumCulled = false;
      const mt = o.material, hairy = /bob|long|ponytail|short|braid|eyebrow|eyelash/.test(mt.name || '');
      mt.transparent = false; mt.depthWrite = true; mt.alphaTest = hairy ? 0.45 : 0;   // im Export alles „durchsichtig“: sonst schienen Augen und Zähne durchs Gesicht
    });
    scene.add(m); MHTEST.root = m;
    // Bewegungen von einer Rocketbox-Figur übernehmen (Stehen, Gehen, Reden, Winken, Umschauen)
    const holder = new THREE.Group();
    PEOPLE.instance('Female_Adult_03', holder).then(P => {
      try {
        const t0 = performance.now(); MHTEST.clips = mhRetarget(m, P, ['idle', 'wave', 'look', 'walk']); MHTEST.ms = Math.round(performance.now() - t0);
        MHTEST.mixer = new THREE.AnimationMixer(m);
        MHTEST.act = {}; for (const [k, c] of Object.entries(MHTEST.clips)) MHTEST.act[k] = MHTEST.mixer.clipAction(c);
        mhPlay('idle');
      } catch (e) { console.warn('MakeHuman-Bewegungen', e); }
    }).catch(e => console.warn('MakeHuman-Quelle', e));
  }, undefined, e => console.warn('MakeHuman-Testfigur', e));
  // Schild davor
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.34), new THREE.MeshBasicMaterial({ map: textTex(L('TEST · MakeHuman model', 'TEST · MakeHuman-Modell'), { w: 512, h: 192, size: 46, color: '#fff', bg: '#4a2a8a' }), toneMapped: false }));
  const f = new Vector3(Math.sin(MHTEST.yaw), 0, Math.cos(MHTEST.yaw));
  const r = new Vector3(Math.cos(MHTEST.yaw), 0, -Math.sin(MHTEST.yaw));   // Schild seitlich daneben (verdeckt die Schuhe nicht)
  sg.position.copy(MHTEST.signAt).addScaledVector(r, 0.95).addScaledVector(f, 0.25).setY(MHTEST.signAt.y + 0.95); sg.rotation.y = MHTEST.yaw; scene.add(sg);
  addBox(sg.position.x - 0.03, MHTEST.signAt.y, sg.position.z - 0.03, sg.position.x + 0.03, MHTEST.signAt.y + 0.78, sg.position.z + 0.03, 'metal', { col: '#2a2d34' });
  MHTEST.hs = (MHTEST.path ? MHTEST.path[0] : MHTEST.pos).clone().setY(1.2);
  hotspot(MHTEST.hs, () => L('Test Lina (MakeHuman)', 'Test-Lina (MakeHuman)'), () => toast(L(
    'Test figure built with MakeHuman (free CC0 assets) to compare with today\'s characters. She uses the movements of today\'s characters, transferred to her MakeHuman skeleton. Shoes: stiletto ankle boots from the free MakeHuman shoe pack.',
    'Testfigur aus MakeHuman (freie CC0-Teile) zum Vergleich mit den heutigen Figuren. Sie nutzt die Bewegungen der heutigen Figuren, übertragen auf ihr MakeHuman-Skelett. Schuhe: Stiletto-Stiefeletten aus dem freien MakeHuman-Schuhpaket.')));
}

function mhPlay(k, fade = 0.35, F = MHTEST) {
  const A = F.act && F.act[k]; if (!A || F.cur === k) return;
  const was = F.cur && F.act[F.cur];
  A.reset(); A.setLoop(k === 'wave' ? THREE.LoopOnce : THREE.LoopRepeat); A.clampWhenFinished = k === 'wave'; A.play();
  if (was) A.crossFadeFrom(was, fade, false);
  F.cur = k; F.t = 0;
}
// Geht in der Boutique zwischen Schaufenster und Kasse hin und her, bleibt stehen, schaut sich um, winkt dir zu
function mhFigTick(F, dt) {
  if (!F.mixer) return;
  const r = F.root, p = player.body.pos; F.t = (F.t || 0) + dt;
  const d = Math.hypot(p.x - r.position.x, p.z - r.position.z);
  if (d < 45) F.mixer.update(dt);
  if (F.waved > 0) F.waved -= dt;
  const face = (x, z, k) => { const want = Math.atan2(x - r.position.x, z - r.position.z); let a = want - r.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); r.rotation.y += a * Math.min(1, dt * k); return Math.abs(a); };
  const P = F.path;
  if (P && F.mode === 'walk') {
    const tg = P[F.k], dx = tg.x - r.position.x, dz = tg.z - r.position.z, dd = Math.hypot(dx, dz);
    const off = face(tg.x, tg.z, 5), sp = 1.0 * Math.min(1, dd / 0.5 + 0.25) * (off > 0.8 ? 0.3 : 1);
    if (F.act.walk) F.act.walk.timeScale = 0.4 + sp * 0.75;
    if (dd < 0.06) { F.mode = 'pause'; F.k ^= 1; F.pauseT = 3.5 + Math.random() * 4; mhPlay('idle', 0.4, F); }
    else { const st = Math.min(dd, sp * dt); r.position.x += dx / dd * st; r.position.z += dz / dd * st; }
  } else {
    if (d < 6 && p.y < 3) face(p.x, p.z, 2.5); else if (P) face(P[F.k].x, P[F.k].z, 1.5);
    if (F.cur === 'wave' && F.t > F.act.wave.getClip().duration - 0.3) mhPlay('idle', 0.35, F);
    else if (F.cur === 'look' && F.t > 5) mhPlay('idle', 0.35, F);
    else if (F.cur === 'idle' && d < 6 && !(F.waved > 0) && F.t > 0.8) { mhPlay('wave', 0.35, F); F.waved = 30; }
    else if (F.cur === 'idle' && P && F.t > (F.pauseT || 4)) { if (Math.random() < 0.35 && !F.looked) { F.looked = true; mhPlay('look', 0.35, F); } else { F.looked = false; F.mode = 'walk'; mhPlay('walk', 0.4, F); } }
    else if (F.cur === 'idle' && !P && F.t > 9) { if (Math.random() < 0.5) mhPlay('look', 0.5, F); else F.t = 0; }
  }
  F.hs.set(r.position.x, 1.2, r.position.z);
}

function updateMhTest(dt) { for (const F of MHFIGS) mhFigTick(F, dt); }
// ---------- zweite Testfigur: Finn (MakeHuman), läuft vor der Boutique auf dem Gehweg hin und her ----------
const MHFINN = { root: null };
const MHFIGS = [MHTEST, MHFINN];
function mhLoad(F, file, srcModel, names) {
  const url = (window.ASSET_URLS && window.ASSET_URLS[file]) || 'assets/people/' + file;
  const ld = new ADD.GLTFLoader(); ld.setMeshoptDecoder(ADD.MeshoptDecoder);
  ld.load(url, gl => {
    const m = gl.scene; m.position.copy(F.path[0]); m.rotation.y = Math.atan2(F.path[1].x - F.path[0].x, F.path[1].z - F.path[0].z);
    F.k = 1; F.mode = 'pause'; F.pauseT = 2;
    m.traverse(o => {
      if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; o.frustumCulled = false;
      const mt = o.material, hairy = /bob|long|ponytail|short|braid|afro|eyebrow|eyelash/.test(mt.name || '');
      mt.transparent = false; mt.depthWrite = true; mt.alphaTest = hairy ? 0.45 : 0;
    });
    scene.add(m); F.root = m;
    PEOPLE.instance(srcModel, new THREE.Group()).then(P => {
      try { F.clips = mhRetarget(m, P, names); F.mixer = new THREE.AnimationMixer(m); F.act = {}; for (const [k, c] of Object.entries(F.clips)) F.act[k] = F.mixer.clipAction(c); mhPlay('idle', 0, F); }
      catch (e) { console.warn('MakeHuman-Bewegungen', e); }
    }).catch(e => console.warn('MakeHuman-Quelle', e));
  }, undefined, e => console.warn('MakeHuman-Testfigur', e));
}
function buildMhFinn() {
  const B = BOUT.door; if (!B) return;
  MHFINN.path = [new Vector3(B.x - 5.6, 0.15, B.z - 0.1), new Vector3(B.x + 5.2, 0.15, B.z - 0.1)];
  MHFINN.hs = MHFINN.path[0].clone().setY(1.2);
  hotspot(MHFINN.hs, () => L('Test Finn (MakeHuman)', 'Test-Finn (MakeHuman)'), () => toast(L(
    'Second MakeHuman test figure (free CC0 assets: body, skin, hair, T-shirt and jeans, sneakers), moving with the animations of today\'s characters.',
    'Zweite MakeHuman-Testfigur (freie CC0-Teile: Körper, Haut, Frisur, T-Shirt und Jeans, Turnschuhe), bewegt sich mit den Bewegungen der heutigen Figuren.')));
  mhLoad(MHFINN, 'test/finn_makehuman.glb', 'Male_Adult_08', ['idle', 'wave', 'look', 'walk']);
}
