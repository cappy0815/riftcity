// ===================================================================
// Teil F: Portal-Launcher, Figuren (Mara & Leon), HUD, Karte, Sound, Radio
// ===================================================================
// ---------- Outfit-Katalog: Looks + Zubehör ----------
const WARD = {
  look: { label: ['Outfit', 'Outfit'], items: null },   // je Figur aus PEOPLE.OUTFITS
  glasses: { label: ['Glasses', 'Brille'], items: [['keine', ['None', 'Keine']], ['sonne', ['Sunglasses', 'Sonnenbrille']], ['pilot', ['Aviators', 'Pilotenbrille']], ['retro', ['Retro glasses', 'Retro-Brille']]] },
  head: { label: ['Head', 'Kopf'], items: [['keine', ['Nothing', 'Nichts']], ['beanie', ['Beanie', 'Mütze']], ['cap', ['Palmera cap', 'Palmera-Cap']], ['phones', ['RIFT FM headphones', 'RIFT-FM-Kopfhörer']], ['stroh', ['Straw hat', 'Strohhut']], ['bucket', ['Bucket hat', 'Fischerhut']]] },
  hair: { label: ['Hair colour', 'Haarfarbe'], items: [['natur', ['Natural', 'Natur']], ['schwarz', ['Black', 'Schwarz']], ['dunkel', ['Dark brown', 'Dunkelbraun']], ['braun', ['Brown', 'Braun']], ['kupfer', ['Copper', 'Kupfer']], ['blond', ['Blonde', 'Blond']], ['platin', ['Platinum', 'Platinblond']], ['grau', ['Grey', 'Grau']], ['pink', ['Pink', 'Pink']], ['blau', ['Blue', 'Blau']], ['violett', ['Purple', 'Lila']], ['gruen', ['Green', 'Grün']]] },
  tone: { label: ['Clothing colour', 'Kleidungsfarbe'], items: [['0', ['Original', 'Original']], ['1', ['Variant 1', 'Variante 1']], ['2', ['Variant 2', 'Variante 2']], ['3', ['Variant 3', 'Variante 3']], ['4', ['Variant 4', 'Variante 4']], ['5', ['Variant 5', 'Variante 5']]] },
  launcher: { label: ['Portal Launcher', 'Portal-Launcher'], items: [['standard', ['White', 'Weiß']], ['chrom', ['Chrome', 'Chrom']], ['gold', ['Gold', 'Gold']], ['neon', ['Neon', 'Neon']], ['carbon', ['Carbon', 'Carbon']], ['sungate', ['Sungate', 'Sungate']]] }
};
// Berufskleidung (eigene Gruppe im Kleiderschrank)
const WORKWEAR = new Set(['sport', 'bau', 'pilot', 'business', 'feuer', 'medizin', 'rettung', 'service']);
const wardItems = (cat, g) => cat === 'look' ? PEOPLE.OUTFITS[g].map(e => [e[0], e[2]]) : WARD[cat].items;
// Was muss man freischalten, und wie?
const PKG = ['Outfit package, somewhere in the city', 'Outfit-Paket, irgendwo in der Stadt'];
const UNLOCK = {
  'head:cap': ['Reward: mission “First Rift”', 'Belohnung: Aufgabe „Erster Riss“'], 'look:sport': ['Reward: mission “Express Delivery”', 'Belohnung: Aufgabe „Express-Lieferung“'],
  'look:bau': ['Reward: mission “The Construction Site”', 'Belohnung: Aufgabe „Die Baustelle“'], 'look:pilot': ['Reward: mission “Harbor Jump”', 'Belohnung: Aufgabe „Hafensprung“'],
  'look:business': ['Reward: mission “The Vault”', 'Belohnung: Aufgabe „Der Tresor“'], 'head:phones': ['Reward: co-op mission “Off Air”', 'Belohnung: Koop-Aufgabe „Sendeschluss“'],
  'glasses:pilot': PKG, 'look:party': PKG, 'look:feuer': PKG, 'glasses:retro': PKG, 'look:medizin': PKG,
  'look:service': ['Outfit package, only reachable as a pair', 'Outfit-Paket, nur zu zweit erreichbar'],
  'head:stroh': ['Side job “Photo Safari” (Kenji on the plaza)', 'Nebenaufgabe „Fotosafari“ (Kenji am Platz)'],
  'head:bucket': ['Side job “Crash Landing” (Mrs. Weber on the plaza)', 'Nebenaufgabe „Bruchlandung“ (Frau Weber am Platz)'],
  'launcher:chrom': ['Side job “City Run” (Mo on the plaza)', 'Nebenaufgabe „Stadtlauf“ (Mo am Platz)'], 'launcher:gold': ['City Run in gold time', 'Stadtlauf in Gold-Zeit'],
  'launcher:neon': ['Side job “Mixtape” (DJ Ray on the plaza)', 'Nebenaufgabe „Mixtape“ (DJ Ray am Platz)'], 'launcher:carbon': ['Find all 12 cash bundles', 'Alle 12 Geldbündel finden'],
  'launcher:sungate': ['Pass all tests in the Sungate test center', 'Alle Tests im Sungate-Testzentrum bestehen']
};
const ITEM_NAMES = { 'head:cap': ['Palmera cap', 'Palmera-Cap'], 'head:phones': ['RIFT FM headphones', 'RIFT-FM-Kopfhörer'], 'glasses:pilot': ['Aviators', 'Pilotenbrille'], 'glasses:retro': ['Retro glasses', 'Retro-Brille'], 'head:stroh': ['Straw hat', 'Strohhut'], 'head:bucket': ['Bucket hat', 'Fischerhut'], 'launcher:chrom': ['Launcher in chrome', 'Launcher in Chrom'], 'launcher:gold': ['Launcher in gold', 'Launcher in Gold'], 'launcher:neon': ['Launcher in neon', 'Launcher in Neon'], 'launcher:carbon': ['Launcher in carbon', 'Launcher in Carbon'], 'launcher:sungate': ['Launcher in Sungate colors', 'Launcher in Sungate-Farben'] };
function itemName(key) {
  if (key.startsWith('look:')) { const e = PEOPLE.outfitEntry(heroGender(state.char), key.slice(5)); return L(`Outfit “${e[2][0]}”`, `Outfit „${e[2][1]}“`); }
  return tx(ITEM_NAMES[key]) || key;
}
const OUTFIT_DEF = { f: { body: 'f', who: 'f', look: 'freizeit', glasses: 'keine', head: 'keine', hair: 'natur', tone: '0', launcher: 'standard' }, m: { body: 'm', who: 'm', look: 'freizeit', glasses: 'sonne', head: 'keine', hair: 'natur', tone: '0', launcher: 'standard' } };
const HERO_KEYS = Object.keys(PEOPLE.HEROES);
const heroGender = k => PEOPLE.heroOf(k).g;
const CHAR_NAMES = Object.fromEntries(HERO_KEYS.map(k => [k, PEOPLE.HEROES[k].name]));
// Eigene Namen für die Figuren (Kleiderschrank → ✎): leer = Standardname
const charName = k => { const n = state.names && state.names[k]; return typeof n === 'string' && n.trim() ? n.trim().slice(0, 16) : CHAR_NAMES[k] || CHAR_NAMES.f; };
function sanitizeOutfit(o) {
  const b = o && o.body === 'm' ? 'm' : 'f', r = Object.assign({}, OUTFIT_DEF[b]);
  if (!o || typeof o !== 'object') return r;
  if (PEOPLE.HEROES[o.who] && PEOPLE.HEROES[o.who].g === b) r.who = o.who;
  for (const k of ['look', 'glasses', 'head', 'hair', 'tone', 'launcher']) if (wardItems(k, b).some(([id]) => id === String(o[k]))) r[k] = String(o[k]);
  // Unterteil und Schuhe aus einem anderen Outfit ('' = wie das Oberteil bzw. dessen Voreinstellung)
  for (const k of ['bottom', 'shoes']) if (o[k] && (wardItems('look', b).some(([id]) => id === String(o[k])) || (k === 'shoes' && PEOPLE.SHOE_STYLES[b][o[k]]))) r[k] = String(o[k]);
  for (const k of ['cTop', 'cBot', 'cShoe']) if (o[k] && PEOPLE.CLOTH_COLORS.some(([id]) => id === String(o[k]))) r[k] = String(o[k]);   // Farbe je Kleidungsstück
  if (o.mh && /^[a-z0-9_]{1,24}$/.test(String(o.mh))) r.mh = String(o.mh);   // Outfit der neuen MakeHuman-Figuren
  if (o.mhHair && /^[a-z0-9_]{1,24}$/.test(String(o.mhHair))) r.mhHair = String(o.mhHair);   // und ihre Frisur
  for (const k of ['mhTop', 'mhBot', 'mhDress', 'mhShoe']) if (k in o && /^[a-z0-9_]{0,24}$/.test(String(o[k]))) r[k] = String(o[k]);   // einzeln gewählte Teile
  for (const k of MH_BODY_KEYS) if (k in o) { const v = Number(o[k]); if (Number.isFinite(v) && v) r[k] = Math.round(clamp(v, -1, 1) * 100) / 100; }   // Körper-Regler der neuen Figuren
  return r;
}

// ---------- Portal-Launcher (Zweihand-Gerät, kein Schießeisen) ----------
const darker = (hex, k) => { _tmpc.set(hex).multiplyScalar(k); return [_tmpc.r, _tmpc.g, _tmpc.b]; };
const launcherGlow = new THREE.MeshBasicMaterial({ color: '#26e6ff', toneMapped: false });
const LAUNCHER_MATS = {
  shell: new THREE.MeshPhysicalMaterial({ color: '#f1f1ee', roughness: 0.26, metalness: 0.05, clearcoat: 0.9, clearcoatRoughness: 0.12 }),
  dark: new THREE.MeshStandardMaterial({ color: '#25272d', roughness: 0.4, metalness: 0.6 }),
  rubber: new THREE.MeshStandardMaterial({ color: '#17181b', roughness: 0.85 }),
  glass: new THREE.MeshPhysicalMaterial({ color: '#cfefff', roughness: 0.05, transparent: true, opacity: 0.3, depthWrite: false }),
  accent: new THREE.MeshStandardMaterial({ color: '#ff7a1a', roughness: 0.45 })
};
// Lackierungen (freischaltbar)
const LAUNCHER_SKINS = {
  standard: null,
  chrom: { shell: ['#e9edf2', 0.06, 1], accent: '#2f80ff', dark: ['#2b2f36', 0.25, 0.9] },
  gold: { shell: ['#e2b347', 0.16, 1], accent: '#111111', dark: ['#2a2219', 0.35, 0.7] },
  neon: { shell: ['#17181f', 0.3, 0.2], accent: '#ff2bd6', dark: ['#0c0d11', 0.4, 0.5], emi: '#ff2bd6' },
  carbon: { shell: ['#26282c', 0.42, 0.15], accent: '#7dff6a', dark: ['#121315', 0.5, 0.6], carbon: true },
  sungate: { shell: ['#f6f2ea', 0.3, 0.05], accent: '#ffc93c', dark: ['#16213e', 0.35, 0.5], emi: '#ff9a3d' }
};
const skinMats = {};
function launcherMats(skin) {
  const S = LAUNCHER_SKINS[skin]; if (!S) return LAUNCHER_MATS;
  if (skinMats[skin]) return skinMats[skin];
  const M = Object.assign({}, LAUNCHER_MATS);
  M.shell = new THREE.MeshPhysicalMaterial({ color: S.shell[0], roughness: S.shell[1], metalness: S.shell[2], clearcoat: 1, clearcoatRoughness: 0.1 });
  if (S.carbon) { M.shell.map = canvasTex(128, 128, (g, w, h) => { for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) { const a = ((x + y) / 8) % 2; g.fillStyle = a ? '#2c2f34' : '#1b1d20'; g.fillRect(x, y, 8, 8); g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(x, y, a ? 8 : 2, a ? 2 : 8); } }); M.shell.map.repeat.set(3, 3); M.shell.color.set('#ffffff'); }
  M.dark = new THREE.MeshStandardMaterial({ color: S.dark[0], roughness: S.dark[1], metalness: S.dark[2] });
  M.accent = new THREE.MeshStandardMaterial({ color: S.accent, roughness: 0.4, emissive: S.emi || '#000000', emissiveIntensity: S.emi ? 1.4 : 0 });
  return (skinMats[skin] = M);
}
function buildLauncher(detail = 1, glowMat = launcherGlow, skin = 'standard') {
  const g = new THREE.Group(), seg = detail ? 32 : 14, M = launcherMats(skin);
  const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; g.add(m); return m; };
  // Hauptkörper
  const prof = [[0, 0.17], [0.03, 0.165], [0.048, 0.14], [0.062, 0.09], [0.068, 0.03], [0.068, -0.04], [0.062, -0.11], [0.054, -0.18], [0.049, -0.23], [0.046, -0.25], [0, -0.252]].map(([r, z]) => new THREE.Vector2(r, z));
  add(new THREE.LatheGeometry(prof, seg), M.shell, 0, 0, 0, -Math.PI / 2);
  add(new THREE.CylinderGeometry(0.0705, 0.0705, 0.04, seg), M.dark, 0, 0, -0.05, Math.PI / 2);
  for (const z of [-0.072, -0.028]) add(new THREE.TorusGeometry(0.071, 0.003, 6, seg), glowMat, 0, 0, z);
  for (let i = 0; i < 5; i++) add(roundedBoxGeo(0.006, 0.03, 0.012, 0.002, 1), M.dark, 0.066, 0.0, 0.0 + i * 0.022, 0, 0, 0);   // Lüftungsschlitze
  // Schiene, Anzeige, Visier
  add(roundedBoxGeo(0.032, 0.018, 0.3, 0.006, 2), M.dark, 0, 0.068, -0.04);
  if (detail) for (let i = 0; i < 9; i++) add(new THREE.BoxGeometry(0.036, 0.006, 0.01), M.dark, 0, 0.079, -0.17 + i * 0.032);
  add(roundedBoxGeo(0.05, 0.034, 0.064, 0.01, 2), M.dark, 0, 0.088, 0.085);
  add(new THREE.PlaneGeometry(0.04, 0.026), glowMat, 0, 0.088, 0.0535, 0, Math.PI, 0);
  add(new THREE.TorusGeometry(0.014, 0.003, 6, 16), M.dark, 0, 0.1, -0.15);
  // Energiezelle mit Leuchtkern (seitliches Fenster)
  add(new THREE.CapsuleGeometry(0.014, 0.11, 6, 12), glowMat, 0.05, 0.022, -0.08, Math.PI / 2, 0, 0);
  add(new THREE.CapsuleGeometry(0.021, 0.12, 6, 14), M.glass, 0.05, 0.022, -0.08, Math.PI / 2, 0, 0);
  add(roundedBoxGeo(0.04, 0.07, 0.06, 0.01, 2), M.dark, 0, -0.085, -0.04);
  add(new THREE.BoxGeometry(0.042, 0.006, 0.05), glowMat, 0, -0.1, -0.04);
  // Emitter mit drei Zinken
  add(new THREE.CylinderGeometry(0.046, 0.038, 0.06, seg), M.dark, 0, 0, -0.28, Math.PI / 2);
  add(new THREE.TorusGeometry(0.046, 0.007, 8, seg), M.dark, 0, 0, -0.31);
  add(new THREE.CircleGeometry(0.034, seg), glowMat, 0, 0, -0.3105);
  for (let i = 0; i < 3; i++) {
    const a = i / 3 * Math.PI * 2 + Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
    const curve = new THREE.CubicBezierCurve3(new Vector3(ca * 0.044, sa * 0.044, -0.29), new Vector3(ca * 0.08, sa * 0.08, -0.33), new Vector3(ca * 0.07, sa * 0.07, -0.39), new Vector3(ca * 0.028, sa * 0.028, -0.415));
    add(new THREE.TubeGeometry(curve, 16, 0.008, 8), M.dark, 0, 0, 0);
    add(new THREE.SphereGeometry(0.0105, 10, 8), M.accent, ca * 0.028, sa * 0.028, -0.415);
  }
  // Pistolengriff + Abzugsbügel, vorderer Griff
  add(roundedBoxGeo(0.034, 0.115, 0.048, 0.014, 2), M.rubber, 0, -0.1, 0.075, 0.28);
  add(new THREE.TorusGeometry(0.03, 0.005, 6, 16, Math.PI), M.dark, 0, -0.058, 0.025, 0, Math.PI / 2, Math.PI);
  add(roundedBoxGeo(0.008, 0.024, 0.012, 0.003, 1), M.accent, 0, -0.062, 0.024);
  add(roundedBoxGeo(0.032, 0.09, 0.038, 0.013, 2), M.rubber, 0, -0.09, -0.16, -0.08);
  // Schulterstütze
  for (const y of [0.03, -0.03]) add(new THREE.CylinderGeometry(0.01, 0.01, 0.15, 12), M.shell, 0, y, 0.235, Math.PI / 2);
  add(roundedBoxGeo(0.044, 0.125, 0.045, 0.017, 2), M.shell, 0, -0.005, 0.3);
  add(roundedBoxGeo(0.046, 0.13, 0.016, 0.007, 2), M.rubber, 0, -0.005, 0.326);
  add(roundedBoxGeo(0.03, 0.022, 0.09, 0.008, 2), M.accent, 0, 0.045, 0.26);
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new Vector3(-0.055, -0.02, 0.05), new Vector3(-0.066, -0.05, 0.13), new Vector3(-0.03, -0.05, 0.22)]), 14, 0.006, 6), M.rubber, 0, 0, 0);
  g.userData = { gripR: new Vector3(0, -0.1, 0.075), gripL: new Vector3(0, -0.09, -0.16), butt: new Vector3(0, 0, 0.33), muzzle: new Vector3(0, 0, -0.42), glowMat };
  return g;
}

