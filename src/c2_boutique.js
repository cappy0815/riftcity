// ===================================================================
// Teil C2: Boutique im Erdgeschoss eines Hauses gegenüber vom Platz
// (neben der Wohnung). Schaufenster mit Schneiderpuppen, Schiebetür,
// Kleiderstangen, Regale, Schuhwand, Kasse, Umkleiden. Wer auf das Podest
// vor dem Spiegel tritt, öffnet den Kleiderschrank.
// Das Haus hat dieselben Maße wie das frühere (Dach, Portal-Station und
// Zufallsfolge der Stadt bleiben gleich), nur unten ist jetzt der Laden.
// Keine Zufallszahlen aus rnd() hier, sonst verschiebt sich die Stadt.
// ===================================================================
const GEN_REPLACE = [[0, 56, -20, -20, -6, 20]];   // [Blockmitte x, z, Grundstück a, b, c, d]
const BOUT = { doors: [], open: 0, box: null, door: null, was: false };
function shopMaterials() {
  if (MATERIALS.shoplit) return;
  // leuchtet etwas von selbst: das Haus darüber wirft Schatten in den Laden
  const lit = (m, k, key) => { m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * ${k.toFixed(2)};`); }; m.customProgramCacheKey = () => key; return m; };
  MATDEF.shoplit = { rough: 0.55 }; MATERIALS.shoplit = lit(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 }), 0.4, 'shoplit');
  MATDEF.shopwood = { map: TEX.wood, s: [2.5, 2.5], rough: 0.45 }; MATERIALS.shopwood = lit(new THREE.MeshStandardMaterial({ map: TEX.wood, vertexColors: true, roughness: 0.45 }), 0.3, 'shopwood');
  MATDEF.shopcloth = { rough: 0.9, ds: true }; MATERIALS.shopcloth = lit(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }), 0.3, 'shopcloth');
}
// Schneiderpuppe (ohne Kopf) auf Ständer, Kleid oder Mantel als Glocke darunter
function dressForm(x, y, z, ry, col, skirt) {
  const P = [[0, -0.36], [0.15, -0.34], [0.185, -0.2], [0.165, -0.05], [0.125, 0.08], [0.155, 0.21], [0.165, 0.31], [0.15, 0.41], [0.075, 0.47], [0.045, 0.5], [0.048, 0.55], [0, 0.56]].map(([r, h]) => new THREE.Vector2(r, h));
  const t = new THREE.LatheGeometry(P, 22); t.scale(1, 1, 0.72);
  addGeo('shopcloth', t, M4(x, y + 1.22, z, ry), col);
  addGeo('plain', new THREE.SphereGeometry(0.05, 10, 6), M4(x, y + 1.79, z), '#c9a35a');   // Knauf oben
  if (skirt) {
    const S = [[0.13, 0.09], [0.17, -0.1], [0.24, -0.4], [0.31, -0.68]].map(([r, h]) => new THREE.Vector2(r, h));
    addGeo('shopcloth', new THREE.LatheGeometry(S, 22), M4(x, y + 1.22, z, ry, 1, 1, 0.85), skirt);
  }
  addGeo('metal', new THREE.CylinderGeometry(0.014, 0.014, 0.88, 8), M4(x, y + 0.44, z), '#c9a35a');
  addGeo('metal', new THREE.CylinderGeometry(0.17, 0.2, 0.03, 18), M4(x, y + 0.015, z), '#2a2730');
}
// Kleidungsstück auf dem Bügel: schmale Seite zur Stange (along = Richtung der Stange)
function garment(x, y, z, along, col, len) {
  const ry = along === 'z' ? 0 : Math.PI / 2;
  addGeo('shopcloth', roundedBoxGeo(0.46, len, 0.05, 0.02, 1), M4(x, y - len / 2 - 0.06, z, ry), col);
  addGeo('metal', new THREE.BoxGeometry(0.4, 0.015, 0.012), M4(x, y - 0.05, z, ry), '#d8d2c6');   // Bügel
}
function shoePair(x, y, z, ry, col) {
  for (const s of [-1, 1]) {
    const ox = Math.cos(ry) * s * 0.055, oz = -Math.sin(ry) * s * 0.055;
    const b = roundedBoxGeo(0.07, 0.035, 0.2, 0.015, 1); b.rotateX(-0.32);
    addGeo('plain', b, M4(x + ox, y + 0.055, z + oz, ry), col);
    addGeo('plain', new THREE.CylinderGeometry(0.008, 0.012, 0.085, 6), M4(x + ox - Math.sin(ry) * 0.085, y + 0.042, z + oz - Math.cos(ry) * 0.085, ry), col);
  }
}
function buildBoutiqueHouse(B, fac, col) {
  shopMaterials();
  const R = mulberry32(2812);
  const X0 = B.x0, X1 = B.x1, Z0 = B.z0, Z1 = B.z1, xc = (X0 + X1) / 2, GH = 4.2, D = 12, Zb = Z0 + D;
  const ix0 = X0 + 0.3, ix1 = X1 - 0.3, iz0 = Z0 + 0.25, iz1 = Zb - 0.25, CEIL = 3.95;
  const DARK = '#26232b', BRASS = '#c9a35a', CREAM = '#f4ece4', BLUSH = '#f2cfd8';
  const PAL = ['#f2b5c4', '#1f3a5f', '#e9d8c4', '#c0392b', '#2e8b7a', '#f4d35e', '#16171c', '#8e6ccf', '#ffffff', '#d9822b', '#6b8f71', '#e86a92', '#9bb7d4', '#7a2e4a'];
  const pc = () => PAL[Math.floor(R() * PAL.length)];
  // --- Haus: Obergeschosse wie vorher, Erdgeschoss hinter dem Laden ---
  building(X0, Z0, X1, Z1, B.h, { y0: GH, facade: fac, col, noProps: true }); BUILDINGS.pop();
  addBox(X0, 0.15, Zb, X1, GH, Z1, fac, { col, tag: 'building' });
  addBox(X0, 0.15, Z0, ix0, GH, Zb, 'plain', { col, tag: 'building' });     // Ladenwände (außen verputzt)
  addBox(ix1, 0.15, Z0, X1, GH, Zb, 'plain', { col, tag: 'building' });
  for (const [a, b2, c2, d2] of [[X0 - 0.06, Z0, X0, Z1 + 0.06], [X1, Z0, X1 + 0.06, Z1 + 0.06], [X0 - 0.06, Z1, X1 + 0.06, Z1 + 0.06]]) addBox(a, 0.15, b2, c2, 0.7, d2, 'plain', { col: '#9d958c', solid: false });
  // --- Ladenfront: dunkler Rahmen, zwei Schaufenster, Schiebetür in der Mitte ---
  const fz0 = Z0 - 0.02, fz1 = Z0 + 0.25, dw = 0.95;
  addBox(X0, 0.15, fz0, X0 + 0.55, 3.1, fz1, 'plain', { col: DARK }); addBox(X1 - 0.55, 0.15, fz0, X1, 3.1, fz1, 'plain', { col: DARK });
  for (const s of [-1, 1]) addBox(xc + s * dw, 0.15, fz0, xc + s * (dw + 0.2), 3.1, fz1, 'plain', { col: DARK });
  const wins = [[X0 + 0.55, xc - dw - 0.2], [xc + dw + 0.2, X1 - 0.55]];
  for (const [a, b2] of wins) {
    addBox(a, 0.15, fz0, b2, 0.5, fz1, 'plain', { col: DARK });
    addBox(a, 0.5, Z0 + 0.1, b2, 3.05, Z0 + 0.15, 'glass');
    const m = (a + b2) / 2; addBox(m - 0.04, 0.5, Z0 + 0.06, m + 0.04, 3.05, Z0 + 0.19, 'plain', { col: DARK });
    addBox(a, 2.95, Z0 + 0.04, b2, 3.1, Z0 + 0.21, 'plain', { col: DARK, solid: false });
  }
  addBox(xc - dw, 2.62, fz0, xc + dw, 2.72, fz1, 'plain', { col: DARK }); addBox(xc - dw, 2.72, Z0 + 0.1, xc + dw, 3.05, Z0 + 0.15, 'glass');
  addBox(xc - dw, 0.15, Z0 - 0.02, xc + dw, 0.19, iz0 + 0.02, 'metal', { col: '#b9b4ab' });   // Schwelle
  addBox(X0, 3.1, Z0 - 0.1, X1, GH, fz1, 'plain', { col: DARK });   // Blende
  addBox(X0, 3.1, Z0 - 0.13, X1, 3.15, Z0 - 0.1, 'metal', { col: BRASS, solid: false });
  addBox(X0, GH - 0.06, Z0 - 0.13, X1, GH - 0.01, Z0 - 0.1, 'metal', { col: BRASS, solid: false });
  addSign(textTex('BOUTIQUE', { w: 1024, h: 192, size: 150, color: '#fff', glow: '#ff4fd8' }), xc, 3.66, Z0 - 0.15, 4.4, 0.82, Math.PI);
  addSign(textTex(L('FASHION · SHOES', 'MODE · SCHUHE'), { w: 512, h: 96, size: 46, color: '#f3e3c4', glow: '#c9a35a', font: 'Oswald, Arial, sans-serif', weight: '600' }), X0 + 2.35, 3.64, Z0 - 0.15, 2.9, 0.54, Math.PI, false);
  addSign(textTex(L('ACCESSORIES', 'ACCESSOIRES'), { w: 512, h: 96, size: 46, color: '#f3e3c4', glow: '#c9a35a', font: 'Oswald, Arial, sans-serif', weight: '600' }), X1 - 2.35, 3.64, Z0 - 0.15, 2.9, 0.54, Math.PI, false);
  // kleine Markisen über den Schaufenstern
  for (const [a, b2] of wins) {
    const g = new THREE.CylinderGeometry(1, 1, 1, 14, 1, true, 0, Math.PI); g.rotateZ(Math.PI / 2);
    addGeo('cloth', g, M4((a + b2) / 2, 2.98, Z0 - 0.5, 0, b2 - a - 0.3, 0.32, 0.5), '#e86a92');
  }
  // Schiebetüren (bewegen sich in updateBoutique)
  const glassM = MATERIALS.glass, frameM = new THREE.MeshStandardMaterial({ color: DARK, roughness: 0.5 });
  for (const s of [-1, 1]) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.BoxGeometry(dw - 0.02, 2.4, 0.03), glassM));
    for (const [w, h, x, y] of [[dw, 0.06, 0, 1.2], [dw, 0.08, 0, -1.2], [0.05, 2.46, -s * (dw / 2 - 0.025), 0], [0.05, 2.46, s * (dw / 2 - 0.025), 0]]) { const f = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), frameM); f.position.set(x, y, 0); g.add(f); }
    const hd = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.5, 0.06), new THREE.MeshStandardMaterial({ color: BRASS, metalness: 0.6, roughness: 0.3 })); hd.position.set(-s * (dw / 2 - 0.12), 0, -0.05); g.add(hd);
    g.position.set(xc + s * dw / 2, 1.4, Z0 + 0.21); g.renderOrder = 2; scene.add(g);
    BOUT.doors.push({ g, s, x0: xc + s * dw / 2 });
  }
  BOUT.door = new Vector3(xc, 0.15, Z0 - 1.2); BOUT.dw = dw;
  // Pflanzkübel neben der Tür
  for (const s of [-1, 1]) { addGeo('plain', new THREE.CylinderGeometry(0.32, 0.26, 0.62, 16), M4(xc + s * 1.75, 0.46, Z0 - 0.42), DARK); addBox(xc + s * 1.75 - 0.3, 0.15, Z0 - 0.72, xc + s * 1.75 + 0.3, 0.77, Z0 - 0.12, null, { visible: false }); bush(xc + s * 1.75, Z0 - 0.42, 0.62, 0.77); }
  // --- Innen: Boden, Wände, Decke mit Spots ---
  addBox(ix0, 0.15, iz0, ix1, 0.19, iz1, 'shopwood', { col: '#ead8c0', solid: false });
  addBox(ix0, 0.12, Z0 - 0.02, ix1, 0.19, iz1, null, { visible: false });
  addBox(ix0, 0.19, iz0, ix0 + 0.04, CEIL, iz1, 'shoplit', { col: CREAM, solid: false });
  addBox(ix1 - 0.04, 0.19, iz0, ix1, CEIL, iz1, 'shoplit', { col: CREAM, solid: false });
  addBox(ix0, 0.19, iz1 - 0.04, ix1, CEIL, iz1, 'shoplit', { col: BLUSH, solid: false });
  addBox(ix0, 0.19, iz0, ix1, 0.27, iz1, 'shoplit', { col: '#ffffff', solid: false, skip: 'tb' });   // Sockelleiste (nur an den Wänden sichtbar)
  addBox(ix0, CEIL, iz0, ix1, CEIL + 0.05, iz1, 'shoplit', { col: '#fbf8f4', solid: false, bottom: true });
  for (let z = iz0 + 0.55; z < iz1 - 0.5; z += 2.2) for (const x of [xc - 4, xc - 1.35, xc + 1.35, xc + 4]) {
    addGeo('glow', new THREE.CircleGeometry(0.11, 14), M4(x, CEIL - 0.01, z, 0, 1, 1, 1, Math.PI / 2), '#fff3dc');
    addGeo('metal', new THREE.CylinderGeometry(0.15, 0.15, 0.03, 16), M4(x, CEIL - 0.005, z), '#e8e4de');
  }
  // --- Schaufenster: Podeste mit Schneiderpuppen ---
  addBox(ix0, 0.19, iz0, xc - dw - 0.35, 0.45, iz0 + 1.5, 'shoplit', { col: '#efe6dc' });
  addBox(xc + dw + 0.35, 0.19, iz0, ix1, 0.45, iz0 + 1.5, 'shoplit', { col: '#efe6dc' });
  for (const x of [ix0 + 0.9, xc - dw - 1.1]) addBox(x - 0.6, 0.45, iz0 + 1.2, x + 0.6, 0.47, iz0 + 1.24, 'glow', { col: '#ffd9a8', solid: false });
  dressForm(ix0 + 1.0, 0.45, iz0 + 0.75, Math.PI + 0.25, '#e86a92', '#e86a92');
  dressForm(ix0 + 2.45, 0.45, iz0 + 0.8, Math.PI, '#1f3a5f', '#d9b48a');
  dressForm(xc - dw - 1.0, 0.45, iz0 + 0.75, Math.PI - 0.25, '#16171c', '#16171c');
  dressForm(xc + dw + 1.0, 0.45, iz0 + 0.75, Math.PI + 0.2, '#2e8b7a', '#f4ece4');
  for (const [x, z, c] of [[ix0 + 1.75, iz0 + 0.55, '#c0392b'], [ix1 - 0.55, iz0 + 0.5, "#16171c"]]) shoePair(x, 0.45, z, Math.PI + 0.4, c);
  addGeo('plain', roundedBoxGeo(0.34, 0.26, 0.12, 0.03, 1), M4(ix0 + 3.3, 0.58, iz0 + 0.55, Math.PI + 0.3), '#e86a92');   // Tasche
  // --- Westwand: lange Kleiderstange, darüber Bord mit Stapeln ---
  const rx = ix0 + 0.34, rz0 = iz0 + 2.4, rz1 = iz1 - 2.25;
  { const g = new THREE.CylinderGeometry(0.016, 0.016, rz1 - rz0, 8); g.rotateX(Math.PI / 2); addGeo('metal', g, M4(rx, 1.9, (rz0 + rz1) / 2), BRASS); }
  for (const z of [rz0, rz1]) addGeo('metal', new THREE.BoxGeometry(0.34, 0.03, 0.03), M4(ix0 + 0.19, 1.9, z), BRASS);
  for (let z = rz0 + 0.12; z < rz1 - 0.08; z += 0.12) garment(rx, 1.9, z, 'z', pc(), R() < 0.3 ? 1.08 : 0.78);
  addBox(ix0, 2.42, rz0, ix0 + 0.42, 2.46, rz1, 'shopwood', { col: '#d9c3a5', solid: false });
  for (let z = rz0 + 0.35; z < rz1 - 0.2; z += 0.55) { const n = 3 + Math.floor(R() * 3), c = pc(); for (let k = 0; k < n; k++) addGeo('shopcloth', roundedBoxGeo(0.3, 0.045, 0.34, 0.015, 1), M4(ix0 + 0.22, 2.485 + k * 0.047, z, (R() - 0.5) * 0.12), c); }
  addBox(ix0, 0.19, rz0 - 0.05, ix0 + 0.62, 2.0, rz1 + 0.05, null, { visible: false });
  // --- Ostwand: Regal mit gefalteten Sachen, danach Schuhwand ---
  const sx0 = ix1 - 0.48, sz0 = iz0 + 2.3, sz1 = sz0 + 3.6, hz0 = sz1 + 0.35, hz1 = iz1 - 2.0;
  for (const z of [sz0, (sz0 + sz1) / 2, sz1]) addBox(sx0, 0.19, z - 0.03, ix1, 2.6, z + 0.03, 'shopwood', { col: '#d9c3a5', solid: false });
  for (const y of [0.45, 1.0, 1.55, 2.1]) {
    addBox(sx0, y - 0.03, sz0, ix1, y, sz1, 'shopwood', { col: '#d9c3a5', solid: false });
    for (let z = sz0 + 0.32; z < sz1 - 0.2; z += 0.42) { if (Math.abs(z - (sz0 + sz1) / 2) < 0.2) continue; const n = 2 + Math.floor(R() * 4), c = pc(); for (let k = 0; k < n; k++) addGeo('shopcloth', roundedBoxGeo(0.34, 0.05, 0.3, 0.015, 1), M4(sx0 + 0.24, y + 0.025 + k * 0.052, z, Math.PI / 2 + (R() - 0.5) * 0.1), c); }
  }
  addBox(ix1 - 0.05, 0.19, hz0, ix1 - 0.04, 2.7, hz1, 'shoplit', { col: '#2a2730', solid: false });   // dunkle Rückwand der Schuhwand
  for (const y of [0.6, 1.05, 1.5, 1.95, 2.4]) {
    addBox(ix1 - 0.42, y - 0.012, hz0, ix1 - 0.05, y, hz1, 'glass', { solid: false });
    addBox(ix1 - 0.42, y - 0.02, hz0, ix1 - 0.4, y - 0.012, hz1, 'glow', { col: '#ffe2b8', solid: false });
    for (let z = hz0 + 0.25; z < hz1 - 0.15; z += 0.42) shoePair(ix1 - 0.22, y, z, -Math.PI / 2 + 0.5, ['#c0392b', '#16171c', '#e9d8c4', '#c9a35a', '#e86a92', '#1f3a5f', '#ffffff'][Math.floor(R() * 7)]);
  }
  addBox(sx0 - 0.05, 0.19, sz0 - 0.05, ix1, 2.6, hz1 + 0.05, null, { visible: false });
  addGeo('plain', roundedBoxGeo(0.9, 0.42, 0.9, 0.08, 2), M4(ix1 - 1.4, 0.4, (hz0 + hz1) / 2), '#7a2e4a');   // Anprobierbank vor der Schuhwand
  addBox(ix1 - 1.85, 0.19, (hz0 + hz1) / 2 - 0.45, ix1 - 0.95, 0.61, (hz0 + hz1) / 2 + 0.45, null, { visible: false });
  // --- Mitte: runder Ständer, Podest mit Spiegel, Hocker ---
  const qx = xc - 3.1, qz = iz0 + 4.5;
  { const g = new THREE.TorusGeometry(0.55, 0.014, 6, 32); g.rotateX(Math.PI / 2); addGeo('metal', g, M4(qx, 1.55, qz), BRASS); }
  addGeo('metal', new THREE.CylinderGeometry(0.02, 0.02, 1.4, 8), M4(qx, 0.88, qz), BRASS); addGeo('metal', new THREE.CylinderGeometry(0.3, 0.33, 0.03, 18), M4(qx, 0.2, qz), DARK);
  for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, gx = qx + Math.cos(a) * 0.55, gz = qz + Math.sin(a) * 0.55; addGeo('shopcloth', roundedBoxGeo(0.44, 0.8, 0.05, 0.02, 1), M4(gx + Math.cos(a) * 0.08, 1.04, gz + Math.sin(a) * 0.08, -a), pc()); }
  addBox(qx - 0.8, 0.19, qz - 0.8, qx + 0.8, 1.7, qz + 0.8, null, { visible: false });
  const pz = iz0 + 6.2, px = xc + 0.6;
  addGeo('shopcloth', new THREE.CircleGeometry(1.55, 36), M4(px, 0.196, pz, 0, 1, 1, 1, -Math.PI / 2), '#f0dfe4');
  addGeo('marble', new THREE.CylinderGeometry(0.8, 0.84, 0.1, 36), M4(px, 0.245, pz), '#ffffff');
  { const g = new THREE.TorusGeometry(0.82, 0.012, 6, 40); g.rotateX(Math.PI / 2); addGeo('glow', g, M4(px, 0.205, pz), '#ffd0e4'); }
  addBox(px - 0.6, 0.19, pz - 0.6, px + 0.6, 0.29, pz + 0.6, null, { visible: false });
  // dreiteiliger Spiegel hinter dem Podest
  const mz = pz + 1.15;
  const mirT = canvasTex(256, 512, g => {
    const gr = g.createLinearGradient(0, 0, 256, 512); gr.addColorStop(0, '#dfe8ee'); gr.addColorStop(0.45, '#c3d0d8'); gr.addColorStop(1, '#e8eef2'); g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
    g.fillStyle = 'rgba(255,255,255,.35)'; for (const [x, w] of [[40, 34], [96, 12], [170, 26]]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w, 0); g.lineTo(x + w - 140, 512); g.lineTo(x - 140, 512); g.fill(); }
  }, { repeat: false });
  const mirM = new THREE.MeshBasicMaterial({ map: mirT });
  for (const [ox, oz, a] of [[0, 0, 0], [-0.78, -0.2, -0.5], [0.78, -0.2, 0.5]]) {
    addGeo('shoplit', roundedBoxGeo(0.78, 2.1, 0.05, 0.02, 1), M4(px + ox, 1.35, mz + oz, a), BRASS);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 1.98), mirM); m.position.set(px + ox - Math.sin(a) * 0.03, 1.35, mz + oz - Math.cos(a) * 0.03); m.rotation.y = a + Math.PI; scene.add(m);
  }
  addBox(px - 1.15, 0.19, mz - 0.45, px + 1.15, 2.4, mz + 0.06, null, { visible: false });
  { const g = new THREE.TorusGeometry(0.7, 0.03, 8, 40); g.rotateX(Math.PI / 2); addGeo('glow', g, M4(px, CEIL - 0.35, pz), '#fff0dc'); addGeo('metal', new THREE.CylinderGeometry(0.006, 0.006, 0.34, 4), M4(px, CEIL - 0.17, pz), '#cfcac2'); }
  for (const [ox, oz] of [[-2.2, -0.5], [-2.2, 0.55]]) { addGeo('shopcloth', new THREE.CylinderGeometry(0.3, 0.3, 0.42, 20), M4(px + ox + 5.0, 0.4, pz + oz - 2.2), '#7a2e4a'); addBox(px + ox + 4.7, 0.19, pz + oz - 2.5, px + ox + 5.3, 0.61, pz + oz - 1.9, null, { visible: false }); }
  AREA.boutique = new Vector3(px, 0.29, pz);
  // --- hinten: Umkleiden links, Kasse rechts ---
  const cz0 = iz1 - 1.85;
  for (const x of [ix0 + 1.55, ix0 + 3.1]) addBox(x - 0.04, 0.19, cz0, x + 0.04, 2.45, iz1 - 0.04, 'shoplit', { col: CREAM });
  addBox(ix0, 2.45, cz0, ix0 + 3.14, 2.55, iz1 - 0.04, 'shoplit', { col: CREAM, solid: false });
  for (const x0 of [ix0 + 0.04, ix0 + 1.59]) {
    for (let k = 0; k < 7; k++) addGeo('shopcloth', new THREE.CylinderGeometry(0.11, 0.11, 2.2, 10, 1, true, 0, Math.PI), M4(x0 + 0.11 + k * 0.2, 1.33, cz0 + 0.05, -Math.PI / 2), '#5b2a4a');
    addBox(x0, 0.25, cz0, x0 + 1.47, 2.42, cz0 + 0.1, null, { visible: false });
  }
  { const g = new THREE.CylinderGeometry(0.012, 0.012, 3.1, 6); g.rotateZ(Math.PI / 2); addGeo('metal', g, M4(ix0 + 1.57, 2.43, cz0 + 0.04), BRASS); }
  addSign(textTex(L('FITTING ROOMS', 'UMKLEIDEN'), { w: 512, h: 96, size: 52, color: '#5b2a4a', glow: '#f2cfd8', font: 'Oswald, Arial, sans-serif', weight: '600' }), ix0 + 1.57, 2.82, cz0 - 0.01, 1.7, 0.32, Math.PI, false);
  const kx0 = xc + 1.0, kx1 = xc + 3.8, kz0 = iz1 - 1.95, kz1 = kz0 + 0.75;
  addBox(kx0, 0.19, kz0, kx1, 1.0, kz1, 'shoplit', { col: '#f2cfd8' });
  addBox(kx0 - 0.04, 1.0, kz0 - 0.04, kx1 + 0.04, 1.05, kz1 + 0.04, 'marble', { col: '#ffffff', solid: false });
  addBox(kx0, 0.22, kz0 - 0.01, kx1, 0.26, kz0, 'metal', { col: BRASS, solid: false });
  addGeo('plain', roundedBoxGeo(0.36, 0.1, 0.3, 0.02, 2), M4(kx0 + 0.8, 1.1, kz0 + 0.4), '#1d1d22');
  addGeo('glow', new THREE.BoxGeometry(0.3, 0.2, 0.02), M4(kx0 + 0.8, 1.27, kz0 + 0.46, 0, 1, 1, 1, -0.3), '#ffd0e4');
  for (const [ox, c] of [[1.7, '#e86a92'], [2.05, '#16171c'], [2.35, '#f2cfd8']]) { addGeo('plain', roundedBoxGeo(0.28, 0.32, 0.12, 0.02, 1), M4(kx0 + ox, 1.21, kz0 + 0.38, 0.2), c); const h = new THREE.TorusGeometry(0.07, 0.008, 4, 12, Math.PI); addGeo('plain', h, M4(kx0 + ox, 1.37, kz0 + 0.38, 0.2), c); }
  addGeo('plain', new THREE.CylinderGeometry(0.07, 0.05, 0.22, 12), M4(kx1 - 0.3, 1.16, kz0 + 0.35), '#f4ece4'); addGeo('cloth', new THREE.SphereGeometry(0.12, 10, 8), M4(kx1 - 0.3, 1.33, kz0 + 0.35), '#ff9ab8');   // Blumen
  addSign(textTex(L('NEW SEASON', 'NEUE KOLLEKTION'), { w: 1024, h: 160, size: 100, color: '#7a2e4a', glow: '#ffffff', font: 'Anton, Impact, sans-serif' }), (kx0 + kx1) / 2, 2.75, iz1 - 0.05, 2.8, 0.44, Math.PI, false);
  bush(ix1 - 0.5, iz1 - 0.5, 0.75, 0.19); addGeo('plain', new THREE.CylinderGeometry(0.26, 0.21, 0.45, 14), M4(ix1 - 0.5, 0.41, iz1 - 0.5), DARK);
  // Bereich für die Innenansicht und das Navi
  BOUT.box = { x0: ix0, z0: iz0, x1: ix1, z1: iz1 };
  AREA.boutiqueDoor = BOUT.door.clone();
}
// Schiebetür: öffnet, wenn jemand davor steht
function updateBoutique(dt) {
  if (!BOUT.doors.length) return;
  const d = BOUT.door, p = player.body.pos;
  let near = Math.abs(p.x - d.x) < 1.8 && p.z > d.z - 1.6 && p.z < d.z + 3.6 && p.y < 3;
  if (!near && typeof remotes !== 'undefined') for (const r of Object.values(remotes)) { const q = r.body?.pos || r.pos; if (q && Math.abs(q.x - d.x) < 1.8 && q.z > d.z - 1.6 && q.z < d.z + 3.6) near = true; }
  if (near && !BOUT.was && BOUT.open < 0.05) sfx.door();
  BOUT.was = near;
  BOUT.open = clamp(BOUT.open + (near ? dt : -dt) * 1.6, 0, 1);
  const e = BOUT.open * BOUT.open * (3 - 2 * BOUT.open);
  for (const q of BOUT.doors) q.g.position.x = q.x0 + q.s * e * (BOUT.dw - 0.08);
}
