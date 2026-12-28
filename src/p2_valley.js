// ===================================================================
// Teil P2: Palmera Valley – ein Tal nördlich der Stadt mit echtem Gelände.
// Durch ein Tor in der Nordmauer (Neon Street) führt die kurvige Valley Road
// hinauf bis zum See mit Aussichtspunkt. Am Hang: Villen mit Pool, ein Weinberg,
// der PALMERA-VALLEY-Schriftzug und ein Funkmast. Unten am Taleingang: Platz mit
// Burger Bro's und Scooter-Station. Vier Nebenaufgaben.
// Das Gelände ist ein Höhenraster; die Physik (d_physics) und der Strahltest
// fragen es zusätzlich zu den Kollisionsboxen ab.
// ===================================================================
const VAL = { x0: -250, x1: 130, z0: -470, z1: -147, cell: 2, nx: 0, nz: 0, h: null, maxH: 0, road: [], pads: [], villas: [], box: null, rings: [], crates: [], fuses: [], sign: null, t: 0 };
VAL.box = { min: new Vector3(VAL.x0, -10, VAL.z0), max: new Vector3(VAL.x1, 120, VAL.z1), solid: true, mat: 'grass', top: 'grass', terrain: true, portal: false, shoot: false };
const VSQ = { x0: -66, x1: 10, z0: -192, z1: -147 };   // flacher Platz am Taleingang
const VLAKE = { x: 80, z: -430, r: 19, y: 0 };
const VVINE = { x0: 6, x1: 46, z0: -236, z1: -196 };
const VTERR = { x0: -127, x1: -73, z0: -206, z1: -195, y: 27 };
const VMAST = { x: -50, z: -206 };   // Funkmast   // Terrasse für den Schriftzug
const inValley = p => p.x > VAL.x0 && p.x < VAL.x1 && p.z > VAL.z0 && p.z < VAL.z1 - 0.5;
function valleyY(x, z) {
  const H = VAL.h; if (!H) return null;
  if (x < VAL.x0 || x > VAL.x1 || z < VAL.z0 || z > VAL.z1) return null;
  const fx = (x - VAL.x0) / VAL.cell, fz = (z - VAL.z0) / VAL.cell, nx = VAL.nx;
  const i = Math.min(nx - 2, Math.max(0, Math.floor(fx))), j = Math.min(VAL.nz - 2, Math.max(0, Math.floor(fz))), u = fx - i, v = fz - j;
  const a = H[j * nx + i], b = H[j * nx + i + 1], c = H[(j + 1) * nx + i], d = H[(j + 1) * nx + i + 1];
  // genau wie die Dreiecke des Geländes (Diagonale b–c), damit Füße weder versinken noch schweben
  return u + v <= 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
}
function valleyNormal(x, z) { const e = 0.8, hx = valleyY(x + e, z) - valleyY(x - e, z), hz = valleyY(x, z + e) - valleyY(x, z - e); return new Vector3(-hx, 2 * e, -hz).normalize(); }
// ---------- Physik: Boden nachführen, zu steile Hänge wirken wie eine Wand ----------
function terrainStep(body, v, ox, oz) {
  const p = body.pos; if (p.x < VAL.x0 || p.x > VAL.x1 || p.z < VAL.z0 || p.z > VAL.z1) return;
  const g = valleyY(p.x, p.z), foot = p.y - body.half.y, rise = g - foot;
  if (rise > 0) {
    const hz = Math.hypot(p.x - ox, p.z - oz);
    const air = !body.wasGround;   // in der Luft: Landung am Hang ist keine Wand (sonst wird man zurückgeworfen)
    if (hz > 1e-4 && rise > (air ? Math.max(0.7, hz * 1.05) : Math.max(0.08, hz * 1.05)) && rise < 3) {
      p.x = ox; p.z = oz; v.x = 0; v.z = 0;
      const g2 = valleyY(ox, oz); if (g2 > foot) { p.y = g2 + body.half.y; if (v.y < 0) v.y = 0; body.onGround = body.wasGround = true; body.groundBox = VAL.box; }
      return;
    }
    p.y = g + body.half.y; if (v.y < 0) v.y = 0; body.onGround = body.wasGround = true; body.groundBox = VAL.box;
  } else if (rise > -0.3 && body.wasGround && v.y <= 0.5 && body.kind !== 'crateHeld') {
    // Steht man auf einer Platte oder einem Gehweg über dem Gelände, bleibt man oben (sonst zog es einen ins Pflaster: Roller versank 15 cm)
    if (body.groundBox && body.groundBox !== VAL.box) return;
    const h = body.half, L = queryBoxes(p.x - h.x, p.z - h.z, p.x + h.x, p.z + h.z); let top = null, tb = null;
    for (const b of L) if (blocks(body, b) && b.max.y > g + 0.005 && b.max.y <= foot + 0.05 && b.max.y > foot - 0.3 && b.min.y < b.max.y - 0.02 && p.x + h.x > b.min.x && p.x - h.x < b.max.x && p.z + h.z > b.min.z && p.z - h.z < b.max.z && (top === null || b.max.y > top)) { top = b.max.y; tb = b; }
    if (top !== null) { p.y = top + h.y + 1e-4; if (v.y < 0) v.y = 0; body.onGround = true; body.groundBox = tb; return; }
    p.y = g + body.half.y; if (v.y < 0) v.y = 0; body.onGround = true; body.groundBox = VAL.box;
  }
}
// Strahl gegen das Gelände: grob abtasten, dann halbieren
function terrainRay(o, d, maxT) {
  if (!VAL.h) return null;
  let t0 = 0, t1 = maxT;
  for (const [oc, dc, lo, hi] of [[o.x, d.x, VAL.x0, VAL.x1], [o.z, d.z, VAL.z0, VAL.z1]]) {
    if (Math.abs(dc) < 1e-9) { if (oc < lo || oc > hi) return null; continue; }
    let a = (lo - oc) / dc, b = (hi - oc) / dc; if (a > b) { const q = a; a = b; b = q; }
    t0 = Math.max(t0, a); t1 = Math.min(t1, b); if (t0 > t1) return null;
  }
  if (Math.min(o.y + d.y * t0, o.y + d.y * t1) > VAL.maxH) return null;
  const f = t => o.y + d.y * t - valleyY(o.x + d.x * t, o.z + d.z * t);
  if (f(t0) < 0) return { t: t0 };
  const step = t1 - t0 > 60 ? 1 : 0.35;
  for (let pt = t0, t = t0 + step; ; pt = t, t += step) {
    if (t > t1) t = t1;
    if (f(t) < 0) { let a = pt, b = t; for (let k = 0; k < 10; k++) { const m = (a + b) / 2; if (f(m) < 0) b = m; else a = m; } return { t: a }; }
    if (t >= t1) return null;
  }
}
// ---------- Straße ----------
function valleyRoadY(s) { const u = Math.max(0, s - 40); return Math.min(17, u < 40 ? u * u * 0.042 / 80 : (u - 20) * 0.042); }
function buildValleyRoad() {
  const P = [[-28, -130], [-28, -147], [-28, -168], [-31, -196], [-48, -228], [-86, -252], [-116, -280], [-118, -314], [-92, -340], [-48, -352], [-4, -366], [26, -392], [34, -416], [32, -434], [30, -452]];
  const dense = [];
  for (let k = 1; k < P.length - 2; k++) {
    const [p0, p1, p2, p3] = [P[k - 1], P[k], P[k + 1], P[k + 2]];
    for (let s = 0; s < 24; s++) {
      const t = s / 24, t2 = t * t, t3 = t2 * t, c = (a, b, c2, d) => 0.5 * (2 * b + (-a + c2) * t + (2 * a - 5 * b + 4 * c2 - d) * t2 + (-a + 3 * b - 3 * c2 + d) * t3);
      dense.push([c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  dense.push(P[P.length - 2]);
  // gleichmäßig alle 2 m
  const R = [{ x: dense[0][0], z: dense[0][1], s: 0 }]; let acc = 0;
  for (let k = 1; k < dense.length; k++) {
    const [ax, az] = dense[k - 1], [bx, bz] = dense[k], L0 = Math.hypot(bx - ax, bz - az);
    let rem = L0; while (acc + rem >= 2) { const f = (2 - acc) / L0, q = 1 - (rem - (2 - acc)) / L0; R.push({ x: ax + (bx - ax) * q, z: az + (bz - az) * q, s: R.length * 2 }); rem -= 2 - acc; acc = 0; }
    acc += rem;
  }
  for (const r of R) r.y = valleyRoadY(r.s);
  roadTangents(R);
  VAL.road = R; VAL.roads = [R];
  // Seeweg: Ring um den See (Radius 27 m) mit Zubringer kurz vor dem Ende der Valley Road
  VLAKE.y = R[R.length - 1].y + 0.4;
  const ly = VLAKE.y + 0.35, a0 = R[R.length - 11], cx = VLAKE.x, cz = VLAKE.z, rr = 27;
  const dir = Math.atan2(a0.z - cz, a0.x - cx), ex = cx + Math.cos(dir) * rr, ez = cz + Math.sin(dir) * rr;
  const spur = polyRoad([[a0.x, a0.z], [ex, ez]], a0.y, ly, 7);
  const ring = []; for (let k = 0; k <= 86; k++) { const a = dir + k / 86 * Math.PI * 2; ring.push([cx + Math.cos(a) * rr, cz + Math.sin(a) * rr]); }
  VAL.lakeLoop = polyRoad(ring, ly, ly); VAL.lakeSpur = spur;
  VAL.roads.push(spur, VAL.lakeLoop);
}
function roadTangents(R) { for (let k = 0; k < R.length; k++) { const a = R[Math.max(0, k - 1)], b = R[Math.min(R.length - 1, k + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1; R[k].tx = (b.x - a.x) / l; R[k].tz = (b.z - a.z) / l; } }
// Straße aus Eckpunkten: alle 2 m ein Stützpunkt, Höhe gleichmäßig von y0 nach y1
function polyRoad(pts, y0, y1, flat0 = 0) {   // flat0: die ersten Meter eben (Einmündung)
  const R = []; let total = 0; for (let k = 1; k < pts.length; k++) total += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
  let acc = 0;
  for (let k = 1; k < pts.length; k++) {
    const [ax, az] = pts[k - 1], [bx, bz] = pts[k], L0 = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L0 / 2));
    for (let i = k === 1 ? 0 : 1; i <= n; i++) { const t = i / n, d = acc + L0 * t; R.push({ x: ax + (bx - ax) * t, z: az + (bz - az) * t, s: d, y: y0 + (y1 - y0) * (total > flat0 ? clamp((d - flat0) / (total - flat0), 0, 1) : 0) }); }
    acc += L0;
  }
  roadTangents(R); return R;
}
// Nächster Punkt auf einer Straße (zwischen den Stützpunkten projiziert): Abstand und Höhe der Fahrbahn genau dort
function roadProj(R, x, z) {
  let best = 0, bd = 1e9; for (let k = 0; k < R.length; k++) { const d = (R[k].x - x) ** 2 + (R[k].z - z) ** 2; if (d < bd) { bd = d; best = k; } }
  let out = { d: Math.sqrt(bd), y: R[best].y, i: best };
  for (const k of [best - 1, best]) {
    if (k < 0 || k + 1 >= R.length) continue;
    const a = R[k], b = R[k + 1], ex = b.x - a.x, ez = b.z - a.z, L2 = ex * ex + ez * ez || 1, t = clamp(((x - a.x) * ex + (z - a.z) * ez) / L2, 0, 1);
    const px = a.x + ex * t, pz = a.z + ez * t, d = Math.hypot(x - px, z - pz);
    if (d < out.d) out = { d, y: a.y + (b.y - a.y) * t, i: k };
  }
  return out;
}
function roadNear(x, z) { let best = 0, bd = 1e9; const R = VAL.road; for (let k = 0; k < R.length; k++) { const d = (R[k].x - x) ** 2 + (R[k].z - z) ** 2; if (d < bd) { bd = d; best = k; } } return { i: best, d: Math.sqrt(bd), r: R[best] }; }
// ---------- Höhenfeld ----------
const smooth01 = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
function valleyBaseH(x, z) {
  const R = VAL.road, n1 = Math.sin(x * 0.021 + 1.3) * Math.cos(z * 0.017 - 0.7), n2 = Math.sin(x * 0.053 - z * 0.041 + 2.1), n3 = Math.sin(x * 0.11 + 0.5) * Math.sin(z * 0.13 + 1.9);
  const amp = 36 + 15 * n1 + 6 * n2;
  let h = 1e9;
  for (let k = 0; k < R.length; k += 1) { const r = R[k], d = Math.hypot(r.x - x, r.z - z); if (d > 140) continue; const t = smooth01((d - 8) / 64); const c = r.y + Math.pow(t, 1.25) * amp; if (c < h) h = c; }
  if (h > 1e8) h = 17 + amp;
  const rp = roadProj(R, x, z), rd = rp.d;
  h += (n3 * 0.9 + n2 * 0.6) * clamp((rd - 9) / 14, 0, 1);
  // Unter der Fahrbahn genau auf Straßenhöhe (sonst lag der Boden am Hang bis zu 0,7 m tiefer und man versank darin), daneben weicher Übergang
  if (rd < 11) h = rp.y + (h - rp.y) * smooth01((rd - 4.6) / 6.4);
  // Kämme am Rand, damit man nicht ins Leere sieht
  const e = Math.min(x - VAL.x0, VAL.x1 - x, z - VAL.z0);
  h += Math.pow(clamp(1 - e / 46, 0, 1), 2) * 30;
  // zur Stadtmauer hin flacher
  h *= 0.18 + 0.82 * smooth01((-147 - z) / 44);
  // und an der Mauer selbst auf Straßenhöhe auslaufen: vorher endete das Gelände dort bis zu 12 m über der Straße,
  // und aus der Stadt sah man unter die Hügel (eine Kante ohne Unterseite, die Bäume wirkten wie kopfüber)
  h *= smooth01((-146.5 - z) / 18);
  // flacher Platz am Taleingang
  const sq = Math.min(x - VSQ.x0, VSQ.x1 - x, z - VSQ.z0, VSQ.z1 + 10 - z);
  if (sq > -12) h *= 1 - smooth01((sq + 12) / 12);
  // See: flaches Ufer, Mulde in der Mitte
  const ld = Math.hypot(x - VLAKE.x, z - VLAKE.z);
  if (ld < VLAKE.r + 16) { const sh = VLAKE.y + 0.35; h = sh + (h - sh) * smooth01((ld - VLAKE.r) / 16); if (ld < VLAKE.r) h = VLAKE.y - 1.2 * (1 - (ld / VLAKE.r) ** 2) - 0.05; }
  return h;
}
function buildValleyHeights() {
  const nx = VAL.nx = Math.round((VAL.x1 - VAL.x0) / VAL.cell) + 1, nz = VAL.nz = Math.round((VAL.z1 - VAL.z0) / VAL.cell) + 1;
  const H = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) H[j * nx + i] = valleyBaseH(VAL.x0 + i * VAL.cell, VAL.z0 + j * VAL.cell);
  VAL.h = H;
  // Bauplätze (Villen) seitlich der Straße einebnen
  const pads = [], rng = mulberry32(2718);
  for (let s = 100; s < VAL.road.length * 2 - 50; s += 38) {
    const r = VAL.road[Math.round(s / 2)], side = pads.length % 2 ? 1 : -1, off = 27 + rng() * 5;
    const x = r.x - r.tz * off * side, z = r.z + r.tx * off * side;
    if (x < VAL.x0 + 35 || x > VAL.x1 - 35 || z < VAL.z0 + 35) continue;
    if (roadNear(x, z).d < 20 || pads.some(q => Math.hypot(q.x - x, q.z - z) < 34) || Math.hypot(x - VLAKE.x, z - VLAKE.z) < VLAKE.r + 24) continue;
    if (x > VVINE.x0 - 14 && x < VVINE.x1 + 14 && z > VVINE.z0 - 14 && z < VVINE.z1 + 14) continue;
    pads.push({ x, z, r: 11, y: valleyY(x, z), road: r });
  }
  VAL.pads = pads;
  // Bauplatz der kaufbaren Villa (Casa Palmera, q2_estate.js): der flachste, größer eingeebnet für Haus, Terrasse und Carport
  { const vp = pads.reduce((a, q) => Math.hypot(q.x + 146, q.z + 272) < Math.hypot(a.x + 146, a.z + 272) ? q : a, pads[0]); if (vp) { vp.r = 17; vp.mine = true; vp.y -= 2; } }   // etwas tiefer gelegt: kürzere, flachere Zufahrt von der Straße
  // Zufahrt: vom Rand der Valley Road seitlich an der Villa vorbei (vorne liegen Terrasse und Pool) bis zum Stellplatz
  VAL.drives = [];
  for (const q of pads) {
    const r = q.road, dx = r.x - q.x, dz = r.z - q.z, F = Math.abs(dx) > Math.abs(dz) ? [Math.sign(dx), 0] : [0, Math.sign(dz)], Rt = [-F[1], F[0]];
    const ex = q.x + Rt[0] * 9.5 + F[0] * 2, ez = q.z + Rt[1] * 9.5 + F[1] * 2;
    const sp = roadProj(VAL.road, ex, ez), a = VAL.road[Math.min(VAL.road.length - 1, sp.i + 1)];
    const D = polyRoad([[a.x, a.z], [ex + F[0] * 6, ez + F[1] * 6], [ex, ez]], a.y, q.y, 7);
    // Auf dem Grundstück (innerhalb r − 4) liegt die Zufahrt eben auf Platzhöhe, davor steigt sie gleichmäßig an
    // (sonst zog sie Carport, Terrasse und Pool der Villa bis zu 1,9 m mit nach unten)
    const rIn = q.r - 4, k1 = D.findIndex(p => Math.hypot(p.x - q.x, p.z - q.z) < rIn);
    if (k1 > 0) { let k0 = 0; while (k0 + 1 < k1 && D[k0 + 1].y === D[0].y) k0++; for (let k = k1; k < D.length; k++) D[k].y = q.y; for (let k = k0 + 1; k < k1; k++) D[k].y = D[k0].y + (q.y - D[k0].y) * (k - k0) / (k1 - k0); }
    q.drive = D; VAL.drives.push(D); VAL.roads.push(D);
  }
  const side = VAL.roads.filter(R => R !== VAL.road), E = VAL.road[VAL.road.length - 1];
  const MY = valleyY(VMAST.x, VMAST.z);   // ebener Platz um den Funkmast (die Portalplatte am Sockel muss frei stehen)
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = VAL.x0 + i * VAL.cell, z = VAL.z0 + j * VAL.cell; let h = H[j * nx + i];
    { const d = Math.hypot(x - VMAST.x, z - VMAST.z); if (d < 15) h = MY + (h - MY) * smooth01((d - 6) / 9); }
    for (const q of pads) { const d = Math.hypot(x - q.x, z - q.z); if (d < q.r + 10) h = q.y + (h - q.y) * smooth01((d - q.r) / 10); }
    { const dx = Math.max(VTERR.x0 - x, 0, x - VTERR.x1), dz = Math.max(VTERR.z0 - z, 0, z - VTERR.z1), d = Math.hypot(dx, dz); if (d < 12) h = VTERR.y + (h - VTERR.y) * smooth01(d / 12); }
    { let near = null; for (const D of side) { const rp = roadProj(D, x, z); if (rp.d < 9 && (!near || rp.d < near.d)) near = rp; }
      if (near) { const mp = roadProj(VAL.road, x, z), k = smooth01((mp.d - 4.6) / 3);   // an der Einmündung behält die Valley Road ihre Höhe
        h = h + (near.y + (h - near.y) * smooth01((near.d - 3) / 6) - h) * k; } }
    for (const q of pads) if (q.mine) { const d = Math.hypot(x - q.x, z - q.z); if (d < q.r) h = q.y + (h - q.y) * smooth01((d - (q.r - 4)) / 4); }   // Villa-Grundstück bleibt eben
    { const d = Math.hypot(x - E.x, z - E.z); if (d < 19) { const mp = roadProj(VAL.road, x, z), ty = mp.d < 6 ? mp.y + (E.y - mp.y) * smooth01((mp.d - 3) / 3) : E.y; h = ty + (h - ty) * smooth01((d - 9) / 10); } }   // Wendeplatz am Ende der Valley Road (vorher stand dort eine Kante)
    if (i === 0 || j === 0 || i === nx - 1) h = -8;   // Außenkante: Schürze nach unten
    if (j === nz - 1) h = Math.min(h, -0.4);   // Südkante liegt knapp unter dem Stadtboden
    H[j * nx + i] = h;
  }
  let m = 0; for (const v of H) if (v > m) m = v; VAL.maxH = m + 1;
}
// ---------- Darstellung ----------
function buildValleyMesh() {
  const nx = VAL.nx, nz = VAL.nz, H = VAL.h, pos = new Float32Array(nx * nz * 3), uv = new Float32Array(nx * nz * 2), col = new Float32Array(nx * nz * 3);
  const cG = new Color('#8aa553'), cD = new Color('#cdb172'), cR = new Color('#9b8e80'), cL = new Color('#6f9a4a'), tmp = new Color(), cDry = new Color('#c2b06a'), cLush = new Color('#5b8a3c'), cGrav = new Color('#b8ab92');
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i, x = VAL.x0 + i * VAL.cell, z = VAL.z0 + j * VAL.cell, h = H[k];
    pos.set([x, h, z], k * 3); uv.set([x / 6, z / 6], k * 2);
    const hl = H[j * nx + Math.max(0, i - 1)], hr = H[j * nx + Math.min(nx - 1, i + 1)], hu = H[Math.max(0, j - 1) * nx + i], hd = H[Math.min(nz - 1, j + 1) * nx + i];
    const slope = Math.hypot(hr - hl, hd - hu) / (2 * VAL.cell), rel = h - valleyRoadY(roadNear(x, z).r.s);
    tmp.copy(cL).lerp(cG, smooth01(rel / 6)).lerp(cD, smooth01((rel - 10) / 24) * 0.85).lerp(cR, smooth01((slope - 0.75) / 0.5));
    // trockene und satte Flecken (großes Rauschen), Schotterbankett neben der Straße, feines Rauschen
    const pn = vnoise3(x * 0.03, 0.5, z * 0.03), pn2 = vnoise3(x * 0.11, 2.5, z * 0.11);
    tmp.lerp(cDry, smooth01((pn - 0.48) / 0.22) * 0.62).lerp(cLush, smooth01((0.4 - pn) / 0.2) * 0.35);
    { const rd = roadNear(x, z).d; if (rd < 6.2) tmp.lerp(cGrav, (1 - smooth01((rd - 4.1) / 2.0)) * 0.85); }
    tmp.multiplyScalar(0.9 + pn2 * 0.16);
    col.set([tmp.r, tmp.g, tmp.b], k * 3);
  }
  const idx = []; for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setIndex(new THREE.Uint32BufferAttribute(idx, 1)); g.computeVertexNormals(); g.computeBoundingSphere();
  const m = new THREE.Mesh(g, MATERIALS.grass); m.receiveShadow = true; m.castShadow = true; scene.add(m); VAL.mesh = m;
  // Straße als Band, mit Mittel- und Randlinien
  const S = MATDEF.asphalt.s || [1, 1];
  const band = (w, dy, dash, off = 0, R = VAL.road) => {
    const P = [], U = [], N = [], I = [];
    for (let k = 0; k < R.length; k++) {
      const r = R[k], nx2 = -r.tz, nz2 = r.tx, y = r.y + dy;
      P.push(r.x + nx2 * (off - w / 2), y, r.z + nz2 * (off - w / 2), r.x + nx2 * (off + w / 2), y, r.z + nz2 * (off + w / 2)); N.push(0, 1, 0, 0, 1, 0); U.push(0, r.s / S[1], w / S[0], r.s / S[1]);
      if (k && (!dash || (k % 3) !== 0)) { const a = (k - 1) * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setIndex(I);
    return geo;
  };
  addGeo('asphalt', band(7.4, 0.05, false), M4(0, 0, 0), '#ffffff');
  addGeo('paint', band(0.16, 0.07, true), M4(0, 0, 0), '#f2c94c');
  for (const o of [-3.35, 3.35]) addGeo('paint', band(0.12, 0.07, false, o), M4(0, 0, 0), '#f4f4f4');
  // Seeweg (schmaler, mit Mittellinie) und Zufahrten zu den Villen (hell gepflastert)
  for (const R of [VAL.lakeSpur, VAL.lakeLoop]) { addGeo('asphalt', band(5.6, 0.04, false, 0, R), M4(0, 0, 0), '#ffffff'); addGeo('paint', band(0.14, 0.06, true, 0, R), M4(0, 0, 0), '#f4f4f4'); }
  for (const D of VAL.drives) { const D2 = D.filter(p => roadProj(VAL.road, p.x, p.z).d > 3.1); if (D2.length > 1) addGeo('pavers', band(4.0, 0.045, false, 0, D2), M4(0, 0, 0), '#e8d8c4'); }   // Zufahrt beginnt am Straßenrand, nicht in der Straßenmitte
  { const E = VAL.road[VAL.road.length - 1], disc = new THREE.CircleGeometry(8.5, 32); disc.rotateX(-Math.PI / 2); addGeo('asphalt', disc, M4(E.x, E.y + 0.048, E.z), '#ffffff'); }
  // See
  const w = new THREE.Mesh(new THREE.CircleGeometry(VLAKE.r + 1.5, 48), waterMat);   // gleiches, bewegtes Wasser wie am Meer
  w.rotation.x = -Math.PI / 2; w.position.set(VLAKE.x, VLAKE.y - 0.12, VLAKE.z); w.renderOrder = 1; scene.add(w);
}

// Wertrauschen (für unregelmäßige Formen und Farbflecken)
function vnoise3(x, y, z) {
  const h = (a, b, c) => { const n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return n - Math.floor(n); };
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const l = (a, b, t) => a + (b - a) * t;
  return l(l(l(h(xi, yi, zi), h(xi + 1, yi, zi), u), l(h(xi, yi + 1, zi), h(xi + 1, yi + 1, zi), u), v), l(l(h(xi, yi, zi + 1), h(xi + 1, yi, zi + 1), u), l(h(xi, yi + 1, zi + 1), h(xi + 1, yi + 1, zi + 1), u), v), w);
}
// unregelmäßiger Ballen: Kugel mit Rauschen verbeult, Farbe unten dunkler (Eigenschatten), oben heller, weich schattiert
function blobGeo(r, detail, seed, rough, cDark, cLight) {
  const g = detail < 0 ? new THREE.SphereGeometry(r, 6, 4) : new THREE.SphereGeometry(r, 8 + detail * 5, 6 + detail * 3), P = g.attributes.position,   // indiziert: weiche Normalen; detail -1 = Fernversion
    P2 = 0, v = new Vector3(), C = new Float32Array(P.count * 3), a = new Color(cDark), b = new Color(cLight), c = new Color();
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i); const n = v.clone().normalize();
    const d = 1 + (vnoise3(n.x * 2.2 + seed, n.y * 2.2, n.z * 2.2) - 0.5) * rough * 2 + (vnoise3(n.x * 5 + seed, n.y * 5 + 3, n.z * 5) - 0.5) * rough * 0.8;
    v.copy(n).multiplyScalar(r * d); P.setXYZ(i, v.x, v.y, v.z);
    const t = clamp(0.5 + n.y * 0.5 + (vnoise3(n.x * 4 + seed, n.y * 4, n.z * 4) - 0.5) * 0.5, 0, 1);
    c.copy(a).lerp(b, t); C[i * 3] = c.r; C[i * 3 + 1] = c.g; C[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.computeVertexNormals(); return g;
}
function colored(g, col) { const n = g.attributes.position.count, C = new Float32Array(n * 3), c = new Color(col); for (let i = 0; i < n; i++) { const t = 0.85 + (i % 7) * 0.03; C[i * 3] = c.r * t; C[i * 3 + 1] = c.g * t; C[i * 3 + 2] = c.b * t; } g.setAttribute('color', new THREE.BufferAttribute(C, 3)); return g; }
function mergeGeos(list) {
  const arr = list.map(g => g.index ? g.toNonIndexed() : g);
  const n = arr.reduce((a, g) => a + g.attributes.position.count, 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3);
  let o = 0; for (const g of arr) { P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); C.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.computeBoundingSphere(); return g;
}
// Ast/Stamm als gebogene Röhre
function limb(pts, r0, r1, col, lo = false) {
  const TS = lo ? 3 : 8, RS = lo ? 4 : 7;
  const cv = new THREE.CatmullRomCurve3(pts.map(p => new Vector3(...p))), g = new THREE.TubeGeometry(cv, TS, 1, RS, false), P = g.attributes.position, v = new Vector3(), N = g.attributes.normal;
  // Radius entlang der Röhre verjüngen
  for (let i = 0; i < P.count; i++) { const seg = Math.floor(i / (RS + 1)) / TS, t = clamp(seg, 0, 1), rr = r0 + (r1 - r0) * t; v.fromBufferAttribute(P, i); const c = cv.getPointAt(t); v.sub(c).multiplyScalar(rr).add(c); P.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return colored(g, col);
}
function treeGeo(kind, v, lo = false) {   // lo: Fernversion (gleiche Form, viel weniger Dreiecke)
  const R = mulberry32(900 + v * 37 + kind.length * 11), rr = () => R();
  const bark = [], leaf = [];
  if (kind === 'pine') {   // Pinie: hoher, leicht schiefer Stamm, flacher breiter Schirm
    const lean = (rr() - 0.5) * 0.9, h = 5.2 + rr() * 1.4;
    bark.push(limb([[0, 0, 0], [lean * 0.4, h * 0.45, 0.1], [lean, h, -0.1]], 0.26, 0.14, '#6b5442', lo));
    for (let k = 0; k < 3; k++) { const a = k * 2.1 + rr(); bark.push(limb([[lean, h - 0.4, -0.1], [lean + Math.cos(a) * 1.3, h + 0.5, Math.sin(a) * 1.3]], 0.11, 0.06, '#6b5442', lo)); }
    for (let k = 0; k < 8; k++) { const a = k * 0.8 + rr() * 0.5, d = k ? 1.3 + rr() * 1.3 : 0, b = blobGeo(1.25 + rr() * 0.5, lo ? -1 : 1, k * 3 + v, 0.28, '#2c4a26', '#6f8f45'); b.scale(1, 0.5, 1); b.translate(lean + Math.cos(a) * d, h + 0.9 + rr() * 0.5, Math.sin(a) * d); leaf.push(b); }
  } else if (kind === 'olive') {   // Olivenbaum: kurzer knorriger Stamm, der sich teilt, rundliche silbergrüne Krone
    bark.push(limb([[0, 0, 0], [0.2, 0.8, 0.1], [-0.1, 1.5, 0.0]], 0.24, 0.17, '#6e6253', lo));
    for (let k = 0; k < 3; k++) { const a = k * 2.2 + rr(); bark.push(limb([[-0.1, 1.4, 0], [Math.cos(a) * 0.6, 2.2, Math.sin(a) * 0.6], [Math.cos(a) * 1.0, 2.8, Math.sin(a) * 1.0]], 0.13, 0.06, '#6e6253', lo)); }
    for (let k = 0; k < 6; k++) { const a = k * 1.1 + rr(), d = k ? 0.8 + rr() * 0.7 : 0, b = blobGeo(0.95 + rr() * 0.35, lo ? -1 : 1, k * 5 + v + 50, 0.3, '#4f5f3a', '#9aa877'); b.scale(1, 0.75, 1); b.translate(Math.cos(a) * d, 2.9 + rr() * 0.6, Math.sin(a) * d); leaf.push(b); }
  } else {   // Zypresse: schmale, hohe Säule aus mehreren Ballen
    bark.push(limb([[0, 0, 0], [0, 1.2, 0]], 0.18, 0.14, '#5a4636', lo));
    const h = 7 + rr() * 2.5;
    for (let k = 0; k < 6; k++) { const t = k / 5, b = blobGeo(0.75 * (1 - t * 0.55) + 0.15, lo ? -1 : 1, k * 7 + v + 90, 0.22, '#1f3a22', '#4f6f3a'); b.scale(1, 1.6, 1); b.translate((rr() - 0.5) * 0.15, 1.3 + t * (h - 2.2), (rr() - 0.5) * 0.15); leaf.push(b); }
  }
  return { bark: mergeGeos(bark), leaf: mergeGeos(leaf) };
}
// Grasbüschel (gekreuzte Halm-Bilder) auf Wiesen und am Straßenrand, Heuballen auf einer gemähten Wiese
const GRASS_TEX = () => GRASS_TEX.t || (GRASS_TEX.t = canvasTex(128, 128, (g, W, H) => {
  g.clearRect(0, 0, 128, 128);
  for (let k = 0; k < 46; k++) { const x = 8 + Math.random() * 112, h = 50 + Math.random() * 74, lean = (Math.random() - 0.5) * 30, w = 2 + Math.random() * 2.5;
    const gr = g.createLinearGradient(0, 128, 0, 128 - h); gr.addColorStop(0, '#3e5a26'); gr.addColorStop(0.6, k % 3 ? '#7f9a45' : '#a8a457'); gr.addColorStop(1, k % 4 ? '#c9c27a' : '#e0d48f');
    g.fillStyle = gr; g.beginPath(); g.moveTo(x - w, 128); g.quadraticCurveTo(x + lean * 0.3, 128 - h * 0.6, x + lean, 128 - h); g.quadraticCurveTo(x + lean * 0.3 + w * 0.4, 128 - h * 0.6, x + w, 128); g.fill(); }
}, { repeat: false }));
function tuftGeo(w = 1.1, h = 0.75) {   // drei gekreuzte Halm-Bilder, Normalen nach oben (Gras wirkt dann gleichmäßig hell)
  const P = [], U = [], N = [], I = [];
  [0, Math.PI / 3, Math.PI * 2 / 3].forEach((a, k) => { const cx = Math.cos(a) * w / 2, cz = -Math.sin(a) * w / 2, o = k * 4;
    P.push(-cx, 0, -cz, cx, 0, cz, cx, h, cz, -cx, h, -cz); U.push(0, 0, 1, 0, 1, 1, 0, 1); N.push(0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0); I.push(o, o + 1, o + 2, o, o + 2, o + 3); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); g.computeBoundingSphere();
  return g;
}
function buildValleyGrass() {
  const rng = mulberry32(5150), T = [];
  const blocked = (x, z) => roadNear(x, z).d < 4.8 || VAL.pads.some(q => Math.hypot(q.x - x, q.z - z) < q.r + 1) || (x > VSQ.x0 && x < VSQ.x1 && z > VSQ.z0 && z < VSQ.z1) || Math.hypot(x - VLAKE.x, z - VLAKE.z) < VLAKE.r + 1 || (x > -66 && x < 10 && z > -192);
  for (let n = 0; n < 9000 && T.length < 2600; n++) {
    // dichter an Straßen und Wegen, sonst locker über die Wiesen verteilt
    const x = VAL.x0 + 6 + rng() * (VAL.x1 - VAL.x0 - 12), z = VAL.z0 + 6 + rng() * (VAL.z1 - VAL.z0 - 14), rd = roadNear(x, z).d;
    if (blocked(x, z) || (rd > 14 && rng() < 0.55)) continue;
    const y = valleyY(x, z); if (y > 70) continue;
    T.push([x, y, z, 0.7 + rng() * 0.6, rng() * 6.28]);
  }
  const mat = new THREE.MeshStandardMaterial({ map: GRASS_TEX(), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.95 });
  const im = new THREE.InstancedMesh(tuftGeo(0.95, 0.38), mat, T.length); T.forEach(([x, y, z, s, r], i) => im.setMatrixAt(i, M4(x, y - 0.05, z, r, s, s * (0.8 + (i % 5) * 0.1), s)));
  im.receiveShadow = true; im.userData.chunk = true; im.userData.chunkD = 70; scene.add(im);
  // Heuballen auf einer gemähten Wiese
  const hayM = new THREE.MeshStandardMaterial({ color: '#d9bd6a', roughness: 1 }), hayG = new THREE.CylinderGeometry(0.75, 0.75, 1.2, 18); hayG.rotateZ(Math.PI / 2);
  const capM = new THREE.MeshStandardMaterial({ color: '#c9a95a', roughness: 1 });
  let placed = 0;
  for (let n = 0; n < 200 && placed < 9; n++) {
    const x = VAL.x0 + 30 + rng() * (VAL.x1 - VAL.x0 - 60), z = VAL.z0 + 30 + rng() * (VAL.z1 - VAL.z0 - 60);
    if (blocked(x, z) || roadNear(x, z).d < 9) continue;
    const y = valleyY(x, z), y2 = valleyY(x + 1.5, z + 1.5); if (Math.abs(y2 - y) > 0.5 || y > 40) continue;
    const ry = rng() * 6.28, b = new THREE.Mesh(hayG, [hayM, capM, capM]); b.position.set(x, y + 0.72, z); b.rotation.y = ry; b.castShadow = b.receiveShadow = true; scene.add(b);
    addBox(x - 0.75, y, z - 0.75, x + 0.75, y + 1.45, z + 0.75, null, { visible: false }); placed++;
  }
}
// Pinien, Olivenbäume und Zypressen (Instanzen), Reben im Weinberg
function buildValleyPlants() {
  const rng = mulberry32(8080), T = [], C = [];
  const blocked = (x, z) => roadNear(x, z).d < 11 || VAL.roads.some(R => R !== VAL.road && roadProj(R, x, z).d < 6) || VAL.pads.some(q => Math.hypot(q.x - x, q.z - z) < q.r + 3) || (x > VSQ.x0 - 4 && x < VSQ.x1 + 4 && z > VSQ.z0 - 4)
    || (x > VVINE.x0 - 3 && x < VVINE.x1 + 3 && z > VVINE.z0 - 3 && z < VVINE.z1 + 3) || Math.hypot(x - VLAKE.x, z - VLAKE.z) < VLAKE.r + 4 || (x > -128 && x < -72 && z > -212 && z < -190) || Math.hypot(x + 50, z + 206) < 9;
  for (let n = 0; n < 2600 && T.length < 460; n++) {
    const x = VAL.x0 + 8 + rng() * (VAL.x1 - VAL.x0 - 16), z = VAL.z0 + 8 + rng() * (VAL.z1 - VAL.z0 - 18);
    if (blocked(x, z)) continue;
    const y = valleyY(x, z); if (y > 78) continue;
    const s = 0.75 + rng() * 0.6; (rng() < 0.22 ? C : T).push([x, y, z, s, rng() * 6.28]);
  }
  const inst = (geo, mat, list, sy = 1) => { const im = new THREE.InstancedMesh(geo, mat, list.length); list.forEach(([x, y, z, sc, r], i) => im.setMatrixAt(i, M4(x, y - 0.1, z, r, sc, sc * sy, sc))); im.castShadow = true; im.receiveShadow = true; im.userData.chunk = true; scene.add(im); return im; };
  // Bäume: unregelmäßige, weich schattierte Laubballen mit Farbverlauf statt glatter Kegel (drei Arten, je drei Formen)
  const TREES = { pine: [], olive: [], cyp: [] };
  for (const t of T) { const [x, y, z] = t; (y < 22 && rng() < 0.6 ? TREES.olive : TREES.pine).push(t); }
  TREES.cyp.push(...C);
  // Zypressen-Allee entlang der Valley Road (wie in der Toskana)
  for (let k = 6; k < VAL.road.length - 4; k += 7) {
    const r = VAL.road[k];
    for (const sd of [-1, 1]) { const x = r.x - r.tz * 8.6 * sd, z = r.z + r.tx * 8.6 * sd; if (VAL.pads.some(q => Math.hypot(q.x - x, q.z - z) < q.r + 4) || VAL.roads.some(R => R !== VAL.road && roadProj(R, x, z).d < 4.5) || (x > VSQ.x0 - 4 && x < VSQ.x1 + 4 && z > VSQ.z0 - 4)) continue;
      TREES.cyp.push([x, valleyY(x, z), z, 0.85 + rng() * 0.3, rng() * 6.28]); }
  }
  const barkM = new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 1 }), leafM = new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.92 });
  const variants = { pine: [0, 1, 2].map(v => treeGeo('pine', v)), olive: [0, 1, 2].map(v => treeGeo('olive', v)), cyp: [0, 1, 2].map(v => treeGeo('cyp', v)) };
  // Fernversion: dieselben Bäume mit groben Laubballen; weiter als ~90 m weg wird nur noch sie gezeichnet (spart rund drei Viertel der Dreiecke)
  const lodV = { pine: [0, 1, 2].map(v => treeGeo('pine', v, true)), olive: [0, 1, 2].map(v => treeGeo('olive', v, true)), cyp: [0, 1, 2].map(v => treeGeo('cyp', v, true)) };
  for (const kind of ['pine', 'olive', 'cyp']) {
    const L = TREES[kind], parts = [[], [], []]; L.forEach((t, i) => parts[i % 3].push(t));
    parts.forEach((list, v) => { if (!list.length) return; const G = variants[kind][v], Lo = lodV[kind][v]; inst(G.bark, barkM, list).userData.lod = { geo: Lo.bark, d: 90 }; inst(G.leaf, leafM, list).userData.lod = { geo: Lo.leaf, d: 90 }; });
  }
  for (const [x, y, z] of TREES.pine.concat(TREES.olive, TREES.cyp)) addBox(x - 0.25, y, z - 0.25, x + 0.25, y + 4, z + 0.25, null, { visible: false });
  // Reben: Reihen entlang der Höhenlinien (Nord-Süd), dazwischen Wege
  const V = [];
  for (let x = VVINE.x0 + 1; x < VVINE.x1; x += 2.8) for (let z = VVINE.z0 + 1; z < VVINE.z1; z += 1.5) V.push([x, valleyY(x, z), z, 0.9 + rng() * 0.25, 0]);
  const vg = blobGeo(0.55, 2, 77, 0.35, '#3f6a2a', '#7aa04a'); vg.scale(0.6, 0.95, 1.55); vg.translate(0, 0.78, 0);
  inst(vg, leafM, V);
  const post = new THREE.CylinderGeometry(0.04, 0.04, 1.4, 5); post.translate(0, 0.7, 0);
  inst(post, new THREE.MeshStandardMaterial({ color: '#7a6247', roughness: 1 }), V.filter((v, i) => i % 4 === 0));
  // Felsbrocken an den Hängen, Wildblumen auf den Wiesen
  const RK = [], FL = [[], [], []];
  for (let n = 0; n < 3000 && RK.length < 140; n++) {
    const x = VAL.x0 + 10 + rng() * (VAL.x1 - VAL.x0 - 20), z = VAL.z0 + 10 + rng() * (VAL.z1 - VAL.z0 - 24);
    if (blocked(x, z)) continue; const y = valleyY(x, z), nrm = valleyNormal(x, z); if (nrm.y > 0.93 || y > 80) continue;   // nur an steileren Stellen
    RK.push([x, y + 0.1, z, 0.6 + rng() * 1.6, rng() * 6.28]);
  }
  for (let n = 0; n < 9000 && FL[0].length + FL[1].length + FL[2].length < 1500; n++) {
    const x = VAL.x0 + 10 + rng() * (VAL.x1 - VAL.x0 - 20), z = VAL.z0 + 6 + rng() * (VAL.z1 - VAL.z0 - 12);
    if (blocked(x, z) && roadNear(x, z).d < 7) continue; if (Math.hypot(x - VLAKE.x, z - VLAKE.z) < VLAKE.r + 1) continue;
    const y = valleyY(x, z); if (valleyNormal(x, z).y < 0.9 || y > 60) continue;
    FL[Math.floor(rng() * 3)].push([x, y + 0.02, z, 0.6 + rng() * 0.7, rng() * 6.28]);
  }
  const rock = blobGeo(0.7, 1, 31, 0.32, '#7d756a', '#b4ab9c'); rock.scale(1.25, 0.65, 1);
  inst(rock, new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.95 }), RK);
  for (const [x, y, z, sc] of RK) if (sc > 1.2) addBox(x - 0.6 * sc, y - 0.4, z - 0.5 * sc, x + 0.6 * sc, y + 0.45 * sc, z + 0.5 * sc, null, { visible: false });
  // Wildblumen: dünner Stiel mit flacher Blüte und gelber Mitte (früher bunte Kugeln)
  const stem = new THREE.CylinderGeometry(0.006, 0.008, 0.26, 4); stem.translate(0, 0.13, 0);
  const petal = new THREE.CircleGeometry(0.045, 6); petal.rotateX(-Math.PI / 2 + 0.25); petal.translate(0, 0.265, 0);
  const eye = new THREE.CircleGeometry(0.014, 6); eye.rotateX(-Math.PI / 2 + 0.25); eye.translate(0, 0.268, 0.001);
  const allF = FL[0].concat(FL[1], FL[2]);
  inst(stem, new THREE.MeshStandardMaterial({ color: '#4f7a34', roughness: 0.9 }), allF);
  ['#f2c23a', '#f4f1ec', '#c45fb0'].forEach((c, i) => inst(petal, new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, side: THREE.DoubleSide }), FL[i]));
  inst(eye, new THREE.MeshStandardMaterial({ color: '#e8a21c', roughness: 0.8, side: THREE.DoubleSide }), allF);
}
// Villa: Box-Bauweise, Glasfront und Pool zur Talseite (F = Blickrichtung)
function buildVilla(q, k) {
  const dx = q.road.x - q.x, dz = q.road.z - q.z, F = Math.abs(dx) > Math.abs(dz) ? [Math.sign(dx), 0] : [0, Math.sign(dz)], R = [-F[1], F[0]], y = q.y;
  const P = (u, v) => [q.x + R[0] * u + F[0] * v, q.z + R[1] * u + F[1] * v];
  const box = (u0, y0, v0, u1, y1, v1, mat, o = {}) => { const [ax, az] = P(u0, v0), [bx, bz] = P(u1, v1); return addBox(Math.min(ax, bx), y0, Math.min(az, bz), Math.max(ax, bx), y1, Math.max(az, bz), mat, o); };
  const W = ['#f4f1ea', '#ece4d6', '#e6e8ea', '#f2e6d9'][k % 4], A = ['#8a6a4f', '#4b5560', '#b98c5a', '#5e6b58'][k % 4];
  box(-6.5, y, -4, 6.5, y + 3.4, 4.5, 'plain', { col: W });
  box(-6.1, y + 0.3, 4.5, 6.1, y + 3.0, 4.56, 'glass', { solid: false });
  box(-4, y + 3.4, -3.5, 7.5, y + 6.6, 6.2, 'plain', { col: A });
  box(-3.6, y + 3.7, 6.2, 7.1, y + 6.3, 6.26, 'glass', { solid: false });
  box(-4.4, y + 6.6, -3.9, 7.9, y + 6.95, 6.6, 'plain', { col: '#3a3f45', top: 'roof' });
  box(-6.8, y + 3.4, -4.3, -4, y + 3.65, 4.8, 'plain', { col: '#3a3f45', solid: false });
  box(-6.5, y + 0.02, 4.5, 6.5, y + 0.12, 9.5, 'wood', { solid: false });
  // Pool mit Rand
  for (const [a, b, c, d] of [[-6, 6.6, 1.6, 6.9], [-6, 9.6, 1.6, 9.9], [-6, 6.9, -5.7, 9.6], [1.3, 6.9, 1.6, 9.6]]) box(a, y, b, c, y + 0.55, d, 'plain', { col: '#ffffff' });
  box(-5.7, y + 0.1, 6.9, 1.3, y + 0.42, 9.6, 'paint', { col: '#2fb4e4', solid: false });
  // Liegen
  for (const u of [3.4, 5.2]) { box(u - 0.4, y + 0.12, 6.4, u + 0.4, y + 0.42, 8.4, 'plain', { col: '#ffffff' }); box(u - 0.4, y + 0.42, 6.4, u + 0.4, y + 0.85, 6.7, 'plain', { col: '#ffffff', solid: false }); }
  const door = P(0, 5.6);
  VAL.villas.push({ x: q.x, z: q.z, y, door: new Vector3(door[0], y, door[1]), name: ['Villa Azul', 'Casa Sol', 'Villa Olivia', 'Haus am Hang', 'Villa Vista', 'Casa Luna', 'Villa Rosa', 'Casa Brisa'][k % 8] });
}
// Schriftzug am Südhang (zur Stadt) und Funkmast – für die Aufgabe „Licht an!“
function buildValleySign() {
  const x0 = -124, x1 = -76, z = -200; let base = -1e9;
  for (let x = x0; x <= x1; x += 2) base = Math.max(base, valleyY(x, z));
  const y0 = base + 3.5, h = 11;
  const draw = lit => canvasTex(2048, 420, g => {
    g.clearRect(0, 0, 2048, 420); g.font = '400 330px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (lit) { g.shadowColor = '#ffb020'; g.shadowBlur = 40; g.fillStyle = '#fff6d8'; } else { g.lineWidth = 16; g.strokeStyle = 'rgba(40,40,46,.55)'; g.strokeText('PALMERA VALLEY', 1024, 220); g.fillStyle = '#f6f4ee'; }
    g.fillText('PALMERA VALLEY', 1024, 220, 2000);
  }, { repeat: false });
  const day = new THREE.MeshStandardMaterial({ map: draw(false), transparent: true, roughness: 0.7, alphaTest: 0.05, side: THREE.DoubleSide }), lit = new THREE.MeshBasicMaterial({ map: draw(true), transparent: true, toneMapped: false, alphaTest: 0.05, side: THREE.DoubleSide });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 + 4, h), day); m.position.set((x0 + x1) / 2, y0 + h / 2, z); m.castShadow = true; scene.add(m);
  VAL.sign = { mesh: m, day, lit };
  for (let x = x0; x <= x1 + 0.1; x += 4.4) { const gy = valleyY(x, z + 0.4); addBox(x - 0.18, gy - 0.5, z + 0.1, x + 0.18, y0 + h - 0.6, z + 0.5, 'metal', { col: '#6b7078' }); }
  addBox(x0 - 2, y0, z + 0.05, x1 + 2, y0 + 0.4, z + 0.55, 'metal', { col: '#6b7078', solid: false });
  // zwei Sicherungskästen an den äußeren Pfosten
  for (const x of [x0, x1 + 0.1]) { const gy = valleyY(x + 0.9, z + 1.2); fuseBox(x + 0.9, gy, z + 1.2, Math.PI); }
  // Funkmast: Sockel mit Portalplatte (Süden), Plattform in 11 m Höhe mit Hütte und Portalplatte
  const mx = VMAST.x, mz = VMAST.z, gy = valleyY(mx, mz) - 0.3, py = gy + 11;
  addBox(mx - 2, gy - 1, mz - 2, mx + 2, gy + 3.1, mz + 2, 'concrete', { col: '#b9b2a8' });
  VAL.mastPanel = panel(mx - 1.3, gy + 0.35, mz + 2, mx + 1.3, gy + 2.9, mz + 2.3);
  for (const [sx, sz] of [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]]) addBox(mx + sx - 0.12, gy + 3.1, mz + sz - 0.12, mx + sx + 0.12, py, mz + sz + 0.12, 'metal', { col: '#c8ccd2' });
  for (let y = gy + 4.6; y < py - 0.5; y += 1.9) { addBox(mx - 1.5, y, mz - 1.5, mx + 1.5, y + 0.1, mz - 1.3, 'metal', { col: '#c8ccd2', solid: false }); addBox(mx - 1.5, y, mz + 1.3, mx + 1.5, y + 0.1, mz + 1.5, 'metal', { col: '#c8ccd2', solid: false }); }
  addBox(mx - 3, py, mz - 3, mx + 3, py + 0.3, mz + 3.2, 'metal', { col: '#8d9298' });
  for (const [a, b, c, d] of [[-3, -3, 3, -2.9], [-3, 3.1, 3, 3.2], [-3, -2.9, -2.9, 3.1], [2.9, -2.9, 3, 3.1]]) addBox(mx + a, py + 0.3, mz + b, mx + c, py + 1.35, mz + d, 'metal', { col: '#e0a91f' });
  addBox(mx - 1.3, py + 0.3, mz - 2.8, mx + 1.3, py + 3.0, mz - 0.6, 'concrete', { col: '#d9d4cc' });
  VAL.mastTop = panel(mx - 1.1, py + 0.45, mz - 0.6, mx + 1.1, py + 2.8, mz - 0.3);
  addGeo('metal', new THREE.CylinderGeometry(0.06, 0.12, 9, 6), M4(mx, py + 7.5, mz - 1.6), '#c8ccd2');
  { const red = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff2a2a', fog: false })); red.position.set(mx, py + 12.1, mz - 1.6); scene.add(red); TOWER.lights.push(red); }
  fuseBox(mx + 2.2, py + 0.3, mz + 1.6, Math.PI);
  VAL.mast = { x: mx, z: mz, gy, py };
}
function fuseBox(x, y, z, ry) {
  const g = new THREE.Group(), body = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.9, 0.3), new THREE.MeshStandardMaterial({ color: '#a7adb4', roughness: 0.5, metalness: 0.5 }));
  body.position.y = 1.2; g.add(body);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: '#ff3030' })); led.position.set(0.2, 1.5, 0.16); g.add(led);
  const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.75, 0.1), body.material); leg.position.y = 0.38; g.add(leg);
  g.position.set(x, y, z); g.rotation.y = ry; scene.add(g);
  const f = { pos: new Vector3(x, y + 1.2, z), led, on: false };
  f.sw = { enabled: false, pos: f.pos, label: ['Switch the fuse on', 'Sicherung einschalten'], onUse: () => fuseUse(f), btnMat: { emissive: new Color() } };
  switches.push(f.sw); VAL.fuses.push(f);
}
function fuseUse(f) {
  if (!(mission && mission.id === 'vsign') || f.on) return;
  f.on = true; f.led.material.color.set('#3dff6a'); f.sw.enabled = false; sfx.button(true, f.pos);
  const n = VAL.fuses.filter(q => q.on).length;
  toast(n < 3 ? L(`Fuse ${n}/3 switched on.`, `Sicherung ${n}/3 eingeschaltet.`) : L('All fuses on!', 'Alle Sicherungen an!'));
}
function setSignLit(on) { if (VAL.sign) VAL.sign.mesh.material = on ? VAL.sign.lit : VAL.sign.day; }
// Platz am Taleingang, Tor in der Nordmauer, Aussichtspunkt am See
function buildValleyPlaces() {
  addBox(-64, -0.4, -190, -34, 0.03, -150, 'pavers', { solid: false });
  // Übergang Stadt–Tal: in der Maueröffnung Gehweg statt Rasenstreifen, die Straße läuft als Asphalt durchs Tor
  addBox(-66, -0.4, -150.3, -31.5, 0.15, -146.95, 'sidewalk'); addBox(-24.5, -0.4, -150.3, 10, 0.15, -146.95, 'sidewalk');
  addBox(-31.5, -0.4, -150.3, -24.5, 0.02, -146.95, 'asphalt', { solid: false });
  addBox(-34, -0.4, -178, -31.5, 0.15, -150.3, 'sidewalk');   // Gehweg links der Straße bis zum Platz (statt Rasenkante)
  addBox(-24.5, -0.4, -178, -10, 0.15, -150, 'sidewalk');
  addBox(-10, -0.4, -190, 8, 0.03, -168, 'asphalt', { solid: false });
  for (let x = -8; x <= 6; x += 3.5) addBox(x - 0.06, 0.03, -184, x + 0.06, 0.045, -176, 'paint', { col: '#f4f4f4', solid: false });
  // Tor: Pfeiler und Bogen mit Schild (zur Stadt und zum Tal)
  for (const x of [-35.5, -20.5]) addBox(x - 1.5, 0, -150.5, x + 1.5, 9, -146.5, 'concrete', { col: '#b9a894' });
  addBox(-37, 7.6, -150.2, -19, 9.2, -146.8, 'concrete', { col: '#b9a894', solid: false });
  const t = textTex('PALMERA VALLEY', { w: 1024, h: 160, size: 104, color: '#fff', glow: '#7dff9a' });
  addSign(t, -28, 8.4, -146.7, 11, 1.7, 0); addSign(t, -28, 8.4, -150.3, 11, 1.7, Math.PI);
  // Bänke am Platz
  for (const [x, z] of [[-60, -156], [-60, -162]]) { addBox(x - 0.25, 0, z - 1, x + 0.25, 0.45, z + 1, 'wood', { col: '#9a6a44' }); addBox(x - 0.42, 0.45, z - 1, x - 0.3, 0.95, z + 1, 'wood', { col: '#9a6a44', solid: false }); }
  // Aussichtspunkt am See
  const e = VAL.road[VAL.road.length - 1], ly = e.y;
  addBox(e.x + 4.5, ly - 4, e.z - 5, e.x + 14, ly + 0.12, e.z + 4, 'wood', { col: '#a8794e' });
  for (const [a, b, c, d] of [[4.5, 3.9, 14, 4], [13.9, -5, 14, 3.9]]) addBox(e.x + a, ly + 0.12, e.z + b, e.x + c, ly + 1.15, e.z + d, 'metal', { col: '#3a3f45' });
  for (const u of [7, 10.5]) addBox(e.x + u - 1.2, ly + 0.12, e.z - 1.2, e.x + u + 1.2, ly + 0.55, e.z - 0.7, 'wood', { col: '#7a5236' });
  addSign(textTex(L('LOOKOUT', 'AUSSICHTSPUNKT'), { w: 512, h: 128, size: 70, color: '#fff', glow: '#7dff9a' }), e.x + 9.2, ly + 2.4, e.z - 5.05, 3.2, 0.8, Math.PI);
  addBox(e.x + 8.6, ly, e.z - 5.3, e.x + 9.8, ly + 2.0, e.z - 5.1, 'wood', { col: '#7a5236', solid: false });
  const bx = e.x + 12.4, bz = e.z + 2.6;
  addGeo('metal', new THREE.CylinderGeometry(0.09, 0.16, 0.86, 10), M4(bx, ly + 0.55, bz), '#5a636d');
  addGeo('metal', new THREE.BoxGeometry(0.42, 0.24, 0.3), M4(bx, ly + 1.1, bz, Math.PI), '#f0b429');
  addBox(bx - 0.22, ly, bz - 0.22, bx + 0.22, ly + 1.2, bz + 0.22, null, { visible: false });
  switches.push({ enabled: true, pos: new Vector3(bx, ly + 1.2, bz), label: ['Binoculars: look for sun coins', 'Fernglas: nach Sonnenmünzen Ausschau halten'], onUse: () => towerScope(Math.PI, bx, bz), btnMat: { emissive: new Color() } });
  // Grenzen: unsichtbare Wände rund ums Tal (außer zur Stadtmauer hin)
  addBox(VAL.x0 + 2, -5, VAL.z0, VAL.x0 + 3, 200, VAL.z1, null, { visible: false, shoot: true });
  addBox(VAL.x1 - 3, -5, VAL.z0, VAL.x1 - 2, 200, VAL.z1, null, { visible: false, shoot: true });
  addBox(VAL.x0, -5, VAL.z0 + 2, VAL.x1, 200, VAL.z0 + 3, null, { visible: false, shoot: true });
  addBox(VAL.x0, -5, VAL.z1 - 1, -150, 200, VAL.z1, null, { visible: false, shoot: true });
  addBox(130, -5, VAL.z1 - 1, 150, 200, VAL.z1, null, { visible: false, shoot: true });
  // Weinkisten (Aufgabe „Weinlese“)
  const rng = mulberry32(404), wood = new THREE.MeshStandardMaterial({ color: '#a8794e', roughness: 0.9 }), grape = new THREE.MeshStandardMaterial({ color: '#5b2a6e', roughness: 0.5 });
  const spots = [[8.4 + 2.8 * 2, -200], [8.4 + 2.8 * 5, -214], [8.4 + 2.8 * 9, -205], [8.4 + 2.8 * 12, -228], [8.4 + 2.8 * 7, -232], [58, -246]];   // zwischen den Reihen
  for (const [x, z] of spots) {
    const g = new THREE.Group(), b = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.32, 0.42), wood); b.position.y = 0.16; g.add(b);
    for (let k = 0; k < 9; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.075, 7, 5), grape); s.position.set((rng() - 0.5) * 0.45, 0.34 + rng() * 0.08, (rng() - 0.5) * 0.28); g.add(s); }
    g.position.set(x, valleyY(x, z), z); g.rotation.y = rng() * 3; g.visible = false; scene.add(g); VAL.crates.push(g);
  }
  // Ringe fürs Bergrennen
  const R = VAL.road;
  for (let s = 34; s < R.length * 2 - 6; s += 46) { const r = R[Math.round(s / 2)], m = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.11, 10, 48), SIDE.ringMat); m.position.set(r.x, r.y + 2.1, r.z); m.lookAt(r.x + r.tx, r.y + 2.1, r.z + r.tz); m.visible = false; scene.add(m); VAL.rings.push(m); }
  { const r = R[R.length - 1], m = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.11, 10, 48), SIDE.ringMat); m.position.set(r.x, r.y + 2.1, r.z - 1); m.lookAt(r.x + r.tx, r.y + 2.1, r.z - 1 + r.tz); m.visible = false; scene.add(m); VAL.rings.push(m); }
}
function buildValleyExtras() {
  // Holzsteg in den See (Nordufer, vom Seeweg aus) mit zwei Ruderbooten
  const a = Math.atan2(-1, -0.2), px = VLAKE.x + Math.cos(a) * 24, pz = VLAKE.z + Math.sin(a) * 24, ux = -Math.cos(a), uz = -Math.sin(a), y = VLAKE.y + 0.25;
  for (let k = 0; k < 7; k++) { const cx = px + ux * k * 1.6, cz = pz + uz * k * 1.6; addGeo('wood', new THREE.BoxGeometry(1.8, 0.12, 1.55), M4(cx, y, cz, -a + Math.PI / 2), '#a8794e'); addBox(cx - 0.9, y - 0.3, cz - 0.9, cx + 0.9, y + 0.06, cz + 0.9, null, { visible: false }); }
  for (const [sx, d] of [[-1.6, 6.5], [1.7, 8.5]]) {
    const cx = px + ux * d - uz * sx, cz = pz + uz * d + ux * sx, hull = new THREE.SphereGeometry(1, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); hull.scale(0.65, 0.35, 1.6);
    addGeo('wood', hull, M4(cx, VLAKE.y + 0.02, cz, -a + 0.3 * sx, 1, 1, 1, Math.PI), '#e9e2d6'); addGeo('wood', new THREE.BoxGeometry(1.1, 0.06, 0.25), M4(cx, VLAKE.y + 0.05, cz, -a + 0.3 * sx), '#7a5236');
  }
  // Leitplanken: dort, wo das Gelände neben der Valley Road steil abfällt
  const R = VAL.road, post = new THREE.CylinderGeometry(0.06, 0.06, 0.8, 6);
  for (let k = 20; k < R.length - 12; k += 2) {
    const r = R[k];
    for (const sd of [-1, 1]) {
      const ex = r.x - r.tz * 4.8 * sd, ez = r.z + r.tx * 4.8 * sd, ox = r.x - r.tz * 9 * sd, oz = r.z + r.tx * 9 * sd;
      if (valleyY(ox, oz) > r.y - 1.6) continue;
      addGeo('metal', post, M4(ex, r.y + 0.4, ez), '#9aa0a6');
      const n = R[k + 2], nx2 = n.x - n.tz * 4.8 * sd, nz2 = n.z + n.tx * 4.8 * sd, L0 = Math.hypot(nx2 - ex, nz2 - ez);
      addGeo('metal', new THREE.BoxGeometry(0.06, 0.28, L0 + 0.05), M4((ex + nx2) / 2, (r.y + n.y) / 2 + 0.68, (ez + nz2) / 2, Math.atan2(nx2 - ex, nz2 - ez)), '#c8ccd2');
      addBox(Math.min(ex, nx2) - 0.08, r.y, Math.min(ez, nz2) - 0.08, Math.max(ex, nx2) + 0.08, r.y + 0.85, Math.max(ez, nz2) + 0.08, null, { visible: false });
    }
  }
}
function showVRings(i) { VAL.rings.forEach((r, k) => { r.visible = i >= 0 && (k === i || k === i + 1); r.material = k === i ? SIDE.ringMat : SIDE.nextMat; }); }
function buildValley() {
  buildValleyRoad(); buildValleyHeights(); buildValleyMesh();
  const myQ = pickVillaPad(); VAL.pads.forEach((q, k) => q === myQ ? buildMyVilla(q) : buildVilla(q, k));   // eine Villa ist zu kaufen (q2_estate.js)
  buildValleySign(); buildValleyPlaces(); buildValleyPlants(); buildValleyGrass(); buildValleyExtras();
  buildStation('valley', -17, -162, Math.PI / 2);
  if (state.signOn) setSignLit(true);
}
function updateValley(dt) {
  VAL.t += dt;
  if (mission && mission.id === 'vgrapes') for (const c of VAL.crates) if (c.visible) c.rotation.y += dt * 0.6;
}
// Straßenname im Tal (Navi)
function valleyStreet(x, z) { if (!VAL.road.length || z > -147 || x < VAL.x0 || x > VAL.x1) return null; return roadNear(x, z).d < 6 ? 'Valley Road' : ''; }
// Route ins Tal: Stadtteil bis zum Tor, dann die Valley Road entlang
// Weg von einem Punkt im Tal bis auf die Valley Road: über Zufahrt oder Stichstraße bzw. den Seeweg, wenn die näher liegen
function valleyAccess(p) {
  const m = roadNear(p.x, p.z); let best = { pts: [], i: m.i, d: m.d };
  for (const R of VAL.roads) {
    if (R === VAL.road || R === VAL.lakeLoop) continue;
    const q = roadProj(R, p.x, p.z); if (q.d > best.d - 2 || q.d > 30) continue;
    const pts = []; for (let k = q.i; k > 0; k -= 3) pts.push(R[k]); pts.push(R[0]);
    best = { pts, i: roadNear(R[0].x, R[0].z).i, d: q.d };
  }
  const O = VAL.lakeLoop, S = VAL.lakeSpur;
  if (O && S) { const q = roadProj(O, p.x, p.z); if (q.d < best.d - 2 && q.d < 30) {   // Ring bis zum Zubringer (Anfang = Ende des Rings), dann zurück zur Valley Road
    const n = O.length - 1, pts = [];
    if (q.i < n / 2) for (let k = q.i; k > 0; k -= 3) pts.push(O[k]); else for (let k = q.i + 1; k < n; k += 3) pts.push(O[k]);
    for (let k = S.length - 1; k > 0; k -= 3) pts.push(S[k]); pts.push(S[0]);
    best = { pts, i: roadNear(S[0].x, S[0].z).i, d: q.d };
  } }
  return best;
}
function valleyRoute(from, to, cityRoute) {
  const gate = new Vector3(-28, 0, -140), V = r => new Vector3(r.x, 0, r.z), pts = [];
  const fIn = inValley(from), tIn = inValley(to);
  if (fIn && tIn && Math.hypot(to.x - from.x, to.z - from.z) < 30) return [V(from), V(to)];   // gleich nebenan
  const A = fIn ? valleyAccess(from) : { pts: [], i: 0 }, B = tIn ? valleyAccess(to) : { pts: [], i: 0 };
  if (fIn) { pts.push(V(from)); for (const r of A.pts) pts.push(V(r)); } else pts.push(...cityRoute(from, gate));   // endet am Tor
  const a = A.i, b = B.i, st = a <= b ? 4 : -4;
  for (let i = a; st > 0 ? i < b : i > b; i += st) pts.push(V(VAL.road[i]));
  if (tIn) { pts.push(V(VAL.road[b])); for (let k = B.pts.length - 1; k >= 0; k--) pts.push(V(B.pts[k])); pts.push(V(to)); }
  else { pts.push(gate.clone()); pts.push(...cityRoute(gate, to).slice(1)); }   // raus aus dem Tal: übers Tor in die Stadt
  // Doppelte Punkte weg
  for (let k = pts.length - 1; k > 0; k--) if (pts[k].distanceTo(pts[k - 1]) < 1) pts.splice(k, 1);
  return pts;
}
// Karte: Höhen schattiert, Straße, See
function drawValleyMap(g) {
  if (!VAL.h) return;
  const W = Math.round((VAL.x1 - VAL.x0) * MAP_S), Hh = Math.round((VAL.z1 - VAL.z0) * MAP_S), img = g.createImageData(W, Hh), D = img.data;
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
    const wx = VAL.x0 + x / MAP_S, wz = VAL.z0 + y / MAP_S, h = valleyY(wx, wz), sh = (valleyY(wx - 1, wz - 1) - valleyY(wx + 1, wz + 1)) * 6;
    const t = clamp(h / 70, 0, 1), k = (y * W + x) * 4;
    D[k] = clamp(88 + t * 92 + sh, 0, 255); D[k + 1] = clamp(128 + t * 52 + sh, 0, 255); D[k + 2] = clamp(70 + t * 40 + sh * 0.6, 0, 255); D[k + 3] = 255;
  }
  g.putImageData(img, (VAL.x0 - MAP_X0) * MAP_S, (VAL.z0 - MAP_Z0) * MAP_S);
  g.fillStyle = '#2d7f99'; g.beginPath(); g.arc((VLAKE.x - MAP_X0) * MAP_S, (VLAKE.z - MAP_Z0) * MAP_S, VLAKE.r * MAP_S, 0, 7); g.fill();
  g.strokeStyle = '#3d3c46'; g.lineWidth = 7.4 * MAP_S; g.lineJoin = g.lineCap = 'round'; g.beginPath();
  VAL.road.forEach((r, k) => { const x = (r.x - MAP_X0) * MAP_S, y = (r.z - MAP_Z0) * MAP_S; k ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
  for (const R of VAL.roads || []) { if (R === VAL.road) continue; g.strokeStyle = VAL.drives.includes(R) ? '#b9a58c' : '#3d3c46'; g.lineWidth = (VAL.drives.includes(R) ? 4 : 5.6) * MAP_S; g.beginPath();
    R.forEach((r, k) => { const x = (r.x - MAP_X0) * MAP_S, y = (r.z - MAP_Z0) * MAP_S; k ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); }
  g.fillStyle = '#4f7d32'; g.fillRect((VVINE.x0 - MAP_X0) * MAP_S, (VVINE.z0 - MAP_Z0) * MAP_S, (VVINE.x1 - VVINE.x0) * MAP_S, (VVINE.z1 - VVINE.z0) * MAP_S);
}

// ---------- Nebenaufgaben im Tal ----------
NPC_SPOTS.still.push(
  [-14, -156.5, Math.PI / 2, 'idle', 'Sports_Female_02', 'Tina', 'vclimb'],
  [-41.2, -166, -Math.PI / 2, 'wait', 'Male_Adult_20', 'Earl', 'vshake'],
  [4, -186, Math.PI / 2, 'look', 'Female_Adult_04', 'Rosa', 'vgrapes'],
  [-63, -184, -2.4, 'phone', 'Male_Adult_05', ['Mr. Brandt', 'Herr Brandt'], 'vsign'],
  [8.6, -156, -Math.PI / 2, 'wait', 'Male_Adult_03', ['Farmer Toni', 'Bauer Toni'], 'vsheep']);   // vor dem Weidetor
Object.assign(SIDE_WHO, { vsheep: ['Farmer Toni', 'Bauer Toni'], vclimb: 'Tina', vshake: 'Earl', vgrapes: 'Rosa', vsign: ['Mr. Brandt', 'Herr Brandt'] });
Object.assign(SIDE_WHERE, { vsheep: ['Palmera Valley, at the pasture gate', 'Palmera Valley, am Weidetor'], vclimb: ['Palmera Valley, at the scooters', 'Palmera Valley, bei den Scootern'], vshake: ["Palmera Valley, at Burger Bro's", "Palmera Valley, bei Burger Bro's"], vgrapes: ['Palmera Valley, at the vineyard', 'Palmera Valley, am Weinberg'], vsign: ['Palmera Valley, west side of the square', 'Palmera Valley, Westseite vom Platz'] });
const VCLIMB_GOLD = 56, VCLIMB_SILVER = 70;
const SHEEP = { x: 52, z: -214, gate: { x: 11, z: -156 } };   // Ausreißerin „Wolke“ grast hinter dem Weinberg
const VALLEY_MISSIONS = [
  {
    id: 'vsheep', side: true, giver: 'vsheep', title: ['The Runaway Sheep', 'Das Ausreißer-Schaf'], sub: ['Bring Wolke back to the pasture', 'Wolke zurück auf die Weide bringen'], reward: 700, time: 180, replay: true,
    intro: ['Morning! My sheep Wolke squeezed through the fence again – she\'s grazing somewhere behind the vineyard. Walk up to her and she\'ll follow you. Lead her back through the gate here, but not too fast!', 'Moin! Mein Schaf Wolke hat sich wieder durch den Zaun gequetscht – sie grast irgendwo hinter dem Weinberg. Geh zu ihr hin, dann läuft sie dir nach. Führ sie hier durchs Tor zurück, aber nicht zu schnell!'],
    hint: ['Walk, don\'t sprint: if you get more than 20 m ahead, Wolke stops and waits.', 'Gehen, nicht rennen: Bist du mehr als 20 m weg, bleibt Wolke stehen und wartet.'],
    thanks: ['There she is! Thank you – she always listens to strangers more than to me.', 'Da ist sie ja! Danke – auf Fremde hört sie immer mehr als auf mich.'],
    setup() {
      const A = makeFarmAnimal('sheep'); A.x = SHEEP.x; A.z = SHEEP.z; A.y = valleyY(A.x, A.z) ?? 0; A.yaw = 1.2; A.root.position.set(A.x, A.y, A.z); A.root.rotation.y = A.yaw;
      mstate.sheep = A; mstate.follow = false; mstate.baa = 0;
    },
    update(dt) {
      const A = mstate.sheep, b = player.body.pos, d = Math.hypot(b.x - A.x, b.z - A.z), T = performance.now() / 1000;
      if (!mstate.follow && d < 3.5) { mstate.follow = true; farmSound(A); toast(L('Wolke trots after you.', 'Wolke trabt dir hinterher.')); }
      let moving = false;
      if (mstate.follow && d < 20 && d > 2.2) {
        const sp = Math.min(3.4, 1.2 + (d - 2.2) * 0.9) * dt, k = sp / d; A.x += (b.x - A.x) * k; A.z += (b.z - A.z) * k; moving = true;
        const want = Math.atan2(b.x - A.x, b.z - A.z); let dy = want - A.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); A.yaw += dy * Math.min(1, dt * 6);
      }
      A.y = valleyY(A.x, A.z) ?? A.y; A.root.position.set(A.x, A.y, A.z); A.root.rotation.y = A.yaw;
      for (const l of A.legs) l.rotation.x = moving ? Math.sin(T * 9 + l.userData.ph) * 0.55 : l.rotation.x * 0.8;
      A.head.rotation.x = moving ? 0 : 0.35 + Math.sin(T * 1.3) * 0.1;
      if ((mstate.baa -= dt) < 0) { mstate.baa = 6 + Math.random() * 6; if (d < 25) farmSound(A); }
      const F = FARM, inPen = A.x > F.x0 + 0.8 && A.x < F.x1 - 0.8 && A.z > F.z0 + 0.8 && A.z < F.z1 - 0.8;
      if (inPen) { sfx.ui('confirm'); burst(new Vector3(A.x, A.y + 1, A.z), '#ffffff', 16, 2.5, 0.4); return { done: true }; }
      return { text: !mstate.follow ? L('Find <em>Wolke</em> behind the vineyard', 'Finde <em>Wolke</em> hinter dem Weinberg') : d >= 20 ? L('Wolke stopped – go back to her', 'Wolke ist stehen geblieben – geh zu ihr zurück') : L('Lead Wolke through the <em>gate</em> onto the pasture', 'Führ Wolke durchs <em>Tor</em> auf die Weide') };
    },
    pins() { const A = mstate.sheep; return !A ? [] : !mstate.follow ? [{ p: new Vector3(A.x, A.y, A.z), kind: 'flag', col: '#ffffff' }] : [{ p: new Vector3(SHEEP.gate.x, 0, SHEEP.gate.z), kind: 'flag', col: '#7dff6a' }]; },
    cleanup(ok) {
      const A = mstate.sheep; if (!A) return;
      if (ok || (A.x > FARM.x0 && A.x < FARM.x1 && A.z > FARM.z0 && A.z < FARM.z1)) { A.st = 'graze'; A.t = 3; FARM.herd.push(A); } else scene.remove(A.root);
      mstate.sheep = null;
    }
  },
  {
    id: 'vclimb', side: true, giver: 'vclimb', title: ['Hill Climb', 'Bergrennen'], sub: ['Up Valley Road against the clock', 'Die Valley Road hoch gegen die Uhr'], reward: 2000, time: 100, replay: true,
    intro: [`Hey, I'm Tina! Valley Road, from here all the way up to the lake. Grab a scooter and ride through every ring. Under ${VCLIMB_GOLD} seconds and you're a legend!`, `Hey, ich bin Tina! Die Valley Road, von hier bis ganz hoch zum See. Schnapp dir einen Scooter und fahr durch jeden Ring. Unter ${VCLIMB_GOLD} Sekunden, und du bist eine Legende!`],
    hint: ['Just follow the rings up the road. A scooter is much faster than running!', 'Immer den Ringen nach, die Straße hoch. Mit dem Scooter geht es viel schneller als zu Fuß!'],
    thanks: ['What a ride! Talk to me if you want to go again.', 'Was für eine Fahrt! Sprich mich an, wenn du nochmal willst.'],
    setup() { mstate.ring = 0; mstate.t0 = performance.now(); showVRings(0); },
    update() {
      const i = mstate.ring, R = VAL.rings; if (i >= R.length) return { done: true };
      const b = player.body.pos, r = R[i];
      if (b.distanceTo(r.position) < 2.9) {
        mstate.ring++; sfx.ui('confirm'); burst(r.position.clone(), '#ffcf3a', 18, 3, 0.4);
        if (mstate.ring >= R.length) {
          const secs = (performance.now() - mstate.t0) / 1000, medal = secs < VCLIMB_GOLD ? 'GOLD' : secs < VCLIMB_SILVER ? L('SILVER', 'SILBER') : 'BRONZE';
          showVRings(-1); setTimeout(() => showBanner(`${medal}!`, L(`Hill Climb in ${secs.toFixed(1)} s`, `Bergrennen in ${secs.toFixed(1)} s`), 4), 4200);
          if (medal === 'GOLD' && !state.vclimbGold) { state.vclimbGold = true; addMoney(3000); setTimeout(() => toast(L('Gold bonus: +$3,000', 'Gold-Bonus: +3.000 $')), 5200); }
          return { done: true };
        }
        showVRings(mstate.ring);
      }
      const secs = (performance.now() - mstate.t0) / 1000;
      return { text: L(`Ring ${mstate.ring + 1}/${R.length} · ${secs.toFixed(1)} s (gold under ${VCLIMB_GOLD} s)`, `Ring ${mstate.ring + 1}/${R.length} · ${secs.toFixed(1)} s (Gold unter ${VCLIMB_GOLD} s)`), goal: r.position };
    },
    pins() { return VAL.rings.slice(mstate.ring, mstate.ring + 1).map(r => ({ p: r.position, kind: 'ring', col: '#ffcf3a', edge: true })); },
    cleanup() { showVRings(-1); }
  },
  {
    id: 'vshake', side: true, giver: 'vshake', title: ['Shake Express', 'Shake-Express'], sub: ["Three milkshakes for the villas", 'Drei Milchshakes für die Villen'], reward: 3000, time: 170,
    intro: ["Burger Bro's Valley, Earl speaking! Three villas up on the hill ordered milkshakes, and my driver is stuck in traffic. Take them up there before they melt? The houses are marked.", "Burger Bro's Valley, hier ist Earl! Drei Villen oben am Hang haben Milchshakes bestellt, und mein Fahrer steckt im Stau. Bringst du sie hoch, bevor sie schmelzen? Die Häuser sind markiert."],
    hint: ['Up the hill to the marked villas! A scooter helps.', 'Den Hang hoch zu den markierten Villen! Ein Scooter hilft.'],
    thanks: ['Five stars from all three villas! You can work for me any time.', 'Fünf Sterne von allen drei Villen! Du kannst jederzeit bei mir anfangen.'],
    setup() { const n = VAL.villas.length; mstate.left = [Math.min(1, n - 1), Math.min(3, n - 1), Math.min(5, n - 1)].filter((v, k, a) => a.indexOf(v) === k); mstate.n = mstate.left.length; },
    update() {
      const b = player.body.pos;
      for (const k of mstate.left) { const v = VAL.villas[k]; if (Math.hypot(b.x - v.door.x, b.z - v.door.z) < 2.6 && Math.abs(b.y - v.door.y - 0.9) < 2.5) { mstate.left = mstate.left.filter(q => q !== k); sfx.ui('confirm'); toast(L(`Delivered to ${v.name}. ${mstate.left.length ? mstate.left.length + ' to go.' : 'All done!'}`, `Geliefert an ${v.name}. ${mstate.left.length ? 'Noch ' + mstate.left.length + '.' : 'Alle geliefert!'}`)); break; } }
      if (!mstate.left.length) return { done: true };
      const next = mstate.left.map(k => VAL.villas[k]).sort((p, q) => p.door.distanceTo(b) - q.door.distanceTo(b))[0];
      return { text: L(`Shakes ${mstate.n - mstate.left.length}/${mstate.n}. Next: <em>${next.name}</em> up on the hill – go to the front, by the pool.`, `Shakes ${mstate.n - mstate.left.length}/${mstate.n}. Nächste: <em>${next.name}</em> oben am Hang – nach vorn zum Pool.`), goal: next.door };
    },
    pins() { return (mstate.left || []).map(k => ({ p: VAL.villas[k].door, kind: 'goal', col: '#ffc93a', edge: true })); }
  },
  {
    id: 'vgrapes', side: true, giver: 'vgrapes', title: ['Grape Harvest', 'Weinlese'], sub: ["Rosa's crates", 'Rosas Kisten'], reward: 2500,
    intro: ['Ciao! I am Rosa. This is my vineyard. My helpers picked the grapes and then … left the crates everywhere. Six crates, between the vines and one further up the hill. Can you collect them?', 'Ciao! Ich bin Rosa, das ist mein Weinberg. Meine Helfer haben gelesen und die Kisten dann … überall stehen lassen. Sechs Kisten, zwischen den Reben und eine weiter oben am Hang. Sammelst du sie ein?'],
    hint: ['The crates are between the rows of vines. One is further up the hill, above the vineyard.', 'Die Kisten stehen zwischen den Rebreihen. Eine steht weiter oben am Hang, über dem Weinberg.'],
    thanks: ['Grazie mille! This will be a wonderful vintage.', 'Grazie mille! Das wird ein wunderbarer Jahrgang.'],
    setup() { mstate.got = []; VAL.crates.forEach(c => c.visible = true); },
    update() {
      const b = player.body.pos;
      VAL.crates.forEach((c, i) => { if (c.visible && b.distanceTo(c.position) < 1.7) { c.visible = false; mstate.got.push(i); sfx.pick(); toast(L(`Crate ${mstate.got.length}/${VAL.crates.length}`, `Kiste ${mstate.got.length}/${VAL.crates.length}`)); } });
      const r = giverPos('vgrapes');
      if (mstate.got.length >= VAL.crates.length) {
        if (Math.hypot(b.x - r.x, b.z - r.z) < 2.6) return { done: true };
        return { text: L('All six crates! Bring them to <em>Rosa</em> at the vineyard.', 'Alle sechs Kisten! Bring sie zu <em>Rosa</em> am Weinberg.'), goal: r };
      }
      const next = VAL.crates.filter(c => c.visible).sort((p, q) => p.position.distanceTo(b) - q.position.distanceTo(b))[0];
      return { text: L(`Crates ${mstate.got.length}/${VAL.crates.length}. They are between the vines (and one up on the hill).`, `Kisten ${mstate.got.length}/${VAL.crates.length}. Sie stehen zwischen den Reben (und eine oben am Hang).`), goal: next.position };
    },
    pins() { return VAL.crates.filter(c => c.visible).map(c => ({ p: c.position, kind: 'grape', col: '#b46cff' })); },
    cleanup() { VAL.crates.forEach(c => c.visible = false); }
  },
  {
    id: 'vsign', side: true, giver: 'vsign', title: ['Lights On!', 'Licht an!'], sub: ['The PALMERA VALLEY sign', 'Der PALMERA-VALLEY-Schriftzug'], reward: 3500,
    intro: ['Good day, Brandt, caretaker. The big PALMERA VALLEY sign up there is dark again. Three fuses tripped: two at the sign posts, one on the radio mast platform. The mast ladder is gone … but you have that portal device, right?', 'Guten Tag, Brandt, Hausmeister. Der große PALMERA-VALLEY-Schriftzug da oben ist wieder dunkel. Drei Sicherungen sind raus: zwei an den Pfosten vom Schriftzug, eine oben auf der Plattform vom Funkmast. Die Leiter am Mast ist weg … aber Sie haben doch dieses Portal-Ding?'],
    hint: ['Two fuses are at the outer posts of the sign. For the mast: one portal on the panel at the mast base, the other on the panel at the hut up on the platform.', 'Zwei Sicherungen sind an den äußeren Pfosten vom Schriftzug. Für den Mast: ein Portal auf die Platte am Mastsockel, das andere auf die Platte an der Hütte oben auf der Plattform.'],
    thanks: ['Look at that! The whole city can see it again. Thank you!', 'Schauen Sie mal! Die ganze Stadt kann ihn wieder sehen. Danke!'],
    setup() { VAL.fuses.forEach(f => { f.on = false; f.led.material.color.set('#ff3030'); f.sw.enabled = true; }); },
    update() {
      const left = VAL.fuses.filter(f => !f.on);
      if (!left.length) { state.signOn = true; setSignLit(true); saveProgress(); return { done: true }; }
      const b = player.body.pos, next = left.slice().sort((p, q) => p.pos.distanceTo(b) - q.pos.distanceTo(b))[0], mast = next === VAL.fuses[2];
      return { text: L(`Fuses ${3 - left.length}/3. `, `Sicherungen ${3 - left.length}/3. `) + (mast ? L('The last one is on the <em>radio mast platform</em>: one portal on the panel at the mast base, the other on the panel at the hut up top.', 'Die nächste ist oben auf der <em>Plattform vom Funkmast</em>: ein Portal auf die Platte am Mastsockel, das andere auf die Platte an der Hütte oben.') : L(`Next: the fuse box at a <em>post of the sign</em> up on the hill (${K('use')}).`, `Nächste: der Sicherungskasten an einem <em>Pfosten vom Schriftzug</em> oben am Hang (${K('use')}).`)), goal: next.pos };
    },
    pins() { return VAL.fuses.filter(f => !f.on).map(f => ({ p: f.pos, kind: 'goal', col: '#ffc93a', edge: true })); },
    cleanup() { VAL.fuses.forEach(f => { f.sw.enabled = false; }); }
  }
];
for (const m of VALLEY_MISSIONS) {
  const s = NPC_SPOTS.still.find(s => s[6] === m.giver);
  m.start = new Vector3(s[0], 0, s[1]); m.cp = { pos: new Vector3(s[0] - Math.sin(s[2]) * 1.5, 0, s[1] - Math.cos(s[2]) * 1.5), yaw: s[2] };
  SIDE_MISSIONS.push(m); MISSIONS.push(m);
}