// ---------- Figuren (Rocketbox-Menschen, siehe Teil I) ----------
let warmT = 0;
function makeAvatar(outfit, name, glowCol = '#26e6ff') {
  const o = sanitizeOutfit(outfit);
  const g = new THREE.Group(), holder = new THREE.Group(); g.add(holder);
  const gm = new THREE.MeshBasicMaterial({ color: glowCol, toneMapped: false });
  const piv = new THREE.Group(), L = buildLauncher(0, gm, o.launcher); piv.add(L); g.add(piv); piv.visible = false;
  L.position.set(0, 0, -L.userData.butt.z);
  const emitter = new THREE.Object3D(); emitter.position.copy(L.userData.muzzle); L.add(emitter);
  g.userData = { ready: false, outfit: o, launcher: L, pivot: piv, glowMat: gm, emitter, aim: 0, state: '', layer: 0 };
  if (name) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: textTex(name, { w: 512, h: 96, size: 64, weight: '700', font: 'Oswald, Arial', color: glowCol, glow: '#000', stroke: '#000' }), depthWrite: false, depthTest: true }));
    sp.scale.set(2.4, 0.45, 1); sp.position.y = 2.15; g.add(sp);
  }
  const model = PEOPLE.outfitModel(o.body, o.look), mhf = mhFileFor(o);
  (mhf ? mhCharacter(o, holder, mhf) : PEOPLE.character(o, holder)).then(P => {
    if (g.userData.disposed) return;
    if (!P.mh) PEOPLE.attachAccessories(P, o, gm);
    Object.assign(g.userData, P, { ready: true });
    clearTimeout(warmT); warmT = setTimeout(() => { if (typeof warmPortalShaders === 'function') warmPortalShaders(); }, 800);   // neue Figur: Portal-Shader nachziehen
    if (g.userData.layer) g.traverse(x => x.layers.set(g.userData.layer));
  }).catch(e => console.warn('Character model failed to load', model, e));
  scene.add(g); return g;
}
function setAvatarLayer(g, layer) { g.userData.layer = layer; g.traverse(x => x.layers.set(layer)); }
function disposeAvatar(g) { g.userData.disposed = true; scene.remove(g); g.traverse(o => { if (o.isSprite) o.material.map?.dispose(); }); g.userData.mixer?.stopAllAction(); PEOPLE.releaseCharacter(g); }
// Grundbewegung wählen und weich überblenden
function playState(U, st, ts = 1) {
  const A = U.actions; if (!A[st]) st = 'idle';
  if (U.state !== st) {
    const next = A[st]; next.reset(); next.setEffectiveWeight(1); next.play();
    if (U.state && A[U.state]) A[U.state].crossFadeTo(next, 0.22, false); else next.fadeIn(0.15);
    U.state = st;
  }
  A[st].timeScale = ts;
}
const _qh = new Quaternion(), _hlx = new Vector3(), _gp = new Vector3(), _pole = new Vector3(), _ax = new Vector3(), _sh = new Vector3(), _qa = new Quaternion(), _qm = new Quaternion(), _up = new Vector3(0, 1, 0);
// Modelposen vor dem Spiegel: Hände per Gelenkberechnung an Hüfte, Arme oder Gesicht, Becken leicht gekippt, Kopf gedreht
const _mpP = new Vector3(), _mpF = new Vector3(), _mpR = new Vector3(), _mpU = new Vector3(0, 1, 0), _mpT = new Vector3(), _mpO = new Vector3(), _mpQ = new Quaternion();
const MP_BONES = new Set();
function modelPoseReset() {   // Pose beendet: gedrehte Knochen, die keine Animation zurücksetzt, wieder gerade stellen
  for (const b of MP_BONES) { const u = b.userData; if (u.mpAfter && b.quaternion.equals(u.mpAfter)) b.quaternion.copy(u.mpBefore); u.mpAfter = null; }
  MP_BONES.clear();
}
// Sitzen auf dem Sofa (auf die Sitz-Animation): Frauen schlagen das rechte Bein über das linke, Männer sitzen breitbeinig,
// zurückgelehnt, den rechten Arm auf der Lehne. Winkel in Bogenmaß um die Achsen der Figur (_mpF vorne, _mpR rechts, _mpU oben):
// Oberschenkel [Hochachse (+ = nach links), anheben (+ = Knie hoch)], Unterschenkel [vor (+) / zurück, seitlich (+ = nach links)]
const SOFA_POSE = {
  sofaF: { lean: 0.2, thighR: [0.42, 0.36], calfR: [-0.32, 0.1], thighL: [0.06, 0], calfL: [0.42, 0], head: -0.1 },
  sofaM: { lean: 0.3, thighR: [-0.24, 0.02], thighL: [0.24, 0.02], calfR: [0.26, 0.05], calfL: [0.26, -0.05], head: 0.02 }
};
const _sfT = new Vector3(), _sfA = new Vector3(), _sfP = new Vector3();
function sofaPose(av, B, kind, tilt) {
  const P = SOFA_POSE[kind];
  tilt(B.Bip01_Spine1, _mpR, P.lean * 0.5); tilt(B.Bip01_Spine2, _mpR, P.lean * 0.5);
  for (const S of ['R', 'L']) {
    const th = P['thigh' + S], ca = P['calf' + S], T = B[`Bip01_${S}_Thigh`], C = B[`Bip01_${S}_Calf`];
    if (th && T) { tilt(T, _mpU, th[0]); tilt(T, _mpR, th[1]); }
    if (ca && C) { tilt(C, _mpR, -ca[0]); tilt(C, _mpF, ca[1]); }
  }
  tilt(B.Bip01_Head, _mpR, P.head);
  if (av.userData.sofaPos) sofaFit(av, B, av.userData.sofaPos, kind);   // Hüfte aufs Polster, Standbein auf den Boden (vor den Händen)
  av.updateMatrixWorld(true);
  const arm = (S, t, pr, pu, pf) => { _sfP.set(0, 0, 0).addScaledVector(_mpR, pr).addScaledVector(_mpU, pu).addScaledVector(_mpF, pf).normalize(); ikArm(B[`Bip01_${S}_UpperArm`], B[`Bip01_${S}_Forearm`], B[`Bip01_${S}_Hand`], t.clone(), _sfP.clone()); };
  if (kind === 'sofaF' && B.Bip01_R_Calf && B.Bip01_R_Thigh) {   // Hände locker auf dem oberen Bein: rechts aufs Knie, links auf den Oberschenkel
    B.Bip01_R_Calf.getWorldPosition(_sfT); B.Bip01_R_Thigh.getWorldPosition(_sfA);
    arm('R', _sfP.copy(_sfT).lerp(_sfA, 0.12).addScaledVector(_mpU, 0.07).addScaledVector(_mpR, 0.03).clone(), 0.7, -0.6, 0.2);
    arm('L', _sfP.copy(_sfT).lerp(_sfA, 0.42).addScaledVector(_mpU, 0.08).addScaledVector(_mpR, -0.02).clone(), -0.7, -0.6, 0.2);
  } else if (kind === 'sofaM' && B.Bip01_Spine2) {   // rechter Unterarm auf der Lehne, linke Hand auf dem Oberschenkel
    const O = SOFA.on;
    if (O && av === myAvatar) {   // Lehnenoberkante aus der Sofa-Geometrie: 0,87 m hoch, Mitte 0,38 m hinter der Sofamitte
      const f = _sfA.set(Math.sin(O.S.ry), 0, Math.cos(O.S.ry)), back = O.lz + 0.38;
      _sfT.set(O.seat.x, O.y0 - 0.9 + 0.95, O.seat.z).addScaledVector(f, -back).addScaledVector(_mpR, 0.5);
      arm('R', _sfT, 1, 0.1, -0.7);
    }
    if (B.Bip01_L_Calf && B.Bip01_L_Thigh) { B.Bip01_L_Calf.getWorldPosition(_sfT); B.Bip01_L_Thigh.getWorldPosition(_sfA); arm('L', _sfP.copy(_sfT).lerp(_sfA, 0.3).addScaledVector(_mpU, 0.08).clone(), -0.7, -0.6, 0.2); }
  }
}
// Auf dem Sofa: die Figur so verschieben, dass die Hüftgelenke auf dem Polster vor der Lehne liegen (für jede Figur und Absatzhöhe gleich),
// dann das Standbein so beugen, dass der Fuß den Boden erreicht. Maße aus fSofa: Polster oben 0,48 m, Rückenkissen vorne 0,08 hinter der Sofamitte,
// der Sitzplatz (pos) liegt SOFA_LZ vor der Sofamitte, pos.y = Boden + 0,9 + SOFA_DY.
const SOFA_FIT = { hipUp: 0.09, hipBack: 0.13, seat: 0.48, cushion: 0.08 };   // Polster oben, Rückenkissen vorne (hinter der Sofamitte)
const _sfH = new Vector3(), _sfL = new Vector3(), _sfK = new Vector3(), _sfF = new Vector3(), _sfQ = new Quaternion();
function sofaFit(av, B, pos, kind) {
  const TL = B.Bip01_L_Thigh, TR = B.Bip01_R_Thigh; if (!TL || !TR) return;
  av.updateMatrixWorld(true);
  TL.getWorldPosition(_sfH); TR.getWorldPosition(_sfL); _sfH.add(_sfL).multiplyScalar(0.5);
  const floor = pos.y - 0.9 - SOFA_DY, back = SOFA_LZ + SOFA_FIT.cushion - SOFA_FIT.hipBack;   // vom Sitzplatz zurück bis vors Rückenkissen
  _sfK.set(pos.x, floor + SOFA_FIT.seat + SOFA_FIT.hipUp, pos.z).addScaledVector(_mpF, -back);
  av.position.add(_sfK.sub(_sfH)); av.updateMatrixWorld(true);
  // Standbein (Frauen: links, Männer: beide): Fuß per Bein-IK auf den Boden stellen (Knöchel 8 cm über dem Boden plus Absatz), Knie zeigt nach vorn
  const U = av.userData, lift = U.mh && U.root ? U.root.position.y : U.heel ? U.heel.lift : 0, want = floor + 0.08 + lift;
  for (const S of kind === 'sofaF' ? ['L'] : ['L', 'R']) {
    const T = B[`Bip01_${S}_Thigh`], C = B[`Bip01_${S}_Calf`], F = B[`Bip01_${S}_Foot`]; if (!T || !C || !F) continue;
    F.getWorldPosition(_sfF); if (Math.abs(_sfF.y - want) < 0.01) continue;
    _sfF.y = want;
    for (const bn of [T, C]) if (!bn.userData.mpBefore) bn.userData.mpBefore = bn.quaternion.clone();
    ikArm(T, C, F, _sfF.clone(), _sfL.copy(_mpF).addScaledVector(_mpU, 0.25).normalize());
    for (const bn of [T, C]) { (bn.userData.mpAfter || (bn.userData.mpAfter = new Quaternion())).copy(bn.quaternion); MP_BONES.add(bn); }
    av.updateMatrixWorld(true);
  }
}
function modelPose(av, B, kind) {
  if (!B.Bip01_Pelvis || !B.Bip01_R_UpperArm || !B.Bip01_L_UpperArm || !B.Bip01_Spine2 || !B.Bip01_Head) return;
  av.updateMatrixWorld(true);
  _mpF.set(0, 0, -1).applyQuaternion(av.quaternion); _mpR.set(1, 0, 0).applyQuaternion(av.quaternion);
  // Drehung pro Bild auf den Stand vor der letzten Drehung, wenn die Animation den Knochen nicht selbst zurücksetzt
  // (sonst addiert sich der Winkel Bild für Bild)
  const tilt = (bone, axis, a) => {
    if (!bone) return; const u = bone.userData;
    if (u.mpAfter && bone.quaternion.equals(u.mpAfter)) bone.quaternion.copy(u.mpBefore);
    (u.mpBefore || (u.mpBefore = new Quaternion())).copy(bone.quaternion);
    bone.updateMatrixWorld(true); rotateBoneWorld(bone, _mpQ.setFromAxisAngle(axis, a));
    (u.mpAfter || (u.mpAfter = new Quaternion())).copy(bone.quaternion); MP_BONES.add(bone);
  };
  const hand = (side, base, r, u, f, pr, pu, pf) => {   // side 1 = rechts, -1 = links; Ziel relativ zu einem Knochen
    const S = side > 0 ? 'R' : 'L';
    base.getWorldPosition(_mpT); _mpT.addScaledVector(_mpR, r * side).addScaledVector(_mpU, u).addScaledVector(_mpF, f);
    _mpO.set(0, 0, 0).addScaledVector(_mpR, pr * side).addScaledVector(_mpU, pu).addScaledVector(_mpF, pf).normalize();
    ikArm(B[`Bip01_${S}_UpperArm`], B[`Bip01_${S}_Forearm`], B[`Bip01_${S}_Hand`], _mpT.clone(), _mpO.clone());
  };
  // Gewicht aufs rechte Bein: Becken kippt, Oberkörper gleicht aus
  if (kind === 'hip' || kind === 'shoulder' || kind === 'hips') { tilt(B.Bip01_Pelvis, _mpF, -0.07); tilt(B.Bip01_Spine1, _mpF, 0.09); }
  if (kind === 'hip') { hand(1, B.Bip01_Pelvis, 0.21, 0.07, 0.0, 1, -0.2, -0.7); tilt(B.Bip01_Head, _mpF, 0.08); }
  else if (kind === 'hips') { hand(1, B.Bip01_Pelvis, 0.21, 0.07, 0.0, 1, -0.2, -0.7); hand(-1, B.Bip01_Pelvis, 0.21, 0.07, 0.0, 1, -0.2, -0.7); }
  else if (kind === 'shoulder') {   // Rücken zum Spiegel, Blick über die Schulter zurück
    hand(-1, B.Bip01_Pelvis, 0.21, 0.07, 0.0, 1, -0.2, -0.7);
    tilt(B.Bip01_Spine2, _mpU, -0.35); tilt(B.Bip01_Neck, _mpU, -0.45); tilt(B.Bip01_Head, _mpU, -0.5);
  }
  else if (kind === 'selfie') {   // Handy vors Gesicht halten (Spiegel-Selfie), andere Hand locker an die Hüfte
    hand(1, B.Bip01_Head, 0.13, -0.1, 0.34, -0.3, 0.15, -1); hand(-1, B.Bip01_Pelvis, 0.21, 0.07, 0.0, 1, -0.2, -0.7);
  }
  else if (kind === 'cross') {   // Arme verschränkt
    hand(1, B.Bip01_Spine2, -0.11, -0.12, 0.2, 0.6, -0.8, 0.2); hand(-1, B.Bip01_Spine2, -0.1, -0.17, 0.17, 0.6, -0.8, 0.2);
  }
  else if (kind === 'sofaF' || kind === 'sofaM') sofaPose(av, B, kind, tilt);
  else if (kind === 'glasses') {   // Hand an die Brille, Kopf leicht geneigt
    tilt(B.Bip01_Head, _mpF, -0.1); hand(1, B.Bip01_Head, 0.07, 0.04, 0.11, 0.7, -1, 0.1); hand(-1, B.Bip01_Pelvis, 0.21, 0.07, 0.0, 1, -0.2, -0.7);
  }
}
// Taschenlampe: rechte Hand vor die Brust (mit dem Blick etwas höher/tiefer), Handy in der Hand, Lichtquelle an der Handyrückseite
const _faT = new Vector3(), _faP = new Vector3(), _faS = new Vector3(), _faQ = new Quaternion();
function flashArm(av, U, B, on, pitch) {
  if (!on || !B.Bip01_R_UpperArm || !B.Bip01_R_Forearm || !B.Bip01_R_Hand || !B.Bip01_Spine2) { if (U.flashPh) U.flashPh.visible = false; U.flashP = null; return; }
  if (!U.flashPh) {
    const g = new THREE.Group(), body = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.148, 0.009), new THREE.MeshStandardMaterial({ color: '#1b1d22', roughness: 0.35, metalness: 0.3 }));
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.064, 0.136), new THREE.MeshBasicMaterial({ color: '#b9c0cf' })); scr.position.z = 0.0047;
    const led = new THREE.Mesh(new THREE.CircleGeometry(0.005, 12), new THREE.MeshBasicMaterial({ color: '#ffffff' })); led.position.set(-0.022, 0.058, -0.0047); led.rotation.y = Math.PI;
    g.add(body, scr, led); g.userData.noBack = true; av.add(g); U.flashPh = g;
  }
  av.updateMatrixWorld(true);
  const side = av.worldToLocal(B.Bip01_R_UpperArm.getWorldPosition(_faS)).x >= 0 ? 1 : -1;
  const chest = av.worldToLocal(B.Bip01_Spine2.getWorldPosition(_faP));
  const p = clamp(pitch, -0.8, 0.8);
  // Ziel in Figur-Koordinaten (vorn = -z), dann in Welt; Ellbogen nach außen-unten
  _faT.set(chest.x + side * 0.13, chest.y + 0.02 + p * 0.12, chest.z - 0.3).applyAxisAngle(_up, -U.leg); av.localToWorld(_faT);
  _pole.set(side * 0.8, -1, 0.35).applyAxisAngle(_up, -U.leg).applyQuaternion(av.quaternion).normalize();
  ikArm(B.Bip01_R_UpperArm, B.Bip01_R_Forearm, B.Bip01_R_Hand, _faT.clone(), _pole.clone());
  curlFingers(B, 0.7);
  // Handy etwas vor der Hand, Bildschirm zur Figur, mit dem Blick gekippt
  av.updateMatrixWorld(true); B.Bip01_R_Hand.getWorldPosition(_faP); av.worldToLocal(_faP);
  const ph = U.flashPh; ph.visible = true;
  ph.position.copy(_faP).add(_faS.set(-side * 0.03, 0.035, -0.045).applyAxisAngle(_up, -U.leg));
  ph.quaternion.setFromAxisAngle(_up, -U.leg).multiply(_faQ.setFromAxisAngle(_faS.set(1, 0, 0), -0.25 + p * 0.6));
  ph.updateMatrixWorld(true);
  U.flashP = (U.flashP || new Vector3()).set(-0.022, 0.058, -0.012); ph.localToWorld(U.flashP);
}
// hinterste Stelle von Körper und Kleidung am oberen Rücken (Figur-Koordinaten wie beim Werfer: +z = hinten), aus den gehäuteten Punkten
const _bsV = new Vector3();
function backSurfaceZ(av, U, B) {
  if (!B.Bip01_Spine2 || !B.Bip01_Neck) return -1e9;
  av.updateMatrixWorld(true);
  const loc = v => av.worldToLocal(v).applyAxisAngle(_up, U.leg);
  // nur zwischen Schulterblättern und Taille, wo der Werfer aufliegt (Kapuze, Kragen und Haare im Nacken zählen nicht)
  const y0 = loc(B.Bip01_Spine2.getWorldPosition(_bsV)).y - 0.2, y1 = loc(B.Bip01_Neck.getWorldPosition(_bsV)).y - 0.09;
  const Z = [];
  av.traverse(m => {
    if (!m.isSkinnedMesh || !m.visible || m === U.launcher || !m.geometry.attributes.position) return;
    let o = m; while (o && o !== av) { if (o === U.launcher || o.userData.noBack) return; o = o.parent; }
    const n = m.geometry.attributes.position.count, step = Math.max(1, Math.floor(n / 6000));
    for (let i = 0; i < n; i += step) {
      m.getVertexPosition(i, _bsV); loc(_bsV.applyMatrix4(m.matrixWorld));
      if (_bsV.y > y0 && _bsV.y < y1 && Math.abs(_bsV.x) < 0.16) Z.push(_bsV.z);
    }
  });
  if (!Z.length) return -1e9;
  Z.sort((a, b) => a - b); return Z[Math.floor(Z.length * 0.97)];   // einzelne abstehende Punkte (Kordeln, Haarspitzen) nicht mitzählen
}
const _hfz = new Vector3(), _hpw = new Vector3();
function animateAvatar(av, pos, yaw, pitch, speed, crouch, dt, opt = {}) {
  const U = av.userData, R = opt.ride;
  av.position.set(pos.x, pos.y - (crouch ? 0.55 : 0.9) + (U.heel ? U.heel.lift : 0), pos.z);   // hohe Absätze heben die Figur an
  // Valley: unebener Boden – so weit anheben, dass kein Fuß im Hang verschwindet (Füße liegen höchstens ~17 cm von der Mitte)
  if (VAL.h && pos.x > VAL.x0 && pos.x < VAL.x1 && pos.z > VAL.z0 && pos.z < VAL.z1) {
    const fy = pos.y - (crouch ? 0.55 : 0.9); let hi = -1e9;
    for (const [dx, dz] of [[0, 0], [0.17, 0], [-0.17, 0], [0, 0.17], [0, -0.17]]) { const h = valleyY(pos.x + dx, pos.z + dz); if (h !== null && h > hi) hi = h; }
    if (hi > fy && hi - fy < 0.15) av.position.y += hi - fy;
  }
  av.rotation.order = 'YXZ'; av.rotation.set(0, yaw, R ? (R.lean || 0) : 0);
  if (R) { av.position.x += Math.sin(yaw) * 0.02; av.position.z += Math.cos(yaw) * 0.02; av.position.y -= 0.035; }   // Fahrer steht mittig auf dem Trittbrett, Knie leicht gebeugt
  U.aim = Math.max(0, U.aim - dt);
  // Bewegungsrichtung aus der Positionsänderung (geglättet; Sprünge wie Teleports zählen nicht)
  if (!U.pp) { U.pp = new Vector3(); U.vx = U.vz = 0; U.leg = 0; U.back = false; }
  else if (opt.vel) { const k = Math.min(1, dt * 10); U.vx += (opt.vel.x - U.vx) * k; U.vz += (opt.vel.z - U.vz) * k; }   // eigene Figur: echte Geschwindigkeit (ruhiger)
  else { const ix = 1 / Math.max(dt, 1e-3), vx = (pos.x - U.pp.x) * ix, vz = (pos.z - U.pp.z) * ix; if (vx * vx + vz * vz < 400) { const k = Math.min(1, dt * 6); U.vx += (vx - U.vx) * k; U.vz += (vz - U.vz) * k; } }
  U.pp.copy(pos);
  if (!U.ready) return;
  let st = 'idle', ts = 1;
  if (opt.anim) st = opt.anim;
  else if (R) st = 'idle';
  else if (crouch) st = 'crouch';
  else if (opt.air) { st = 'run'; ts = 0.35; }
  // Tempo der Clips (am Fuß gemessen): Gehen ~1,25 m/s, Joggen ~2,9 m/s, Rennen ~5,5 m/s; Schrittfrequenz nur maßvoll hochdrehen
  else if (speed > 5.2) { st = 'sprint'; ts = clamp(speed / 5.6, 0.9, 1.4); }
  else if (speed > 3.5) { st = 'run'; ts = clamp(speed / 3.0, 0.9, 1.5); }
  else if (speed > 0.35) { st = 'walk'; ts = clamp(speed / 1.55, 0.6, 2.0); }   // flottes Gehen bis ~3,2 m/s, noch kein Joggen
  // Schräg/seitlich laufen: Beine drehen in die Laufrichtung (rückwärts: Schritte rückwärts), der Oberkörper bleibt beim Blick
  // Ohne Zielen dreht sich in der Außenansicht die ganze Figur in die Laufrichtung (kein Verdrehen in der Hüfte, kein Rückwärtsrennen).
  // Beim Zielen (gerade geschossen, Zoom, Kiste in der Hand) bleibt der Oberkörper beim Blick und nur die Beine drehen mit.
  const fp = opt.fp || !!opt.fpL, moving = !fp && !R && !opt.anim && (st === 'walk' || st === 'run' || st === 'sprint' || (st === 'crouch' && speed > 0.4)) && U.vx * U.vx + U.vz * U.vz > 0.8;
  const free = !fp && !opt.aiming && U.aim <= 0 && !R && !opt.anim;
  let legT = 0, turnT = free ? (U.turn || 0) : 0;
  if (moving) {
    let rel = Math.atan2(-U.vx, -U.vz) - yaw; rel = Math.atan2(Math.sin(rel), Math.cos(rel));
    if (free) { turnT = rel; U.back = false; }
    else if (!opt.air) {
      // rückwärts mit Hysterese, damit es an der Grenze nicht hin- und herspringt
      if (!U.back && Math.abs(rel) > 2.1) U.back = true; else if (U.back && Math.abs(rel) < 1.7) U.back = false;
      if (U.back) { rel = Math.atan2(Math.sin(rel - Math.PI), Math.cos(rel - Math.PI)); if (st === 'sprint') st = 'run'; ts = -ts; }
      legT = clamp(rel, -0.95, 0.95);
    }
  } else U.back = false;
  { let d = turnT - (U.turn || 0); d = Math.atan2(Math.sin(d), Math.cos(d)); U.turn = (U.turn || 0) + d * Math.min(1, dt * (free ? 7 : 12)); if (Math.abs(U.turn) < 0.002 && !free) U.turn = 0; }
  U.leg += (legT - U.leg) * Math.min(1, dt * 6);
  if (Math.abs(U.leg) < 0.002) U.leg = 0;
  av.rotation.y = yaw + U.turn + U.leg;
  playState(U, st, ts);
  // geduckt gehen: Schrittbewegung der Beine dazumischen (rückwärts: Schritte rückwärts)
  const SN = U.actions.sneak;
  if (SN) {
    const want = st === 'crouch' && speed > 0.4 ? Math.min(1, 0.45 + speed * 0.2) : 0;
    U.snW = (U.snW || 0) + (want - (U.snW || 0)) * Math.min(1, dt * 8);
    if (U.snW > 0.01) { if (!SN.isRunning()) { SN.reset(); SN.play(); } SN.setEffectiveWeight(U.snW); SN.timeScale = (U.back ? -1 : 1) * clamp(speed / 1.9, 0.6, 1.6); }
    else if (SN.isRunning()) SN.stop();
  }
  U.mixer.update(dt);
  const piv = U.pivot, B = U.bones;
  // neue Figuren: lockerere Arme (die übertragenen Clips lassen sie stocksteif am Körper hängen) – Oberarm etwas vom Körper weg,
  // Ellbogen leicht gebeugt; Zielen, Sitzen und Sonderhaltungen setzen die Arme danach selbst
  if (U.mh && !R && !opt.anim && (st === 'idle' || st === 'walk' || st === 'run' || st === 'sprint') && B.Bip01_L_UpperArm && B.Bip01_L_Forearm) {
    av.updateMatrixWorld(true); _qh.copy(av.quaternion); _hlx.set(1, 0, 0).applyQuaternion(_qh); _hfz.set(0, 0, 1).applyQuaternion(_qh);
    const sp = st === 'idle' ? 1 : 0.6;
    for (const sd of ['L', 'R']) {
      const ua = B[`Bip01_${sd}_UpperArm`], fa = B[`Bip01_${sd}_Forearm`]; if (!ua || !fa) continue;
      ua.getWorldPosition(_hpw); av.worldToLocal(_hpw); const sg = Math.sign(_hpw.x) || 1;
      rotateBoneWorld(ua, _qa.setFromAxisAngle(_hfz, sg * 0.05 * sp));
      rotateBoneWorld(fa, _qa.setFromAxisAngle(_hlx, 0.08 * sp));
    }
  }
  // neue Figuren: Becken aufrichten (kein Hohlkreuz, Po und Bauch nicht raus), Oberkörper etwas nach vorn; die Beine behalten ihre Richtung
  if (U.mh && !R && !opt.anim && st !== 'crouch' && B.Bip01_Pelvis && B.Bip01_Spine && B.Bip01_L_Thigh && B.Bip01_R_Thigh) {
    const ph = 0.1, sf = 0.05;
    av.updateMatrixWorld(true); _hlx.set(1, 0, 0).applyQuaternion(av.quaternion);
    rotateBoneWorld(B.Bip01_Pelvis, _qa.setFromAxisAngle(_hlx, ph)); av.updateMatrixWorld(true);
    for (const n of ['Bip01_L_Thigh', 'Bip01_R_Thigh']) rotateBoneWorld(B[n], _qa.setFromAxisAngle(_hlx, -ph));
    rotateBoneWorld(B.Bip01_Spine, _qa.setFromAxisAngle(_hlx, -(ph + sf))); av.updateMatrixWorld(true);
  }
  if (U.heel && B.Bip01_L_Foot && !R) {   // hohe Absätze: Fuß im Spann strecken, Zehen bleiben flach
    av.updateMatrixWorld(true); U.root.getWorldQuaternion(_qh); _hlx.set(1, 0, 0).applyQuaternion(_qh);
    for (const sd of ['L', 'R']) {
      const f = B[`Bip01_${sd}_Foot`], t = B[`Bip01_${sd}_Toe0`];
      if (t && U.heel.toes) for (const [tb, q0] of U.heel.toes) if (tb === t) tb.quaternion.copy(q0);   // Zehen starr (keine Beuge aus der Laufanimation: die ließ die Spitze flattern)
      rotateBoneWorld(f, _qa.setFromAxisAngle(_hlx, U.heel.ang)); if (t) rotateBoneWorld(t, _qa.setFromAxisAngle(_hlx, -U.heel.ang));
    }
  }
  if (U.heel) { av.updateMatrixWorld(true); PEOPLE.placeHeels(av, U.heel); }   // Absatz jedes Bild unter die echte Ferse
  if (U.leg && B.Bip01_Spine1) {   // Gegendrehung im Rücken (Oberschenkel hängen an Bip01_Spine, darum erst ab Spine1)
    av.updateMatrixWorld(true);
    for (const [n, f] of [['Bip01_Spine1', 0.45], ['Bip01_Spine2', 0.4], ['Bip01_Neck', 0.15]]) if (B[n]) rotateBoneWorld(B[n], _qa.setFromAxisAngle(_up, -U.leg * f));
  }
  _qm.copy(av.quaternion).multiply(_qa.setFromAxisAngle(_up, -U.leg));   // Blickrichtung (ohne Beindrehung)
  if (U.hairSway) mhHairStep(U, av, dt, fp);   // Haare der neuen Figuren schwingen nach
  if (fp && B.Bip01_Head) B.Bip01_Head.scale.setScalar(0.001);   // eigener Kopf in der Ich-Ansicht unsichtbar
  if (fp) {
    // Ich-Ansicht mit weggestecktem Launcher: schwingende Arme nur zeigen, wenn man nach unten schaut (sonst ragen Fäuste
    // und Ärmel von unten ins Bild); Kleidung nur von außen zeichnen, sonst sieht man ins Innere von Kapuze und Ärmeln
    const hide = !!opt.relaxed && pitch > -0.45 ? 0.001 : 1;
    for (const n of ['Bip01_L_Clavicle', 'Bip01_R_Clavicle']) if (B[n]) B[n].scale.setScalar(hide);
    if (!U.fpSide) { U.fpSide = true; av.traverse(m => { if (m.isMesh && m.userData.ownMat && m.material) m.material.side = THREE.FrontSide; }); }
  }
  if (fp && !U.clip) {   // Ich-Ansicht: alles über dem Hals abschneiden (eigene Materialkopien, beidseitig)
    U.clip = new THREE.Plane(new Vector3(0, -1, 0), 0);
    const cp = m => {   // clone() übernimmt eigene Shader-Anpassungen nicht (Farben je Teil, Haarfarbe): mitnehmen
      const c = m.clone(); c.side = THREE.DoubleSide; c.clippingPlanes = [U.clip];
      if (Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile')) { c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; }
      return c;
    };
    U.root.traverse(o => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(cp) : cp(o.material); });
  }
  if (opt.relaxed || opt.anim || opt.holster || R || !B.Bip01_R_UpperArm) {
    piv.visible = false;
    av.updateMatrixWorld(true);
    // weggesteckt (oder beim Winken/Fahren): Launcher hängt schräg auf dem Rücken
    if (!opt.relaxed && !fp && B.Bip01_Spine2 && B.Bip01_Neck) {
      B.Bip01_Spine2.getWorldPosition(_sh); av.worldToLocal(_sh).applyAxisAngle(_up, U.leg); const bz = _sh.z;
      B.Bip01_Neck.getWorldPosition(_sh); av.worldToLocal(_sh).applyAxisAngle(_up, U.leg);
      // Abstand zum Rücken an der echten Kleidung messen (einmal je Figur): dicke Jacken und Kapuzen sind weiter hinten als der Knochen,
      // sonst steckt der Werfer im Stoff und wirkt durchsichtig
      if (U.backZ === undefined && U.ready) U.backZ = backSurfaceZ(av, U, B);
      piv.position.set(_sh.x + 0.06, _sh.y - 0.07, Math.max(Math.max(bz, _sh.z) + 0.125, (U.backZ ?? -1e9) + 0.06)).applyAxisAngle(_up, -U.leg);
      piv.rotation.set(-Math.PI / 2, 0, -0.22, 'ZYX'); if (U.leg) piv.quaternion.premultiply(_qa.setFromAxisAngle(_up, -U.leg));
      piv.scale.setScalar(0.85); piv.visible = true;
    }
    if (R && B.Bip01_R_UpperArm) rideIK(av, U, B, R);
    flashArm(av, U, B, !R && opt.flash && !opt.anim && !opt.mpose, pitch);
    if (opt.mpose) { U.sofaPos = pos; modelPose(av, B, opt.mpose); } else if (MP_BONES.size && av === myAvatar) modelPoseReset();
    if (U.clip && B.Bip01_Neck) { B.Bip01_Neck.getWorldPosition(_sh); U.clip.constant = _sh.y + 0.02; }
    return;
  }
  if (U.flashPh) { U.flashPh.visible = false; U.flashP = null; }
  const L = opt.fpL || U.launcher;
  piv.visible = !opt.fpL;
  av.updateMatrixWorld(true);
  // Oberkörper leicht mit dem Blick neigen
  const aimP = clamp(pitch, -1.1, 1.1), sf = opt.fpL ? (pitch < 0 ? 0.2 : 0.55) : 1;
  _ax.set(1, 0, 0).applyQuaternion(_qm);
  for (const [n, f] of [['Bip01_Spine1', 0.1], ['Bip01_Spine2', 0.12], ['Bip01_Neck', 0.08], ['Bip01_Head', 0.12]]) if (B[n]) rotateBoneWorld(B[n], _qa.setFromAxisAngle(_ax, aimP * f * sf));
  if (!opt.fpL) {
    // Schulterstütze an der rechten Schulter, Gerät zielt mit dem Blick
    B.Bip01_R_UpperArm.getWorldPosition(_sh); av.worldToLocal(_sh);
    piv.position.copy(_sh).add(_ax.set(-0.045, -0.075, -0.05).applyAxisAngle(_up, -U.leg));
    piv.rotation.set(aimP * 0.92 + (U.aim > 0 ? -U.aim * 0.15 : 0), -0.05 - U.leg, 0, 'YXZ'); piv.scale.setScalar(1);
    piv.updateMatrixWorld(true);
  } else L.updateMatrixWorld(true);
  if (opt.fpL) _gp.set(0.02, -0.03, 0.055); else _gp.set(0.018, -0.07, 0.04);
  _gp.add(L.userData.gripR); L.localToWorld(_gp);
  _pole.set(0.6, -1, 0.5).applyQuaternion(_qm).normalize();
  ikArm(B.Bip01_R_UpperArm, B.Bip01_R_Forearm, B.Bip01_R_Hand, _gp, _pole);
  if (opt.fpL) _gp.set(-0.018, -0.035, 0.15); else _gp.set(-0.012, -0.075, 0.03);
  _gp.add(L.userData.gripL); L.localToWorld(_gp);
  _pole.set(-0.7, -1, 0.1).applyQuaternion(_qm).normalize();
  ikArm(B.Bip01_L_UpperArm, B.Bip01_L_Forearm, B.Bip01_L_Hand, _gp, _pole);
  // Hände um die Griffe legen: Finger zeigen zum Griff
  const fr = B.Bip01_R_Finger2, fl = B.Bip01_L_Finger2;
  if (fr) { _gp.set(-0.045, 0.0, -0.01).add(L.userData.gripR); L.localToWorld(_gp); aimBone(B.Bip01_R_Hand, fr, _gp); }
  if (fl) { _gp.set(0.045, 0.01, -0.01).add(L.userData.gripL); L.localToWorld(_gp); aimBone(B.Bip01_L_Hand, fl, _gp); }
  if (U.clip && B.Bip01_Neck) { B.Bip01_Neck.getWorldPosition(_sh); U.clip.constant = _sh.y + 0.02; }
  curlFingers(B, 1);
}
// Finger um einen Griff krümmen
// (absolut setzen: die Finger haben keine Animationsspur, sonst würde es sich jedes Bild aufaddieren)
function curlFingers(B, f) {
  if (B.__mh) { mhCurlFingers(B, f); return; }
  for (const S of ['R', 'L']) for (const k of [1, 2, 3, 4]) for (const [j, c] of [['', 0.85], ['1', 1.0], ['2', 0.6]]) {
    const fb = B[`Bip01_${S}_Finger${k}${j}`]; if (!fb) continue;
    if (fb.userData.z0 === undefined) fb.userData.z0 = fb.rotation.z;
    fb.rotation.z = fb.userData.z0 + c * f;
  }
}
// Auf dem Scooter: Füße hintereinander aufs Trittbrett, Oberkörper leicht vor, Hände an die Lenkergriffe
const _rk = new Vector3(), _rt = new Vector3(), _rf = new Vector3(), _rhP = new Vector3(), _rhA = new Vector3(), _rhT = new Vector3(), _rhW = new Vector3(), _rhQ = new Quaternion();
function rideIK(av, U, B, R) {
  const sb = R.body; sb.updateMatrixWorld(true);
  _rf.set(0, 0, -1).applyQuaternion(av.quaternion);   // vorn
  // Beine: links vorn (am Lenker), rechts hinten und etwas nach außen gedreht
  for (const [S, z, x, turn] of [['L', -0.15, 0.025, 0.12], ['R', 0.2, -0.02, -0.55]]) {
    const T = B[`Bip01_${S}_Thigh`], C = B[`Bip01_${S}_Calf`], F = B[`Bip01_${S}_Foot`], O = B[`Bip01_${S}_Toe0`]; if (!T || !C || !F) continue;
    F.getWorldPosition(_rt); const fy = sb.worldToLocal(_rt).y;
    let toe = null;
    if (O) { O.getWorldPosition(_rk); F.getWorldPosition(_rt); toe = av.worldToLocal(_rk.clone()).sub(av.worldToLocal(_rt.clone())); }
    const tgt = sb.localToWorld(_rt.set(x, Math.max(fy, 0.2), z));
    _pole.copy(_rf).multiplyScalar(1).addScaledVector(_ax.set(S === 'L' ? 0.25 : -0.25, 0, 0).applyQuaternion(av.quaternion), 1).normalize();
    ikArm(T, C, F, tgt, _pole);
    if (O && toe) {
      const c = Math.cos(turn), sn = Math.sin(turn); _rk.set(toe.x * c + toe.z * sn, toe.y, -toe.x * sn + toe.z * c).applyQuaternion(av.quaternion);
      aimBone(F, O, _rk.add(tgt));
    }
  }
  // Oberkörper etwas nach vorn zum Lenker
  _ax.set(1, 0, 0).applyQuaternion(av.quaternion);
  for (const [n, f] of [['Bip01_Spine', -0.1], ['Bip01_Spine1', -0.1], ['Bip01_Spine2', -0.06], ['Bip01_Head', 0.18]]) if (B[n]) rotateBoneWorld(B[n], _qa.setFromAxisAngle(_ax, f));
  // Arme: Handgelenk knapp hinter den Griff, Ellbogen nach außen-hinten
  for (const [S, sx] of [['R', 1], ['L', -1]]) {
    const UA = B[`Bip01_${S}_UpperArm`], FA = B[`Bip01_${S}_Forearm`], HA = B[`Bip01_${S}_Hand`], FI = B[`Bip01_${S}_Finger2`]; if (!UA || !FA || !HA) continue;
    const grip = sb.localToWorld(_rk.set(sx * 0.2, 1.0, -0.33));
    const wrist = sb.localToWorld(_rt.set(sx * 0.17, 1.03, -0.28));
    _pole.set(sx * 0.9, -0.5, 0.5).applyQuaternion(av.quaternion).normalize();
    ikArm(UA, FA, HA, wrist, _pole);
    if (FI) aimBone(HA, FI, sb.localToWorld(_rt.set(sx * 0.215, 0.985, -0.37)));
    // Hand um die Unterarmachse drehen: Handrücken nach oben, Daumen innen unter den Griff (Lenker liegt quer)
    const TH = B[`Bip01_${S}_Finger0`];
    if (FI && TH) {
      HA.getWorldPosition(_rhP); FI.getWorldPosition(_rhA); _rhA.sub(_rhP).normalize();
      TH.getWorldPosition(_rhT); _rhT.sub(_rhP); _rhT.addScaledVector(_rhA, -_rhT.dot(_rhA));
      _rhW.set(-sx, -0.35, 0.1).applyQuaternion(sb.getWorldQuaternion(_rhQ)); _rhW.addScaledVector(_rhA, -_rhW.dot(_rhA));
      if (_rhT.lengthSq() > 1e-8 && _rhW.lengthSq() > 1e-8) {
        _rhT.normalize(); _rhW.normalize();
        const ang = Math.atan2(_rhP.crossVectors(_rhT, _rhW).dot(_rhA), _rhT.dot(_rhW));
        rotateBoneWorld(HA, _rhQ.setFromAxisAngle(_rhA, ang));
      }
    }
  }
  curlFingers(B, 1.1);
}

