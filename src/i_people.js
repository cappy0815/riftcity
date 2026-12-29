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
    m3: { g: 'm', id: 'id_m3', name: 'Kai' },
    f4: { g: 'f', id: 'id_f4', name: 'Nia' },
    f5: { g: 'f', id: 'id_f5', name: 'Jule' },
    f6: { g: 'f', id: 'id_f6', name: 'Sofia' },
    m4: { g: 'm', id: 'id_m4', name: 'Malik' },
    m5: { g: 'm', id: 'id_m5', name: 'Jonas' }
  };
  const heroOf = k => HEROES[k] || HEROES.f;
  // Hautflächen der Outfits (Maske im Atlas skinmask.png, 8×6 Felder) und Lab-Farbwerte der Haut darin: [Feld, L, a, b, sdL, sda, sdb, gültig]
  const SKIN = { cols: 8, rows: 6, outfits: {"f:freizeit":[0,60.08,17.62,21.15,9.25,2.36,1.88,1],"f:freizeit2":[1,63.36,16.38,22.29,11.15,2.1,2.17,1],"f:freizeit3":[2,63.36,16.59,22.16,6.85,1.95,2.09,1],"f:weekend":[3,63.32,16.58,22.16,6.89,2.08,2.03,1],"f:gemuetlich":[4,63.34,16.62,22.12,9.16,2.24,1.98,1],"f:city":[5,63.31,16.56,22.12,8.7,1.77,1.99,1],"f:smart":[6,63.33,16.57,22.25,9.17,2.05,1.9,1],"f:street":[7,63.36,16.47,22.18,4.96,1.87,2.07,1],"f:entdecker":[8,63.33,16.54,22.15,7.93,2.08,1.93,1],"f:herbst":[9,63.34,16.59,22.12,6.54,2.05,2.0,1],"f:kleid":[10,63.34,16.59,22.16,9.15,2.22,1.87,1],"f:bluse":[11,63.31,16.67,22.17,11.02,2.31,2.0,1],"f:festival":[12,63.39,16.55,22.18,6.2,2.32,2.16,1],"f:party":[13,63.29,16.52,22.09,9.03,2.63,2.22,1],"f:sport":[14,63.35,16.53,22.14,4.39,1.71,2.05,1],"f:bau":[15,63.24,16.21,22.35,9.13,2.33,2.19,1],"f:pilot":[16,63.35,16.46,22.2,3.66,1.92,1.73,1],"f:business":[17,63.29,16.49,22.29,9.1,2.27,2.53,1],"f:feuer":[18,60.0,12.0,15.0,8.0,3.0,3.0,0],"f:medizin":[19,63.35,16.5,22.27,4.44,2.07,2.01,1],"f:rettung":[20,63.36,16.48,22.23,13.08,3.48,4.38,1],"f:service":[21,63.36,16.57,21.99,9.13,2.08,1.97,1],"m:freizeit":[22,31.15,13.83,16.18,11.12,2.73,3.73,1],"m:hoodie":[23,32.9,13.77,16.41,6.7,2.54,2.3,1],"m:freizeit2":[24,32.9,13.62,16.46,7.77,2.6,3.2,1],"m:freizeit3":[25,32.9,13.63,16.44,4.04,2.74,2.79,1],"m:weekend":[26,32.9,13.67,16.45,8.05,2.41,2.74,1],"m:gemuetlich":[27,32.93,13.65,16.55,4.34,2.57,2.82,1],"m:city":[28,32.9,13.68,16.39,4.25,2.71,2.82,1],"m:smart":[29,32.92,13.88,16.43,5.51,2.55,2.53,1],"m:street":[30,32.91,13.8,16.4,9.25,2.54,3.81,1],"m:entdecker":[31,32.92,13.61,16.43,10.42,2.52,3.63,1],"m:herbst":[32,32.9,13.62,16.53,9.0,2.55,3.57,1],"m:adrett":[33,32.97,13.77,15.78,12.4,2.7,4.05,1],"m:retro":[34,32.92,13.64,16.56,4.98,2.49,3.73,1],"m:chill":[35,32.91,13.61,16.57,6.31,2.64,3.47,1],"m:strand":[36,32.91,13.73,16.49,7.19,2.63,3.32,1],"m:party":[37,32.9,13.65,16.4,5.72,2.72,3.47,1],"m:sport":[38,33.18,13.53,16.34,11.76,3.22,4.45,1],"m:bau":[39,32.93,13.77,16.25,11.15,2.6,4.07,1],"m:pilot":[40,32.92,13.62,16.46,9.59,2.51,2.64,1],"m:business":[41,32.89,13.6,16.48,9.28,2.53,3.17,1],"m:feuer":[42,60.0,12.0,15.0,8.0,3.0,3.0,0],"m:medizin":[43,32.92,13.58,16.43,9.2,2.56,3.2,1],"m:rettung":[44,32.93,13.59,16.48,6.27,2.49,3.28,1],"m:service":[45,33.04,13.59,16.29,11.9,3.2,4.39,1]},
    idents: {f:{mu:[63.29,16.76,22.24],sd:[9.18,2.28,1.97],fp:"#c38d73",hairY:0.0176},m:{mu:[32.86,13.87,16.37],sd:[12.64,2.94,4.09],fp:"#694434",hairY:null},f2:{mu:[59.79,18.25,33.61],sd:[9.32,2.59,4.27],fp:"#bf8356",hairY:0.007},f3:{mu:[65.7,18.7,25.9],sd:[9.2,2.3,2.0],fp:"#ce9272",hairY:0.312},m2:{mu:[57.63,17.22,20.97],sd:[7.39,2.55,2.7],fp:"#b37e67",hairY:0.0222},m3:{mu:[68.2,14.17,23.23],sd:[5.16,2.15,2.24],fp:"#cd9c7d",hairY:0.0064},f4:{mu:[71.94,14.87,20.99],sd:[4.78,1.7,2.43],fp:"#d8a68b",hairY:0.0084},f5:{mu:[61.41,16.18,27.2],sd:[7.97,2.11,2.08],fp:"#be8965",hairY:0.007},f6:{mu:[69.43,14.37,23.31],sd:[5.46,5.64,5.81],fp:"#d19f80",hairY:0.4285},m4:{mu:[48.37,16.82,24.69],sd:[6.27,2.49,2.55],fp:"#9a674a",hairY:null},m5:{mu:[67.94,14.01,22.99],sd:[6.37,2.6,3.22],fp:"#cc9b7d",hairY:null}} };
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
  // Kleidung einzeln: Oberteil = Grundmodell (look), Unterteil (Becken, Beine) und Schuhe (Füße) aus anderen Outfits.
  // Alle Outfit-Dateien eines Geschlechts sitzen auf demselben Skelett, darum passen die Teile aufeinander.
  // Voreinstellung je Outfit, wenn nichts eigenes gewählt ist (Business: geschlossene Pumps statt Peeptoes)
  const PART_DEF = { f: { business: { shoes: 'smart' } }, m: {} };
  // Schuhe mit hohem Absatz: Schuh aus einem Outfit, Fuß im Spann gestreckt, Figur angehoben, dazu ein Pfennigabsatz
  // Seit 2026-12-28: echte, mitmodellierte Absatzschuhe aus den Figuren-Dateien statt gestrecktem Fuß mit angesetztem Absatz
  // (der wirkte geknickt und unecht). native: Schuh unverändert übernehmen, kein Strecken, kein Anheben.
  const SHOE_STYLES = {
    f: {
      heels: { from: 'gemuetlich', native: true, name: ['High heels', 'High Heels'] },   // klassische schwarze Pumps (das Modell trägt sie zu nackten Beinen: Schuh komplett)
      booties: { from: 'street', native: true, name: ['Ankle boots', 'Stiefeletten'], noBlue: true },   // spitze Stiefeletten mit Pfennigabsatz, ohne Jeanssaum
      sandals: { from: 'party', native: true, name: ['Heeled sandals', 'Riemchen-Sandaletten'] },
      hboots: { from: 'entdecker', native: true, boots: true, top: 0.43, name: ['High-heel boots', 'Stiefel mit Absatz'] },
      wboots: { from: 'festival', native: true, boots: true, top: 0.43, name: ['White heeled boots', 'Weiße Stiefel mit Absatz'] }
    }, m: {}
  };
  const validLook = (g, id) => OUTFITS[g].some(e => e[0] === id);
  const partsOf = o => {
    const g = o.body || 'f', look = validLook(g, o.look) ? o.look : OUTFITS[g][0][0], d = PART_DEF[g][look] || {};
    const pick = (k) => validLook(g, o[k]) ? o[k] : (d[k] || look);
    const st = SHOE_STYLES[g][o.shoes] || null;
    return { look, bottom: pick('bottom'), shoes: st ? st.from : pick('shoes'), heel: st && !st.native ? st : null, style: st, boots: !!(st && st.boots) };
  };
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
    f: ['Female_Adult_01', 'Female_Adult_02', 'Female_Adult_03', 'Female_Adult_05', 'Female_Adult_13', 'Female_Adult_04', 'Female_Adult_15', 'Female_Adult_17', 'Sports_Female_02', 'Female_Adult_06', 'Female_Adult_09', 'Female_Adult_14'],
    m: ['Male_Adult_01', 'Male_Adult_02', 'Male_Adult_05', 'Male_Adult_08', 'Male_Adult_11', 'Male_Adult_14', 'Male_Adult_16', 'Male_Adult_04', 'Male_Adult_07', 'Male_Adult_10', 'Male_Adult_13', 'Male_Adult_20', 'Business_Male_01', 'Male_Adult_03', 'Male_Adult_15', 'Male_Adult_19'],
    kids: ['Female_Child_01', 'Female_Child_02', 'Male_Child_01', 'Male_Child_02']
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
  // Shader im Hintergrund übersetzen (wie renderer.compileAsync, aber robust): wird ein Material in der Zeit freigegeben
  // (Figur schon wieder abgebaut), fehlt sein Programm – dann einfach nicht mehr darauf warten statt einen Fehler zu werfen
  function precompile(obj) {
    try {
      const set = renderer.compile(obj, camera, scene);
      for (const m of compileForPortals(obj)) set.add(m);   // Variante für die Portal-Ansichten gleich mit
      return new Promise(res => {
        const poll = () => {
          for (const m of set) { const pr = renderer.properties.get(m).currentProgram; if (!pr || !pr.isReady || pr.isReady()) set.delete(m); }
          if (set.size) setTimeout(poll, 10); else res();
        };
        poll();
      });
    } catch (e) { return Promise.resolve(); }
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
  const baseMat = new WeakMap();   // Mesh -> Material aus dem Modell-Cache (geteilt, nie freigeben)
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
  // Schleichen: Die Hock-Animation steht still. Darüber kommen die Beinbewegungen der Geh-Animation als Zusatz
  // (Abweichung vom mittleren Schritt), so bleiben Knie gebeugt und Oberkörper geduckt, die Beine laufen trotzdem.
  const sneaks = {};
  function sneakClip(g, clips) {
    if (sneaks[g] !== undefined) return sneaks[g];
    const w = clips.walk; if (!w) return (sneaks[g] = null);
    const legs = w.tracks.filter(t => /^Bip01_[LR]_(Thigh|Calf|Foot|Toe0)\.quaternion$/.test(t.name)).map(t => t.clone());
    if (!legs.length) return (sneaks[g] = null);
    const ref = legs.map(t => {   // mittlere Drehung über den Schritt
      const v = t.values, m = [0, 0, 0, 0];
      for (let i = 0; i < v.length; i += 4) { const sg = v[i] * v[0] + v[i + 1] * v[1] + v[i + 2] * v[2] + v[i + 3] * v[3] < 0 ? -1 : 1; for (let k = 0; k < 4; k++) m[k] += sg * v[i + k]; }
      const l = Math.hypot(...m) || 1; return new THREE.QuaternionKeyframeTrack(t.name, [0], m.map(x => x / l));
    });
    const clip = new THREE.AnimationClip('sneak', w.duration, legs);
    THREE.AnimationUtils.makeClipAdditive(clip, 0, new THREE.AnimationClip('sneakRef', 0, ref));
    return (sneaks[g] = clip);
  }
  const genderOf = name => /Female|Chef/.test(name) ? 'f' : 'm';
  // Neue Figur: Hülle sofort, Modell kommt nach (Promise)
  // Animationen für Kinder: Hüfthöhe und Schrittweite (Positionsspur der Wurzel) auf die Größe des Kindes verkleinert
  const KID_CLIPS = {};
  function kidClips(g, clips, rootBone) {
    const key = g + (rootBone ? '' : '_noroot');
    if (KID_CLIPS[key]) return KID_CLIPS[key];
    if (!rootBone) {   // manche Kinder-Modelle haben keinen Wurzelknochen: dessen Spuren weglassen
      const out = {}; for (const [n, c] of Object.entries(clips)) { const cc = c.clone(); cc.name = c.name + '_kidnr'; cc.tracks = cc.tracks.filter(t => !t.name.startsWith('Bip01.')); out[n] = cc; }
      return (KID_CLIPS[key] = out);
    }
    const ref = clips.idle?.tracks.find(t => t.name === 'Bip01.position'); if (!ref) return clips;
    const r0 = new Vector3(ref.values[0], ref.values[1], ref.values[2]).length(), k = r0 > 1e-3 ? clamp(rootBone.position.length() / r0, 0.5, 1) : 1;
    const out = {};
    for (const [n, c] of Object.entries(clips)) {
      const cc = c.clone(); cc.name = c.name + '_kid';
      for (const t of cc.tracks) if (t.name === 'Bip01.position') { t.values = t.values.slice(); for (let i = 0; i < t.values.length; i++) t.values[i] *= k; }
      out[n] = cc;
    }
    return (KID_CLIPS[key] = out);
  }
  async function instance(name, holder, gender) {
    const g = gender || genderOf(name);
    const [gltf, clips] = await Promise.all([loadModel(name), loadAnims(g)]);
    const root = ADD.SkeletonUtils.clone(gltf.scene); shareSkeletons(root); root.traverse(m => { if (m.isMesh) baseMat.set(m, m.material); });
    root.rotation.y = Math.PI;   // Modelle schauen nach +z, Spielfiguren nach -z
    // Kinder haben ein eigenes Skelett (Bip02): umbenennen, dann passen die Animationen der Erwachsenen
    root.traverse(o => { if (o.isBone && /^Bip02/.test(o.name)) o.name = 'Bip01' + o.name.slice(5); });
    // Waffen der Polizei-Modelle bleiben im Schrank
    root.traverse(m => { if (m.isMesh && /pistol|shotgun|machinegun/i.test(m.material?.name || '')) m.visible = false; });
    const bones = {}; root.traverse(o => { if (o.isBone) bones[o.name] = o; });
    const mixer = new THREE.AnimationMixer(root), actions = {};
    const kid = /Child/.test(name) ? kidClips(g, clips, bones.Bip01) : null;
    for (const [k, c] of Object.entries(kid || clips)) actions[k] = mixer.clipAction(c);
    const sn = sneakClip(g, clips); if (sn) actions.sneak = mixer.clipAction(sn);
    holder.add(root); holder.updateMatrixWorld(true);
    return { root, bones, mixer, actions, gender: g, name };
  }
  // Spielfigur: Outfit (Körper, Kleidung, Skelett) + Kopf und Haare von Mara/Leon
  const KEEP_FROM_ID = /_(head|opacity)$/;
  // Anteil jedes Eckpunkts an Unterteil (Becken, Ober-/Unterschenkel) und Schuhen (Fuß, Zehen) aus den Hautgewichten
  // (bei Stiefeln gehören die Unterschenkel zu den Schuhen)
  const PART_B = /^Bip01_(Pelvis|[LR]_Thigh)/, PART_C = /^Bip01_[LR]_Calf/, PART_S = /^Bip01_[LR]_(Foot|Toe)/;
  function partShares(m) {   // je Eckpunkt: Anteil Becken/Oberschenkel, Unterschenkel, Fuß
    const g = m.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, bones = m.skeleton.bones, n = g.attributes.position.count;
    const cls = bones.map(b => PART_B.test(b.name) ? 1 : PART_C.test(b.name) ? 2 : PART_S.test(b.name) ? 3 : 0), vb = new Float32Array(n), vc = new Float32Array(n), vf = new Float32Array(n);
    for (let i = 0; i < n; i++) for (let q = 0; q < 4; q++) { const w = sw.getComponent(i, q); if (!w) continue; const k = cls[si.getComponent(i, q)]; if (k === 1) vb[i] += w; else if (k === 2) vc[i] += w; else if (k === 3) vf[i] += w; }
    return [vb, vc, vf];
  }
  // Neues Netz mit denselben Eckpunkten, aber nur den Dreiecken, für die keep(Unterteil-Anteil, Schuh-Anteil) gilt
  // keep(T) mit T = { b: Becken+Oberschenkel, c: Unterschenkel, f: Fuß, y0, y1: tiefster/höchster Punkt in der Ruhepose }
  const _T = { b: 0, c: 0, f: 0, y0: 0, y1: 0, ym: 0, skin: () => false };
  // Hautfarbe an der Dreiecksmitte (Lab): hell, rötlich-gelb. Stiefel, Jeans und Stoffe fallen raus.
  function triLab(map, uv, a, b, c) {
    if (!map || !uv) return null;
    const col = sampleTex(map, (uv.getX(a) + uv.getX(b) + uv.getX(c)) / 3, (uv.getY(a) + uv.getY(b) + uv.getY(c)) / 3, 256, true);
    return col ? rgbToLab(col) : null;
  }
  const labSkin = L => !!L && L[0] > 35 && L[1] > 8 && L[2] > 8 && L[2] < 42;
  // Ruhepose-Position der Eckpunkte im Modellraum. Die Netze sind quantisiert, die Rückrechnung steckt in den
  // Bind-Matrizen der Knochen (glTF ignoriert die Knotentransformation bei Skin-Netzen), also wie beim Skinning
  // rechnen: Knochen(Welt, Ruhepose) * Inverse * bindMatrix * v, mit dem stärksten Knochen je Eckpunkt.
  function restPos(m, rootInv) {
    const g = m.geometry, pos = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, n = pos.count;
    const bones = m.skeleton.bones, inv = m.skeleton.boneInverses, mats = bones.map((b, k) => new Matrix4().multiplyMatrices(rootInv, b.matrixWorld).multiply(inv[k]).multiply(m.bindMatrix));
    const out = new Float32Array(n * 3), v = new Vector3();
    for (let i = 0; i < n; i++) {
      let bk = 0, bw = -1;
      for (let q = 0; q < 4; q++) { const w = sw.getComponent(i, q); if (w > bw) { bw = w; bk = si.getComponent(i, q); } }
      v.fromBufferAttribute(pos, i).applyMatrix4(mats[bk]); out[i * 3] = v.x; out[i * 3 + 1] = v.y; out[i * 3 + 2] = v.z;
    }
    return out;
  }
  // Alle Dreiecke eines Netzes durchgehen: fn(T, a, b, c, RP) mit Knochenanteilen, Höhen in der Ruhepose und Hauttest
  function scanTris(m, mm, fn) {
    const g = m.geometry, idx = g.index, tri = idx ? idx.count : g.attributes.position.count, at = t => idx ? idx.getX(t) : t;
    const [vb, vc, vf] = partShares(m), uv = g.attributes.uv, map = m.material.map, RP = restPos(m, mm);
    for (let t = 0; t + 2 < tri; t += 3) {
      const a = at(t), b = at(t + 1), c = at(t + 2), ya = RP[a * 3 + 1], yb = RP[b * 3 + 1], yc = RP[c * 3 + 1];
      _T.b = (vb[a] + vb[b] + vb[c]) / 3; _T.c = (vc[a] + vc[b] + vc[c]) / 3; _T.f = (vf[a] + vf[b] + vf[c]) / 3; _T.y0 = Math.min(ya, yb, yc); _T.y1 = Math.max(ya, yb, yc); _T.ym = (ya + yb + yc) / 3;
      let lab; _T.lab = () => lab === undefined ? (lab = triLab(map, uv, a, b, c)) : lab; _T.skin = () => labSkin(_T.lab());
      fn(_T, a, b, c, RP);
    }
  }
  // Kleidungsfarben eines Outfits: Hose/Rock (Oberschenkel) und Oberteil (Bauch), jeweils Median in Lab, ohne Haut
  const GARM = new Map();
  function garmentLab(list, key) {
    if (key && GARM.has(key)) return GARM.get(key);
    const P = [], P2 = [], Tp = [], Sh = [];
    for (const [m, mm] of list) scanTris(m, mm, T => {
      if (T.skin() || !T.lab()) return;
      if (T.f >= 0.6 && T.ym < 0.14) { Sh.push(T.lab().slice()); return; }
      if (T.f > 0.1) return;
      const sh = T.b + T.c + T.f;
      if (sh >= 0.9 && T.ym > 0.55 && T.ym < 0.85) P.push(T.lab().slice());
      else if (sh >= 0.8 && T.ym >= 0.85 && T.ym < 0.95) P2.push(T.lab().slice());
      else if (sh < 0.05 && T.ym > 1.0 && T.ym < 1.3) Tp.push(T.lab().slice());
    });
    const med = L => { if (L.length < 6) return null; return [0, 1, 2].map(k => { const v = L.map(x => x[k]).sort((a, b) => a - b); return v[v.length >> 1]; }); };
    const r = { pants: med(P.length >= 6 ? P : P2), top: med(Tp), shoes: med(Sh) };
    if (key) GARM.set(key, r); return r;
  }
  const labDist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  function cutGeometry(m, keep, noBlue, mm, paint) {
    const g = m.geometry, out = [], uv = g.attributes.uv, map = m.material.map;
    // Farbfilter: blaue Flächen (Jeanssaum über dem Schuh) weglassen
    const blue = (a, b, c) => { if (!noBlue || !uv || !map) return false; const col = sampleTex(map, (uv.getX(a) + uv.getX(b) + uv.getX(c)) / 3, (uv.getY(a) + uv.getY(b) + uv.getY(c)) / 3, 256, true); return !!col && col[2] > col[0] * 1.2 && col[2] > 0.03; };
    let PA = null;   // umfärben: je Eckpunkt Ziel-Lab + Gewicht (Hemdsaum des Unterteil-Spenders -> Hosenfarbe)
    scanTris(m, mm, (T, a, b, c) => {
      if (!keep(T) || blue(a, b, c)) return; out.push(a, b, c);
      const d = paint && paint(T); if (!d) return;
      PA = PA || new Float32Array(g.attributes.position.count * 4);
      for (const v of [a, b, c]) { PA[v * 4] = d[0]; PA[v * 4 + 1] = d[1]; PA[v * 4 + 2] = d[2]; PA[v * 4 + 3] = 1; }
    });
    const ng = new THREE.BufferGeometry(); for (const k in g.attributes) ng.setAttribute(k, g.attributes[k]);
    if (PA) ng.setAttribute('rcPaint', new THREE.BufferAttribute(PA, 4));
    ng.setIndex(g.attributes.position.count > 65535 ? new THREE.Uint32BufferAttribute(out, 1) : new THREE.Uint16BufferAttribute(out, 1));
    ng.userData.cut = true; return ng;
  }
  // Beine eines Outfits vermessen: Hautanteil am Unterschenkel und am Knie, Schaftkante (unterste Haut am Unterschenkel)
  // und Beinbreite in Wadenhöhe. Ergebnis: nackte Beine, Rock mit Stiefeln (boots) oder lange Hose (covered).
  const PROF = new Map();
  function legProfile(list, key) {
    if (key && PROF.has(key)) return PROF.get(key);
    let lowN = 0, lowS = 0, kneeN = 0, kneeS = 0, top = 1, x0 = 1, x1 = -1; const cloth = [];
    const bins = Array.from({ length: 60 }, () => [0, 0, 0, 0]);   // Hautfarbe (Lab) je Zentimeter Höhe 0,15 bis 0,75 m
    for (const [m, mm] of list) scanTris(m, mm, (T, a, b, c, RP) => {
      if (T.b + T.c >= 0.5 && T.ym > 0.15 && T.ym < 0.75 && T.skin()) { const q = bins[Math.floor((T.ym - 0.15) * 100)], L = T.lab(); q[0] += L[0]; q[1] += L[1]; q[2] += L[2]; q[3]++; }
      if (T.c >= 0.5 && T.ym > 0.2 && T.ym < 0.36) { lowN++; if (T.skin()) lowS++; }
      if (T.b + T.c >= 0.5 && T.ym > 0.47 && T.ym < 0.58) { kneeN++; if (T.skin()) kneeS++; }
      if (T.c + T.f >= 0.5 && T.ym > 0.15 && T.ym < 0.6 && T.ym < top && T.skin()) top = T.ym;
      if (T.b + T.c >= 0.5 && T.ym > 0.2 && T.ym < 0.95 && !T.skin()) cloth.push(T.ym);   // Stoff am Bein: daraus der Saum über nackter Haut
      if (T.c + T.f >= 0.5 && T.ym > 0.27 && T.ym < 0.31) { const x = (RP[a * 3] + RP[b * 3] + RP[c * 3]) / 3; if (x > 0) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); } }
    });
    const low = lowN ? lowS / lowN : 1, knee = kneeN ? kneeS / kneeN : 1;
    const labAt = (y0, y1) => { const t = [0, 0, 0, 0]; for (let i = Math.max(0, Math.floor((y0 - 0.15) * 100)); i < Math.min(60, Math.ceil((y1 - 0.15) * 100)); i++) for (let k = 0; k < 4; k++) t[k] += bins[i][k]; return t[3] > 3 ? [t[0] / t[3], t[1] / t[3], t[2] / t[3]] : null; };
    // Saum: unterste Stoffkante über der nackten Wade (Rock, Kleid, Shorts) – darunter ist Haut zu sehen
    const above = top < 1 ? top + 0.02 : 0.2; let hem = null; for (const y of cloth) if (y > above && (hem === null || y < hem)) hem = y;
    const r = { labAt, low, knee, hem, top: top < 1 ? top : null, width: x1 > x0 ? x1 - x0 : 0, bare: low > 0.7, boots: low < 0.3 && top < 1 && top > 0.25, covered: low < 0.3 && !(top < 1 && top > 0.25) };
    if (key) PROF.set(key, r); return r;
  }
  const LEG_DONOR = { f: 'party', m: 'strand' };   // Outfit mit nackten Unterschenkeln (Haut unter abgenommenen Stiefeln)
  // Teile aus anderen Outfits ansetzen. Übergangszonen (Taille, Knöchel) gehören beiden Teilen, damit keine Ritze bleibt;
  // die angesetzten Teile liegen in der Tiefe minimal dahinter, damit das Oberteil über dem Hosenbund bleibt.
  async function mixParts(P, o, parts) {
    const takeB = parts.bottom !== parts.look, takeS = parts.shoes !== parts.look;
    if (!takeB && !takeS) return [];
    const isBody = m => m.isSkinnedMesh && !m.userData.ident && !m.userData.part && /_body$/.test(m.material.name);
    let parent = null; const base = [];
    P.root.traverse(m => { if (isBody(m)) { base.push(m); if (!parent) parent = m.parent; } });
    P.root.updateMatrixWorld(true); const rootInv = new Matrix4().copy(P.root.matrixWorld).invert();
    const modelList = async lk => {
      const G = await loadModel(outfitModel(o.body, lk)); G.scene.updateMatrixWorld(true);
      const sInv = new Matrix4().copy(G.scene.matrixWorld).invert(), list = [];
      G.scene.traverse(m => { if (m.isSkinnedMesh && /_body$/.test(m.material.name)) list.push([m, sInv]); });
      return list;
    };
    const profile = async lk => legProfile(lk === parts.look ? base.map(m => [m, rootInv]) : await modelList(lk), o.body + ':' + lk);
    // Wer liefert die Beine über den Schuhen, und wie sehen sie aus?
    const lower = takeB ? parts.bottom : parts.look, PL = takeS ? await profile(lower) : null;
    let mode = takeS ? (parts.boots ? 'tuck' : 'low') : 'none', BT = 0;
    if (parts.boots && takeS) {
      // Stiefel: Schaftkante dort, wo am Unterschenkel des Stiefelmodells die Haut beginnt. Weite Hose: Stiefel darunter.
      const PS = await profile(parts.shoes); BT = Math.min(0.5, Math.max(0.3, PS.top || (parts.style && parts.style.top) || 0.43));
      if (PL.covered && PL.width > PS.width + 0.012) mode = 'over';
    }
    // Trägt das Unterteil selbst Stiefel (Rock und Stiefel), kommt der Unterschenkel darunter als Haut vom Spender-Outfit
    let fillTop = 0, donor = null, fillHem = 0;
    // Auch bei nackten Beinen (Rock, Shorts) mit Schuhen von einem Outfit mit nackten Beinen (Pumps, Sandaletten): Beine samt
    // Knöchel von dort bis unter den Saum – sonst blieben Sockenrand oder Riemchen des alten Schuhs am Knöchel stehen
    const PSh = takeS ? await profile(parts.shoes) : null;
    // (ragt der eigene Strumpf nur ein Stück über die neuen Stiefel, bleibt er stehen: das sieht aus wie Socken im Schaft)
    if (takeS && ((PL.boots && PL.top && (mode !== 'tuck' || PL.top > BT + 0.06)) || (mode === 'low' && PL.bare && PSh.bare && PL.top && PL.hem))) {
      // Spender: der Schuh-Spender selbst, wenn seine nackten Beine mindestens bis zum Saum reichen, sonst das Ausgeh-Outfit
      // (Minirock: Beine bis weit hoch). Reicht auch das nicht, keine Füllung (sonst sähe man dessen Rocksaum unter dem Kleid).
      const reach = Q => !PL.hem || (Q.hem || 1) >= PL.hem - 0.01;
      let d = null, PD = null;
      for (const c of [mode !== 'tuck' && PSh.bare && parts.shoes !== lower ? parts.shoes : null, LEG_DONOR[o.body || 'f']]) {
        if (!c || c === lower) continue; const Q = await profile(c); if (Q.bare && reach(Q)) { d = c; PD = Q; break; }
      }
      if (PD && PD.bare) {
        // Nackte Beine vom Spender bis unter den Saum (Rock/Kleid): die Naht liegt dann unter dem Stoff statt quer über
        // der Wade (dort zeichneten die gezackten Dreieckskanten beider Netze helle und dunkle Striche)
        const hem = PL.hem && PL.hem > PL.top + 0.04 && PL.hem < 0.75 ? PL.hem : null;
        donor = d; fillHem = hem || 0; fillTop = hem ? Math.min(hem + 0.06, (PD.hem || 1) - 0.01) : PL.top + 0.02;   // etwas über die tiefste Saumstelle: seitlich sitzt der Saum höher
        // Hautton der angesetzten Beine an die eigene Haut zwischen Stiefelrand und Saum angleichen (gleiche Höhe beim Spender)
        const y0 = PL.top + 0.005, y1 = hem ? hem - 0.004 : PL.top + 0.08, src = PD.labAt(y0, y1), tgt = PL.labAt(y0, y1);
        if (src && tgt) P.skinMatch = { lk: d, src, tgt, base: parts.look === lower ? null : lower };
      }
    }
    // Stiefelschaft: alles Nicht-Haut am Unterschenkel bis etwas über der tiefsten Stelle der (schrägen) Schaftkante
    const shoeR = mode === 'tuck' ? T => (T.f >= 0.3 || T.c >= 0.3) && T.y1 < BT + 0.05 && !(T.ym > 0.15 && T.skin()) && (T.ym < BT || (T.lab() && T.lab()[0] < 30))
      : mode === 'over' ? T => (T.f >= 0.3 || T.c >= 0.3) && T.y1 < 0.14 && !T.skin()   // Stiefel unter weiter Hose: Schaft bis knapp über den Saum
      : T => T.f >= 0.3 && T.y0 < 0.09;
    // Haut im Schaft etwas tiefer stehen lassen, damit man von oben keine Schnittkante sieht (der Schaft ist weiter als das Bein)
    const cutAt = BT + (PL && !PL.covered ? -0.03 : 0.01);
    const legs = T => T.b + T.c + T.f >= 0.6;
    const gone = T => (mode === 'tuck' ? T.f >= 0.5 || (legs(T) && T.ym < cutAt) : T.f >= 0.5 && T.y1 < 0.11) || (fillTop > 0 && legs(T) && T.ym < fillTop && !(fillHem && T.ym >= fillHem - 0.004 && !T.skin()));   // Rocksaum selbst bleibt
    const baseKeep = takeB ? (takeS ? T => !legs(T) : T => !legs(T) || (T.f >= 0.5 && T.y1 < 0.11)) : T => !gone(T);
    for (const m of base) m.geometry = cutGeometry(m, baseKeep, false, rootInv);
    const jobs = [];
    if (takeB) {
      if (parts.shoes === parts.bottom) jobs.push([parts.bottom, T => T.b + T.c + T.f >= 0.3]);
      else if (takeS) jobs.push([parts.bottom, T => T.b + T.c + T.f >= 0.3 && !gone(T) && !(mode === 'tuck' && T.ym < BT - 0.015) && !(T.f >= 0.5 && T.skin())]);
      else jobs.push([parts.bottom, T => T.b + T.c >= 0.3 && T.f < 0.6 && !(T.f >= 0.5 && T.y1 < 0.11)]);
    }
    if (takeS && parts.shoes !== parts.bottom) {
      // Schuhe von einem Outfit mit langer Hose zu nackten Beinen: dessen Hosensaum hängt am Fuß mit dran – weglassen
      // (Stoff in Hosenfarbe, der über den Schuh hinaus nach oben reicht)
      const GS = mode === 'low' && PSh.covered && !PL.covered ? garmentLab(await modelList(parts.shoes), o.body + ':' + parts.shoes) : null;
      const hemOff = GS ? T => T.skin() || !(T.c >= 0.15 && T.y0 > 0.03) : null;   // an der Wade mitgewichteter Stoff überm Schuh: Hosensaum, nicht Schuh
      jobs.push([parts.shoes, hemOff ? T => shoeR(T) && hemOff(T) : shoeR, parts.style && parts.style.noBlue]);
    }
    if (donor) {
      const lo = mode === 'tuck' ? BT - 0.015 : -1;
      // Beine vom Spender: nur Haut am Knöchel (Riemchen der Spender-Sandalen nicht), außer der Spender liefert auch die Schuhe
      jobs.push([donor, T => T.b + T.c + T.f >= 0.5 && T.ym < fillTop + 0.012 && T.ym > lo && !(mode !== 'tuck' && T.f >= 0.3 && T.y0 < 0.09) && (donor === parts.shoes || !(T.ym < 0.2 && !T.skin()))]);
    }
    // Hemdsaum/Shirt des Unterteil-Spenders, der unter dem neuen Oberteil hervorschaut, in Hosenfarbe umfärben
    // (Löcher entstünden beim Weglassen: unter dem Saum gibt es keine Hose im Netz)
    let paintB = null;
    if (takeB) {
      const GL = garmentLab(await modelList(parts.bottom), o.body + ':' + parts.bottom);
      if (GL.pants) {
        const P = GL.pants, dl = !!GL.top;
        paintB = T => {
          if (T.ym < 0.78 || T.f > 0.3 || T.skin()) return null; const L = T.lab(); if (!L) return null;
          const dp = labDist(L, P), dt = GL.top ? labDist(L, GL.top) : 1e9;
          // Stoff des Spender-Oberteils oder Zierstreifen: auf Hosenfarbe ziehen (Helligkeitsverlauf bleibt zum Teil, Falten sichtbar)
          return (dl && dt < dp && dp > 14) || dp > 30 ? P : null;
        };
      }
    }
    const used = [];
    for (const [lk, keep, nb] of jobs) {
      const name = outfitModel(o.body, lk); used.push(name);
      for (const [m, sInv] of await modelList(lk)) {
        const c = new THREE.SkinnedMesh(cutGeometry(m, keep, nb, sInv, lk === parts.bottom && lk !== parts.shoes ? paintB : lk === parts.bottom ? paintB : null), m.material.clone());
        c.material.polygonOffset = true; c.material.polygonOffsetFactor = 1; c.material.polygonOffsetUnits = 2;
        c.name = m.name + '_' + lk; c.userData.part = lk; c.userData.ownMat = true; baseMat.set(c, m.material);
        c.position.copy(m.position); c.quaternion.copy(m.quaternion); c.scale.copy(m.scale);
        c.bind(new THREE.Skeleton(m.skeleton.bones.map(b => P.bones[b.name] || b), m.skeleton.boneInverses), m.bindMatrix);
        c.castShadow = c.receiveShadow = true; c.frustumCulled = false;
        (parent || P.root).add(c);
      }
    }
    return used;
  }
  // Absätze: Fuß um den Knöchel strecken (Zehen nach unten), Zehen wieder flach, Figur um 'lift' anheben, Absatz unter die Ferse.
  // Gerechnet im Modellraum (Zehen nach +z, Boden y = 0); animateAvatar wendet Streckung und Anhebung in jedem Bild an.
  function attachHeels(P, st) {
    const B = P.bones; P.root.updateMatrixWorld(true);
    const inv = new Matrix4().copy(P.root.matrixWorld).invert(), R = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), st.ang);
    const mat = new THREE.MeshPhysicalMaterial({ color: st.col, roughness: 0.5, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.4 });
    let lift = 0; const feet = [];
    const capMat = new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 1, metalness: 0 });   // Oberkante steckt im Schuh: matt, damit kein heller Rand aufblitzt
    for (const sd of ['L', 'R']) {
      const foot = B[`Bip01_${sd}_Foot`], toe = B[`Bip01_${sd}_Toe0`]; if (!foot || !toe) return null;
      const A = foot.getWorldPosition(new Vector3()).applyMatrix4(inv), T = toe.getWorldPosition(new Vector3()).applyMatrix4(inv);
      const T2 = T.clone().sub(A).applyQuaternion(R).add(A); lift = Math.max(lift, T.y - T2.y);
      feet.push({ foot, A });
    }
    // Ferse aus dem Schuhnetz: hinterster Punkt der Sohle je Seite (Ruhepose, Modellraum), Absatz knapp davor
    const back = { L: null, R: null }, shoes = [];
    const v = new Vector3();
    P.root.traverse(m => {
      if (!m.isSkinnedMesh || m.userData.ident || !/_body$/.test(m.material.name)) return;
      const g = m.geometry, pos = g.attributes.position, [, , vf] = partShares(m), used = new Uint8Array(pos.count);
      const RP = restPos(m, inv);   // Netz -> Modellraum (Ruhepose)
      const ix = g.index; if (ix) for (let k = 0; k < ix.count; k++) used[ix.getX(k)] = 1; else used.fill(1);
      for (let i = 0; i < pos.count; i++) {
        if (!used[i] || vf[i] < 0.6) continue;
        v.set(RP[i * 3], RP[i * 3 + 1], RP[i * 3 + 2]); if (v.y > 0.05) continue;
        const sd = v.x > 0 ? 'L' : 'R';
        if (!back[sd] || v.z < back[sd].z) back[sd] = { x: v.x, z: v.z };
      }
      shoes.push([m, RP, vf, used]);
    });
    // Farbe des Absatzes = Farbe des Schuhs an der Ferse (aus der Textur), damit er nicht wie ein Fremdkörper aussieht
    { const sum = [0, 0, 0]; let n = 0;
      for (const [m, RP, vf, used] of shoes) {
        const uv = m.geometry.attributes.uv, map = m.material.map; if (!uv || !map) continue;
        for (let i = 0; i < vf.length; i++) {
          if (!used[i] || vf[i] < 0.6 || RP[i * 3 + 1] > 0.06) continue;
          const bk = back[RP[i * 3] > 0 ? 'L' : 'R']; if (!bk || RP[i * 3 + 2] > bk.z + 0.035) continue;
          const c = sampleTex(map, uv.getX(i), uv.getY(i), 256, true); if (!c) continue;
          sum[0] += c[0]; sum[1] += c[1]; sum[2] += c[2]; n++;
        }
      }
      if (n > 4) mat.color.setRGB(sum[0] / n * 0.9, sum[1] / n * 0.9, sum[2] / n * 0.9);
    }
    // Der Schuh hat selbst einen kleinen Blockabsatz. Nach dem Strecken stünde er schräg nach hinten unter der Ferse heraus
    // (zweiteiliger Absatz mit hellem Rand). Darum fliegt er raus, und der neue Absatz sitzt genau an seiner Stelle.
    const blk = { L: { n: 0, x: 0, z: 0, ty: 0, tn: 0, pts: [] }, R: { n: 0, x: 0, z: 0, ty: 0, tn: 0, pts: [] } };
    const blkSide = (RP, vf, i) => { if (vf[i] < 0.5) return null; const x = RP[i * 3], sd = x > 0 ? 'L' : 'R', bk = back[sd]; return bk && RP[i * 3 + 1] < 0.03 && RP[i * 3 + 2] < bk.z + 0.045 ? sd : null; };
    const FLAT = 0.016;   // neue Unterkante der Ferse (Ruhepose, Modellraum)
    for (const [m, RP, vf, used] of shoes) {
      const g = m.geometry, pos = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
      const bones = m.skeleton.bones, binv = m.skeleton.boneInverses, mats = new Map(); let np = null;
      for (let i = 0; i < pos.count; i++) {
        if (!used[i]) continue; const sa = blkSide(RP, vf, i), y = RP[i * 3 + 1]; if (!sa || y >= FLAT) continue;
        const B2 = blk[sa]; B2.pts.push(RP[i * 3], RP[i * 3 + 2]); B2.n++; B2.x += RP[i * 3]; B2.z += RP[i * 3 + 2]; (B2.ring || (B2.ring = [])).push([m, i]);
        // Eckpunkt in der Ruhepose auf FLAT anheben und zurück in den Netzraum (über den Knochen mit dem größten Gewicht)
        let bk2 = 0, bw = -1; for (let q = 0; q < 4; q++) { const w = sw.getComponent(i, q); if (w > bw) { bw = w; bk2 = si.getComponent(i, q); } }
        let Mi = mats.get(bk2); if (!Mi) { Mi = new Matrix4().multiplyMatrices(inv, bones[bk2].matrixWorld).multiply(binv[bk2]).multiply(m.bindMatrix).invert(); mats.set(bk2, Mi); }
        if (!np) np = pos.clone();
        v.set(RP[i * 3], FLAT, RP[i * 3 + 2]).applyMatrix4(Mi); np.setXYZ(i, v.x, v.y, v.z); RP[i * 3 + 1] = FLAT;
      }
      if (!np) continue;
      const ng = new THREE.BufferGeometry(); for (const k in g.attributes) ng.setAttribute(k, k === 'position' ? np : g.attributes[k]);
      if (g.index) ng.setIndex(g.index); for (const gr of g.groups) ng.addGroup(gr.start, gr.count, gr.materialIndex); ng.computeVertexNormals();
      ng.userData.cut = true; if (g.userData.cut) g.dispose();
      m.geometry = ng;
    }
    const out = [];
    for (const { foot, A } of feet) {
      const sd = A.x > 0 ? 'L' : 'R', bk = back[sd], K = blk[sd];
      let hx = bk ? bk.x * 0.5 + A.x * 0.5 : A.x, hz = bk ? bk.z + 0.024 : A.z - 0.028, hy = FLAT, rTop = 0.0105;
      if (K.n >= 3) { hx = K.x / K.n; hz = Math.max(K.z / K.n, bk ? bk.z + 0.02 : -1e9); }   // Mitte der Fersenfläche, gut 2 cm vor der Hinterkante
      // Absatz folgt jedes Bild der echten (animierten) Ferse des Schuhs: hinterste Sohlenpunkte im Netz, senkrecht bis zum Boden
      // Ansatz = Ring, an dem der alte Blockabsatz an der Sohle saß (bleibt Teil des Schuhs und folgt der Animation)
      let track = (K.ring || []).filter((e, k, A) => k % Math.max(1, Math.floor(A.length / 16)) === 0);   // die flach gedrückten Fersen-Eckpunkte
      if (track.length < 3) {
        track = [];
        for (const [m, RP, vf, used] of shoes) for (let i = 0; i < vf.length && track.length < 14; i++) {
          if (!used[i] || vf[i] < 0.6) continue; const x = RP[i * 3], y = RP[i * 3 + 1], z = RP[i * 3 + 2];
          if ((x > 0 ? 'L' : 'R') !== sd || y > 0.03 || !bk || z < bk.z + 0.008 || z > bk.z + 0.04) continue; track.push([m, i]);
        }
      }
      if (!track.length) continue;
      // Lage wie bisher starr am Fuß (Richtung und Länge aus der gestreckten Ruhepose), nur der Ansatzpunkt folgt jedes Bild dem Schuhnetz
      const up = 0.004;
      const H = new Vector3(hx, hy, hz).sub(A).applyQuaternion(R).add(A), len = H.y + up + lift; if (len < 0.02) continue;
      // Stiletto-Form: oben breit am Schuh, schnell schlank, unten feine Spitze (Drehprofil statt Kegelstumpf)
      const r1 = Math.min(st.r[1], 0.0048), P0 = [[0, -len], [r1, -len], [r1 * 1.1, -len * 0.7], [r1 * 1.3, -len * 0.45], [rTop * 0.72, -len * 0.18], [rTop * 0.92, -len * 0.06], [rTop, 0], [0, 0.0005]];
      const geo = new THREE.LatheGeometry(P0.map(([r, y]) => new THREE.Vector2(r, y)), 18);
      const cap = new THREE.CylinderGeometry(st.r[1] * 1.15, st.r[1] * 1.15, 0.008, 10); cap.translate(0, -len + 0.004, 0);
      const grp = new THREE.Group(), spike = new THREE.Mesh(geo, mat), tip = new THREE.Mesh(cap, capMat); grp.add(spike, tip);
      spike.castShadow = tip.castShadow = true; spike.frustumCulled = tip.frustumCulled = false; spike.userData.heel = true;
      const Mf = new Matrix4().multiplyMatrices(inv, foot.matrixWorld);
      const Mp = new Matrix4().makeTranslation(A.x, A.y, A.z).multiply(new Matrix4().makeRotationFromQuaternion(R)).multiply(new Matrix4().makeTranslation(-A.x, -A.y, -A.z)).multiply(Mf);
      grp.matrixAutoUpdate = false; grp.matrix.copy(Mp.invert().multiply(new Matrix4().makeTranslation(H.x, H.y + up, H.z)));
      foot.add(grp);
      out.push({ sd, track, grp, foot, up });
    }
    const toes = feet.map(f => { const t = B[`Bip01_${f.A.x > 0 ? 'L' : 'R'}_Toe0`]; return t ? [t, t.quaternion.clone()] : null; }).filter(Boolean);
    return { ang: st.ang, lift, track: out, toes };
  }
  // je Bild: Absatz an die animierte Ferse hängen (Gruppe unter der Figur, Spitze am Boden)
  const _hv = new Vector3(), _hc = new Vector3();
  function placeHeels(av, H) {
    if (!H || !H.track) return;
    for (const F of H.track) {
      if (!F.track.length) continue;
      _hc.set(0, 0, 0); for (const [m, i] of F.track) { m.getVertexPosition(i, _hv); m.localToWorld(_hv); _hc.add(_hv); }
      _hc.multiplyScalar(1 / F.track.length);
      F.foot.worldToLocal(_hc).add(_hv.setFromMatrixColumn(F.grp.matrix, 1).multiplyScalar(F.up));   // Oberkante etwas über dem Ring (deckt die schräge Öffnung ab)
      F.grp.matrix.setPosition(_hc); F.grp.matrixWorldNeedsUpdate = true;   // Ansatz genau unter der sichtbaren Ferse
    }
  }

  async function character(o, holder) {
    const gender = o.body, hero = heroOf(o.who || gender), parts = partsOf(o), look = parts.look;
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
        c.castShadow = c.receiveShadow = true; c.frustumCulled = false; c.userData.ident = true; baseMat.set(c, c.material);
        if (/_head$/.test(c.material.name)) { c.material.side = THREE.DoubleSide; c.material.shadowSide = THREE.FrontSide; }   // dünne Teile (Ohrringe, Kragenrand) auch von hinten
        (parent || P.root).add(c);
      });
      neckFill(P, o); neckBridge(P, o);
    }
    const extra = await mixParts(P, o, parts);
    styleCharacter(P, o, hero);
    P.heel = parts.heel ? attachHeels(P, parts.heel) : null;
    // Kleidung beidseitig zeichnen: Säume und Kragen sind nach innen umgeschlagen, ihre Innenseite wäre sonst durchsichtig
    // (schmale Ritzen am Ausschnitt, Blick durch Ärmel und Hosenbeine)
    P.root.traverse(m => { if (m.isMesh && !m.userData.ident && /_body$/.test(m.material.name)) { if (!m.userData.ownMat) { m.material = m.material.clone(); m.userData.ownMat = true; } m.material.side = THREE.DoubleSide; m.material.shadowSide = THREE.FrontSide; } });
    // alles, was nur zu dieser Figur gehört, beim Abbau mit freigeben (Materialkopien, Streifen, Skelett-Texturen)
    P.root.traverse(m => { if (m.isMesh) for (const mt of (Array.isArray(m.material) ? m.material : [m.material])) if (mt !== baseMat.get(m)) mt.userData.inst = true; });
    holder.userData.models = [model, id, ...extra]; for (const n of holder.userData.models) useModel(n, 1);
    // Während der Shader im Hintergrund übersetzt werden, darf nichts freigegeben werden (der Browser fragt die Materialien
    // noch ab); wer die Figur in der Zeit schon wieder abbaut, wird hinterher erledigt
    holder.userData.compiling = true;
    await precompile(P.root);
    holder.userData.compiling = false;
    if (holder.userData.releaseLater) { holder.userData.releaseLater = false; releaseCharacter(holder); return P; }
    holder.visible = true;
    return P;
  }
  // Outfit-Modelle im Speicher halten, aber nicht unbegrenzt: wer im Kleiderschrank alles durchprobiert, hätte sonst jedes
  // Outfit samt 2K-Texturen im Grafikspeicher. Nicht benutzte Outfits werden nach den 6 zuletzt benutzten freigegeben.
  const modelUse = new Map(), modelLast = new Map();
  function useModel(name, d) {
    modelUse.set(name, (modelUse.get(name) || 0) + d); modelLast.set(name, performance.now());
    if (d >= 0) return;
    const idle = [...models.keys()].filter(n => /^o_/.test(n) && !(modelUse.get(n) > 0)).sort((a, b) => (modelLast.get(b) || 0) - (modelLast.get(a) || 0));
    for (const n of idle.slice(6)) {
      const pr = models.get(n); models.delete(n); modelUse.delete(n); modelLast.delete(n);
      pr.then(g => g.scene.traverse(o => {
        if (!o.isMesh) return; o.geometry.dispose();
        for (const mt of (Array.isArray(o.material) ? o.material : [o.material])) { for (const k in mt) if (mt[k] && mt[k].isTexture) mt[k].dispose(); mt.dispose(); }
      })).catch(() => { });
    }
  }
  function releaseCharacter(holder) {
    if (holder.userData.compiling) { holder.userData.releaseLater = true; return; }
    holder.traverse(o => {
      if (o.isSkinnedMesh && o.skeleton && !o.skeleton._freed) { o.skeleton.dispose(); o.skeleton._freed = true; }
      if (!o.isMesh) return;
      if (o.userData.neckBridge || o.userData.neckFill) o.geometry.dispose();
      else if (o.geometry && o.geometry.userData.cut) { for (const k in o.geometry.attributes) o.geometry.deleteAttribute(k); o.geometry.dispose(); }   // nur der eigene Index; Eckpunkte gehören dem Modell
      for (const mt of (Array.isArray(o.material) ? o.material : [o.material])) if (mt.userData.inst) mt.dispose();
    });
    const ms = holder.userData.models; if (ms) { holder.userData.models = null; for (const n of ms) useModel(n, -1); }
  }
  // Kopf einer anderen Figur auf fremdem Körper: Der Ausschnitt des Outfits passt zum ursprünglichen Kopf, nicht zum neuen.
  // Wo zwischen dem unteren Rand des neuen Kopfnetzes und dem Ausschnitt des Körpers Luft bleibt (durchsichtige Stellen an
  // Hals, Nacken und Dekolleté), spannt sich ein hautfarbener Streifen zwischen beiden Randschleifen. Er reicht ein Stück unter
  // beide Ränder, liegt in der Tiefe dahinter und hängt an denselben Knochen wie der Körper, bewegt sich also mit.
  // Randschleifen mehrerer Teilnetze desselben Modells (gleicher Netzraum): Punkte verschweißen, Kanten zählen, Ränder verketten.
  // Ergebnis: Schleifen aus [Netz, Eckpunkt]-Paaren
  function meshLoops(meshes) {
    const box = new THREE.Box3(); for (const m of meshes) { m.geometry.computeBoundingBox(); box.union(m.geometry.boundingBox); }
    const q = box.getSize(new Vector3()).length() * 2e-5 || 1e-6, key = new Map(), ref = [], edges = new Map(), opp = new Map();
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
        const third = weld[at(t + (e + 2) % 3)]; if (!opp.has(k)) opp.set(k, third);
      }
    }
    const nb = new Map(), add = (a, b) => { if (!nb.has(a)) nb.set(a, []); nb.get(a).push(b); };
    const inner = new Map();   // Randpunkt -> gegenüberliegender Punkt eines Randdreiecks (liegt auf dem Netz, nicht im Loch)
    for (const [k, c] of edges) if (c === 1) { const a = Math.floor(k / 1e7), b = k - a * 1e7; add(a, b); add(b, a); const o = opp.get(k); if (!inner.has(a)) inner.set(a, o); if (!inner.has(b)) inner.set(b, o); }
    const used = new Set(), loops = [];
    for (const s0 of nb.keys()) {
      if (used.has(s0)) continue;
      const loop = [s0]; used.add(s0); let prev = -1, cur = s0;
      for (;;) { const nx = (nb.get(cur) || []).find(v => v !== prev && !used.has(v)); if (nx === undefined) break; loop.push(nx); used.add(nx); prev = cur; cur = nx; }
      if (loop.length >= 8 && (nb.get(cur) || []).includes(s0)) loops.push(loop.map(w => ref[w].concat([ref[inner.get(w)]])));
    }
    return loops;
  }
  // Texturproben auf der CPU (verkleinerte Kopie je Bild und Größe; 3×3 gemittelt, durchsichtige Punkte zählen nicht)
  const _imgData = new WeakMap();
  function sampleImg(img, u, v, size) {
    if (!img || !(img.width > 0)) return null;
    let per = _imgData.get(img); if (!per) _imgData.set(img, per = {});
    let c = per[size];
    if (!c) {
      const cv = document.createElement('canvas'); cv.width = cv.height = size; const x = cv.getContext('2d', { willReadFrequently: true });
      try { x.drawImage(img, 0, 0, size, size); c = per[size] = x.getImageData(0, 0, size, size).data; } catch (e) { return null; }
    }
    u -= Math.floor(u); v -= Math.floor(v);
    const X = Math.round(u * (size - 1)), Y = Math.round(v * (size - 1)), rgb = [0, 0, 0]; let n = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const xx = Math.min(size - 1, Math.max(0, X + dx)), yy = Math.min(size - 1, Math.max(0, Y + dy)), k = (yy * size + xx) * 4;
      if (c[k + 3] < 128) continue; for (let j = 0; j < 3; j++) rgb[j] += c[k + j]; n++;
    }
    return n ? rgb.map(t => t / n / 255) : null;
  }
  // UV eines Eckpunkts so, wie der Shader die Textur liest (Texturmatrix aus dem glTF, flipY)
  function texUV(tex, u, v) {
    if (tex.matrixAutoUpdate) tex.updateMatrix();
    const e = tex.matrix.elements; let uu = e[0] * u + e[3] * v + e[6], vv = e[1] * u + e[4] * v + e[7];
    if (tex.flipY) vv = 1 - vv; return [uu - Math.floor(uu), vv - Math.floor(vv)];
  }
  const toLin = t => t <= 0.04045 ? t / 12.92 : Math.pow((t + 0.055) / 1.055, 2.4);
  function sampleTex(tex, u, v, size, srgb) {
    const [uu, vv] = texUV(tex, u, v), s = sampleImg(tex.image, uu, vv, size);
    return s && srgb ? s.map(toLin) : s;
  }
  function texSkin(mesh, vi) {
    const map = mesh.material && mesh.material.map, uv = mesh.geometry.attributes.uv;
    return map && uv ? sampleTex(map, uv.getX(vi), uv.getY(vi), 256, true) : null;
  }
  // lineares RGB <-> Lab, wie LAB_GLSL
  function rgbToLab(c) {
    const r = Math.max(0, c[0]), g = Math.max(0, c[1]), b = Math.max(0, c[2]);
    const x = [(0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047, 0.2126729 * r + 0.7151522 * g + 0.0721750 * b, (0.0193339 * r + 0.1191920 * g + 0.9503041 * b) / 1.08883];
    const f = x.map(t => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
    return [116 * f[1] - 16, 500 * (f[0] - f[1]), 200 * (f[1] - f[2])];
  }
  function labToRgb(l) {
    const fy = (l[0] + 16) / 116, f = [fy + l[1] / 500, fy, fy - l[2] / 200];
    const x = f.map(t => t > 0.206893 ? t * t * t : (t - 16 / 116) / 7.787); x[0] *= 0.95047; x[2] *= 1.08883;
    return [3.2404542 * x[0] - 1.5371385 * x[1] - 0.4985314 * x[2], -0.9692660 * x[0] + 1.8760108 * x[1] + 0.0415560 * x[2], 0.0556434 * x[0] - 0.2040259 * x[1] + 1.0572252 * x[2]].map(t => Math.max(0, t));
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
      const pts = l.map(([m, i]) => world(m, i)), ins = l.map(([m, i, r]) => r ? world(r[0], r[1]) : null); let wind = 0, cen = new Vector3();
      const ang = pts.map(p => { const d = p.clone().sub(c); return Math.atan2(d.dot(e2), d.dot(e1)); });
      for (let i = 0; i < pts.length; i++) { let d = ang[(i + 1) % pts.length] - ang[i]; d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI; wind += d; cen.add(pts[i]); }
      cen.divideScalar(pts.length);
      return { l, pts, ins, ang, wind, cen, dist: cen.distanceTo(c), h: cen.clone().sub(c).dot(up) };
    }).filter(r => Math.abs(r.wind) > 5.5 && r.dist < 0.6);
    const bRings = ringsOf(bodies), iRings = ringsOf(ids);
    P.root.userData.bridgeInfo = { b: bRings.map(r => [r.pts.length, +r.dist.toFixed(3), +r.h.toFixed(3), +r.wind.toFixed(2)]), i: iRings.map(r => [r.pts.length, +r.dist.toFixed(3), +r.h.toFixed(3), +r.wind.toFixed(2)]) };
    if (!bRings.length || !iRings.length) return;
    const bR = bRings.reduce((a, b) => a.dist <= b.dist ? a : b), iR = iRings.reduce((a, b) => a.h <= b.h ? a : b);
    if (iR.h > 0.02) return;      // unterer Kopfrand nicht gefunden: kein Streifen über dem Hals
    // Beide Schleifen in Umlaufrichtung ordnen und den Winkel um den Hals fortlaufend zählen (Kerben und Zipfel laufen dabei
    // ein Stück zurück, das ist gewollt: sie bekommen Fächer aus Dreiecken)
    const ordered = R => {
      const n = R.pts.length, ix = [...Array(n).keys()]; if (R.wind < 0) ix.reverse();
      const out = []; let phi = R.ang[ix[0]];
      for (let k = 0; k < n; k++) { if (k) { let d = R.ang[ix[k]] - R.ang[ix[k - 1]]; d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI; phi += d; } out.push({ p: R.pts[ix[k]], mv: R.l[ix[k]], inn: R.ins[ix[k]], phi }); }
      return out;
    };
    const Al = ordered(iR); let Bl = ordered(bR);
    { // B so drehen, dass es beim Winkel des ersten A-Punkts beginnt
      const a0 = Al[0].phi; let best = 0, bd = 1e9;
      Bl.forEach((q, k) => { let d = q.phi - a0; d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI; if (Math.abs(d) < bd) { bd = Math.abs(d); best = k; } });
      const rot = Bl.slice(best).concat(Bl.slice(0, best)); let phi = a0 + (() => { let d = rot[0].phi - a0; d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI; return d; })();
      Bl = rot.map((q, k) => { if (k) { let d = rot[k].phi - rot[k - 1].phi; d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI; phi += d; } return { p: q.p, mv: q.mv, inn: q.inn, phi }; });
    }
    const nA = Al.length, nB = Bl.length, endA = Al[0].phi + 2 * Math.PI, endB = Bl[0].phi + 2 * Math.PI;
    const phiA = i => i < nA ? Al[i].phi : endA, phiB = j => j < nB ? Bl[j].phi : endB;
    const bSk = body.skeleton, bIdx = new Map(bSk.bones.map((b, i) => [b.name, i]));
    const pos = [], si = [], sw = [], vcol = [], tmpI = new THREE.Vector4(), tmpW = new THREE.Vector4();
    const S = new Matrix4(), M = new Matrix4(), Mi = new Matrix4(), bindInv = body.bindMatrix.clone().invert();
    // Farbe am Körperrand genau so, wie der Körper-Shader sie zeichnet (Haut umgefärbt, Kleidung im gewählten Farbton)
    const rec = SKIN.outfits[o.body + ':' + o.look], me = SKIN.idents[o.who || o.body], hero = (HEROES[o.who || o.body] || {});
    const tint = (o.who || o.body) !== hero.g && rec && rec[7] && me, tone = TONES[+o.tone || 0] || 0;
    const maskImg = rec && rec[7] && skinMask().image, cell = rec ? rec[0] : 0;
    const bodyCol = (mesh, vi) => {     // [Farbe, ist Haut]
      const uv = mesh.geometry.attributes.uv, map = mesh.material.map; if (!uv || !map) return [null, false];
      const t = sampleTex(map, uv.getX(vi), uv.getY(vi), 256, true); if (!t) return [null, false];
      const [mu, mv] = texUV(map, uv.getX(vi), uv.getY(vi));
      const sk = maskImg ? (sampleImg(maskImg, (cell % SKIN.cols + mu) / SKIN.cols, (Math.floor(cell / SKIN.cols) + mv) / SKIN.rows, 2048) || [0])[0] : 0;
      return [bodyTint(t, tint ? sk : 0), sk > 0.5];
    };
    const bodyTint = (t, sk) => {
      if (!(tint || tone)) return t;
      const lab = rgbToLab(t); let cl = lab.slice();
      if (tone) { const h = tone * Math.PI / 180, c = Math.cos(h), sn = Math.sin(h), sat = 1.12; cl = [lab[0], (c * lab[1] - sn * lab[2]) * sat, (sn * lab[1] + c * lab[2]) * sat]; }
      let sl = lab;
      if (tint) { const lim = [[0.75, 1.35], [0.6, 1.6], [0.6, 1.6]]; sl = [0, 1, 2].map(i => (lab[i] - rec[1 + i]) * clamp(me.sd[i] / rec[4 + i], lim[i][0], lim[i][1]) + me.mu[i]); }
      return labToRgb([0, 1, 2].map(i => cl[i] + (sl[i] - cl[i]) * sk));
    };
    const vert = (X, isB, near) => {
      const [mesh, vi] = X.mv;
      // Kopfrand nach innen (unter den Kopf), Körperrand vom Loch weg (unter den Ausschnitt): überlappt, keine Ritze
      // (quer zur Randlinie, vom gegenüberliegenden Rand weg; die Randlinie selbst kommt aus den Nachbarpunkten)
      const p = X.p.clone(), r = p.clone().sub(c); r.addScaledVector(up, -r.dot(up)).normalize();
      // Richtung: zum gegenüberliegenden Punkt eines Randdreiecks, also auf dem eigenen Netz entlang (nicht in die Luft)
      const d = X.inn ? X.inn.clone().sub(p) : p.clone().sub(near); d.addScaledVector(X.t, -d.dot(X.t)); if (d.lengthSq() < 1e-10) d.copy(isB ? r : r.clone().negate());
      p.addScaledVector(d.normalize(), isB ? 0.009 : 0.007);
      if (isB) p.addScaledVector(X.p.clone().sub(near).normalize(), 0.005);   // Ecken: zusätzlich vom Hals weg, damit auch spitze Zipfel zugedeckt sind
      p.addScaledVector(r.clone().add(up).normalize(), -0.0025);   // etwas in den Körper hinein, damit er nirgends über Haut oder Stoff liegt
      tmpI.fromBufferAttribute(mesh.geometry.attributes.skinIndex, vi); tmpW.fromBufferAttribute(mesh.geometry.attributes.skinWeight, vi);
      const bi = [0, 0, 0, 0], bw = [0, 0, 0, 0];
      for (let q = 0; q < 4; q++) { const w = tmpW.getComponent(q); if (!w) continue; const bn = mesh.skeleton.bones[tmpI.getComponent(q)]; const ix = bn && bIdx.get(bn.name); if (ix === undefined) continue; bi[q] = ix; bw[q] = w; }
      const sum = bw[0] + bw[1] + bw[2] + bw[3]; if (!sum) return -1; for (let q = 0; q < 4; q++) bw[q] /= sum;
      // Weltpunkt in den Netzraum des Körpers zurückrechnen (Umkehrung der Skinning-Mischung im aktuellen Stand)
      S.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
      for (let q = 0; q < 4; q++) if (bw[q]) { M.multiplyMatrices(bSk.bones[bi[q]].matrixWorld, bSk.boneInverses[bi[q]]); for (let e = 0; e < 16; e++) S.elements[e] += M.elements[e] * bw[q]; }
      Mi.copy(S).invert(); p.applyMatrix4(Mi).applyMatrix4(bindInv);
      // Körperrand: Farbe des Körpers dort. Kopfrand: Haut des Kopfs, außer der Körper daneben ist Stoff (dann läuft der Stoff
      // bis an den Hals, wie ein Kragen; sonst entstünde ein Hautfleck mitten im T-Shirt)
      let col;
      if (isB) { const [cb, skin] = bodyCol(mesh, vi); col = cb; X.cloth = !skin && !!cb; }
      else { const nb = nearestQ(Bl, X.p); col = nb && nb.cloth ? nb.col : texSkin(mesh, vi); }
      X.col = col;
      pos.push(p.x, p.y, p.z); si.push(...bi); sw.push(...bw); vcol.push(...(col || [-1, -1, -1]));
      return pos.length / 3 - 1;
    };
    // nächster Punkt der jeweils anderen Schleife (im Raum) und Tangente der eigenen Randlinie
    const nearestQ = (L, p) => { let best = L[0], bd = 1e9; for (const q of L) { const d = q.p.distanceToSquared(p); if (d < bd) { bd = d; best = q; } } return best; };
    const nearest = (L, p) => nearestQ(L, p).p;
    for (const L of [Al, Bl]) L.forEach((q, k) => { q.t = L[(k + 1) % L.length].p.clone().sub(L[(k + L.length - 1) % L.length].p).normalize(); });
    const vB = Bl.map(q => vert(q, true, nearest(Al, q.p)));   // erst der Körperrand (Stoff oder Haut?)
    // einzelne „Haut“-Punkte zwischen Stoff sind Kragenkanten in der Textur: auch Stoff (sonst schräge Hautstreifen im Shirt)
    for (let pass = 0; pass < 2; pass++) Bl.forEach((q, k) => {
      if (q.cloth) return; const n = Bl.length, a = Bl[(k + n - 1) % n], b = Bl[(k + 1) % n], a2 = Bl[(k + n - 2) % n], b2 = Bl[(k + 2) % n];
      const src = (a.cloth && (b.cloth || b2.cloth)) ? a : (b.cloth && (a.cloth || a2.cloth)) ? b : null;
      if (src) { q.cloth = true; q.col = src.col; const o3 = vB[k] * 3; for (let j = 0; j < 3; j++) vcol[o3 + j] = src.col[j]; }
    });
    const vA = Al.map(q => vert(q, false, nearest(Bl, q.p)));
    P.root.userData.bridgeDbg = { A: Al.map(q => [q.phi, q.p.clone().sub(c).dot(up), q.p.clone().sub(c).addScaledVector(up, -q.p.clone().sub(c).dot(up)).length()]), B: Bl.map(q => [q.phi, q.p.clone().sub(c).dot(up), q.p.clone().sub(c).addScaledVector(up, -q.p.clone().sub(c).dot(up)).length()]) };
    if (vA.includes(-1) || vB.includes(-1)) return;
    // Zwei Schleifen verweben: jeweils auf der Seite weitergehen, deren nächster Punkt den kleineren Winkel hat
    const index = []; let i = 0, j = 0;
    while (i < nA || j < nB) {
      if (j >= nB || (i < nA && phiA(i + 1) <= phiB(j + 1))) { index.push(vA[i % nA], vB[j % nB], vA[(i + 1) % nA]); i++; }
      else { index.push(vA[i % nA], vB[j % nB], vB[(j + 1) % nB]); j++; }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
    geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); geo.setIndex(index); geo.computeVertexNormals();
    const col = new THREE.Color(me ? me.fp : '#c89f86').multiplyScalar(0.92);
    // fehlende Texturproben (Bild noch nicht da) mit dem Mittel der übrigen, sonst mit dem Hautton der Figur füllen
    const ok = []; for (let k = 0; k < vcol.length; k += 3) if (vcol[k] >= 0) ok.push(k);
    const avg = [0, 1, 2].map(q => ok.length ? ok.reduce((t, k) => t + vcol[k + q], 0) / ok.length : [col.r, col.g, col.b][q]);
    for (let k = 0; k < vcol.length; k += 3) if (vcol[k] < 0) { vcol[k] = avg[0]; vcol[k + 1] = avg[1]; vcol[k + 2] = avg[2]; }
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
  // Farben je Kleidungsstück (Oberteil, Unterteil, Schuhe): Ziel in Lab, die Falten und Muster des Stoffs bleiben erhalten
  const CLOTH_COLORS = [
    ['schwarz', '#1d1d20', ['Black', 'Schwarz']], ['anthrazit', '#3c3f44', ['Charcoal', 'Anthrazit']], ['grau', '#8b8e93', ['Grey', 'Grau']], ['weiss', '#eeeeea', ['White', 'Weiß']],
    ['beige', '#d4c09b', ['Beige', 'Beige']], ['braun', '#6a4630', ['Brown', 'Braun']], ['oliv', '#5f6136', ['Olive', 'Oliv']], ['gruen', '#2e7d48', ['Green', 'Grün']],
    ['tuerkis', '#2aa3a3', ['Teal', 'Türkis']], ['hellblau', '#8fc3e6', ['Light blue', 'Hellblau']], ['blau', '#2c5fc4', ['Blue', 'Blau']], ['navy', '#1d2a52', ['Navy', 'Marine']],
    ['violett', '#6d46b8', ['Purple', 'Violett']], ['pink', '#e0629e', ['Pink', 'Pink']], ['rot', '#c0262d', ['Red', 'Rot']], ['bordeaux', '#651a27', ['Burgundy', 'Bordeaux']],
    ['orange', '#ef7a2b', ['Orange', 'Orange']], ['gelb', '#e8c13a', ['Yellow', 'Gelb']]
  ];
  const clothLab = id => { const e = CLOTH_COLORS.find(c => c[0] === id); if (!e) return null; const c = new Color(e[1]); return rgbToLab([c.r, c.g, c.b]); };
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
  function bodyShader(mat, U, paint, col) {
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U);
      if (paint) sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 rcPaint; varying vec4 vRcPaint;\n').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRcPaint = rcPaint;');
      if (col) sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 rcReg; varying vec3 vRcReg;\n').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRcReg = rcReg;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + LAB_GLSL + 'uniform sampler2D rcMask; uniform vec4 rcRect; uniform vec3 rcSrc, rcTgt, rcScale; uniform float rcSkin, rcHue, rcSat;\n' + (paint ? 'varying vec4 vRcPaint;\n' : '')
        + (col ? 'varying vec3 vRcReg; uniform vec3 rcC0, rcC1, rcC2, rcM0, rcM1, rcM2, rcOn; uniform float rcHasMask;\n' : ''))
        .replace('#include <map_fragment>', `#include <map_fragment>
#ifdef USE_MAP
  {
    float sk = rcSkin * texture2D(rcMask, rcRect.xy + vMapUv * rcRect.zw).r;
    vec3 lab = rcLab(diffuseColor.rgb);${paint ? ' lab = mix(lab, vRcPaint.xyz + (lab - vRcPaint.xyz) * vec3(0.35, 0.12, 0.12), vRcPaint.w);' : ''}${col ? `
    {   // Farbe je Kleidungsstück; Haut bleibt (Hautmaske, sonst Farbtest)
      float mk = texture2D(rcMask, rcRect.xy + vMapUv * rcRect.zw).r;
      float skT = rcHasMask > 0.5 ? mk : step(35.0, lab.x) * step(8.0, lab.y) * step(8.0, lab.z) * step(lab.z, 42.0);
      vec3 w = vRcReg * rcOn * (1.0 - skT), k = vec3(0.8, 0.3, 0.3);
      vec3 t = lab;
      t = mix(t, rcC0 + (lab - rcM0) * k, w.x); t = mix(t, rcC1 + (lab - rcM1) * k, w.y); t = mix(t, rcC2 + (lab - rcM2) * k, w.z);
      lab = vec3(clamp(t.x, 0.0, 100.0), t.yz);
    }` : ''} vec3 cl = lab;
    if (rcHue != 0.0) { float c = cos(rcHue), s = sin(rcHue); cl.yz = mat2(c, s, -s, c) * cl.yz * rcSat; }
    vec3 sl = (lab - rcSrc) * rcScale + rcTgt;
    diffuseColor.rgb = rcRgb(mix(cl, sl, sk));
  }
#endif`);
    };
    mat.customProgramCacheKey = () => 'rc-body' + (paint ? '-paint' : '') + (col ? '-col' : '');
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
    const key = (o.who || o.body), me = SKIN.idents[key], tone = TONES[+o.tone || 0] || 0, cache = new Map();
    // Uniforms je Outfit (angesetzte Teile haben ihre eigene Hautmaske)
    const uniformsFor = lk => {
      if (cache.has(lk)) return cache.get(lk);
      const rec = SKIN.outfits[o.body + ':' + lk], tint = key !== hero.g && rec && rec[7] && me;
      // angesetzte Teile mit Haut (z. B. Beine unter abgenommenen Stiefeln) an die Haut des Oberteils angleichen
      const bl = partsOf(o).look, brec = SKIN.outfits[o.body + ':' + bl];
      const tgt = tint ? me : (lk !== bl && rec && rec[7] && brec && brec[7]) ? { mu: brec.slice(1, 4), sd: brec.slice(4, 7) } : null;
      const sm = P.skinMatch && P.skinMatch.lk === lk && rec && rec[7] ? P.skinMatch : null;
      if (!tgt && !tone && !sm) { cache.set(lk, null); return null; }
      const cell = rec ? rec[0] : 0, cw = 1 / SKIN.cols, ch = 1 / SKIN.rows;
      const U = {
        rcMask: { value: skinMask() }, rcRect: { value: new THREE.Vector4((cell % SKIN.cols) * cw, Math.floor(cell / SKIN.cols) * ch, cw, ch) },
        rcSkin: { value: rec && rec[7] ? 1 : 0 }, rcHue: { value: tone * Math.PI / 180 }, rcSat: { value: tone ? 1.12 : 1 },
        rcSrc: { value: new Vector3() }, rcTgt: { value: new Vector3() }, rcScale: { value: new Vector3(1, 1, 1) }
      };
      const lim = [[0.75, 1.35], [0.6, 1.6], [0.6, 1.6]];
      if (sm) {
        // Spender-Haut: Wadenfarbe des Spenders -> Oberschenkelfarbe des Unterteils, so wie dessen Haut selbst umgefärbt wird
        const bk = sm.base || bl, r2 = SKIN.outfits[o.body + ':' + bk], t2 = tint ? me : (bk !== bl && r2 && r2[7] && brec && brec[7]) ? { mu: brec.slice(1, 4), sd: brec.slice(4, 7) } : null;
        const sc = t2 && r2 ? [0, 1, 2].map(i => clamp(t2.sd[i] / r2[4 + i], lim[i][0], lim[i][1])) : [1, 1, 1];
        const out = t2 && r2 ? sm.tgt.map((v, i) => (v - r2[1 + i]) * sc[i] + t2.mu[i]) : sm.tgt;
        U.rcSrc.value.fromArray(sm.src); U.rcTgt.value.fromArray(out); U.rcScale.value.set(...sc); U.rcSkin.value = 1;
      } else if (tgt) {
        U.rcSrc.value.set(rec[1], rec[2], rec[3]); U.rcTgt.value.fromArray(tgt.mu);
        U.rcScale.value.set(...[0, 1, 2].map(i => clamp(tgt.sd[i] / rec[4 + i], lim[i][0], lim[i][1])));
      }
      cache.set(lk, U); return U;
    };
    // Farben je Kleidungsstück: Ziel-Lab je Bereich, Stoff-Mittelwert je Quell-Outfit, Bereich je Eckpunkt (rcReg)
    const COLS = [clothLab(o.cTop), clothLab(o.cBot), clothLab(o.cShoe)], anyCol = COLS.some(Boolean);
    const parts = partsOf(o), meshesOf = new Map();
    P.root.updateMatrixWorld(true); const rootInv = new Matrix4().copy(P.root.matrixWorld).invert();
    if (anyCol) P.root.traverse(m => { if (m.isSkinnedMesh && !m.userData.ident && /_body$/.test(m.material.name)) { const lk = m.userData.part || parts.look; if (!meshesOf.has(lk)) meshesOf.set(lk, []); meshesOf.get(lk).push([m, rootInv]); } });
    const GLs = new Map(), glOf = lk => GLs.get(lk) || (GLs.set(lk, garmentLab(meshesOf.get(lk) || [], null)), GLs.get(lk));
    const colU = (U, lk) => {
      const G = glOf(lk), means = [G.top, G.pants, G.shoes], rec = SKIN.outfits[o.body + ':' + lk];
      U.rcOn = { value: new Vector3(...COLS.map((c, i) => c && means[i] ? 1 : 0)) };
      for (let i = 0; i < 3; i++) { U['rcC' + i] = { value: new Vector3(...(COLS[i] || [0, 0, 0])) }; U['rcM' + i] = { value: new Vector3(...(means[i] || [0, 0, 0])) }; }
      U.rcHasMask = { value: rec && rec[7] ? 1 : 0 };
      if (rec && rec[7] && !U.rcRect.value.z) U.rcRect.value.set((rec[0] % SKIN.cols) / SKIN.cols, Math.floor(rec[0] / SKIN.cols) / SKIN.rows, 1 / SKIN.cols, 1 / SKIN.rows);
      return U;
    };
    // Bereich je Dreieck: Schuhe (Fuß), Unterteil (Becken/Beine), Oberteil; lange Oberteile (Kleid, Mantel) nach Stofffarbe
    const regionGeo = (m, lk) => {
      const G = glOf(lk), role = m.userData.part ? (lk === parts.shoes && lk !== parts.bottom ? 2 : 1) : 0;
      const PR = legProfile(meshesOf.get(lk) || [], null), shaft = PR.boots ? (PR.top || 0.45) + 0.02 : 0;   // Stiefelschaft bis hier
      const g0 = m.geometry, g = g0.userData.cut ? g0 : new THREE.BufferGeometry();
      if (g !== g0) { for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]); g.setIndex(g0.index); g.userData.cut = true; g.boundingSphere = g0.boundingSphere; }
      const R = new Float32Array(g0.attributes.position.count * 3);
      scanTris(m, rootInv, (T, a, b, c) => {
        let r; const L = !T.skin() && T.lab();
        if (role === 2) r = 2;
        else if (T.f >= 0.5) {   // Fuß: Schuh oder Hosensaum?
          if (role === 1 && lk !== parts.shoes) r = 1;   // angesetztes Unterteil: seine Schuhe sind schon abgeschnitten
          else if (shaft) r = 2;
          else if (T.y1 > 0.17) r = 1;
          else { const dp = L && G.pants ? labDist(L, G.pants) : 1e9, ds = L && G.shoes ? labDist(L, G.shoes) : 1e9; r = dp + 4 < ds || (Math.abs(dp - ds) < 6 && T.ym > 0.09) ? 1 : 2; }
        }
        else if (T.b + T.c >= 0.5) {
          if (shaft && T.c >= 0.4 && T.ym < shaft) r = 2;   // Stiefelschaft gehört zu den Schuhen
          else {
            r = 1;
            if (L && role === 0 && G.top && G.pants && labDist(L, G.top) + 6 < labDist(L, G.pants) && labDist(L, G.top) < 22) r = 0;   // langes Oberteil
          }
        } else r = role === 1 ? 1 : 0;
        for (const v of [a, b, c]) R[v * 3 + r] = 1;
      });
      g.setAttribute('rcReg', new THREE.BufferAttribute(R, 3)); m.geometry = g;
    };
    const neutralU = () => ({ rcMask: { value: skinMask() }, rcRect: { value: new THREE.Vector4(0, 0, 0, 0) }, rcSkin: { value: 0 }, rcHue: { value: 0 }, rcSat: { value: 1 }, rcSrc: { value: new Vector3() }, rcTgt: { value: new Vector3() }, rcScale: { value: new Vector3(1, 1, 1) } });
    P.root.traverse(m => {
      if (!m.isMesh || m.userData.ident || !/_body$/.test(m.material.name)) return;
      const paint = !!m.geometry.attributes.rcPaint, lk = m.userData.part || o.look;
      let U = uniformsFor(lk); if (!U && !paint && !anyCol) return;
      if (anyCol) { U = colU(Object.assign({}, U || neutralU()), lk); regionGeo(m, lk); }
      else if (!U) U = neutralU();
      const keep = m.material; m.material = m.material.clone(); bodyShader(m.material, U, paint, anyCol); m.userData.ownMat = true;
      if (m.userData.part && keep !== baseMat.get(m)) keep.dispose();
    });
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
    // Lage in Weltkoordinaten bauen und direkt an den Kopf hängen (attach ohne Eltern nimmt die Lage als Welt-Lage).
    // Früher erst unter root.parent: das stimmt nur, wenn dieser Knoten im Ursprung steht (bei MakeHuman-Figuren nicht)
    const place = (obj, off) => { obj.position.copy(mid).addScaledVector(side, off.x).addScaledVector(up, off.y).addScaledVector(fwd, off.z); obj.quaternion.copy(hq); obj.updateMatrix(); head.updateWorldMatrix(true, false); head.attach(obj); };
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
  return { OUTFITS, IDENT, HEROES, heroOf, HAIR, TONES, CLOTH_COLORS, SKIN, HAT, NPC, PART_DEF, SHOE_STYLES, placeHeels, partsOf, outfitEntry, outfitModel, fpColors, instance, character, releaseCharacter, attachAccessories, loadModel, loadAnims, genderOf, precompile };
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
