// ===================================================================
// Teil B: Welt-Baukasten, Stadt, Himmel, Wasser, Palmen, Autos
// ===================================================================
try { await Promise.race([Promise.all([document.fonts.load('90px Anton'), document.fonts.load('700 40px Oswald')]), new Promise(r => setTimeout(r, 1500))]); } catch (e) { }

const MATDEF = {
  asphalt: { map: TEX.asphalt, s: [9, 9], rough: 0.92 },
  sidewalk: { map: TEX.sidewalk, s: [4, 4], rough: 0.9 },
  pavers: { map: TEX.pavers, s: [5, 5], rough: 0.85 },
  facade0: { map: FACADES[0].tex, emi: FACADES[0].emi, nrm: FACADES[0].nrm, rgh: FACADES[0].rgh, s: [32, 28], rough: 0.8 },
  facade1: { map: FACADES[1].tex, emi: FACADES[1].emi, nrm: FACADES[1].nrm, rgh: FACADES[1].rgh, s: [32, 28], rough: 0.8 },
  facade2: { map: FACADES[2].tex, emi: FACADES[2].emi, nrm: FACADES[2].nrm, rgh: FACADES[2].rgh, s: [24, 24], rough: 0.25, metal: 0.3 },
  portal: { map: TEX.portal, s: [2, 2], rough: 0.55 },
  concrete: { map: TEX.concrete, s: [4, 4], rough: 0.9 },
  marble: { map: TEX.concrete, s: [6, 6], rough: 0.5, selfLit: 0.55 },
  metal: { map: TEX.metal, s: [3, 3], rough: 0.6, metal: 0.2 },
  brick: { map: TEX.brick, s: [2.4, 1.2], rough: 0.9 },
  wood: { map: TEX.wood, s: [3, 3], rough: 0.85 },
  grass: { map: TEX.grass, s: [6, 6], rough: 1 },
  sand: { map: TEX.sand, s: [6, 6], rough: 1 },
  roof: { map: TEX.roof, s: [6, 6], rough: 1 },
  stripes: { map: TEX.stripes, s: [1, 1], rough: 0.7 },
  fence: { map: TEX.fence, s: [2.5, 2.5], rough: 0.6, metal: 0.4, alpha: true },
  plain: { rough: 0.75 },
  cloth: { rough: 0.9, ds: true },
  paint: { rough: 0.8, paint: true },
  glow: { rough: 1, glow: true },
  glass: { rough: 0.05, metal: 0.2, glass: true }
};
const MATERIALS = {};
for (const [k, d] of Object.entries(MATDEF)) {
  let m;
  if (d.glow) m = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  else m = new THREE.MeshStandardMaterial({ map: d.map || null, vertexColors: true, roughness: d.rough ?? 0.8, metalness: d.metal ?? 0 });
  if (d.nrm) { m.normalMap = d.nrm; m.normalScale = new THREE.Vector2(1.4, 1.4); }
  if (d.rgh) { m.roughnessMap = d.rgh; m.roughness = 1; }
  if (d.emi) { m.emissiveMap = d.emi; m.emissive = new Color('#ffffff'); m.emissiveIntensity = 0.85; }
  if (d.selfLit) { m.emissiveMap = d.map; m.emissive = new Color('#ffffff'); m.emissiveIntensity = d.selfLit; }
  if (d.ds) m.side = THREE.DoubleSide;
  if (d.alpha) { m.alphaTest = 0.45; m.side = THREE.DoubleSide; m.transparent = false; }
  if (d.glass) { m.transparent = true; m.opacity = 0.35; m.color = new Color('#9fd8ff'); m.depthWrite = false; }
  if (d.paint) { m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; }
  MATERIALS[k] = m;
}

// ---------- Fenster mit echten Räumen dahinter ("Interior Mapping") und Spiegelung im Glas ----------
// Jede Fensterzelle bekommt einen eigenen Raum (Farben, Möbel, Licht an/aus), der sich mit dem Blickwinkel korrekt verschiebt.
const WIN_RECT = [[0.2344, 0.2031, 0.7656, 0.7656], [0.2344, 0.2031, 0.7656, 0.7656], [0.03125, 0.171875, 0.96875, 0.96875]];
const WIN_U = { litRatio: { value: 0.42 } };
for (let f = 0; f < 3; f++) {
  const m = MATERIALS['facade' + f];
  m.emissiveMap = null; m.emissive = new Color('#ffffff'); m.emissiveIntensity = 1;   // Licht kommt jetzt aus den Räumen
  m.onBeforeCompile = sh => {
    sh.uniforms.winMask = { value: FACADES[f].mask }; sh.uniforms.winRect = { value: new THREE.Vector4(...WIN_RECT[f]) }; sh.uniforms.litRatio = WIN_U.litRatio;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D winMask; uniform vec4 winRect; uniform float litRatio;
      float wh1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      vec3 roomCol(vec3 ro, vec3 rd, vec2 id) {
        float r1 = wh1(id), r2 = wh1(id + 7.3), r3 = wh1(id + 19.1), r4 = wh1(id + 3.7);
        vec3 bmin = vec3(-0.25, -0.55, 0.0), bmax = vec3(1.25, 1.35, ${f === 2 ? '2.2' : '1.5'});
        vec3 t1 = (bmin - ro) / rd, t2 = (bmax - ro) / rd, tf = max(t1, t2);
        float t = min(min(tf.x, tf.y), tf.z); vec3 h = ro + rd * t;
        vec3 wall = ${f === 2 ? 'mix(vec3(0.62,0.66,0.7), vec3(0.78,0.76,0.72), r2)' : 'mix(mix(vec3(0.86,0.78,0.66), vec3(0.72,0.82,0.86), step(0.6, r2)), vec3(0.93,0.74,0.72), step(0.85, r2))'};
        vec3 floorC = ${f === 2 ? 'vec3(0.3,0.32,0.36)' : 'mix(vec3(0.36,0.22,0.12), vec3(0.55,0.42,0.3), r3)'};
        vec3 c; float D = bmax.z, depth = clamp(h.z / D, 0., 1.);
        if (t == tf.z) {                     // Rückwand mit Möbeln, Bild, Tür
          vec2 u = vec2((h.x - bmin.x) / (bmax.x - bmin.x), (h.y - bmin.y) / (bmax.y - bmin.y));
          c = wall;
          if (r1 > 0.35 && u.y < 0.36 && abs(u.x - 0.25 - r4 * 0.5) < 0.24) c = mix(vec3(0.18,0.14,0.13), vec3(0.42,0.24,0.2), r3) * (u.y > 0.3 ? 1.25 : 1.0);
          else if (r4 > 0.5 && abs(u.x - 0.7 + r1 * 0.3) < 0.1 && abs(u.y - 0.62) < 0.08) c = mix(vec3(0.85,0.55,0.3), vec3(0.3,0.5,0.7), r2) * 0.8;
          else if (r3 > 0.7 && abs(u.x - 0.85) < 0.09 && u.y < 0.7) c = wall * 0.55;
          ${f === 2 ? 'if (abs(fract(u.x * 3.0) - 0.5) < 0.42 && u.y > 0.22 && u.y < 0.8) c = mix(c, vec3(0.75,0.85,0.95), 0.35);' : ''}
        } else if (t == tf.x) {              // Seitenwände
          c = wall * 0.8;
          if (r2 > 0.55 && h.y < 0.15 && h.z > D * 0.3) c = vec3(0.2,0.17,0.16);
        } else if (rd.y < 0.0) {             // Boden
          c = floorC * (0.9 + 0.1 * step(0.5, fract(h.x * 4.0)));
        } else {                             // Decke mit Lampe
          c = vec3(0.92,0.9,0.86);
          float lamp = 1.0 - smoothstep(0.08, 0.22, length(vec2(h.x - 0.5, h.z - D * 0.45)));
          c += vec3(2.2,1.9,1.4) * lamp${f === 2 ? ' * 0.4 + vec3(1.2) * step(0.5, fract(h.x * 2.0)) * step(0.3, fract(h.z * 1.5)) * 0.6' : ''};
        }
        c *= mix(1.0, 0.55, depth);           // tiefere Stellen dunkler
        vec3 cc = min(abs(h - bmin), abs(bmax - h)); float edge = min(min(cc.x, cc.y), cc.z);
        c *= 0.75 + 0.25 * smoothstep(0.0, 0.18, edge);   // Ecken etwas dunkler
        return c;
      }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      {
        float wm = texture2D(winMask, vMapUv).r;
        if (wm > 0.03) {
          vec2 cf = fract(vMapUv * 8.0), ci = floor(vMapUv * 8.0);
          vec2 p = (cf - winRect.xy) / (winRect.zw - winRect.xy);
          vec3 V = normalize(-vViewPosition);
          vec3 rd = normalize(vec3(dot(V, tbn[0]), dot(V, tbn[1]), max(0.05, -dot(V, tbn[2]))));
          vec3 room = roomCol(vec3(p, 0.0), rd, ci);
          float h = wh1(ci + 41.0), lit = step(h, litRatio);
          float cosT = clamp(-dot(V, normalize(tbn[2])), 0.0, 1.0), F = 0.04 + 0.96 * pow(1.0 - cosT, 5.0);
          vec3 light = lit > 0.5 ? mix(vec3(1.35,0.98,0.66), vec3(1.0,1.02,1.08), ${f === 2 ? '0.75' : 'step(0.8, h * 7.0 - floor(h * 7.0))'}) : vec3(0.05,0.055,0.075);
          totalEmissiveRadiance = mix(totalEmissiveRadiance * 0.0, room * light * (1.0 - F), wm);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.015), wm);
        } else totalEmissiveRadiance = vec3(0.0);
      }`);
  };
  m.customProgramCacheKey = () => 'facadeWin' + f;
}

// Straßenbelag mit Gebrauchsspuren: Reifenspuren in den Spuren, Ölflecken vor den Ampeln, Flicken, Risse,
// Schmutz an der Bordsteinkante; Fahrbahnmarkierungen abgefahren. Alles aus der Weltposition (Raster alle 56 m).
const GRIME_GLSL = `
  varying vec3 vWP;
  float gh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float gn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(gh(i), gh(i + vec2(1.0, 0.0)), f.x), mix(gh(i + vec2(0.0, 1.0)), gh(i + vec2(1.0, 1.0)), f.x), f.y); }
  float roadWear(vec2 p, out float oil) {
    float lx = mod(p.x, 56.0) - 28.0, lz = mod(p.y, 56.0) - 28.0;
    bool city = abs(p.x) < 146.0 && abs(p.y) < 146.0;
    bool inV = city && abs(lx) < 5.0, inH = city && abs(lz) < 5.0;
    float w = 0.0; oil = 0.0;
    if (inV != inH) {   // Fahrbahn zwischen den Kreuzungen
      float a = inV ? abs(lx) : abs(lz), along = inV ? p.y : p.x, toNode = inV ? abs(lz) : abs(lx);
      float tr = exp(-pow(abs(a - 2.6) - 0.82, 2.0) / 0.05) * (0.55 + 0.45 * gn(vec2(along * 0.08, a)));
      w += tr * 0.2;
      float c = exp(-pow(a - 2.6, 2.0) / 0.18);
      oil = c * (smoothstep(0.5, 0.8, gn(vec2(along * 0.6, a * 3.0))) * 0.6 + smoothstep(22.0, 9.0, toNode) * 0.5);
      w += smoothstep(3.9, 5.0, a) * 0.22;   // Rinnstein
    }
    return w;
  }`;
{
  const m = MATERIALS.asphalt;
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + GRIME_GLSL)
      .replace('#include <map_fragment>', `#include <map_fragment>
      float oilK; float wear = roadWear(vWP.xz, oilK);
      vec2 cell = floor(vWP.xz / vec2(3.2, 4.6)); float pr = gh(cell + 17.0);
      vec2 pf = fract(vWP.xz / vec2(3.2, 4.6));
      float patchK = step(0.955, pr) * step(0.08, pf.x) * step(pf.x, 0.92) * step(0.1, pf.y) * step(pf.y, 0.9);
      float crack = (1.0 - smoothstep(0.004, 0.016, abs(gn(vWP.xz * 1.1) - 0.5))) * smoothstep(0.55, 0.75, gn(vWP.xz * 0.13 + 5.0));
      float big = 0.86 + 0.22 * gn(vWP.xz * 0.045) + 0.06 * gn(vWP.xz * 0.6);
      diffuseColor.rgb *= vec3(0.9, 0.88, 0.86) * big * (1.0 - wear) * (1.0 - oilK * 0.32) * (1.0 - crack * 0.45) * mix(1.0, pr > 0.98 ? 1.18 : 0.78, patchK);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = clamp(roughnessFactor - oilK * 0.35 - patchK * 0.05, 0.25, 1.0);');
  };
  m.customProgramCacheKey = () => 'asphaltGrime';
}
{
  const m = MATERIALS.paint;   // Fahrbahnmarkierungen: abgefahren
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + GRIME_GLSL)
      .replace('#include <map_fragment>', `#include <map_fragment>
      if (vWP.y < 0.05) { float o; float w = roadWear(vWP.xz, o);
        float wear = clamp(smoothstep(0.5, 0.78, gn(vWP.xz * 2.6)) * 0.55 + smoothstep(0.62, 0.9, gn(vWP.xz * 9.0)) * 0.35 + w * 1.6, 0.0, 0.85);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.155, 0.15), wear); }`);
  };
  m.customProgramCacheKey = () => 'paintWear';
}
// Fotomaterialien (Poly Haven, CC0) nachladen – bis dahin (oder offline) bleiben die gemalten Texturen
const PHOTO_TEX = ['asphalt', 'sidewalk', 'pavers', 'roof', 'concrete', 'wood', 'sand'];
(function loadPhotoTex() {
  const L = new THREE.TextureLoader();
  const get = (f, srgb) => new Promise((res, rej) => L.load('assets/tex/' + f, t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = Math.min(8, MAX_ANISO); if (srgb) t.colorSpace = THREE.SRGBColorSpace; res(t); }, undefined, rej));
  for (const k of PHOTO_TEX) Promise.all([get(k + '_d.jpg', true), get(k + '_n.jpg'), get(k + '_r.jpg')]).then(([d, n, r]) => {
    const m = MATERIALS[k]; m.map = d; m.normalMap = n; m.normalScale = new THREE.Vector2(1, 1); m.roughnessMap = r; m.roughness = 1; m.needsUpdate = true;
  }).catch(() => {});
})();