// ---------- Ich-Ansicht: Launcher mit beiden Händen ----------
const viewModel = new THREE.Group();
const coreMat = launcherGlow;
let viewEmitter = null, viewHand = null;
// Unterarm + Hand, die einen Griff (Achse ax) umschließt; Koordinaten im Launcher-Raum
function fpArm(skin, sleeve, grip, ax, side, wrist, elbow) {
  const B = newBuf(), add = (geo, mtx, col) => mergeInto(B, geo, mtx, col);
  const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), ax.clone().normalize());
  const m = (pos, quat, sc = new Vector3(1, 1, 1)) => new Matrix4().compose(pos, quat, sc);
  // Finger als gebogene Ringe um den Griff
  for (let i = 0; i < 4; i++) {
    const t = new THREE.TorusGeometry(0.03, 0.0098 - i * 0.0006, 8, 14, Math.PI * 1.15);
    const qq = q.clone().multiply(new Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, side > 0 ? Math.PI * 0.35 : Math.PI * 0.5)));
    add(t, m(grip.clone().add(ax.clone().normalize().multiplyScalar(0.028 - i * 0.019)), qq), skin);
  }
  // Handballen seitlich am Griff
  const palm = grip.clone().add(new Vector3(side * 0.026, -0.002, 0.012));
  add(roundedBoxGeo(0.022, 0.085, 0.062, 0.011, 2), m(palm, q), skin);
  // Daumen
  add(new THREE.CapsuleGeometry(0.0095, 0.035, 4, 8), m(grip.clone().add(new Vector3(-side * 0.018, 0.04, 0.0)), new Quaternion().setFromEuler(new THREE.Euler(0.6, 0, -side * 0.9))), skin);
  // Unterarm (mit Ärmel, falls lang)
  const dir = elbow.clone().sub(wrist), len = dir.length();
  const fq = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), dir.clone().normalize());
  add(new THREE.CylinderGeometry(0.042, 0.028, len, 16, 1, true), m(wrist.clone().add(dir.clone().multiplyScalar(0.5)), fq), sleeve || skin);
  add(new THREE.SphereGeometry(0.029, 12, 8), m(wrist, fq), skin);
  if (sleeve) add(new THREE.TorusGeometry(0.036, 0.009, 8, 18), m(wrist.clone().add(dir.clone().multiplyScalar(0.12)), fq.clone().multiply(new Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)))), darker(sleeve, 0.8));
  const mesh = new THREE.Mesh(bufToGeo(B), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }));
  return mesh;
}
function buildViewArm(o) {
  o = sanitizeOutfit(o);
  for (const c of [...viewModel.children]) { viewModel.remove(c); c.traverse(x => { if (x.isMesh) x.geometry.dispose(); }); }
  const [SK, sleeve] = PEOPLE.fpColors(o.body, o.look, o.who);
  const L = buildLauncher(1, launcherGlow, o.launcher); viewModel.add(L);
  viewEmitter = new THREE.Object3D(); viewEmitter.position.copy(L.userData.muzzle); L.add(viewEmitter);
  const gR = L.userData.gripR, gL = L.userData.gripL;
  const a1 = fpArm(SK, sleeve, gR.clone(), new Vector3(0, 1, -0.28), 1, gR.clone().add(new Vector3(0.035, -0.05, 0.07)), new Vector3(0.17, -0.3, 0.5));
  const a2 = fpArm(SK, sleeve, gL.clone(), new Vector3(0, 1, 0.08), -1, gL.clone().add(new Vector3(-0.03, -0.06, 0.04)), new Vector3(-0.28, -0.32, 0.25));
  a1.userData.fpArm = a2.userData.fpArm = true; L.add(a1); L.add(a2);
  viewHand = L;
  viewModel.traverse(x => x.layers.set(1));
}
camera.add(viewModel);
function viewGlow(slot) { coreMat.color.copy(myPortals[slot].color); if (myAvatar) { myAvatar.userData.glowMat.color.copy(myPortals[slot].color); myAvatar.userData.aim = 0.6; } }
function viewTip(out = new Vector3()) {
  if (settings.third && myAvatar) return myAvatar.userData.emitter.getWorldPosition(out);
  return viewEmitter ? viewEmitter.getWorldPosition(out) : out.copy(camera.position);
}
// eigene Figur (in Portalen, in der Schulteransicht und im Kleiderschrank sichtbar)
let myAvatar = null;
function currentOutfit() {
  const k = PEOPLE.HEROES[state.char] ? state.char : 'f', g = heroGender(k);
  return sanitizeOutfit(Object.assign({}, OUTFIT_DEF[g], (state.outfits || {})[k] || {}, { body: g, who: k }));
}
let fpBody = null;   // eigener Körper für die Ich-Ansicht (echte Arme und Hände am Portal-Launcher)
function rebuildMyAvatar() {
  if (myAvatar) disposeAvatar(myAvatar);
  myAvatar = makeAvatar(currentOutfit(), null, '#' + myPortals[0].color.getHexString());
  setAvatarLayer(myAvatar, 2);
  if (fpBody) disposeAvatar(fpBody);
  fpBody = makeAvatar(currentOutfit(), null, '#' + myPortals[0].color.getHexString());
  setAvatarLayer(fpBody, 1); fpBody.visible = false;
  buildViewArm(currentOutfit());
}
rebuildMyAvatar();

