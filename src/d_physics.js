// ===================================================================
// Teil D: Physik, Portale (Platzieren, Teleport, Darstellung)
// ===================================================================
const GRAV = 22, PW = 1.3, PH = 2.2;
function makeBody(pos, half, kind) { return { pos, half, vel: new Vector3(), onGround: false, wasGround: false, kind, ignore: null, inPortal: null, prevLz: 0, groundBox: null }; }

let qStamp = 1;
const _list = [];
function queryBoxes(minx, minz, maxx, maxz, self) {
  _list.length = 0; const st = ++qStamp;
  const x0 = Math.floor(minx / GCELL), x1 = Math.floor(maxx / GCELL), z0 = Math.floor(minz / GCELL), z1 = Math.floor(maxz / GCELL);
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
    const l = GRID.get(gkey(x, z)); if (!l) continue;
    for (const b of l) if (b._q !== st) { b._q = st; _list.push(b); }
  }
  for (const d of dynamics) if (d !== self && !d.off && d.max.x > minx && d.min.x < maxx && d.max.z > minz && d.min.z < maxz) _list.push(d);
  return _list;
}
const overlap = (p, h, b) => p.x + h.x > b.min.x + 1e-4 && p.x - h.x < b.max.x - 1e-4 && p.y + h.y > b.min.y + 1e-4 && p.y - h.y < b.max.y - 1e-4 && p.z + h.z > b.min.z + 1e-4 && p.z - h.z < b.max.z - 1e-4;
function blocks(body, b) {
  if (!b.solid || b.off) return false;
  if (body.ignore && body.ignore.has(b)) return false;
  if (b.crate) { if (b.crate.body === body) return false; if (b.crate.held && body.kind === 'player') return false; if (body.kind === 'crate' && body.crate.held && b.crate.held) return false; }
  if (b.tag === 'car' && body.kind === 'player' && b.dyn) return false;     // fahrende Autos schubsen statt blockieren
  return true;
}
function freeAt(body, x, y, z, list) {
  const p = _fv.set(x, y, z);
  for (const b of list) if (blocks(body, b) && overlap(p, body.half, b)) return false;
  return true;
}
const _fv = new Vector3();
function moveAxis(body, axis, d, list) {
  if (d === 0) return false;
  const p = body.pos, h = body.half; p[axis] += d;
  let hit = false;
  for (const b of list) {
    if (!blocks(body, b) || !overlap(p, h, b)) continue;
    if (axis !== 'y' && body.wasGround && body.kind !== 'crateHeld') {
      const rise = b.max.y - (p.y - h.y);
      if (rise > 0 && rise <= 0.45 && freeAt(body, p.x, p.y + rise + 0.01, p.z, list)) { p.y += rise + 0.01; continue; }
    }
    if (d > 0) p[axis] = b.min[axis] - h[axis] - 1e-4; else p[axis] = b.max[axis] + h[axis] + 1e-4;
    hit = true;
    if (axis === 'y' && d < 0) body.groundBox = b;
  }
  return hit;
}
function stepBody(body, dt) {
  const v = body.vel;
  const dist = Math.max(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z)) * dt;
  const n = Math.min(16, Math.max(1, Math.ceil(dist / 0.1)));
  const sdt = dt / n;
  body.wasGround = body.onGround; body.onGround = false; body.groundBox = null;
  let tele = null;
  for (let i = 0; i < n; i++) {
    portalRegion(body);
    const ex = body.half.x + 0.6, ez = body.half.z + 0.6;
    const list = queryBoxes(body.pos.x - ex + Math.min(0, v.x * sdt), body.pos.z - ez + Math.min(0, v.z * sdt), body.pos.x + ex + Math.max(0, v.x * sdt), body.pos.z + ez + Math.max(0, v.z * sdt), body.kind === 'crate' ? body.crate.box : null);
    const ox = body.pos.x, oz = body.pos.z;
    if (moveAxis(body, 'x', v.x * sdt, list)) v.x = 0;
    if (moveAxis(body, 'z', v.z * sdt, list)) v.z = 0;
    const dy = v.y * sdt;
    if (moveAxis(body, 'y', dy, list)) { if (dy < 0) { body.onGround = true; body.wasGround = true; } v.y = 0; }
    if (VAL.h) terrainStep(body, v, ox, oz);   // Gelände im Palmera Valley
    const t = portalCross(body);
    if (t) tele = t;
  }
  return tele;
}
function depenetrate(body, dir) {
  for (let k = 0; k < 40; k++) {
    portalRegion(body);
    const list = queryBoxes(body.pos.x - 2, body.pos.z - 2, body.pos.x + 2, body.pos.z + 2, body.kind === 'crate' ? body.crate.box : null);
    let bad = false; for (const b of list) if (blocks(body, b) && overlap(body.pos, body.half, b)) { bad = true; break; }
    if (!bad) return;
    body.pos.addScaledVector(dir, 0.05);
  }
}