// ---------- Batches & Kollision ----------
const BATCH = {};
const newBuf = () => ({ pos: [], nrm: [], uv: [], col: [], idx: [], n: 0 });
// GEN_MUTE: Bauteile werden berechnet (gleiche Zufallsfolge, damit der Rest der Stadt gleich bleibt), aber nicht gebaut
let GEN_MUTE = false; const GEN_SINK = newBuf();
function genMute(on) { GEN_MUTE = on; if (!on) { for (const k of ['pos', 'nrm', 'uv', 'col', 'idx']) GEN_SINK[k].length = 0; GEN_SINK.n = 0; } }
const batch = k => GEN_MUTE ? GEN_SINK : BATCH[k] || (BATCH[k] = newBuf());
const colliders = [];           // statische Kollisionsboxen
const GRID = new Map(), GCELL = 8;
const gkey = (x, z) => x * 73856093 ^ z * 19349663;
function gridAdd(b) {
  for (let x = Math.floor(b.min.x / GCELL); x <= Math.floor(b.max.x / GCELL); x++)
    for (let z = Math.floor(b.min.z / GCELL); z <= Math.floor(b.max.z / GCELL); z++) {
      const k = gkey(x, z); let l = GRID.get(k); if (!l) GRID.set(k, l = []); l.push(b);
    }
}
const _tmpc = new Color();
function colArr(c) { if (c == null) return [1, 1, 1]; if (Array.isArray(c)) return c; _tmpc.set(c); return [_tmpc.r, _tmpc.g, _tmpc.b]; }

function pushFace(B, o, u, v, n, us, vs, c, uo = 0, vo = 0) {
  const i = B.n;
  const P = [o, [o[0] + u[0], o[1] + u[1], o[2] + u[2]], [o[0] + u[0] + v[0], o[1] + u[1] + v[1], o[2] + u[2] + v[2]], [o[0] + v[0], o[1] + v[1], o[2] + v[2]]];
  const lu = Math.hypot(...u) / us, lv = Math.hypot(...v) / vs;
  const UV = [[uo, vo], [uo + lu, vo], [uo + lu, vo + lv], [uo, vo + lv]];
  for (let k = 0; k < 4; k++) { B.pos.push(...P[k]); B.nrm.push(...n); B.uv.push(...UV[k]); B.col.push(...c); }
  B.idx.push(i, i + 1, i + 2, i, i + 2, i + 3); B.n += 4;
}
function boxGeo(mat, mn, mx, o = {}) {
  const c = colArr(o.col), dx = mx.x - mn.x, dy = mx.y - mn.y, dz = mx.z - mn.z;
  const skip = o.skip ?? (mn.y <= 0.21 && !o.bottom ? 'b' : '');
  const S = m => MATDEF[m].s || [1, 1];
  const face = (key, m, ox, u, v, n) => { if (skip.includes(key)) return; const s = S(m); pushFace(batch(m), ox, u, v, n, s[0], s[1], key === 't' || key === 'b' ? (o.topCol ? colArr(o.topCol) : c) : c, o.uo || 0, o.vo || 0); };
  const sm = o.sideMat || mat, tm = o.top || mat;
  face('e', sm, [mx.x, mn.y, mx.z], [0, 0, -dz], [0, dy, 0], [1, 0, 0]);
  face('w', sm, [mn.x, mn.y, mn.z], [0, 0, dz], [0, dy, 0], [-1, 0, 0]);
  face('s', sm, [mn.x, mn.y, mx.z], [dx, 0, 0], [0, dy, 0], [0, 0, 1]);
  face('n', sm, [mx.x, mn.y, mn.z], [-dx, 0, 0], [0, dy, 0], [0, 0, -1]);
  face('t', tm, [mn.x, mx.y, mx.z], [dx, 0, 0], [0, 0, -dz], [0, 1, 0]);
  face('b', o.botMat || mat, [mn.x, mn.y, mn.z], [dx, 0, 0], [0, 0, dz], [0, -1, 0]);
}
// o: portal, shoot (Portalschüsse gehen durch), solid(false = nur Optik), visible(false), col, top, sideMat, skip, tag
function addBox(x0, y0, z0, x1, y1, z1, mat, o = {}) {
  const b = { min: new Vector3(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), max: new Vector3(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), portal: !!o.portal, shoot: !!o.shoot, glass: mat === 'glass', solid: o.solid !== false, tag: o.tag || null, mat, top: o.top || null, id: colliders.length };
  if (b.solid && !GEN_MUTE) { colliders.push(b); gridAdd(b); }
  if (mat && o.visible !== false) boxGeo(mat, b.min, b.max, o);
  return b;
}
const panel = (x0, y0, z0, x1, y1, z1, o = {}) => addBox(x0, y0, z0, x1, y1, z1, 'portal', Object.assign({ portal: true }, o));
function topQuad(mat, x0, z0, x1, z1, y, col) { const s = MATDEF[mat].s || [1, 1]; pushFace(batch(mat), [x0, y, z1], [x1 - x0, 0, 0], [0, 0, z0 - z1], [0, 1, 0], s[0], s[1], colArr(col)); }

const _m4 = new Matrix4(), _n3 = new THREE.Matrix3(), _v = new Vector3();
function mergeInto(B, geo, mtx, col) {
  const p = geo.attributes.position, nr = geo.attributes.normal, uv = geo.attributes.uv;
  const c = colArr(col), base = B.n, gc = col === null ? geo.attributes.color : null;
  _n3.getNormalMatrix(mtx);
  for (let i = 0; i < p.count; i++) {
    _v.fromBufferAttribute(p, i).applyMatrix4(mtx); B.pos.push(_v.x, _v.y, _v.z);
    _v.fromBufferAttribute(nr, i).applyMatrix3(_n3).normalize(); B.nrm.push(_v.x, _v.y, _v.z);
    if (uv) B.uv.push(uv.getX(i), uv.getY(i)); else B.uv.push(0, 0);
    if (gc) B.col.push(gc.getX(i), gc.getY(i), gc.getZ(i)); else B.col.push(...c);
  }
  if (geo.index) for (let i = 0; i < geo.index.count; i++) B.idx.push(base + geo.index.getX(i));
  else for (let i = 0; i < p.count; i++) B.idx.push(base + i);
  B.n += p.count;
}
const addGeo = (mat, geo, mtx, col) => mergeInto(batch(mat), geo, mtx, col);
function bufToGeo(B) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(B.pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(B.nrm, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(B.uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(B.col, 3));
  g.setIndex(B.n > 65535 ? new THREE.Uint32BufferAttribute(B.idx, 1) : new THREE.Uint16BufferAttribute(B.idx, 1));
  g.computeBoundingSphere(); g.computeBoundingBox();
  return g;
}
const M4 = (x, y, z, ry = 0, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) => new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new Vector3(sx, sy, sz));

