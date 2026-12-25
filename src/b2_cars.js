
// ===================================================================
// Fahrzeuge: Karosserien nach echten Fahrzeugtypen (ohne Marken),
// geloftet aus Seitenriss, Draufsicht und Querschnitt.
// Verkehr: instanziert (wenige Zeichenaufrufe), mit Ampeln und Abstand.
// ===================================================================
const PLATE_TEX = canvasTex(512, 256, (g) => {
  for (let i = 0; i < 8; i++) {
    const x = (i % 2) * 256, y = Math.floor(i / 2) * 64;
    g.fillStyle = '#f3efe2'; g.fillRect(x + 2, y + 2, 252, 60);
    g.strokeStyle = '#26324f'; g.lineWidth = 3; g.strokeRect(x + 4, y + 4, 248, 56);
    g.fillStyle = '#c4364a'; g.font = '700 13px Arial'; g.textAlign = 'center'; g.fillText('PALMERA BAY', x + 128, y + 18);
    g.fillStyle = '#1d2747'; g.font = '700 34px Arial';
    const L = 'ABCDEFGHJKLMNPRSTVWXYZ', c = () => L[Math.floor(rnd() * L.length)], d = () => Math.floor(rnd() * 10);
    g.fillText(`${c()}${c()}${d()} ${d()}${c()}${d()}${d()}`, x + 128, y + 52);
  }
}, { repeat: false });
const CARMATS = {
  carPaint: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.5, clearcoat: 1, clearcoatRoughness: 0.04 }),
  carGlass: new THREE.MeshPhysicalMaterial({ color: '#141c22', roughness: 0.03, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.3 }),
  carChrome: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.14, metalness: 1 }),
  carRubber: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, metalness: 0 }),
  carTrim: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.1 }),
  carLight: new THREE.MeshStandardMaterial({ color: '#fff9ee', emissive: '#fff3dc', emissiveIntensity: 1.6, roughness: 0.06, metalness: 0.2 }),
  carTail: new THREE.MeshStandardMaterial({ color: '#8f0a12', emissive: '#ff1a24', emissiveIntensity: 1.1, roughness: 0.12 }),
  carPlate: new THREE.MeshStandardMaterial({ map: PLATE_TEX, roughness: 0.45, metalness: 0.1 })
};
for (const k of Object.keys(CARMATS)) { MATDEF[k] = { rough: 0.3 }; MATERIALS[k] = CARMATS[k]; }

// Fahrzeugtypen (Maße in Metern, x nach vorne, Ursprung Mitte am Boden)
//  top/belt/bot: Stützpunkte [x, y] für Dachlinie, Fensterunterkante, Unterkante (ohne Radläufe)
//  ws / rw: Frontscheibe / Heckscheibe [x vorn, x hinten]; side: Seitenfenster [x vorn, x hinten]
const VEH = {
  sedan: { L: 2.43, W: 0.92, wx: [1.42, -1.43], R: 0.335, pf: 5, pr: 6, tumble: 0.2,
    top: [[2.43, .55], [2.4, .7], [2.3, .78], [1.9, .84], [1.2, .92], [.8, .96], [.45, 1.12], [.05, 1.36], [-.2, 1.44], [-.95, 1.43], [-1.35, 1.32], [-1.75, 1.08], [-1.9, 1.02], [-2.3, 1.0], [-2.4, .92], [-2.43, .64]],
    belt: [[2.43, .95], [.8, .97], [-1.7, 1.04], [-2.43, 1.04]], bot: [[2.43, .36], [2.25, .26], [1.85, .2], [-1.85, .2], [-2.25, .28], [-2.43, .4]],
    ws: [.8, -.05], rw: [-1.0, -1.78], side: [[.72, -.28], [-.38, -1.62]], doors: [.9, -.33, -1.5], grille: 'wide', head: 'slim', tail: 'split', rim: 'twin5' },
  hatch: { L: 2.13, W: 0.9, wx: [1.3, -1.33], R: 0.32, pf: 5, pr: 7, tumble: 0.2,
    top: [[2.13, .55], [2.1, .7], [2.0, .79], [1.6, .86], [1.05, .94], [.7, .98], [.25, 1.3], [-.05, 1.45], [-1.25, 1.45], [-1.75, 1.4], [-2.0, 1.22], [-2.1, 1.0], [-2.13, .66]],
    belt: [[2.13, .97], [.7, .98], [-1.9, 1.05], [-2.13, 1.05]], bot: [[2.13, .35], [1.9, .25], [1.5, .19], [-1.5, .19], [-1.95, .27], [-2.13, .4]],
    ws: [.7, 0.0], rw: [-1.7, -2.08], side: [[.62, -.38], [-.46, -1.42], [-1.5, -1.8]], doors: [.82, -.42, -1.38], grille: 'slim', head: 'round', tail: 'split', rim: 'mesh' },
  suv: { L: 2.45, W: 0.98, wx: [1.45, -1.45], R: 0.38, pf: 6, pr: 9, tumble: 0.12, rails: true, clad: true,
    top: [[2.45, .7], [2.42, .88], [2.3, .98], [1.9, 1.06], [1.15, 1.12], [.85, 1.16], [.45, 1.48], [.15, 1.72], [-.2, 1.78], [-2.05, 1.76], [-2.3, 1.68], [-2.4, 1.3], [-2.45, .8]],
    belt: [[2.45, 1.14], [.85, 1.16], [-2.45, 1.21]], bot: [[2.45, .5], [2.2, .38], [1.8, .3], [-1.8, .3], [-2.2, .38], [-2.45, .52]],
    ws: [.85, .1], rw: [-2.22, -2.44], side: [[.75, -.35], [-.45, -1.5], [-1.6, -2.15]], doors: [1.0, -.4, -1.55], grille: 'big', head: 'slim', tail: 'bar', rim: 'multi' },
  sport: { L: 2.25, W: 0.96, wx: [1.25, -1.22], R: 0.34, pf: 4, pr: 5, tumble: 0.28, spoiler: true, haunch: 0.04,
    top: [[2.25, .48], [2.22, .58], [2.1, .66], [1.6, .74], [.95, .82], [.6, .86], [.15, 1.12], [-.25, 1.26], [-.8, 1.25], [-1.5, 1.05], [-1.95, .96], [-2.2, .92], [-2.25, .6]],
    belt: [[2.25, .82], [.6, .86], [-1.6, .95], [-2.25, .95]], bot: [[2.25, .25], [2.0, .18], [1.6, .14], [-1.6, .14], [-2.0, .2], [-2.25, .3]],
    ws: [.6, -.22], rw: [-.85, -1.5], side: [[.5, -.98]], doors: [.75, -1.05], grille: 'intake', head: 'sharp', tail: 'bar', rim: 'sport' },
  muscle: { L: 2.4, W: 0.95, wx: [1.45, -1.32], R: 0.35, pf: 7, pr: 8, tumble: 0.24,
    top: [[2.4, .6], [2.37, .76], [2.25, .84], [1.5, .92], [.75, .96], [.35, 1.1], [-.05, 1.3], [-.45, 1.34], [-.85, 1.3], [-1.85, 1.02], [-2.3, 1.0], [-2.4, .72]],
    belt: [[2.4, .95], [.6, .96], [-1.7, 1.0], [-2.4, 1.0]], bot: [[2.4, .33], [2.15, .22], [1.8, .17], [-1.7, .17], [-2.1, .24], [-2.4, .36]],
    ws: [.65, -.12], rw: [-.82, -1.82], side: [[.55, -.78]], doors: [.8, -.9], grille: 'muscle', head: 'round', tail: 'bar', rim: 'twin5' },
  pickup: { L: 2.9, W: 1.0, wx: [1.85, -1.75], R: 0.4, pf: 8, pr: 12, tumble: 0.1, bed: [-.86, -2.86], clad: true,
    top: [[2.9, .88], [2.86, 1.12], [2.7, 1.22], [2.1, 1.28], [1.3, 1.34], [1.05, 1.38], [.7, 1.7], [.45, 1.9], [.2, 1.94], [-.72, 1.93], [-.8, 1.62], [-.84, 1.36], [-2.85, 1.36], [-2.9, 1.0]],
    belt: [[2.9, 1.32], [1.05, 1.38], [-.8, 1.41], [-2.9, 1.41]], bot: [[2.9, .6], [2.6, .46], [2.2, .4], [-2.2, .4], [-2.6, .46], [-2.9, .6]],
    ws: [1.05, .3], rw: [-.7, -.84], side: [[.95, -.02], [-.1, -.66]], doors: [1.15, -.06, -.74], grille: 'big', head: 'square', tail: 'tall', rim: 'multi' },
  van: { L: 2.95, W: 1.0, wx: [1.85, -1.8], R: 0.36, pf: 6, pr: 14, tumble: 0.06,
    top: [[2.95, .75], [2.9, 1.0], [2.7, 1.12], [2.3, 1.18], [1.95, 1.28], [1.55, 1.95], [1.25, 2.38], [.9, 2.52], [-2.8, 2.52], [-2.92, 2.4], [-2.95, .9]],
    belt: [[2.95, 1.18], [1.9, 1.22], [-2.95, 1.28]], bot: [[2.95, .45], [2.6, .34], [2.2, .3], [-2.3, .3], [-2.7, .36], [-2.95, .45]],
    ws: [1.95, 1.0], rw: [-2.88, -2.96], side: [[1.75, 1.02]], doors: [1.9, .95, -.25, -1.9], grille: 'van', head: 'square', tail: 'tall', rim: 'steel' }
};
VEH.taxi = Object.assign({}, VEH.sedan, { taxi: true });
const CAR_KINDS = ['sedan', 'sedan', 'hatch', 'hatch', 'suv', 'suv', 'sport', 'muscle', 'pickup', 'van', 'taxi'];
const PAINTS = ['#c41e3a', '#f2f2f2', '#e8e8ea', '#1d3557', '#26262a', '#111113', '#7d8590', '#aeb4bb', '#2a6f97', '#0b6e4f', '#e9c46a', '#f4a261', '#8d2a2a', '#5b3a29', '#ff70a6', '#3a86ff', '#c9b79c', '#38b000'];