// ---------- HUD ----------
let bannerT = 0;
function showBanner(title, sub = '', dur = 3, fail = false) {
  $('bt').textContent = title; $('bs').textContent = sub;
  const b = $('banner'); b.classList.toggle('fail', fail); b.classList.add('on'); bannerT = dur;
}
function toast(text) {
  const d = document.createElement('div'); d.textContent = text; $('feed').appendChild(d);
  setTimeout(() => d.remove(), 5200);
  while ($('feed').children.length > 5) $('feed').firstChild.remove();
}
let objHTML = '';
let objShowT = 0;
function setObjective(html) { if (html !== objHTML) { objHTML = html; $('obj').innerHTML = html; noteT = 0; if (html) objShowT = 8; } }
// ---------- Notizzettel: aktuelle Aufgabe bzw. offene Punkte ----------
let noteT = 0, noteHTML = '';
const SIDE_WHERE = { litter: ['beach, east end', 'Strand, Ostende'], parkrun: ['park, south edge', 'Park, Südrand'], hide: ['park, at the playground', 'Park, am Spielplatz'], foto: ['harbor promenade', 'Hafenpromenade'], tapes: ['park, at the playground', 'Park, am Spielplatz'], run: ['east beach', 'Oststrand'], drone: ['in front of the Hotel Palmera', 'vor dem Hotel Palmera'], gnomes: ['park, by the duck pond', 'Park, am Ententeich'], ice: ['east beach, at the lifeguard', 'Oststrand, bei der Rettungsschwimmerin'], ball: ['park, bench by the playground', 'Park, Bank am Spielplatz'], ducks: ['park, bench by the duck pond', 'Park, Bank am Ententeich'] };
const SIDE_WHO = { litter: 'Nele', parkrun: 'Kim', hide: 'Emil', foto: 'Kenji', tapes: 'DJ Ray', run: 'Mo', drone: ['Mrs. Weber', 'Frau Weber'], gnomes: ['Mr. Huber', 'Herr Huber'], ice: 'Jo', ball: 'Sabine', ducks: ['Granny Gerda', 'Oma Gerda'] };
function noteContent() {
  if (mission) {
    const side = !!mission.side;
    return `<h5>${esc(tx(mission.title))}</h5><p class="sub">${side ? L('Side job', 'Nebenaufgabe') + ' · ' : ''}${esc(tx(mission.sub))}</p><p class="obj">${objHTML || '…'}</p>`;
  }
  const li = [], coopLi = new Set();
  SOLO.forEach((m, i) => {
    const idx = MISSIONS.indexOf(m), done = state.done.includes(m.id);
    if (done) li.push(`<li class="ok">${esc(tx(m.title))}</li>`);
    else if (missionAvailable(idx)) li.push(`<li>${esc(tx(m.title))}: ${L('yellow marker', 'gelbe Markierung')} <em>${esc(m.label || String(idx + 1))}</em></li>`);
  });
  for (const m of MISSIONS.filter(m => m.coop)) coopLi.add(li.length), li.push(state.done.includes(m.id) ? `<li class="ok">${esc(tx(m.title))}</li>` : `<li>${esc(tx(m.title))}: ${L('co-op, pink marker', 'Koop, pinke Markierung')} <em>${esc(m.label)}</em></li>`);
  if (state.tcOpen) { const td = TESTS.filter(t => state.done.includes(t.id)).length; li.push(td >= TESTS.length ? `<li class="ok">${L('Sungate test center', 'Sungate-Testzentrum')}</li>` : `<li>${L('Sungate test center', 'Sungate-Testzentrum')} (${td}/${TESTS.length}): ${tcLocked(tcNext()) ? L(`next chamber opens after the side job ${tx(TC_NEED[tcNext().need])}`, `die nächste Kammer öffnet nach der Nebenaufgabe ${tx(TC_NEED[tcNext().need])}`) : tcWhere()}</li>`); }
  { const n = (state.coins || []).length; li.push(`<li${n >= COIN_GOAL ? ' class="ok"' : ''}>${L('Sun coins on the rooftops', 'Sonnenmünzen auf den Dächern')}: ${n}/${COIN_GOAL}${n < COIN_GOAL ? ' – ' + L('the binoculars on Palmera Tower (east end of the beach) show them', 'das Fernglas auf dem Palmera Tower (Strand, Ostende) zeigt sie dir') : ''}</li>`); }
  li.push(`<li>${L('Beach fun: arcade at the Sunset Shack, Portal Hoops, fishing at the harbor', 'Strandspaß: Automat in der Sunset-Shack-Bar, Portal-Korb, Angeln am Hafen')}${state.hoopsHi ? ` (${L('record', 'Rekord')} ${state.hoopsHi})` : ''}</li>`);
  for (const m of SIDE_MISSIONS) li.push(state.done.includes(m.id) ? `<li class="ok">${esc(tx(m.title))}</li>` : `<li>${esc(tx(m.title))}: ${esc(tx(SIDE_WHO[m.giver]))}, ${esc(tx(SIDE_WHERE[m.giver]))}</li>`);
  // Reihenfolge: offene Aufgaben oben, erledigte unten; Koop-Aufgaben rutschen unter die offenen, solange niemand mitspielt
  const coopOn = net.connected && net.players.size > 0;
  const rank = (h, i) => h.startsWith('<li class="ok"') ? 2 : coopLi.has(i) && !coopOn ? 1 : 0;
  const sorted = li.map((h, i) => [rank(h, i), i, h]).sort((x, y) => x[0] - y[0] || x[1] - y[1]).map(x => x[2]);
  const extras = Object.keys(UNLOCK).filter(k => state.items.includes(k)).length;
  return `<h5>${L('To do', 'To-do')}</h5><p class="sub">Palmera Bay</p><ul>${sorted.join('')}</ul><p class="foot">${L('Cash', 'Geldbündel')} ${state.cash.length}/12 · ${L('Extras', 'Extras')} ${extras}/${Object.keys(UNLOCK).length}</p>`;
}
function updateNote(dt) {
  if (PHONE.hand && (mode !== 'play' || photo.on)) { PHONE.hand = false; PHONE.view = null; $('note').classList.remove('hand'); }
  const el = $('note'), app = PHONE.hand ? PHONE.view : FLASH.on ? 'flash' : phoneMode(), show = (PHONE.hand || app !== 'off') && !photo.on && mode === 'play';
  // Aufgabe als Untertitel: nach jeder Änderung ein paar Sekunden, und dauerhaft, solange das Handy nicht die Notizen zeigt
  objShowT -= dt;
  $('obj').classList.toggle('on', !!objHTML && mode === 'play' && !photo.on && (objShowT > 0 || (!!mission && app !== 'notes')));
  el.classList.toggle('hide', !show);
  if (!show) return;
  if (el.dataset.v !== app) { el.dataset.v = app; el.classList.toggle('dark', app !== 'notes'); noteT = 0; }
  if (app === 'navi') drawNavi(dt);
  if (app === 'bro' && PHONE.hand && (PHONE.broT = (PHONE.broT || 0) - dt) <= 0) { PHONE.broT = 1; broAppRefresh(); }
  if ((noteT -= dt) > 0) return; noteT = 0.5; $('noteClock').textContent = $('clock').textContent;
  $('phoneApp').textContent = app === 'home' ? 'Sungate OS' : tx((PH_APPS.find(a => a[0] === app) || PH_APPS[0])[1]);
  $('phHint').innerHTML = L(`${K('notes')} take phone`, `${K('notes')} Handy nehmen`);
  if (app === 'radio') { const t = RADIO_TRACKS[radio.idx % RADIO_TRACKS.length]; $('phTrack').innerHTML = radio.on ? `${esc(t[1])}<br><small>${esc(t[2])}</small>` : L('Radio off', 'Radio aus'); $('phPlay').textContent = radio.on ? '⏸' : '▶'; $('phRadio').classList.toggle('on', radio.on); }
  const h = noteContent(); if (h !== noteHTML) { noteHTML = h; el.querySelector('#noteIn .inner').innerHTML = h; }
}
let helpT = 0;
function showHelp(html, dur = 6) { $('help').innerHTML = html; $('help').classList.add('on'); helpT = dur; }
function fadeTo(fn) { const f = $('fade'); f.style.opacity = 1; setTimeout(() => { fn(); setTimeout(() => f.style.opacity = 0, 120); }, 380); }