// ---------- Himmel, Licht, Wasser ----------
const SUN_DIR = new Vector3(-0.62, 0.27, -0.42).normalize();
// Tagsüber steht die Sonne höher (Licht und Himmel folgen SUN_CUR, das je nach Tageszeit zwischen beiden liegt)
const SUN_DAY = new Vector3(-0.5, 0.78, -0.36).normalize(), SUN_CUR = SUN_DIR.clone();
// Höhennebel mit Sonnenstreuung (für alle Materialien): Dunst sammelt sich in Bodennähe, zur Sonne hin warm aufgehellt
{
  const S = THREE.ShaderChunk, f = v => v.toFixed(4);
  S.fog_pars_vertex = '#ifdef USE_FOG\n varying float vFogDepth; varying vec3 vFogWorld;\n#endif';
  S.fog_vertex = '#ifdef USE_FOG\n vFogDepth = - mvPosition.z; vFogWorld = transpose(mat3(viewMatrix)) * (mvPosition.xyz - viewMatrix[3].xyz);\n#endif';
  S.fog_pars_fragment = '#ifdef USE_FOG\n uniform vec3 fogColor; varying float vFogDepth; varying vec3 vFogWorld;\n #ifdef FOG_EXP2\n  uniform float fogDensity;\n #else\n  uniform float fogNear; uniform float fogFar;\n #endif\n#endif';
  S.fog_fragment = `#ifdef USE_FOG
 { vec3 fv = vFogWorld - cameraPosition; float fd = length(fv); vec3 fdir = fv / max(fd, 1e-3);
   float k = 0.042 * fv.y, ht = abs(k) > 1e-4 ? (1.0 - exp(-k)) / k : 1.0;
   float ff = 1.0 - exp(-0.0038 * exp(-0.042 * max(cameraPosition.y, 0.0)) * ht * fd);
   #ifndef FOG_EXP2
   ff = max(ff, smoothstep(fogNear, fogFar, fd) * 0.9);
   #endif
   float sa = max(dot(fdir, vec3(${f(SUN_DIR.x)}, ${f(SUN_DIR.y)}, ${f(SUN_DIR.z)})), 0.0);
   vec3 fc = fogColor * (0.9 + 0.1 * clamp(fdir.y * 4.0, -1.0, 1.0)) + vec3(1.0, 0.6, 0.3) * (pow(sa, 6.0) * 0.5 + pow(sa, 48.0) * 0.7) * smoothstep(0.0, 0.25, fogColor.r - fogColor.b);
   gl_FragColor.rgb = mix(gl_FragColor.rgb, fc, clamp(ff, 0.0, 0.93)); }
#endif`;
}
const sky = new THREE.Mesh(new THREE.SphereGeometry(1300, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { sun: { value: SUN_CUR }, night: { value: 0 }, day: { value: 0 } },
  vertexShader: 'varying vec3 vd; void main(){ vd = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z = gl_Position.w; }',
  fragmentShader: `varying vec3 vd; uniform vec3 sun; uniform float night; uniform float day;
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
    return mix(mix(hash(i), hash(i+vec2(1.,0.)), f.x), mix(hash(i+vec2(0.,1.)), hash(i+vec2(1.,1.)), f.x), f.y); }
  float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + 1.7; a *= .5; } return v; }
  void main(){ vec3 d = normalize(vd); float h = d.y;
    vec3 zen = vec3(.11,.22,.5), mid = vec3(.5,.5,.68), hor = vec3(1.,.6,.36), low = vec3(.52,.38,.36);   // goldene Stunde: blauer Zenit, warmer Horizont
    vec3 c = h>0. ? mix(hor, mid, smoothstep(0.,.22,h)) : mix(hor, low, smoothstep(0.,-.2,h));
    c = mix(c, zen, smoothstep(.16,.7,h));
    float s = max(dot(d, sun), 0.);
    c += vec3(1.,.62,.3) * pow(s, 8.) * .55 + vec3(1.,.8,.55)*pow(s,64.)*.6;
    c = mix(c, vec3(1.,.95,.8), smoothstep(.9985,.9992,s));
    float n = 0., cl = 0.;
    if (h > 0.) {
      vec2 cp = d.xz / (h + .1) * .9 + vec2(4.,2.);
      n = fbm(cp) * .65 + fbm(cp * 2.7 + 7.) * .35;
      cl = smoothstep(.5, .74, n) * smoothstep(.0, .06, h) * (1. - smoothstep(.35, .7, h));
      float lit = pow(s, 3.);
      vec3 cc = mix(vec3(.9,.62,.56), vec3(1.,.8,.52), lit) * (.82 + .5 * lit);
      cc = mix(cc, vec3(.42,.38,.52), smoothstep(.6, .9, n) * .5);
      c = mix(c, cc, cl * .85);
    }
    if (day > 0.) {   // Tag: klares Blau, heller Horizont, weiße Wolken, kleine helle Sonne
      vec3 dc = h > 0. ? mix(vec3(.74,.84,.95), vec3(.42,.63,.92), smoothstep(0.,.25,h)) : mix(vec3(.74,.84,.95), vec3(.5,.55,.6), smoothstep(0.,-.2,h));
      dc = mix(dc, vec3(.14,.34,.8), smoothstep(.22,.85,h));
      dc += vec3(1.,.95,.85) * pow(s, 24.) * .35;
      dc = mix(dc, vec3(1.,.99,.95), smoothstep(.9988,.9994,s));
      vec3 wc = mix(vec3(.96,.97,1.), vec3(.68,.72,.8), smoothstep(.62, .92, n) * .6) * (.92 + .15 * pow(s, 4.));
      dc = mix(dc, wc, cl * .9);
      c = mix(c, dc, day);
    }
    if (night > 0.) {   // Nacht: dunkelblau, Lichtschein der Stadt am Horizont, Sterne, Mond
      vec3 nc = mix(vec3(.05,.045,.11), vec3(.012,.018,.05), smoothstep(0.,.6,h));
      nc += vec3(.32,.16,.26) * pow(max(1. - abs(h) * 6., 0.), 2.) * .55;
      vec2 sp = d.xz / (h + .25) * 140.; float st = step(.993, hash(floor(sp))) * smoothstep(.04,.25,h) * (.5 + .5 * hash(floor(sp) + 3.));
      nc += vec3(.85,.9,1.) * st;
      float m = max(dot(d, normalize(sun + vec3(0., .25, 0.))), 0.);
      nc += vec3(.95,.96,1.) * smoothstep(.9994,.9997,m) + vec3(.25,.3,.45) * pow(m, 60.) * .5;
      c = mix(c, nc, night);
    }
    gl_FragColor = vec4(c, 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`
}));
sky.frustumCulled = false; sky.renderOrder = -10;
scene.add(sky);
scene.add(new THREE.HemisphereLight('#ffe0c0', '#5e4c48', 0.55));
scene.add(new THREE.AmbientLight('#ffe4d0', 0.12));
// Himmel als Umgebungslicht und für Spiegelungen
{
  const pm = new THREE.PMREMGenerator(renderer), envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(sky.geometry, sky.material));
  const ground = new THREE.Mesh(new THREE.CircleGeometry(1200, 32), new THREE.MeshBasicMaterial({ color: '#5a4552' }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -30; envScene.add(ground);
  scene.environment = pm.fromScene(envScene, 0.02, 1, 2600).texture;
  scene.environmentIntensity = 0.75;
  // echtes Abendlicht (Poly Haven, CC0) für Spiegelungen und Umgebungslicht
  try {
    // als JSON verpackt (Base64), weil die veröffentlichte Seite keine .hdr-Dateien ausliefert
    const js = await (await fetch('assets/env/venice_sunset_1k.json')).json();
    const raw = Uint8Array.from(atob(js.base64), c => c.charCodeAt(0));
    const d = new ADD.RGBELoader().parse(raw.buffer);
    const hdr = new THREE.DataTexture(d.data, d.width, d.height, THREE.RGBAFormat, d.type);
    hdr.colorSpace = THREE.LinearSRGBColorSpace; hdr.minFilter = hdr.magFilter = THREE.LinearFilter; hdr.generateMipmaps = false; hdr.flipY = true; hdr.needsUpdate = true;
    hdr.mapping = THREE.EquirectangularReflectionMapping;
    scene.environment = pm.fromEquirectangular(hdr).texture; hdr.dispose();
    scene.environmentIntensity = 0.85;
    scene.environmentRotation.y = Math.atan2(SUN_DIR.z, SUN_DIR.x) - 0.628;   // Sonne der HDRI zur Spielsonne drehen
  } catch (e) { console.warn('HDRI fehlt, nutze Himmel', e); }
  pm.dispose();
}
const sun = new THREE.DirectionalLight('#ffb27a', 2.9);
sun.castShadow = Q.shadow > 0;
sun.shadow.mapSize.set(Q.shadow || 1024, Q.shadow || 1024);
{ const E = settings.quality === 'hoch' ? 75 : 55; Object.assign(sun.shadow.camera, { left: -E, right: E, top: E, bottom: -E, near: 1, far: 320 }); }   // kleinerer Schattenbereich: weniger zu zeichnen, schärfere Schatten
sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04;
scene.add(sun, sun.target);
const waterMat = new THREE.MeshStandardMaterial({ color: '#2a8fa8', roughness: 0.12, metalness: 0.25, normalMap: TEX.water, normalScale: new THREE.Vector2(0.35, 0.35), transparent: true, opacity: 0.92 });
TEX.water.repeat.set(60, 40);
const water = new THREE.Mesh(new THREE.PlaneGeometry(2400, 1100), waterMat);
water.rotation.x = -Math.PI / 2; water.position.set(0, -0.7, 167 + 550); water.receiveShadow = true;
scene.add(water);
const WATER_Y = -0.7;
const farGround = new THREE.Mesh(new THREE.PlaneGeometry(2400, 1240), new THREE.MeshStandardMaterial({ color: '#6b5a4a', roughness: 1 }));
farGround.rotation.x = -Math.PI / 2; farGround.position.set(0, -0.06, 167 - 620); scene.add(farGround);

// ---------- Stadt-Raster ----------
const ROADS = [-140, -84, -28, 28, 84, 140];
const blockC = i => (i - 2) * 56;
const PASTEL = ['#f2c6a0', '#e8a0a8', '#9fd3c7', '#f6e3b4', '#c9b6e4', '#f4b183', '#a8c8e8', '#e6d2c0', '#d98c6c', '#7fb3a6', '#f7d6e0', '#b8e0d2'];
const CARCOL = ['#d7263d', '#f2f2f2', '#1b998b', '#f4d35e', '#26262a', '#ff70a6', '#3a86ff', '#8338ec', '#fb8500', '#7cb518', '#e0e0e0', '#b0161e'];
const NEON = [['MOTEL', '#ff4fa0'], ['PIZZA', '#ffb43a'], ['DINER', '#43e6ff'], ['24/7', '#7dff6a'], ['BAR', '#ff5a5a'], ['TACOS', '#ffd23f'], ['ARCADE', '#c77dff'], ['SURF', '#43e6ff'], ['CLUB', '#ff4fa0'], ['SUSHI', '#ff7b54'], ['VIDEO', '#7dff6a'], ['DONUTS', '#ff9ad5']];
const signs = [];   // einzelne Meshes (Neon, Plakate)
function addSign(tex, x, y, z, w, h, ry, glow = true) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glow ? new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false }) : new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }));
  m.position.set(x, y, z); m.rotation.y = ry; if (!GEN_MUTE) { scene.add(m); signs.push(m); } return m;
}
function neonSign(x, y, z, ry, word, color) { addSign(textTex(word, { color: '#fff', glow: color, size: 84, w: 512, h: 128 }), x, y, z, 4, 1, ry); }

// ---------- Runde Formen ----------
function pushV(B, x, y, z, nx, ny, nz, u, v, c) { B.pos.push(x, y, z); B.nrm.push(nx, ny, nz); B.uv.push(u, v); B.col.push(c[0], c[1], c[2]); return B.n++; }
// Rechteck mit runden Ecken (Umlauf so, dass außen = links von der Laufrichtung … von oben gegen den Uhrzeigersinn)
function rrPath(x0, z0, x1, z1, r, seg = 6) {
  r = Math.max(0.05, Math.min(r, (x1 - x0) / 2 - 0.02, (z1 - z0) / 2 - 0.02));
  const C = [[x1 - r, z1 - r, Math.PI / 2], [x1 - r, z0 + r, 0], [x0 + r, z0 + r, -Math.PI / 2], [x0 + r, z1 - r, -Math.PI]];
  const P = [];
  for (const [cx, cz, a0] of C) for (let k = 0; k <= seg; k++) { const a = a0 - (Math.PI / 2) * k / seg, ca = Math.cos(a), sa = Math.sin(a); P.push({ x: cx + ca * r, z: cz + sa * r, nx: ca, nz: sa }); }
  return P;
}
function capFan(mat, P, y, dir, col) {
  const s = MATDEF[mat].s || [1, 1], c = colArr(col), B = batch(mat);
  let cx = 0, cz = 0; for (const p of P) { cx += p.x; cz += p.z; } cx /= P.length; cz /= P.length;
  const ci = pushV(B, cx, y, cz, 0, dir, 0, cx / s[0], cz / s[1], c);
  const ids = P.map(p => pushV(B, p.x, y, p.z, 0, dir, 0, p.x / s[0], p.z / s[1], c));
  for (let i = 0; i < ids.length; i++) { const a = ids[i], b = ids[(i + 1) % ids.length]; if (dir > 0) B.idx.push(ci, a, b); else B.idx.push(ci, b, a); }
}
function wallLoop(mat, P, y0, y1, col, inward = false) {
  const s = MATDEF[mat].s || [1, 1], c = colArr(col), B = batch(mat), n = P.length, f = inward ? -1 : 1;
  let dist = 0;
  for (let i = 0; i < n; i++) {
    const a = P[i], b = P[(i + 1) % n], len = Math.hypot(b.x - a.x, b.z - a.z);
    if (len < 1e-4) continue;
    const u0 = dist / s[0], u1 = (dist + len) / s[0], v1 = (y1 - y0) / s[1];
    const i0 = pushV(B, a.x, y0, a.z, a.nx * f, 0, a.nz * f, u0, 0, c), i1 = pushV(B, b.x, y0, b.z, b.nx * f, 0, b.nz * f, u1, 0, c);
    const i2 = pushV(B, b.x, y1, b.z, b.nx * f, 0, b.nz * f, u1, v1, c), i3 = pushV(B, a.x, y1, a.z, a.nx * f, 0, a.nz * f, u0, v1, c);
    if (inward) B.idx.push(i0, i2, i1, i0, i3, i2); else B.idx.push(i0, i1, i2, i0, i2, i3);
    dist += len;
  }
}
// Prisma mit runden Ecken (o.out = nach außen vergrößert)
function roundedPrism(mat, x0, z0, x1, z1, y0, y1, r, col, o = {}) {
  const e = o.out || 0, P = rrPath(x0 - e, z0 - e, x1 + e, z1 + e, r + e, o.seg || 6);
  wallLoop(mat, P, y0, y1, col);
  if (o.top !== false) capFan(o.topMat || mat, P, y1, 1, o.topCol ?? col);
  if (o.bottom) capFan(mat, P, y0, -1, col);
}
// Brüstungsring mit runden Ecken
function roundedRing(mat, x0, z0, x1, z1, y0, y1, r, t, col) {
  const P = rrPath(x0, z0, x1, z1, r), Q = rrPath(x0 + t, z0 + t, x1 - t, z1 - t, Math.max(0.06, r - t));
  wallLoop(mat, P, y0, y1, col); wallLoop(mat, Q, y0, y1, col, true);
  const B = batch(mat), c = colArr(col), n = P.length;
  for (let i = 0; i < n; i++) {
    const a = P[i], b = P[(i + 1) % n], qa = Q[i], qb = Q[(i + 1) % n];
    const i0 = pushV(B, a.x, y1, a.z, 0, 1, 0, 0, 0, c), i1 = pushV(B, b.x, y1, b.z, 0, 1, 0, 0, 0, c), i2 = pushV(B, qb.x, y1, qb.z, 0, 1, 0, 0, 0, c), i3 = pushV(B, qa.x, y1, qa.z, 0, 1, 0, 0, 0, c);
    B.idx.push(i0, i1, i2, i0, i2, i3);
  }
}
// Quader mit abgerundeten Kanten
function roundedBoxGeo(w, h, d, r, seg = 3) {
  const N = seg * 2 + 1, g = new THREE.BoxGeometry(1, 1, 1, N, N, N);
  const P = g.attributes.position, Nr = g.attributes.normal, half = [w / 2, h / 2, d / 2];
  const v = new Vector3(), inner = new Vector3(), off = new Vector3();
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i);
    const c = [v.x, v.y, v.z].map((t, ax) => {
      const k = Math.round((t + 0.5) * N), H = half[ax];
      if (k <= seg) return -H + r * (k / seg);
      if (k >= N - seg) return H - r * ((N - k) / seg);
      return lerp(-H + r, H - r, (k - seg));
    });
    v.set(c[0], c[1], c[2]);
    inner.set(clamp(v.x, -half[0] + r, half[0] - r), clamp(v.y, -half[1] + r, half[1] - r), clamp(v.z, -half[2] + r, half[2] - r));
    off.subVectors(v, inner);
    if (off.lengthSq() > 1e-10) { off.normalize(); v.copy(inner).addScaledVector(off, r); Nr.setXYZ(i, off.x, off.y, off.z); }
    P.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}

