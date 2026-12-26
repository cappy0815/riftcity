// ===================================================================
// Teil I: Menschen – realistische Figuren aus der Microsoft-Rocketbox-
// Bibliothek (MIT-Lizenz) mit Motion-Capture-Animationen.
// Modelle liegen als komprimierte GLB-Dateien in assets/people/ und
// werden erst geladen, wenn sie gebraucht werden.
// ===================================================================
const PEOPLE = (() => {
  // Outfits: [Schlüssel, Modell, [Englisch, Deutsch], Ärmelfarbe für die Ich-Ansicht oder null]
  // Mara und Leon behalten immer Gesicht, Haare und Hautton; nur die Kleidung kommt aus dem Outfit.
  // Outfit-Dateien o_<f|m>_<Schlüssel>.glb enthalten nur Körper + Kleidung (Haut schon auf die Figur umgefärbt).
  const IDENT = { f: 'Female_Adult_12', m: 'Male_Adult_12' };
  // Spielfiguren: Geschlecht (für die Outfits), Kopf-Datei, Name. Mara und Leon sind die Original-Figuren,
  // die übrigen bekommen Gesicht und Haare aus eigenen Kopf-Dateien (id_*.glb); der Hautton der Outfits wird angepasst.
  const HEROES = {
    f: { g: 'f', id: 'Female_Adult_12', name: 'Mara' },
    f2: { g: 'f', id: 'id_f2', name: 'Zoe' },
    f3: { g: 'f', id: 'id_f3', name: 'Lina' },
    m: { g: 'm', id: 'Male_Adult_12', name: 'Leon' },
    m2: { g: 'm', id: 'id_m2', name: 'Finn' },
    m3: { g: 'm', id: 'id_m3', name: 'Kai' }
  };
  const heroOf = k => HEROES[k] || HEROES.f;
  // Hautflächen der Outfits (Maske im Atlas skinmask.png, 8×6 Felder) und Lab-Farbwerte der Haut darin: [Feld, L, a, b, sdL, sda, sdb, gültig]
  const SKIN = { cols: 8, rows: 6, outfits: {"f:freizeit":[0,60.08,17.62,21.15,9.25,2.36,1.88,1],"f:freizeit2":[1,63.36,16.38,22.29,11.15,2.1,2.17,1],"f:freizeit3":[2,63.36,16.59,22.16,6.85,1.95,2.09,1],"f:weekend":[3,63.32,16.58,22.16,6.89,2.08,2.03,1],"f:gemuetlich":[4,63.34,16.62,22.12,9.16,2.24,1.98,1],"f:city":[5,63.31,16.56,22.12,8.7,1.77,1.99,1],"f:smart":[6,63.33,16.57,22.25,9.17,2.05,1.9,1],"f:street":[7,63.36,16.47,22.18,4.96,1.87,2.07,1],"f:entdecker":[8,63.33,16.54,22.15,7.93,2.08,1.93,1],"f:herbst":[9,63.34,16.59,22.12,6.54,2.05,2.0,1],"f:kleid":[10,63.34,16.59,22.16,9.15,2.22,1.87,1],"f:bluse":[11,63.31,16.67,22.17,11.02,2.31,2.0,1],"f:festival":[12,63.39,16.55,22.18,6.2,2.32,2.16,1],"f:party":[13,63.29,16.52,22.09,9.03,2.63,2.22,1],"f:sport":[14,63.35,16.53,22.14,4.39,1.71,2.05,1],"f:bau":[15,63.24,16.21,22.35,9.13,2.33,2.19,1],"f:pilot":[16,63.35,16.46,22.2,3.66,1.92,1.73,1],"f:business":[17,63.29,16.49,22.29,9.1,2.27,2.53,1],"f:feuer":[18,60.0,12.0,15.0,8.0,3.0,3.0,0],"f:medizin":[19,63.35,16.5,22.27,4.44,2.07,2.01,1],"f:rettung":[20,63.36,16.48,22.23,13.08,3.48,4.38,1],"f:service":[21,63.36,16.57,21.99,9.13,2.08,1.97,1],"m:freizeit":[22,31.15,13.83,16.18,11.12,2.73,3.73,1],"m:hoodie":[23,32.9,13.77,16.41,6.7,2.54,2.3,1],"m:freizeit2":[24,32.9,13.62,16.46,7.77,2.6,3.2,1],"m:freizeit3":[25,32.9,13.63,16.44,4.04,2.74,2.79,1],"m:weekend":[26,32.9,13.67,16.45,8.05,2.41,2.74,1],"m:gemuetlich":[27,32.93,13.65,16.55,4.34,2.57,2.82,1],"m:city":[28,32.9,13.68,16.39,4.25,2.71,2.82,1],"m:smart":[29,32.92,13.88,16.43,5.51,2.55,2.53,1],"m:street":[30,32.91,13.8,16.4,9.25,2.54,3.81,1],"m:entdecker":[31,32.92,13.61,16.43,10.42,2.52,3.63,1],"m:herbst":[32,32.9,13.62,16.53,9.0,2.55,3.57,1],"m:adrett":[33,32.97,13.77,15.78,12.4,2.7,4.05,1],"m:retro":[34,32.92,13.64,16.56,4.98,2.49,3.73,1],"m:chill":[35,32.91,13.61,16.57,6.31,2.64,3.47,1],"m:strand":[36,32.91,13.73,16.49,7.19,2.63,3.32,1],"m:party":[37,32.9,13.65,16.4,5.72,2.72,3.47,1],"m:sport":[38,33.18,13.53,16.34,11.76,3.22,4.45,1],"m:bau":[39,32.93,13.77,16.25,11.15,2.6,4.07,1],"m:pilot":[40,32.92,13.62,16.46,9.59,2.51,2.64,1],"m:business":[41,32.89,13.6,16.48,9.28,2.53,3.17,1],"m:feuer":[42,60.0,12.0,15.0,8.0,3.0,3.0,0],"m:medizin":[43,32.92,13.58,16.43,9.2,2.56,3.2,1],"m:rettung":[44,32.93,13.59,16.48,6.27,2.49,3.28,1],"m:service":[45,33.04,13.59,16.29,11.9,3.2,4.39,1]},
    idents: {f:{mu:[63.29,16.76,22.24],sd:[9.18,2.28,1.97],fp:"#c38d73",hairY:0.0176},m:{mu:[32.86,13.87,16.37],sd:[12.64,2.94,4.09],fp:"#694434",hairY:null},f2:{mu:[59.79,18.25,33.61],sd:[9.32,2.59,4.27],fp:"#bf8356",hairY:0.007},f3:{mu:[65.7,18.7,25.9],sd:[9.2,2.3,2.0],fp:"#ce9272",hairY:0.312},m2:{mu:[57.63,17.22,20.97],sd:[7.39,2.55,2.7],fp:"#b37e67",hairY:0.0222},m3:{mu:[68.2,14.17,23.23],sd:[5.16,2.15,2.24],fp:"#cd9c7d",hairY:0.0064}} };
  const OUTFITS = {
    f: [
      ["freizeit", "Female_Adult_12", ["Casual", "Freizeit"], "#1e1f22"],
      ["freizeit2", "Female_Adult_08", ["Laid-back", "Lässig"], null],
      ["freizeit3", "Female_Adult_17", ["Summer", "Sommer"], null],
      ["weekend", "Female_Adult_01", ["Weekend", "Wochenende"], null],
      ["gemuetlich", "Female_Adult_02", ["Cozy", "Gemütlich"], "#c9c6c0"],
      ["city", "Female_Adult_03", ["City", "City"], null],
      ["smart", "Female_Adult_05", ["Smart", "Schick"], "#e3b3b5"],
      ["street", "Female_Adult_13", ["Street", "Street"], null],
      ["entdecker", "Female_Adult_04", ["Explorer", "Entdeckerin"], "#4a2a1e"],
      ["herbst", "Female_Adult_07", ["Autumn", "Herbst"], "#4b2f22"],
      ["kleid", "Female_Adult_11", ["Dress", "Kleid"], "#4a3226"],
      ["bluse", "Female_Adult_15", ["Blouse", "Bluse"], "#2c3577"],
      ["festival", "Female_Party_01", ["Festival", "Festival"], null],
      ["party", "Female_Party_02", ["Night out", "Ausgehen"], null],
      ["sport", "Sports_Female_02", ["Sport", "Sport"], null],
      ["bau", "Construction_Female_01", ["Construction", "Baustelle"], "#2851a3"],
      ["pilot", "Pilot_Female_01", ["Uniform", "Uniform"], "#efefea"],
      ["business", "Business_Female_01", ["Business", "Business"], "#1d1d22"],
      ["feuer", "Fire_Female_01", ["Firefighter", "Feuerwehr"], "#cfa936"],
      ["medizin", "Medical_Female_01", ["Practice", "Praxis"], null],
      ["rettung", "Medical_Female_03", ["Paramedic", "Rettungsdienst"], "#1f4fc4"],
      ["service", "Chef_Female_01", ["Kitchen", "Küche"], "#eeeeea"]
    ],
    m: [
      ["freizeit", "Male_Adult_12", ["Casual", "Freizeit"], "#3a5a8a"],
      ["hoodie", "Male_Adult_17", ["Hoodie", "Hoodie"], "#1f4fc4"],
      ["freizeit2", "Male_Adult_06", ["Laid-back", "Lässig"], "#b8282c"],
      ["freizeit3", "Male_Adult_09", ["Summer", "Sommer"], null],
      ["weekend", "Male_Adult_14", ["Weekend", "Wochenende"], "#6b6e70"],
      ["gemuetlich", "Male_Adult_02", ["Cozy", "Gemütlich"], "#c5b39c"],
      ["city", "Male_Adult_16", ["City", "City"], null],
      ["smart", "Male_Adult_08", ["Smart", "Schick"], "#a9c3e3"],
      ["street", "Male_Adult_04", ["Street", "Street"], "#1c1c20"],
      ["entdecker", "Male_Adult_05", ["Explorer", "Entdecker"], "#2b3a2a"],
      ["herbst", "Male_Adult_07", ["Autumn", "Herbst"], "#3a3a3c"],
      ["adrett", "Male_Adult_13", ["Preppy", "Adrett"], "#55585c"],
      ["retro", "Male_Adult_10", ["Retro", "Retro"], "#7a1c22"],
      ["chill", "Male_Adult_20", ["Chill", "Chill"], "#3a2a22"],
      ["strand", "Male_Adult_01", ["Beach", "Strand"], null],
      ["party", "Male_Adult_11", ["Night out", "Ausgehen"], null],
      ["sport", "Sports_Male_04", ["Sport", "Sport"], null],
      ["bau", "Construction_Male_01", ["Construction", "Baustelle"], "#5b7bb0"],
      ["pilot", "Pilot_Male_01", ["Uniform", "Uniform"], "#1a1a1e"],
      ["business", "Business_Male_01", ["Business", "Business"], "#1a1a1e"],
      ["feuer", "Fire_Male_01", ["Firefighter", "Feuerwehr"], "#2a2a30"],
      ["medizin", "Medical_Male_03", ["Practice", "Praxis"], "#f2f2f2"],
      ["rettung", "Medical_Male_02", ["Paramedic", "Rettungsdienst"], "#1f4fc4"],
      ["service", "Delivery_Male_01", ["Delivery", "Lieferdienst"], "#b0262b"]
    ]
  };
  // Outfits mit eigener Kopfbedeckung (dann kein Cap/Mütze/Hut)
  const HAT = { f: new Set(['bau', 'pilot', 'feuer']), m: new Set(['bau', 'feuer']) };
  const SKIN_FP = { f: '#d9a184', m: '#6e4634' };
  const outfitEntry = (g, id) => OUTFITS[g].find(e => e[0] === id) || OUTFITS[g][0];
  const outfitModel = (g, id) => { const e = outfitEntry(g, id); return e[1] === IDENT[g] ? IDENT[g] : `o_${g}_${e[0]}`; };
  // Hautfarbe der einfachen Ich-Arme: wie bei Mara/Leon abgestimmt, für neue Figuren im selben Verhältnis
  const fpSkin = who => {
    const h = heroOf(who), base = SKIN.idents[h.g], me = SKIN.idents[who] || base;
    if (who === h.g) return SKIN_FP[h.g];
    const a = new Color(SKIN_FP[h.g]), b = new Color(base.fp), c = new Color(me.fp);
    return '#' + new Color(clamp(c.r * a.r / b.r, 0, 1), clamp(c.g * a.g / b.g, 0, 1), clamp(c.b * a.b / b.b, 0, 1)).getHexString();
  };
  const fpColors = (g, id, who = g) => [fpSkin(who), outfitEntry(g, id)[3]];
  const NPC = {
    f: ['Female_Adult_01', 'Female_Adult_02', 'Female_Adult_03', 'Female_Adult_05', 'Female_Adult_13', 'Female_Adult_04', 'Female_Adult_15', 'Female_Adult_17', 'Sports_Female_02'],
    m: ['Male_Adult_01', 'Male_Adult_02', 'Male_Adult_05', 'Male_Adult_08', 'Male_Adult_11', 'Male_Adult_14', 'Male_Adult_16', 'Male_Adult_04', 'Male_Adult_07', 'Male_Adult_10', 'Male_Adult_13', 'Male_Adult_20', 'Business_Male_01']
  };
  const loader = new ADD.GLTFLoader(); loader.setMeshoptDecoder(ADD.MeshoptDecoder);
  // Auf der veröffentlichten Seite liegen die GLB-Dateien woanders (asset-urls.js), lokal in assets/people/
  const pUrl = f => (window.ASSET_URLS && window.ASSET_URLS[f]) || 'assets/people/' + f;
  const models = new Map(), anims = {};
  // Haarkarten, die man fast von der Kante sieht, ausblenden (Flächennormale aus den Ableitungen, die Normalen der Karten
  // zeigen gerundet nach außen): sonst helle Striche quer durch die Frisur
  const CARD_FADE = '{ vec3 fN = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))); diffuseColor.a *= smoothstep(0.06, 0.3, abs(dot(fN, normalize(vViewPosition)))); }\n#include <alphatest_fragment>';
  const cardFadeSrc = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <alphatest_fragment>', CARD_FADE); };
  function cardFade(mat) { mat.onBeforeCompile = cardFadeSrc; mat.customProgramCacheKey = () => 'rc-card'; }
  // Shader einer neuen Figur im Hintergrund übersetzen (paralleles Übersetzen im Browser), bevor sie das erste Mal gezeichnet
  // wird: sonst hängt das Bild kurz, wenn jemand Neues ins Blickfeld kommt
  function precompile(obj) {
    try { return renderer.compileAsync ? renderer.compileAsync(obj, camera, scene).catch(() => {}) : Promise.resolve(); } catch (e) { return Promise.resolve(); }
  }
  // Viele kleine Teilnetze mit demselben Material (Knöpfe, Schnürsenkel, Augen …) zu einem zusammenfassen: spart pro Figur
  // ein gutes Dutzend Zeichenaufrufe (und noch einmal so viele für die Schatten)
  function mergeParts(scene) {
    const groups = new Map(), list = [];
    scene.traverse(o => { if (o.isSkinnedMesh && !Array.isArray(o.material) && !Object.keys(o.geometry.morphAttributes).length) list.push(o); });
    for (const o of list) {
      const g = o.geometry, key = [o.parent.uuid, o.material.uuid, o.skeleton.bones.map(b => b.uuid).join(','), Object.keys(g.attributes).sort().map(n => n + g.attributes[n].itemSize).join(','), !!g.index].join('|');
      if (!groups.has(key)) groups.set(key, []); groups.get(key).push(o);
    }
    const sameSkin = (a, b) => a.bindMatrix.equals(b.bindMatrix) && a.skeleton.boneInverses.every((m, i) => m.equals(b.skeleton.boneInverses[i]));
    for (const ms of groups.values()) {
      const parts = ms.filter(m => sameSkin(ms[0], m)); if (parts.length < 2) continue;
      const geo = new THREE.BufferGeometry(), names = Object.keys(parts[0].geometry.attributes);
      let total = 0; const offs = parts.map(m => { const o = total; total += m.geometry.attributes.position.count; return o; });
      for (const n of names) {
        const size = parts[0].geometry.attributes[n].itemSize, arr = n === 'skinIndex' ? new Uint16Array(total * size) : new Float32Array(total * size);
        parts.forEach((m, k) => { const a = m.geometry.attributes[n], o = offs[k] * size;
          for (let i = 0; i < a.count; i++) { arr[o + i * size] = a.getX(i); if (size > 1) arr[o + i * size + 1] = a.getY(i); if (size > 2) arr[o + i * size + 2] = a.getZ(i); if (size > 3) arr[o + i * size + 3] = a.getW(i); } });
        geo.setAttribute(n, new THREE.BufferAttribute(arr, size));
      }
      const idx = []; parts.forEach((m, k) => { const g = m.geometry; if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + offs[k]); else for (let i = 0; i < g.attributes.position.count; i++) idx.push(i + offs[k]); });
      geo.setIndex(total > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1));
      const f = parts[0], mesh = new THREE.SkinnedMesh(geo, f.material);
      mesh.name = f.name; mesh.position.copy(f.position); mesh.quaternion.copy(f.quaternion); mesh.scale.copy(f.scale);
      f.parent.add(mesh); mesh.bind(f.skeleton, f.bindMatrix);
      for (const m of parts) { m.parent.remove(m); m.geometry.dispose(); }
    }
  }
  // Alle Teilnetze einer Figur auf ein gemeinsames Skelett: sonst rechnet und lädt jedes Teilnetz seine Knochen einzeln hoch
  function shareSkeletons(root) {
    const map = new Map();
    root.traverse(o => {
      if (!o.isSkinnedMesh) return;
      const sk = o.skeleton, key = sk.bones.map(b => b.uuid).join(','), have = map.get(key);
      if (!have) map.set(key, sk);
      else if (have !== sk && have.boneInverses.every((m, i) => m.equals(sk.boneInverses[i]))) o.bind(have, o.bindMatrix);
    });
  }
  const loadModel = name => {
    if (!models.has(name)) models.set(name, loader.loadAsync(pUrl(name + '.glb')).then(g => {
      mergeParts(g.scene);
      const hair = [];
      g.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; const ms = Array.isArray(o.material) ? o.material : [o.material]; for (const m of ms) { m.envMapIntensity = 0.7; if (m.map) m.map.anisotropy = 4; } if (/_opacity$/.test(o.material.name)) hair.push(o); } });
      // Haare in zwei Durchgängen: feste Strähnen (Alpha-Test) + weiche, halbdurchsichtige Spitzen darüber
      for (const o of hair) {
        const m = o.material; m.alphaTest = 0.55; m.transparent = false; m.depthWrite = true; cardFade(m);
        const soft = m.clone(); soft.alphaTest = 0.14; soft.transparent = true; soft.depthWrite = false; soft.name = m.name; cardFade(soft);
        const c = o.clone(); c.material = soft; c.renderOrder = 2; c.castShadow = false; c.name = (o.name || 'hair') + '_soft';
        o.parent.add(c);
      }
      return g;
    }));
    return models.get(name);
  };
  const loadAnims = g => anims[g] || (anims[g] = loader.loadAsync(pUrl(`anims_${g}.glb`)).then(r => {
    const m = {}; for (const c of r.animations) { c.tracks = c.tracks.filter(t => !t.name.startsWith('MotionExtractionHelper')); m[c.name] = c; } return m;
  }));
  const genderOf = name => /Female|Chef/.test(name) ? 'f' : 'm';
  // Neue Figur: Hülle sofort, Modell kommt nach (Promise)
  async function instance(name, holder, gender) {
    const g = gender || genderOf(name);
    const [gltf, clips] = await Promise.all([loadModel(name), loadAnims(g)]);
    const root = ADD.SkeletonUtils.clone(gltf.scene); shareSkeletons(root);
    root.rotation.y = Math.PI;   // Modelle schauen nach +z, Spielfiguren nach -z
    const bones = {}; root.traverse(o => { if (o.isBone) bones[o.name] = o; });
    const mixer = new THREE.AnimationMixer(root), actions = {};
    for (const [k, c] of Object.entries(clips)) actions[k] = mixer.clipAction(c);
    holder.add(root); holder.updateMatrixWorld(true);
    return { root, bones, mixer, actions, gender: g, name };
  }
  // Spielfigur: Outfit (Körper, Kleidung, Skelett) + Kopf und Haare von Mara/Leon
  const KEEP_FROM_ID = /_(head|opacity)$/;
  async function character(o, holder) {
    const gender = o.body, look = o.look, hero = heroOf(o.who || gender);
    const model = outfitModel(gender, look), id = hero.id;
    const idP = loadModel(id);   // Kopf gleichzeitig laden
    holder.visible = false;      // erst zeigen, wenn Kopf und Körper zusammen sind
    const P = await instance(model, holder, gender);
    if (model !== id) {
      const idG = await idP;
      // Körper aus einem vollständigen Modell (z. B. Maras eigene Kleidung für eine andere Figur): dessen Kopf und Haare ausblenden
      P.root.traverse(m => { if (m.isMesh && KEEP_FROM_ID.test(m.material.name)) m.visible = false; });
      let parent = null; P.root.traverse(m => { if (m.isSkinnedMesh && !parent) parent = m.parent; });
      const skMap = new Map();   // ein gemeinsames Skelett je Quell-Skelett (Kopf, Haare und weiche Haare teilen es)
      idG.scene.traverse(m => {
        if (!m.isSkinnedMesh || !KEEP_FROM_ID.test(m.material.name)) return;
        const c = m.clone(), sk = m.skeleton;
        if (!skMap.has(sk)) skMap.set(sk, new THREE.Skeleton(sk.bones.map(b => P.bones[b.name] || b), sk.boneInverses));
        c.bind(skMap.get(sk), m.bindMatrix);
        c.castShadow = c.receiveShadow = true; c.frustumCulled = false; c.userData.ident = true;
        (parent || P.root).add(c);
      });
      neckFill(P, o); neckBridge(P, o);
    }
    styleCharacter(P, o, hero);
    await precompile(P.root);
    holder.visible = true;
    return P;
  }
  // Kopf einer anderen Figur auf fremdem Körper: Der Ausschnitt des Outfits passt zum ursprünglichen Kopf, nicht zum neuen.
  // Wo zwischen dem unteren Rand des neuen Kopfnetzes und dem Ausschnitt des Körpers Luft bleibt (durchsichtige Stellen an
  // Hals, Nacken und Dekolleté), spannt sich ein hautfarbener Streifen zwischen beiden Randschleifen. Er reicht ein Stück unter
  // beide Ränder, liegt in der Tiefe dahinter und hängt an denselben Knochen wie der Körper, bewegt sich also mit.
  // Randschleifen mehrerer Teilnetze desselben Modells (gleicher Netzraum): Punkte verschweißen, Kanten zählen, Ränder verketten.
  // Ergebnis: Schleifen aus [Netz, Eckpunkt]-Paaren
  function meshLoops(meshes) {
    const box = new THREE.Box3(); for (const m of meshes) { m.geometry.computeBoundingBox(); box.union(m.geometry.boundingBox); }
    const q = box.getSize(new Vector3()).length() * 2e-5 || 1e-6, key = new Map(), ref = [], edges = new Map();
    for (const m of meshes) {
      const g = m.geometry, pos = g.attributes.position, idx = g.index, n = pos.count, weld = new Int32Array(n);
      for (let i = 0; i < n; i++) {
        const k = Math.round(pos.getX(i) / q) + ',' + Math.round(pos.getY(i) / q) + ',' + Math.round(pos.getZ(i) / q);
        let w = key.get(k); if (w === undefined) { w = ref.length; key.set(k, w); ref.push([m, i]); } weld[i] = w;
      }
      const tri = idx ? idx.count : n, at = t => idx ? idx.getX(t) : t;
      for (let t = 0; t + 2 < tri; t += 3) for (let e = 0; e < 3; e++) {
        const a = weld[at(t + e)], b = weld[at(t + (e + 1) % 3)]; if (a === b) continue;
        const k = a < b ? a * 1e7 + b : b * 1e7 + a; edges.set(k, (edges.get(k) || 0) + 1);
      }
    }
    const nb = new Map(), add = (a, b) => { if (!nb.has(a)) nb.set(a, []); nb.get(a).push(b); };
    for (const [k, c] of edges) if (c === 1) { const a = Math.floor(k / 1e7), b = k - a * 1e7; add(a, b); add(b, a); }
    const used = new Set(), loops = [];
    for (const s0 of nb.keys()) {
      if (used.has(s0)) continue;
      const loop = [s0]; used.add(s0); let prev = -1, cur = s0;
      for (;;) { const nx = (nb.get(cur) || []).find(v => v !== prev && !used.has(v)); if (nx === undefined) break; loop.push(nx); used.add(nx); prev = cur; cur = nx; }
      if (loop.length >= 8 && (nb.get(cur) || []).includes(s0)) loops.push(loop.map(w => ref[w]));
    }
    return loops;
  }
  // Farbe der Kopf-Textur an einem Eckpunkt (lineare Werte, 3×3 gemittelt auf einer verkleinerten Kopie der Textur)
  const texCache = new WeakMap();
  function texSkin(mesh, vi) {
    const map = mesh.material && mesh.material.map, uv = mesh.geometry.attributes.uv, img = map && map.image;
    if (!img || !uv || !(img.width > 0)) return null;
    let c = texCache.get(img);
    if (!c) {
      const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d', { willReadFrequently: true });
      try { x.drawImage(img, 0, 0, 256, 256); c = x.getImageData(0, 0, 256, 256).data; } catch (e) { return null; }
      texCache.set(img, c);
    }
    let u = uv.getX(vi), v = uv.getY(vi); if (map.flipY) v = 1 - v;
    u -= Math.floor(u); v -= Math.floor(v);
    const X = Math.min(255, Math.max(0, Math.round(u * 255))), Y = Math.min(255, Math.max(0, Math.round(v * 255))), rgb = [0, 0, 0];
    let n = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const xx = Math.min(255, Math.max(0, X + dx)), yy = Math.min(255, Math.max(0, Y + dy)), k = (yy * 256 + xx) * 4;
      if (c[k + 3] < 128) continue; for (let j = 0; j < 3; j++) rgb[j] += c[k + j]; n++;
    }
    if (!n) return null;
    return rgb.map(t => { t = t / n / 255; return t <= 0.04045 ? t / 12.92 : Math.pow((t + 0.055) / 1.055, 2.4); });
  }
  function neckBridge(P, o) {
    const B = P.bones, head = B.Bip01_Head, neck = B.Bip01_Neck, lc = B.Bip01_L_Clavicle, rc = B.Bip01_R_Clavicle;
    if (!head || !neck || !lc || !rc) return;
    const bodies = [], ids = [];
    P.root.traverse(m => { if (!m.isSkinnedMesh || !m.visible) return; if (m.userData.ident) { if (/_head$/.test(m.material.name)) ids.push(m); } else if (/_body$/.test(m.material.name)) bodies.push(m); });
    if (!bodies.length || !ids.length) return;
    const body = bodies.reduce((a, b) => a.geometry.attributes.position.count >= b.geometry.attributes.position.count ? a : b);
    P.root.updateMatrixWorld(true);
    const c = neck.getWorldPosition(new Vector3()), up = head.getWorldPosition(new Vector3()).sub(c).normalize();
    const e1 = rc.getWorldPosition(new Vector3()).sub(lc.getWorldPosition(new Vector3())); e1.addScaledVector(up, -e1.dot(up)).normalize();
    const e2 = new Vector3().crossVectors(up, e1);
    const world = (m, i) => m.getVertexPosition(i, new Vector3()).applyMatrix4(m.matrixWorld);
    // Schleifen eines Netzes als Weltpunkte, nur solche, die einmal um den Hals laufen
    const ringsOf = ms => meshLoops(ms).map(l => {
      const pts = l.map(([m, i]) => world(m, i)); let wind = 0, cen = new Vector3();
      const ang = pts.map(p => { const d = p.clone().sub(c); return Math.atan2(d.dot(e2), d.dot(e1)); });
      for (let i = 0; i < pts.length; i++) { let d = ang[(i + 1) % pts.length] - ang[i]; d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI; wind += d; cen.add(pts[i]); }
      cen.divideScalar(pts.length);
      return { l, pts, ang, wind, cen, dist: cen.distanceTo(c), h: cen.clone().sub(c).dot(up) };
    }).filter(r => Math.abs(r.wind) > 5.5 && r.dist < 0.6);
    const bRings = ringsOf(bodies), iRings = ringsOf(ids);
    if (!bRings.length || !iRings.length) return;
    const bR = bRings.reduce((a, b) => a.dist <= b.dist ? a : b), iR = iRings.reduce((a, b) => a.h <= b.h ? a : b);
    if (iR.h > 0.02) return;      // unterer Kopfrand nicht gefunden: kein Streifen über dem Hals
    // Schnittpunkt der Schleife mit dem Strahl im Winkel th (in der Ebene quer zum Hals), dazu der nächste Netz-Eckpunkt
    const cross = (R, th) => {
      let best = null;
      for (let i = 0; i < R.pts.length; i++) {
        const j = (i + 1) % R.pts.length; let a0 = R.ang[i], d = R.ang[j] - a0; d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI;
        let t = th - a0; t -= Math.round(t / (2 * Math.PI)) * 2 * Math.PI; if (Math.abs(d) < 1e-9) continue; t /= d;
        if (t < 0 || t > 1) continue;
        const p = R.pts[i].clone().lerp(R.pts[j], t), r = p.clone().sub(c); r.addScaledVector(up, -r.dot(up));
        const rad = r.length(); if (!best || rad < best.rad) best = { p, rad, mv: t < 0.5 ? R.l[i] : R.l[j] };
      }
      return best;
    };
    const N = 120, bSk = body.skeleton, bIdx = new Map(bSk.bones.map((b, i) => [b.name, i]));
    const pos = [], si = [], sw = [], tmpI = new THREE.Vector4(), tmpW = new THREE.Vector4();
    const S = new Matrix4(), M = new Matrix4(), Mi = new Matrix4(), bindInv = body.bindMatrix.clone().invert();
    const rows = [[], []], vcol = [];
    for (let s = 0; s < N; s++) {
      const th = (s / N) * 2 * Math.PI - Math.PI, A = cross(iR, th), Bp = cross(bR, th);
      if (!A || !Bp) return;     // Schleife nicht sauber um den Hals: lieber nichts als etwas Falsches
      const skin = texSkin(A.mv[0], A.mv[1]);    // Hautfarbe direkt am Kopfrand (gleich für beide Ränder dieses Winkels)
      for (const [k, X] of [[0, A], [1, Bp]]) {
        const [mesh, vi] = X.mv;
        // Kopfrand nach innen (unter den Kopf), Körperrand nach außen (unter den Ausschnitt) schieben: überlappt, keine Ritze
        const p = X.p.clone(), r = p.clone().sub(c); r.addScaledVector(up, -r.dot(up)).normalize(); p.addScaledVector(r, k ? 0.006 : -0.006);
        p.addScaledVector(r.clone().add(up).normalize(), -0.003);   // etwas in den Körper hinein, damit er nirgends über der Haut liegt
        tmpI.fromBufferAttribute(mesh.geometry.attributes.skinIndex, vi); tmpW.fromBufferAttribute(mesh.geometry.attributes.skinWeight, vi);
        const bi = [0, 0, 0, 0], bw = [0, 0, 0, 0];
        for (let q = 0; q < 4; q++) { const w = tmpW.getComponent(q); if (!w) continue; const bn = mesh.skeleton.bones[tmpI.getComponent(q)]; const ix = bn && bIdx.get(bn.name); if (ix === undefined) continue; bi[q] = ix; bw[q] = w; }
        const sum = bw[0] + bw[1] + bw[2] + bw[3]; if (!sum) return; for (let q = 0; q < 4; q++) bw[q] /= sum;
        // Weltpunkt in den Netzraum des Körpers zurückrechnen (Umkehrung der Skinning-Mischung im aktuellen Stand)
        S.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
        for (let q = 0; q < 4; q++) if (bw[q]) { M.multiplyMatrices(bSk.bones[bi[q]].matrixWorld, bSk.boneInverses[bi[q]]); for (let e = 0; e < 16; e++) S.elements[e] += M.elements[e] * bw[q]; }
        Mi.copy(S).invert(); p.applyMatrix4(Mi).applyMatrix4(bindInv);
        rows[k].push(pos.length / 3); pos.push(p.x, p.y, p.z); si.push(...bi); sw.push(...bw); vcol.push(...(skin || [-1, -1, -1]));
      }
    }
    const index = [];
    for (let s = 0; s < N; s++) { const t = (s + 1) % N, a0 = rows[0][s], a1 = rows[0][t], b0 = rows[1][s], b1 = rows[1][t]; index.push(a0, b0, a1, a1, b0, b1); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
    geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); geo.setIndex(index); geo.computeVertexNormals();
    const me = SKIN.idents[o.who || o.body], col = new THREE.Color(me ? me.fp : '#c89f86').multiplyScalar(0.92);
    // fehlende Texturproben (Bild noch nicht da) mit dem Mittel der übrigen, sonst mit dem Hautton der Figur füllen
    const ok = []; for (let i = 0; i < vcol.length; i += 3) if (vcol[i] >= 0) ok.push(i);
    const avg = [0, 1, 2].map(j => ok.length ? ok.reduce((a, i) => a + vcol[i + j], 0) / ok.length : [col.r, col.g, col.b][j]);
    for (let i = 0; i < vcol.length; i += 3) if (vcol[i] < 0) { vcol[i] = avg[0]; vcol[i + 1] = avg[1]; vcol[i + 2] = avg[2]; }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(vcol, 3));
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 4 });
    const br = new THREE.SkinnedMesh(geo, mat); br.name = 'neckBridge'; br.frustumCulled = false; br.receiveShadow = true; br.userData.neckBridge = true;
    body.parent.add(br); br.bind(bSk, body.bindMatrix);
  }
  // Kopf einer anderen Figur auf fremdem Körper: Der Hals des Kopfes reicht bei offenen Ausschnitten nicht bis zu den
  // Schultern. Ein hautfarbener Halsansatz (innen, etwas schmaler als der Hals) schließt die Lücke; er hängt am Kopf-Knochen,
  // damit er in der Ich-Ansicht mit dem Kopf verschwindet.
  function neckFill(P, o) {
    const B = P.bones, head = B.Bip01_Head, neck = B.Bip01_Neck, lc = B.Bip01_L_Clavicle, rc = B.Bip01_R_Clavicle;
    if (!head || !neck || !lc || !rc) return;
    P.root.updateMatrixWorld(true);
    const hp = head.getWorldPosition(new Vector3()), np = neck.getWorldPosition(new Vector3());
    const up = hp.clone().sub(np).normalize(), side = rc.getWorldPosition(new Vector3()).sub(lc.getWorldPosition(new Vector3()));
    side.addScaledVector(up, -side.dot(up)).normalize();
    const fwd = new Vector3().crossVectors(side, up).normalize();
    const L0 = np.distanceTo(hp), f = o.body === 'f' ? 1 : 1.15, bot = np.clone().addScaledVector(up, -0.025), len = L0 * 0.75 + 0.025;
    const prof = [[0.044, 0], [0.05, 0.012], [0.05, len * 0.6], [0.047, len]].map(([r, y]) => new THREE.Vector2(r * f, y));
    const geo = new THREE.LatheGeometry(prof, 20);
    const me = SKIN.idents[o.who || o.body], col = new THREE.Color(me ? me.fp : '#c89f86').multiplyScalar(0.9);
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, roughness: 0.62, metalness: 0 }));
    const W = new THREE.Matrix4().makeBasis(side, up, fwd).scale(new Vector3(1, 1, 0.84)).setPosition(bot);
    mesh.matrixAutoUpdate = false; mesh.matrix.copy(new THREE.Matrix4().copy(head.matrixWorld).invert().multiply(W));
    mesh.receiveShadow = true; mesh.castShadow = false; mesh.frustumCulled = false; mesh.userData.neckFill = true;
    head.add(mesh);
  }
  // ---------- Hautton, Kleidungsfarbe, Haarfarbe (im Shader, je Figur eigene Materialkopien) ----------
  const HAIR = {
    natur: null, schwarz: '#1d1916', dunkel: '#3f2b20', braun: '#6f4a2f', kupfer: '#9c4a22', blond: '#c9a468', platin: '#e6dcc6',
    grau: '#9d9b97', pink: '#e0629e', blau: '#3e6fd8', violett: '#7e51c9', gruen: '#3aa06a'
  };
  const TONES = [0, 60, 120, 180, 240, 300];
  // Haarflächen in den Kopftexturen (Atlas hairmask.png, 3×2 Felder): [Feld, mittlere Helligkeit]
  const HAIRHEAD = { f: [0, 0.0118], f2: [1, 0.0095], f3: [2, 0.3022], m: [3, 0.0058], m2: [4, 0.0234], m3: [5, 0.0147] };
  let hairTex = null;
  const hairMask = () => hairTex || (hairTex = Object.assign(new THREE.TextureLoader().load(pUrl('hairmask.png')), { flipY: false, colorSpace: THREE.NoColorSpace }));
  let maskTex = null;
  const skinMask = () => maskTex || (maskTex = Object.assign(new THREE.TextureLoader().load(pUrl('skinmask.png')), { flipY: false, colorSpace: THREE.NoColorSpace }));
  const LAB_GLSL = `vec3 rcLab(vec3 c) {
    vec3 x = mat3(0.4124564, 0.2126729, 0.0193339, 0.3575761, 0.7151522, 0.1191920, 0.1804375, 0.0721750, 0.9503041) * max(c, 0.0) / vec3(0.95047, 1.0, 1.08883);
    vec3 f = mix(7.787 * x + 16.0 / 116.0, pow(max(x, vec3(1e-6)), vec3(1.0 / 3.0)), step(0.008856, x));
    return vec3(116.0 * f.y - 16.0, 500.0 * (f.x - f.y), 200.0 * (f.y - f.z));
  }
  vec3 rcRgb(vec3 l) {
    float fy = (l.x + 16.0) / 116.0; vec3 f = vec3(fy + l.y / 500.0, fy, fy - l.z / 200.0);
    vec3 x = mix((f - 16.0 / 116.0) / 7.787, f * f * f, step(0.206893, f)) * vec3(0.95047, 1.0, 1.08883);
    return max(mat3(3.2404542, -0.9692660, 0.0556434, -1.5371385, 1.8760108, -0.2040259, -0.4985314, 0.0415560, 1.0572252) * x, 0.0);
  }
`;
  function bodyShader(mat, U) {
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + LAB_GLSL + 'uniform sampler2D rcMask; uniform vec4 rcRect; uniform vec3 rcSrc, rcTgt, rcScale; uniform float rcSkin, rcHue, rcSat;\n')
        .replace('#include <map_fragment>', `#include <map_fragment>
#ifdef USE_MAP
  {
    float sk = rcSkin * texture2D(rcMask, rcRect.xy + vMapUv * rcRect.zw).r;
    vec3 lab = rcLab(diffuseColor.rgb), cl = lab;
    if (rcHue != 0.0) { float c = cos(rcHue), s = sin(rcHue); cl.yz = mat2(c, s, -s, c) * cl.yz * rcSat; }
    vec3 sl = (lab - rcSrc) * rcScale + rcTgt;
    diffuseColor.rgb = rcRgb(mix(cl, sl, sk));
  }
#endif`);
    };
    mat.customProgramCacheKey = () => 'rc-body';
  }
  function hairShader(mat, U, masked) {
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U); if (!masked) cardFadeSrc(sh);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 rcHair; uniform float rcHairY; uniform sampler2D rcHMask; uniform vec4 rcHRect;\n')
        .replace('#include <map_fragment>', `#include <map_fragment>
#ifdef USE_MAP
  {
    vec3 dyed = rcHair * clamp(pow(dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)) / rcHairY, 0.8), 0.0, 2.6);
    ${masked ? 'diffuseColor.rgb = mix(diffuseColor.rgb, dyed, texture2D(rcHMask, rcHRect.xy + vMapUv * rcHRect.zw).r);' : 'diffuseColor.rgb = dyed;'}
  }
#endif`);
    };
    mat.customProgramCacheKey = () => masked ? 'rc-hairhead' : 'rc-hair';
  }
  function styleCharacter(P, o, hero) {
    const key = (o.who || o.body), rec = SKIN.outfits[o.body + ':' + o.look], me = SKIN.idents[key];
    const tint = key !== hero.g && rec && rec[7] && me, tone = TONES[+o.tone || 0] || 0;
    if (tint || tone) {
      const cell = rec ? rec[0] : 0, cw = 1 / SKIN.cols, ch = 1 / SKIN.rows;
      const U = {
        rcMask: { value: skinMask() }, rcRect: { value: new THREE.Vector4((cell % SKIN.cols) * cw, Math.floor(cell / SKIN.cols) * ch, cw, ch) },
        rcSkin: { value: rec && rec[7] ? 1 : 0 }, rcHue: { value: tone * Math.PI / 180 }, rcSat: { value: tone ? 1.12 : 1 },
        rcSrc: { value: new Vector3() }, rcTgt: { value: new Vector3() }, rcScale: { value: new Vector3(1, 1, 1) }
      };
      if (tint) {
        U.rcSrc.value.set(rec[1], rec[2], rec[3]); U.rcTgt.value.fromArray(me.mu);
        const lim = [[0.75, 1.35], [0.6, 1.6], [0.6, 1.6]];
        U.rcScale.value.set(...[0, 1, 2].map(i => clamp(me.sd[i] / rec[4 + i], lim[i][0], lim[i][1])));
      }
      P.root.traverse(m => { if (m.isMesh && !m.userData.ident && /_body$/.test(m.material.name)) { m.material = m.material.clone(); bodyShader(m.material, U); } });
    }
    const hc = HAIR[o.hair], hh = HAIRHEAD[key];
    if (hc && me) {
      // sichtbare Haar- und Kopfflächen gehören immer zur gewählten Figur (Outfit-Dateien haben keine, fremde Köpfe sind ausgeblendet)
      const col = new Color(hc);   // Color() rechnet sRGB in lineare Werte um
      const UC = { rcHair: { value: col }, rcHairY: { value: me.hairY || 0.01 }, rcHMask: { value: null }, rcHRect: { value: new THREE.Vector4() } };
      const UH = hh && hh[1] ? { rcHair: { value: col }, rcHairY: { value: hh[1] }, rcHMask: { value: hairMask() }, rcHRect: { value: new THREE.Vector4((hh[0] % 3) / 3, Math.floor(hh[0] / 3) / 2, 1 / 3, 1 / 2) } } : null;
      P.root.traverse(m => {
        if (!m.isMesh || !m.visible) return;
        if (me.hairY && /_opacity$/.test(m.material.name)) { m.material = m.material.clone(); hairShader(m.material, UC, false); }
        else if (UH && /_head$/.test(m.material.name)) { m.material = m.material.clone(); hairShader(m.material, UH, true); }
      });
    }
  }
  // Zubehör (Brille, Cap, Mütze, Kopfhörer) im Ruhezustand am Kopf befestigen
  function attachAccessories(P, o, glowMat) {
    const B = P.bones, head = B.Bip01_Head, le = B.Bip01_LEye, re = B.Bip01_REye;
    if (!head || !le || !re) return;
    P.root.updateMatrixWorld(true);
    const L = le.getWorldPosition(new Vector3()), R = re.getWorldPosition(new Vector3()), mid = L.clone().add(R).multiplyScalar(0.5);
    const hq = new Quaternion(); P.root.getWorldQuaternion(hq);
    const fwd = new Vector3(0, 0, 1).applyQuaternion(hq), up = new Vector3(0, 1, 0), side = new Vector3().crossVectors(up, fwd).normalize();
    const eyeW = L.distanceTo(R);
    const place = (obj, off) => { obj.position.copy(mid).addScaledVector(side, off.x).addScaledVector(up, off.y).addScaledVector(fwd, off.z); obj.quaternion.copy(hq); P.root.parent.add(obj); obj.updateMatrixWorld(true); head.attach(obj); };
    const acc = new THREE.MeshPhysicalMaterial({ color: '#111318', roughness: 0.12, metalness: 0.4, clearcoat: 1 });
    if (o.glasses !== 'keine') {
      const g = new THREE.Group();
      if (o.glasses === 'sonne') {
        for (const sg of [-1, 1]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.022, 18, 10), acc); m.scale.set(1.2, 0.78, 0.28); m.position.set(sg * eyeW / 2, 0, 0); g.add(m); }
        const br = new THREE.Mesh(new THREE.CylinderGeometry(0.0016, 0.0016, eyeW * 0.4, 6), acc); br.rotation.z = Math.PI / 2; br.position.y = 0.006; g.add(br);
      } else {
        const pil = o.glasses === 'pilot';
        const lensM = new THREE.MeshPhysicalMaterial({ color: pil ? '#3a4a40' : '#dfeff7', roughness: 0.05, metalness: pil ? 0.4 : 0, transparent: !pil, opacity: 0.28 });
        const frM = new THREE.MeshStandardMaterial({ color: pil ? '#d4af37' : '#151515', metalness: pil ? 0.95 : 0.1, roughness: 0.25 });
        for (const sg of [-1, 1]) {
          const r = pil ? 0.021 : 0.018;
          const lens = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 10), lensM); lens.scale.set(1, pil ? 0.86 : 0.95, 0.22); lens.position.set(sg * eyeW / 2, 0, 0); g.add(lens);
          const fr = new THREE.Mesh(new THREE.TorusGeometry(r, pil ? 0.0012 : 0.0024, 6, 24), frM); fr.scale.y = pil ? 0.86 : 0.95; fr.position.copy(lens.position); g.add(fr);
        }
      }
      for (const sg of [-1, 1]) { const arm = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.004, 0.1), acc); arm.position.set(sg * (eyeW / 2 + 0.03), 0.004, -0.05); g.add(arm); }
      place(g, new Vector3(0, -0.002, 0.024));
    }
    if (!HAT[o.body || 'f'].has(o.look) && o.head !== 'keine') {
      const g = new THREE.Group();
      if (o.head === 'cap') {
        const capM = new THREE.MeshStandardMaterial({ color: '#d7263d', roughness: 0.8 });
        const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), capM); dome.scale.set(0.103, 0.085, 0.115); g.add(dome);
        const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.008, 20, 1, false, -Math.PI / 2, Math.PI), capM); brim.scale.set(1, 1, 1.05); brim.position.set(0, 0.004, 0.07); brim.rotation.x = 0.12; g.add(brim);
        const logo = new THREE.Mesh(new THREE.CircleGeometry(0.018, 16), new THREE.MeshBasicMaterial({ color: '#fff0c8' })); logo.position.set(0, 0.045, 0.1); logo.rotation.x = -0.6; g.add(logo);
        place(g, new Vector3(0, 0.055, -0.035));
      } else if (o.head === 'beanie') {
        const bm = new THREE.MeshStandardMaterial({ color: '#26262a', roughness: 0.95 });
        const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.58), bm); dome.scale.set(0.106, 0.11, 0.118); g.add(dome);
        const fold = new THREE.Mesh(new THREE.TorusGeometry(1, 0.22, 8, 24), bm); fold.scale.set(0.1, 0.1, 0.112); fold.rotation.x = Math.PI / 2; fold.position.y = -0.025; g.add(fold);
        place(g, new Vector3(0, 0.04, -0.04));
      } else if (o.head === 'phones') {
        const pm = new THREE.MeshPhysicalMaterial({ color: '#ff2bd6', roughness: 0.3, metalness: 0.1, clearcoat: 0.6 }), pad = new THREE.MeshStandardMaterial({ color: '#1a1a1d', roughness: 0.9 });
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.098, 0.008, 8, 32, Math.PI), pm); band.rotation.y = Math.PI / 2; band.scale.set(1, 1.18, 1); g.add(band);
        for (const sg of [-1, 1]) {
          const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.026, 24), pm); cup.rotation.z = Math.PI / 2; cup.position.set(sg * 0.097, -0.005, 0); g.add(cup);
          const cu = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.008, 8, 20), pad); cu.rotation.y = Math.PI / 2; cu.position.set(sg * 0.083, -0.005, 0); g.add(cu);
          const rg = new THREE.Mesh(new THREE.TorusGeometry(0.033, 0.0025, 6, 24), glowMat); rg.rotation.y = Math.PI / 2; rg.position.set(sg * 0.111, -0.005, 0); g.add(rg);
        }
        place(g, new Vector3(0, -0.01, -0.075));
      } else if (o.head === 'stroh') {   // Strohhut mit Band
        const straw = new THREE.MeshStandardMaterial({ color: '#e6c77a', roughness: 0.9, map: strawTex() }), band = new THREE.MeshStandardMaterial({ color: '#3b2a1e', roughness: 0.7 });
        const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.085, 28, 1, false), straw); crown.position.y = 0.03; g.add(crown);
        const top = new THREE.Mesh(new THREE.SphereGeometry(0.085, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2), straw); top.scale.y = 0.25; top.position.y = 0.072; g.add(top);
        const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.205, 0.008, 40), straw); brim.position.y = -0.012; g.add(brim);
        const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.101, 0.02, 28, 1, true), band); rib.position.y = 0.0; g.add(rib);
        g.scale.set(1, 1, 1.08); place(g, new Vector3(0, 0.07, -0.035));
      } else if (o.head === 'bucket') {   // Fischerhut
        const fab = new THREE.MeshStandardMaterial({ color: '#2f6f5e', roughness: 0.95 });
        const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.104, 0.08, 28), fab); crown.position.y = 0.035; g.add(crown);
        const top = new THREE.Mesh(new THREE.SphereGeometry(0.088, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2), fab); top.scale.y = 0.3; top.position.y = 0.074; g.add(top);
        const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.104, 0.138, 0.04, 32, 1, true), new THREE.MeshStandardMaterial({ color: '#2f6f5e', roughness: 0.95, side: THREE.DoubleSide })); brim.position.y = -0.025; g.add(brim);
        g.scale.set(1, 1, 1.08); place(g, new Vector3(0, 0.06, -0.035));
      }
    }
  }
  return { OUTFITS, IDENT, HEROES, heroOf, HAIR, TONES, SKIN, HAT, NPC, outfitEntry, outfitModel, fpColors, instance, character, attachAccessories, loadModel, loadAnims, genderOf, precompile };
})();