// ---------- Raycast ----------
function rayBox(o, d, b, tmax) {
  let t0 = 0, t1 = tmax, ax = -1, sg = 0;
  for (let i = 0; i < 3; i++) {
    const k = i === 0 ? 'x' : i === 1 ? 'y' : 'z';
    if (Math.abs(d[k]) < 1e-9) { if (o[k] < b.min[k] || o[k] > b.max[k]) return null; continue; }
    let ta = (b.min[k] - o[k]) / d[k], tb = (b.max[k] - o[k]) / d[k], s = -1;
    if (ta > tb) { const tmp = ta; ta = tb; tb = tmp; s = 1; }
    if (ta > t0) { t0 = ta; ax = i; sg = s; }
    if (tb < t1) t1 = tb;
    if (t0 > t1) return null;
  }
  if (ax < 0) return null;
  return { t: t0, ax, sg };
}
const AXES = [new Vector3(1, 0, 0), new Vector3(0, 1, 0), new Vector3(0, 0, 1)];
function raycast(o, d, maxT, opt = {}) {
  let best = null;
  const test = b => {
    if (!b.solid || b.off) return;
    if (opt.shot && b.shoot) return;
    if (opt.skip && opt.skip(b)) return;
    const r = rayBox(o, d, b, best ? best.t : maxT);
    if (r && (!best || r.t < best.t)) best = { t: r.t, b, ax: r.ax, sg: r.sg };
  };
  if (maxT < 12) { const e = o.clone().addScaledVector(d, maxT); const l = queryBoxes(Math.min(o.x, e.x) - 1, Math.min(o.z, e.z) - 1, Math.max(o.x, e.x) + 1, Math.max(o.z, e.z) + 1); for (const b of l) test(b); }
  else { for (const b of colliders) test(b); for (const b of dynamics) test(b); }
  if (VAL.h && !(opt.skip && opt.skip(VAL.box))) { const r = terrainRay(o, d, best ? best.t : maxT); if (r) best = { t: r.t, b: VAL.box, ax: 1, sg: 1, terr: true }; }
  if (!best) return null;
  best.point = o.clone().addScaledVector(d, best.t);
  best.normal = best.terr ? valleyNormal(best.point.x, best.point.z) : AXES[best.ax].clone().multiplyScalar(best.sg);
  return best;
}
function pointSolid(p, except) {
  if (VAL.h) { const g = valleyY(p.x, p.z); if (g !== null && p.y < g - 0.02) return true; }
  const l = queryBoxes(p.x - 0.1, p.z - 0.1, p.x + 0.1, p.z + 0.1);
  for (const b of l) if (b !== except && b.solid && !b.off && !b.shoot && !b.crate && b.tag !== 'car' && p.x > b.min.x && p.x < b.max.x && p.y > b.min.y && p.y < b.max.y && p.z > b.min.z && p.z < b.max.z) return true;
  return false;
}