function rooftopProps(x0, z0, x1, z1, h, m = 1.5) {
  const n = 1 + Math.floor(rnd() * 3);
  for (let i = 0; i < n; i++) {
    const w = 1.5 + rnd() * 2.5, d = 1.5 + rnd() * 2;
    if (x1 - x0 < 2 * m + w + 0.5 || z1 - z0 < 2 * m + d + 0.5) break;
    const x = lerp(x0 + m, x1 - m - w, rnd()), z = lerp(z0 + m, z1 - m - d, rnd());
    const kind = rnd();
    if (kind < 0.3) {   // Wassertank aus Holz auf Stelzen
      const tx = x + 1, tz = z + 1;
      addGeo('wood', new THREE.CylinderGeometry(1.1, 1.15, 2.4, 16, 1, true), M4(tx, h + 2.5, tz), '#8a6a4a');
      for (const yy of [1.6, 2.5, 3.4]) addGeo('metal', new THREE.TorusGeometry(1.13, 0.03, 4, 20), M4(tx, h + yy, tz, 0, 1, 1, 1, Math.PI / 2), '#3b3b3b');
      addGeo('wood', new THREE.ConeGeometry(1.25, 0.8, 16), M4(tx, h + 4.1, tz), '#6d5238');
      for (const [lx, lz] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) addGeo('metal', new THREE.CylinderGeometry(0.06, 0.06, 1.3, 6), M4(tx + lx, h + 0.65, tz + lz), '#444');
      addGeo('metal', new THREE.CylinderGeometry(0.04, 0.04, 2.2, 6), M4(tx + 1.15, h + 2.2, tz, 0, 1, 1, 1, 0, 0.05), '#555');
      addBox(x + 0.2, h, z + 0.2, x + 1.8, h + 3.7, z + 1.8, null, { visible: false });
    } else if (kind < 0.55) {   // Klimageräte mit Ventilator
      const n2 = 1 + Math.floor(rnd() * 2);
      for (let q = 0; q < n2; q++) {
        const ax = x + q * 1.4 + 0.6, az = z + 0.6;
        addGeo('metal', roundedBoxGeo(1.2, 0.9, 1.0, 0.06, 1), M4(ax, h + 0.45, az), '#d0d2d4');
        addGeo('plain', new THREE.CircleGeometry(0.38, 16), M4(ax, h + 0.905, az, 0, 1, 1, 1, -Math.PI / 2), '#2b2d30');
        for (let b = 0; b < 4; b++) addGeo('metal', new THREE.BoxGeometry(0.7, 0.01, 0.08), M4(ax, h + 0.91, az, b * Math.PI / 4), '#8a8d90');
        addGeo('metal', new THREE.CylinderGeometry(0.06, 0.06, 1.2, 6), M4(ax + 0.62, h + 0.3, az, 0, 1, 1, 1, Math.PI / 2), '#777');
        addBox(ax - 0.6, h, az - 0.5, ax + 0.6, h + 0.9, az + 0.5, null, { visible: false });
      }
    } else if (kind < 0.72) {   // Antennenmast + Satellitenschüssel
      addGeo('metal', new THREE.CylinderGeometry(0.05, 0.08, 4.5, 6), M4(x + 0.5, h + 2.25, z + 0.5), '#5a5e63');
      for (const yy of [1.5, 2.6, 3.6]) addGeo('metal', new THREE.BoxGeometry(1.1 - yy * 0.15, 0.04, 0.04), M4(x + 0.5, h + yy, z + 0.5, rnd()), '#5a5e63');
      addGeo('glow', new THREE.SphereGeometry(0.08, 6, 4), M4(x + 0.5, h + 4.55, z + 0.5), '#ff3030');
      const dish = new THREE.SphereGeometry(0.6, 14, 6, 0, Math.PI * 2, 0, 0.9); dish.rotateX(-1.1);
      addGeo('metal', dish, M4(x + 1.8, h + 0.9, z + 1.2, rnd() * 6.28), '#e6e6e2');
      addGeo('metal', new THREE.CylinderGeometry(0.05, 0.05, 0.9, 6), M4(x + 1.8, h + 0.45, z + 1.2), '#666');
      addBox(x + 0.3, h, z + 0.3, x + 0.7, h + 4.5, z + 0.7, null, { visible: false });
    } else { const hh = 1 + rnd() * 1.2; addGeo('metal', roundedBoxGeo(w, hh, d, 0.18, 1), M4(x + w / 2, h + hh / 2, z + d / 2), '#c8c8c8'); addGeo('metal', new THREE.CylinderGeometry(0.18, 0.18, 0.7, 8), M4(x + w * 0.3, h + hh + 0.35, z + d * 0.5), '#9a9a9a'); addBox(x, h, z, x + w, h + hh, z + d, null, { visible: false }); }
  }
}
const BUILDINGS = [];
function building(x0, z0, x1, z1, h, o = {}) {
  const fac = o.facade || pick(['facade0', 'facade0', 'facade1', 'facade1', 'facade2']);
  const col = o.col || pick(PASTEL);
  const y0 = o.y0 ?? 0.15, R = o.round || 0, trim = o.trimCol || '#f6f1ea';
  BUILDINGS.push({ x0, z0, x1, z1, h, y0, fac, R, col, ghost: GEN_MUTE });
  const p = o.parH || 0.8, t = 0.3, pc = o.parCol || '#e2dbd0';
  let b;
  if (o.shell === false) { /* Hülle baut der Aufrufer selbst (z. B. Haus mit Laden unten); Dachaufbauten wie gehabt */ }
  else if (R) {
    roundedPrism(fac, x0, z0, x1, z1, y0, h, R, col, { top: false });
    const k = R * 0.3;
    b = addBox(x0 + k, y0, z0, x1 - k, h, z1, fac, { visible: false, tag: 'building' });
    addBox(x0, y0, z0 + k, x1, h, z1 - k, fac, { visible: false, tag: 'building' });
    roundedPrism('plain', x0, z0, x1, z1, h - 0.4, h + 0.04, R, trim, { out: 0.2, bottom: true, topMat: 'roof', topCol: '#ffffff' });
    roundedPrism('plain', x0, z0, x1, z1, y0 + 3.5, y0 + 3.72, R, trim, { out: 0.1, bottom: true });
    roundedPrism('plain', x0, z0, x1, z1, y0, y0 + 0.55, R, '#9d958c', { out: 0.06 });
    if (!o.noParapet) {
      roundedRing('plain', x0 - 0.05, z0 - 0.05, x1 + 0.05, z1 + 0.05, h + 0.04, h + p, R + 0.05, t, pc);
      if (o.parColl !== false) {   // Brüstung immer fest (sonst läuft man durch und fällt vom Dach)
        const S = { visible: false };
        addBox(x0 + R, h, z0, x1 - R, h + p, z0 + t, null, S); addBox(x0 + R, h, z1 - t, x1 - R, h + p, z1, null, S);
        addBox(x0, h, z0 + R, x0 + t, h + p, z1 - R, null, S); addBox(x1 - t, h, z0 + R, x1, h + p, z1 - R, null, S);
        for (const [cx, cz, sx, sz] of [[x1 - R, z1 - R, 1, 1], [x1 - R, z0 + R, 1, -1], [x0 + R, z0 + R, -1, -1], [x0 + R, z1 - R, -1, 1]]) {
          const nC = Math.max(3, Math.ceil(R * Math.PI / 2 / 0.35));   // dicht genug, damit an den runden Ecken keine Lücken bleiben
          for (let q = 0; q < nC; q++) { const a = (q + 0.5) / nC, px = cx + sx * Math.cos(a * Math.PI / 2) * (R - t / 2), pz = cz + sz * Math.sin(a * Math.PI / 2) * (R - t / 2); addBox(px - 0.28, h, pz - 0.28, px + 0.28, h + p, pz + 0.28, null, S); }
        }
      }
    }
  } else {
    b = addBox(x0, y0, z0, x1, h, z1, fac, { col, top: 'roof', topCol: '#ffffff', tag: 'building' });
    addBox(x0 - 0.2, h - 0.4, z0 - 0.2, x1 + 0.2, h + 0.04, z1 + 0.2, 'plain', { col: trim, top: 'roof', topCol: '#ffffff', solid: false, bottom: true });
    addBox(x0 - 0.1, y0 + 3.5, z0 - 0.1, x1 + 0.1, y0 + 3.72, z1 + 0.1, 'plain', { col: trim, solid: false, bottom: true });
    addBox(x0 - 0.06, y0, z0 - 0.06, x1 + 0.06, y0 + 0.55, z1 + 0.06, 'plain', { col: '#9d958c', solid: false });
    if (!o.noParapet) {
      const S = { col: pc, skip: 'b' };
      addBox(x0, h, z0, x1, h + p, z0 + t, 'plain', S); addBox(x0, h, z1 - t, x1, h + p, z1, 'plain', S);
      addBox(x0, h, z0 + t, x0 + t, h + p, z1 - t, 'plain', S); addBox(x1 - t, h, z0 + t, x1, h + p, z1 - t, 'plain', S);
      for (const [a, b2, c2, d2] of [[x0 - 0.05, z0 - 0.05, x1 + 0.05, z0 + t + 0.05], [x0 - 0.05, z1 - t - 0.05, x1 + 0.05, z1 + 0.05], [x0 - 0.05, z0 + t, x0 + t + 0.05, z1 - t], [x1 - t - 0.05, z0 + t, x1 + 0.05, z1 - t]]) addBox(a, h + p, b2, c2, h + p + 0.08, d2, 'plain', { col: trim, solid: false, bottom: true });
    }
  }
  // Auf dem Penthouse-Turm (nördlich vom Hotel) liegt die Dachterrasse: dort keine Dachaufbauten. Zufallsfolge bleibt gleich.
  const ptRoof = x0 < 8 && x1 > 8 && z0 < -100 && z1 > -100 && h >= 39 && !GEN_MUTE;
  if (ptRoof) genMute(true);
  if (!o.noProps) rooftopProps(x0, z0, x1, z1, h, Math.max(1.5, R));
  if (ptRoof) genMute(false);
  if (b) b.round = R;
  return b;
}
// Markise + Neonschild an einer Gebäudeseite (side: 'n','s','e','w')
function awning(x0, z0, x1, z1, c) {
  const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const g = new THREE.CylinderGeometry(1, 1, 1, 14, 1, true, 0, Math.PI); g.rotateZ(Math.PI / 2);
  const along = w > d;
  addGeo('cloth', g, M4(cx, 3.35, cz, along ? 0 : Math.PI / 2, along ? w : d, 0.45, (along ? d : w) / 2), c);
}
function shopFront(x0, z0, x1, z1, side, inset = 1) {
  const c = pick(['#d7263d', '#1b998b', '#f4d35e', '#3a86ff', '#ff70a6', '#fb8500']);
  const [word, nc] = pick(NEON);
  if (side === 's') { awning(x0 + inset, z1, x1 - inset, z1 + 1.6, c); neonSign((x0 + x1) / 2, 4.6, z1 + 0.06, 0, word, nc); }
  if (side === 'n') { awning(x0 + inset, z0 - 1.6, x1 - inset, z0, c); neonSign((x0 + x1) / 2, 4.6, z0 - 0.06, Math.PI, word, nc); }
  if (side === 'e') { awning(x1, z0 + inset, x1 + 1.6, z1 - inset, c); neonSign(x1 + 0.06, 4.6, (z0 + z1) / 2, Math.PI / 2, word, nc); }
  if (side === 'w') { awning(x0 - 1.6, z0 + inset, x0, z1 - inset, c); neonSign(x0 - 0.06, 4.6, (z0 + z1) / 2, -Math.PI / 2, word, nc); }
}