// ---------- Karte ----------
const MAPCOL = { asphalt: '#3d3c46', sidewalk: '#8f8a86', pavers: '#b88d6e', sand: '#d6bd88', grass: '#4f8a3a', facade0: '#e2d6cb', facade1: '#ecd2d8', facade2: '#a9c4d8', brick: '#a9665a', metal: '#6c7781', concrete: '#a8a097', wood: '#a57a50', portal: '#e8fbff', plain: '#cfc8c0', stripes: '#e0b030', roof: '#9a958e' };
const MAP_X0 = -260, MAP_Z0 = -480, MAP_S = 2;   // Karte: Stadt, Sunset Point und Palmera Valley
const mapImg = document.createElement('canvas'); mapImg.width = (300 - MAP_X0) * MAP_S; mapImg.height = (250 - MAP_Z0) * MAP_S;
function buildMapImage() {
  const g = mapImg.getContext('2d');
  g.fillStyle = '#2d7f99'; g.fillRect(0, 0, mapImg.width, mapImg.height);
  g.fillStyle = '#5e5548'; g.fillRect(0, 0, (150 - MAP_X0) * MAP_S, (167 - MAP_Z0) * MAP_S); g.fillRect(0, 0, mapImg.width, (90 - MAP_Z0) * MAP_S);
  if (typeof drawDistrictMap === 'function' && SP.poly.length) drawDistrictMap(g);
  drawValleyMap(g);
  const list = colliders.filter(b => b.mat && MAPCOL[b.top || b.mat] && b.max.y - b.min.y > 0.05 && !b.shoot).sort((a, b) => a.max.y - b.max.y);
  for (const b of list) {
    g.fillStyle = MAPCOL[b.tag === 'building' ? b.mat : (b.top || b.mat)];
    g.fillRect((b.min.x - MAP_X0) * MAP_S, (b.min.z - MAP_Z0) * MAP_S, Math.max(1, (b.max.x - b.min.x) * MAP_S), Math.max(1, (b.max.z - b.min.z) * MAP_S));
    if (b.tag === 'building') { g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; g.strokeRect((b.min.x - MAP_X0) * MAP_S + .5, (b.min.z - MAP_Z0) * MAP_S + .5, (b.max.x - b.min.x) * MAP_S - 1, (b.max.z - b.min.z) * MAP_S - 1); }
  }
  g.fillStyle = 'rgba(255,255,255,.12)';
  for (const u of ROADS) { g.fillRect((u - 0.3 - MAP_X0) * MAP_S, (-145 - MAP_Z0) * MAP_S, 1.2, 290 * MAP_S); g.fillRect((-145 - MAP_X0) * MAP_S, (u - 0.3 - MAP_Z0) * MAP_S, 290 * MAP_S, 1.2); }
}
const mapC = $('map'), mapG = mapC.getContext('2d');
const BLIP_HOOKS = [];   // weitere Teile tragen hier eigene Kartensymbole ein
// Weg zum Sungate-Testzentrum: Entfernung und Richtung vom Spieler, Eingang an der Südseite der Baustelle (auf der Karte unten)
function tcWhere() {
  const me = player.body.pos, dx = TC.entry.x - me.x, dz = TC.entry.z - me.z, d = Math.hypot(dx, dz);
  const at = d < 25 ? L('right here', 'direkt hier') : `${fmtDist(d)} ${tx(compassName(dx, dz))}`;
  return L(`construction site west of the plaza, ${at}. Entrance: the open gate in the site fence on the lower side of the map, then ${K('use')} at the glass door. Orange marker T, Navi and UNDER take you there.`,
    `Baustelle westlich vom Platz, ${at}. Eingang: das offene Tor im Bauzaun auf der Kartenunterseite, dann ${K('use')} an der Glastür. Orange Markierung T, Navi und UNDER bringen dich hin.`);
}
const tcPending = () => state.tcOpen && !!tcNext() && !tcLocked(tcNext());
function blipsList() {
  const L = [];
  MISSIONS.forEach((m, i) => { if (startMarkers[i] ? startMarkers[i].visible : m.side && sideJobOpen(m.giver)) L.push({ p: m.start, kind: 'mission', label: m.side ? '!' : m.label || String(i + 1), col: m.side ? '#ffe07a' : m.color || '#ffc93a', edge: !m.side }); });
  const pins = mission && mission.pins ? mission.pins() : [];
  for (const pin of pins) L.push(Object.assign({ edge: true }, pin));
  if (mission && mstate.goal && !pins.some(q => q.p.distanceTo(mstate.goal) < 1)) L.push({ p: mstate.goal, kind: 'goal', col: '#ffc93a', edge: true });
  for (const p of pickups) if (!p.taken) L.push({ p: p.pos, kind: 'cash', col: '#62d667' });
  if (AREA.boutique) L.push({ p: AREA.boutique, kind: 'shop', col: '#ff4fd8' });
  for (const d of HOME.doors) if (!(d.kind === 'apt' && state.aptSold)) L.push({ p: d.pos, kind: 'home', col: d.kind === 'apt' || (d.kind === 'pent' && state.pent) || (d.kind === 'villa' && state.villa) ? '#6fe08a' : '#ffc93c' });
  for (const p of portals) if (p.placed) L.push({ p: p.pos, kind: 'portal', col: '#' + p.color.getHexString(), n: [p.n.x, p.n.z], r: [p.right.x, p.right.z], floor: Math.abs(p.n.y) > 0.5, mine: myPortals.includes(p) });
  for (const f of BLIP_HOOKS) f(L);
  if (tcPending() && !(mission && mission.test)) L.push({ p: TC.entry, kind: 'mission', label: 'T', col: '#ff9a3d', edge: true });
  for (const r of net.players.values()) if (r.body) L.push({ p: r.body.pos, kind: 'player', col: PALETTES[r.color % 8][0], yaw: r.yaw, label: r.name });
  return L;
}
function drawBlip(g, x, y, b, s = 1, rot = 0) {
  g.save(); g.translate(x, y);
  if (b.kind === 'mission') { g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, 15 * s, 0, 7); g.fill(); g.fillStyle = b.col; g.beginPath(); g.arc(0, 0, 12 * s, 0, 7); g.fill(); g.fillStyle = '#000'; g.font = `700 ${17 * s}px Oswald, Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(b.label, 0, 1); }
  else if (b.kind === 'goal') { g.fillStyle = '#000'; g.fillRect(-11 * s, -11 * s, 22 * s, 22 * s); g.fillStyle = b.col; g.fillRect(-8 * s, -8 * s, 16 * s, 16 * s); }
  else if (b.kind === 'cash') { g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, 8 * s, 0, 7); g.fill(); g.fillStyle = b.col; g.font = `700 ${14 * s}px Oswald, Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', 0, 1); }
  else if (b.kind === 'home') { g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, 12 * s, 0, 7); g.fill(); g.fillStyle = b.col; g.beginPath(); g.moveTo(0, -8 * s); g.lineTo(8 * s, -1 * s); g.lineTo(5.5 * s, -1 * s); g.lineTo(5.5 * s, 7 * s); g.lineTo(-5.5 * s, 7 * s); g.lineTo(-5.5 * s, -1 * s); g.lineTo(-8 * s, -1 * s); g.closePath(); g.fill(); g.fillStyle = '#000'; g.fillRect(-1.8 * s, 2 * s, 3.6 * s, 5 * s); }
  else if (b.kind === 'car') {   // Auto: eigenes (rot) oder Autohändler (gelb)
    g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, 12 * s, 0, 7); g.fill(); g.fillStyle = b.col;
    g.beginPath(); g.moveTo(-8 * s, 3 * s); g.lineTo(-6.5 * s, -1.5 * s); g.lineTo(-3.5 * s, -5 * s); g.lineTo(3.5 * s, -5 * s); g.lineTo(6.5 * s, -1.5 * s); g.lineTo(8 * s, 3 * s); g.closePath(); g.fill();
    g.fillStyle = '#000'; g.fillRect(-2.6 * s, -3.8 * s, 5.2 * s, 2.4 * s); g.beginPath(); g.arc(-4.4 * s, 3.4 * s, 2 * s, 0, 7); g.arc(4.4 * s, 3.4 * s, 2 * s, 0, 7); g.fill();
  }
  else if (b.kind === 'shop') { g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, 12 * s, 0, 7); g.fill(); g.fillStyle = b.col; g.beginPath(); g.moveTo(-8 * s, -4 * s); g.lineTo(-3 * s, -7 * s); g.lineTo(3 * s, -7 * s); g.lineTo(8 * s, -4 * s); g.lineTo(6 * s, 0); g.lineTo(4 * s, -1 * s); g.lineTo(4 * s, 7 * s); g.lineTo(-4 * s, 7 * s); g.lineTo(-4 * s, -1 * s); g.lineTo(-6 * s, 0); g.closePath(); g.fill(); }
  else if (b.kind === 'camera') {   // Kamerasymbol (Fotosafari)
    g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, 14 * s, 0, 7); g.fill(); g.fillStyle = b.col;
    g.beginPath(); g.roundRect(-9 * s, -5 * s, 18 * s, 12 * s, 2 * s); g.fill(); g.fillRect(-4 * s, -8 * s, 8 * s, 4 * s);
    g.fillStyle = '#000'; g.beginPath(); g.arc(0, 1 * s, 4 * s, 0, 7); g.fill(); g.fillStyle = b.col; g.beginPath(); g.arc(0, 1 * s, 2 * s, 0, 7); g.fill();
  }
  else if (b.kind === 'tape') {   // Kassette
    g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, 13 * s, 0, 7); g.fill(); g.fillStyle = b.col; g.beginPath(); g.roundRect(-9 * s, -6 * s, 18 * s, 12 * s, 2 * s); g.fill();
    g.fillStyle = '#000'; for (const sx of [-4, 4]) { g.beginPath(); g.arc(sx * s, -1 * s, 2.2 * s, 0, 7); g.fill(); } g.fillRect(-5 * s, 3 * s, 10 * s, 2 * s);
  }
  else if (b.kind === 'gnome') {   // Gartenzwerg: rote Zipfelmütze
    g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, 12 * s, 0, 7); g.fill(); g.fillStyle = '#d7263d'; g.beginPath(); g.moveTo(0, -9 * s); g.lineTo(6 * s, 2 * s); g.lineTo(-6 * s, 2 * s); g.fill();
    g.fillStyle = b.col; g.beginPath(); g.arc(0, 5 * s, 4 * s, 0, 7); g.fill();
  }
  else if (b.kind === 'ball') {   // Ball: rot-weiß
    g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, 12 * s, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 7 * s, 0, 7); g.fill();
    g.fillStyle = b.col; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 7 * s, -0.6, 0.9); g.fill(); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 7 * s, 2.5, 4.0); g.fill();
  }
  else if (b.kind === 'duck') {   // Ente
    g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, 12 * s, 0, 7); g.fill(); g.fillStyle = b.col; g.beginPath(); g.ellipse(1 * s, 3 * s, 7 * s, 4 * s, 0, 0, 7); g.fill();
    g.beginPath(); g.arc(-4 * s, -3 * s, 3.5 * s, 0, 7); g.fill(); g.fillStyle = '#e8902e'; g.beginPath(); g.moveTo(-7 * s, -3 * s); g.lineTo(-11 * s, -2 * s); g.lineTo(-7 * s, -1 * s); g.fill();
  }
  else if (b.kind === 'ice') {   // Eistüte
    g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, 12 * s, 0, 7); g.fill(); g.fillStyle = '#d9a35b'; g.beginPath(); g.moveTo(-5 * s, -1 * s); g.lineTo(5 * s, -1 * s); g.lineTo(0, 9 * s); g.fill();
    g.fillStyle = b.col; g.beginPath(); g.arc(0, -3 * s, 5 * s, 0, 7); g.fill();
  }
  else if (b.kind === 'ring') {   // Laufring
    g.strokeStyle = '#000'; g.lineWidth = 6 * s; g.beginPath(); g.arc(0, 0, 9 * s, 0, 7); g.stroke(); g.strokeStyle = b.col; g.lineWidth = 3.5 * s; g.beginPath(); g.arc(0, 0, 9 * s, 0, 7); g.stroke();
    if (b.label) { g.fillStyle = '#fff'; g.font = `700 ${11 * s}px Oswald, Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(b.label, 0, 1); }
  }
  else if (b.kind === 'scooter') {   // E-Scooter-Station
    g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, 12 * s, 0, 7); g.fill(); g.strokeStyle = b.col; g.fillStyle = b.col; g.lineWidth = 2.2 * s; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-6 * s, 4 * s); g.lineTo(4 * s, 4 * s); g.moveTo(3.5 * s, 4 * s); g.lineTo(1.5 * s, -6 * s); g.lineTo(-1 * s, -6 * s); g.stroke();
    for (const x of [-6, 5]) { g.beginPath(); g.arc(x * s, 5 * s, 2.3 * s, 0, 7); g.fill(); }
  }
  else if (b.kind === 'drone') {   // Drohne
    g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, 13 * s, 0, 7); g.fill(); g.fillStyle = b.col; g.strokeStyle = b.col; g.lineWidth = 2 * s;
    g.beginPath(); g.moveTo(-6 * s, -6 * s); g.lineTo(6 * s, 6 * s); g.moveTo(6 * s, -6 * s); g.lineTo(-6 * s, 6 * s); g.stroke();
    for (const [x, y] of [[-6, -6], [6, -6], [-6, 6], [6, 6]]) { g.beginPath(); g.arc(x * s, y * s, 3 * s, 0, 7); g.fill(); }
    g.fillRect(-3 * s, -3 * s, 6 * s, 6 * s);
  }
  else if (b.kind === 'portal') {   // Portal: leuchtender Ring entlang der Wand, Pfeil zeigt, wo man herauskommt
    const cs = Math.cos(rot), sn = Math.sin(rot), tv = v => [v[0] * cs - v[1] * sn, v[0] * sn + v[1] * cs];
    const [rx, ry] = tv(b.r), [nx, ny] = tv(b.n), ang = b.floor ? 0 : Math.atan2(ry, rx);
    const glow = g.createRadialGradient(0, 0, 2 * s, 0, 0, 17 * s); glow.addColorStop(0, b.col + 'aa'); glow.addColorStop(1, b.col + '00');
    g.fillStyle = glow; g.beginPath(); g.arc(0, 0, 17 * s, 0, 7); g.fill();
    if (!b.floor && Math.hypot(nx, ny) > 0.1) {   // Austrittsrichtung
      const l = Math.hypot(nx, ny), ux = nx / l, uy = ny / l;
      g.fillStyle = '#000'; g.beginPath(); g.moveTo(ux * 15 * s, uy * 15 * s); g.lineTo(ux * 6 * s - uy * 6 * s, uy * 6 * s + ux * 6 * s); g.lineTo(ux * 6 * s + uy * 6 * s, uy * 6 * s - ux * 6 * s); g.fill();
      g.fillStyle = b.col; g.beginPath(); g.moveTo(ux * 12.5 * s, uy * 12.5 * s); g.lineTo(ux * 7 * s - uy * 4 * s, uy * 7 * s + ux * 4 * s); g.lineTo(ux * 7 * s + uy * 4 * s, uy * 7 * s - ux * 4 * s); g.fill();
    }
    g.rotate(ang);
    const ax = 9.5 * s, ay = (b.floor ? 6.5 : 4.6) * s;
    g.fillStyle = '#000'; g.beginPath(); g.ellipse(0, 0, ax + 2.5 * s, ay + 2.5 * s, 0, 0, 7); g.fill();
    g.fillStyle = b.col; g.beginPath(); g.ellipse(0, 0, ax, ay, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(8,10,20,.85)'; g.beginPath(); g.ellipse(0, 0, ax - 2.6 * s, Math.max(1, ay - 2.4 * s), 0, 0, 7); g.fill();
    g.fillStyle = '#ffffffcc'; g.beginPath(); g.ellipse(-ax * 0.35, -ay * 0.55, 2.2 * s, 0.9 * s, 0, 0, 7); g.fill();
    if (b.mine === false) { g.strokeStyle = '#fff'; g.lineWidth = 1; g.setLineDash([2, 2]); g.beginPath(); g.ellipse(0, 0, ax + 4 * s, ay + 4 * s, 0, 0, 7); g.stroke(); g.setLineDash([]); }
  }
  else if (b.kind === 'grape') {   // Weinkiste
    g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, 10 * s, 0, 7); g.fill(); g.fillStyle = b.col;
    for (const [x, y] of [[-3, -3], [3, -3], [0, -3], [-1.5, 0], [1.5, 0], [0, 3]]) { g.beginPath(); g.arc(x * s, y * s, 2.4 * s, 0, 7); g.fill(); }
  }
  else if (b.kind === 'bro') {   // Burger Bro's
    g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, 12 * s, 0, 7); g.fill(); g.fillStyle = b.col; g.beginPath(); g.arc(0, 0, 9.5 * s, 0, 7); g.fill();
    g.fillStyle = '#c8102e'; g.beginPath(); g.ellipse(0, -1.6 * s, 6 * s, 3.6 * s, 0, Math.PI, 0); g.fill(); g.fillRect(-6 * s, -0.6 * s, 12 * s, 1.6 * s);
    g.fillStyle = '#5a2d0c'; g.fillRect(-6 * s, 1.4 * s, 12 * s, 1.8 * s); g.fillStyle = '#c8102e'; g.beginPath(); g.roundRect(-6 * s, 3.6 * s, 12 * s, 2.4 * s, 1.2 * s); g.fill();
  }
  else if (b.kind === 'tower') {   // Palmera Tower
    g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, 13 * s, 0, 7); g.fill(); g.fillStyle = b.col;
    g.beginPath(); g.moveTo(0, -11 * s); g.lineTo(2 * s, -5 * s); g.lineTo(-2 * s, -5 * s); g.fill();
    g.fillRect(-6 * s, -5 * s, 12 * s, 3.5 * s); g.beginPath(); g.moveTo(-2.4 * s, -1.5 * s); g.lineTo(2.4 * s, -1.5 * s); g.lineTo(3.6 * s, 9 * s); g.lineTo(-3.6 * s, 9 * s); g.fill();
  }
  else if (b.kind === 'coin') {   // Sonnenmünze (nach dem Blick durchs Fernglas)
    g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, 9 * s, 0, 7); g.fill(); g.fillStyle = b.col; g.beginPath(); g.arc(0, 0, 6.5 * s, 0, 7); g.fill();
    g.fillStyle = '#a8700f'; g.beginPath(); g.arc(0, 0, 2.6 * s, 0, 7); g.fill();
  }
  else if (b.kind === 'player') { g.rotate(-(b.yaw || 0)); g.fillStyle = b.col; g.strokeStyle = '#000'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -11 * s); g.lineTo(8 * s, 9 * s); g.lineTo(-8 * s, 9 * s); g.closePath(); g.fill(); g.stroke(); }
  g.restore();
}
function drawMinimap() {
  const g = mapG, W = 420, R = 210, sc = 1.6, pos = player.body.pos, yaw = player.yaw;
  g.clearRect(0, 0, W, W); g.save(); g.beginPath(); g.arc(R, R, R, 0, 7); g.clip();
  g.fillStyle = '#2d7f99'; g.fillRect(0, 0, W, W);
  g.translate(R, R); g.rotate(yaw); g.scale(sc, sc);
  g.drawImage(mapImg, -(pos.x - MAP_X0) * MAP_S, -(pos.z - MAP_Z0) * MAP_S);
  g.setTransform(1, 0, 0, 1, 0, 0);
  const cs = Math.cos(yaw), sn = Math.sin(yaw), k = MAP_S * sc;
  for (const b of blipsList()) {
    const dx = (b.p.x - pos.x) * k, dz = (b.p.z - pos.z) * k;
    let x = dx * cs - dz * sn, y = dx * sn + dz * cs;
    const l = Math.hypot(x, y);
    if (l > R - 16) { if (!b.edge) continue; x *= (R - 16) / l; y *= (R - 16) / l; }
    drawBlip(g, R + x, R + y, b.kind === 'player' ? Object.assign({}, b, { yaw: b.yaw - yaw }) : b, 1, yaw);
  }
  g.restore();
  // Spielerpfeil & Norden
  g.save(); g.translate(R, R); g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(0, -15); g.lineTo(11, 12); g.lineTo(0, 6); g.lineTo(-11, 12); g.closePath(); g.stroke(); g.fill(); g.restore();
  const nx = R + Math.sin(-yaw) * -(R - 18) * -1, ny = R - Math.cos(-yaw) * (R - 18);
  const ax = R + (-Math.sin(yaw)) * 0, ay = 0; void ax; void ay;
  const nX = R + (0 * cs - (-1) * sn) * (R - 18), nY = R + (0 * sn + (-1) * cs) * (R - 18); void nx; void ny;
  g.fillStyle = '#000'; g.beginPath(); g.arc(nX, nY, 15, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '700 19px Oswald, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('N', nX, nY + 1);
}
function drawBigMap() {
  const c = $('bigmap'), g = c.getContext('2d');
  g.drawImage(mapImg, 0, 0);
  const tr = p => [(p.x - MAP_X0) * MAP_S, (p.z - MAP_Z0) * MAP_S];
  for (const b of blipsList()) { const [x, y] = tr(b.p); drawBlip(g, x, y, b, 0.9); }
  const [x, y] = tr(player.body.pos); drawBlip(g, x, y, { kind: 'player', col: '#ffffff', yaw: player.yaw }, 1.2);
  const tbl = [[L('You (', 'Du (') + settings.name + ')', fmtMoney(state.money), state.done.length]];
  for (const r of net.players.values()) tbl.push([r.name, fmtMoney(r.prog?.money || 0), (r.prog?.done || []).length]);
  $('ptab').innerHTML = L('<tr><td><b>Name</b></td><td><b>Missions</b></td><td><b>Money</b></td></tr>', '<tr><td><b>Name</b></td><td><b>Aufgaben</b></td><td><b>Geld</b></td></tr>') + tbl.map(([n, m, d]) => `<tr><td>${esc(n)}</td><td>${d}/${MISSIONS.length}</td><td>${m}</td></tr>`).join('');
  const best = MISSIONS.map(m => state.best[m.id] ? `${esc(tx(m.title))}: ${fmtTime(state.best[m.id])}` : null).filter(Boolean);
  $('stats').innerHTML = L(`Cash bundles: ${state.cash.length}/${pickups.length}<br>`, `Geldbündel: ${state.cash.length}/${pickups.length}<br>`) + (best.length ? L('Best times: ', 'Bestzeiten: ') + best.join(' · ') : L('No best times yet.', 'Noch keine Bestzeiten.')) + (net.connected ? '' : L('<br><br>Playing solo. Multiplayer: pause menu → “Multiplayer (LAN)”.', '<br><br>Allein unterwegs. Mehrspieler: Pause-Menü → „Mehrspieler (LAN)“.'));
}

// ---------- Sound: echte Aufnahmen (CC0) mit Raumhall und 3D-Ton ----------
// Quellen: Freesound (CC0), Kenney-Pakete (CC0), Musik von OpenGameArt (CC0). Details in assets/LIZENZEN.txt
const audio = { ctx: null, buf: {}, amb: {}, engines: [], gullT: 4, listenerOK: false, crowdT: 0, crowd: 1 };
const SFX_VAR = { step_stone: [0, 6], step_grass: [0, 5], step_metal: [0, 5], step_wood: [0, 5], gull: [1, 5], cloth: [1, 4] };
const SFX_ONE = ['land', 'land2', 'woosh', 'portal_shot', 'portal_open', 'portal_long', 'teleport', 'teleport2', 'door_slide', 'door_slide2', 'button', 'switch', 'box_drop', 'box_drop2', 'box_fall', 'splash', 'car_pass', 'engine', 'horn', 'horn2', 'cheer', 'murmur', 'camera', 'alarm', 'hum', 'zap', 'notify', 'cassette', 'coins', 'coins2', 'pick', 'ff0', 'ff1', 'metal', 'ui_click', 'ui_select', 'ui_confirm', 'ui_error', 'j_win_steel', 'j_win_sax', 'j_fail', 'j_start', 'j_item', 'j_side', 'amb_city', 'amb_plaza', 'amb_harbor', 'amb_roof', 'amb_birds'];
function initAudio() {
  if (audio.ctx) { audio.ctx.resume?.(); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  try {
    const ctx = new C(); audio.ctx = ctx;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3; comp.attack.value = 0.005; comp.release.value = 0.2;
    audio.master = ctx.createGain(); audio.master.gain.value = 0.9; comp.connect(audio.master); audio.master.connect(ctx.destination);
    audio.sfx = ctx.createGain(); audio.sfx.gain.value = settings.volume; audio.sfx.connect(comp);
    audio.music = ctx.createGain(); audio.music.gain.value = settings.music; audio.music.connect(comp);
    audio.ambBus = ctx.createGain(); audio.ambBus.gain.value = 0.9; audio.ambBus.connect(audio.sfx);
    // Raumhall: kurzer, warmer Stadthall (Häuserschluchten), selbst erzeugt
    const n = Math.floor(ctx.sampleRate * 1.9), ir = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = 0; i < n; i++) { const t = i / n; d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 3.2) * (i < ctx.sampleRate * 0.012 ? 0 : 1); }
      for (const [ms, g] of [[19, 0.5], [37, 0.35], [61, 0.28], [97, 0.2]]) { const k = Math.floor(ctx.sampleRate * (ms + c * 4) / 1000); d[k] += g * (Math.random() < 0.5 ? -1 : 1); }
    }
    const conv = ctx.createConvolver(); conv.buffer = ir;
    const rlp = ctx.createBiquadFilter(); rlp.type = 'lowpass'; rlp.frequency.value = 5200;
    audio.rev = ctx.createGain(); audio.rev.gain.value = 1; audio.rev.connect(conv); conv.connect(rlp); rlp.connect(audio.sfx);
    const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    audio.noise = buf;
    loadSounds();
  } catch (e) { console.warn('Audio', e); audio.ctx = null; }
}
function loadSounds() {
  const names = [...SFX_ONE]; for (const [k, [b, c]] of Object.entries(SFX_VAR)) for (let i = 0; i < c; i++) names.push(k + (b + i));
  for (const n of names) fetch('assets/sfx/' + n + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); })
    .then(a => new Promise((res, rej) => audio.ctx.decodeAudioData(a, res, rej))).then(b => { audio.buf[n] = b; }).catch(() => {});
}
function setPos3(p, v) { if (p.positionX) { const t = audio.ctx.currentTime; p.positionX.setValueAtTime(v.x, t); p.positionY.setValueAtTime(v.y, t); p.positionZ.setValueAtTime(v.z, t); } else p.setPosition(v.x, v.y, v.z); }
// Aufnahme abspielen; pos = Ort in der Welt (3D-Ton), rev = Anteil Hall. Gibt null zurück, wenn (noch) nicht geladen
function playSnd(name, o = {}) {
  const c = audio.ctx; if (!c) return null;
  let key = name; const V = SFX_VAR[name]; if (V) key = name + (V[0] + Math.floor(Math.random() * V[1]));
  const buf = o.buffer || audio.buf[key]; if (!buf) return null;
  const s = c.createBufferSource(); s.buffer = buf; s.loop = !!o.loop;
  s.playbackRate.value = (o.rate || 1) * (1 + (o.vary ?? 0.05) * (Math.random() * 2 - 1));
  const g = c.createGain(); g.gain.value = o.vol ?? 1; s.connect(g);
  let out = g;
  if (o.pos) {
    const p = c.createPanner(); p.panningModel = o.hrtf === false ? 'equalpower' : 'HRTF'; p.distanceModel = 'inverse';
    p.refDistance = o.ref || 2; p.rolloffFactor = o.roll ?? 1.1; p.maxDistance = 250; setPos3(p, o.pos); g.connect(p); out = p; s.panner = p;
  }
  out.connect(o.dest || audio.sfx);
  const rv = o.rev ?? 0.2; if (rv > 0 && !o.dest) { const sg = c.createGain(); sg.gain.value = rv; out.connect(sg); sg.connect(audio.rev); }
  s.start(c.currentTime + (o.at || 0), o.offset || 0); s.out = g; return s;
}
function tone(f, dur, type = 'sine', vol = 0.25, to = null, at = 0, dest) {
  const c = audio.ctx; if (!c) return; const t = c.currentTime + at;
  const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dest || audio.sfx); o.start(t); o.stop(t + dur + 0.05);
}
function noiseHit(dur, vol = 0.3, type = 'bandpass', f = 1000, to = null, at = 0, q = 1, dest) {
  const c = audio.ctx; if (!c) return; const t = c.currentTime + at;
  const s = c.createBufferSource(); s.buffer = audio.noise; s.playbackRate.value = 0.8 + Math.random() * 0.4;
  const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q; if (to) fl.frequency.exponentialRampToValueAtTime(to, t + dur);
  const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl); fl.connect(g); g.connect(dest || audio.sfx); s.start(t, Math.random()); s.stop(t + dur + 0.05);
}
// Rückfall: die alten, synthetischen Klänge (falls Dateien fehlen)
const synth = {
  portal(slot) { const b = slot ? 520 : 760; tone(b, 0.18, 'sawtooth', 0.12, b * 2.2); tone(b * 1.5, 0.35, 'sine', 0.12, b * 0.7, 0.05); noiseHit(0.25, 0.15, 'highpass', 3000, 800); },
  fizzle() { noiseHit(0.3, 0.2, 'bandpass', 2500, 300, 0, 3); tone(300, 0.2, 'square', 0.05, 90); },
  whoosh(v = 1) { noiseHit(0.45, 0.3 * v, 'bandpass', 300, 2600, 0, 1.5); tone(180, 0.4, 'sine', 0.12 * v, 520); },
  jump() { noiseHit(0.08, 0.06, 'lowpass', 900); },
  land(v) { noiseHit(0.18, 0.18 * v + 0.05, 'lowpass', 400, 120); },
  pick() { tone(440, 0.08, 'square', 0.06, 660); }, throw() { noiseHit(0.2, 0.15, 'bandpass', 800, 2400); },
  button(on = true) { tone(on ? 600 : 400, 0.08, 'square', 0.08); tone(on ? 900 : 300, 0.12, 'square', 0.06, null, 0.07); },
  door() { noiseHit(0.4, 0.12, 'lowpass', 220, 140); }, zap() { noiseHit(0.35, 0.25, 'highpass', 4000, 9000); tone(120, 0.3, 'sawtooth', 0.08, 60); },
  cash() { tone(1318, 0.12, 'triangle', 0.15); tone(1760, 0.3, 'triangle', 0.15, null, 0.08); noiseHit(0.15, 0.08, 'highpass', 6000, null, 0.08); },
  splash() { noiseHit(0.8, 0.35, 'lowpass', 1800, 200); }, hurt() { tone(220, 0.4, 'sawtooth', 0.15, 70); },
  honk() { tone(392, 0.35, 'square', 0.08); tone(311, 0.35, 'square', 0.08); }, thud() { noiseHit(0.15, 0.15, 'lowpass', 300, 100); },
  power() { tone(600, 0.6, 'sawtooth', 0.08, 60); }, step() { noiseHit(0.05, 0.05, 'lowpass', 700 + Math.random() * 300); },
  stinger() { [0, 4, 7, 12].forEach((s, i) => tone(220 * 2 ** (s / 12), 0.35, 'sawtooth', 0.07, null, i * 0.08)); tone(110, 0.8, 'triangle', 0.15, null, 0.32); },
  passed() {
    const n = [[0, 0.0], [4, 0.12], [7, 0.24], [12, 0.36], [7, 0.52], [12, 0.62], [16, 0.74]];
    for (const [s, t] of n) { tone(261.6 * 2 ** (s / 12), 0.3, 'sawtooth', 0.08, null, t); tone(261.6 * 2 ** (s / 12) / 2, 0.3, 'triangle', 0.1, null, t); }
    for (const s of [0, 4, 7, 12]) tone(261.6 * 2 ** (s / 12), 1.4, 'sawtooth', 0.05, null, 0.92);
    noiseHit(0.5, 0.12, 'highpass', 7000, null, 0.92);
  },
  failed() { [7, 6, 5, 0].forEach((s, i) => tone(196 * 2 ** (s / 12), 0.4, 'sawtooth', 0.08, null, i * 0.25)); }
};
const sfx = {
  portal(slot, pos) { playSnd('portal_shot', { vol: 0.5, rate: slot ? 0.88 : 1.06, rev: 0.1 }) || synth.portal(slot); if (pos) playSnd('portal_open', { pos, vol: 1, rate: slot ? 0.84 : 1, ref: 3, rev: 0.35 }); },
  fizzle(pos) { playSnd('ff0', { vol: 0.55, rate: 1.25, pos, rev: 0.25 }) || synth.fizzle(); },
  whoosh(v = 1) { playSnd('teleport', { vol: 0.5 * v, rate: 0.85, rev: 0.25 }) || synth.whoosh(v); playSnd('woosh', { vol: 0.75 * v, rate: 0.75 }); },
  jump() { playSnd('cloth', { vol: 0.3, rev: 0.05 }) || synth.jump(); },
  land(v) { playSnd(v > 0.45 ? 'land' : 'land2', { vol: 0.3 + 0.6 * v, rev: 0.12 }) || synth.land(v); },
  pick() { playSnd('pick', { vol: 0.55 }) || synth.pick(); playSnd('box_drop2', { vol: 0.2, rate: 1.4 }); },
  throw() { playSnd('woosh', { vol: 0.6, rate: 1.1 }) || synth.throw(); playSnd('cloth', { vol: 0.25 }); },
  button(on = true, pos) { playSnd('button', { vol: 0.85, rate: on ? 1.05 : 0.82, pos }) || synth.button(on); },
  door(pos) { playSnd('door_slide', { vol: 0.75, pos, ref: 4, rev: 0.3 }) || synth.door(); },
  zap(pos) { playSnd('zap', { vol: 0.7, pos }) || synth.zap(); },
  cash() { playSnd('coins', { vol: 0.8 }) || synth.cash(); playSnd('notify', { vol: 0.22, at: 0.06, rev: 0 }); },
  splash() { playSnd('splash', { vol: 0.95, rev: 0.15 }) || synth.splash(); },
  hurt() { playSnd('zap', { vol: 0.75, rate: 0.7 }) || synth.hurt(); playSnd('land', { vol: 0.5 }); },
  honk(pos) { playSnd(Math.random() < 0.5 ? 'horn' : 'horn2', { vol: 0.9, pos, ref: 6, rev: 0.3 }) || synth.honk(); },
  thud(pos, v = 1) { playSnd('box_drop', { vol: 0.35 + 0.55 * v, pos, rate: 0.75 }) || synth.thud(); },
  power() { playSnd('ff1', { vol: 0.6, rate: 0.6, rev: 0.3 }) || synth.power(); },
  step(surf = 'stone', vol = 0.4, pos) { playSnd('step_' + surf, { vol, pos, rev: 0.1, vary: 0.08 }) || (pos ? null : synth.step()); },
  stinger() { playSnd('j_start', { vol: 0.75, rev: 0.12 }) || synth.stinger(); },
  passed() { if (!playSnd('j_win_steel', { vol: 0.85, rev: 0.15 })) return synth.passed(); playSnd('j_win_sax', { vol: 0.55, at: 0.04, rev: 0.15 }); },
  failed() { playSnd('j_fail', { vol: 0.8, rev: 0.12 }) || synth.failed(); },
  item() { playSnd('j_item', { vol: 0.7, rev: 0.12 }) || synth.cash(); },
  side() { playSnd('j_side', { vol: 0.7, rev: 0.12 }) || synth.cash(); },
  camera(pos) { playSnd('camera', { vol: 0.8, pos, rev: 0.05 }) || noiseHit(0.08, 0.2, 'highpass', 3000); },
  cheer(pos, v = 1) { playSnd('cheer', { vol: v, pos, ref: 6, hrtf: false, rev: 0.25 }); },   // nur Erwachsene: die zweite Jubel-Aufnahme klang nach Kindern, die es in der Stadt nicht gibt
  ui(kind = 'click') { playSnd('ui_' + kind, { vol: 0.45, rev: 0, vary: 0 }) || tone(kind === 'error' ? 220 : 880, 0.05, 'sine', 0.06); },
  cassette() { playSnd('cassette', { vol: 0.8 }); },
  metal(pos, v = 1) { playSnd('metal', { vol: v, pos }); }
};
let siren = null;
function alarmOn(on) {
  const c = audio.ctx;
  if (on && c && !siren) {
    const s = playSnd('alarm', { loop: true, vol: 0.45, vary: 0, rev: 0.3 });
    if (s) siren = { s };
    else {
      const o = c.createOscillator(), lfo = c.createOscillator(), lg = c.createGain(), g = c.createGain();
      o.type = 'square'; o.frequency.value = 760; lfo.frequency.value = 1.6; lg.gain.value = 180; lfo.connect(lg); lg.connect(o.frequency);
      g.gain.value = 0.035; o.connect(g); g.connect(audio.sfx); o.start(); lfo.start(); siren = { o, lfo };
    }
  }
  if (!on && siren) { if (siren.s) siren.s.stop(); else { siren.o.stop(); siren.lfo.stop(); } siren = null; }
  mstate.alarmFx = on;
}

// ---------- Umgebung: Stadt, Platz, Hafen, Wind, Vögel, Möwen, Motoren ----------
const _al = new Vector3(), _af = new Vector3(), _au = new Vector3();
function ambGain(name, target, dt) {
  const A = audio.amb;
  if (!A[name]) { if (!audio.buf[name]) return; A[name] = playSnd(name, { loop: true, vol: 0, dest: audio.ambBus, vary: 0, offset: Math.random() * 20 }); A[name].cur = 0; }
  const a = A[name]; a.cur += (target - a.cur) * Math.min(1, dt * 1.5); a.out.gain.value = a.cur;
}
// Selbst erzeugte Klangflächen: Brandung am Strand, Wind auf Höhen und im Tal, Grillen in warmen Nächten (Park, Tal)
function procAmb() {
  const c = audio.ctx; if (audio.proc || !c || !audio.noise) return audio.proc;
  const mk = (type, f, q) => { const s = c.createBufferSource(); s.buffer = audio.noise; s.loop = true; const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = c.createGain(); g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(audio.ambBus); s.start(0, Math.random() * 1.5); return { s, fl, g, cur: 0 }; };
  const surf = mk('lowpass', 700, 0.4), wind = mk('bandpass', 420, 0.6);
  // Grillen: hoher Ton, rhythmisch ein- und ausgeblendet
  const o = c.createOscillator(); o.type = 'square'; o.frequency.value = 4400; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 4400; bp.Q.value = 8;
  const chirp = c.createGain(); chirp.gain.value = 0; const cg = c.createGain(); cg.gain.value = 0; o.connect(bp); bp.connect(chirp); chirp.connect(cg); cg.connect(audio.ambBus); o.start();
  audio.proc = { surf, wind, crick: { o, chirp, g: cg, cur: 0 }, t: 0 };
  return audio.proc;
}
function procGain(n, target, dt, k = 1.2) { n.cur += (target - n.cur) * Math.min(1, dt * k); n.g.gain.value = n.cur; }
function updateAudio(dt) {
  const c = audio.ctx; if (!c || c.state !== 'running') return;
  // Zuhörer = Kamera
  const L = c.listener; camera.getWorldPosition(_al); camera.getWorldDirection(_af); _au.set(0, 1, 0).applyQuaternion(camera.quaternion);
  if (L.positionX) { const t = c.currentTime; L.positionX.setValueAtTime(_al.x, t); L.positionY.setValueAtTime(_al.y, t); L.positionZ.setValueAtTime(_al.z, t); L.forwardX.setValueAtTime(_af.x, t); L.forwardY.setValueAtTime(_af.y, t); L.forwardZ.setValueAtTime(_af.z, t); L.upX.setValueAtTime(_au.x, t); L.upY.setValueAtTime(_au.y, t); L.upZ.setValueAtTime(_au.z, t); }
  else { L.setPosition(_al.x, _al.y, _al.z); L.setOrientation(_af.x, _af.y, _af.z, _au.x, _au.y, _au.z); }
  const vg = p => (VAL.h && valleyY(p.x, p.z)) || 0, p = _al, harborF = clamp((p.z - 118) / 30, 0, 1), roofF = clamp((p.y - vg(p) - 8) / 14, 0, 1), valleyF = clamp((-150 - p.z) / 25, 0, 1);
  const plazaF = clamp(1 - (Math.hypot(p.x, p.z) - 14) / 26, 0, 1), parkF = clamp(1 - (Math.hypot(p.x + 56, p.z - 56) - 16) / 22, 0, 1);
  ambGain('amb_city', 0.55 * (1 - harborF * 0.75) * (1 - roofF * 0.45) * (1 - valleyF * 0.85), dt);
  // Stimmengewirr auf dem Platz nur so laut, wie dort auch Leute zu sehen sind
  if ((audio.crowdT -= dt) <= 0) { audio.crowdT = 0.5; let n = 0; for (const q of npcs) if (q.ready && Math.hypot(q.x - p.x, q.z - p.z) < 26) n++; audio.crowd = clamp((n - 2) / 8, 0, 1); }
  ambGain('amb_plaza', 0.5 * plazaF * (1 - roofF * 0.6) * (0.25 + 0.75 * (audio.crowd ?? 1)), dt);
  ambGain('amb_birds', 0.55 * Math.max(parkF, plazaF * 0.6, valleyF) * (1 - roofF * 0.5), dt);
  ambGain('amb_harbor', 0.75 * harborF, dt);
  ambGain('amb_roof', 0.8 * roofF, dt);
  { const P = procAmb(); if (P) {
    P.t += dt;
    // Brandung: Nähe zur Wasserlinie (Oststrand, Sunset Point), Wellen kommen in langen Zügen
    const beachF = Math.max(clamp(1 - Math.abs(p.z - 167) / 22, 0, 1) * clamp((p.x - 40) / 20, 0, 1), clamp((p.z - 150) / 30, 0, 1) * clamp((p.x - 150) / 30, 0, 1));
    const wave = 0.55 + 0.45 * Math.sin(P.t * 0.9) * Math.sin(P.t * 0.37 + 1.1);
    procGain(P.surf, 0.32 * beachF * wave * (1 - roofF * 0.6), dt, 3); P.surf.fl.frequency.value = 500 + 500 * wave;
    // Wind: auf Dächern und im höheren Tal, in Böen
    const hi = clamp((p.y - 20) / 40, 0, 1), gust = 0.6 + 0.4 * Math.sin(P.t * 0.23) * Math.sin(P.t * 0.61 + 2.0);
    procGain(P.wind, 0.16 * Math.max(roofF * 0.7, valleyF * (0.35 + 0.65 * hi)) * gust, dt, 2); P.wind.fl.frequency.value = 300 + 260 * gust;
    // Grillen nachts in Park und Tal
    const night = TOD && (TOD.min > 21 * 60 || TOD.min < 5 * 60) ? 1 : 0;
    procGain(P.crick, 0, dt, 0.8); P.crick.chirp.gain.value = 0;   // künstliche Grillen aus (hohes Piepen); night bleibt für später
    void night;
  } }
  // Möwen: am Hafen oft, über der Stadt selten
  audio.gullT -= dt;
  if (audio.gullT <= 0) {
    audio.gullT = harborF > 0.3 ? 2.5 + Math.random() * 7 : 18 + Math.random() * 30;
    const a = Math.random() * 6.28, r = 12 + Math.random() * 30;
    playSnd('gull', { pos: new Vector3(p.x + Math.cos(a) * r, p.y + 8 + Math.random() * 14, p.z + Math.sin(a) * r), vol: 0.5 + harborF * 0.4, ref: 8, rev: 0.25 });
  }
  // Motoren: die vier nächsten Autos klingen, mit Dopplereffekt
  if (audio.buf.engine && typeof traffic !== 'undefined') {
    if (!audio.engines.length) for (let i = 0; i < 4; i++) { const s = playSnd('engine', { loop: true, vol: 0, pos: p, ref: 4, roll: 1.3, vary: 0.1, offset: Math.random() * 8, rev: 0.15 }); if (s) audio.engines.push(s); }
    const near = traffic.filter(t => t.mesh.visible).map(t => [t, t.mesh.position.distanceToSquared(p)]).sort((a, b) => a[1] - b[1]).slice(0, audio.engines.length);
    audio.engines.forEach((s, i) => {
      const e = near[i];
      if (!e || e[1] > 55 * 55 || window.RIFT?.noTraffic) { s.out.gain.value *= 0.9; return; }
      const t = e[0], q = t.mesh.position, vx = Math.cos(t.yaw) * t.speed, vz = -Math.sin(t.yaw) * t.speed, d = Math.sqrt(e[1]) || 1;
      const toward = (vx * (p.x - q.x) + vz * (p.z - q.z)) / d, dop = clamp(343 / (343 - toward), 0.85, 1.2);
      setPos3(s.panner, _au.set(q.x, 0.6, q.z));
      s.playbackRate.value = (0.85 + t.speed / 28) * dop * (1 + i * 0.03);
      s.out.gain.value += (0.55 - s.out.gain.value) * 0.2;
    });
  }
}

// ---------- Stimmen: vorab erzeugte Sprachaufnahmen (Piper), Browser-Stimme nur als Notlösung ----------
// Jede Zeile liegt je Sprache und Stimme in einer Sammeldatei assets/voice/<en|de>_<stimme>.json { hash: base64-mp3 }
const VOICES = ['f1', 'f2', 'm1', 'm2', 'dj', 'ai'];
const vbank = { banks: {}, cur: [], seq: 0 };
const vHash = t => { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
function voiceOf(who) { if (who.voice) return who.voice; return (who.gender === 'm' ? 'm' : 'f') + (1 + (Math.abs(who.seed | 0) % 2)); }
function loadBank(lang, v) {
  const k = lang + '_' + v;
  if (!vbank.banks[k]) vbank.banks[k] = fetch((window.ASSET_URLS && window.ASSET_URLS['voice/' + k + '.json']) || ('assets/voice/' + k + '.json')).then(r => r.ok ? r.json() : {}).catch(() => ({}));
  return vbank.banks[k];
}
// alle Stimmen der aktuellen Sprache im Hintergrund vorladen
function preloadVoices() { const lg = settings.lang === 'de' ? 'de' : 'en'; for (const v of VOICES) loadBank(lg, v); }
async function clipBuffer(lang, v, text) {
  const bank = await loadBank(lang, v), h = vHash(text), d = bank[h]; if (!d) return null;
  if (d instanceof AudioBuffer) return d;
  const bin = atob(d), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  const buf = await new Promise((res, rej) => audio.ctx.decodeAudioData(u8.buffer, res, rej)).catch(() => null);
  if (buf) bank[h] = buf; return buf;
}
const speaking = () => vbank.cur.length > 0 || (typeof speechSynthesis !== 'undefined' && speechSynthesis.speaking);
function stopSpeech() { for (const s of vbank.cur) { try { s.stop(); } catch (e) { } } vbank.cur = []; vbank.seq++; if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel(); }
// text (oder Liste von Satzteilen) sprechen; who.gender 'f'/'m', who.seed (feste Stimme je Person), who.pos (3D), who.voice ('dj')
function say(text, who = {}, vol = 1, interrupt = true) {
  if (settings.voices === false || !audio.ctx) return false;
  if (!interrupt && speaking()) return false;
  if (interrupt) stopSpeech();
  const parts = Array.isArray(text) ? text : [text], lang = settings.lang === 'de' ? 'de' : 'en', v = voiceOf(who), my = ++vbank.seq;
  // Passanten: natürliche Online-Stimmen des Browsers, falls vorhanden (SUNNY und Radio bleiben bei den eigenen Aufnahmen)
  if (!who.voice) { const nv = natVoices(lang, who.gender); if (nv.length) { natSay(parts.join(' '), who, vol, nv); return true; } }
  const rate = who.voice === 'ai' ? 1.05 : who.voice ? 1 : 0.96 + ((Math.abs(who.seed | 0) * 0.37) % 1) * 0.08;   // jede Person klingt etwas anders, SUNNY etwas heller
  Promise.all(parts.map(t => clipBuffer(lang, v, t))).then(bufs => {
    if (my !== vbank.seq) return;
    if (bufs.some(b => !b)) { browserSay(parts.join(' '), who, vol); return; }
    let at = 0.02;
    for (const b of bufs) {
      const s = playSnd('_', { buffer: b, pos: who.pos, vol: clamp(vol * 1.15, 0, 1.4), rate, vary: 0, rev: who.pos ? 0.12 : 0, at, ref: 3, roll: 0.9, dest: who.voice === 'ai' ? aiBus() : who.pos ? undefined : audio.sfx });
      if (!s) continue;
      vbank.cur.push(s); s.onended = () => { vbank.cur = vbank.cur.filter(x => x !== s); };
      at += b.duration / rate + 0.14;
    }
  });
  return true;
}
// Notlösung: Stimme des Browsers
const voice = { ok: typeof speechSynthesis !== 'undefined', list: [] };
function loadVoices() { if (voice.ok) voice.list = speechSynthesis.getVoices(); if (typeof natInfo === 'function') natInfo(); }
if (voice.ok) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
const FEMALE_VOICE = /katja|hedda|anna|petra|marlene|vicki|helena|sabine|female|frau|seraphina|amala|elke|louisa|tanja|klarissa|zira|aria|jenny|samantha|susan|hazel|libby|sonia|emma|ava\b|michelle|natasha|clara|jane|nancy|sara\b|ingrid|leni|kerstin|maja|ruth|aria|sonja|ivy|amber|ashley|cora|elizabeth|monica|jessa|ella/i, MALE_VOICE = /conrad|stefan|hans|markus|yannick|martin|daniel|\bmale|mann|killian|florian|jonas|bernd|ralf|christoph|david|mark|guy|george|ryan|alex|eric|roger|steffan|brian|andrew|thomas|william|davis|tony|jason|connor|mitchell|kasper|klaus|\bjan\b|tim\b|liam|noah|ken\b|oliver|elliot|alfie|ethan|ollie/i;
// Kinderstimmen gibt es bei manchen Diensten (z. B. Gisela, Ana, Maisie) – in der Stadt laufen keine Kinder herum, also nie verwenden
const CHILD_VOICE = /gisela|\bana\b|maisie|child|kind/i, NATURAL_VOICE = /natural|neural|online/i;
function natVoices(lang, gender) {
  if (!voice.ok || settings.natVoices === false || !voice.list.length) return [];
  const pre = lang === 'de' ? /^de/i : /^en/i;
  const L = voice.list.filter(v => pre.test(v.lang) && NATURAL_VOICE.test(v.name) && !/undefined/i.test(v.name) && !CHILD_VOICE.test(v.name));
  return L.filter(v => gender === 'm' ? MALE_VOICE.test(v.name) && !FEMALE_VOICE.test(v.name) : FEMALE_VOICE.test(v.name) && !MALE_VOICE.test(v.name)).sort((a, b) => a.name < b.name ? -1 : 1);
}
function natSay(text, who, vol, pool) {
  const u = new SpeechSynthesisUtterance(text), k = Math.abs(who.seed | 0);
  u.voice = pool[k % pool.length]; u.lang = u.voice.lang;
  u.rate = 1; u.pitch = 1 + (((k * 0.37) % 1) - 0.5) * 0.12;   // jede Person etwas anders (manche Online-Stimmen ignorieren die Tonhöhe)
  u.volume = clamp(vol * settings.volume * 1.15, 0, 1);
  speechSynthesis.speak(u);
}
function natInfo() {
  const el = $('natInfo'); if (!el) return;
  const lg = settings.lang === 'de' ? 'de' : 'en', f = natVoices(lg, 'f').length, m = natVoices(lg, 'm').length;
  el.textContent = settings.natVoices === false ? '' : f + m ? L(`(found: ${f} female, ${m} male)`, `(gefunden: ${f} weiblich, ${m} männlich)`) : L('(none found – e.g. Microsoft Edge has them)', '(keine gefunden – z. B. Microsoft Edge hat welche)');
}
// Chromes „Google Deutsch“ und „Google US English“ sind Frauenstimmen, ohne dass es im Namen steht
const isFemaleV = v => FEMALE_VOICE.test(v.name) || /^google (deutsch|us english|français|español|italiano)/i.test(v.name);
const isMaleV = v => MALE_VOICE.test(v.name) && !isFemaleV(v);
function browserSay(text, who, vol) {
  if (!voice.ok) return;
  const u = new SpeechSynthesisUtterance(text); u.lang = LOCALE();
  const pre = settings.lang === 'de' ? /^de/i : /^en/i, lv = voice.list.filter(v => pre.test(v.lang) && !CHILD_VOICE.test(v.name));
  // nur Stimmen, deren Geschlecht sicher passt; ein Mann ohne passende Stimme bleibt lieber stumm (die Sprechblase steht ja da)
  const pool = lv.filter(v => who.gender === 'm' ? isMaleV(v) : !isMaleV(v));
  if (!pool.length) return;
  // Chrome: die Google-Stimmen (aus dem Netz) klingen deutlich natürlicher als die alten Windows-Stimmen (Hedda, Stefan …)
  const good = v => /google|natural|neural|online/i.test(v.name), best = pool.filter(good);
  const list = best.length ? best : pool; u.voice = list[Math.abs(who.seed | 0) % list.length];
  u.rate = 1.04; u.volume = clamp(vol * settings.volume * 1.2, 0, 1);
  speechSynthesis.speak(u);
}

// ---------- Radio: RIFT FM 88.5 (echte Musik, CC0) ----------
const radio = { on: false, idx: 0, el: null, node: null, failed: false };
const DJ_LINES = title => [['You\'re listening to RIFT FM, eighty-eight point five. Palmera Bay, stay tuned!', 'Du hörst RIFT FM, achtundachtzig Komma fünf. Palmera Bay, bleib dran!'], ['RIFT FM. Music for everyone who likes walking through walls.', 'RIFT FM. Musik für alle, die gerne durch Wände gehen.'], [`And the music keeps going on RIFT FM with ${title}.`, `Und weiter geht's auf RIFT FM mit ${title}.`]];
const RADIO_TRACKS = [['radio1', 'Synthwave 421k', 'The Cynic Project'], ['radio2', 'Cyber Runner', 'ansimuz'], ['radio3', 'Chill Lofi', 'omfgdude'], ['radio4', 'Synthwave 15k', 'The Cynic Project']];
function radioToggle() {
  initAudio(); if (!audio.ctx) return;
  radio.on = !radio.on; $('radio').classList.toggle('on', radio.on);
  if (radio.on) radioPlay(true); else { radio.el?.pause(); synthRadio(false); }
}
function radioPlay(first) {
  if (radio.failed) { synthRadio(true); toast(L('RIFT FM 88.5 – synthwave from Palmera Bay', 'RIFT FM 88.5 – Synthwave aus Palmera Bay')); return; }
  if (!radio.el) {
    radio.el = new Audio(); radio.el.preload = 'auto';
    try { radio.node = audio.ctx.createMediaElementSource(radio.el); radio.node.connect(audio.music); } catch (e) { radio.el.volume = settings.music; }
    radio.el.onended = () => { radio.idx = (radio.idx + 1) % RADIO_TRACKS.length; if (radio.on) radioPlay(false); };
    radio.el.onerror = () => { radio.failed = true; if (radio.on) radioPlay(true); };
  }
  const [file, title, artist] = RADIO_TRACKS[radio.idx];
  radio.el.src = 'assets/sfx/' + file + '.mp3';
  radio.el.play().catch(() => { radio.failed = true; if (radio.on) radioPlay(true); });
  toast(L(`RIFT FM 88.5 – “${title}” by ${artist}`, `RIFT FM 88.5 – „${title}“ von ${artist}`));
  if (!first) { if (Math.random() < 0.35) sunnySay(sunnyPick('radio')); else say(tx(pick(DJ_LINES(title))), { voice: 'dj' }, 0.7, false); }
}
function radioNext() { if (!radio.on || radio.failed) return; radio.idx = (radio.idx + 1) % RADIO_TRACKS.length; radioPlay(false); }

// ---------- Radio: RIFT FM (generativer Synthwave) ----------
const rsyn = { step: 0, next: 0, timer: null, delay: null };
const BPM = 104, S16 = 60 / BPM / 4;
const PROGS = [[[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], [[50, 53, 57], [57, 60, 64], [52, 55, 59], [55, 59, 62]]];
const mtof = m => 440 * 2 ** ((m - 69) / 12);
// Rückfall, wenn die Musikdateien nicht laden: live erzeugter Synthwave
function synthRadio(on) {
  if (on) {
    if (!rsyn.delay) { const d = audio.ctx.createDelay(); d.delayTime.value = S16 * 3; const fb = audio.ctx.createGain(); fb.gain.value = 0.35; d.connect(fb); fb.connect(d); d.connect(audio.music); rsyn.delay = d; }
    clearInterval(rsyn.timer); rsyn.next = audio.ctx.currentTime + 0.1; rsyn.timer = setInterval(radioTick, 40);
  } else { clearInterval(rsyn.timer); rsyn.timer = null; }
}
function radioTick() {
  const c = audio.ctx; if (!c) return;
  while (rsyn.next < c.currentTime + 0.25) { radioStep(rsyn.step, rsyn.next - c.currentTime); rsyn.step++; rsyn.next += S16; }
}
function radioStep(s, at) {
  const M = audio.music, bar = Math.floor(s / 16), prog = PROGS[Math.floor(bar / 8) % 2], ch = prog[bar % 4], i = s % 16;
  if (i % 4 === 0) tone(110, 0.25, 'sine', 0.5, 38, at, M);
  if (i === 4 || i === 12) { noiseHit(0.2, 0.25, 'bandpass', 1800, 900, at, 0.8, M); tone(190, 0.12, 'triangle', 0.12, 140, at, M); }
  if (i % 2 === 1) noiseHit(0.05, 0.07, 'highpass', 8000, null, at, 1, M);
  if (i % 2 === 0) { const root = ch[0] - 24 + (i % 8 === 6 ? 12 : 0); tone(mtof(root), S16 * 1.8, 'sawtooth', 0.1, null, at, M); }
  const arp = [0, 1, 2, 1, 2, 0, 2, 1][i % 8]; const note = ch[arp] + 12 + (bar % 2 && i > 7 ? 12 : 0);
  if (audio.ctx) { tone(mtof(note), S16 * 0.9, 'square', 0.025, null, at, rsyn.delay); tone(mtof(note), S16 * 0.9, 'square', 0.03, null, at, M); }
  if (i === 0) for (const n of ch) { tone(mtof(n), S16 * 15, 'sawtooth', 0.018, null, at, M); tone(mtof(n) * 1.006, S16 * 15, 'sawtooth', 0.018, null, at, M); }
  if (bar % 4 === 3 && [0, 3, 6, 10].includes(i)) tone(mtof(ch[(i / 3 | 0) % 3] + 24), S16 * 2.5, 'triangle', 0.05, null, at, M);
}
