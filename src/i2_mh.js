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
  ['abend', ['Little black dress & pumps', 'Kleines Schwarzes & Pumps']], ['kostuem', ['Suit & stiletto booties', 'Kostüm & Stiefeletten']],
  ['festival', ['Bandeau, shorts & white wedge boots', 'Bandeau, Shorts & weiße Keilstiefel']], ['korsage', ['Corset top, leggings & over-knees', 'Korsage, Leggings & Overknees']],
  ['boho', ['Knotted shirt, bootcut jeans & ankle boots', 'Knotenbluse, Schlagjeans & Stiefeletten']], ['zebra', ['Zebra dress & knee boots', 'Zebrakleid & Kniestiefel']]];
const MH_M = [['casual', ['T-shirt & jeans', 'T-Shirt & Jeans']], ['jeans', ['Tank top & biker boots', 'Tanktop & Bikerboots']],
  ['cargo', ['Cargo trousers & shirt', 'Cargohose & Shirt']], ['polo', ['Polo & trousers', 'Polo & Stoffhose']]];
const MH_HF = [['long01', ['Long', 'Lang']], ['ponytail01', ['Ponytail', 'Pferdeschwanz']], ['braid01', ['Braid', 'Zopf']],
  ['bob01', ['Side-swept bob', 'Bob, seitlich']], ['bob02', ['Short bob', 'Kurzer Bob']], ['afro01', ['Curls', 'Locken']],
  ['hazel', ['Long waves', 'Lange Wellen']], ['daisy', ['Long layers', 'Lang gestuft']], ['hippy', ['Very long', 'Sehr lang']], ['curls', ['Curly mane', 'Lockenmähne']],
  ['waves', ['Shoulder-length waves', 'Schulterlang wellig']], ['fringebob', ['Bob with fringe', 'Bob mit Pony']],
  ['lbraid', ['Long braid', 'Langer Zopf']], ['fbraid', ['French braid', 'Flechtzopf']], ['braidbun', ['Braided bun', 'Flechtdutt']]];
const MH_HM = [['short01', ['Short', 'Kurz']], ['short02', ['Medium', 'Mittellang']], ['short03', ['Side fringe', 'Seitenscheitel']], ['short04', ['Very short', 'Sehr kurz']],
  ['slick', ['Slicked back', 'Zurückgekämmt']], ['quiff', ['Quiff', 'Tolle']], ['mlong', ['Ponytail', 'Pferdeschwanz']]];
