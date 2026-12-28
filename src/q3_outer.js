// ===================================================================
// Umland: Außenbezirke rund um Palmera Bay (nur Optik, eigener Zufall)
// Vorher standen die Fern-Hochhäuser einzeln auf einer leeren braunen Fläche. Jetzt geht die Stadt hinter den
// Mauern im gleichen Raster weiter: Straßen auf dem Fernboden, niedrige Häuser je Block, Höfe, Parkplätze, Grün.
// Kollisionen gibt es dort keine (man kommt nicht hin), deshalb bleiben Münzen und Portal-Netz unverändert.
// ===================================================================
const OUTER = { boxes: 0 };
function outerGroundTex() {
  const pr = mulberry32(4711);
  return canvasTex(256, 256, (g, w, h) => {
    const k = w / 56, rw = 5 * k, sw = 3 * k;   // Pixel je Meter; halbe Straßenbreite am Kachelrand, Gehweg
    g.fillStyle = '#55585e'; g.fillRect(0, 0, w, h);                                   // Asphalt
    noise(g, w, h, 2500, 0.08, pr);
    g.fillStyle = '#a9a297'; g.fillRect(rw, rw, w - 2 * rw, h - 2 * rw);                 // Gehweg
    g.fillStyle = '#857f76'; g.fillRect(rw + sw, rw + sw, w - 2 * (rw + sw), h - 2 * (rw + sw));   // Hofflächen
    for (let i = 0; i < 16; i++) {                                                       // Bäume und Rasen in den Höfen
      g.fillStyle = `rgba(${78 + pr() * 22 | 0},${98 + pr() * 22 | 0},${64 + pr() * 14 | 0},.5)`;
      g.beginPath(); g.ellipse(rw + sw + 6 + pr() * (w - 2 * (rw + sw) - 12), rw + sw + 6 + pr() * (h - 2 * (rw + sw) - 12), 2 + pr() * 5, 2 + pr() * 4, pr() * 3, 0, Math.PI * 2); g.fill();
    }
    noise(g, w, h, 1800, 0.06, pr);
    // Zebrastreifen an den Kreuzungen
    g.fillStyle = 'rgba(235,235,230,.55)';
    for (let t = rw + 2; t < rw + 2 + 4 * k; t += 1.6 * k) for (const e of [0, w - rw]) { g.fillRect(t, e, 0.8 * k, rw); g.fillRect(w - t, e, 0.8 * k, rw); g.fillRect(e, t, rw, 0.8 * k); g.fillRect(e, h - t, rw, 0.8 * k); }
  });
}
function buildOuter() {
  const pr = mulberry32(90210), pr2 = mulberry32(31337), pk = a => a[Math.floor(pr() * a.length)];
  // Fernboden: Straßenraster in Weltkoordinaten (Straßenmitten bei 28 + 56·k wie in der Stadt)
  const tex = outerGroundTex();
  farGround.material.map = tex; farGround.material.color.set('#e9e4dc'); farGround.material.needsUpdate = true;
  // Küste: statt gerader Kanten im Westen (z = 167) und Osten (z = 92) eine Linie mit Landzungen und Buchten, mit Strand
  const sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const coastW = x => { const u = (-150 - x) / 60; return 167 + sm((-150 - x) / 50) * Math.max(2, 18 + 10 * Math.sin(u * 0.9) + 6 * Math.sin(u * 2.3 + 1.7) + 22 * Math.max(0, Math.sin(u * 0.35 + 0.4))); };
  const coastE = x => { const u = (x - 292) / 60; return 92 + sm((x - 292) / 50) * Math.max(2, 16 + 9 * Math.sin(u * 1.1 + 0.6) + 6 * Math.sin(u * 2.7) + 18 * Math.max(0, Math.sin(u * 0.4 + 2.2))); };
  OUTER.coastW = coastW; OUTER.coastE = coastE;
  const W = [[150, -1073], [150, 167], [-150, 167]]; for (let x = -165; x >= -1200; x -= 15) W.push([x, coastW(x)]); W.push([-1200, -1073]);
  const E = [[150, -1071]]; E.push([1200, -1071]); for (let x = 1200; x >= 292; x -= 15) E.push([x, coastE(x)]); E.push([292, 92], [150, 92]);
  const polyGeo = (P, y) => {
    const idx = THREE.ShapeUtils.triangulateShape(P.map(([x, z]) => new THREE.Vector2(x, z)), []), pos = [], uv = [], I = [];
    for (const [x, z] of P) { pos.push(x, y, z); uv.push((x - 28) / 56, (z - 28) / 56); }
    for (const [a, b, c] of idx) { const ax = P[a], bx = P[b], cx = P[c], cr = (bx[0] - ax[0]) * (cx[1] - ax[1]) - (bx[1] - ax[1]) * (cx[0] - ax[0]); if (cr > 0) I.push(a, c, b); else I.push(a, b, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
  };
  scene.traverse(o => {
    if (!o.isMesh || o.material !== farGround.material) return;
    o.geometry.dispose(); o.geometry = polyGeo(o.position.x < 0 ? W : E, 0); o.rotation.set(0, 0, 0); o.position.set(0, -0.06, 0); o.receiveShadow = true;
  });
  // Strand entlang der neuen Küste: Sandstreifen an Land, flacher Sandhang ins Wasser
  const beach = (pts, inl) => {   // pts: Küstenpunkte, inl: Richtung landeinwärts (−1 = Norden)
    const P = [], U = [], I = [], S = [], SU = [], SI = [];
    pts.forEach(([x, z], k) => {
      P.push(x, -0.035, z + inl * 13, x, -0.035, z); U.push(x / 6, (z + inl * 13) / 6, x / 6, z / 6);
      S.push(x, -0.04, z, x, -1.5, z - inl * 9); SU.push(x / 6, z / 6, x / 6, (z - inl * 9) / 6);
      if (k) { const a = (k - 1) * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); SI.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    });
    for (const [pp, uu, ii] of [[P, U, I], [S, SU, SI]]) {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uu, 2)); g.setIndex(ii); g.computeVertexNormals();
      { const n = g.attributes.normal; if (n.getY(0) < 0) { const ix = g.index.array; for (let t = 0; t < ix.length; t += 3) { const q = ix[t + 1]; ix[t + 1] = ix[t + 2]; ix[t + 2] = q; } g.computeVertexNormals(); } }
      addGeo('sand', g, new Matrix4(), '#efdcb4');
    }
  };
  { const pw = []; for (let x = -153; x >= -1200; x -= 12) pw.push([x, coastW(x)]); beach(pw, -1); }
  { const pe = []; for (let x = 296; x <= 1200; x += 12) pe.push([x, coastE(x)]); beach(pe, -1); }
  const hit = (a, r) => a[0] < r[2] && a[2] > r[0] && a[1] < r[3] && a[3] > r[1];
  const keepOut = [[-151, -151, 151, 172], [VAL.x0 - 14, VAL.z0 - 14, VAL.x1 + 14, VAL.z1 + 6], [138, -154, 268, 22]];   // Stadt, Tal, Duo-Labor
  const roofCol = ['#8d8a86', '#9a948c', '#7f8288', '#a39a90'];
  for (let i = -9; i <= 9; i++) for (let j = -10; j <= 3; j++) {
    const bx = i * 56, bz = j * 56, d = Math.hypot(bx, bz + 20);
    if (d > 820) continue;
    const sp = pr(), sp2 = pr();
    const lots = sp < 0.6 ? [[-20, -20, -1, -1], [1, -20, 20, -1], [-20, 1, -1, 20], [1, 1, 20, 20]]
      : sp2 < 0.5 ? [[-20, -20, 20, -2], [-20, 2, -2, 20], [2, 2, 20, 20]] : [[-20, -20, -4, 20], [-2, -20, 20, -2], [-2, 2, 20, 20]];
    const far = clamp((d - 170) / 320, 0, 1);
    for (const [a, b, c, e] of lots) {
      const sb = 0.6 + pr() * 1.4, L = [bx + a + sb, bz + b + sb, bx + c - sb, bz + e - sb];
      const rUse = pr(), hR = pr(), hR2 = pr(), mR = pr(), cR = pr(), dR = pr(), pX = pr(), pZ = pr();   // feste Anzahl Zufallswerte je Grundstück
      // an der Stadtmauer das Grundstück kürzen statt weglassen (sonst bleibt hinter der Mauer ein leerer Streifen)
      const C = keepOut[0];
      if (hit(L, C)) { if (L[2] > C[0] && L[0] < C[0] && C[0] - L[0] >= 9) L[2] = C[0] - 1; else if (L[0] < C[2] && L[2] > C[2] && L[2] - C[2] >= 9) L[0] = C[2] + 1; }
      if (keepOut.some(r => hit(L, r))) continue;
      if (L[3] > (bx < -150 ? Math.min(coastW(L[0]), coastW(L[2])) - 15 : bx < 150 ? 165 : bx > 292 ? Math.min(coastE(L[0]), coastE(L[2])) - 15 : 86)) continue;   // nur auf festem Boden, nicht im Meer und nicht auf dem Strand
      if (d > 560 && pr2() < (d - 560) / 330) continue;   // weiter draußen lockerer bebaut
      if (OUTER_TOWERS.some(t => hit(L, [t[0] - 2.5, t[1] - 2.5, t[2] + 2.5, t[3] + 2.5]))) continue;
      if (rUse < 0.06) { addBox(L[0], -0.05, L[1], L[2], 0.04, L[3], 'asphalt', { col: '#c8c8c8', solid: false, skip: 'b' }); continue; }   // Parkplatz
      if (rUse < 0.1) { addBox(L[0], -0.05, L[1], L[2], 0.06, L[3], 'grass', { col: '#d8e8c0', solid: false, skip: 'b' }); continue; }   // kleiner Park
      const h = Math.round(lerp(6, 15, hR) + hR2 * hR2 * lerp(10, 34, far));
      const fm = h > 24 && mR < 0.45 ? 'facade2' : mR < 0.55 ? 'facade0' : 'facade1';
      const col = fm === 'facade2' ? pk(['#a9b8c9', '#b0a6c8', '#9fb8b0']) : PASTEL[Math.floor(cR * PASTEL.length)];
      addBox(L[0], -0.1, L[1], L[2], h, L[3], fm, { col, solid: false, top: 'roof', topCol: pk(roofCol), skip: 'b' }); OUTER.boxes++;
      // Dachkante und ein Aufbau, damit die Dächer nicht wie glatte Klötze wirken
      addBox(L[0] - 0.15, h, L[1] - 0.15, L[2] + 0.15, h + 0.5, L[3] + 0.15, 'plain', { col: '#e8e2d8', solid: false, skip: 'b' });
      if (dR < 0.6) { const w = 2 + dR * 4, cx = lerp(L[0] + w, L[2] - w, pX), cz = lerp(L[1] + w, L[3] - w, pZ); addBox(cx - w / 2, h + 0.5, cz - w / 2, cx + w / 2, h + 2.4, cz + w / 2, 'plain', { col: '#cfc8bd', solid: false, skip: 'b' }); }
    }
  }
  // Hochhäuser: Dachkrone und Technikaufbau
  for (const [x0, z0, x1, z1, h] of OUTER_TOWERS) {
    addBox(x0 - 0.2, h, z0 - 0.2, x1 + 0.2, h + 0.8, z1 + 0.2, 'plain', { col: '#e4ddd2', solid: false, skip: 'b' });
    const w = Math.min(x1 - x0, z1 - z0) * 0.4, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    addBox(cx - w / 2, h + 0.8, cz - w / 2, cx + w / 2, h + 4, cz + w / 2, 'plain', { col: '#c9c2b8', solid: false, skip: 'b' });
  }
}