// Instanzen für Palmen, Laternen, Büsche
const palmList = [], lampList = [], bushList = [];
let LAMP_HEADS = null;
const palm = (x, z, y = 0.15) => { palmList.push([x, y, z]); addBox(x - 0.25, y, z - 0.25, x + 0.25, y + 3.5, z + 0.25, null, { visible: false }); };
const lamp = (x, z, ry, y = 0.15) => { lampList.push([x, y, z, ry]); addBox(x - 0.12, y, z - 0.12, x + 0.12, y + 3, z + 0.12, null, { visible: false }); };
const bush = (x, z, s = 1, y = 0.15) => GEN_MUTE || bushList.push([x, y, z, s]);

// ---------- Straßenmöbel ----------
const COLLIDE = { visible: false };
// Wege, die für Aufgaben frei bleiben müssen (x0, z0, x1, z1)
const KEEP_CLEAR = [[4, -42, 14, -18]];
const isClear = (x, z, r = 0.6) => !KEEP_CLEAR.some(([a, b, c, d]) => x > a - r && x < c + r && z > b - r && z < d + r);
function hydrant(x, z) {
  const red = '#c4232b';
  addGeo('plain', new THREE.CylinderGeometry(0.17, 0.19, 0.06, 12), M4(x, 0.18, z), '#8e1a20');
  addGeo('plain', new THREE.CylinderGeometry(0.12, 0.13, 0.5, 12), M4(x, 0.44, z), red);
  addGeo('plain', new THREE.SphereGeometry(0.125, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), M4(x, 0.69, z), red);
  addGeo('plain', new THREE.CylinderGeometry(0.03, 0.03, 0.06, 6), M4(x, 0.83, z), '#e0c060');
  for (const a of [0, Math.PI]) addGeo('plain', new THREE.CylinderGeometry(0.05, 0.05, 0.12, 8), M4(x + Math.cos(a) * 0.14, 0.52, z + Math.sin(a) * 0.14, 0, 1, 1, 1, 0, Math.PI / 2), '#e0c060');
  addGeo('plain', new THREE.CylinderGeometry(0.065, 0.065, 0.1, 8), M4(x, 0.5, z + 0.15, 0, 1, 1, 1, Math.PI / 2, 0), red);
  addBox(x - 0.16, 0.15, z - 0.16, x + 0.16, 0.85, z + 0.16, null, COLLIDE);
}
function trashCan(x, z) {
  const c = '#2f5a3c';
  addGeo('metal', new THREE.CylinderGeometry(0.26, 0.23, 0.85, 14, 1, true), M4(x, 0.58, z), c);
  for (const y of [0.3, 0.62, 0.95]) addGeo('plain', new THREE.TorusGeometry(0.255, 0.018, 4, 16), M4(x, y, z, 0, 1, 1, 1, Math.PI / 2), '#24452e');
  addGeo('plain', new THREE.CylinderGeometry(0.28, 0.28, 0.05, 14), M4(x, 1.02, z), '#24452e');
  addGeo('plain', new THREE.CylinderGeometry(0.12, 0.12, 0.04, 10), M4(x, 1.06, z), '#1a1a1a');
  addBox(x - 0.27, 0.15, z - 0.27, x + 0.27, 1.05, z + 0.27, null, COLLIDE);
}
function newsBox(x, z, ry, col) {
  addGeo('plain', roundedBoxGeo(0.5, 0.7, 0.42, 0.04, 1), M4(x, 0.75, z, ry), col);
  addGeo('glass', new THREE.PlaneGeometry(0.36, 0.22), M4(x + Math.sin(ry) * 0.215, 0.88, z + Math.cos(ry) * 0.215, ry), null);
  addGeo('paint', new THREE.PlaneGeometry(0.32, 0.18), M4(x + Math.sin(ry) * 0.212, 0.88, z + Math.cos(ry) * 0.212, ry), '#eeeae0');
  for (const sx of [-0.18, 0.18]) addGeo('plain', new THREE.BoxGeometry(0.04, 0.42, 0.04), M4(x + Math.cos(ry) * sx, 0.36, z - Math.sin(ry) * sx), '#333');
  addBox(x - 0.28, 0.15, z - 0.28, x + 0.28, 1.1, z + 0.28, null, COLLIDE);
}
const TL_POLES = [];
function trafficLight(x, z, ax, lit) {
  const dark = '#2a2c30', y = 0.15; TL_POLES.push({ x, z, ax });
  addGeo('metal', new THREE.CylinderGeometry(0.08, 0.11, 5.4, 10, 1, true), M4(x, y + 2.7, z), dark);
  addGeo('metal', new THREE.CylinderGeometry(0.16, 0.2, 0.4, 10), M4(x, y + 0.2, z), dark);
  addGeo('metal', new THREE.CylinderGeometry(0.055, 0.055, 3.8, 8, 1, true), M4(x + ax * 1.9, y + 5.25, z, 0, 1, 1, 1, 0, Math.PI / 2), dark);
  addGeo('metal', new THREE.CylinderGeometry(0.02, 0.02, 1.6, 6, 1, true), M4(x + ax * 0.75, y + 4.75, z, 0, 1, 1, 1, 0, -ax * 0.9), dark);
  for (const hx of [x + ax * 3.4, x]) {
    const pole = hx === x, hy = pole ? y + 3.2 : y + 4.65, fz = z, ry = pole ? Math.PI / 2 : 0;   // Kopf über der Fahrbahn: Nord-Süd, am Mast: Ost-West
    addGeo('plain', roundedBoxGeo(pole ? 0.26 : 0.34, 0.95, pole ? 0.34 : 0.26, 0.05, 1), M4(hx, hy, fz), '#1d1f22');
    for (let k = 0; k < 3; k++) {
      const ly = hy + 0.3 - k * 0.3;
      for (const sd of [1, -1]) {
        const ox = pole ? sd * 0.132 : 0, oz = pole ? 0 : sd * 0.132;
        SIGNALS.push({ m: M4(hx + ox, ly, fz + oz, ry + (sd < 0 ? Math.PI : 0)), k, ax: pole ? 'x' : 'z' });
        addGeo('plain', new THREE.CylinderGeometry(0.13, 0.13, 0.1, 10, 1, true, 0, Math.PI), M4(hx + ox * 1.29, ly + 0.02, fz + oz * 1.29, ry + (sd < 0 ? Math.PI : 0), 1, 1, 1, Math.PI / 2), '#141517');
      }
    }
  }
  addGeo('plain', roundedBoxGeo(0.1, 0.14, 0.08, 0.02, 1), M4(x, y + 1.1, z + 0.1), '#d9c25a');
  addBox(x - 0.18, y, z - 0.18, x + 0.18, y + 5.4, z + 0.18, null, COLLIDE);
}
function manhole(x, z) {
  addGeo('paint', new THREE.CircleGeometry(0.38, 18), M4(x, 0.014, z, 0, 1, 1, 1, -Math.PI / 2), '#3b3a38');
  addGeo('paint', new THREE.RingGeometry(0.3, 0.33, 18), M4(x, 0.016, z, 0, 1, 1, 1, -Math.PI / 2), '#2a2928');
}
function busStop(x, z, ry) {
  const c = Math.cos(ry), s = Math.sin(ry), P = (u, v) => [x + c * u + s * v, z - s * u + c * v];   // u entlang Bordstein, v nach innen
  const metal = '#3c4148';
  for (const u of [-1.6, 1.6]) for (const v of [0.1, 1.3]) { const [px, pz] = P(u, v); addGeo('metal', new THREE.CylinderGeometry(0.045, 0.045, 2.5, 8), M4(px, 1.4, pz), metal); }
  { const [px, pz] = P(0, 0.75); addGeo('metal', roundedBoxGeo(3.6, 0.1, 1.7, 0.04, 1), M4(px, 2.7, pz, ry, 1, 1, 1, ry === 0 ? -0.06 : 0), '#e8eaec'); }
  { const [px, pz] = P(0, 1.35); addGeo('glass', new THREE.PlaneGeometry(3.2, 1.9), M4(px, 1.5, pz, ry), null); addBox(Math.min(px - c * 1.6, px + c * 1.6) - 0.05, 0.15, Math.min(pz + s * 1.6, pz - s * 1.6) - 0.05, Math.max(px - c * 1.6, px + c * 1.6) + 0.05, 2.6, Math.max(pz + s * 1.6, pz - s * 1.6) + 0.05, null, COLLIDE); }
  { const [px, pz] = P(1.62, 0.7); addGeo('paint', new THREE.PlaneGeometry(1.1, 1.7), M4(px, 1.45, pz, ry + Math.PI / 2), '#ff7aa8'); addSign(sgBusTex(), px + c * 0.025, 1.45, pz - s * 0.025, 0.9, 1.4, ry + Math.PI / 2, true); }
  { const [px, pz] = P(0, 1.05); addGeo('wood', roundedBoxGeo(2.6, 0.08, 0.42, 0.03, 1), M4(px, 0.62, pz, ry), '#b98a5a'); }
  { const [px, pz] = P(-2.2, 0.15); addGeo('metal', new THREE.CylinderGeometry(0.04, 0.04, 2.6, 8), M4(px, 1.45, pz), metal); addGeo('plain', new THREE.CircleGeometry(0.28, 18), M4(px, 2.6, pz + 0.05, ry), '#2a6fd1'); addGeo('glow', new THREE.CircleGeometry(0.2, 18), M4(px, 2.6, pz + 0.055, ry), '#ffffff'); }
}
function sidewalkDecor(cx, cz, skipSides = '') {
  const sides = [['n', 0, -21.6], ['s', 0, 21.6], ['w', -21.6, 0], ['e', 21.6, 0]];
  // Ampeln an den Ecken, Kanaldeckel auf der Fahrbahn
  [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([sx, sz], k) => trafficLight(cx + sx * 22.25, cz + sz * 22.25, sx, (k + (cx + cz) / 56) % 2 === 0 ? 0 : 2));
  manhole(cx + 28 + (rnd() - 0.5) * 2, cz + (rnd() - 0.5) * 30); manhole(cx + (rnd() - 0.5) * 30, cz + 28 + (rnd() - 0.5) * 2);
  for (const [s, ox, oz] of sides) {
    if (skipSides.includes(s)) continue;
    const at = (t, o = 21.75) => [cx + (ox ? Math.sign(ox) * o : t), cz + (oz ? Math.sign(oz) * o : t)];
    { const [x, z] = at(-11.5); if (isClear(x, z)) hydrant(x, z); }
    { const [x, z] = at(11.5, 21.5); if (isClear(x, z)) trashCan(x, z); }
    if (rnd() < 0.45 && isClear(...at(9, 21.2))) { const [x, z] = at(9, 21.2); const ry = s === 'n' ? Math.PI : s === 's' ? 0 : s === 'w' ? -Math.PI / 2 : Math.PI / 2; newsBox(x, z, ry, pick(['#2a62c9', '#e8b21c', '#c4232b'])); }
    [-17, -5.5, 5.5, 17].forEach((t, k) => {
      const x = cx + (ox || t), z = cz + (oz || t);
      if (k % 2 === 0) { palm(x, z); bush(x + (ox ? 0 : 1.1), z + (oz ? 0 : 1.1), 0.55); }
      else lamp(x, z, s === 'n' ? Math.PI : s === 's' ? 0 : s === 'w' ? -Math.PI / 2 : Math.PI / 2);
    });
  }
}
// Blöcke, um die Fußgänger laufen: [Mitte x, Mitte z, Anzahl] – dort bleibt der Gehweg frei
const NPC_RINGS = [[0, 56, 3], [-56, -56, 3], [0, -112, 2], [-112, 0, 2], [112, 0, 2], [-56, 112, 2]];
// weitere Runden (nur Fußgänger, ändern den Stadtaufbau nicht)
const NPC_EXTRA = [[-56, -112, 2], [56, -112, 2], [-112, -56, 2], [112, -56, 2], [-112, 56, 2], [112, 56, 2], [0, 112, 3], [56, 112, 2], [-112, -112, 2], [112, 112, 2], [0, 56, 1], [-56, -56, 1], [-112, 0, 1], [112, 0, 1]];
// freizuhaltende Grundstücke: [Blockmitte x, z, Grundstück a, b, c, d]
const GEN_RESERVED = [[-112, -56, 1, -20, 20, -1], [112, -56, -20, -20, -1, -1]];
const GEN_BLD = [];   // Gebäude der normalen Blöcke mit Straßenseiten (für das Portal-Netz)
function genericBlock(i, j) {
  const cx = blockC(i), cz = blockC(j);
  const walkers = NPC_RINGS.some(r => r[0] === cx && r[1] === cz);
  addBox(cx - 23, -1, cz - 23, cx + 23, 0.15, cz + 23, 'sidewalk');
  const hr = [[22, 58], [14, 36], [10, 26], [8, 22], [6, 13]][j];
  const split = rnd();
  const lots = split < 0.4 ? [[-20, -20, -1, -1], [1, -20, 20, -1], [-20, 1, -1, 20], [1, 1, 20, 20]]
    : split < 0.7 ? [[-20, -20, 20, -3], [-20, 1, -4, 20], [-2, 1, 20, 20]]
      : [[-20, -20, -6, 20], [-4, -20, 20, 2], [-4, 4, 20, 20]];
  for (const [a, b, c, d] of lots) {
    const ghost = GEN_RESERVED.some(r => r[0] === cx && r[1] === cz && r[2] === a && r[3] === b && r[4] === c && r[5] === d);
    if (ghost) genMute(true);   // Grundstück frei halten (z. B. für eine Burger-Bro's-Filiale)
    const sb = rnd() * 1.5;
    const x0 = cx + a + sb, z0 = cz + b + sb, x1 = cx + c - sb, z1 = cz + d - sb;
    const h = Math.round(lerp(hr[0], hr[1], rnd()));
    const R = rnd() < 0.55 ? clamp(Math.min(x1 - x0, z1 - z0) * 0.22, 2, 4.5) : 0;
    const rep = !ghost && R === 0 && typeof GEN_REPLACE !== 'undefined' && GEN_REPLACE.some(r => r[0] === cx && r[1] === cz && r[2] === a && r[3] === b && r[4] === c && r[5] === d);
    building(x0, z0, x1, z1, h, { round: R, shell: !rep });
    const B = { x0, z0, x1, z1, h, R, cx, cz, sides: [], shop: null, ghost }; GEN_BLD.push(B);
    if (rep) { const E = BUILDINGS[BUILDINGS.length - 1]; E.acSkip = 'n'; B.boutique = true; buildBoutiqueHouse(B, E.fac, E.col); }
    if (b === -20) B.sides.push('n'); if (d === 20) B.sides.push('s'); if (a === -20) B.sides.push('w'); if (c === 20) B.sides.push('e');
    if (rnd() < 0.55) {
      const sides = []; if (b === -20) sides.push('n'); if (d === 20) sides.push('s'); if (a === -20) sides.push('w'); if (c === 20) sides.push('e');
      if (sides.length) { B.shop = pick(sides); shopFront(x0, z0, x1, z1, B.shop, Math.max(1, R)); }
    }
    if (rnd() < 0.5) { const bx = lerp(x0 + R + 1, x1 - R - 1, rnd()); if (walkers) { genMute(false); continue; } if (b === -20) bush(bx, z0 - 1.2, 0.7); if (d === 20) bush(bx, z1 + 1.2, 0.7); }
    genMute(false);
  }
  sidewalkDecor(cx, cz);
  if (rnd() < 0.3 && !walkers) busStop(cx, cz + 21.85 - 1.45, 0);
  alleyPanels(cx, cz);
}
// Portalplatten in den Gassen zwischen den Häusern eines Blocks: an Wänden, denen ein Nachbarhaus 1,5 bis 8 m gegenübersteht.
// Eigener Zufall je Block, damit die übrige Stadt gleich bleibt. Meist auf Bodenhöhe, manchmal weiter oben (Ausblick).
const ALLEY_PANELS = [];
function alleyPanels(cx, cz) {
  const Bs = GEN_BLD.filter(b => b.cx === cx && b.cz === cz && !b.ghost);
  let seed = (Math.round(cx * 73856 + cz * 19349) >>> 0) || 1;
  const pr = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const ov = (a0, a1, b0, b1) => Math.min(a1, b1) - Math.max(a0, b0);
  for (const B of Bs) for (const side of ['n', 's', 'w', 'e']) {
    if (B.sides.includes(side)) continue;   // Straßenseite
    const ns = side === 'n' || side === 's', len = ns ? B.x1 - B.x0 : B.z1 - B.z0, w = Math.min(3, len - 2 * B.R - 1.5);
    if (w < 2.2) continue;
    const across = Bs.find(o => o !== B && (side === 'e' ? o.x0 - B.x1 : side === 'w' ? B.x0 - o.x1 : side === 's' ? o.z0 - B.z1 : B.z0 - o.z1) > 1.4
      && (side === 'e' ? o.x0 - B.x1 : side === 'w' ? B.x0 - o.x1 : side === 's' ? o.z0 - B.z1 : B.z0 - o.z1) < 8
      && (ns ? ov(B.x0, B.x1, o.x0, o.x1) : ov(B.z0, B.z1, o.z0, o.z1)) > 3.5);
    if (!across || pr() > 0.5) continue;
    const high = B.h > 12 && pr() < 0.3, y0 = high ? 5.2 : 0.2, y1 = y0 + 3.0, t = 0.25;
    const c = ns ? (B.x0 + B.x1) / 2 + (pr() - 0.5) * Math.max(0, len - 2 * B.R - w - 2) : (B.z0 + B.z1) / 2 + (pr() - 0.5) * Math.max(0, len - 2 * B.R - w - 2);
    let box;
    if (side === 'e') box = [B.x1, y0, c - w / 2, B.x1 + t, y1, c + w / 2];
    else if (side === 'w') box = [B.x0 - t, y0, c - w / 2, B.x0, y1, c + w / 2];
    else if (side === 's') box = [c - w / 2, y0, B.z1, c + w / 2, y1, B.z1 + t];
    else box = [c - w / 2, y0, B.z0 - t, c + w / 2, y1, B.z0];
    ALLEY_PANELS.push(panel(...box));
  }
}

