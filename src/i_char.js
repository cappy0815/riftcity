// ===================================================================
// Teil I: Realistische Figuren
// Körper = glatte Distanzfunktion (viele Formen, weich verschmolzen).
// Kleidung = Hautfläche nach außen versetzt, mit Säumen und Falten.
// Kopf wird feiner gerastert als der Körper. Daraus entsteht per
// "Surface Nets" ein Netz mit Skelett (SkinnedMesh) für die Animation.
// ===================================================================
const CHAR = (() => {
  const LAYERS = ['skin', 'inner', 'top', 'bottom', 'belt', 'shoe', 'sole', 'hair', 'hat', 'trim'];
  const L = {}; LAYERS.forEach((n, i) => L[n] = i); const NL = LAYERS.length;
  const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
  const smax = (a, b, k) => -smin(-a, -b, k);
  const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  // ---------- Grundformen ----------
  const ell = (c, r) => {
    const [cx, cy, cz] = c, [rx, ry, rz] = r, mr = Math.min(rx, ry, rz);
    return { f: (x, y, z) => { const px = (x - cx) / rx, py = (y - cy) / ry, pz = (z - cz) / rz, k0 = Math.sqrt(px * px + py * py + pz * pz); if (k0 < 1e-6) return -mr; const qx = px / rx, qy = py / ry, qz = pz / rz; return k0 * (k0 - 1) / Math.sqrt(qx * qx + qy * qy + qz * qz); }, box: [cx - rx, cy - ry, cz - rz, cx + rx, cy + ry, cz + rz] };
  };
  // gedrehtes Ellipsoid: Achsen X, Yv, Z (Einheitsvektoren)
  const oell = (c, X, Yv, Z, r) => {
    const [cx, cy, cz] = c, [rx, ry, rz] = r, mr = Math.min(rx, ry, rz), R = Math.max(rx, ry, rz);
    return { f: (x, y, z) => { const dx = x - cx, dy = y - cy, dz = z - cz; const px = (dx * X[0] + dy * X[1] + dz * X[2]) / rx, py = (dx * Yv[0] + dy * Yv[1] + dz * Yv[2]) / ry, pz = (dx * Z[0] + dy * Z[1] + dz * Z[2]) / rz, k0 = Math.sqrt(px * px + py * py + pz * pz); if (k0 < 1e-6) return -mr; const qx = px / rx, qy = py / ry, qz = pz / rz; return k0 * (k0 - 1) / Math.sqrt(qx * qx + qy * qy + qz * qz); }, box: [cx - R, cy - R, cz - R, cx + R, cy + R, cz + R] };
  };
  const frame = (A, B) => { let Y = [A[0] - B[0], A[1] - B[1], A[2] - B[2]]; const l = Math.hypot(...Y); Y = Y.map(v => v / l); let X = [Y[1], -Y[0], 0]; const lx = Math.hypot(...X); X = X.map(v => v / lx); const Z = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]]; return [X, Y, Z]; };
  const sph = (c, r) => { const [cx, cy, cz] = c; return { f: (x, y, z) => Math.hypot(x - cx, y - cy, z - cz) - r, box: [cx - r, cy - r, cz - r, cx + r, cy + r, cz + r] }; };
  const cone = (a, b, r1, r2) => {
    const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], l2 = bx * bx + by * by + bz * bz, rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1 / l2, R = Math.max(r1, r2);
    return {
      f: (x, y, z) => {
        const px = x - a[0], py = y - a[1], pz = z - a[2], yy = px * bx + py * by + pz * bz, zz = yy - l2;
        const ux = px * l2 - bx * yy, uy = py * l2 - by * yy, uz = pz * l2 - bz * yy, x2 = ux * ux + uy * uy + uz * uz;
        const y2 = yy * yy * l2, z2 = zz * zz * l2, k = Math.sign(rr) * rr * rr * x2;
        if (Math.sign(zz) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - r2;
        if (Math.sign(yy) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - r1;
        return (Math.sqrt(x2 * a2 * il2) + yy * rr) * il2 - r1;
      },
      box: [Math.min(a[0], b[0]) - R, Math.min(a[1], b[1]) - R, Math.min(a[2], b[2]) - R, Math.max(a[0], b[0]) + R, Math.max(a[1], b[1]) + R, Math.max(a[2], b[2]) + R]
    };
  };
  const rbox = (c, h, r) => { const [cx, cy, cz] = c, [hx, hy, hz] = h; return { f: (x, y, z) => { const qx = Math.abs(x - cx) - hx + r, qy = Math.abs(y - cy) - hy + r, qz = Math.abs(z - cz) - hz + r; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r; }, box: [cx - hx, cy - hy, cz - hz, cx + hx, cy + hy, cz + hz] }; };
  const ring = (c, R, r, sx = 1, sz = 1) => { const [cx, cy, cz] = c; return { f: (x, y, z) => { const px = (x - cx) / sx, pz = (z - cz) / sz; return Math.hypot(Math.sqrt(px * px + pz * pz) - R, y - cy) - r; }, box: [cx - (R + r) * sx, cy - r, cz - (R + r) * sz, cx + (R + r) * sx, cy + r, cz + (R + r) * sz] }; };
  const hash3 = (x, y, z) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function noise3(x, y, z) {
    const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), fx = x - ix, fy = y - iy, fz = z - iz;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), sz = fz * fz * (3 - 2 * fz), M = (a, b, t) => a + (b - a) * t;
    return M(M(M(hash3(ix, iy, iz), hash3(ix + 1, iy, iz), sx), M(hash3(ix, iy + 1, iz), hash3(ix + 1, iy + 1, iz), sx), sy),
      M(M(hash3(ix, iy, iz + 1), hash3(ix + 1, iy, iz + 1), sx), M(hash3(ix, iy + 1, iz + 1), hash3(ix + 1, iy + 1, iz + 1), sx), sy), sz);
  }
  const at = (A, B, f, dx = 0, dy = 0, dz = 0) => [A[0] + (B[0] - A[0]) * f + dx, A[1] + (B[1] - A[1]) * f + dy, A[2] + (B[2] - A[2]) * f + dz];

  // ---------- Skelett ----------
  const APOSE = 0.44;
  function joints(F) {
    const s = F ? 0.955 : 1, J = {}, set = (n, x, y, z) => J[n] = [x, y * s, z];
    set('hips', 0, 0.97, 0); set('spine', 0, 1.1, 0.005); set('chest', 0, 1.27, 0); set('neck', 0, 1.45, 0.014); set('head', 0, 1.575, 0.008); set('headTop', 0, 1.79, 0.01);
    for (const [S, sg] of [['L', -1], ['R', 1]]) {
      // Arme in leichter A-Haltung modelliert (damit Hände nicht mit der Hüfte verschmelzen)
      const ca = Math.cos(APOSE), sa = Math.sin(APOSE), L1 = F ? 0.295 : 0.31, L2 = F ? 0.24 : 0.255, L3 = F ? 0.165 : 0.175;
      const u = [sg * (F ? 0.162 : 0.184), 1.428], e = [u[0] + sg * sa * L1, u[1] - ca * L1], w = [e[0] + sg * sa * L2, e[1] - ca * L2], t = [w[0] + sg * sa * L3, w[1] - ca * L3];
      set('upperArm' + S, u[0], u[1], 0.012); set('foreArm' + S, e[0], e[1], 0.03); set('hand' + S, w[0], w[1], 0.008); set('handTip' + S, t[0], t[1], -0.004);
      set('thigh' + S, sg * (F ? 0.086 : 0.088), 0.93, 0); set('shin' + S, sg * (F ? 0.09 : 0.093), 0.5, 0.004);
      set('foot' + S, sg * (F ? 0.094 : 0.097), 0.082, 0.028); set('toe' + S, sg * (F ? 0.1 : 0.104), 0.022, -0.14);
    }
    return J;
  }
  const BONES = [['hips', null, 'spine'], ['spine', 'hips', 'chest'], ['chest', 'spine', 'neck'], ['neck', 'chest', 'head'], ['head', 'neck', 'headTop'],
  ['upperArmL', 'chest', 'foreArmL'], ['foreArmL', 'upperArmL', 'handL'], ['handL', 'foreArmL', 'handTipL'], ['upperArmR', 'chest', 'foreArmR'], ['foreArmR', 'upperArmR', 'handR'], ['handR', 'foreArmR', 'handTipR'],
  ['thighL', 'hips', 'shinL'], ['shinL', 'thighL', 'footL'], ['footL', 'shinL', 'toeL'], ['thighR', 'hips', 'shinR'], ['shinR', 'thighR', 'footR'], ['footR', 'shinR', 'toeR']];
  const BI = {}; BONES.forEach(([n], i) => BI[n] = i);
  // welche Knochen dürfen eine Körperregion bewegen?
  const REGBONES = {
    pelvis: ['hips', 'spine', 'thigh*'], glute: ['hips', 'thigh*'], belly: ['spine', 'hips', 'chest'], ribs: ['chest', 'spine'], chest: ['chest', 'spine'], back: ['chest', 'spine'],
    trap: ['chest', 'neck'], delt: ['chest', 'upperArm*'], neck: ['neck', 'chest', 'head'],
    upperArm: ['upperArm*', 'foreArm*', 'chest'], elbow: ['upperArm*', 'foreArm*'], foreArm: ['foreArm*', 'upperArm*', 'hand*'], hand: ['hand*', 'foreArm*'],
    thigh: ['thigh*', 'hips', 'shin*'], knee: ['shin*', 'thigh*'], calf: ['shin*', 'thigh*', 'foot*'], ankle: ['foot*', 'shin*'], foot: ['foot*', 'shin*'],
    head: ['head', 'neck'], face: ['head'], brow: ['head'], cheek: ['head'], jaw: ['head', 'neck'], chin: ['head'], nose: ['head'], lips: ['head'], ear: ['head']
  };
  const ARMS = new Set(['upperArm', 'elbow', 'foreArm', 'hand']);
  const TORSO = ['pelvis', 'glute', 'belly', 'ribs', 'chest', 'back', 'trap', 'delt'];
  const ARM_U = ['upperArm', 'elbow'], ARM_F = ['foreArm'], LEG = ['thigh', 'knee', 'calf', 'ankle'], FOOT = ['foot'];

  // ---------- Körper ----------
  function bodyPrims(F, J) {
    const s = F ? 0.955 : 1, P = [], Y = v => v * s;
    const A = (reg, sh, k = 0.026) => { sh.reg = reg; sh.k = k; sh.ks = TORSO.includes(reg) ? 0.05 : k; P.push(sh); return sh; };
    A('pelvis', ell([0, Y(0.972), 0.008], [F ? 0.158 : 0.148, 0.1, F ? 0.108 : 0.1]), 0.03);
    for (const sg of [-1, 1]) A('glute', ell([sg * 0.06, Y(0.918), 0.05], [F ? 0.078 : 0.07, 0.085, F ? 0.072 : 0.064]), 0.03);
    A('belly', ell([0, Y(1.105), -0.004], [F ? 0.115 : 0.134, 0.125, F ? 0.09 : 0.1]), 0.04);
    A('ribs', ell([0, Y(1.27), 0.002], [F ? 0.134 : 0.158, 0.158, F ? 0.096 : 0.108]), 0.04);
    if (F) { for (const sg of [-1, 1]) A('chest', ell([sg * 0.06, Y(1.275), -0.07], [0.056, 0.054, 0.048]), 0.03); A('back', ell([0, Y(1.3), 0.03], [0.125, 0.11, 0.07]), 0.04); }
    else { for (const sg of [-1, 1]) A('chest', ell([sg * 0.064, Y(1.318), -0.07], [0.074, 0.05, 0.033]), 0.035); A('back', ell([0, Y(1.3), 0.036], [0.152, 0.12, 0.074]), 0.04); }
    A('trap', ell([0, Y(1.418), 0.022], [F ? 0.1 : 0.12, 0.044, 0.058]), 0.04);
    for (const sg of [-1, 1]) { const d = A('delt', ell([sg * (F ? 0.156 : 0.172), Y(1.4), 0.008], [F ? 0.045 : 0.052, 0.058, F ? 0.048 : 0.054]), 0.03); d.ks = 0.03; }
    // Hals (wird zwischen Körper- und Kopfnetz geteilt)
    const neck = A('neck', cone([0, Y(1.38), 0.016], [0, Y(1.6), 0.002], F ? 0.05 : 0.059, F ? 0.044 : 0.052), 0.03);
    neck.shared = true;
    for (const S of ['L', 'R']) {
      const sg = S === 'L' ? -1 : 1, u = J['upperArm' + S], e = J['foreArm' + S], w = J['hand' + S], t = J['handTip' + S];
      const [ux, uy, uz] = frame(u, e), [fx, fy, fz] = frame(e, w), [hx, hy, hz] = frame(w, t);
      const ofs = (P, Z, d) => [P[0] + Z[0] * d, P[1] + Z[1] * d, P[2] + Z[2] * d];
      A('upperArm', cone(u, e, F ? 0.042 : 0.05, F ? 0.033 : 0.039), 0.024);
      A('upperArm', oell(ofs(at(u, e, 0.45), uz, -0.012), ux, uy, uz, F ? [0.035, 0.075, 0.037] : [0.041, 0.08, 0.045]), 0.024);
      A('upperArm', oell(ofs(at(u, e, 0.38), uz, 0.014), ux, uy, uz, F ? [0.034, 0.08, 0.034] : [0.04, 0.085, 0.04]), 0.024);
      A('elbow', sph(at(e, e, 0, 0, 0, 0.004), F ? 0.031 : 0.037), 0.02);
      A('foreArm', cone(e, w, F ? 0.033 : 0.04, F ? 0.022 : 0.026), 0.022);
      A('foreArm', oell(at(e, w, 0.26), fx, fy, fz, F ? [0.034, 0.07, 0.032] : [0.041, 0.075, 0.037]), 0.022);
      A('hand', oell(at(w, t, 0.3), hx, hy, hz, [0.015, 0.048, 0.04]), 0.014);
      A('hand', oell(ofs(at(w, t, 0.74), hz, -0.004), hx, hy, hz, [0.013, 0.05, 0.035]), 0.012);
      A('hand', cone(ofs(ofs(at(w, t, 0.16), hx, -sg * 0.004), hz, -0.03), ofs(ofs(at(w, t, 0.5), hx, -sg * 0.012), hz, -0.048), 0.012, 0.009), 0.01);
      const h = J['thigh' + S], k = J['shin' + S], f = J['foot' + S], o = J['toe' + S];
      A('thigh', cone(h, k, F ? 0.078 : 0.076, F ? 0.05 : 0.052), 0.03);
      A('thigh', ell(at(h, k, 0.4, sg * 0.004, 0, -0.012), F ? [0.068, 0.15, 0.064] : [0.064, 0.15, 0.062]), 0.03);
      A('thigh', ell(at(h, k, 0.45, 0, 0, 0.018), F ? [0.058, 0.14, 0.055] : [0.056, 0.14, 0.052]), 0.03);
      A('knee', sph(at(k, k, 0, 0, 0.005, -0.008), F ? 0.044 : 0.047), 0.025);
      A('calf', cone(k, f, F ? 0.045 : 0.049, F ? 0.028 : 0.031), 0.025);
      A('calf', ell(at(k, f, 0.27, 0, 0, 0.022), F ? [0.041, 0.085, 0.042] : [0.045, 0.09, 0.046]), 0.025);
      A('ankle', sph(f, F ? 0.028 : 0.031), 0.02);
      A('foot', sph([f[0], 0.038, f[2] + 0.028], 0.034), 0.02);
      A('foot', ell([(f[0] + o[0]) / 2, 0.036, (f[2] + o[2]) / 2 - 0.012], [F ? 0.037 : 0.041, 0.03, 0.112]), 0.02);
    }
    return P;
  }
  // ---------- Kopf ----------
  function headPrims(F, s) {
    const hs = F ? 0.94 : 1, P = [], S = [];
    const H = (x, y, z) => [x * hs, (1.66 + (y - 1.66) * hs) * s, z * hs];
    const R = r => r.map(v => v * hs);
    const A = (reg, sh, k = 0.012) => { sh.reg = reg; sh.k = k; sh.ks = k; P.push(sh); return sh; };
    const sub = (sh, k) => { sh.k = k; S.push(sh); };
    A('head', ell(H(0, 1.693, 0.016), R([0.076, 0.094, 0.097])), 0.02);
    A('head', ell(H(0, 1.702, -0.04), R([0.066, 0.052, 0.048])), 0.02);
    A('brow', ell(H(0, 1.684, -0.076), R([0.057, F ? 0.009 : 0.012, F ? 0.014 : 0.018])), 0.012);
    for (const sg of [-1, 1]) A('cheek', ell(H(sg * 0.039, F ? 1.644 : 1.641, -0.059), R([0.018, 0.0145, 0.017])), 0.024);
    A('face', ell(H(0, 1.613, -0.055), R([F ? 0.044 : 0.047, 0.046, 0.043])), 0.02);
    A('jaw', ell(H(0, 1.59, -0.028), R([F ? 0.045 : 0.055, 0.042, 0.058])), 0.022);
    for (const sg of [-1, 1]) A('jaw', cone(H(sg * (F ? 0.046 : 0.055), 1.615, 0.006), H(sg * (F ? 0.021 : 0.028), 1.563, -0.066), (F ? 0.011 : 0.016) * hs, (F ? 0.01 : 0.015) * hs), 0.02);
    A('chin', ell(H(0, 1.555, -0.072), R([F ? 0.02 : 0.025, F ? 0.017 : 0.02, 0.018])), 0.016);
    A('nose', cone(H(0, 1.677, -0.089), H(0, 1.631, -0.109), 0.0072 * hs, 0.0092 * hs), 0.008);
    A('nose', sph(H(0, 1.627, -0.109), (F ? 0.0105 : 0.0118) * hs), 0.008);
    for (const sg of [-1, 1]) A('nose', sph(H(sg * 0.0105, 1.6215, -0.0995), 0.0066 * hs), 0.007);
    A('lips', ell(H(0, 1.5965, -0.0905), R([0.0185, F ? 0.0062 : 0.005, 0.009])), 0.008);
    A('lips', ell(H(0, 1.5868, -0.0878), R([0.0165, F ? 0.0072 : 0.006, 0.009])), 0.008);
    for (const sg of [-1, 1]) A('ear', ell(H(sg * 0.076, 1.652, 0.013), R([0.0105, 0.028, 0.018])), 0.008);
    for (const sg of [-1, 1]) sub(sph(H(sg * 0.031, 1.664, -0.069), 0.0133 * hs), 0.008);
    for (const sg of [-1, 1]) sub(sph(H(sg * 0.0068, 1.6135, -0.1035), 0.0031 * hs), 0.003);
    for (const sg of [-1, 1]) sub(sph(H(sg * 0.082, 1.651, 0.009), 0.0082 * hs), 0.004);

    return { P, S, H, hs };
  }

  // ---------- Bauplan: Kleidung, Haare, Zubehör ----------
  function plan(o, J) {
    const F = o.body === 'f', s = F ? 0.955 : 1, Y = v => v * s;
    const body = bodyPrims(F, J), head = headPrims(F, s), H = head.H, hs = head.hs;
    const G = [], X = [];   // Kleidungsstücke (Hautversatz) und Zusatzformen
    const garment = (layer, regs, t, soft, clip, fold, tube = null) => G.push({ layer, regs: new Set(regs), t, soft, clip, fold, head: false, tube });
    // aufgerollter Stoff: Schlauch, der der Hautfläche im Abstand tc folgt
    const roll = (layer, regs, tc, r, plane, soft = 0) => garment(layer, regs, 0, soft, null, (x, y, z) => 0.0015 * (noise3(x * 50, y * 50, z * 50) - 0.5), { tc, r, plane });
    const extra = (layer, sh, k = 0.01, clip = null, wob = 0, wf = 70) => { sh.layer = layer; sh.k = k; sh.clip = clip; sh.wob = wob; sh.wf = wf; X.push(sh); return sh; };
    const isArm = r => r === 'upperArm' || r === 'elbow' || r === 'foreArm' || r === 'hand';
    // Ebene quer zum Arm (Ärmelsaum): positiv = jenseits des Saums
    const armPlane = (S, bone, frac) => { const A = J[bone + S], B = J[(bone === 'upperArm' ? 'foreArm' : 'hand') + S], d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = Math.hypot(...d); d[0] /= l; d[1] /= l; d[2] /= l; const P = at(A, B, frac); const c = d[0] * P[0] + d[1] * P[1] + d[2] * P[2]; return (x, y, z) => d[0] * x + d[1] * y + d[2] * z - c; };
    const sl = { L: {}, R: {} };
    for (const S of ['L', 'R']) { sl[S].u5 = armPlane(S, 'upperArm', 0.5); sl[S].w = armPlane(S, 'foreArm', 0.95); sl[S].e = armPlane(S, 'foreArm', 0.25); }
    const side = x => x < 0 ? 'L' : 'R';
    // Halsausschnitte: Wert <= 0 heißt "Stoff bleibt"
    const crew = (r, y0) => (x, y, z) => Math.min(r - Math.hypot(x, (z - 0.014) * 1.12), y - Y(y0));
    const vee = (yb) => { const cr = crew(0.066, 1.40); return (x, y, z) => { const f = sstep(-0.03, 0.01, z); return Math.max((y - Y(yb) - 1.9 * Math.abs(x)) * (1 - f) - f * 0.05, cr(x, y, z)); }; };
    // Falten
    const drape = (a, f = 22) => (x, y, z) => a * (noise3(x * f, y * f * 0.25, z * f) - 0.5);
    const elbowFold = (x, y, z) => { const e = J[x < 0 ? 'foreArmL' : 'foreArmR']; const d = Math.hypot(x - e[0], y - e[1], z - e[2]); return d < 0.09 ? 0.0028 * Math.sin(y * 240 + noise3(x * 40, y * 40, z * 40) * 5) * (1 - d / 0.09) : 0; };
    const kneeFold = (x, y, z) => { const k = J[x < 0 ? 'shinL' : 'shinR']; const d = Math.abs(y - k[1]); return d < 0.09 ? 0.003 * Math.sin(y * 230 + noise3(x * 30, y * 30, z * 30) * 6) * (1 - d / 0.09) * (z > 0 ? 1.4 : 0.6) : 0; };
    const ankleStack = (x, y, z) => y < 0.24 ? 0.0035 * Math.sin(y * 200 + Math.atan2(z, Math.abs(x) - 0.095) * 2 + noise3(x * 30, y * 30, z * 30) * 4) * sstep(0.24, 0.12, y) : 0;
    const wristBunch = (x, y, z) => { const w = J[x < 0 ? 'handL' : 'handR']; const d = y - w[1]; return d > 0 && d < 0.1 ? 0.003 * Math.sin(y * 260 + noise3(x * 50, y * 50, z * 50) * 4) * (1 - d / 0.1) : 0; };
    const sum = (...fs) => (x, y, z) => { let v = 0; for (const f of fs) v += f(x, y, z); return v; };
    const none = () => 0;

    // ----- Oberteil -----
    const ov = o.bottom === 'overall';
    const topL = ov ? L.inner : L.top;
    if (o.top === 'tank') {
      garment(topL, TORSO, 0.0035, 0.75, (x, y, z) => {
        let c = Y(0.975) - y;
        const w = y < Y(1.3) ? 0.21 : 0.21 - (y - Y(1.3)) * 0.85;   // Armausschnitt
        c = Math.max(c, Math.abs(x) - Math.max(w, 0.105));
        c = Math.max(c, Math.min(0.072 - Math.abs(x), y - (z < 0 ? Y(1.37) + x * x * 6 : Y(1.415))));
        return c;
      }, drape(0.0015));
    } else {
      const longS = o.top === 'hoodie' || o.top === 'jacke';
      const t = { tshirt: 0.0075, hawaii: 0.011, hoodie: 0.017, jacke: 0.015 }[o.top] * (ov ? 0.4 : 1);
      const hem = { tshirt: 0.945, hawaii: 0.925, hoodie: 0.92, jacke: 0.935 }[o.top];
      const regs = longS && !ov ? [...TORSO, ...ARM_U, ...ARM_F] : [...TORSO, ...ARM_U];
      const neck = o.top === 'hawaii' ? vee(1.335) : o.top === 'jacke' ? vee(1.30) : crew(o.top === 'hoodie' ? 0.075 : 0.066, 1.405);
      garment(topL, regs, t, o.top === 'hoodie' ? 1 : 0.8, (x, y, z, reg) => {
        let c = Y(hem) - y;
        c = Math.max(c, neck(x, y, z));
        if (o.top === 'jacke' && !ov) c = Math.max(c, z < -0.02 ? 0.016 - Math.abs(x) : -1);   // offene Jacke
        if (isArm(reg)) c = Math.max(c, longS && !ov ? sl[side(x)].w(x, y, z) : sl[side(x)].u5(x, y, z) + (o.top === 'hawaii' ? 0.02 : 0));
        return c;
      }, longS ? sum(elbowFold, wristBunch, drape(0.003)) : drape(o.top === 'hawaii' ? 0.004 : 0.002));
      if (o.top === 'jacke' && !ov) {   // Shirt unter der offenen Jacke
        garment(L.inner, TORSO, 0.006, 0.8, (x, y, z) => Math.max(Y(0.94) - y, crew(0.064, 1.41)(x, y, z)), drape(0.0015));
        for (const sg of [-1, 1]) extra(L.top, cone([sg * 0.03, Y(1.31), F ? -0.125 : -0.118], [sg * 0.085, Y(1.455), -0.055], 0.012, 0.01), 0.012);  // Revers
        extra(L.top, ring([0, Y(1.47), 0.012], 0.064, 0.014, 1.15, 1.05), 0.015, (x, y, z) => -z - 0.02);                                     // Kragen
        for (const sg of [-1, 1]) extra(L.trim, rbox([sg * 0.022, Y(1.12), F ? -0.11 : -0.118], [0.0035, 0.19, 0.006], 0.002), 0.004);
      }
      if (o.top === 'hoodie' && !ov) {
        extra(L.top, ring([0, Y(1.455), 0.05], 0.078, 0.032, 1.2, 0.95), 0.03, (x, y, z) => -z, 0.002);     // Kapuze im Nacken
        extra(L.top, ell([0, Y(1.5), 0.09], [0.095, 0.075, 0.05]), 0.035, (x, y, z) => y - Y(1.53), 0.002);
        extra(L.top, rbox([0, Y(1.035), F ? -0.104 : -0.12], [0.082, 0.048, 0.006], 0.006), 0.014);           // Bauchtasche
      }
      if (o.top === 'hawaii' && !ov) for (const sg of [-1, 1]) extra(L.top, cone([sg * 0.022, Y(1.33), F ? -0.12 : -0.115], [sg * 0.075, Y(1.45), -0.05], 0.009, 0.008), 0.01);
      if (o.top === 'tshirt' && !ov) extra(L.top, ring([0, Y(1.418), 0.012], 0.068, 0.0055, 1.0, 0.89), 0.008);
    }
    // ----- Unterteil -----
    const b = o.bottom;
    const tB = b === 'jeans' ? 0.0095 : b === 'shorts' ? 0.012 : 0.013;
    const hemY = b === 'shorts' ? 0.6 : b === 'jeans' ? 0.085 : 0.11;
    const bRegs = ['pelvis', 'glute', 'belly', ...LEG, ...(ov ? ['ribs', 'chest', 'back', 'trap', 'delt', ...ARM_U, ...ARM_F] : [])];
    garment(L.bottom, bRegs, tB, ov ? 0.7 : 0.25, (x, y, z, reg) => {
      let c = Y(hemY) - y;
      if (ov) {
        c = Math.max(c, vee(1.335)(x, y, z));
        if (isArm(reg)) c = Math.max(c, sl[side(x)].e(x, y, z));   // hochgekrempelt
      } else c = Math.max(c, y - Y(1.02));
      return c;
    }, sum(kneeFold, b === 'jeans' ? ankleStack : none, drape(0.0025, 18), ov ? elbowFold : none));
    if (b === 'shorts') roll(L.bottom, LEG, 0.012, 0.009, (x, y, z) => y - Y(0.608));
    if (ov) {
      roll(L.bottom, [...ARM_U, ...ARM_F], 0.012, 0.011, (x, y, z) => sl[side(x)].e(x, y, z) + 0.006);
      extra(L.bottom, rbox([0.06, Y(1.31), F ? -0.128 : -0.112], [0.035, 0.03, 0.008], 0.005), 0.006);      // Brusttasche
      for (const sg of [-1, 1]) extra(L.bottom, cone([sg * 0.028, Y(1.33), F ? -0.118 : -0.112], [sg * 0.08, Y(1.46), -0.04], 0.009, 0.008), 0.01);
    }
    if (b === 'huefte') {   // Oberteil des Overalls um die Hüfte geknotet
      roll(L.bottom, ['pelvis', 'belly', 'glute'], 0.018, 0.021, (x, y, z) => (y - Y(1.0)) * 0.9, 0.9);
      roll(L.bottom, ['pelvis', 'belly', 'glute'], 0.012, 0.016, (x, y, z) => (y - Y(0.97)) * 0.9, 0.9);
      const kx = F ? -0.15 : -0.142, kz = -0.05;
      extra(L.bottom, ell([kx, Y(0.995), kz], [0.03, 0.03, 0.034]), 0.02, null, 0.003);
      extra(L.bottom, cone([kx - 0.012, Y(0.985), kz], [kx - 0.03, Y(0.84), kz - 0.008], 0.024, 0.02), 0.02, null, 0.003);
      extra(L.bottom, cone([kx + 0.006, Y(0.985), kz - 0.012], [kx - 0.004, Y(0.865), kz - 0.032], 0.022, 0.019), 0.02, null, 0.003);
    }
    if (b === 'jeans' || b === 'shorts') {
      garment(L.belt, ['pelvis', 'belly', 'glute'], 0.0165, 0.3, (x, y, z) => Math.max(Y(0.99) - y, y - Y(1.022)));
      extra(L.trim, rbox([0, Y(1.006), F ? -0.112 : -0.11], [0.024, 0.017, 0.006], 0.003), 0.003);
    }
    // ----- Schuhe -----
    const sh = o.shoes, shTop = sh === 'sneaker' ? 0.125 : sh === 'boots' ? 0.24 : 0.31;
    const tShoe = sh === 'sneaker' ? 0.008 : 0.016;
    garment(L.shoe, [...FOOT, 'ankle', 'calf'], tShoe, 0, (x, y, z) => y - (shTop + (sh === 'sneaker' ? Math.max(0, -z) * 0.25 : 0)),
      sh === 'sneaker' ? null : (x, y, z) => y > 0.1 && y < shTop ? 0.002 * Math.sin(y * 160 + Math.atan2(z, x) * 3) : 0);
    for (const S of ['L', 'R']) {
      const f = J['foot' + S], t = J['toe' + S], sx = F ? 0.044 : 0.049, hh = sh === 'sneaker' ? 0.017 : 0.022;
      extra(L.sole, rbox([(f[0] + t[0]) / 2, hh - 0.002, (f[2] + t[2]) / 2 - 0.01], [sx, hh, 0.135], 0.015), 0.01);
      if (sh === 'sneaker') extra(L.shoe, ell([(f[0] + t[0]) / 2, 0.06, (f[2] + t[2]) / 2 - 0.035], [0.022, 0.02, 0.06]), 0.02);   // Zunge
    }
    // ----- Haare (im Kopfnetz) -----
    const hl = (x, y, z) => (1.662 - 0.95 * z / hs) * s - y;   // Haaransatz
    const ear = head.P.filter(p => p.reg === 'ear');
    const earKeep = (x, y, z) => 0.007 - Math.min(ear[0].f(x, y, z), ear[1].f(x, y, z));
    const hairClip = (x, y, z) => smax(hl(x, y, z), earKeep(x, y, z), 0.006);
    const hairRegs = ['head', 'brow', 'jaw', 'neck', 'cheek', 'face'];
    const hg = (t, clip, fold) => G.push({ layer: L.hair, regs: new Set(hairRegs), t, soft: 0, clip, fold, head: true, feather: 0.009 });
    const hx = (sh, k = 0.012, clip = null, wob = 0.0015, wf = 90) => { extra(L.hair, sh, k, clip, wob, wf).head = true; };
    const hs2 = o.hair;
    if (hs2 === 'irokese') {
      hg(0.0016, hairClip);
      hx(ell(H(0, 1.775, 0.0), [0.015, 0.06, 0.112]), 0.015, (x, y, z) => Y(1.70) - y, 0.002, 60);
    } else if (hs2 === 'kurz') {
      hg(0.007, hairClip, (x, y, z) => 0.002 * (noise3(x * 70, y * 70, z * 70) - 0.5));
      hx(ell(H(0, 1.758, -0.012), [0.066, 0.045, 0.088]), 0.035, (x, y, z) => Y(1.7) - y, 0.003, 60);
    } else if (hs2 === 'locken') {
      hg(0.022, hairClip, (x, y, z) => 0.009 * (noise3(x * 55, y * 55, z * 55) - 0.5));
      hx(ell(H(0, 1.735, 0.02), [0.098, 0.082, 0.105]), 0.035, (x, y, z) => hl(x, y, z), 0.012, 55);
    } else {
      hg(0.0065, hairClip, (x, y, z) => 0.0005 * Math.sin(Math.atan2(x, z) * 30 + y * 20 + noise3(x * 30, y * 30, z * 30) * 4));
      if (hs2 === 'dutt') hx(sph(H(0, 1.758, 0.083), 0.046), 0.018, null, 0.003, 70);
      if (hs2 === 'zopf') { hx(ell(H(0, 1.66, 0.11), [0.026, 0.03, 0.028]), 0.02); hx(cone(H(0, 1.645, 0.118), H(0, 1.44, 0.155), 0.026, 0.012), 0.02, null, 0.002, 80); }
      if (hs2 === 'lang') {
        hx(ell(H(0, 1.53, 0.07), [0.092, 0.17, 0.04]), 0.05, (x, y, z) => -z + 0.035, 0.002, 70);
        for (const sg of [-1, 1]) hx(cone(H(sg * 0.074, 1.7, -0.025), H(sg * 0.086, 1.46, 0.0), 0.018, 0.014), 0.04, null, 0.002, 70);
      }
    }
    // ----- Kopfbedeckung -----
    if (o.head === 'beanie') G.push({ layer: L.hat, regs: new Set(hairRegs), t: o.hair === 'locken' ? 0.034 : 0.02, soft: 0, clip: (x, y, z) => smax(Y(1.672) - 0.55 * z - y, earKeep(x, y, z) - 0.004, 0.006), fold: (x, y, z) => 0.0018 * Math.sin(Math.atan2(x, z) * 34), head: true });
    if (o.head === 'cap') {
      G.push({ layer: L.hat, regs: new Set(hairRegs), t: o.hair === 'locken' ? 0.03 : 0.014, soft: 0, clip: (x, y, z) => Y(1.705) - 0.3 * z - y, fold: null, head: true });
      extra(L.hat, rbox(H(0, 1.725, -0.118), [0.072, 0.0045, 0.058], 0.004), 0.004).head = true;
      extra(L.hat, sph(H(0, 1.795 + (o.hair === 'locken' ? 0.02 : 0), 0.012), 0.008), 0.004).head = true;
    }
    return { F, s, body, head, G, X, hs, hairClip };
  }

  // ---------- Distanzfeld ----------
  let NORAMP = false;
  const EV = { d: 0, li: 0, reg: '', lreg: '', S: 0, lip: 0, D: new Float64Array(NL), LR: new Array(NL).fill('') };
  function makeField(P, isHead, yCut) {
    const BIN = 0.03, Y0 = -0.08, NB = 72, M = 0.05, FAR = 0.07, XS = 0.07;
    const mkBins = list => {
      const bins = Array.from({ length: NB * 3 }, () => []);
      for (const p of list) {
        const b = p.box; p.bx = [b[0] - M, b[1] - M, b[2] - M, b[3] + M, b[4] + M, b[5] + M];
        const i0 = Math.max(0, Math.floor((p.bx[1] - Y0) / BIN)), i1 = Math.min(NB - 1, Math.floor((p.bx[4] - Y0) / BIN));
        for (let i = i0; i <= i1; i++) { if (p.bx[0] < -XS) bins[i * 3].push(p); if (p.bx[0] < XS && p.bx[3] > -XS) bins[i * 3 + 1].push(p); if (p.bx[3] > XS) bins[i * 3 + 2].push(p); }
      }
      return bins;
    };
    const skinList = isHead ? [...P.head.P, ...P.body.filter(p => p.shared)] : P.body;
    const SB = mkBins(skinList), UB = mkBins(isHead ? P.head.S : []), XB = mkBins(P.X.filter(e => !!e.head === isHead));
    const G = P.G.filter(g => g.head === isHead), nG = G.length, key = isHead ? 'gh' : 'gb';
    for (const p of skinList) p[key] = G.map((g, i) => g.regs.has(p.reg) ? i : -1).filter(i => i >= 0);
    const Sg = new Float64Array(nG), Bg = new Float64Array(nG), Rg = new Array(nG).fill('');
    const D = EV.D;
    function ev(x, y, z) {
      TIM.n = (TIM.n || 0) + 1;
      const by = Math.floor((y - Y0) / BIN);
      D.fill(FAR); EV.reg = ''; EV.lip = 0; EV.lreg = '';
      if (by < 0 || by >= NB) { EV.d = FAR; EV.li = 0; return FAR; }
      const bi = by * 3 + (x < -XS ? 0 : x > XS ? 2 : 1);
      let S = FAR, best = 1e9, lipD = 1e9, other = 1e9, bestNA = 1e9, regNA = '';
      Sg.fill(FAR); Bg.fill(1e9);
      for (const p of SB[bi]) {
        const b = p.bx; if (x < b[0] || x > b[3] || y < b[1] || y > b[4] || z < b[2] || z > b[5]) continue;
        let d = p.f(x, y, z);
        if (p.shared) {   // Hals: im Kopfnetz unten, im Körpernetz oben minimal dünner -> keine sichtbare Naht
          if (!NORAMP) d += (isHead ? clamp((yCut - y) / 0.005, 0, 1) : clamp((y - yCut) / 0.005, 0, 1)) * 0.004;
          d = Math.max(d, isHead ? yCut - 0.03 - y : y - yCut - 0.03);
        }
        if (d < best) { best = d; EV.reg = p.reg; }
        if (d < bestNA && !ARMS.has(p.reg)) { bestNA = d; regNA = p.reg; }
        if (p.reg === 'lips') { if (d < lipD) lipD = d; } else if (d < other) other = d;
        S = smin(S, d, p.k);
        for (const gi of p[key]) { const g = G[gi]; Sg[gi] = smin(Sg[gi], d, g.soft ? p.k + (p.ks - p.k) * g.soft : p.k); if (d < Bg[gi]) { Bg[gi] = d; Rg[gi] = p.reg; } }
      }
      for (const p of UB[bi]) { const b = p.bx; if (x < b[0] || x > b[3] || y < b[1] || y > b[4] || z < b[2] || z > b[5]) continue; S = smax(S, -p.f(x, y, z), p.k); }
      if (lipD < 1) EV.lip = clamp((other - lipD) / 0.005 + 0.5, 0, 1);
      D[0] = S; EV.S = S; const LR = EV.LR; LR[0] = EV.reg;
      for (let gi = 0; gi < nG; gi++) {   // Kleidung = Versatz nur der bedeckten Körperteile
        const g = G[gi];
        if (g.feather) {   // Haaransatz: Haare werden zum Rand hin dünner statt abrupt zu enden
          if (Sg[gi] > 0.04) continue;
          const c = g.clip(x, y, z, Rg[gi]), f = sstep(0, g.feather, -c);
          let v = Sg[gi] - (g.t + (g.fold ? g.fold(x, y, z) : 0)) * f;
          if (c > 0) v = Math.max(v, Sg[gi] + c * 0.2);
          if (v < D[g.layer]) { D[g.layer] = v; LR[g.layer] = Rg[gi]; }
          continue;
        }
        let v = g.tube ? Math.hypot(Sg[gi] - g.tube.tc, g.tube.plane(x, y, z, Rg[gi])) - g.tube.r : Sg[gi] - g.t;
        if (v > 0.05) continue;
        if (g.fold) v += g.fold(x, y, z);
        if (g.clip) v = smax(v, g.clip(x, y, z, Rg[gi]), 0.004);
        if (v < D[g.layer]) { D[g.layer] = v; LR[g.layer] = Rg[gi]; }
      }
      for (const e of XB[bi]) {
        const b = e.bx; if (x < b[0] || x > b[3] || y < b[1] || y > b[4] || z < b[2] || z > b[5]) continue;
        let v = e.f(x, y, z);
        if (e.clip) v = smax(v, e.clip(x, y, z), 0.004);
        if (e.wob) v += e.wob * (noise3(x * e.wf, y * e.wf, z * e.wf) - 0.5) * 2;
        if (v < D[e.layer]) LR[e.layer] = e.reg || regNA;
        D[e.layer] = smin(D[e.layer], v, e.k);
      }
      let m = D[0], li = 0;
      for (let i = 1; i < NL; i++) if (D[i] < m - 0.0004) { m = D[i]; li = i; }
      EV.d = m; EV.li = li; EV.lreg = LR[li];
      return m;
    }
    return ev;
  }

  // ---------- Surface Nets (grobes Raster zuerst, fein nur nahe der Fläche) ----------
  function surfaceNets(ev, x0, y0, z0, h, nx, ny, nz) {
    const V = new Float32Array(nx * ny * nz), idx = (i, j, k) => i + nx * (j + ny * k);
    const st = 3, cx = Math.ceil((nx - 1) / st) + 1, cy = Math.ceil((ny - 1) / st) + 1, cz = Math.ceil((nz - 1) / st) + 1, C = new Float32Array(cx * cy * cz);
    for (let k = 0; k < cz; k++) for (let j = 0; j < cy; j++) for (let i = 0; i < cx; i++) C[i + cx * (j + cy * k)] = ev(x0 + i * st * h, y0 + j * st * h, z0 + k * st * h);
    // grobe Zellen, die sicher keine Fläche enthalten
    const thr = 3.2 * h, ccx = cx - 1, ccy = cy - 1, ccz = cz - 1, safe = new Uint8Array(ccx * ccy * ccz);
    for (let k = 0; k < ccz; k++) for (let j = 0; j < ccy; j++) for (let i = 0; i < ccx; i++) {
      let mn = 1e9, pos = 0, neg = 0;
      for (let c = 0; c < 8; c++) { const v = C[(i + (c & 1)) + cx * ((j + ((c >> 1) & 1)) + cy * (k + (c >> 2)))]; if (v < 0) neg++; else pos++; const a = Math.abs(v); if (a < mn) mn = a; }
      safe[i + ccx * (j + ccy * k)] = (pos === 8 || neg === 8) && mn > thr ? 1 : 0;
    }
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const ci = Math.min(ccx - 1, Math.floor(i / st)), cj = Math.min(ccy - 1, Math.floor(j / st)), ck = Math.min(ccz - 1, Math.floor(k / st));
      if (safe[ci + ccx * (cj + ccy * ck)]) {
        const fx = i / st - ci, fy = j / st - cj, fz = k / st - ck, b = ci + cx * (cj + cy * ck), sx = 1, sy = cx, sz = cx * cy;
        const c00 = C[b] + (C[b + sx] - C[b]) * fx, c10 = C[b + sy] + (C[b + sy + sx] - C[b + sy]) * fx, c01 = C[b + sz] + (C[b + sz + sx] - C[b + sz]) * fx, c11 = C[b + sz + sy] + (C[b + sz + sy + sx] - C[b + sz + sy]) * fx;
        const c0 = c00 + (c10 - c00) * fy, c1 = c01 + (c11 - c01) * fy;
        V[idx(i, j, k)] = c0 + (c1 - c0) * fz;
      } else V[idx(i, j, k)] = ev(x0 + i * h, y0 + j * h, z0 + k * h);
    }
    const cid = (i, j, k) => i + (nx - 1) * (j + (ny - 1) * k), cellV = new Int32Array((nx - 1) * (ny - 1) * (nz - 1)).fill(-1);
    const pos = [], quads = [], v = new Float64Array(8);
    const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], CO = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      let mask = 0;
      for (let c = 0; c < 8; c++) { v[c] = V[idx(i + CO[c][0], j + CO[c][1], k + CO[c][2])]; if (v[c] < 0) mask |= 1 << c; }
      if (mask === 0 || mask === 255) continue;
      let sx = 0, sy = 0, sz = 0, n = 0;
      for (const [a, b] of E) { if ((v[a] < 0) === (v[b] < 0)) continue; const t = v[a] / (v[a] - v[b]); sx += CO[a][0] + (CO[b][0] - CO[a][0]) * t; sy += CO[a][1] + (CO[b][1] - CO[a][1]) * t; sz += CO[a][2] + (CO[b][2] - CO[a][2]) * t; n++; }
      cellV[cid(i, j, k)] = pos.length / 3;
      pos.push(x0 + (i + sx / n) * h, y0 + (j + sy / n) * h, z0 + (k + sz / n) * h);
    }
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const v0 = V[idx(i, j, k)] < 0;
      if ((V[idx(i + 1, j, k)] < 0) !== v0) { const a = cellV[cid(i, j - 1, k - 1)], b = cellV[cid(i, j, k - 1)], c = cellV[cid(i, j, k)], d = cellV[cid(i, j - 1, k)]; if (a >= 0 && b >= 0 && c >= 0 && d >= 0) quads.push(v0 ? [a, b, c, d] : [a, d, c, b]); }
      if ((V[idx(i, j + 1, k)] < 0) !== v0) { const a = cellV[cid(i - 1, j, k - 1)], b = cellV[cid(i - 1, j, k)], c = cellV[cid(i, j, k)], d = cellV[cid(i, j, k - 1)]; if (a >= 0 && b >= 0 && c >= 0 && d >= 0) quads.push(v0 ? [a, b, c, d] : [a, d, c, b]); }
      if ((V[idx(i, j, k + 1)] < 0) !== v0) { const a = cellV[cid(i - 1, j - 1, k)], b = cellV[cid(i, j - 1, k)], c = cellV[cid(i, j, k)], d = cellV[cid(i - 1, j, k)]; if (a >= 0 && b >= 0 && c >= 0 && d >= 0) quads.push(v0 ? [a, b, c, d] : [a, d, c, b]); }
    }
    // Feldwert per Interpolation im Raster (für Verdeckung)
    const sample = (x, y, z) => {
      let fx = (x - x0) / h, fy = (y - y0) / h, fz = (z - z0) / h;
      if (fx < 0 || fy < 0 || fz < 0 || fx >= nx - 1 || fy >= ny - 1 || fz >= nz - 1) return 0.05;
      const i = fx | 0, j = fy | 0, k = fz | 0; fx -= i; fy -= j; fz -= k;
      const b = idx(i, j, k), sy = nx, sz = nx * ny;
      const c00 = V[b] + (V[b + 1] - V[b]) * fx, c10 = V[b + sy] + (V[b + sy + 1] - V[b + sy]) * fx, c01 = V[b + sz] + (V[b + sz + 1] - V[b + sz]) * fx, c11 = V[b + sz + sy] + (V[b + sz + sy + 1] - V[b + sz + sy]) * fx;
      const c0 = c00 + (c10 - c00) * fy, c1 = c01 + (c11 - c01) * fy;
      return c0 + (c1 - c0) * fz;
    };
    return { pos, quads, sample };
  }

  // ---------- Farben ----------
  const C3 = hex => { _tmpc.set(hex); return [_tmpc.r, _tmpc.g, _tmpc.b]; };
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  function colorFn(o, P, J) {
    const s = P.s, F = P.F, skin = C3(SKINS[o.skin]), dark = o.skin >= 3;
    const lips = mix(mul(skin, dark ? 0.78 : 0.9), C3(F ? '#b8505e' : '#a35a5a'), dark ? 0.15 : F ? 0.3 : 0.18), flush = mix(skin, C3('#d4736a'), 0.5);
    const top = C3(o.topCol), bot = C3(o.botCol), shoe = C3(o.shoeCol), hair = C3(o.hairCol), hat = C3(o.headCol);
    const inner = o.bottom === 'overall' ? top : C3(o.top === 'jacke' ? '#ecebe6' : o.topCol);
    const sole = o.shoes === 'sneaker' ? C3('#f2f1ec') : C3('#2a2522'), belt = C3('#3b2a1e'), metal = C3('#c9ced4');
    const stitch = C3('#d9a34a'), stubble = mul(C3(o.hairCol), 0.9);
    return (li, reg, x, y, z) => {
      const n = noise3(x * 40, y * 40, z * 40);
      switch (li) {
        case L.skin: {
          let c = mul(skin, 0.95 + n * 0.07);
          if (reg === 'nose' || reg === 'ear' || reg === 'cheek') c = mix(c, flush, reg === 'cheek' ? 0.07 : 0.08);
          if (reg === 'knee' || reg === 'elbow') c = mix(c, flush, 0.12);
          if (!F && (reg === 'jaw' || reg === 'chin' || (reg === 'face' && y < 1.605)) && z < -0.01 && o.skin < 4) c = mix(c, stubble, 0.1 + n * 0.05);
          if (EV.lip > 0) { c = mix(c, lips, EV.lip * 0.8); if (Math.abs(y - 1.5915 * s) < 0.0013 * s && Math.abs(x) < 0.016) c = mul(c, 0.55); }
          if (y > 1.5 * s && reg !== 'neck' || (reg === 'neck' && z > 0.02)) { const hc = P.hairClip(x, y, z); if (hc < 0.004) c = mix(c, mul(hair, 0.75), sstep(0.004, -0.007, hc) * 0.75); }
          return c;
        }
        case L.inner: case L.top: {
          const base = li === L.inner ? inner : top;
          if (o.top === 'hawaii' && li === L.top) {
            const f = noise3(x * 26 + 3, y * 26, z * 26), g = noise3(x * 60, y * 60 + 7, z * 60);
            if (Math.abs(x - 0.012) < 0.006 && z < 0 && y < s * 1.33) return Math.abs(((y * 1000) % 70) - 35) < 7 ? C3('#f6f0e0') : mul(base, 0.85);
            if (f > 0.66) return g > 0.5 ? C3('#fff4d6') : C3('#ffd0a0');
            if (f > 0.6) return C3('#ffcf3f');
            if (f < 0.25) return mix(base, C3('#1f5c2e'), 0.6);
            return base;
          }
          if (o.top === 'jacke' && li === L.top) return mul(base, (0.88 + n * 0.2) * (Math.abs(x) < 0.032 && z < 0 ? 0.75 : 1));
          if (o.top === 'hoodie' && li === L.top) { if (y < s * 0.92 || (reg === 'foreArm' && y < J.handL[1] + 0.07)) return mul(base, 0.85); return mul(base, 0.93 + n * 0.08); }
          if (li === L.top && o.top === 'tshirt' && y > s * 1.405) return mul(base, 0.88);
          return mul(base, 0.92 + n * 0.09);
        }
        case L.bottom: {
          if (o.bottom === 'overall') {
            if (Math.abs(x) < 0.006 && z < 0 && y > s * 0.88 && y < s * 1.34) return metal;
            if (Math.abs(y - s * 1.0) < 0.008) return mul(bot, 0.8);
            return mul(bot, 0.9 + n * 0.12);
          }
          if (o.bottom === 'jeans' || o.bottom === 'shorts') {
            const w = noise3(x * 120, y * 18, z * 120);
            let c = mul(bot, 0.82 + w * 0.26);
            const lx = Math.abs(x);
            if (z < -0.02 && y > 0.45 && y < 0.82) c = mix(c, [0.95, 0.95, 1], 0.1 * sstep(0.04, 0.0, Math.abs(lx - 0.09)));
            if (y < s * 0.9 && Math.abs(z) < 0.012 && lx > 0.11) c = mix(c, stitch, 0.35);                                   // Außennaht
            if (z < 0 && lx < 0.012 && y > s * 0.87 && y < s * 0.99) c = mul(c, 0.75);                                        // Hosenschlitz
            if (z > 0.06 && y > s * 0.84 && y < s * 0.96 && lx > 0.03 && lx < 0.13) { const e = Math.min(lx - 0.03, 0.13 - lx, y - s * 0.84, s * 0.96 - y); c = e < 0.006 ? mix(c, stitch, 0.5) : mul(c, 0.94); }
            if (z < -0.04 && y > s * 0.9 && y < s * 0.99 && lx > 0.06 && lx < 0.075 + (y - s * 0.9)) c = mix(c, stitch, 0.4);
            return c;
          }
          return mul(bot, 0.9 + n * 0.12);
        }
        case L.belt: return mul(belt, 0.9 + n * 0.2);
        case L.shoe: {
          if (o.shoes === 'sneaker') { if (z < -0.03 && y > 0.06 && Math.abs(Math.abs(x) - 0.1) < 0.018) return Math.sin(z * 260) > 0.3 ? C3('#f4f4f2') : mul(shoe, 0.9); return mul(shoe, 0.95 + n * 0.06); }
          if (o.shoes === 'feder') { if (y > 0.2 && y < 0.24) return C3('#6c7781'); if (Math.abs(z - 0.028) < 0.008 && y > 0.08 && y < 0.3) return C3('#26e6ff'); return mul(shoe, 0.92 + n * 0.08); }
          if (z < -0.02 && y > 0.07 && Math.abs(Math.abs(x) - 0.1) < 0.015) return Math.sin(y * 300) > 0 ? C3('#1d1a18') : mul(shoe, 0.8);
          return mul(shoe, 0.85 + n * 0.25);
        }
        case L.sole: return y < 0.006 ? mul(sole, 0.7) : sole;
        case L.hair: { const st = noise3(x * 200, y * 60, z * 200), st2 = noise3(x * 70, y * 90, z * 70); return mul(hair, 0.82 + st * 0.18 + st2 * 0.12); }
        case L.hat: return mul(hat, 0.88 + n * 0.14);
        case L.trim: return o.top === 'hoodie' ? C3('#f2f2ee') : metal;
      }
      return [1, 0, 1];
    };
  }
  // Materialgruppe je Ebene: 0 Haut, 1 Stoff, 2 Leder/Gummi/Metall, 3 Haare
  const groupOf = (li, o) => li === L.skin ? 0 : li === L.hair ? 3 : (li === L.top && o.top === 'jacke') || li === L.belt || li === L.sole || li === L.trim || (li === L.shoe && o.shoes !== 'sneaker') ? 2 : 1;

  // ---------- Materialien ----------
  const MATS = [
    new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.55, metalness: 0, sheen: 0.18, sheenRoughness: 0.5, sheenColor: new Color('#ffb59a') }),
    new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.86, metalness: 0, sheen: 0.7, sheenRoughness: 0.6, sheenColor: new Color('#ffffff') }),
    new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.34, metalness: 0.05, clearcoat: 0.3, clearcoatRoughness: 0.4 }),
    new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.5, metalness: 0, sheen: 1, sheenRoughness: 0.35, sheenColor: new Color('#bba48a') })
  ];

  // ---------- Netz erzeugen ----------
  function meshPart(ev, P, J, o, box, h, isHead, out, yCut) {
    const [x0, y0, z0, x1, y1, z1] = box;
    const nx = Math.ceil((x1 - x0) / h) + 1, ny = Math.ceil((y1 - y0) / h) + 1, nz = Math.ceil((z1 - z0) / h) + 1;
    let tq = performance.now();
    const { pos, quads, sample } = surfaceNets(ev, x0, y0, z0, h, nx, ny, nz);
    TIM.sn += performance.now() - tq; tq = performance.now();
    const nV = pos.length / 3, base = out.pos.length / 3, cf = colorFn(o, P, J), e = Math.min(0.0025, h * 0.3);
    const segs = BONES.map(([n, , c], bi) => [bi, J[n], J[c]]);
    for (let i = 0; i < nV; i++) {
      const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
      // Normale aus 4 Proben (Tetraeder)
      NORAMP = true;
      const a1 = ev(x + e, y - e, z - e), a2 = ev(x - e, y - e, z + e), a3 = ev(x - e, y + e, z - e), a4 = ev(x + e, y + e, z + e);
      NORAMP = false;
      let gx = a1 - a2 - a3 + a4, gy = -a1 - a2 + a3 + a4, gz = -a1 + a2 - a3 + a4;
      const l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l;
      // Umgebungsverdeckung (AO) entlang der Normalen
      let occ = 0, w = 1;
      const st = isHead ? 0.0055 : 0.011;
      for (let q = 1; q <= 4; q++) { const dd = q * st; occ += (dd - Math.max(0, sample(x + gx * dd, y + gy * dd, z + gz * dd))) * w; w *= 0.55; }
      let ao = clamp(1 - occ * (isHead ? 14 : 9), 0.5, 1);
      ao += (1 - ao) * clamp(1 - Math.abs(y - yCut) / 0.04, 0, 1);   // an der Halsnaht beide Netze gleich
      ev(x - gx * 0.0008, y - gy * 0.0008, z - gz * 0.0008);
      const li = EV.li, reg = EV.lreg || EV.reg;
      const c = cf(li, reg, x, y, z);
      out.pos.push(x, y, z); out.nrm.push(gx, gy, gz); out.col.push(c[0] * ao, c[1] * ao, c[2] * ao); out.grp.push(groupOf(li, o));
      // Skinning: erlaubte Knochen je Region, zwei nächste gewichtet
      const hairy = li === L.hair || li === L.hat;
      const allow = hairy ? ['head'] : (REGBONES[reg] || ['hips', 'spine', 'chest']), sideS = x < 0 ? 'L' : 'R';
      let b1 = 0, b2 = 0, d1 = 1e9, d2 = 1e9;
      for (const nm of allow) {
        const bi = BI[nm.endsWith('*') ? nm.slice(0, -1) + sideS : nm], [, a, b] = segs[bi];
        const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], t = clamp(((x - a[0]) * bx + (y - a[1]) * by + (z - a[2]) * bz) / (bx * bx + by * by + bz * bz), 0, 1);
        const d = Math.hypot(x - a[0] - bx * t, y - a[1] - by * t, z - a[2] - bz * t);
        if (d < d1) { d2 = d1; b2 = b1; d1 = d; b1 = bi; } else if (d < d2) { d2 = d; b2 = bi; }
      }
      if (d2 > 1e8) { b2 = b1; d2 = d1; }
      const w1 = 1 / (d1 ** 4 + 1e-12), w2 = 1 / (d2 ** 4 + 1e-12), ws = w1 + w2;
      out.si.push(b1, b2, 0, 0); out.sw.push(w1 / ws, w2 / ws, 0, 0);
    }
    TIM.vx += performance.now() - tq;
    const d = (a, b) => (pos[a * 3] - pos[b * 3]) ** 2 + (pos[a * 3 + 1] - pos[b * 3 + 1]) ** 2 + (pos[a * 3 + 2] - pos[b * 3 + 2]) ** 2;
    for (const q of quads) {
      const t = out.tri[out.grp[base + q[0]]], A = base + q[0], B = base + q[1], C = base + q[2], D = base + q[3];
      if (d(q[0], q[2]) < d(q[1], q[3])) t.push(A, B, C, A, C, D); else t.push(A, B, D, B, C, D);
    }
  }

  const cache = new Map(), TIM = {};
  function buildGeometry(o) {
    const key = JSON.stringify(o);
    if (cache.has(key)) return cache.get(key);
    const t0 = performance.now();
    const F = o.body === 'f', J = joints(F), P = plan(o, J), s = P.s, yCut = 1.505 * s;
    const out = { pos: [], nrm: [], col: [], grp: [], si: [], sw: [], tri: [[], [], [], []] };
    const evB = makeField(P, false, yCut), evH = makeField(P, true, yCut);
    TIM.sn = 0; TIM.vx = 0; TIM.n = 0;
    const ax = Math.abs(J.handTipR[0]) + 0.05;
    meshPart(evB, P, J, o, [-ax, -0.012, -0.21, ax, yCut + 0.045, 0.2], 0.011, false, out, yCut);
    const lowH = o.hair === 'lang' ? 1.33 * s : o.hair === 'zopf' ? 1.41 * s : yCut - 0.045, wx = o.hair === 'locken' ? 0.155 : 0.125;
    meshPart(evH, P, J, o, [-wx, lowH, -0.14, wx, 1.84 * s + 0.03, o.hair === 'zopf' ? 0.2 : 0.17], 0.0046, true, out, yCut);
    const nV = out.pos.length / 3;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(out.pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(out.nrm, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(out.col, 3));
    geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(out.si, 4));
    geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(out.sw, 4));
    const index = [].concat(...out.tri);
    geo.setIndex(nV > 65535 ? new THREE.Uint32BufferAttribute(index, 1) : new THREE.Uint16BufferAttribute(index, 1));
    let off = 0; out.tri.forEach((g, i) => { if (g.length) geo.addGroup(off, g.length, i); off += g.length; });
    geo.computeBoundingSphere();
    const res = { geo, J, F, s, P, ms: performance.now() - t0, tim: Object.assign({}, TIM), nV };
    if (cache.size > 10) { const k0 = cache.keys().next().value; cache.get(k0).geo.dispose(); cache.delete(k0); }
    cache.set(key, res);
    return res;
  }

  // ---------- Zusatzteile: Augen, Brauen, Brillen ... ----------
  const eyeWhite = new THREE.MeshPhysicalMaterial({ color: '#efebe3', roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 });
  const pupilMat = new THREE.MeshBasicMaterial({ color: '#0b0705' });
  const springMat = new THREE.MeshStandardMaterial({ color: '#3a3d44', roughness: 0.3, metalness: 0.9 });
  const glowMat = new THREE.MeshBasicMaterial({ color: '#26e6ff', toneMapped: false });
  const IRIS = ['#5b3a22', '#2f5d8a', '#4f6b3a', '#3b2416', '#6b7b86'];
  function build(o) {
    const { geo, J, F, P } = buildGeometry(o);
    const bones = {}, list = [];
    for (const [n, p] of BONES) {
      const b = new THREE.Bone(); b.name = n;
      const jp = J[n], pp = p ? J[p] : [0, 0, 0];
      b.position.set(jp[0] - pp[0], jp[1] - pp[1], jp[2] - pp[2]);
      if (p) bones[p].add(b);
      bones[n] = b; list.push(b);
    }
    const mesh = new THREE.SkinnedMesh(geo, MATS);
    mesh.add(bones.hips); mesh.bind(new THREE.Skeleton(list));
    mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false;
    const head = bones.head, hj = J.head, H = P.head.H, hs = P.hs;
    const rel = p => new Vector3(p[0] - hj[0], p[1] - hj[1], p[2] - hj[2]);
    const irisMat = new THREE.MeshPhysicalMaterial({ color: o.skin >= 3 ? '#3b2416' : IRIS[(o.skin * 3 + (F ? 1 : 0) + o.hairCol.charCodeAt(2)) % IRIS.length], roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.02 });
    const lidMat = new THREE.MeshStandardMaterial({ color: new Color(SKINS[o.skin]).multiplyScalar(0.95), roughness: 0.55 });
    const browMat = new THREE.MeshStandardMaterial({ color: o.hairCol, roughness: 0.85 }), lashMat = new THREE.MeshStandardMaterial({ color: '#16100c', roughness: 0.8 });
    for (const sg of [-1, 1]) {
      const er = 0.0119 * hs;
      const eye = new THREE.Group(); eye.position.copy(rel(H(sg * 0.031, 1.6635, -0.0705))); head.add(eye);
      eye.add(new THREE.Mesh(new THREE.SphereGeometry(er, 20, 14), eyeWhite));
      const iris = new THREE.Mesh(new THREE.SphereGeometry(er * 0.5, 20, 8, 0, Math.PI * 2, 0, 0.9), irisMat); iris.rotation.x = -Math.PI / 2; iris.position.z = -er * 0.62; eye.add(iris);
      const pup = new THREE.Mesh(new THREE.CircleGeometry(er * 0.19, 14), pupilMat); pup.position.z = -er * 1.126; pup.rotation.y = Math.PI; eye.add(pup);
      eye.rotation.y = sg * 0.04;
      const tl = Math.PI * (F ? 0.44 : 0.45), al = -0.04, Rl = er * 1.06;
      const up = new THREE.Mesh(new THREE.SphereGeometry(Rl, 22, 8, 0, Math.PI * 2, 0, tl), lidMat); up.rotation.x = al; eye.add(up);
      const lo = new THREE.Mesh(new THREE.SphereGeometry(er * 1.035, 22, 6, 0, Math.PI * 2, 0, Math.PI * 0.41), lidMat); lo.rotation.x = Math.PI + 0.08; eye.add(lo);
      const lash = new THREE.Mesh(new THREE.TorusGeometry(Rl * Math.sin(tl), F ? 0.0009 : 0.0006, 4, 18, Math.PI), lashMat);
      lash.rotation.x = al - Math.PI / 2; lash.position.set(0, Math.cos(al) * Rl * Math.cos(tl), Math.sin(al) * Rl * Math.cos(tl)); eye.add(lash);
      const bg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([rel(H(sg * 0.012, 1.683, -0.0915)), rel(H(sg * 0.03, F ? 1.692 : 1.689, -0.0925)), rel(H(sg * 0.049, 1.685, -0.0835))]), 12, F ? 0.0022 : 0.0032, 6);
      const bc = rel(H(sg * 0.03, 1.688, -0.09)); bg.translate(-bc.x, -bc.y, -bc.z); bg.scale(1, 1, 0.45); bg.translate(bc.x, bc.y, bc.z);
      head.add(new THREE.Mesh(bg, browMat));
    }
    const acc = new THREE.MeshPhysicalMaterial({ color: '#111318', roughness: 0.12, metalness: 0.4, clearcoat: 1 });
    if (o.glasses === 'sonne') {
      for (const sg of [-1, 1]) { const g = new THREE.Mesh(new THREE.SphereGeometry(0.023, 18, 10), acc); g.scale.set(1.15, 0.75, 0.28); g.position.copy(rel(H(sg * 0.032, 1.664, -0.098))); head.add(g); }
      const br = new THREE.Mesh(new THREE.CylinderGeometry(0.0016, 0.0016, 0.022, 6), acc); br.rotation.z = Math.PI / 2; br.position.copy(rel(H(0, 1.672, -0.1))); head.add(br);
      for (const sg of [-1, 1]) { const arm = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.004, 0.09), acc); arm.position.copy(rel(H(sg * 0.07, 1.67, -0.048))); head.add(arm); }
    }
    if (o.glasses === 'pilot' || o.glasses === 'retro') {
      const pil = o.glasses === 'pilot';
      const lensM = new THREE.MeshPhysicalMaterial({ color: pil ? '#3a4a40' : '#dfeff7', roughness: 0.05, metalness: pil ? 0.4 : 0, transparent: !pil, opacity: 0.28 });
      const frM = new THREE.MeshStandardMaterial({ color: pil ? '#d4af37' : '#151515', metalness: pil ? 0.95 : 0.1, roughness: 0.25 });
      for (const sg of [-1, 1]) {
        const c = rel(H(sg * 0.032, 1.664, -0.1));
        const lens = new THREE.Mesh(new THREE.SphereGeometry(pil ? 0.022 : 0.019, 16, 10), lensM); lens.scale.set(1, pil ? 0.86 : 0.95, 0.22); lens.position.copy(c); head.add(lens);
        const fr = new THREE.Mesh(new THREE.TorusGeometry(pil ? 0.022 : 0.019, pil ? 0.0012 : 0.0024, 6, 24), frM); fr.scale.y = pil ? 0.86 : 0.95; fr.position.copy(c); head.add(fr);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.002, 0.003, 0.09), frM); arm.position.copy(rel(H(sg * 0.07, 1.668, -0.05))); head.add(arm);
      }
      const br = new THREE.Mesh(new THREE.TorusGeometry(0.008, 0.0014, 4, 10, Math.PI), frM); br.position.copy(rel(H(0, 1.668, -0.1))); head.add(br);
    }
    if (o.head === 'phones') {
      const pm = new THREE.MeshPhysicalMaterial({ color: o.headCol, roughness: 0.3, metalness: 0.1, clearcoat: 0.6 }), pad = new THREE.MeshStandardMaterial({ color: '#1a1a1d', roughness: 0.9 });
      const top = o.hair === 'locken' ? 0.025 : 0.006;
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.094 + top * 0.5, 0.007, 8, 32, Math.PI), pm); band.scale.y = 1.15 + top * 3; band.position.copy(rel(H(0, 1.655, 0.008))); head.add(band);
      for (const sg of [-1, 1]) {
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.026, 24), pm); cup.rotation.z = Math.PI / 2; cup.position.copy(rel(H(sg * (0.093 + top), 1.652, 0.01))); head.add(cup);
        const cu = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.008, 8, 20), pad); cu.rotation.y = Math.PI / 2; cu.position.copy(rel(H(sg * (0.08 + top), 1.652, 0.01))); head.add(cu);
        const rg = new THREE.Mesh(new THREE.TorusGeometry(0.033, 0.0025, 6, 24), glowMat); rg.rotation.y = Math.PI / 2; rg.position.copy(rel(H(sg * (0.107 + top), 1.652, 0.01))); head.add(rg);
      }
    }
    if (o.hair === 'zopf') { const tie = new THREE.Mesh(new THREE.TorusGeometry(0.019, 0.0055, 8, 16), new THREE.MeshStandardMaterial({ color: '#ff3f8e', roughness: 0.6 })); tie.position.copy(rel(H(0, 1.645, 0.122))); tie.rotation.x = 1.35; head.add(tie); }
    if (o.shoes === 'feder') for (const S of ['L', 'R']) {   // Federn unter den Stiefeln
      const pts = Array.from({ length: 41 }, (_, i) => new Vector3(Math.cos(i / 40 * Math.PI * 9) * 0.016, -i / 40 * 0.082, Math.sin(i / 40 * Math.PI * 9) * 0.016));
      const sp = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, 0.0034, 6), springMat); sp.position.set(0, 0.02, 0.098); bones['foot' + S].add(sp);
      const pd = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.023, 0.01, 18), springMat); pd.position.set(0, -0.067, 0.098); bones['foot' + S].add(pd);
      const br = new THREE.Mesh(roundedBoxGeo(0.034, 0.018, 0.03, 0.006, 2), springMat); br.position.set(0, 0.026, 0.086); bones['foot' + S].add(br);
      sp.castShadow = pd.castShadow = br.castShadow = true;
    }
    const g = new THREE.Group(); g.add(mesh);
    g.userData = { mesh, bones, J, F, s: P.s, walk: 0, aim: 0, outfit: o, rest: Object.fromEntries(Object.entries(bones).map(([n, b]) => [n, b.position.clone()])) };
    return g;
  }
  return { build, buildGeometry, joints, MATS, _dbg: { plan, makeField, EV, LAYERS } };
})();