const MH_HAIR_DEF = { f: 'bob01', f2: 'afro01', f3: 'long01', f4: 'ponytail01', f5: 'ponytail01', f6: 'long01', m: 'short04', m2: 'short02', m3: 'short01', m4: 'short04', m5: 'short02' };
const MH_KEYS = ['f', 'f2', 'f3', 'f4', 'f5', 'f6', 'm', 'm2', 'm3', 'm4', 'm5'];
const MH_LOOKS = Object.fromEntries(MH_KEYS.map(k => [k, (k[0] === 'f' ? MH_F : MH_M).map(([id, n]) => [id, n, `mh2/${k}_${id}.glb`, MH_LIFT[`${k}_${id}`] || 0])]));
const MH_HAIRS = Object.fromEntries(MH_KEYS.map(k => [k, (k[0] === 'f' ? MH_HF : MH_HM).map(([id, n]) => [id, n, `mh2/${k}_h_${id}.glb`])]));
// Kleiderschrank mit Lagen (ab 28.22): je Figur ein Körper mh3/<Figur>_base.glb (Punktkennung _MHID) und je Teil eine Datei
// mh3/<Figur>_i_<Art>_<Teil>.glb. Unter jedem Teil blendet das Spiel die Körperstellen aus, die MakeHuman dafür vorsieht
// (Listen in mh3/masks_<f|m>.json, gleich für alle Figuren). Ein Kleid ersetzt Ober- und Unterteil.
const MH_IT = {
  f: { top: [['vneck', ['V-neck top', 'V-Top']], ['tank', ['Strappy top', 'Trägertop']], ['crop', ['Crop top', 'Crop-Top']], ['retro', ['Puff-sleeve top', 'Top mit Puffärmeln']], ['halter', ['Halter top', 'Neckholder-Top']],
      ['tube', ['Bandeau top', 'Bandeau-Top']], ['hicrop', ['High-neck crop top', 'Stehkragen-Crop-Top']], ['knot', ['Knotted shirt', 'Knotenbluse']], ['cami', ['Camisole', 'Spaghetti-Top']], ['corset', ['Corset top', 'Korsage']]],
    bottom: [['jeans', ['Skinny jeans', 'Skinny-Jeans']], ['shorts', ['Denim shorts', 'Jeans-Shorts']], ['mini', ['Plaid mini skirt', 'Karo-Minirock']], ['tiered', ['Tiered mini skirt', 'Stufen-Minirock']], ['long', ['Long skirt', 'Langer Rock']],
      ['leggings', ['Leggings', 'Leggings']], ['bootcut', ['Bootcut jeans', 'Schlagjeans']]],
    dress: [['halter', ['Halter dress', 'Neckholderkleid']], ['shift', ['Little black dress', 'Kleines Schwarzes']], ['cutout', ['Leopard dress', 'Leo-Kleid']], ['suit', ['Suit', 'Kostüm']],
      ['zebra', ['Zebra dress', 'Zebrakleid']], ['ruffle', ['Strapless ruffle dress', 'Rüschenkleid schulterfrei']]],
    shoes: [['halfboots', ['Heeled ankle boots', 'Absatz-Stiefeletten']], ['heelboots', ['High heeled boots', 'Hohe Absatzstiefel']], ['kneeboots', ['Knee boots', 'Kniestiefel']],
      ['booties', ['Stiletto booties', 'Stiletto-Stiefeletten']], ['pumps', ['Pumps', 'Pumps']], ['flats', ['Ballet flats', 'Ballerinas']],
      ['wedge', ['Wedge over-knee boots', 'Keilabsatz-Overknees']], ['thigh', ['Over-knee boots', 'Overknee-Stiefel']], ['ankle', ['White ankle boots', 'Weiße Stiefeletten']]] },
  m: { top: [['tee', ['T-shirt', 'T-Shirt']], ['tank', ['Tank top', 'Tanktop']], ['polo', ['Polo shirt', 'Poloshirt']], ['sweater', ['Knit sweater', 'Strickpulli']]],
    bottom: [['jeans', ['Classic jeans', 'Jeans klassisch']], ['straight', ['Straight jeans', 'Jeans gerade']], ['cargo', ['Cargo trousers', 'Cargohose']], ['trousers', ['Trousers', 'Stoffhose']]],
    dress: [], shoes: [['sneakers', ['Sneakers', 'Turnschuhe']], ['biker', ['Biker boots', 'Bikerboots']]] }
};
// Outfit-Vorlagen = Kombinationen der Teile (gleiche Namen wie die bisherigen kompletten Outfits)
const MH_PRESET = {
  f: { jeans: { top: 'vneck', bottom: 'jeans', shoes: 'halfboots' }, kleid: { dress: 'halter', shoes: 'heelboots' }, rock: { top: 'crop', bottom: 'mini', shoes: 'kneeboots' },
    sommer: { top: 'tank', bottom: 'shorts', shoes: 'booties' }, abend: { dress: 'shift', shoes: 'pumps' }, kostuem: { dress: 'suit', shoes: 'booties' },
    festival: { top: 'tube', bottom: 'shorts', shoes: 'wedge', col: { cShoe: 'weiss' } }, korsage: { top: 'corset', bottom: 'leggings', shoes: 'thigh' },
    boho: { top: 'knot', bottom: 'bootcut', shoes: 'ankle' }, zebra: { dress: 'zebra', shoes: 'kneeboots' } },
  m: { casual: { top: 'tee', bottom: 'straight', shoes: 'sneakers' }, jeans: { top: 'tank', bottom: 'jeans', shoes: 'biker' }, cargo: { top: 'tee', bottom: 'cargo', shoes: 'biker' }, polo: { top: 'polo', bottom: 'trousers', shoes: 'sneakers' } }
};
const MH_LAYERS = typeof MH_SLIFT !== 'undefined' && Object.keys(MH_SLIFT).length > 0;   // Lagen-Dateien vorhanden
// gewählte Teile: ausdrücklich gewählte Teile (mhTop/mhBot/mhDress/mhShoe) oder die der Vorlage
function mhParts(o) {
  const g = o.body === 'm' ? 'm' : 'f', P = MH_PRESET[g], pre = P[o.mh] || P[Object.keys(P)[0]], has = (c, id) => !!id && MH_IT[g][c].some(x => x[0] === id);
  const ex = ['mhTop', 'mhBot', 'mhDress', 'mhShoe'].some(k => k in o);
  const r = ex ? { top: o.mhTop, bottom: o.mhBot, dress: o.mhDress, shoes: o.mhShoe } : { top: pre.top, bottom: pre.bottom, dress: pre.dress, shoes: pre.shoes };
  if (!has('dress', r.dress)) r.dress = ''; if (r.dress) r.top = r.bottom = '';
  if (!r.dress) { if (!has('top', r.top)) r.top = pre.top || MH_IT[g].top[0][0]; if (!has('bottom', r.bottom)) r.bottom = pre.bottom || MH_IT[g].bottom[0][0]; }
  if (!has('shoes', r.shoes)) r.shoes = pre.shoes || MH_IT[g].shoes[0][0];
  return r;
}
const MHM = {};   // Masken je Geschlecht (Promise)
const mhMasks = g => MHM[g] || (MHM[g] = fetch((window.ASSET_URLS && window.ASSET_URLS[`mh3/masks_${g}.json`]) || `assets/people/mh3/masks_${g}.json`).then(r => r.ok ? r.json() : {}).catch(() => ({})));
// Lauflängen [Start, Anzahl, ...] -> Menge
const mhRuns = a => { const s = new Set(); for (let i = 0; i + 1 < (a || []).length; i += 2) for (let k = 0; k < a[i + 1]; k++) s.add(a[i] + k); return s; };
const MH_FILES = {};   // feste Datei je Figur (nur für Tests, mit eingebauten Haaren)
const mhLooksOf = k => settings.mhBeta ? MH_LOOKS[k] || null : null;
const MH_SRC = { f: 'Female_Adult_03', m: 'Male_Adult_08' };
const MHC = new Map();   // Datei -> Promise { gl, clips }
const mhLookOf = o => { const L = MH_LOOKS[o.who || o.body]; return L ? L.find(l => l[0] === o.mh) || L[0] : null; };
const mhHairOf = o => { const k = o.who || o.body, H = MH_HAIRS[k]; return H ? H.find(h => h[0] === o.mhHair) || H.find(h => h[0] === MH_HAIR_DEF[k]) || H[0] : null; };
function mhFileFor(o) {
  if (!settings.mhBeta) return null;
  const k = o.who || o.body; if (MH_FILES[k]) return MH_FILES[k];
  if (MH_LAYERS && MH_SLIFT[k]) return `mh3/${k}_base.glb`;
  const L = mhLookOf(o); return L ? L[2] : null;
}
const mhMats = (gl, hair = false) => gl.scene.traverse(o => {
  if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; o.frustumCulled = false;
  const mt = o.material, hairy = hair || /bob|long|ponytail|short0|braid|afro|eyebrow|eyelash/.test(mt.name || '');
  mt.transparent = false; mt.depthWrite = true; mt.alphaTest = hairy ? 0.45 : 0;
});
const MHH = new Map();   // Frisur-Datei -> Promise gltf
function mhLoadPlain(file) {
  if (MHH.has(file)) return MHH.get(file);
  const pr = new Promise((res, rej) => {
    const ld = new ADD.GLTFLoader(); ld.setMeshoptDecoder(ADD.MeshoptDecoder);
    ld.load((window.ASSET_URLS && window.ASSET_URLS[file]) || 'assets/people/' + file, gl => { mhMats(gl, /_h_/.test(file)); res(gl); }, undefined, rej);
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
    // Median statt Mittelwert: Glanzlichter auf dunklem Leder heben den Mittelwert, dann blieb ein gefärbter schwarzer Stiefel fast schwarz
    const Ls = [];
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 128) continue; const f = x => { x /= 255; return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; Ls.push(0.2126 * f(d[i]) + 0.7152 * f(d[i + 1]) + 0.0722 * f(d[i + 2])); }
    if (Ls.length) { Ls.sort((a, b) => a - b); v = Math.max(0.012, Ls[Ls.length >> 1]); }
  } catch (e) { }
  return (tex.userData.meanLum = v);
}
// Körper-Regler (Morph-Targets aus dem Bau): Wert −1…+1 im Outfit, nach unten schwächer (die Varianten sind für „mehr“ gebaut)
const MH_BODY = { f: [['bBust', 'bust', ['Bust', 'Oberweite']], ['bHips', 'hips', ['Hips', 'Hüfte']], ['bButt', 'butt', ['Bottom', 'Po']]], m: [['bMuscle', 'muscle', ['Muscles', 'Muskeln']]] };
const MH_BODY_KEYS = ['bBust', 'bHips', 'bButt', 'bMuscle'];
const mhBodyW = v => { v = Number(v) || 0; return v >= 0 ? Math.min(1, v) : Math.max(-1, v) * 0.6; };
function mhBodyApply(root, o) {
  const B = MH_BODY[o.body === 'm' ? 'm' : 'f'];
  root.traverse(m => {
    if (!m.morphTargetDictionary || !m.morphTargetInfluences) return;
    // Plus: Ziel <name>; Minus: eigenes Ziel <name>N (gibt es das nicht, das Plus-Ziel rückwärts, gedämpft)
    for (const [key, name] of B) {
      const v = Math.max(-1, Math.min(1, Number(o[key]) || 0)), i = m.morphTargetDictionary[name], j = m.morphTargetDictionary[name + 'N'];
      if (i !== undefined) m.morphTargetInfluences[i] = v >= 0 || j === undefined ? mhBodyW(v) : 0;
      if (j !== undefined) m.morphTargetInfluences[j] = v < 0 ? -v : 0;
    }
  });
}
// Haarfarbe: wie bei der Kleidung Zielfarbe × Helligkeit der Haartextur ('natur' = gebaute Farbe der Figur)
const mhHairHex = o => o && o.hair && o.hair !== 'natur' ? PEOPLE.HAIR[o.hair] || null : null;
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
  const k = o.who || o.body, g = o.body === 'm' ? 'm' : 'f', layered = /^mh3\//.test(file);
  const split = layered || (!MH_FILES[k] && /^mh2\//.test(file)), look = split && !layered ? mhLookOf(o) : null, hairE = split ? mhHairOf(o) : null;
  const parts = layered ? mhParts(o) : null;
  const itemFiles = parts ? ['top', 'bottom', 'dress', 'shoes'].filter(c => parts[c]).map(c => [c, `mh3/${k}_i_${c}_${parts[c]}.glb`]) : [];
  const [{ gl, clips }, hairGl, masks, ...items] = await Promise.all([mhLoadShared(file, o.body), hairE ? mhLoadPlain(hairE[2]).catch(() => null) : null,
    layered ? mhMasks(g) : null, ...itemFiles.map(([c, f]) => mhLoadPlain(f).then(gl => [c, gl]).catch(() => null))]);
  const root = ADD.SkeletonUtils.clone(gl.scene); root.rotation.y = Math.PI;   // Modell schaut nach +z, Spielfiguren nach -z
  if (look) root.position.y = look[3];   // Absätze: Figur anheben
  if (layered) root.position.y = (MH_SLIFT[k] || {})[parts.shoes || ''] ?? 0;   // barfuß: '' (Damen mit kürzeren Beinen stehen tiefer)
  holder.add(root); holder.updateMatrixWorld(true);
  const own = {}; root.traverse(b => { if (b.isBone) own[b.name] = b; });
  let body = null; root.traverse(m => { if (m.isSkinnedMesh && (!body || m.geometry.attributes.position.count > body.geometry.attributes.position.count)) body = m; });
  // Lagen und Frisur: Knochen gleichen Namens, gleiche Ruhehaltung (gleicher Körper, gleiche Haltung beim Bau)
  const attach = (src, cat) => {
    const hs = ADD.SkeletonUtils.clone(src.scene), list = []; hs.traverse(m => { if (m.isSkinnedMesh) list.push(m); });
    for (const m of list) {
      m.bind(new THREE.Skeleton(m.skeleton.bones.map(b => own[b.name] || b), m.skeleton.boneInverses), body.bindMatrix); m.userData.mhCat = cat; m.userData.mhId = parts && parts[cat] ? `${cat}:${parts[cat]}` : ''; body.parent.add(m);
      if (cat !== 'hair' && m.material && !m.material.side) m.material.side = THREE.DoubleSide;   // Kleidung beidseitig: an Öffnungen (Stiefelschaft, Ärmel, Saum) sieht man die Innenseite statt durchs Teil hindurch
    }
  };
  let hairSway = null;
  if (hairGl) { const before = body.parent.children.length; attach(hairGl, 'hair'); hairSway = mhHairPrep(body.parent.children.slice(before).filter(m => m.isSkinnedMesh), mhHairHex(o)); }
  for (const it of items) if (it) attach(it[1], it[0]);
  const MHID = body.geometry.attributes._MHID || body.geometry.attributes._mhid;   // der Blender-Export schreibt eigene Attribute groß
  if (layered && masks && MHID) {   // Körper unter der Kleidung ausblenden (Dreiecke mit ausgeblendeten Punkten)
    const hide = new Set(); for (const c of ['top', 'bottom', 'dress', 'shoes']) if (parts[c]) for (const v of mhRuns(masks[`${c}:${parts[c]}`])) hide.add(v);
    const g0 = body.geometry, ix = g0.index.array, keep = [], hid = new Uint8Array(MHID.count);   // Attribut kann verschachtelt gespeichert sein: getX statt .array
    for (let i = 0; i < MHID.count; i++) hid[i] = hide.has(Math.round(MHID.getX(i))) ? 1 : 0;
    for (let i = 0; i < ix.length; i += 3) if (!hid[ix[i]] && !hid[ix[i + 1]] && !hid[ix[i + 2]]) keep.push(ix[i], ix[i + 1], ix[i + 2]);
    const g1 = new THREE.BufferGeometry(); for (const a in g0.attributes) g1.setAttribute(a, g0.attributes[a]);
    g1.morphAttributes = g0.morphAttributes; g1.morphTargetsRelative = g0.morphTargetsRelative;   // Körper-Regler (Morph-Targets) mitnehmen
    g1.setIndex(keep); g1.boundingSphere = g0.boundingSphere; g1.boundingBox = g0.boundingBox; body.geometry = g1;
  }
  // Teil über Teil: Dreiecke des inneren Teils ausblenden, die ganz unter dem äußeren liegen (z. B. Hosenbund unter dem Shirt)
  if (layered && masks) {
    const worn = {}; root.traverse(m => { if (m.isSkinnedMesh && m.userData.mhId) worn[m.userData.mhId] = m; });
    for (const key in masks) {
      const j = key.indexOf('>'); if (j < 0) continue;
      const outer = key.slice(0, j), inner = worn[key.slice(j + 1)]; if (!worn[outer] || !inner) continue;
      // Oberteil über Hose: das erledigt die weiche Saumkante weiter unten (die Maske blendete in der Bewegung auch sichtbare Hose unter dem Saum aus)
      if (outer.startsWith('top:') && key.slice(j + 1).startsWith('bottom:')) continue;
      // Pumps sind aus Stiefeletten geschnitten: die Lagen-Tabelle kennt noch den ganzen Schaft und blendete die Hose bis zur Wade aus
      // (darunter kam die Ersatzhaut mit Lücken heraus) – Hosen bleiben über den Pumps
      if (outer === 'shoes:pumps' || key.endsWith('>shoes:pumps')) continue;   // auch umgekehrt: die Hose riss Löcher in die Haut über den Pumps
      const A = inner.geometry.attributes._MHID || inner.geometry.attributes._mhid; if (!A || !inner.geometry.index) continue;
      const cov = mhRuns(masks[key]), c = new Uint8Array(A.count); for (let i = 0; i < A.count; i++) c[i] = cov.has(Math.round(A.getX(i))) ? 1 : 0;
      const g0 = inner.geometry, ix = g0.index.array, keep = [];
      // zwei Dreiecksreihen vor dem Rand der Abdeckung nicht ausblenden: in der Bewegung (Knie, Hüfte) verschieben sich die Teile gegeneinander,
      // sonst klafft am Rand des äußeren Teils eine Lücke
      // (nur Stiefel über Hosen, nur in der oberen Hälfte der Abdeckung, also am Schaftrand; Höhen über die Haut in Weltkoordinaten)
      if (outer.startsWith('shoes:')) {
        root.updateWorldMatrix(true, false); root.updateMatrixWorld(true); const Y = new Float32Array(A.count), t = new Vector3(); let lo = 1e9, hi = -1e9;
        for (let i = 0; i < A.count; i++) { inner.getVertexPosition(i, t); Y[i] = t.applyMatrix4(inner.matrixWorld).y; if (c[i]) { lo = Math.min(lo, Y[i]); hi = Math.max(hi, Y[i]); } }
        const mid = (lo + hi) / 2;
        for (let pass = 0; pass < 2; pass++) { const e = c.slice(); for (let i = 0; i < ix.length; i += 3) { const a = ix[i], b = ix[i + 1], d = ix[i + 2]; if (!(c[a] && c[b] && c[d])) for (const v of [a, b, d]) if (Y[v] > mid) e[v] = 0; } c.set(e); }
      }
      for (let i = 0; i < ix.length; i += 3) if (!(c[ix[i]] && c[ix[i + 1]] && c[ix[i + 2]])) keep.push(ix[i], ix[i + 1], ix[i + 2]);
      const g1 = new THREE.BufferGeometry(); for (const a in g0.attributes) g1.setAttribute(a, g0.attributes[a]);
      g1.morphAttributes = g0.morphAttributes; g1.morphTargetsRelative = g0.morphTargetsRelative;
      g1.setIndex(keep); g1.boundingSphere = g0.boundingSphere; g1.groups = g0.groups; inner.geometry = g1;
    }
  }
  // Lagen sauber schneiden (Shader verwirft, was unter einem äußeren Teil liegt), nur wo die Lagen-Tabelle das äußere Teil kennt:
  // – Hose im Stiefel: unterhalb des Stiefelrands (Leggings in weißen Stiefeletten, Jeans in Overknees)
  // – Hose unter dem Oberteil: oberhalb des Oberteil-Saums (Bund, Schlitz und Gürtelschlaufen drückten durch den Saum)
  // Randhöhen je Richtung um die Bein- bzw. Körperachse (24 Abschnitte), gemessen in der Ruhehaltung über die Haut in Weltkoordinaten
  // (die Punkte sind je Netz quantisiert, die Umrechnung steckt in den Bindematrizen)
  // Schnitte in der Stehhaltung berechnen (nicht in der Ruhepose des Modells): dort sitzt der Saum vorn bis zu 10 cm anders zur Hose
  let idleMx = null;
  if (layered && masks && parts.bottom) { const c = clips.idle || clips.stand || clips.wait || Object.values(clips)[0]; if (c) { idleMx = new THREE.AnimationMixer(root); idleMx.clipAction(c).play(); idleMx.update(0.4); root.updateMatrixWorld(true); } }
  if (layered && masks && parts.bottom) {
    // ein Kleidungsstück kann aus mehreren Netzen bestehen (Hose + Knopf, Nieten, Gürtelschlaufen): alle bekommen den Schnitt
    const wornL = {}; root.traverse(m => { if (m.isSkinnedMesh && m.userData.mhId) (wornL[m.userData.mhId] = wornL[m.userData.mhId] || []).push(m); });
    const big = L => (L || []).reduce((a, b) => !a || b.geometry.attributes.position.count > a.geometry.attributes.position.count ? b : a, null);
    const pantsL = wornL[`bottom:${parts.bottom}`] || [], pants = big(pantsL);
    const boots = parts.shoes && parts.shoes !== 'pumps' && masks[`shoes:${parts.shoes}>bottom:${parts.bottom}`] ? big(wornL[`shoes:${parts.shoes}`]) : null;
    const topL = parts.top && masks[`top:${parts.top}>bottom:${parts.bottom}`] ? (wornL[`top:${parts.top}`] || []) : [];
    if (pants && (boots || topL.length)) {
      root.updateWorldMatrix(true, false); root.updateMatrixWorld(true);
      const wp = m => { const a = m.geometry.attributes.position, P = new Float32Array(a.count * 3), t = new Vector3(); for (let i = 0; i < a.count; i++) { m.getVertexPosition(i, t); t.applyMatrix4(m.matrixWorld); P[i * 3] = t.x; P[i * 3 + 1] = t.y; P[i * 3 + 2] = t.z; } return P; };
      const sideAx = new Vector3(1, 0, 0).applyQuaternion(root.getWorldQuaternion(new THREE.Quaternion()));
      const sec = (c, x, z) => Math.floor(((Math.atan2(z - c.z, x - c.x) + Math.PI) / (2 * Math.PI)) * 24) % 24;
      const fill = h => { const N = h.length; for (let k = 0; k < N; k++) if (Math.abs(h[k]) > 1e8) { let best = h[k]; for (let d = 1; d < N / 2 && Math.abs(best) > 1e8; d++) best = Math.abs(h[(k + d) % N]) < 1e8 ? h[(k + d) % N] : h[(k + N - d) % N]; h[k] = best; } };
      const boneW = (m, re) => { const si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight, B = m.skeleton.bones.map(b => re.test(b.name)); return i => { if (!si || !sw) return 0; let w = 0; for (let j = 0; j < 4; j++) if (B[si.getComponent(i, j)]) w += sw.getComponent(i, j); return w; }; };
      const PPm = pantsL.map(wp), PP = PPm[pantsL.indexOf(pants)];
      // Stiefelrand: offene Randpunkte in den obersten 12 cm, je Bein
      let legs = null, bootMaxY = 0;
      if (boots && boots.geometry.index) {
        const SP = wp(boots), six = boots.geometry.index.array, ec = new Map(), key = (a, b) => a < b ? a * 1e6 + b : b * 1e6 + a;
        let maxY = -1e9, minY = 1e9; for (let i = 1; i < SP.length; i += 3) { maxY = Math.max(maxY, SP[i]); minY = Math.min(minY, SP[i]); }
        // nur Stiefeletten und Halbstiefel (Schaft bis 30 cm): am Knie verformen sich Hose und Stiefel in der Animation verschieden, dort bleibt die Lagen-Maske
        if (maxY - minY < 0.3) for (let i = 0; i < six.length; i += 3) for (const [a, b] of [[six[i], six[i + 1]], [six[i + 1], six[i + 2]], [six[i + 2], six[i]]]) { const k = key(a, b); ec.set(k, (ec.get(k) || 0) + 1); }
        const rimV = new Set(); for (const [k, c] of ec) { if (c !== 1) continue; const a = Math.floor(k / 1e6), b = k - a * 1e6; for (const v of [a, b]) if (SP[v * 3 + 1] > maxY - 0.12) rimV.add(v); }
        const C = new Vector3(); for (const v of rimV) { C.x += SP[v * 3]; C.z += SP[v * 3 + 2]; } C.divideScalar(Math.max(1, rimV.size));
        const sideOf = (x, z) => ((x - C.x) * sideAx.x + (z - C.z) * sideAx.z) > 0 ? 1 : 0, L2 = [{ x: 0, z: 0, n: 0 }, { x: 0, z: 0, n: 0 }];
        for (const v of rimV) { const L = L2[sideOf(SP[v * 3], SP[v * 3 + 2])]; L.x += SP[v * 3]; L.z += SP[v * 3 + 2]; L.n++; }
        for (const L of L2) { L.x /= Math.max(1, L.n); L.z /= Math.max(1, L.n); L.h = new Float32Array(24).fill(1e9); }
        for (const v of rimV) { const L = L2[sideOf(SP[v * 3], SP[v * 3 + 2])], k = sec(L, SP[v * 3], SP[v * 3 + 2]); L.h[k] = Math.min(L.h[k], SP[v * 3 + 1]); }
        if (L2[0].n && L2[1].n) {
          for (const L of L2) { fill(L.h); const h0 = L.h.slice(); for (let k = 0; k < 24; k++) L.h[k] = Math.min(h0[(k + 23) % 24], h0[k], h0[(k + 1) % 24]); }   // vorsichtig: tiefster Rand der Nachbarabschnitte
          legs = { L: L2, sideOf }; bootMaxY = maxY;
        }
      }
      // Saum des Oberteils: tiefster Punkt je Richtung (72 Richtungen, geglättet, dazwischen weich verbunden), Ärmel und Hände außen vor; Mitte = Hosenbund
      let hemAt = null, c = null;
      if (topL.length) {
        let pMax = -1e9; for (let i = 1; i < PP.length; i += 3) pMax = Math.max(pMax, PP[i]);
        c = { x: 0, z: 0 }; let nc = 0; for (let i = 0; i < PP.length / 3; i++) if (PP[i * 3 + 1] > pMax - 0.08) { c.x += PP[i * 3]; c.z += PP[i * 3 + 2]; nc++; }
        if (nc) {
          c.x /= nc; c.z /= nc;
          const NH = 72, hem = new Float32Array(NH).fill(1e9), secF = (x, z) => ((Math.atan2(z - c.z, x - c.x) + Math.PI) / (2 * Math.PI)) * NH;
          for (const tm of topL) {
            // Punkte an Arm- und Beinknochen zählen nicht: Ärmel und Bündchen neben der Hüfte, und Stoff, der mit den Oberschenkeln in den Körper taucht
            const TP = wp(tm), armW = boneW(tm, /arm|hand|clav|finger|thumb|index|middle|ring|pinky/i), tLegW = boneW(tm, /thigh|calf/i);
            for (let i = 0; i < TP.length; i += 3) { const dx = TP[i] - c.x, dz = TP[i + 2] - c.z; if (dx * dx + dz * dz > 0.35 * 0.35 || armW(i / 3) > 0.2 || tLegW(i / 3) > 0.25) continue;
              const k = Math.floor(secF(TP[i], TP[i + 2])) % NH; hem[k] = Math.min(hem[k], TP[i + 1]); }
          }
          fill(hem);
          // der Saum hat nur etwa alle zwei Richtungen einen Punkt: erst die untere Hüllkurve (±2 Richtungen), dann glätten
          const he = new Float32Array(NH); for (let k = 0; k < NH; k++) { let v = 1e9; for (let d = -2; d <= 2; d++) v = Math.min(v, hem[(k + d + NH) % NH]); he[k] = v; }
          const hs = new Float32Array(NH); for (let k = 0; k < NH; k++) hs[k] = (he[(k + NH - 1) % NH] + 2 * he[k] + he[(k + 1) % NH]) / 4;
          hemAt = (x, z) => { const f = secF(x, z) - 0.5, k0 = Math.floor(f), t = f - k0; return hs[(k0 + NH) % NH] * (1 - t) + hs[(k0 + 1 + NH) % NH] * t; };
        }
      }
      // Abstand zur Haut (nächster Punkt des Körpers, Raster 3 cm) für das Einziehen unter dem Saum
      let bodyNear = null;
      if (hemAt && body && body.isSkinnedMesh) {
        const BP = wp(body), CS = 0.03, grid = new Map(), cell = (x, y, z) => `${Math.floor(x / CS)},${Math.floor(y / CS)},${Math.floor(z / CS)}`;
        for (let i = 0; i < BP.length; i += 3) { const k = cell(BP[i], BP[i + 1], BP[i + 2]); (grid.get(k) || grid.set(k, []).get(k)).push(BP[i], BP[i + 1], BP[i + 2]); }
        bodyNear = (x, y, z) => {
          const gx = Math.floor(x / CS), gy = Math.floor(y / CS), gz = Math.floor(z / CS); let best = 1e9;
          for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let d = -1; d <= 1; d++) {
            const L = grid.get(`${gx + a},${gy + b},${gz + d}`); if (!L) continue;
            for (let k = 0; k < L.length; k += 3) { const ex = L[k] - x, ey = L[k + 1] - y, ez = L[k + 2] - z, q = ex * ex + ey * ey + ez * ez; if (q < best) best = q; }
          }
          return Math.sqrt(best);
        };
      }
      pantsL.forEach((pm, j) => {
        const P = PPm[j], n = P.length / 3, tk = new Float32Array(n).fill(1), sk = new Float32Array(n), legW = boneW(pm, /thigh|calf|foot|toe/i);
        for (let i = 0; i < n; i++) {
          const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
          if (legs && y <= bootMaxY + 0.03) { const L = legs.L[legs.sideOf(x, z)]; tk[i] = Math.min(tk[i], y - (L.h[sec(L, x, z)] - 0.008)); }
          if (hemAt) {
            const dx = x - c.x, dz = z - c.z; if (dx * dx + dz * dz > 0.3 * 0.3) continue;
            const h = hemAt(x, z); if (h > 1e8) continue;
            const lw = legW(i);
            // was an den Oberschenkeln hängt (Schritt), verschiebt sich in der Bewegung gegen den Saum: erst 5 cm darüber schneiden
            tk[i] = Math.min(tk[i], (h + (lw >= 0.5 ? 0.05 : 0.02)) - y);
            // unter dem Oberteil die Hose nach innen ziehen (ab dem Saum, 1,5 cm darüber voll): der dicke Bund steht sonst vor dem Stoff;
            // nicht an den Beinen (Schritt): die gehen mit den Oberschenkeln, dort käme sonst die Haut heraus
            if (lw < 0.5) sk[i] = Math.max(0, Math.min(1, (y - (h + 0.004)) / 0.016)) * 0.022;   // erst am Saum anfangen: darunter ist die Hose sichtbar
          }
        }
        // nie tiefer einziehen, als Haut darunter liegt (am Schritt liegt die Hose dicht an, dort kam sonst die Haut heraus)
        // nur im Mittelstreifen (Schlitz vorn, Naht hinten): seitlich braucht der dicke Bund den vollen Einzug, dort verdeckt das Oberteil die Haut
        if (bodyNear) { const sc = pm.matrixWorld.getMaxScaleOnAxis() || 1; for (let i = 0; i < n; i++) if (sk[i] > 0 && Math.abs((P[i * 3] - c.x) * sideAx.x + (P[i * 3 + 2] - c.z) * sideAx.z) < 0.08) sk[i] = Math.min(sk[i], Math.max(0, bodyNear(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]) - 0.015) / sc); }
        let any = false; for (let i = 0; i < n; i++) if (tk[i] < 0 || sk[i] > 0) { any = true; break; }
        if (!any) return;
        const g0 = pm.geometry, g1 = new THREE.BufferGeometry(); for (const a in g0.attributes) g1.setAttribute(a, g0.attributes[a]);
        g1.morphAttributes = g0.morphAttributes; g1.morphTargetsRelative = g0.morphTargetsRelative; g1.setIndex(g0.index); g1.boundingSphere = g0.boundingSphere; g1.groups = g0.groups;
        g1.setAttribute('mhTuck', new THREE.BufferAttribute(tk, 1)); g1.setAttribute('mhShrink', new THREE.BufferAttribute(sk, 1)); pm.geometry = g1; pm.userData.tuck = true;
      });
    }
  }
  if (idleMx) { idleMx.stopAllAction(); idleMx.uncacheRoot(root); }
  const cols = [o.cTop, o.cBot, o.cShoe].map(id => (PEOPLE.CLOTH_COLORS.find(c => c[0] === id) || [])[1] || null);
  const CI = { top: 0, dress: 0, bottom: 1, shoes: 2 };
  if (cols.some(Boolean)) root.traverse(m => { if (!m.isSkinnedMesh || /pumpskin/.test(m.material.name || '')) return; const c = m.userData.mhCat ? (CI[m.userData.mhCat] ?? -1) : mhCat(m.name || m.material.name); if (c >= 0 && cols[c]) m.material = mhTint(m.material, cols[c]); });
  root.traverse(m => {   // eingesteckte Hose: Teile unter dem Stiefelrand verwerfen (an ein vorhandenes Umfärben angehängt)
    if (!m.isSkinnedMesh || !m.userData.tuck) return;
    const mat = m.material.clone(), own = Object.prototype.hasOwnProperty.call(m.material, 'onBeforeCompile'), prev = own ? m.material.onBeforeCompile : null, pk = own ? m.material.customProgramCacheKey() : '';
    mat.onBeforeCompile = (sh, r) => {
      if (prev) prev.call(mat, sh, r);
      sh.vertexShader = 'attribute float mhTuck; attribute float mhShrink; varying float vTuck;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vTuck = mhTuck;')
        .replace('#include <skinning_vertex>', '#include <skinning_vertex>\n  transformed -= normalize(objectNormal) * mhShrink;');
      sh.fragmentShader = 'varying float vTuck;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n  if (vTuck < 0.0) discard;');
    };
    mat.customProgramCacheKey = () => pk + '|mhTuck2'; m.material = mat;
  });
  // Pumps: die Haut über der Pumps-Kante hat beim Bau die Texturkoordinaten der Körperhaut bekommen und trägt jetzt das Hautmaterial des Körpers
  root.traverse(m => { if (m.isSkinnedMesh && /pumpskin/.test(m.material.name || '')) { m.material = body.material; m.userData.skinPatch = true; } });
  const bones = {}; for (const [t, s] of Object.entries(MH_MAP)) if (own[t]) bones[s] = own[t];
  Object.defineProperty(bones, '__mh', { value: true, enumerable: false });
  mhBodyApply(root, o);
  if (o.glasses && o.glasses !== 'keine' && bones.Bip01_Head) mhGlasses(root, bones, o);
  const mixer = new THREE.AnimationMixer(root), actions = {};
  for (const [k, c] of Object.entries(clips)) actions[k] = mixer.clipAction(c);
  await PEOPLE.precompile(root);
  holder.visible = true;
  return { root, bones, mixer, actions, gender: o.body, name: file, mh: true, hairSway };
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
const MH_SUB = {};   // eigenes Stehen: 'listen' ließ die neuen Figuren mit gebeugten Knien und Hohlkreuz stehen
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