// Stadtmauern West und Ost: Sockel, Lisenen, Gesims und Abdeckung statt einer glatten 7-m-Betonwand
// (alles nur Optik; Bilder und Schilder an der Mauer bleiben frei)
function buildCityWalls() {
  const walls = [{ f: -147, o: 1, z: [[-150, 167]] }, { f: 147, o: -1, z: [[-150, -62], [-50, 94]] }];
  const free = [], bb = new THREE.Box3();
  scene.traverse(o => {
    if (!(o.isMesh || o.isSprite) || o.parent !== scene || !(Math.abs(Math.abs(o.position.x) - 147) < 1.6) || Math.abs(o.position.z) > 170) return;
    bb.setFromObject(o); free.push([Math.sign(o.position.x), bb.min.z - 0.8, bb.max.z + 0.8]);
  });
  const P = { solid: false }, C = (c, o = {}) => Object.assign({ col: c, solid: false }, o);
  for (const W of walls) {
    const blocked = z => free.some(([s, a, b]) => s === Math.sign(W.f) && z > a && z < b);
    const X = d => W.f + W.o * d;   // Abstand von der Innenseite in die Stadt hinein
    for (const [z0, z1] of W.z) {
      const xa = Math.min(X(0), X(0.14)), xb = Math.max(X(0), X(0.14));
      addBox(xa, 0, z0, xb, 0.6, z1, 'plain', C('#a89a89'));                     // Sockel
      const xc = Math.min(X(0), X(0.08)), xd = Math.max(X(0), X(0.08));
      addBox(xc, 4.6, z0, xd, 4.85, z1, 'plain', C('#d8ccbc'));                  // Gesims
      addBox(Math.min(W.f, W.f - W.o * 3) - 0.2, 7, z0, Math.max(W.f, W.f - W.o * 3) + 0.2, 7.35, z1, 'plain', C('#e2d6c6', { skip: '' }));   // Abdeckung über die ganze Mauer
      for (let z = z0 + 5; z < z1 - 3; z += 9) {                                 // Lisenen
        if (blocked(z)) continue;
        const xe = Math.min(X(0), X(0.24)), xf = Math.max(X(0), X(0.24));
        addBox(xe, 0.6, z - 0.4, xf, 7, z + 0.4, 'plain', C('#d6cabb'));
        addBox(Math.min(X(0), X(0.3)), 6.55, z - 0.5, Math.max(X(0), X(0.3)), 7, z + 0.5, 'plain', C('#e8ddcf'));   // Kapitell
      }
    }
  }
}