// Catmull-Rom durch Stützpunkte (x absteigend), Wert an Stelle x
function prof(P, x) {
  if (x >= P[0][0]) return P[0][1]; if (x <= P[P.length - 1][0]) return P[P.length - 1][1];
  let i = 0; while (i < P.length - 2 && P[i + 1][0] > x) i++;
  const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
  const t = (p1[0] - x) / (p1[0] - p2[0]);
  const m1 = (p2[1] - p0[1]) / Math.max(1e-3, p0[0] - p2[0]) * (p1[0] - p2[0]), m2 = (p3[1] - p1[1]) / Math.max(1e-3, p1[0] - p3[0]) * (p1[0] - p2[0]);
  const t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * p1[1] + (t3 - 2 * t2 + t) * m1 * 0.5 + (-2 * t3 + 3 * t2) * p2[1] + (t3 - t2) * m2 * 0.5;
}
function pushQuad(B, P, N, col) {
  const c = colArr(col), b = B.n;
  for (let i = 0; i < 4; i++) { B.pos.push(P[i][0], P[i][1], P[i][2]); B.nrm.push(N[i][0], N[i][1], N[i][2]); B.uv.push(0, 0); B.col.push(c[0], c[1], c[2]); }
  B.idx.push(b, b + 1, b + 2, b, b + 2, b + 3); B.n += 4;
}
// Loft: Gitter G[i][j], Normalen aus Nachbarn; Material je Viereck über pick(m, i, j)
function loftGrid(G, pick, col, closed = true) {
  const ni = G.length, nj = G[0].length, N = [];
  for (let i = 0; i < ni; i++) { N.push([]); for (let j = 0; j < nj; j++) {
    const a = G[Math.min(ni - 1, i + 1)][j], b = G[Math.max(0, i - 1)][j], c = G[i][closed ? (j + 1) % nj : Math.min(nj - 1, j + 1)], d = G[i][closed ? (j - 1 + nj) % nj : Math.max(0, j - 1)];
    const u = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], v = [c[0] - d[0], c[1] - d[1], c[2] - d[2]];
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n) || 1; N[i].push(n.map(x => x / l));
  } }
  for (let i = 0; i < ni - 1; i++) for (let j = 0; j < (closed ? nj : nj - 1); j++) {
    const j2 = (j + 1) % nj, P = [G[i][j], G[i + 1][j], G[i + 1][j2], G[i][j2]];
    const m = [(P[0][0] + P[2][0]) / 2, (P[0][1] + P[2][1]) / 2, (P[0][2] + P[2][2]) / 2];
    const r = pick(m, i, j); if (!r) continue;
    const [B, c] = Array.isArray(r) ? r : [r, col];
    pushQuad(B, P, [N[i][j], N[i + 1][j], N[i + 1][j2], N[i][j2]], c);
  }
}
const sEase = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// ---------- Räder (Reifen mit Flanke, Alufelge mit Speichen, Bremsscheibe, Sattel) ----------
const wheelCache = new Map();
function wheelGeo(R, style) {
  const key = R + style; if (wheelCache.has(key)) return wheelCache.get(key);
  const out = { carRubber: newBuf(), carChrome: newBuf(), carTrim: newBuf() };
  const add = (k, geo, mtx, col) => mergeInto(out[k], geo, mtx, col);
  const TW = 0.125, ri = R * 0.66;   // halbe Reifenbreite, Felgenradius
  const tp = [];   // Reifenprofil (Lathe um die Achse): innen – Flanke – Lauffläche – Flanke – innen
  const d = R - ri;   // geschlossenes Profil: Felgenhorn – Flanke – Schulter – Lauffläche – Schulter – Flanke – Felgenhorn
  for (const [r, y] of [[0, -0.8], [0.12, -0.96], [0.45, -1], [0.82, -0.94], [0.95, -0.74], [1, -0.42], [1.006, 0], [1, 0.42], [0.95, 0.74], [0.82, 0.94], [0.45, 1], [0.12, 0.96], [0, 0.8]]) tp.push(new THREE.Vector2(ri + r * d, y * TW));
  const tire = new THREE.LatheGeometry(tp, 22); tire.rotateX(Math.PI / 2);
  add('carRubber', tire, new Matrix4(), '#18181a');
  const rimCol = style === 'steel' ? '#4a4d52' : style === 'sport' ? '#2b2d31' : style === 'multi' ? '#b9bec5' : '#d4d8de';
  add('carChrome', (() => { const g = new THREE.CylinderGeometry(ri, ri, TW * 1.6, 24, 1, true); g.rotateX(Math.PI / 2); return g; })(), new Matrix4(), '#8b9096');
  // Felgenstern als ausgeschnittene Scheibe
  const sh = new THREE.Shape(); sh.absarc(0, 0, ri * 0.98, 0, Math.PI * 2);
  const nsp = style === 'mesh' ? 10 : style === 'multi' ? 7 : style === 'sport' ? 5 : style === 'steel' ? 8 : 5;
  for (let k = 0; k < nsp; k++) {
    const a0 = k / nsp * Math.PI * 2, gap = Math.PI * 2 / nsp, h = new THREE.Path();
    if (style === 'steel') { const a = a0 + gap / 2, r = ri * 0.62; h.absarc(Math.cos(a) * r, Math.sin(a) * r, ri * 0.11, 0, Math.PI * 2, true); sh.holes.push(h); continue; }
    const w = style === 'twin5' ? 0.36 : style === 'mesh' ? 0.3 : style === 'sport' ? 0.4 : 0.34, rin = ri * 0.3, rout = ri * 0.86;
    const s0 = a0 + gap * w * 0.5, s1 = a0 + gap * (1 - w * 0.5);
    h.moveTo(Math.cos(s0) * rin * 1.25, Math.sin(s0) * rin * 1.25);
    h.absarc(0, 0, rout, s0 + 0.04, s1 - 0.04, false);
    h.lineTo(Math.cos(s1) * rin * 1.25, Math.sin(s1) * rin * 1.25);
    h.absarc(0, 0, rin, s1, s0, true);
    sh.holes.push(h);
    if (style === 'twin5') { const hm = new THREE.Path(), am = a0, r0 = rin * 1.4, r1 = rout * 0.96; hm.moveTo(Math.cos(am - 0.035) * r0, Math.sin(am - 0.035) * r0); hm.lineTo(Math.cos(am - 0.05) * r1, Math.sin(am - 0.05) * r1); hm.lineTo(Math.cos(am + 0.05) * r1, Math.sin(am + 0.05) * r1); hm.lineTo(Math.cos(am + 0.035) * r0, Math.sin(am + 0.035) * r0); sh.holes.push(hm); }
  }
  const face = new THREE.ExtrudeGeometry(sh, { depth: 0.035, bevelEnabled: false, curveSegments: 7 });
  face.translate(0, 0, TW * 0.55);
  add('carChrome', face, new Matrix4(), rimCol);
  const cap = new THREE.CylinderGeometry(R * 0.11, R * 0.13, 0.03, 14); cap.rotateX(Math.PI / 2); add('carChrome', cap, M4(0, 0, TW * 0.68), style === 'sport' ? '#c9a24a' : '#c8ccd2');
  for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2, nut = new THREE.CylinderGeometry(0.011, 0.011, 0.02, 5); nut.rotateX(Math.PI / 2); add('carChrome', nut, M4(Math.cos(a) * R * 0.17, Math.sin(a) * R * 0.17, TW * 0.66), '#e5e7ea'); }
  // Bremsscheibe + Sattel (durch die Speichen sichtbar)
  const disc = new THREE.CylinderGeometry(ri * 0.82, ri * 0.82, 0.022, 26); disc.rotateX(Math.PI / 2); add('carTrim', disc, M4(0, 0, TW * 0.15), '#6d6f73');
  const hub = new THREE.CylinderGeometry(ri * 0.3, ri * 0.3, 0.06, 14); hub.rotateX(Math.PI / 2); add('carTrim', hub, M4(0, 0, TW * 0.25), '#3a3c40');
  wheelCache.set(key, out);
  return out;
}

