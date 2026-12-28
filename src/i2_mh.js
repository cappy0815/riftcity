// ===================================================================
// Teil I2: MakeHuman-Figuren (Beta). Eine MakeHuman-Figur (CC0-Teile, gebaut mit MPFB) kann die Spielfigur
// ersetzen: Bewegungen werden beim Laden von einer Rocketbox-Figur übertragen, die Knochen bekommen
// zusätzlich die Bip01-Namen, damit Zielen, Greifen am Launcher, Roller und Spiegelposen weiter funktionieren.
// Einschalten: Einstellungen → „Neue Figuren (MakeHuman, Beta)“. Ohne eigene Datei bleibt die alte Figur.
// ===================================================================
// Outfits je Figur: mh2/<Figur>_<Outfit>.glb (Körper, Kleidung, Schuhe, ohne Haare), die Frisur liegt als eigene Datei
// mh2/<Figur>_h_<Frisur>.glb daneben und wird beim Laden auf dasselbe Skelett gesetzt. Die Höhe der Absätze (MH_LIFT,
// beim Bau gemessen) hebt die Figur an.
const MH_F = [['jeans', ['Jeans, top & heeled boots', 'Jeans, Top & Absatz-Boots']], ['kleid', ['Dress & high boots', 'Kleid & hohe Stiefel']],
  ['rock', ['Mini skirt & knee boots', 'Minirock & Kniestiefel']], ['sommer', ['Shorts & tank top', 'Shorts & Trägertop']],
  ['abend', ['Little black dress & pumps', 'Kleines Schwarzes & Pumps']], ['kostuem', ['Suit & stiletto booties', 'Kostüm & Stiefeletten']]];
const MH_M = [['casual', ['T-shirt & jeans', 'T-Shirt & Jeans']], ['jeans', ['Tank top & biker boots', 'Tanktop & Bikerboots']],
  ['cargo', ['Cargo trousers & shirt', 'Cargohose & Shirt']], ['polo', ['Polo & trousers', 'Polo & Stoffhose']]];
const MH_HF = [['long01', ['Long', 'Lang']], ['ponytail01', ['Ponytail', 'Pferdeschwanz']], ['braid01', ['Braid', 'Zopf']],
  ['bob01', ['Side-swept bob', 'Bob, seitlich']], ['bob02', ['Short bob', 'Kurzer Bob']], ['afro01', ['Curls', 'Locken']]];