// Beton an senkrechten Flächen ruhiger: das Foto ist ein Bodenbelag und wirkt an hohen Wänden wie Fels.
// Auf Wänden halber Kontrast und weniger Relief, auf Böden bleibt alles wie es war.
{
  const m = MATERIALS.concrete, prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    if (prev) prev(sh, r);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vVertC;')
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvVertC = 1.0 - smoothstep(0.55, 0.9, abs(normalize(mat3(modelMatrix) * objectNormal).y));');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vVertC;')
      .replace('#include <map_fragment>', `#ifdef USE_MAP
        vec4 sampledDiffuseColor = texture2D( map, vMapUv );
        sampledDiffuseColor.rgb = mix(sampledDiffuseColor.rgb, mix(vec3(0.285, 0.266, 0.234) * 1.08, sampledDiffuseColor.rgb, 0.42), vVertC);
        diffuseColor *= sampledDiffuseColor;
      #endif`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(mix(normal, nonPerturbedNormal, vVertC * 0.65));');
  };
  m.customProgramCacheKey = () => 'concreteSoftWalls';
}

// Palmera Valley: an der Ost- und Westkante endete das Gelände als senkrechte Schnittkante (Schürze nach unten).
// Jetzt läuft dort ein Grashang zum Umland hinunter.
function valleyEdgeSlopes() {
  if (!VAL.h || !VAL.mesh) return;
  const nx = VAL.nx, nz = VAL.nz, H = VAL.h, TC = VAL.mesh.geometry.attributes.color, W = 28;
  for (const [i, dir] of [[nx - 2, 1], [1, -1]]) {
    const x = VAL.x0 + i * VAL.cell, P = [], UV = [], C = [], I = [];
    for (let j = 0; j < nz; j++) {
      const z = VAL.z0 + j * VAL.cell, k = j * nx + i, h = Math.max(0, H[k]);
      const r = TC.getX(k), g = TC.getY(k), b = TC.getZ(k);
      const prof = [[0, h], [0.3, h * 0.72], [0.62, h * 0.3], [1, -0.25]];
      for (const [t, y] of prof) { const px = x + dir * W * t; P.push(px, y, z); UV.push(px / 6, z / 6); const f = 1 - t * 0.12; C.push(r * f, g * f, b * f); }
    }
    const S = 4;
    for (let j = 0; j < nz - 1; j++) for (let q = 0; q < S - 1; q++) { const a = j * S + q, b = a + 1, c = a + S, d = c + 1; if (dir > 0) I.push(a, c, b, b, c, d); else I.push(a, b, c, b, d, c); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    geo.setIndex(I); geo.computeVertexNormals();
    { const n = geo.attributes.normal; let s = 0; for (let v = 0; v < n.count; v++) s += n.getY(v); if (s < 0) { const ix = geo.index.array; for (let t = 0; t < ix.length; t += 3) { const tmp = ix[t + 1]; ix[t + 1] = ix[t + 2]; ix[t + 2] = tmp; } geo.computeVertexNormals(); } }
    const m = new THREE.Mesh(geo, MATERIALS.grass); m.receiveShadow = true; scene.add(m);
  }
}

// Große fensterlose Wände (Bank, RIFT FM, Portal-Übungsplatz): von der Straße aus nur glatte Flächen.
// Jetzt mit Sockel, Lisenen, Gesims und Fenstern (Fenster sind nur vorgesetzt, innen ändert sich nichts).
function dressWall(W) {
  // W: ax ('x' = Wand liegt quer zur x-Achse, Fläche bei x = at), at, out (±1 nach außen), u0, u1 (Bereich entlang der Wand),
  //    h (Wandhöhe), col, pil (Lisenenabstand), win ([y0, y1, Breite] oder null), skip ([[u0, u1], …]), plinth, cornice
  const B = (d0, d1, a, b, y0, y1, mat, col) => {
    const p0 = W.at + W.out * d0, p1 = W.at + W.out * d1;
    if (W.ax === 'x') addBox(Math.min(p0, p1), y0, a, Math.max(p0, p1), y1, b, mat, { col, solid: false, skip: y0 < 0.25 ? 'b' : '' });
    else addBox(a, y0, Math.min(p0, p1), b, y1, Math.max(p0, p1), mat, { col, solid: false, skip: y0 < 0.25 ? 'b' : '' });
  };
  const free = (a, b) => !(W.skip || []).some(([s0, s1]) => a < s1 && b > s0);
  const y0 = W.base ?? 0.15, ph = W.plinth ?? 0.7, ch = W.cornice ?? 0.45;
  B(0, 0.1, W.u0, W.u1, y0, y0 + ph, 'plain', W.plinthCol || '#b9ad9c');
  B(0, 0.16, W.u0 - 0.16, W.u1 + 0.16, W.h - ch, W.h, 'plain', W.corniceCol || '#efe6da');
  if (W.band) B(0, 0.07, W.u0, W.u1, W.band, W.band + 0.22, 'plain', W.corniceCol || '#efe6da');
  const n = Math.max(1, Math.round((W.u1 - W.u0) / W.pil)), step = (W.u1 - W.u0) / n;
  for (let k = 0; k <= n; k++) {
    const u = W.u0 + k * step;
    if (W.pilW && free(u - W.pilW, u + W.pilW)) B(0, 0.18, u - W.pilW / 2, u + W.pilW / 2, y0 + ph, W.h - ch, 'plain', W.pilCol || '#e2d8ca');
    if (k === n || !W.win) continue;
    const [wy0, wy1, ww] = W.win, c = u + step / 2, a = c - ww / 2, b = c + ww / 2;
    if (!free(a - 0.3, b + 0.3)) continue;
    B(0, 0.12, a - 0.22, b + 0.22, wy0 - 0.22, wy1 + 0.22, 'plain', W.frameCol || '#f2ebe0');   // Laibung
    B(0.12, 0.15, a, b, wy0, wy1, 'plain', '#2e3843');                                             // dunkle Scheibe
    B(0.15, 0.17, a, b, wy0, wy1, 'glass', '#c4ccd4');                                             // Glanz
    B(0.12, 0.2, c - 0.05, c + 0.05, wy0, wy1, 'plain', W.frameCol || '#f2ebe0');                 // Sprosse
    if (wy1 - wy0 > 2.6) B(0.12, 0.2, a, b, (wy0 + wy1) / 2 + 0.4, (wy0 + wy1) / 2 + 0.5, 'plain', W.frameCol || '#f2ebe0');
    B(0, 0.24, a - 0.32, b + 0.32, wy0 - 0.34, wy0 - 0.22, 'plain', W.frameCol || '#f2ebe0');     // Fensterbank
  }
}
function dressBlankWalls() {
  // Bank of Palmera: Nord-, West- und Ostwand (Front mit Säulen bleibt)
  const bank = { h: 10.5, pil: 6, pilW: 0.7, win: [3.3, 8.2, 2.1], band: 2.5, plinth: 0.9, cornice: 0.5, plinthCol: '#d9ccb6', corniceCol: '#f7efe2', pilCol: '#efe5d6', frameCol: '#f7efe2' };
  dressWall(Object.assign({ ax: 'z', at: -74, out: -1, u0: 38, u1: 74 }, bank));
  dressWall(Object.assign({ ax: 'x', at: 38, out: -1, u0: -74, u1: -38.5 }, bank));
  dressWall(Object.assign({ ax: 'x', at: 74, out: 1, u0: -74, u1: -38.5 }, bank));
  // RIFT FM Sendezentrale: Fensterband oben, Westseite mit Schildern und Tor nur Lisenen
  const fm = { h: 9, pil: 5, pilW: 0.6, win: [5.1, 7.3, 3.2], band: 4.4, plinthCol: '#c7bba9', corniceCol: '#efe6da', pilCol: '#ddd2c3' };
  dressWall(Object.assign({ ax: 'z', at: -20, out: -1, u0: 37, u1: 77 }, fm));
  dressWall(Object.assign({ ax: 'z', at: 20, out: 1, u0: 37, u1: 77 }, fm));
  dressWall(Object.assign({ ax: 'x', at: 77, out: 1, u0: -20, u1: 20 }, fm));
  dressWall(Object.assign({ ax: 'x', at: 37, out: -1, u0: -20, u1: 20, skip: [[-14, -4], [-2.6, 2.6], [4.5, 13.5]] }, fm, { win: null }));
  // Kaimauer-Stück am Hafen (Rückweg-Platte vom Pier auf der Seeseite): Sockel, Abdeckung und ein Hafenschild zur Promenade hin
  addBox(-34.35, 0.15, 163.45, -30.45, 0.55, 164.2, 'plain', { col: '#b9ad9c', solid: false });
  addBox(-34.4, 3.7, 163.4, -30.4, 3.95, 164.35, 'plain', { col: '#e8dfd2', solid: false });
  addSign(textTex(L('PALMERA HARBOR · PIER B', 'HAFEN PALMERA · PIER B'), { w: 1024, h: 256, size: 92, color: '#ffffff', bg: '#1d4e6b', glow: '#000' }), -32.4, 2.35, 163.55, 3.2, 0.8, Math.PI, false);
  // Portal-Übungsplatz: Straßenseiten der beiden Wände
  const tr = { h: 3.6, pil: 4.75, pilW: 0.45, win: null, plinth: 0.45, cornice: 0.25, plinthCol: '#7d838a', corniceCol: '#c9ccd0', pilCol: '#a3a9b0' };
  dressWall(Object.assign({ ax: 'x', at: 74.7, out: 1, u0: 46, u1: 65 }, tr));
  dressWall(Object.assign({ ax: 'x', at: 34.7, out: -1, u0: 46, u1: 65 }, tr));
}