// ---------- Karosserie ----------
function carGeometry(kind, paint, plate = 0) {
  const S = VEH[kind] || VEH.sedan, { L, W, R } = S, Ra = R + 0.075;
  const out = { carPaint: newBuf(), carGlass: newBuf(), carChrome: newBuf(), carRubber: newBuf(), carTrim: newBuf(), carLight: newBuf(), carTail: newBuf(), carPlate: newBuf() };
  const add = (k, geo, mtx, col) => mergeInto(out[k], geo, mtx, col);
  const black = '#0c0d0f', dark = '#1a1b1e', chrome = '#dfe3e8', clad = '#202124';
  const bottom = x => { let y = prof(S.bot, x); for (const w of S.wx) { const d = x - w; if (Math.abs(d) < Ra) y = Math.max(y, R + Math.sqrt(Ra * Ra - d * d) * 0.97); } return y; };
  const top = x => prof(S.top, x), beltY = x => prof(S.belt, x);
  const halfW = (x, yRel = 0.5) => {
    const p = x > 0 ? S.pf : S.pr, u = Math.min(1, Math.abs(x) / L);
    let w = W * Math.pow(Math.max(0, 1 - Math.pow(u, p)), 1 / p);
    if (S.haunch && x < 0) w *= 1 + S.haunch * Math.exp(-((x - S.wx[1]) ** 2) / 0.5);   // breite Hüften (Sportwagen)
    return w;
  };
  // Stationen: dicht an den Enden
  const xs = []; const NI = 48;
  for (let i = 0; i <= NI; i++) xs.push(-Math.cos(i / NI * Math.PI) * L);
  for (const d of S.doors) { xs.push(d - 0.006, d + 0.006); }            // Türfugen als eigene schmale Streifen
  for (const w of S.wx) for (const o of [-Ra, Ra]) xs.push(w + o);          // Radlauf-Kanten sauber
  xs.sort((a, b) => a - b);
  const isGap = x => S.doors.some(d => Math.abs(x - d) < 0.0061);
  const NJ = 14;   // Punkte pro Halbseite
  const half = x => {
    const w = halfW(x), yb = bottom(x), yt = top(x), ys = Math.min(beltY(x), yt), gh = Math.max(0, yt - ys);
    const k = sEase(0.03, 0.14, gh), body = ys - yb;
    const P = [[0, yb + 0.02], [0.75 * w, yb], [0.93 * w, yb + Math.min(0.035, body * 0.2)], [0.985 * w, yb + Math.min(0.12, body * 0.35)], [w, yb + 0.45 * body], [0.99 * w, ys - 0.12 * body], [0.957 * w, ys - 0.02], [0.93 * w, ys]];
    const gw = 0.93 * w - S.tumble * gh;
    const cab = [[0.925 * w - 0.01, ys + 0.015], [lerp(0.925 * w, gw, 0.5), ys + 0.5 * gh], [gw, yt - Math.min(0.06, gh * 0.3)], [gw - 0.035, yt - 0.012], [gw * 0.55, yt - 0.002], [0, yt]];
    const hood = [[0.86 * w, ys + 0.008], [0.72 * w, ys + 0.018], [0.56 * w, ys + 0.026], [0.38 * w, ys + 0.032], [0.18 * w, ys + 0.035], [0, ys + 0.036]];
    for (let q = 0; q < 6; q++) P.push([lerp(hood[q][0], cab[q][0], k), lerp(hood[q][1], cab[q][1], k)]);
    return { P, gh, ys, yt, yb, w };
  };
  const G = [], meta = [];
  for (const x of xs) {
    const h = half(x); meta.push(h);
    const ring = [];
    for (let j = 0; j < NJ; j++) ring.push([x, h.P[j][1], h.P[j][0]]);                 // rechte Seite (z+) unten → oben
    for (let j = NJ - 2; j >= 1; j--) ring.push([x, h.P[j][1], -h.P[j][0]]);           // linke Seite oben → unten
    G.push(ring);
  }
  const inSpan = (x, spans) => spans.some(([a, b]) => x < a && x > b);
  const nearSpanEdge = (x, spans, e) => spans.some(([a, b]) => (x < a && x > a - e) || (x > b && x < b + e));
  const isTaxi = !!S.taxi, col0 = isTaxi ? '#f2c230' : paint;
  loftGrid(G, (m, i, j) => {
    const x = m[0], y = m[1], h = meta[i], jj = j < NJ - 1 ? j : 2 * (NJ - 1) - j - 1;   // Band auf der Halbseite (0 = unten)
    const gap = isGap(x) && jj >= 3 && jj <= 7;
    if (gap) return [out.carTrim, black];
    if (jj <= 1) return [out.carTrim, black];                                              // Unterboden
    if (S.clad && jj <= 3 && (bottom(x) > prof(S.bot, x) + 0.01 || jj === 2)) return [out.carTrim, clad];   // Kunststoffbeplankung
    if (jj === 2 && Math.abs(x) < L - 0.4) return [out.carTrim, dark];                    // Schweller
    const cabin = h.gh > 0.06 && meta[Math.min(i + 1, meta.length - 1)].gh > 0.06;
    if (S.bed && x < S.bed[0] && x > S.bed[1] && jj >= 8) return [out.carTrim, '#121314'];   // Laderaumabdeckung
    if (cabin && jj === 7) return inSpan(x, S.side) ? [out.carTrim, black] : [out.carPaint, col0];   // Fensterdichtung
    if (cabin && (jj === 8 || jj === 9)) {                                                // Seitenscheiben
      if (inSpan(x, S.side)) return nearSpanEdge(x, S.side, 0.035) ? [out.carTrim, black] : out.carGlass;
      return S.blackPillars || kind === 'sport' ? [out.carTrim, black] : [out.carPaint, col0];
    }
    if (cabin && jj >= 11) {                                                              // Dach, Front-/Heckscheibe
      if (x < S.ws[0] && x > S.ws[1]) return x > S.ws[0] - 0.04 ? [out.carTrim, black] : out.carGlass;
      if (x < S.rw[0] && x > S.rw[1]) return out.carGlass;
      return [out.carPaint, isTaxi && jj >= 12 ? '#f2c230' : col0];
    }
    if (!cabin && jj >= 9 && x < S.ws[0] && x > S.ws[1]) return out.carGlass;            // Scheibenfuß
    if (!cabin && jj >= 9 && x < S.rw[0] && x > S.rw[1]) return out.carGlass;
    return [out.carPaint, col0];
  }, col0);
  // Radhäuser (dunkel) und Unterboden
  for (const wxp of S.wx) {
    const well = new THREE.CylinderGeometry(Ra * 0.98, Ra * 0.98, W * 2 - 0.16, 22, 1, true, -Math.PI / 2, Math.PI); well.rotateX(Math.PI / 2);
    add('carTrim', well, M4(wxp, R, 0), '#0a0a0b');
    for (const sd of [-1, 1]) caliperAt(add, R, wxp, sd, W);
  }
  add('carTrim', new THREE.BoxGeometry(L * 2 - 0.6, 0.08, W * 2 - 0.4), M4(0, prof(S.bot, 0) + 0.05, 0), '#0a0a0b');
  const frontX = z => L * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(z) / W), S.pf)), 1 / S.pf);
  const rearX = z => -L * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(z) / W), S.pr)), 1 / S.pr);
  const faceYaw = (z, front) => { const e = 0.01, a = front ? frontX(z) : rearX(z), b = front ? frontX(z + e) : rearX(z + e); return Math.atan2(b - a, e); };
  // ---- Front: Scheinwerfer, Tagfahrlicht, Grill, Kennzeichen, Lufteinlass
  const noseY = (top(L - 0.06) + bottom(L - 0.06)) / 2;
  for (const sz of [-1, 1]) {
    const hz = sz * W * (S.head === 'round' ? 0.68 : 0.7), hx = frontX(hz), hy = top(hx - 0.06) - (S.head === 'square' ? 0.13 : 0.085), yaw = faceYaw(Math.abs(hz), true) * sz;
    const hw = S.head === 'slim' || S.head === 'sharp' ? 0.36 : S.head === 'square' ? 0.3 : 0.26, hh = S.head === 'slim' || S.head === 'sharp' ? 0.075 : S.head === 'square' ? 0.2 : 0.13;
    add('carTrim', roundedBoxGeo(0.08, hh + 0.03, hw + 0.03, 0.02, 1), M4(hx - 0.05, hy, hz, yaw), black);
    if (S.head === 'round') for (const o of [-0.065, 0.065]) { const s = new THREE.SphereGeometry(hh * 0.36, 14, 10); add('carChrome', s, M4(hx - 0.02, hy, hz + o * sz - sz * 0.02, yaw), '#e9ecef'); add('carLight', new THREE.CircleGeometry(hh * 0.3, 14), M4(hx + 0.012, hy, hz + o * sz - sz * 0.02, Math.PI / 2 + yaw), null); }
    else {
      add('carChrome', roundedBoxGeo(0.05, hh * 0.8, hw * 0.55, 0.015, 1), M4(hx - 0.02, hy - hh * 0.05, hz - sz * hw * 0.12, yaw), '#cfd4da');
      add('carLight', roundedBoxGeo(0.03, hh * 0.55, hw * 0.3, 0.01, 1), M4(hx - 0.0, hy - hh * 0.05, hz - sz * hw * 0.12, yaw), null);
      add('carLight', new THREE.BoxGeometry(0.02, 0.018, hw * 0.92), M4(hx + 0.005, hy + hh * 0.42, hz, yaw), null);   // Tagfahrlicht
    }
    // Nebel / Blinker unten
    add('carTrim', roundedBoxGeo(0.05, 0.07, 0.16, 0.02, 1), M4(frontX(sz * W * 0.72) - 0.02, bottom(L - 0.2) + 0.12, sz * W * 0.72, faceYaw(W * 0.72, true) * sz), dark);
    add('carLight', new THREE.BoxGeometry(0.02, 0.025, 0.12), M4(frontX(sz * W * 0.72) + 0.0, bottom(L - 0.2) + 0.12, sz * W * 0.72, faceYaw(W * 0.72, true) * sz), null);
  }
  const gx = L - 0.025, gy = top(L - 0.05) - 0.11;
  if (S.grille === 'big' || S.grille === 'van') {
    add('carChrome', roundedBoxGeo(0.06, 0.32, W * 1.05, 0.04, 1), M4(gx - 0.04, gy - 0.1, 0), S.grille === 'van' ? '#2b2d31' : chrome);
    add('carTrim', roundedBoxGeo(0.05, 0.26, W * 0.95, 0.03, 1), M4(gx - 0.02, gy - 0.1, 0), black);
    for (let k = 0; k < 4; k++) add('carChrome', new THREE.BoxGeometry(0.02, 0.018, W * 0.92), M4(gx + 0.01, gy - 0.2 + k * 0.065, 0), S.grille === 'van' ? '#55585e' : chrome);
  } else if (S.grille === 'intake') {
    for (const sz of [-1, 1]) add('carTrim', roundedBoxGeo(0.05, 0.11, 0.32, 0.03, 1), M4(frontX(sz * 0.55) - 0.02, bottom(L - 0.1) + 0.1, sz * 0.55, faceYaw(0.55, true) * sz), black);
    add('carTrim', roundedBoxGeo(0.05, 0.06, 0.5, 0.02, 1), M4(L - 0.03, bottom(L - 0.1) + 0.08, 0), black);
  } else {
    const gw = S.grille === 'slim' ? 0.55 : S.grille === 'muscle' ? 1.1 : 0.85, gh = S.grille === 'slim' ? 0.07 : S.grille === 'muscle' ? 0.2 : 0.14;
    add('carTrim', roundedBoxGeo(0.05, gh, gw, 0.03, 1), M4(gx - 0.01, gy - 0.02, 0), black);
    add('carChrome', new THREE.BoxGeometry(0.02, 0.012, gw * 0.95), M4(gx + 0.015, gy - 0.02 + gh * 0.5, 0), chrome);
    add('carTrim', roundedBoxGeo(0.05, 0.12, W * 1.1, 0.03, 1), M4(L - 0.04, bottom(L - 0.12) + 0.09, 0), black);   // unterer Lufteinlass
  }
  const plateQ = (x, y, dir) => {
    const g = new THREE.PlaneGeometry(0.52, 0.13), u0 = (plate % 2) * 0.5, v0 = 1 - (Math.floor(plate / 2) + 1) * 0.25, uv = g.attributes.uv;
    for (let i = 0; i < 4; i++) uv.setXY(i, u0 + uv.getX(i) * 0.5, v0 + uv.getY(i) * 0.25);
    add('carPlate', g, M4(x, y, 0, dir > 0 ? Math.PI / 2 : -Math.PI / 2), null);
    add('carTrim', new THREE.BoxGeometry(0.01, 0.15, 0.54), M4(x - dir * 0.006, y, 0), black);
  };
  plateQ(L + 0.012, S.grille === 'intake' ? noseY - 0.02 : bottom(L - 0.05) + 0.13, 1);
  // ---- Heck: Rückleuchten (Lichtband oder getrennt), Kennzeichen, Auspuff
  const tailY = top(-L + 0.08) - (S.tail === 'tall' ? 0.25 : 0.08);
  for (const sz of [-1, 1]) {
    const tz = sz * W * (S.tail === 'tall' ? 0.9 : 0.68), tx = rearX(tz), yaw = faceYaw(Math.abs(tz), false) * sz;
    const tw = S.tail === 'tall' ? 0.1 : 0.4, th = S.tail === 'tall' ? 0.45 : 0.1;
    add('carTrim', roundedBoxGeo(0.06, th + 0.02, tw + 0.02, 0.02, 1), M4(tx + 0.04, tailY, tz, yaw), black);
    add('carTail', roundedBoxGeo(0.04, th, tw, 0.015, 1), M4(tx + 0.01, tailY, tz, yaw), null);
    add('carLight', new THREE.BoxGeometry(0.02, th * 0.3, tw * 0.25), M4(tx - 0.008, tailY - th * 0.2, tz - sz * tw * 0.25, yaw), null);   // Rückfahrlicht
  }
  if (S.tail === 'bar') { add('carTail', new THREE.BoxGeometry(0.03, 0.035, W * 1.25), M4(-L + 0.0, tailY + 0.02, 0), null); }
  plateQ(-L - 0.012 + (S.bed ? 0.06 : 0), bottom(-L + 0.1) + 0.2, -1);
  add('carTrim', roundedBoxGeo(0.06, 0.1, W * 1.6, 0.03, 1), M4(-L + 0.03, bottom(-L + 0.12) + 0.06, 0), dark);
  for (const sz of kind === 'sport' || kind === 'muscle' ? [-1, 1] : [1]) { const ex = new THREE.CylinderGeometry(0.04, 0.04, 0.16, 12, 1, true); ex.rotateZ(Math.PI / 2); add('carChrome', ex, M4(-L + 0.02, bottom(-L + 0.2) + 0.03, sz * W * 0.55), '#cfd3d8'); }
  // ---- Spiegel, Türgriffe, Scheibenwischer, Antenne
  const xa = S.side[0][0] - 0.05;
  for (const sz of [-1, 1]) {
    const yb2 = beltY(xa), wz = halfW(xa) * 0.93;
    add('carTrim', roundedBoxGeo(0.12, 0.04, 0.08, 0.015, 1), M4(xa, yb2 + 0.02, sz * (wz + 0.03)), black);
    add('carPaint', roundedBoxGeo(0.1, 0.11, 0.2, 0.04, 1), M4(xa - 0.02, yb2 + 0.08, sz * (wz + 0.13)), isTaxi ? '#f2c230' : paint);
    add('carGlass', new THREE.PlaneGeometry(0.16, 0.08), M4(xa - 0.071, yb2 + 0.08, sz * (wz + 0.14), -Math.PI / 2), null);
    for (let d = 0; d < S.doors.length - 1; d++) {
      const hx = S.doors[d] - 0.22; if (S.bed && hx < S.bed[0]) continue; if (kind === 'van' && d > 0) continue;
      const hy = beltY(hx) - 0.1, hz = halfW(hx) * 0.995;
      add('carChrome', roundedBoxGeo(0.15, 0.028, 0.025, 0.01, 1), M4(hx, hy, sz * (hz + 0.005)), kind === 'sport' ? '#1b1c1f' : chrome);
    }
  }
  for (const sz of [-0.28, 0.32]) add('carTrim', new THREE.BoxGeometry(0.02, 0.012, W * 0.62), M4(S.ws[0] - 0.05, top(S.ws[0] - 0.05) + 0.02, sz, 0.3), black);
  if (kind !== 'van') add('carTrim', roundedBoxGeo(0.16, 0.06, 0.05, 0.02, 1), M4((S.rw[0] + S.ws[1]) / 2 - 0.4, top((S.rw[0] + S.ws[1]) / 2 - 0.4) + 0.03, 0), black);   // Haifischflossen-Antenne
  // ---- Typ-Extras
  if (S.rails) for (const sz of [-1, 1]) { const pts = []; for (let k = 0; k <= 10; k++) { const x = S.ws[1] - 0.1 + (S.rw[0] + 0.15 - S.ws[1] + 0.1) * k / 10; pts.push(new Vector3(x, top(x) + 0.05, sz * (halfW(x) * 0.93 - S.tumble * (top(x) - beltY(x)) - 0.08))); } add('carChrome', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.018, 6), new Matrix4(), '#2a2c30'); }
  if (S.spoiler) { add('carPaint', roundedBoxGeo(0.26, 0.03, W * 1.7, 0.012, 1), M4(-L + 0.2, top(-L + 0.2) + 0.12, 0), paint); for (const sz of [-0.55, 0.55]) add('carTrim', new THREE.BoxGeometry(0.06, 0.12, 0.03), M4(-L + 0.22, top(-L + 0.22) + 0.06, sz), black); }
  if (S.bed) {   // Ladeflächen-Kanten und Heckklappe
    for (const sz of [-1, 1]) add('carTrim', new THREE.BoxGeometry(S.bed[0] - S.bed[1], 0.04, 0.06), M4((S.bed[0] + S.bed[1]) / 2, 1.38, sz * (W - 0.05)), black);
    add('carTrim', new THREE.BoxGeometry(0.02, 0.012, W * 1.6), M4(-L + 0.06, 1.2, 0), black);
  }
  if (kind === 'van') {   // Schiebetür-Schiene, Hecktürfuge
    for (const sz of [-1, 1]) add('carTrim', new THREE.BoxGeometry(2.2, 0.025, 0.02), M4(-0.9, beltY(-0.9) + 0.06, sz * (halfW(-0.9) * 0.93 - 0.02)), black);
    add('carTrim', new THREE.BoxGeometry(0.02, 1.9, 0.01), M4(-L - 0.003, 1.35, 0), black);
  }
  if (isTaxi) {   // Dachschild
    const tx = (S.ws[1] + S.rw[0]) / 2;
    add('carTrim', roundedBoxGeo(0.28, 0.03, 0.62, 0.01, 1), M4(tx, top(tx) + 0.02, 0), black);
    add('carLight', roundedBoxGeo(0.24, 0.13, 0.58, 0.03, 1), M4(tx, top(tx) + 0.1, 0), null);
    for (const sz of [-1, 1]) add('carTrim', new THREE.BoxGeometry(1.6, 0.06, 0.005), M4(-0.3, beltY(-0.3) - 0.2, sz * (halfW(-0.3) + 0.003)), '#111');
  }
  // ---- Innenraum (durch die Scheiben zu ahnen)
  const ix = (S.ws[0] + S.ws[1]) / 2;
  add('carTrim', new THREE.BoxGeometry(0.4, 0.12, W * 1.6), M4(S.ws[0] - 0.25, beltY(S.ws[0]) - 0.02, 0), '#17181b');
  for (const sz of [-0.42, 0.42]) add('carTrim', roundedBoxGeo(0.14, 0.5, 0.46, 0.06, 1), M4(ix - 0.75, beltY(ix) - 0.12, sz, 0, 1, 1, 1, 0, 0.15), '#2c2925');
  add('carTrim', new THREE.TorusGeometry(0.17, 0.02, 6, 16), M4(S.ws[0] - 0.42, beltY(S.ws[0]) + 0.04, 0.42, Math.PI / 2, 1, 1, 1, 0, 0.35), '#111');
  return out;
}
// Bremssattel (dreht nicht mit, gehört zur Karosserie)
function caliperAt(add, R, x, sz, W) { add('carTrim', roundedBoxGeo(0.15, 0.1, 0.05, 0.02, 1), M4(x + 0.12, R + 0.04, sz * (W - 0.26)), '#b3261e'); }