const MH_HM = [['short01', ['Short', 'Kurz']], ['short02', ['Medium', 'Mittellang']], ['short03', ['Side fringe', 'Seitenscheitel']], ['short04', ['Very short', 'Sehr kurz']]];
const MH_HAIR_DEF = { f: 'bob01', f2: 'afro01', f3: 'long01', f4: 'ponytail01', f5: 'ponytail01', f6: 'long01', m: 'short04', m2: 'short02', m3: 'short01', m4: 'short04', m5: 'short02' };
const MH_KEYS = ['f', 'f2', 'f3', 'f4', 'f5', 'f6', 'm', 'm2', 'm3', 'm4', 'm5'];
const MH_LOOKS = Object.fromEntries(MH_KEYS.map(k => [k, (k[0] === 'f' ? MH_F : MH_M).map(([id, n]) => [id, n, `mh2/${k}_${id}.glb`, MH_LIFT[`${k}_${id}`] || 0])]));
const MH_HAIRS = Object.fromEntries(MH_KEYS.map(k => [k, (k[0] === 'f' ? MH_HF : MH_HM).map(([id, n]) => [id, n, `mh2/${k}_h_${id}.glb`])]));
const MH_FILES = {};   // feste Datei je Figur (nur für Tests, mit eingebauten Haaren)
const mhLooksOf = k => settings.mhBeta ? MH_LOOKS[k] || null : null;
const MH_SRC = { f: 'Female_Adult_03', m: 'Male_Adult_08' };
const MHC = new Map();   // Datei -> Promise { gl, clips }
const mhLookOf = o => { const L = MH_LOOKS[o.who || o.body]; return L ? L.find(l => l[0] === o.mh) || L[0] : null; };
const mhHairOf = o => { const k = o.who || o.body, H = MH_HAIRS[k]; return H ? H.find(h => h[0] === o.mhHair) || H.find(h => h[0] === MH_HAIR_DEF[k]) || H[0] : null; };
function mhFileFor(o) {
  if (!settings.mhBeta) return null;
  const k = o.who || o.body; if (MH_FILES[k]) return MH_FILES[k];
  const L = mhLookOf(o); return L ? L[2] : null;
}
const mhMats = gl => gl.scene.traverse(o => {
  if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; o.frustumCulled = false;
  const mt = o.material, hairy = /bob|long|ponytail|short0|braid|afro|eyebrow|eyelash/.test(mt.name || '');
  mt.transparent = false; mt.depthWrite = true; mt.alphaTest = hairy ? 0.45 : 0;
});
const MHH = new Map();   // Frisur-Datei -> Promise gltf
function mhLoadPlain(file) {
  if (MHH.has(file)) return MHH.get(file);
  const pr = new Promise((res, rej) => {
    const ld = new ADD.GLTFLoader(); ld.setMeshoptDecoder(ADD.MeshoptDecoder);
    ld.load((window.ASSET_URLS && window.ASSET_URLS[file]) || 'assets/people/' + file, gl => { mhMats(gl); res(gl); }, undefined, rej);
  });
  MHH.set(file, pr); return pr;
}
function mhLoadShared(file, g) {
  if (MHC.has(file)) return MHC.get(file);
  const pr = new Promise((res, rej) => {
    const url = (window.ASSET_URLS && window.ASSET_URLS[file]) || 'assets/people/' + file;
    const ld = new ADD.GLTFLoader(); ld.setMeshoptDecoder(ADD.MeshoptDecoder);
    ld.load(url, gl => {
      mhMats(gl);
      const holder = new THREE.Group();
      PEOPLE.instance(MH_SRC[g] || MH_SRC.f, holder).then(P => {
        gl.scene.updateMatrixWorld(true);
        const clips = mhRetarget(gl.scene, P, Object.keys(P.actions));
        res({ gl, clips });
      }).catch(rej);
    }, undefined, rej);
  });
  MHC.set(file, pr); return pr;
}
// Kleidungsfarben: Teil am Netznamen erkennen (0 Oberteil/Kleid, 1 Unterteil, 2 Schuhe), Farbe = Ziel x Helligkeit des Stoffs
function mhCat(n) {
  n = String(n || '').toLowerCase().replace(/^human\./, '');   // Blender-Objektnamen: „Human.<Teil>“, der Körper heißt „Human“
  if (n === 'human' || /^(short0\d|long01|bob0\d|ponytail01|braid01|afro01|eyebrow|eyelash|low-poly|teeth|tongue|base)/.test(n)) return -1;
  if (/boot|shoe|stiletto|heel|sneaker|flats|pump/.test(n)) return 2;
  if (/jeans|pants|trouser|skirt|short|cargo/.test(n)) return 1;
  if (/top|shirt|tank|polo|tee|wife|camis|dress|suit|blouse|sweater/.test(n)) return 0;
  return -1;
}
const MH_TINT = new Map();
function mhMeanLum(tex) {   // mittlere Helligkeit der Stofftextur (linear), einmal je Textur
  if (tex.userData.meanLum) return tex.userData.meanLum;
  let v = 0.5;
  try {
    const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); g.drawImage(tex.image, 0, 0, 32, 32);
    const d = g.getImageData(0, 0, 32, 32).data; let s = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 128) continue; const f = x => { x /= 255; return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; s += 0.2126 * f(d[i]) + 0.7152 * f(d[i + 1]) + 0.0722 * f(d[i + 2]); n++; }
    if (n) v = Math.max(0.02, s / n);
  } catch (e) { }
  return (tex.userData.meanLum = v);
}
function mhTint(mat, hex) {
  const key = mat.uuid + hex; if (MH_TINT.has(key)) return MH_TINT.get(key);
  const m = mat.clone(), col = new THREE.Color(hex), mean = mat.map ? mhMeanLum(mat.map) : 0.5;
  m.color.set('#ffffff');
  m.onBeforeCompile = sh => {
    sh.uniforms.mhCol = { value: col }; sh.uniforms.mhMean = { value: mean };
    sh.fragmentShader = 'uniform vec3 mhCol; uniform float mhMean;\n' + sh.fragmentShader.replace('#include <map_fragment>',
      '#include <map_fragment>\n  { float l = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)); diffuseColor.rgb = mhCol * clamp(l / mhMean, 0.0, 2.4); }');
  };
  m.customProgramCacheKey = () => 'mhTint';
  MH_TINT.set(key, m); return m;
}
async function mhCharacter(o, holder, file) {
  holder.visible = false;
  const split = !MH_FILES[o.who || o.body] && /^mh2\//.test(file), look = split ? mhLookOf(o) : null, hairE = split ? mhHairOf(o) : null;
  const [{ gl, clips }, hairGl] = await Promise.all([mhLoadShared(file, o.body), hairE ? mhLoadPlain(hairE[2]).catch(() => null) : null]);
  const root = ADD.SkeletonUtils.clone(gl.scene); root.rotation.y = Math.PI;   // Modell schaut nach +z, Spielfiguren nach -z
  if (look) root.position.y = look[3];   // Absätze: Figur anheben
  holder.add(root); holder.updateMatrixWorld(true);
  const own = {}; root.traverse(b => { if (b.isBone) own[b.name] = b; });
  if (hairGl) {   // Frisur: Knochen gleichen Namens, gleiche Ruhehaltung (gleicher Körper, gleiche Haltung beim Bau)
    let body = null; root.traverse(m => { if (m.isSkinnedMesh && (!body || m.geometry.attributes.position.count > body.geometry.attributes.position.count)) body = m; });
    const hs = ADD.SkeletonUtils.clone(hairGl.scene), list = []; hs.traverse(m => { if (m.isSkinnedMesh) list.push(m); });
    for (const m of list) { m.bind(new THREE.Skeleton(m.skeleton.bones.map(b => own[b.name] || b), m.skeleton.boneInverses), body.bindMatrix); body.parent.add(m); }
  }
  const cols = [o.cTop, o.cBot, o.cShoe].map(id => (PEOPLE.CLOTH_COLORS.find(c => c[0] === id) || [])[1] || null);
  if (cols.some(Boolean)) root.traverse(m => { if (!m.isSkinnedMesh || /pumpskin/.test(m.material.name || '')) return; const k = mhCat(m.name || m.material.name); if (k >= 0 && cols[k]) m.material = mhTint(m.material, cols[k]); });
  const bones = {}; for (const [t, s] of Object.entries(MH_MAP)) if (own[t]) bones[s] = own[t];
  Object.defineProperty(bones, '__mh', { value: true, enumerable: false });
  const mixer = new THREE.AnimationMixer(root), actions = {};
  for (const [k, c] of Object.entries(clips)) actions[k] = mixer.clipAction(c);
  await PEOPLE.precompile(root);
  holder.visible = true;
  return { root, bones, mixer, actions, gender: o.body, name: file, mh: true };
}
// Finger der MakeHuman-Hand um den Griff krümmen: Drehachse = Handbreite (Zeigefinger- zu Kleinfingeransatz)
function mhCurlFingers(B, f) {
  for (const S of ['R', 'L']) {
    const h = B[`Bip01_${S}_Hand`], a = B[`Bip01_${S}_Finger1`], b = B[`Bip01_${S}_Finger4`]; if (!h || !a || !b) continue;
    for (const k of [1, 2, 3, 4]) for (const [j, c] of [['', 0.85], ['1', 1.0], ['2', 0.7]]) {
      const fb = B[`Bip01_${S}_Finger${k}${j}`]; if (!fb) continue;
      const u = fb.userData;
      if (!u.mhAx) {   // einmal: Achse im Knochenraum und Vorzeichen (Fingerspitze soll zur Handfläche wandern)
        u.mhQ0 = fb.quaternion.clone(); fb.updateMatrixWorld(true);
        const L = a.getWorldPosition(new Vector3()).sub(b.getWorldPosition(new Vector3())).normalize();
        const qw = fb.getWorldQuaternion(new THREE.Quaternion()); u.mhAx = L.applyQuaternion(qw.invert()).normalize();
        const ch = fb.children.find(x => x.isBone), palm = h.getWorldPosition(new Vector3()).sub(B.Bip01_Pelvis.getWorldPosition(new Vector3())).multiplyScalar(-1).setY(0).normalize();
        if (ch) { const p0 = ch.getWorldPosition(new Vector3()); fb.quaternion.copy(u.mhQ0).multiply(new THREE.Quaternion().setFromAxisAngle(u.mhAx, 0.4)); fb.updateMatrixWorld(true);
          const p1 = ch.getWorldPosition(new Vector3()); u.mhSg = p1.sub(p0).dot(palm) >= 0 ? 1 : -1; fb.quaternion.copy(u.mhQ0); fb.updateMatrixWorld(true); } else u.mhSg = 1;
      }
      fb.quaternion.copy(u.mhQ0).multiply(new THREE.Quaternion().setFromAxisAngle(u.mhAx, u.mhSg * c * f));
    }
  }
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
// Ersatz-Bewegungen: das Rocketbox-„idle“ ist fast eine Standbild-Schleife (gemessen: unter 1° Bewegung an allen Gelenken),
// „listen“ ist ein ruhiges Stehen mit Gewichtsverlagerung (6–11°) und wirkt deutlich lebendiger
const MH_SUB = { idle: 'listen' };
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
  const tRest = tRoot.userData.mhRest || (tRoot.userData.mhRest = save(tSkel.bones)), sRest = save(sSkel.bones);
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
    const act = src.actions[MH_SUB[name] || name] || src.actions[name]; if (!act) continue;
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