// ---------- Portale ----------
const PALETTES = [['#26e6ff', '#ff3f8e'], ['#7dff6a', '#ffd23f'], ['#b27dff', '#ff8a3d'], ['#3d7bff', '#ff3b3b'], ['#ffffff', '#ff66ff'], ['#00ffb3', '#ff006e'], ['#a0ff00', '#00b3ff'], ['#ffb3c6', '#5cffd6']];
const portals = [];
const ROT_Y_PI = new Matrix4().makeRotationY(Math.PI);
const portalPlaneGeo = new THREE.PlaneGeometry(PW, PH);
const portalCupGeo = new THREE.BoxGeometry(PW * 0.98, PH * 0.98, 0.7); portalCupGeo.translate(0, 0, -0.35);
const PORTAL_VS = 'varying vec2 vu; void main(){ vu = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }';
const PORTAL_FS = (cup, fallback) => `varying vec2 vu; uniform sampler2D map; uniform vec2 res; uniform vec3 col; uniform float t, linked, open;
void main(){
  vec2 p = vu*2.-1.; float d = ${cup ? '0.5' : 'length(p)/max(open,.001)'};
  ${cup ? '' : 'if (d > 1.) discard;'}
  vec3 c; float a = atan(p.y, p.x);
  if (linked > .5 ${fallback ? '&& false' : ''}) c = texture2D(map, gl_FragCoord.xy/res).rgb;
  else { float sw = sin(a*5. + d*14. - t*6.)*.5+.5; c = mix(col*.15, col*.9, sw*(1.-d*.6)); }
  ${cup ? '' : 'float rim = smoothstep(.78, 1., d); float fl = .7+.3*sin(a*9.+t*8.)+.15*sin(a*23.-t*13.); c = mix(c, col*2.4*fl, rim);'}
  gl_FragColor = vec4(c, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
class Portal {
  constructor(owner, slot, color) {
    this.owner = owner; this.slot = slot; this.color = new Color(color); this.placed = false; this.partner = null;
    this.pos = new Vector3(); this.n = new Vector3(0, 0, 1); this.up = new Vector3(0, 1, 0); this.right = new Vector3(1, 0, 0);
    this.mat = new Matrix4(); this.matInv = new Matrix4(); this.quat = new Quaternion(); this.ignore = new Set(); this.host = null;
    this.uni = { map: { value: null }, res: { value: new THREE.Vector2(1, 1) }, col: { value: this.color }, t: { value: 0 }, linked: { value: 0 }, open: { value: 0 } };
    const fbUni = { map: { value: null }, res: this.uni.res, col: this.uni.col, t: this.uni.t, linked: { value: 0 }, open: this.uni.open };
    const mk = (cup, fb) => new THREE.ShaderMaterial({ uniforms: fb ? fbUni : this.uni, vertexShader: PORTAL_VS, fragmentShader: PORTAL_FS(cup, fb), side: cup ? THREE.BackSide : THREE.FrontSide });
    this.matFront = mk(false, false); this.matCup = mk(true, false); this.matFallback = mk(false, true); this.matCupFallback = mk(true, true);
    this.group = new THREE.Group(); this.group.visible = false;
    this.front = new THREE.Mesh(portalPlaneGeo, this.matFront); this.front.position.z = 0.012; this.group.add(this.front);
    this.cup = new THREE.Mesh(portalCupGeo, this.matCup); this.group.add(this.cup);
    this.light = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW_TEX, color: this.color, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.light.scale.set(3.2, 3.6, 1); this.light.position.z = 0.25; this.group.add(this.light);
    scene.add(this.group);
    this.rt = null; this.openT = 0; this.closing = 0;
    portals.push(this);
  }
  linked() { return this.placed && this.partner && this.partner.placed; }
  set(pos, n, up) {
    this.pos.copy(pos); this.n.copy(n); this.up.copy(up); this.right.crossVectors(up, n).normalize();
    this.mat.makeBasis(this.right, this.up, this.n).setPosition(pos); this.matInv.copy(this.mat).invert();
    this.quat.setFromRotationMatrix(this.mat);
    this.group.position.copy(pos); this.group.quaternion.copy(this.quat); this.group.visible = true;
    if (!this.placed) this.openT = 0;
    this.placed = true; this.closing = 0;
    // Boxen im "Tunnel" hinter dem Portal ignorieren, solange ein Körper drinsteckt
    this.ignore.clear();
    const ext = new Vector3(), add = (v, s) => ext.set(ext.x + Math.abs(v.x) * s, ext.y + Math.abs(v.y) * s, ext.z + Math.abs(v.z) * s);
    add(this.right, PW / 2 - 0.05); add(this.up, PH / 2 - 0.05); add(this.n, 1.6);
    const c = pos.clone().addScaledVector(n, -1.55);
    const mn = c.clone().sub(ext), mx = c.clone().add(ext);
    const l = queryBoxes(mn.x, mn.z, mx.x, mx.z);
    for (const b of l) if (!b.dyn && b.solid && b.max.x > mn.x && b.min.x < mx.x && b.max.y > mn.y && b.min.y < mx.y && b.max.z > mn.z && b.min.z < mx.z) this.ignore.add(b);
  }
  close(anim = true) { if (!this.placed) return; this.placed = false; if (anim) this.closing = 1; else this.group.visible = false; }
}
const myPortals = [new Portal(0, 0, PALETTES[0][0]), new Portal(0, 1, PALETTES[0][1])];
myPortals[0].partner = myPortals[1]; myPortals[1].partner = myPortals[0];
function setMyPalette(i) {
  const pal = PALETTES[i % PALETTES.length];
  myPortals[0].color.set(pal[0]); myPortals[1].color.set(pal[1]);
  myPortals[0].light.material.color.set(pal[0]); myPortals[1].light.material.color.set(pal[1]);
  document.documentElement.style.setProperty('--cy', pal[0]); document.documentElement.style.setProperty('--pk', pal[1]);
}

function portalRegion(body) {
  body.ignore = null; body.inPortal = null;
  for (const p of portals) {
    if (!p.linked()) continue;
    const d = _rv.subVectors(body.pos, p.pos);
    const lx = d.dot(p.right), ly = d.dot(p.up), lz = d.dot(p.n);
    const ex = Math.abs(p.right.x) * body.half.x + Math.abs(p.right.y) * body.half.y + Math.abs(p.right.z) * body.half.z;
    const ey = Math.abs(p.up.x) * body.half.x + Math.abs(p.up.y) * body.half.y + Math.abs(p.up.z) * body.half.z;
    const ez = Math.abs(p.n.x) * body.half.x + Math.abs(p.n.y) * body.half.y + Math.abs(p.n.z) * body.half.z;
    if (Math.abs(lx) + ex * 0.5 <= PW / 2 + 0.02 && Math.abs(ly) + ey * 0.5 <= PH / 2 + 0.02 && lz < ez + 0.35 && lz > -1.6) {
      body.ignore = p.ignore; body.inPortal = p; body.prevLz = lz; return;
    }
  }
}
const _rv = new Vector3();
function portalCross(body) {
  const p = body.inPortal; if (!p || !p.linked()) return null;
  const lz = _rv.subVectors(body.pos, p.pos).dot(p.n);
  if (body.prevLz >= 0 && lz < 0) { const q = teleportBody(body, p, p.partner); return { from: p, to: p.partner, q }; }
  return null;
}
function portalMatrix(a, b, out = new Matrix4()) { return out.multiplyMatrices(b.mat, ROT_Y_PI).multiply(a.matInv); }
const _pm = new Matrix4();
function teleportBody(body, a, b) {
  portalMatrix(a, b, _pm);
  body.pos.applyMatrix4(_pm);
  const q = new Quaternion().setFromRotationMatrix(_pm);
  body.vel.applyQuaternion(q);
  const lz = _rv.subVectors(body.pos, b.pos).dot(b.n);
  if (lz < 0.03) body.pos.addScaledVector(b.n, 0.03 - lz);
  const vn = body.vel.dot(b.n), minOut = b.n.y > 0.7 ? 7.5 : 1.2;
  if (vn < minOut) body.vel.addScaledVector(b.n, minOut - vn);
  depenetrate(body, b.n);
  portalRegion(body); body.prevLz = Math.max(body.prevLz, 0);
  return q;
}
// Trichter-Effekt über Bodenportalen
function portalFunnel(body, dt) {
  if (body.onGround) return;
  for (const p of portals) {
    if (!p.linked() || p.n.y < 0.9) continue;
    const d = _rv.subVectors(body.pos, p.pos), lz = d.dot(p.n);
    if (lz < 0 || lz > 30 || body.vel.dot(p.n) > -3) continue;
    const lx = d.dot(p.right), ly = d.dot(p.up);
    if (lx * lx + ly * ly > 2.6 * 2.6) continue;
    const vr = body.vel.dot(p.right), vu = body.vel.dot(p.up);
    body.vel.addScaledVector(p.right, (-lx * 5 - vr * 3) * dt).addScaledVector(p.up, (-ly * 5 - vu * 3) * dt);
  }
}

// Portal setzen
function placePortal(portal, origin, dir) {
  const hit = raycast(origin, dir, 300, { shot: true, skip: b => b.tag === 'player' });
  if (!hit) return { ok: false, why: 'leer' };
  if (!hit.b.portal) return { ok: false, why: 'fläche', point: hit.point, normal: hit.normal };
  const n = hit.normal, b = hit.b;
  let up;
  if (Math.abs(n.y) > 0.5) {
    const f = new Vector3(dir.x, 0, dir.z); if (f.lengthSq() < 1e-6) f.set(0, 0, -1);
    up = Math.abs(f.x) > Math.abs(f.z) ? new Vector3(Math.sign(f.x), 0, 0) : new Vector3(0, 0, Math.sign(f.z));
  } else up = new Vector3(0, 1, 0);
  const right = new Vector3().crossVectors(up, n);
  const c = hit.point.clone();
  const fit = (axisVec, half) => {
    const k = Math.abs(axisVec.x) > 0.5 ? 'x' : Math.abs(axisVec.y) > 0.5 ? 'y' : 'z';
    const lo = b.min[k] + half, hi = b.max[k] - half;
    if (lo > hi + 1e-6) return false;
    c[k] = clamp(c[k], lo, hi); return true;
  };
  if (!fit(right, PW / 2) || !fit(up, PH / 2)) return { ok: false, why: 'klein', point: hit.point, normal: n };
  const nk = Math.abs(n.x) > 0.5 ? 'x' : Math.abs(n.y) > 0.5 ? 'y' : 'z';
  c[nk] = n[nk] > 0 ? b.max[nk] : b.min[nk];
  // Wandportale nach unten auf den Boden einrasten
  if (Math.abs(n.y) < 0.5) {
    const probe = c.clone().addScaledVector(n, 0.45); probe.y = c.y + 0.2;
    const fh = raycast(probe, new Vector3(0, -1, 0), 4, { skip: bb => bb.shoot || bb.crate || bb.dyn });
    if (fh) {
      const bottom = c.y - PH / 2, gap = bottom - fh.point.y;
      if (gap < 1.25 && gap > -1.5) {
        const ny = fh.point.y + PH / 2;
        if (ny >= b.min.y + PH / 2 - 0.01 && ny <= b.max.y - PH / 2 + 0.01) c.y = ny;
        else if (gap < 0) return { ok: false, why: 'klein', point: hit.point, normal: n };
      }
    }
  }
  // Überlappung mit anderen Portalen auf derselben Ebene → wegschieben
  for (const o of portals) {
    if (o === portal || !o.placed || o.n.dot(n) < 0.99 || Math.abs(_rv.subVectors(o.pos, c).dot(n)) > 0.05) continue;
    const d = _rv.subVectors(c, o.pos), dr = d.dot(right), du = d.dot(up);
    const ow = Math.abs(o.right.dot(right)) > 0.5 ? PW : PH, oh = Math.abs(o.up.dot(up)) > 0.5 ? PH : PW;
    const needR = (PW + ow) / 2 + 0.02, needU = (PH + oh) / 2 + 0.02;
    if (Math.abs(dr) < needR && Math.abs(du) < needU) {
      if (needR - Math.abs(dr) < needU - Math.abs(du)) c.addScaledVector(right, (Math.sign(dr) || 1) * (needR - Math.abs(dr)));
      else c.addScaledVector(up, (Math.sign(du) || 1) * (needU - Math.abs(du)));
      if (!fit(right, PW / 2) || !fit(up, PH / 2)) return { ok: false, why: 'belegt', point: hit.point, normal: n };
      const d2 = _rv.subVectors(c, o.pos);
      if (Math.abs(d2.dot(right)) < needR - 0.01 && Math.abs(d2.dot(up)) < needU - 0.01) return { ok: false, why: 'belegt', point: hit.point, normal: n };
    }
  }
  // Rand prüfen
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [0, 1], [-1, 0], [1, 0]]) {
    const q = c.clone().addScaledVector(right, sx * (PW / 2 - 0.08)).addScaledVector(up, sy * (PH / 2 - 0.08)).addScaledVector(n, 0.08);
    if (pointSolid(q, b)) return { ok: false, why: 'belegt', point: hit.point, normal: n };
  }
  portal.set(c, n, up); portal.host = b;
  return { ok: true, point: c, normal: n };
}

// ---------- Portal-Ansichten rendern ----------
const vcam = new THREE.PerspectiveCamera(); vcam.matrixAutoUpdate = false; vcam.layers.disableAll(); vcam.layers.enable(0); vcam.layers.enable(2);
const _sub = new Matrix4(), _clip = new THREE.Plane(), _frus = new THREE.Frustum(), _pv = new Matrix4(), _sph = new THREE.Sphere(), _corner = new Vector3();
function ensureRT(p) {
  const w = Math.max(2, Math.floor(renderer.domElement.width * Q.portal)), h = Math.max(2, Math.floor(renderer.domElement.height * Q.portal));
  if (!p.rt) p.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: Q.samples });
  else if (p.rt.width !== w || p.rt.height !== h) p.rt.setSize(w, h);
  p.uni.map.value = p.rt.texture; p.uni.res.value.set(renderer.domElement.width, renderer.domElement.height);
}
function renderPortalViews() {
  camera.updateMatrixWorld();
  _pv.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); _frus.setFromProjectionMatrix(_pv);
  const cand = [];
  for (const p of portals) {
    p.uni.linked.value = p.linked() ? 1 : 0;
    if (!p.linked() || !p.group.visible) continue;
    const toCam = _rv.subVectors(camera.position, p.pos);
    if (toCam.dot(p.n) < -0.75) continue;
    const dist = toCam.length(); if (dist > 160) { p.uni.linked.value = 0; continue; }
    _sph.set(p.pos, 1.4); if (!_frus.intersectsSphere(_sph)) continue;
    cand.push([dist, p]);
  }
  cand.sort((a, b) => a[0] - b[0]);
  const maxViews = Q.portal < 0.6 ? 2 : Q.portal < 0.9 ? 4 : 6;
  cand.slice(maxViews).forEach(([, p]) => p.uni.linked.value = 0);
  const list = cand.slice(0, maxViews).map(c => c[1]);
  if (!list.length) return;
  for (const p of portals) { p.front.material = p.matFallback; p.cup.material = p.matCupFallback; p.light.visible = false; }
  const W = renderer.domElement.width, H = renderer.domElement.height;
  const far = scene.fog ? Math.min(camera.far, scene.fog.far + 60) : camera.far;
  for (const p of list) {
    ensureRT(p);
    portalMatrix(p, p.partner, vcam.matrix).multiply(camera.matrixWorld);
    vcam.projectionMatrix.copy(camera.projectionMatrix);
    { const e = vcam.projectionMatrix.elements, n0 = camera.near; e[10] = -(far + n0) / (far - n0); e[14] = -2 * far * n0 / (far - n0); }   // gleiche Optik, nur bis zum Nebelende
    vcam.projectionMatrixInverse.copy(vcam.projectionMatrix).invert();
    vcam.updateMatrixWorld(true);
    _pvHide(vcam.matrixWorld.elements[12], vcam.matrixWorld.elements[13], vcam.matrixWorld.elements[14]);
    _clip.setFromNormalAndCoplanarPoint(p.partner.n, _corner.copy(p.partner.pos).addScaledVector(p.partner.n, -0.015));
    // Scissor auf die Bildschirmfläche des Portals
    let x0 = 1, y0 = 1, x1 = -1, y1 = -1, behind = false;
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      _corner.copy(p.pos).addScaledVector(p.right, sx * PW / 2).addScaledVector(p.up, sy * PH / 2);
      const v4 = new THREE.Vector4(_corner.x, _corner.y, _corner.z, 1).applyMatrix4(_pv);
      if (v4.w <= 0.05) { behind = true; break; }
      x0 = Math.min(x0, v4.x / v4.w); x1 = Math.max(x1, v4.x / v4.w); y0 = Math.min(y0, v4.y / v4.w); y1 = Math.max(y1, v4.y / v4.w);
    }
    const rw = p.rt.width, rh = p.rt.height;
    // winzige Portale in der Ferne (unter 0,3 % des Bildes) zeigen nur ihr Leuchten statt einer eigenen Ansicht
    if (!behind && (x1 - x0) * (y1 - y0) < 0.012 && camera.position.distanceTo(p.pos) > 20) { p.uni.linked.value = 0; continue; }
    if (behind) { p.rt.scissor.set(0, 0, rw, rh); p.rt.viewport.set(0, 0, rw, rh); }
    else {
      const sx0 = Math.max(0, Math.floor((x0 * 0.5 + 0.5) * rw) - 2), sy0 = Math.max(0, Math.floor((y0 * 0.5 + 0.5) * rh) - 2);
      const sx1 = Math.min(rw, Math.ceil((x1 * 0.5 + 0.5) * rw) + 2), sy1 = Math.min(rh, Math.ceil((y1 * 0.5 + 0.5) * rh) + 2);
      if (sx1 <= sx0 || sy1 <= sy0) continue;
      p.rt.scissor.set(sx0, sy0, sx1 - sx0, sy1 - sy0); p.rt.viewport.set(0, 0, rw, rh);
      { p.rt.viewport.copy(p.rt.scissor);
      // Nur den Bildausschnitt des Portals rechnen: Teil-Frustum in genau diesen Pixelbereich. Das Bild ist dasselbe,
      // aber alles außerhalb des Portalrahmens fällt schon beim Aussortieren weg (spart die meisten Zeichenaufrufe)
      const nx0 = sx0 / rw * 2 - 1, nx1 = sx1 / rw * 2 - 1, ny0 = sy0 / rh * 2 - 1, ny1 = sy1 / rh * 2 - 1, dx = nx1 - nx0, dy = ny1 - ny0;
      _sub.set(2 / dx, 0, 0, -(nx1 + nx0) / dx, 0, 2 / dy, 0, -(ny1 + ny0) / dy, 0, 0, 1, 0, 0, 0, 0, 1);
      vcam.projectionMatrix.premultiply(_sub); vcam.projectionMatrixInverse.copy(vcam.projectionMatrix).invert(); }
    }
    p.rt.scissorTest = true;
    renderer.clippingPlanes = [_clip];
    renderer.setRenderTarget(p.rt); renderer.clear();
    renderer.render(scene, vcam);
  }
  renderer.clippingPlanes = []; renderer.setRenderTarget(null);
  _pvHide(null);
  for (const p of portals) { p.front.material = p.matFront; p.cup.material = p.matCup; p.light.visible = true; p.uni.res.value.set(W, H); }
}
// Passanten, die von der Kamera der Portal-Ansicht weiter als 45 m weg sind, dort nicht zeichnen (jede Figur kostet mehrere
// Zeichenaufrufe mit Skelett); nach den Portal-Ansichten wieder einblenden
const _pvHidden = [];
function _pvHide(x, y, z) {
  for (const o of _pvHidden) o.visible = true; _pvHidden.length = 0;
  if (x === null || typeof npcs === 'undefined') return;
  for (const n of npcs) { const g = n.g; if (!g || !g.visible) continue; const dx = g.position.x - x, dz = g.position.z - z; if (dx * dx + dz * dz > 45 * 45) { g.visible = false; _pvHidden.push(g); } }
}

// Die Varianten eines Objekts für die Portal-Ansicht (mit Schnittebene, ins Zwischenbild) vorab übersetzen: Figuren und
// Autos, die erst später geladen werden, ließen das Spiel sonst kurz hängen, sobald man sie zum ersten Mal durch ein Portal sieht
let _warmRT = null;
function compileForPortals(obj) {
  if (!_warmRT) _warmRT = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
  const old = renderer.getRenderTarget(), oc = renderer.clippingPlanes;
  vcam.matrix.copy(camera.matrixWorld); vcam.projectionMatrix.copy(camera.projectionMatrix); vcam.projectionMatrixInverse.copy(camera.projectionMatrixInverse); vcam.updateMatrixWorld(true);
  let set = new Set();
  try {
    renderer.clippingPlanes = [_clip.set(new Vector3(0, 1, 0), 1e5)];
    renderer.setRenderTarget(_warmRT); renderer.render(_warmScene, vcam);   // stellt Schnittebene und Zielbild ein
    set = renderer.compile(obj, vcam, scene);
  } catch (e) { }
  renderer.clippingPlanes = oc; renderer.setRenderTarget(old);
  return set;
}
// Shader für die Portal-Ansicht vorab übersetzen (mit Schnittebene und Zwischenbild): sonst hängt das Spiel kurz,
// sobald das zweite Portal steht und zum ersten Mal durch ein Portal gerendert wird
const _warmScene = new THREE.Scene();
let _warmBusy = false;
function warmPortalShaders() {
  if (_warmBusy) return; _warmBusy = true;
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: Q.samples });
  vcam.matrix.copy(camera.matrixWorld); vcam.projectionMatrix.copy(camera.projectionMatrix); vcam.projectionMatrixInverse.copy(camera.projectionMatrixInverse); vcam.updateMatrixWorld(true);
  renderer.clippingPlanes = [_clip.set(new Vector3(0, 1, 0), 1e5)];
  renderer.setRenderTarget(rt); renderer.render(_warmScene, vcam);   // stellt die Schnittebene ein
  let done;
  for (const p of portals) { p.front.material = p.matFallback; p.cup.material = p.matCupFallback; }   // Portale erscheinen in Portal-Ansichten mit Ersatzmaterial
  // wie renderer.compileAsync, aber ohne Fehler, wenn in der Zeit Materialien freigegeben werden (Figur umgezogen)
  try {
    const set = renderer.compile(scene, vcam);
    done = new Promise(res => { const poll = () => { for (const m of set) { const pr = renderer.properties.get(m).currentProgram; if (!pr || !pr.isReady || pr.isReady()) set.delete(m); } if (set.size) setTimeout(poll, 10); else res(); }; poll(); });
  } catch (e) { done = Promise.resolve(); }
  for (const p of portals) { p.front.material = p.matFront; p.cup.material = p.matCup; }
  renderer.clippingPlanes = []; renderer.setRenderTarget(null);
  Promise.resolve(done).catch(() => { }).finally(() => { rt.dispose(); _warmBusy = false; });
  for (const p of myPortals) ensureRT(p);   // Zwischenbilder der eigenen Portale schon anlegen
  // Texturen vorab auf die Grafikkarte laden (in kleinen Portionen), damit neue Blickwinkel nicht ruckeln
  const tex = new Set();
  scene.traverse(o => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) for (const v of Object.values(m)) if (v && v.isTexture && !v.isRenderTargetTexture) tex.add(v); });
  const list = [...tex];
  const step = () => { for (let i = 0; i < 6 && list.length; i++) { try { renderer.initTexture(list.pop()); } catch (e) { } } if (list.length) setTimeout(step, 16); };
  step();
}

// ---------- Partikel & Schusslinie ----------
const particles = [];
function burst(pos, color, count = 18, speed = 4, life = 0.6, size = 0.35) {
  for (let i = 0; i < count; i++) {
    let s = particles.find(p => p.life <= 0);
    if (!s) { if (particles.length > 260) break; s = { spr: new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW_TEX, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })), life: 0 }; scene.add(s.spr); particles.push(s); }
    s.spr.material.color.set(color); s.spr.position.copy(pos); s.spr.visible = true;
    s.vel = new Vector3(rnd() - 0.5, rnd() - 0.3, rnd() - 0.5).normalize().multiplyScalar(speed * (0.3 + rnd()));
    s.life = s.max = life * (0.6 + rnd() * 0.6); s.size = size;
  }
}
function updateParticles(dt) {
  for (const s of particles) {
    if (s.life <= 0) continue;
    s.life -= dt; if (s.life <= 0) { s.spr.visible = false; continue; }
    s.vel.y -= 4 * dt; s.spr.position.addScaledVector(s.vel, dt);
    const k = s.life / s.max; s.spr.material.opacity = k; s.spr.scale.setScalar(s.size * (0.5 + k));
  }
}
const tracer = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1, 5, 1, true), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
tracer.visible = false; scene.add(tracer); let tracerT = 0;
function showTracer(a, b, col) {
  const len = a.distanceTo(b); tracer.scale.set(1, len, 1); tracer.position.copy(a).add(b).multiplyScalar(0.5);
  tracer.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), b.clone().sub(a).normalize()); tracer.material.color.set(col); tracer.visible = true; tracerT = 0.12;
}
