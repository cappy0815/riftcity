// ---------- Testfigur: Lina als MakeHuman-Modell (CC0), zum Vergleich mit den bisherigen Figuren ----------
// Steht im rechten Schaufenster der Boutique, noch ohne Animation; die Pumps sind selbst gebaut (keine freien in den Paketen)
const MHTEST = { root: null, pos: null, yaw: Math.PI };   // Platz: rechtes Schaufenster (gesetzt in buildMhTest)
function buildMhTest() {
  const Q = BOUT.box; MHTEST.pos = Q ? new Vector3(Q.x1 - 2.1, 0.45, Q.z0 + 0.7) : new Vector3(14.8, 0.15, 22.4);
  const url = (window.ASSET_URLS && window.ASSET_URLS['test/lina_makehuman.glb']) || 'assets/people/test/lina_makehuman.glb';
  const ld = new ADD.GLTFLoader(); ld.setMeshoptDecoder(ADD.MeshoptDecoder);
  ld.load(url, gl => {
    const m = gl.scene; m.position.copy(MHTEST.pos); m.rotation.y = MHTEST.yaw;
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
        const t0 = performance.now(); MHTEST.clips = mhRetarget(m, P, ['idle', 'wave', 'look']); MHTEST.ms = Math.round(performance.now() - t0);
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
  sg.position.copy(MHTEST.pos).addScaledVector(r, 0.95).addScaledVector(f, 0.25).setY(MHTEST.pos.y + 0.95); sg.rotation.y = MHTEST.yaw; scene.add(sg);
  addBox(sg.position.x - 0.03, MHTEST.pos.y, sg.position.z - 0.03, sg.position.x + 0.03, MHTEST.pos.y + 0.78, sg.position.z + 0.03, 'metal', { col: '#2a2d34' });
  hotspot(MHTEST.pos.clone().setY(1.2), () => L('Test Lina (MakeHuman)', 'Test-Lina (MakeHuman)'), () => toast(L(
    'Test figure built with MakeHuman (free CC0 assets) to compare with today\'s characters. She only stands for now – no animations yet. The pumps are self-made.',
    'Testfigur aus MakeHuman (freie CC0-Teile) zum Vergleich mit den heutigen Figuren. Sie steht vorerst nur – Animationen fehlen noch. Die Pumps sind selbst gebaut.')));
}

// ---------- Bewegungen der Rocketbox-Figuren auf das MakeHuman-Skelett übertragen ----------
// 1) Ziel-Skelett in die Ruhehaltung der Quelle drehen (Knochenrichtungen angleichen),
// 2) je Bild: Weltdrehung der Quelle relativ zu ihrer Ruhehaltung auf die angeglichene Haltung des Ziels anwenden.
const MH_MAP = (() => {
  const m = { pelvis: 'Pelvis', spine_01: 'Spine', spine_02: 'Spine1', spine_03: 'Spine2', neck_01: 'Neck', head: 'Head' };
  for (const [s, S] of [['l', 'L'], ['r', 'R']]) {
    Object.assign(m, { ['clavicle_' + s]: S + '_Clavicle', ['upperarm_' + s]: S + '_UpperArm', ['lowerarm_' + s]: S + '_Forearm', ['hand_' + s]: S + '_Hand',
      ['thigh_' + s]: S + '_Thigh', ['calf_' + s]: S + '_Calf', ['foot_' + s]: S + '_Foot', ['ball_' + s]: S + '_Toe0' });
    ['thumb', 'index', 'middle', 'ring', 'pinky'].forEach((f, i) => { m[f + '_01_' + s] = `${S}_Finger${i}`; m[f + '_02_' + s] = `${S}_Finger${i}1`; m[f + '_03_' + s] = `${S}_Finger${i}2`; });
  }
  for (const k in m) m[k] = 'Bip01_' + m[k];
  return m;
})();
const MH_AIM = (() => {
  const a = { pelvis: 'spine_01', spine_01: 'spine_02', spine_02: 'spine_03', spine_03: 'neck_01', neck_01: 'head' };
  for (const s of 'lr') {
    Object.assign(a, { ['clavicle_' + s]: 'upperarm_' + s, ['upperarm_' + s]: 'lowerarm_' + s, ['lowerarm_' + s]: 'hand_' + s, ['hand_' + s]: 'middle_01_' + s,
      ['thigh_' + s]: 'calf_' + s, ['calf_' + s]: 'foot_' + s, ['foot_' + s]: 'ball_' + s });
    for (const f of ['thumb', 'index', 'middle', 'ring', 'pinky']) { a[f + '_01_' + s] = f + '_02_' + s; a[f + '_02_' + s] = f + '_03_' + s; }
  }
  return a;
})();
function mhRetarget(tRoot, src, names) {
  const Q = () => new THREE.Quaternion(), V = () => new Vector3();
  let tSkel = null, sSkel = null;
  tRoot.traverse(o => { if (o.isSkinnedMesh && !tSkel) tSkel = o.skeleton; });
  src.root.traverse(o => { if (o.isSkinnedMesh && !sSkel) sSkel = o.skeleton; });
  const mq = (root, b) => root.getWorldQuaternion(Q()).invert().multiply(b.getWorldQuaternion(Q()));
  const mp = (root, b) => root.worldToLocal(b.getWorldPosition(V()));
  const SB = n => src.bones[n], TB = n => tSkel.getBoneByName(n);
  const order = tSkel.bones.filter(b => MH_MAP[b.name] && SB(MH_MAP[b.name]));
  // Ruhehaltung = Haltung beim Laden (Skeleton.pose() taugt hier nicht: die Wurzelknochen hängen an Nicht-Knochen)
  const save = bs => bs.map(b => [b, b.position.clone(), b.quaternion.clone(), b.scale.clone()]);
  const load = S => { for (const [b, p, q, s] of S) { b.position.copy(p); b.quaternion.copy(q); b.scale.copy(s); } };
  const tRest = MHTEST.rest || (MHTEST.rest = save(tSkel.bones)), sRest = save(sSkel.bones);
  load(tRest);
  src.mixer.stopAllAction(); src.root.updateMatrixWorld(true);
  const sQ = {}, sP = {};
  for (const b of order) { sQ[b.name] = mq(src.root, SB(MH_MAP[b.name])); sP[b.name] = mp(src.root, SB(MH_MAP[b.name])); }
  tRoot.updateMatrixWorld(true);
  const tP0 = {}; for (const b of order) tP0[b.name] = mp(tRoot, b);
  const sL = sP.thigh_l.clone().sub(sP.thigh_r).setY(0).normalize(), tL = tP0.thigh_l.clone().sub(tP0.thigh_r).setY(0).normalize();
  const F = Q().setFromUnitVectors(sL, tL);
  const sc = (tP0.pelvis.y - Math.min(tP0.foot_l.y, tP0.foot_r.y)) / Math.max(1e-4, sP.pelvis.y - Math.min(sP.thigh_l.y, sP.foot_l.y, sP.foot_r.y));
  for (const k in sQ) { sQ[k].premultiply(F); sP[k].applyQuaternion(F); }
  // Ziel in die Ruhehaltung der Quelle drehen
  for (const b of order) {
    const aim = MH_AIM[b.name]; if (!aim || !sP[aim]) continue;
    tRoot.updateMatrixWorld(true);
    const dT = mp(tRoot, TB(aim)).sub(mp(tRoot, b)).normalize(), dS = sP[aim].clone().sub(sP[b.name]).normalize();
    const nq = Q().setFromUnitVectors(dT, dS).multiply(mq(tRoot, b));
    b.quaternion.copy(mq(tRoot, b.parent).invert().multiply(nq));
  }
  tRoot.updateMatrixWorld(true);
  const tA = {}; for (const b of order) tA[b.name] = mq(tRoot, b);
  const pel = TB('pelvis'), pelPar = mq(tRoot, pel.parent).invert(), pelS = pel.parent.getWorldScale(V()).x / tRoot.getWorldScale(V()).x, pel0 = pel.position.clone();
  const sInv = {}; for (const k in sQ) sInv[k] = sQ[k].clone().invert();
  const feet = ['foot_l', 'foot_r', 'ball_l', 'ball_r'].map(TB).filter(Boolean);
  load(tRest); tRoot.updateMatrixWorld(true); const footY0 = Math.min(...feet.map(f => mp(tRoot, f).y));
  const clips = {};
  for (const name of names) {
    const act = src.actions[name]; if (!act) continue;
    const clip = act.getClip(), fps = 30, n = Math.max(2, Math.round(clip.duration * fps) + 1);
    src.mixer.stopAllAction(); act.reset().play();
    const times = new Float32Array(n), tr = {}, pos = new Float32Array(n * 3);
    for (const b of order) tr[b.name] = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      const t = Math.min(clip.duration, i / fps); times[i] = t; src.mixer.setTime(t); src.root.updateMatrixWorld(true);
      const M = {};
      for (const b of order) M[b.name] = mq(src.root, SB(MH_MAP[b.name])).premultiply(F).multiply(sInv[b.name]).multiply(tA[b.name]);
      for (const b of order) {
        const pq = M[b.parent?.name] ? M[b.parent.name].clone() : mq(tRoot, b.parent);
        pq.invert().multiply(M[b.name]).toArray(tr[b.name], i * 4);
      }
      const d = mp(src.root, SB(MH_MAP.pelvis)).applyQuaternion(F).sub(sP.pelvis).multiplyScalar(sc).applyQuaternion(pelPar).divideScalar(pelS || 1);
      // Bodenkontakt: Haltung anwenden, tiefsten Fußpunkt messen und das Becken so verschieben, dass er auf der Ruhehöhe bleibt
      for (const b of order) b.quaternion.fromArray(tr[b.name], i * 4);
      pel.position.set(pel0.x + d.x, pel0.y + d.y, pel0.z + d.z); tRoot.updateMatrixWorld(true);
      const fy = Math.min(...feet.map(f => mp(tRoot, f).y));
      const up = V().set(0, footY0 - fy, 0).applyQuaternion(pelPar).divideScalar(pelS || 1); d.add(up);
      pos[i * 3] = pel0.x + d.x; pos[i * 3 + 1] = pel0.y + d.y; pos[i * 3 + 2] = pel0.z + d.z;
    }
    const tracks = order.map(b => new THREE.QuaternionKeyframeTrack(b.name + '.quaternion', times, tr[b.name]));
    tracks.push(new THREE.VectorKeyframeTrack('pelvis.position', times, pos));
    clips[name] = new THREE.AnimationClip(name, clip.duration, tracks);
  }
  src.mixer.stopAllAction(); load(sRest); load(tRest); tRoot.updateMatrixWorld(true);
  return clips;
}

function mhPlay(k, fade = 0.35) {
  const A = MHTEST.act && MHTEST.act[k]; if (!A || MHTEST.cur === k) return;
  const was = MHTEST.cur && MHTEST.act[MHTEST.cur];
  A.reset(); A.setLoop(k === 'wave' ? THREE.LoopOnce : THREE.LoopRepeat); A.clampWhenFinished = k === 'wave'; A.play();
  if (was) A.crossFadeFrom(was, fade, false);
  MHTEST.cur = k; MHTEST.t = 0;
}
// Im Schaufenster: steht, schaut sich um, winkt, wenn jemand davorsteht
function updateMhTest(dt) {
  if (!MHTEST.mixer) return;
  MHTEST.t = (MHTEST.t || 0) + dt;
  const p = player.body.pos, d = MHTEST.pos ? Math.hypot(p.x - MHTEST.pos.x, p.z - MHTEST.pos.z) : 99;
  if (d < 40) MHTEST.mixer.update(dt);
  if (MHTEST.cur === 'wave' && MHTEST.t > (MHTEST.act.wave.getClip().duration - 0.3)) mhPlay('idle');
  else if (MHTEST.cur === 'look' && MHTEST.t > 6) mhPlay('idle');
  else if (MHTEST.cur === 'idle' && MHTEST.t > 9) {
    if (d < 9 && !(MHTEST.waved > 0)) { mhPlay('wave'); MHTEST.waved = 25; }
    else if (Math.random() < 0.5) mhPlay('look', 0.5); else MHTEST.t = 0;
  }
  if (MHTEST.waved > 0) MHTEST.waved -= dt;
}