// Leistung: große statische Instanz-Gruppen (Bäume, Palmen, Büsche, Blumen …) in Kacheln teilen, damit Kamera und
// Schattenkamera nur die Kacheln zeichnen, die sie wirklich sehen (vorher wurde z. B. das ganze Tal immer mitgezeichnet)
const CHUNKS = [];
function bakeGroup(root, keep = () => false) {
  root.updateMatrixWorld(true); const inv = new Matrix4().copy(root.matrixWorld).invert(), byMat = new Map(), drop = [];
  root.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || Array.isArray(o.material) || o === root) return;
    for (let p = o; p && p !== root; p = p.parent) if (keep(p)) return;
    if (!byMat.has(o.material)) byMat.set(o.material, []); byMat.get(o.material).push(o);
  });
  for (const [mat, L] of byMat) {
    if (L.length < 2) continue;
    const geos = L.map(o => { const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()); g.applyMatrix4(new Matrix4().multiplyMatrices(inv, o.matrixWorld)); return g; });
    const has = k => geos.every(g => g.attributes[k]), out = new THREE.BufferGeometry();
    for (const k of ['position', 'normal', 'uv', 'color']) {
      if (!has(k)) continue; const it = geos[0].attributes[k].itemSize, arr = new Float32Array(geos.reduce((n, g) => n + g.attributes[k].count * it, 0)); let off = 0;
      for (const g of geos) { const a = g.attributes[k]; for (let i = 0; i < a.count; i++) for (let c = 0; c < it; c++) arr[off++] = a.array[i * it + c]; }
      out.setAttribute(k, new THREE.BufferAttribute(arr, it));
    }
    if (!out.attributes.normal) out.computeVertexNormals(); out.computeBoundingSphere();
    const m = new THREE.Mesh(out, mat); m.castShadow = L.some(o => o.castShadow); m.receiveShadow = L.some(o => o.receiveShadow); root.add(m);
    for (const o of L) drop.push(o); geos.forEach(g => g.dispose());
  }
  for (const o of drop) o.parent.remove(o);
}
// je Bild: Kacheln, die weiter weg sind als ihre Sichtweite, gar nicht erst zeichnen (Gras ~70 m, Bäume ~260 m; dahinter liegt ohnehin Nebel)
function cullChunks(cam) {
  const p = cam.position;
  for (const n of CHUNKS) {
    const s = n.boundingSphere; if (!s) continue; const d = n.userData.chunkD + s.radius, q = s.center.distanceToSquared(p);
    const nd = n.userData.nearD;   // Fernversion: erst zeigen, wenn die ganze Kachel weiter weg ist als nearD (die Nahversion endet dort)
    n.visible = q < d * d && (nd === undefined || q >= (nd + s.radius) ** 2);
  }
}
function chunkStatic(cell = 120) {
  const list = []; scene.traverse(o => { if (o.isInstancedMesh && o.visible && o.userData.chunk && o.count > 24) list.push(o); });
  const m = new Matrix4(), c = new Color(); let made = 0;
  for (const im of list) {
    const groups = new Map();
    for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, m); const k = Math.floor(m.elements[12] / cell) + ',' + Math.floor(m.elements[14] / cell); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(i); }
    if (groups.size < 2) continue;
    for (const idx of groups.values()) {
      const n = new THREE.InstancedMesh(im.geometry, im.material, idx.length);
      idx.forEach((src, j) => { im.getMatrixAt(src, m); n.setMatrixAt(j, m); if (im.instanceColor) { im.getColorAt(src, c); n.setColorAt(j, c); } });
      n.position.copy(im.position); n.quaternion.copy(im.quaternion); n.scale.copy(im.scale);
      n.castShadow = im.castShadow; n.receiveShadow = im.receiveShadow; n.renderOrder = im.renderOrder; n.layers.mask = im.layers.mask; n.name = im.name;
      n.computeBoundingSphere(); n.userData.chunkD = im.userData.chunkD || 260; im.parent.add(n); CHUNKS.push(n); made++;
      const LOD = im.userData.lod;
      if (LOD) {   // Nahversion bis LOD.d, danach die grobe Fernversion
        n.userData.chunkD = LOD.d;
        const f = new THREE.InstancedMesh(LOD.geo, im.material, idx.length);
        for (let j = 0; j < idx.length; j++) { n.getMatrixAt(j, m); f.setMatrixAt(j, m); }
        f.castShadow = n.castShadow; f.receiveShadow = n.receiveShadow; f.layers.mask = n.layers.mask; f.name = n.name;
        f.computeBoundingSphere(); f.boundingSphere.copy(n.boundingSphere); f.userData.chunkD = im.userData.chunkD || 260; f.userData.nearD = LOD.d; im.parent.add(f); CHUNKS.push(f); made++;
      }
    }
    im.parent.remove(im);
  }
  return made;
}
// Portalplatten an Hauswänden einbinden: eine Laibung in der Farbe des Hauses rund um die Platte (die Platte liegt 5 cm
// zurück, wie in die Wand eingelassen), innen eine schmale dunkle Metallkante, unten eine Fensterbank (wenn die Platte nicht
// am Boden beginnt) und oben ein schmaler Lichtstreifen. Nur Optik: Kollision und Portalflächen bleiben, wie sie sind.
const PANEL_WALLS = [];   // Bereiche an Wänden mit Portalplatte (für den Detailpass: dort keine Klimageräte)
function framePortalPanels() {
  const G = (mat, w, h, d, x, y, z, col) => addGeo(mat, new THREE.BoxGeometry(w, h, d), M4(x, y, z), col);
  const shade = (hex, k) => { const c = new Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); };
  for (const b of colliders) {
    if (!b.portal || b.dyn || b.visible === false) continue;
    const dx = b.max.x - b.min.x, dz = b.max.z - b.min.z, h = b.max.y - b.min.y;
    if (h < 2.4 || Math.min(dx, dz) > 0.4 || Math.max(dx, dz) < 1.8) continue;
    const ax = dx < dz ? 'x' : 'z', cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2, cy = (b.min.y + b.max.y) / 2;
    // Wandseite suchen: auf welcher Seite der Platte ist es fest?
    const probe = sg => new Vector3(ax === 'x' ? (sg > 0 ? b.max.x : b.min.x) + sg * 0.3 : cx, cy, ax === 'z' ? (sg > 0 ? b.max.z : b.min.z) + sg * 0.3 : cz);
    const wp = probe(1), wn = probe(-1), wallP = pointSolid(wp, b), wallN = pointSolid(wn, b); if (wallP === wallN) continue;
    const out = wallP ? -1 : 1, face = ax === 'x' ? (out > 0 ? b.min.x : b.max.x) : (out > 0 ? b.min.z : b.max.z), outer = face + out * (ax === 'x' ? dx : dz);
    const len = Math.max(dx, dz), y0 = b.min.y, y1 = b.max.y, uc = ax === 'x' ? cz : cx, low = y0 < 0.5;
    const place = (wU, hY, dD, u, y, dc, mat, col) => ax === 'x' ? G(mat, dD, hY, wU, dc, y, u, col) : G(mat, wU, hY, dD, u, y, dc, col);
    const wq = wallP ? wp : wn, B = BUILDINGS.find(q => wq.x > q.x0 - 0.05 && wq.x < q.x1 + 0.05 && wq.z > q.z0 - 0.05 && wq.z < q.z1 + 0.05);
    const glassy = B && B.fac === 'facade2';   // an Glasfassaden passt ein dunkler Metallrahmen (wie die Pfosten der Fassade) besser als Putz
    const wall = glassy ? '#3b424b' : B && B.col ? B.col : '#b9b2a8', lai = shade(wall, glassy ? 1 : 0.9), lai2 = shade(wall, glassy ? 1.12 : 0.97);
    const T = Math.abs(outer - face), sw = 0.26, d = T + 0.05, dc = face + out * d / 2;
    // Laibung: Seiten und Sturz, dahinter eine zweite, breitere Stufe (wirkt wie ein Gesims statt wie ein aufgesetzter Kasten)
    const yb = low ? y0 - 0.02 : y0 - 0.12, side = y1 + sw - yb;
    for (const [w, dd, c] of [[sw, d, lai], [sw + 0.1, d - 0.03, lai2]]) {
      const dcc = face + out * dd / 2;
      place(len + 2 * w, w, dd, uc, y1 + w / 2, dcc, glassy ? 'metal' : 'plain', c);
      for (const sg of [-1, 1]) place(w, side, dd, uc + sg * (len / 2 + w / 2), yb + side / 2, dcc, glassy ? 'metal' : 'plain', c);
    }
    // Fensterbank unter der Platte (steht etwas vor)
    if (!low) place(len + 2 * sw + 0.12, 0.12, d + 0.07, uc, y0 - 0.06, face + out * (d + 0.07) / 2, 'concrete', '#c9c4bb');
    // schmale dunkle Metallkante innen an der Laibung
    const mk = 0.035, md = T + 0.02, mc = face + out * md / 2;
    place(len + 2 * mk, mk, md, uc, y1 + mk / 2, mc, 'metal', '#2f343b');
    for (const sg of [-1, 1]) place(mk, y1 - y0 + mk, md, uc + sg * (len / 2 + mk / 2), y0 + (y1 - y0 + mk) / 2, mc, 'metal', '#2f343b');
    // Lichtstreifen vorn im Sturz
    place(len * 0.7, 0.035, 0.02, uc, y1 + sw * 0.5, face + out * (d + 0.005), 'glow', '#7ff3ff');
    PANEL_WALLS.push({ ax, u0: uc - len / 2 - sw - 0.6, u1: uc + len / 2 + sw + 0.6, y0: yb - 0.6, y1: y1 + sw + 0.6, w: face });
  }
  // Klimageräte und Satellitenschüsseln, die auf oder dicht an einer Platte hängen, ausblenden (Instanz auf Größe 0)
  const zero = new Matrix4().makeScale(0, 0, 0);
  for (const [im, L] of (typeof WALL_DETAILS !== 'undefined' ? WALL_DETAILS : [])) {
    let k = 0;
    L.forEach(([x, y, z], i) => {
      if (PANEL_WALLS.some(P => Math.abs((P.ax === 'x' ? x : z) - P.w) < 0.8 && y > P.y0 && y < P.y1 && (P.ax === 'x' ? z : x) > P.u0 && (P.ax === 'x' ? z : x) < P.u1)) { im.setMatrixAt(i, zero); k++; }
    });
    if (k) im.instanceMatrix.needsUpdate = true;
  }
}
// Straßennamen-Schilder an einem Ampelmast je Kreuzung (grüne Schilder wie in amerikanischen Städten)
const STREET_EW = ['Coral Avenue', 'Flamingo Street', 'Palmera Boulevard', 'Ocean Drive', 'Harbor Way', 'Bayfront Avenue'];   // Ost-West, von Nord nach Süd
const STREET_NS = ['Pelican Road', 'Citrus Avenue', 'Neon Street', 'Marina Street', 'Vista Avenue', 'Breeze Road'];         // Nord-Süd, von West nach Ost
function buildStreetSigns() {
  const names = [...STREET_EW, ...STREET_NS], RH = 64;
  const atlas = canvasTex(512, RH * names.length, (g, w) => {
    names.forEach((n, k) => {
      const y = k * RH; g.fillStyle = '#0f6b3a'; g.fillRect(0, y, w, RH); g.strokeStyle = '#f2f2f2'; g.lineWidth = 4; g.strokeRect(5, y + 5, w - 10, RH - 10);
      g.fillStyle = '#ffffff'; g.font = '700 38px Oswald, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n.toUpperCase(), w / 2, y + RH / 2 + 2, w - 30);
    });
  }, { repeat: false });
  MATDEF.streetsign = { rough: 0.55 }; MATERIALS.streetsign = new THREE.MeshStandardMaterial({ map: atlas, roughness: 0.55, metalness: 0.1, vertexColors: true });
  const used = new Set();
  for (const P of TL_POLES) {
    const X = ROADS.reduce((a, b) => Math.abs(b - P.x) < Math.abs(a - P.x) ? b : a), Z = ROADS.reduce((a, b) => Math.abs(b - P.z) < Math.abs(a - P.z) ? b : a);
    const key = X + ',' + Z; if (used.has(key)) continue; used.add(key);
    const ew = ROADS.indexOf(Z), ns = ROADS.indexOf(X);
    for (const [row, along, y] of [[ew, 'x', 3.95], [STREET_EW.length + ns, 'z', 4.2]]) {
      const geo = new THREE.BoxGeometry(along === 'x' ? 1.7 : 0.03, 0.26, along === 'x' ? 0.03 : 1.7), uv = geo.attributes.uv;
      const v0 = 1 - (row + 1) / names.length, v1 = 1 - row / names.length;
      for (let i = 0; i < uv.count; i++) uv.setY(i, v0 + uv.getY(i) * (v1 - v0));
      addGeo('streetsign', geo, M4(P.x + (along === 'x' ? Math.sign(X - P.x) * 0.75 : 0), y, P.z + (along === 'z' ? Math.sign(Z - P.z) * 0.75 : 0)), '#ffffff');
    }
    addGeo('metal', new THREE.CylinderGeometry(0.035, 0.035, 0.5, 6), M4(P.x, 4.05, P.z), '#2a2c30');
  }
}
// Graffiti an den Stadtmauern (erfundene Schriftzüge, Atlas mit 8 Feldern)
function buildGraffiti() {
  const tags = ['RIFT', 'PALM', 'ZOOM', 'VIBE', 'NEON', 'SUNNY?', 'BAY 88', 'WAVE'], cols = [['#ff4fa0', '#2b0a1f'], ['#43e6ff', '#08233a'], ['#ffd23f', '#3a2208'], ['#7dff6a', '#0b2a10'], ['#c77dff', '#1d0a33'], ['#ff7b54', '#3a1208'], ['#ffffff', '#1a1a1a'], ['#3a86ff', '#0a1430']];
  const atlas = canvasTex(1024, 512, g => {
    tags.forEach((t, k) => {
      const x = (k % 4) * 256, y = Math.floor(k / 4) * 256, [c, o] = cols[k];
      g.save(); g.translate(x + 128, y + 140); g.rotate((rnd() - 0.5) * 0.25);
      g.font = '900 78px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round';
      g.lineWidth = 22; g.strokeStyle = o; g.strokeText(t, 0, 0, 230);
      g.lineWidth = 9; g.strokeStyle = '#ffffff'; g.strokeText(t, 0, 0, 230);
      const gr = g.createLinearGradient(0, -60, 0, 20); gr.addColorStop(0, c); gr.addColorStop(1, o === '#1a1a1a' ? '#bbbbbb' : c);
      g.fillStyle = gr; g.fillText(t, 0, 0, 230);
      for (let d = 0; d < 6; d++) { g.fillStyle = c; g.fillRect(-100 + rnd() * 200, 8 + rnd() * 8, 3, 10 + rnd() * 30); }   // Farbnasen
      g.restore();
    });
  }, { repeat: false });
  const mat = new THREE.MeshStandardMaterial({ map: atlas, transparent: true, roughness: 0.9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const spots = [[-146.95, -120, Math.PI / 2], [-146.95, -20, Math.PI / 2], [-146.95, 30, Math.PI / 2], [-146.95, 110, Math.PI / 2], [-70, -146.95, 0], [40, -146.95, 0], [90, -146.95, 0], [120, -146.95, 0], [146.95, -110, -Math.PI / 2], [146.95, -20, -Math.PI / 2], [146.95, 80, -Math.PI / 2]];
  spots.forEach(([x, z, ry], i) => {
    const k = i % tags.length, g = new THREE.PlaneGeometry(1, 1), uv = g.attributes.uv;
    for (let v = 0; v < uv.count; v++) uv.setXY(v, ((k % 4) + uv.getX(v)) / 4, 1 - (Math.floor(k / 4) + 1 - uv.getY(v)) / 2);
    const low = ry === 0 && z < -146, yy = 2.1 + rnd() * 1.2, sx = 6 + rnd() * 2.5;   // Nordmauer ist jetzt niedrig: kleinere Bilder knapp über dem Boden
    const m = new THREE.Mesh(g, mat); m.position.set(x, low ? 1.15 : yy, z); m.rotation.y = ry; m.scale.set(low ? sx * 0.42 : sx, low ? 1.9 : 5.5, 1); m.renderOrder = 1; scene.add(m);
  });
}
// Fassaden: Schmutzkante am Boden, leichte Regenschlieren; Gehweg: Flecken und Kaugummi, dunkler am Bordstein
{
  for (let f = 0; f < 3; f++) {
    const m = MATERIALS['facade' + f], prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => {
      prev(sh, r);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPf;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWPf = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vWPf; float fgh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float fgn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(fgh(i), fgh(i + vec2(1.0, 0.0)), f.x), mix(fgh(i + vec2(0.0, 1.0)), fgh(i + vec2(1.0, 1.0)), f.x), f.y); }`)
        .replace('#include <map_fragment>', `#include <map_fragment>
        { float base = mix(0.7, 1.0, smoothstep(0.15, 1.7, vWPf.y)) * mix(0.92, 1.0, smoothstep(0.0, 0.35, vWPf.y));
          float streak = 1.0 - 0.07 * smoothstep(0.55, 0.85, fgn(vec2((vWPf.x + vWPf.z) * 2.2, vWPf.y * 0.12)));
          diffuseColor.rgb *= base * streak * (0.95 + 0.08 * fgn(vWPf.xz * 0.05 + vWPf.y * 0.02)); }`);
    };
  }
  const m = MATERIALS.sidewalk;
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + GRIME_GLSL)
      .replace('#include <map_fragment>', `#include <map_fragment>
      { float lx = abs(mod(vWP.x, 56.0) - 28.0), lz = abs(mod(vWP.z, 56.0) - 28.0), curb = min(lx, lz);
        float gum = step(0.985, gh(floor(vWP.xz * 3.0))) * step(length(fract(vWP.xz * 3.0) - 0.5), 0.22);
        float stain = smoothstep(0.62, 0.85, gn(vWP.xz * 0.35)) * 0.12;
        diffuseColor.rgb *= (1.0 - smoothstep(6.2, 5.0, curb) * 0.16 * step(vWP.y, 0.2)) * (1.0 - gum * 0.35) * (1.0 - stain) * (0.94 + 0.1 * gn(vWP.xz * 0.08)); }`);
  };
  m.customProgramCacheKey = () => 'sidewalkGrime';
}

// Fahrbahnmarkierungen
function roadMarkings() {
  const Y = 0.012, yel = '#f2c230', wht = '#eeeeee';
  for (const u of ROADS) {
    for (let k = 0; k < ROADS.length - 1; k++) {
      const a = ROADS[k] + 5, b = ROADS[k + 1] - 5;
      topQuad('paint', u - 0.22, a + 3, u - 0.08, b - 3, Y, yel); topQuad('paint', u + 0.08, a + 3, u + 0.22, b - 3, Y, yel);
      topQuad('paint', a + 3, u - 0.22, b - 3, u - 0.08, Y, yel); topQuad('paint', a + 3, u + 0.08, b - 3, u + 0.22, Y, yel);
      for (const [s, e] of [[a, a + 2.6], [b - 2.6, b]]) {
        for (let t = u - 4.4; t < u + 4.4; t += 1.1) { topQuad('paint', t, s, t + 0.55, e, Y, wht); topQuad('paint', s, t, e, t + 0.55, Y, wht); }
      }
    }
  }
}

// ---------- Palmen- und Laternen-Geometrie (instanziert) ----------
function buildPalms() {
  const trunk = new THREE.CylinderGeometry(0.16, 0.28, 1, 12, 26, true); trunk.translate(0, 0.5, 0);
  const tp = trunk.attributes.position, tcol = [];
  for (let i = 0; i < tp.count; i++) {   // Stammringe: Wülste + leichte Farbbänder, unten verdickt
    const y = tp.getY(i), ring = Math.pow(Math.abs(Math.sin(y * 42)), 3), sc = 1 + ring * 0.07 + (y < 0.06 ? (0.06 - y) * 4 : 0);
    tp.setX(i, tp.getX(i) * sc + 0.6 * y * y); tp.setZ(i, tp.getZ(i) * sc);
    const v = 0.86 + ring * 0.16 + Math.sin(y * 170) * 0.03; tcol.push(v, v * 0.98, v * 0.95);
  }
  trunk.setAttribute('color', new THREE.Float32BufferAttribute(tcol, 3));
  trunk.computeVertexNormals();
  // Palmwedel: gebogener Streifen mit V-Falz, Fiederblätter kommen aus der Textur
  const crown = newBuf();
  const frond = (len, wid, rise, droop, tw, colr) => {
    const P = [], UV = [], I = [], n = 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = t * len, y = rise * x - droop * x * x, fold = 0.32 * wid * (1 - t * 0.5);
      for (const j of [-1, 0, 1]) { const tw2 = j * tw * t; P.push(x, y + (j ? fold : 0) + tw2 * 0.4, j * wid / 2); UV.push(t, (j + 1) / 2); }
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const a = i * 3 + j, b = a + 3; I.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I);
    g.computeVertexNormals(); const N = g.attributes.normal;
    for (let i = 0; i < N.count; i++) { const v = new Vector3().fromBufferAttribute(N, i); if (v.y < 0) v.negate(); v.y += 0.7; v.normalize(); N.setXYZ(i, v.x, v.y, v.z); }
    return g;
  };
  for (let k = 0; k < 9; k++)   // obere Reihe: steigen erst, hängen dann
    mergeInto(crown, frond(3.6 + rnd() * 0.6, 1.35, 0.55, 0.2 + rnd() * 0.06, 0.2, 0), M4(0, 0.05, 0, k / 9 * 6.28 + rnd() * 0.3, 1, 1, 1), pick(['#ffffff', '#f0f6e6', '#e6efd8']));
  for (let k = 0; k < 7; k++)   // untere Reihe: hängen stärker
    mergeInto(crown, frond(3.4 + rnd() * 0.5, 1.3, 0.12, 0.26 + rnd() * 0.06, 0.2, 0), M4(0, -0.1, 0, k / 7 * 6.28 + 0.4 + rnd() * 0.3, 1, 1, 1), pick(['#e3ecd0', '#d8e4c2']));
  for (let k = 0; k < 2; k++)   // ein, zwei trockene Wedel
    mergeInto(crown, frond(2.8, 1.1, -0.6, 0.12, 0.1, 0), M4(0, -0.2, 0, rnd() * 6.28, 1, 1, 1), '#c9a66a');
  const crownGeo = bufToGeo(crown);
  const barkMat = new THREE.MeshStandardMaterial({ color: '#8b6b4c', roughness: 0.95, vertexColors: true });
  const trunkM = new THREE.InstancedMesh(trunk, barkMat, palmList.length);
  const frondMat = new THREE.MeshStandardMaterial({ map: TEX.frond, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.8, vertexColors: true, emissive: '#1c2a0e', emissiveIntensity: 0.35 });
  const crownM = new THREE.InstancedMesh(crownGeo, frondMat, palmList.length);
  palmList.forEach(([x, y, z], i) => {
    const h = 7 + rnd() * 5, ry = rnd() * Math.PI * 2;
    trunkM.setMatrixAt(i, M4(x, y, z, ry, 1, h, 1));
    const top = new Vector3(0.6, h, 0).applyAxisAngle(new Vector3(0, 1, 0), ry);
    const cs = 0.9 + rnd() * 0.25;
    crownM.setMatrixAt(i, M4(x + top.x, y + top.y, z + top.z, rnd() * 6.28, cs, cs, cs));
  });
  for (const m of [trunkM, crownM]) { m.castShadow = true; m.receiveShadow = true; scene.add(m); }
  // Fototexturen nachladen (Rinde: Poly Haven CC0; Wedel: selbst gezeichnet)
  const L = new THREE.TextureLoader();
  L.load('assets/tex/frond.png', t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, MAX_ANISO); frondMat.map = t; frondMat.needsUpdate = true; });
  Promise.all(['bark_d.jpg', 'bark_n.jpg'].map((f, k) => new Promise((res, rej) => L.load('assets/tex/' + f, t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 6); if (!k) t.colorSpace = THREE.SRGBColorSpace; res(t); }, undefined, rej))))
    .then(([d, n]) => { barkMat.map = d; barkMat.normalMap = n; barkMat.color.set('#c2a888'); barkMat.needsUpdate = true; }).catch(() => {});
}
function buildLamps() {
  const g = newBuf();
  mergeInto(g, new THREE.CylinderGeometry(0.06, 0.1, 6.0, 8, 1, true), M4(0, 3.0, 0), '#2b2d33');
  mergeInto(g, new THREE.CylinderGeometry(0.16, 0.2, 0.5, 8, 1, true), M4(0, 0.25, 0), '#2b2d33');
  const arm = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new Vector3(0, 5.9, 0), new Vector3(0, 6.45, 0.2), new Vector3(0, 6.3, 1.35)), 8, 0.045, 5);
  mergeInto(g, arm, new Matrix4(), '#2b2d33');
  const shade = new THREE.SphereGeometry(0.32, 10, 4, 0, Math.PI * 2, 0, Math.PI / 2);
  mergeInto(g, shade, M4(0, 6.25, 1.42, 0, 1, 0.45, 1.3), '#2b2d33');
  const head = new THREE.SphereGeometry(0.22, 10, 3, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); head.scale(1, 0.4, 1.25); head.translate(0, 6.24, 1.42);
  const pole = new THREE.InstancedMesh(bufToGeo(g), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.6 }), lampList.length);
  const heads = new THREE.InstancedMesh(head, new THREE.MeshBasicMaterial({ color: '#ffd9a0' }), lampList.length);
  LAMP_HEADS = heads;
  lampList.forEach(([x, y, z, ry], i) => { const m = M4(x, y, z, ry); pole.setMatrixAt(i, m); heads.setMatrixAt(i, m); });
  pole.castShadow = true; scene.add(pole, heads);
}
function buildBushes() {
  const geo = new THREE.SphereGeometry(1, 13, 8), P = geo.attributes.position, v = new Vector3();
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i);
    const n = 1 + 0.13 * Math.sin(v.x * 5.1 + v.z * 2.3) * Math.cos(v.y * 4.7) + 0.08 * Math.sin(v.x * 11 + v.y * 9 + v.z * 7);
    v.multiplyScalar(n); if (v.y < -0.25) v.y = -0.25 + (v.y + 0.25) * 0.3; P.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals(); geo.translate(0, 0.25, 0);
  const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85 }), bushList.length);
  const greens = ['#4f8f3a', '#5ea043', '#3f7d35', '#6aa84f', '#7bb661'], col = new Color();
  bushList.forEach(([x, y, z, s], i) => {
    m.setMatrixAt(i, M4(x, y, z, rnd() * 6.28, s * (0.9 + rnd() * 0.3), s * (0.75 + rnd() * 0.2), s * (0.9 + rnd() * 0.3)));
    m.setColorAt(i, col.set(pick(greens)));
  });
  m.castShadow = true; m.receiveShadow = true; scene.add(m);
  // Blätterbüsche: viele Blattkarten in einer Kugel, Normalen nach außen (weiches Licht)
  new THREE.TextureLoader().load('assets/tex/leaves.png', tex => {
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = Math.min(4, MAX_ANISO);
    const pos = [], nor = [], uv = [], idx = [], v = new Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler();
    const card = (c, size) => {
      const n0 = c.clone(); n0.y = n0.y * 0.8 + 0.25; n0.normalize();
      e.set(rnd() * 6.28, rnd() * 6.28, rnd() * 6.28); q.setFromEuler(e);
      const b = pos.length / 3;
      for (const [u, w] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
        v.set((u - 0.5) * size, (w - 0.5) * size, 0).applyQuaternion(q).add(c);
        pos.push(v.x, v.y, v.z);
        const nn = v.clone(); nn.y = nn.y * 0.8 + 0.3; nn.normalize().lerp(n0, 0.5).normalize(); nor.push(nn.x, nn.y, nn.z);
        uv.push(u, w);
      }
      idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
    };
    for (let k = 0; k < 34; k++) {
      const t = rnd() * 6.28, p = Math.acos(1 - rnd() * 1.75), r = 0.45 + rnd() * 0.5;
      card(new Vector3(Math.sin(p) * Math.cos(t) * r, Math.cos(p) * r * 0.85 + 0.25, Math.sin(p) * Math.sin(t) * r), 0.85 + rnd() * 0.35);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const mat = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.75 });
    const leaves = new THREE.InstancedMesh(g, mat, bushList.length);
    const core = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: '#2c4d22', roughness: 1 }), bushList.length);
    const mt = new THREE.Matrix4(), tints = ['#ffffff', '#e8f2d8', '#d9ead0', '#f3f6dc', '#cfe2c4'];
    for (let i = 0; i < bushList.length; i++) {
      m.getMatrixAt(i, mt); leaves.setMatrixAt(i, mt);
      core.setMatrixAt(i, mt.clone().multiply(new THREE.Matrix4().makeScale(0.72, 0.68, 0.72)));
      leaves.setColorAt(i, col.set(pick(tints)));
    }
    leaves.castShadow = true; leaves.receiveShadow = true; core.receiveShadow = true;
    scene.add(leaves, core); m.visible = false;
  });
}

