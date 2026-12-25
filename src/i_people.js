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
    idents: {f:{mu:[63.29,16.76,22.24],sd:[9.18,2.28,1.97],fp:"#c38d73",hairY:0.0176},m:{mu:[32.86,13.87,16.37],sd:[12.64,2.94,4.09],fp:"#694434",hairY:null},f2:{mu:[59.79,18.25,33.61],sd:[9.32,2.59,4.27],fp:"#bf8356",hairY:0.007},f3:{mu:[69.43,14.37,23.31],sd:[5.46,5.64,5.81],fp:"#d19f80",hairY:0.4285},m2:{mu:[57.63,17.22,20.97],sd:[7.39,2.55,2.7],fp:"#b37e67",hairY:0.0222},m3:{mu:[68.2,14.17,23.23],sd:[5.16,2.15,2.24],fp:"#cd9c7d",hairY:0.0064}} };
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
    f: ['Female_Adult_01', 'Female_Adult_02', 'Female_Adult_03', 'Female_Adult_05', 'Female_Adult_13', 'Female_Adult_04', 'Female_Adult_08', 'Female_Adult_15', 'Female_Adult_17', 'Sports_Female_02'],
    m: ['Male_Adult_01', 'Male_Adult_02', 'Male_Adult_05', 'Male_Adult_08', 'Male_Adult_11', 'Male_Adult_14', 'Male_Adult_16', 'Male_Adult_04', 'Male_Adult_07', 'Male_Adult_10', 'Male_Adult_13', 'Male_Adult_20', 'Business_Male_01']
  };
  const loader = new ADD.GLTFLoader(); loader.setMeshoptDecoder(ADD.MeshoptDecoder);
  // Auf der veröffentlichten Seite liegen die GLB-Dateien woanders (asset-urls.js), lokal in assets/people/
  const pUrl = f => (window.ASSET_URLS && window.ASSET_URLS[f]) || 'assets/people/' + f;
  const models = new Map(), anims = {};
  const loadModel = name => {
    if (!models.has(name)) models.set(name, loader.loadAsync(pUrl(name + '.glb')).then(g => {
      const hair = [];
      g.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; const ms = Array.isArray(o.material) ? o.material : [o.material]; for (const m of ms) { m.envMapIntensity = 0.7; if (m.map) m.map.anisotropy = 4; } if (/_opacity$/.test(o.material.name)) hair.push(o); } });
      // Haare in zwei Durchgängen: feste Strähnen (Alpha-Test) + weiche, halbdurchsichtige Spitzen darüber
      for (const o of hair) {
        const m = o.material; m.alphaTest = 0.55; m.transparent = false; m.depthWrite = true;
        const soft = m.clone(); soft.alphaTest = 0.03; soft.transparent = true; soft.depthWrite = false; soft.name = m.name;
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
    const root = ADD.SkeletonUtils.clone(gltf.scene);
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
      idG.scene.traverse(m => {
        if (!m.isSkinnedMesh || !KEEP_FROM_ID.test(m.material.name)) return;
        const c = m.clone(), sk = m.skeleton;
        c.bind(new THREE.Skeleton(sk.bones.map(b => P.bones[b.name] || b), sk.boneInverses), m.bindMatrix);
        c.castShadow = c.receiveShadow = true; c.frustumCulled = false; c.userData.ident = true;
        (parent || P.root).add(c);
      });
    }
    styleCharacter(P, o, hero);
    holder.visible = true;
    return P;
  }
  // ---------- Hautton, Kleidungsfarbe, Haarfarbe (im Shader, je Figur eigene Materialkopien) ----------
  const HAIR = {
    natur: null, schwarz: '#1d1916', dunkel: '#3f2b20', braun: '#6f4a2f', kupfer: '#9c4a22', blond: '#c9a468', platin: '#e6dcc6',
    grau: '#9d9b97', pink: '#e0629e', blau: '#3e6fd8', violett: '#7e51c9', gruen: '#3aa06a'
  };
  const TONES = [0, 60, 120, 180, 240, 300];
  // Haarflächen in den Kopftexturen (Atlas hairmask.png, 3×2 Felder): [Feld, mittlere Helligkeit]
  const HAIRHEAD = { f: [0, 0.0118], f2: [1, 0.0095], f3: [2, 0.3735], m: [3, 0.0058], m2: [4, 0.0234], m3: [5, 0.0147] };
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
      Object.assign(sh.uniforms, U);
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
  return { OUTFITS, IDENT, HEROES, heroOf, HAIR, TONES, SKIN, HAT, NPC, outfitEntry, outfitModel, fpColors, instance, character, attachAccessories, loadModel, loadAnims, genderOf };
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