// ---------- Haare schwingen nach ----------
// Eine gedämpfte Feder folgt dem Kopf; ihr Abstand zum Kopf verschiebt die Haarpunkte im Vertex-Shader, je tiefer unter dem
// Scheitel, desto stärker (Spitzen schwingen, der Ansatz bleibt). Dazu Drehen (Spitzen fliegen nach außen) und etwas Wind.
// Keine echte Strähnen-Physik: die Frisur bewegt sich als Ganzes, ohne Kollision mit Schultern oder Rücken.
// Brille für die neuen Figuren: Augenmitten aus dem Augennetz (Ruhehaltung), als Hilfspunkte am Kopf, dann das Zubehör der alten Figuren
function mhGlasses(root, bones, o) {
  let eyes = null; root.traverse(m => { if (!eyes && m.isMesh && /low-poly/i.test(m.name)) eyes = m; });
  if (!eyes) return;
  root.updateWorldMatrix(true, false); root.updateMatrixWorld(true);
  // gehäutete Punkte (Knochen eingerechnet) in Weltkoordinaten, links/rechts nach der Querachse der Figur getrennt.
  // Erst die Eltern, dann den ganzen Zweig neu rechnen: sonst stammen Augenpunkte und Kopfknochen aus verschiedenen Ständen
  // (die Figur wird beim Anziehen gerade verschoben) und die Brille landete meterweit hinter der Figur
  const pa = eyes.geometry.attributes.position, v = new Vector3(), P = [], C = new Vector3(), side = new Vector3(1, 0, 0).applyQuaternion(root.getWorldQuaternion(new THREE.Quaternion()));
  for (let i = 0; i < pa.count; i++) { eyes.getVertexPosition(i, v); v.applyMatrix4(eyes.matrixWorld); P.push(v.clone()); C.add(v); }
  C.divideScalar(Math.max(1, P.length));
  const Lc = new Vector3(), Rc = new Vector3(); let nl = 0, nr = 0;
  for (const q of P) { if (q.clone().sub(C).dot(side) > 0) { Lc.add(q); nl++; } else { Rc.add(q); nr++; } }
  if (!nl || !nr) return;
  // Augenmitten direkt in Kopf-Koordinaten (gleicher Matrix-Stand wie die Punkte), als Kinder des Kopfknochens
  const head = bones.Bip01_Head, le = new THREE.Object3D(), re = new THREE.Object3D();
  le.position.copy(head.worldToLocal(Lc.divideScalar(nl))); re.position.copy(head.worldToLocal(Rc.divideScalar(nr))); head.add(le, re);
  PEOPLE.attachAccessories({ bones: { Bip01_Head: head, Bip01_LEye: le, Bip01_REye: re }, root }, { body: o.body, look: '', glasses: o.glasses, head: 'keine' }, null);
}
function mhHairPrep(meshes, hex = null) {
  if (!meshes.length) return null;
  const S = { list: [], p: null, v: new Vector3(), off: new Vector3(), yaw: null, yr: 0, t: Math.random() * 20 };
  for (const m of meshes) {
    m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox, top = bb.max.y - 0.08;
    const u = { hSw: { value: new Vector3() }, hTop: { value: top }, hLen: { value: Math.max(0.2, top - bb.min.y) } };
    const mat = m.material.clone(), prev = mat.onBeforeCompile;
    if (hex) { u.hCol = { value: new THREE.Color(hex) }; u.hMean = { value: m.material.map ? mhMeanLum(m.material.map) : 0.5 }; mat.color.set('#ffffff'); }
    mat.onBeforeCompile = (sh, r) => {
      if (prev) prev.call(mat, sh, r);
      Object.assign(sh.uniforms, u);
      sh.vertexShader = 'uniform vec3 hSw; uniform float hTop; uniform float hLen;\n' + sh.vertexShader.replace('#include <skinning_vertex>',
        '#include <skinning_vertex>\n  { float hw = clamp((hTop - position.y) / hLen, 0.0, 1.0); transformed += hSw * (hw * hw); }');
      if (hex) sh.fragmentShader = 'uniform vec3 hCol; uniform float hMean;\n' + sh.fragmentShader.replace('#include <map_fragment>',
        '#include <map_fragment>\n  { float l = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)); diffuseColor.rgb = hCol * clamp(l / hMean, 0.0, 2.2); }');
    };
    mat.customProgramCacheKey = () => hex ? 'mhHairSwayT' : 'mhHairSway';
    m.material = mat; S.list.push([m, u]);
  }
  return S;
}
const _hsP = new Vector3(), _hsM = new THREE.Matrix3(), _hsL = new Vector3(), _hsA = new Vector3();
function mhHairStep(U, av, dt, off = false) {
  const S = U.hairSway, hb = U.bones && U.bones.Bip01_Head; if (!S || !hb || !(dt > 0)) return;
  if (off) { for (const [, u] of S.list) u.hSw.value.set(0, 0, 0); S.p = null; return; }   // Ich-Ansicht: Kopf ist ausgeblendet
  hb.getWorldPosition(_hsP);
  if (!S.p || S.p.distanceToSquared(_hsP) > 1) { S.p = _hsP.clone(); S.hv = new Vector3(); S.x = new Vector3(); S.xv = new Vector3(); }   // Teleport, Portal: neu ansetzen
  // Kopfgeschwindigkeit (geglättet, ohne das Wippen der Laufanimation) und Beschleunigung
  const k = Math.min(1, dt * 9); _hsA.copy(S.hv); S.hv.x += ((_hsP.x - S.p.x) / dt - S.hv.x) * k; S.hv.y += ((_hsP.y - S.p.y) / dt - S.hv.y) * k; S.hv.z += ((_hsP.z - S.p.z) / dt - S.hv.z) * k;
  if (S.hv.lengthSq() > 900) S.hv.set(0, 0, 0);
  _hsA.sub(S.hv).multiplyScalar(-1 / dt); S.p.copy(_hsP);
  // Feder für den Abstand x (Haarmasse zum Kopf): Rückstellung, Dämpfung, Trägheit gegen die Beschleunigung, Fahrtwind gegen die Geschwindigkeit
  const n = Math.ceil(dt / (1 / 120)), st = dt / n, K = 60, C = 7, D = 1.2;
  for (let i = 0; i < n; i++) {
    S.xv.x += (-K * S.x.x - C * S.xv.x - _hsA.x - D * S.hv.x) * st; S.xv.y += (-K * S.x.y - C * S.xv.y - _hsA.y * 0.5) * st; S.xv.z += (-K * S.x.z - C * S.xv.z - _hsA.z - D * S.hv.z) * st;
    S.x.addScaledVector(S.xv, st);
  }
  S.x.clampLength(0, 0.3);
  const yaw = av.rotation.y; if (S.yaw === null) S.yaw = yaw;
  const dy = Math.atan2(Math.sin(yaw - S.yaw), Math.cos(yaw - S.yaw)); S.yaw = yaw; S.yr += (clamp(dy / dt, -8, 8) - S.yr) * Math.min(1, dt * 6);
  const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
  S.t += dt; const w = 0.008 + 0.007 * Math.sin(S.t * 1.3) + 0.004 * Math.sin(S.t * 3.7 + 1.1);   // leichter Wind (aus Südwest)
  const ox = S.x.x + 0.6 * w, oy = S.x.y, oz = S.x.z + 0.8 * w;
  let fw = clamp(ox * fx + oz * fz, -0.2, 0.06), sd = clamp(ox * rx + oz * rz + S.yr * 0.03, -0.12, 0.12);
  const up = clamp(oy, -0.03, 0.07);
  S.off.set(fx * fw + rx * sd, up, fz * fw + rz * sd);
  for (const [m, u] of S.list) { _hsM.setFromMatrix4(m.matrixWorld).invert(); u.hSw.value.copy(_hsL.copy(S.off).applyMatrix3(_hsM)); }
}