const carGeoCache = new Map();
function carParts(kind, col, plate = 0) {
  const k = kind + col + plate;
  if (!carGeoCache.has(k)) { const o = carGeometry(kind, col, plate), r = {}; for (const [m, B] of Object.entries(o)) if (B.n) r[m] = bufToGeo(B); carGeoCache.set(k, r); }
  return carGeoCache.get(k);
}
function wheelParts(kind) {
  const S = VEH[kind] || VEH.sedan, k = 'w' + kind;
  if (!carGeoCache.has(k)) { const o = wheelGeo(S.R, S.rim), r = {}; for (const [m, B] of Object.entries(o)) if (B.n) r[m] = bufToGeo(B); carGeoCache.set(k, r); }
  return carGeoCache.get(k);
}
function wheelPartsLo(kind) {
  const S = VEH[kind] || VEH.sedan, k = 'wl' + kind;
  if (!carGeoCache.has(k)) {
    const t = new THREE.CylinderGeometry(S.R, S.R, 0.25, 12); t.rotateX(Math.PI / 2);
    const r = new THREE.CircleGeometry(S.R * 0.64, 10); r.translate(0, 0, 0.128);
    const A = newBuf(), B = newBuf(); mergeInto(A, t, new Matrix4(), '#18181a'); mergeInto(B, r, new Matrix4(), S.rim === 'steel' ? '#4a4d52' : S.rim === 'sport' ? '#2b2d31' : '#b9bec5');
    carGeoCache.set(k, { carRubber: bufToGeo(A), carChrome: bufToGeo(B) });
  }
  return carGeoCache.get(k);
}
// Radpositionen (Mitte der Felge), Seite sz: Rad schaut nach außen
const wheelSpots = kind => { const S = VEH[kind] || VEH.sedan; return S.wx.flatMap(x => [-1, 1].map(sz => [x, S.R, sz * (S.W - 0.13), sz])); };
const _wm = new Matrix4(), _wq = new Quaternion(), _wv = new Vector3(), _wone = new Vector3(1, 1, 1);
function wheelMatrix(out, carM, kind, spot, spin, steer) {
  const [x, y, z, sz] = spot;
  _wq.setFromEuler(new THREE.Euler(0, (sz < 0 ? Math.PI : 0) + (x > 0 ? steer : 0), sz < 0 ? spin : -spin, 'YXZ'));
  out.compose(_wv.set(x, y, z), _wq, _wone);
  return out.premultiply(carM);
}
// Einzelnes Auto als Gruppe (Tests, Vorschau)
function carMesh(kind, col) {
  const g = new THREE.Group();
  for (const [m, geo] of Object.entries(carParts(kind, col))) { const ms = new THREE.Mesh(geo, CARMATS[m]); ms.castShadow = m === 'carPaint'; ms.receiveShadow = true; g.add(ms); }
  for (const spot of wheelSpots(kind)) {
    const w = new THREE.Group(); wheelMatrix(w.matrix, new Matrix4(), kind, spot, 0, 0); w.matrixAutoUpdate = false;
    for (const [m, geo] of Object.entries(wheelParts(kind))) w.add(new THREE.Mesh(geo, CARMATS[m]));
    g.add(w);
  }
  return g;
}
function parkedCar(x, z, ry, kind, col, y = 0.0) {
  kind = kind || pick(CAR_KINDS); col = col || pick(PAINTS);
  const M = M4(x, y, z, ry);
  for (const [m, geo] of Object.entries(carParts(kind, col, Math.floor(rnd() * 8)))) mergeInto(batch(m), geo, M, null);
  for (const spot of wheelSpots(kind)) { const wm = wheelMatrix(new Matrix4(), M, kind, spot, rnd() * 6, 0); for (const [m, geo] of Object.entries(wheelParts(kind))) mergeInto(batch(m), geo, wm, null); }
  const S = VEH[kind] || VEH.sedan, c = Math.abs(Math.cos(ry)), s = Math.abs(Math.sin(ry)), hx = S.L * c + S.W * s, hz = S.L * s + S.W * c;
  addBox(x - hx, y, z - hz, x + hx, y + prof(S.top, 0) + 0.1, z + hz, null, { visible: false, tag: 'car' });
}