// ---------- Knochen in Weltkoordinaten drehen (für Zielen und Greifen) ----------
const _q1 = new Quaternion(), _q2 = new Quaternion(), _q3 = new Quaternion(), _v1 = new Vector3(), _v2 = new Vector3(), _v3 = new Vector3();
let _straw = null;
function strawTex() {
  if (_straw) return _straw;
  _straw = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#e8cf8a'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 8) { g.fillStyle = (x / 8 + y / 4) % 2 ? 'rgba(120,80,20,.18)' : 'rgba(255,255,255,.12)'; g.fillRect(x + (y / 4 % 2) * 4, y, 6, 3); } });
  _straw.repeat.set(4, 1); return _straw;
}
function rotateBoneWorld(bone, q) {   // bone.world = q * bone.world
  bone.getWorldQuaternion(_q1); bone.parent.getWorldQuaternion(_q2);
  bone.quaternion.copy(_q2.invert().multiply(_q3.copy(q).multiply(_q1)));
  bone.updateMatrixWorld(true);
}
function aimBone(bone, child, target) {   // Knochen so drehen, dass child zum Ziel zeigt
  bone.getWorldPosition(_v1); child.getWorldPosition(_v2);
  const a = _v2.sub(_v1).normalize(), b = _v3.copy(target).sub(_v1).normalize();
  if (a.lengthSq() < 1e-8 || b.lengthSq() < 1e-8) return;
  rotateBoneWorld(bone, new Quaternion().setFromUnitVectors(a, b));
}
// Zwei-Knochen-IK: Schulter–Ellbogen–Handgelenk zum Ziel, Ellbogen Richtung pole
function ikArm(up, fo, ha, target, pole) {
  const S = up.getWorldPosition(new Vector3()), E = fo.getWorldPosition(new Vector3()), W = ha.getWorldPosition(new Vector3());
  const l1 = S.distanceTo(E), l2 = E.distanceTo(W);
  const u = target.clone().sub(S); let d = u.length(); u.divideScalar(d || 1);
  d = clamp(d, Math.abs(l1 - l2) + 0.01, l1 + l2 - 0.004);
  const cosA = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), sinA = Math.sqrt(1 - cosA * cosA);
  const w = pole.clone().addScaledVector(u, -pole.dot(u)).normalize();
  const Ep = S.clone().addScaledVector(u, l1 * cosA).addScaledVector(w, l1 * sinA);
  aimBone(up, fo, Ep);
  aimBone(fo, ha, S.clone().addScaledVector(u, d));
}