// ===================================================================
// Verkehr: Autos fahren um Häuserblöcke (immer rechts abbiegen) und
// längere Runden geradeaus über Kreuzungen; Ampeln, Abstand, Fußgänger.
// ===================================================================
const traffic = [];
const LANE = 2.6;
// Pfad aus Eckpunkten (Rechteck im Uhrzeigersinn in der Kartenansicht → nur Rechtskurven)
function loopPath(xa, za, xb, zb, rad = 5.5) {
  const x0 = xa + LANE, x1 = xb - LANE, z0 = za + LANE, z1 = zb - LANE;
  const C = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], pts = [];
  for (let k = 0; k < 4; k++) {
    const [ax, az] = C[k], [bx, bz] = C[(k + 1) % 4], [cx2, cz2] = C[(k + 2) % 4];
    const dx = Math.sign(bx - ax), dz = Math.sign(bz - az), len = Math.abs(bx - ax) + Math.abs(bz - az);
    for (let t = rad; t <= len - rad; t += 1.5) pts.push([ax + dx * t, az + dz * t]);
    const nx = Math.sign(cx2 - bx), nz = Math.sign(cz2 - bz);
    for (let a = 0.1; a < 1; a += 0.15) { const p0 = [bx - dx * rad, bz - dz * rad], p2 = [bx + nx * rad, bz + nz * rad]; pts.push([(1 - a) ** 2 * p0[0] + 2 * (1 - a) * a * bx + a * a * p2[0], (1 - a) ** 2 * p0[1] + 2 * (1 - a) * a * bz + a * a * p2[1]]); }
  }
  const len = [0]; for (let i = 1; i <= pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i % pts.length][0] - pts[i - 1][0], pts[i % pts.length][1] - pts[i - 1][1]));
  const path = { pts, len, L: len[pts.length], stops: [] };
  // Haltelinien vor Kreuzungen, die geradeaus überquert werden (Achse 'x' = Ost-West, 'z' = Nord-Süd)
  const sOf = (x, z) => { let best = 0, bd = 1e9; for (let i = 0; i < pts.length; i++) { const d = (pts[i][0] - x) ** 2 + (pts[i][1] - z) ** 2; if (d < bd) { bd = d; best = len[i]; } } return best; };
  for (const X of ROADS) if (X > xa + 1 && X < xb - 1) { path.stops.push({ s: sOf(X - 10, z0), ax: 'x', X, Z: za }); path.stops.push({ s: sOf(X + 10, z1), ax: 'x', X, Z: zb }); }
  for (const Z of ROADS) if (Z > za + 1 && Z < zb - 1) { path.stops.push({ s: sOf(x1, Z - 10), ax: 'z', X: xb, Z }); path.stops.push({ s: sOf(x0, Z + 10), ax: 'z', X: xa, Z }); }
  path.stops.sort((a, b) => a.s - b.s);
  return path;
}
function samplePath(path, s) {
  s = ((s % path.L) + path.L) % path.L;
  let lo = 0, hi = path.len.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (path.len[m] <= s) lo = m; else hi = m; }
  const a = path.pts[lo % path.pts.length], b = path.pts[(lo + 1) % path.pts.length], t = (s - path.len[lo]) / (path.len[lo + 1] - path.len[lo] || 1);
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), Math.atan2(-(b[1] - a[1]), b[0] - a[0])];
}
// Ampelphase aus gemeinsamer Zeit: Ost-West grün, alle rot, Nord-Süd grün, alle rot
const LIGHT_CYCLE = 30;
function lightState(ax, T) {
  const t = ((T % LIGHT_CYCLE) + LIGHT_CYCLE) % LIGHT_CYCLE;
  if (ax === 'x') return t < 12 ? 'g' : t < 14.5 ? 'y' : 'r';
  return t >= 15 && t < 27 ? 'g' : t >= 27 && t < 29.5 ? 'y' : 'r';
}
// Instanzierte Darstellung: je Fahrzeugtyp und Material ein InstancedMesh
const TRAFFIC_GFX = {};
function addTrafficCar(path, s0, kind) {
  const col = pick(PAINTS), c = { color: new Color(kind === 'taxi' ? '#ffffff' : col), len: (VEH[kind] || VEH.sedan).L, path, s: s0, v: 6 + rnd() * 4, vmax: 10.5 + rnd() * 3, kind, col, yaw: 0, steer: 0, spin: 0, honk: 0, wait: 0, x: 0, z: 0,
    mesh: { position: new Vector3(), visible: true }, box: { min: new Vector3(), max: new Vector3(), solid: true, dyn: true, tag: 'car' }, speed: 0 };
  traffic.push(c); return c;
}
function buildTraffic() {
  const R = ROADS;   // [-140, -84, -28, 28, 84, 140]
  // Runden um einzelne Blöcke
  for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < R.length - 1; j++) {
    const p = loopPath(R[i], R[j], R[i + 1], R[j + 1]);
    const n = 3 + (rnd() < 0.45 ? 1 : 0);
    for (let k = 0; k < n; k++) addTrafficCar(p, p.L * (k + rnd() * 0.4) / n, pick(CAR_KINDS));
  }
  // längere Runden (fahren geradeaus über Kreuzungen)
  for (const [a, b, c, d, n] of [[0, 1, 3, 2, 4], [2, 3, 5, 4, 4], [1, 3, 4, 5, 4], [0, 0, 2, 5, 5], [3, 0, 5, 2, 4], [0, 4, 5, 5, 6], [0, 0, 5, 1, 6]]) {
    const p = loopPath(R[a], R[b], R[c], R[d]);
    for (let k = 0; k < n * 2; k++) addTrafficCar(p, p.L * (k + rnd() * 0.3) / (n * 2), pick(CAR_KINDS));
  }
  // Grafik: je Typ die Anzahl Autos und Räder
  const byKind = {};
  for (const c of traffic) (byKind[c.kind] = byKind[c.kind] || []).push(c);
  for (const [kind, cars] of Object.entries(byKind)) {
    const G = TRAFFIC_GFX[kind] = { cars, body: [], wheels: [] };
    for (const [m, geo] of Object.entries(carParts(kind, '#ffffff'))) {
      const im = new THREE.InstancedMesh(geo, CARMATS[m], cars.length); im.castShadow = m === 'carPaint'; im.receiveShadow = true; im.frustumCulled = false;
      if (m === 'carPaint') { G.paint = im; G.lastCol = []; cars.forEach((c, i) => im.setColorAt(i, c.color)); }
      scene.add(im); G.body.push(im);
    }
    for (const [m, geo] of Object.entries(wheelParts(kind))) { const im = new THREE.InstancedMesh(geo, CARMATS[m], cars.length * 4); im.frustumCulled = false; im.receiveShadow = true; scene.add(im); G.wheels.push(im); }
    G.wheelsLo = [];
    for (const [m, geo] of Object.entries(wheelPartsLo(kind))) { const im = new THREE.InstancedMesh(geo, CARMATS[m], cars.length * 4); im.frustumCulled = false; scene.add(im); G.wheelsLo.push(im); }
  }
}
const _cm = new Matrix4(), _cq = new Quaternion(), _cv = new Vector3(), _wmat = new Matrix4(), _tfrus = new THREE.Frustum(), _tpm = new Matrix4(), _tsph = new THREE.Sphere();
function drawTraffic() {
  _tpm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); _tfrus.setFromProjectionMatrix(_tpm);
  const cx = camera.position.x, cz = camera.position.z;
  for (const [kind, G] of Object.entries(TRAFFIC_GFX)) {
    const spots = wheelSpots(kind); let n = 0, nn = 0, nf = 0;
    for (const c of G.cars) {
      const d2 = (c.x - cx) ** 2 + (c.z - cz) ** 2;
      c.mesh.visible = d2 < 260 * 260;
      if (d2 > 220 * 220 || (d2 > 80 * 80 && !_tfrus.intersectsSphere(_tsph.set(_cv.set(c.x, 1, c.z), 3.6)))) continue;
      _cq.setFromAxisAngle(_up3, c.yaw); _cm.compose(_cv.set(c.x, 0, c.z), _cq, _wone);
      for (const im of G.body) im.setMatrixAt(n, _cm);
      if (G.paint && G.lastCol[n] !== c) { G.paint.setColorAt(n, c.color); G.lastCol[n] = c; G.paint.instanceColor.needsUpdate = true; }
      const near = d2 < 55 * 55, W = near ? G.wheels : G.wheelsLo, base = near ? nn++ : nf++;
      spots.forEach((sp, k) => { wheelMatrix(_wmat, _cm, kind, sp, c.spin, c.steer); for (const im of W) im.setMatrixAt(base * 4 + k, _wmat); });
      n++;
    }
    for (const im of G.body) { im.count = n; im.instanceMatrix.needsUpdate = true; }
    for (const im of G.wheels) { im.count = nn * 4; im.instanceMatrix.needsUpdate = true; }
    for (const im of G.wheelsLo) { im.count = nf * 4; im.instanceMatrix.needsUpdate = true; }
  }
}
const _up3 = new Vector3(0, 1, 0);

// Ampeln: Leuchten als Instanzen, Farbe nach Phase
const SIGNALS = [];   // { m: Matrix4, k: 0 rot / 1 gelb / 2 grün, ax }
let signalMesh = null, signalPhase = '';
const SIG_ON = [new Color('#ff2a20').multiplyScalar(2.2), new Color('#ffae18').multiplyScalar(2.2), new Color('#2dff6c').multiplyScalar(2.2)], SIG_OFF = [new Color('#3a0c0c'), new Color('#3a2a08'), new Color('#0b3318')];
function buildSignals() {
  if (!SIGNALS.length) return;
  signalMesh = new THREE.InstancedMesh(new THREE.CircleGeometry(0.1, 14), new THREE.MeshBasicMaterial({ toneMapped: false }), SIGNALS.length);
  SIGNALS.forEach((l, i) => { signalMesh.setMatrixAt(i, l.m); signalMesh.setColorAt(i, SIG_OFF[l.k]); });
  signalMesh.frustumCulled = false; scene.add(signalMesh);
}
function updateSignals(T) {
  if (!signalMesh) return;
  const ph = lightState('x', T) + lightState('z', T); if (ph === signalPhase) return; signalPhase = ph;
  SIGNALS.forEach((l, i) => { const s = lightState(l.ax, T), on = (s === 'r' && l.k === 0) || (s === 'y' && l.k === 1) || (s === 'g' && l.k === 2); signalMesh.setColorAt(i, on ? SIG_ON[l.k] : SIG_OFF[l.k]); });
  signalMesh.instanceColor.needsUpdate = true;
}
