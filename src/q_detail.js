
// ===================================================================
// Teil Q: Detailpass für die alte Stadt – Klimageräte und Satellitenschüsseln
// an den Fassaden, Feuertreppen an Altbauten, Flicken, Ölflecken und
// Gullys auf den Straßen, Blumenkübel an den Ecken. Alles als Instanzen.
// ===================================================================
const WALL_DETAILS = [];   // [Instanzen, Positionen] der Klimageräte/Schüsseln: framePortalPanels räumt sie von den Portalplatten weg
function buildDetails() {
  const ac = [], dish = [], R = mulberry32(4711);
  const faces = b => [['n', b.x0, b.z0, b.x1, b.z0], ['s', b.x0, b.z1, b.x1, b.z1], ['w', b.x0, b.z0, b.x0, b.z1], ['e', b.x1, b.z0, b.x1, b.z1]];
  const out = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] };
  for (const b of BUILDINGS) {
    if (b.x0 > 900 || b.h < 7 || b.fac === 'facade2' || b.fac === 'brick' && b.h < 9) continue;
    for (const [side, ax, az, bx, bz] of faces(b)) {
      const len = Math.hypot(bx - ax, bz - az) - 2 * (b.R || 0) - 2; if (len < 4) continue;
      const [nx, nz] = out[side], ry = Math.atan2(nx, nz), floors = Math.floor((b.h - b.y0 - 4) / 3.5);
      const n = Math.floor(len / 4 * Math.min(floors, 7) * 0.42);
      for (let k = 0; k < n; k++) {
        const t = (b.R || 0) + 1 + Math.floor(R() * (len / 4)) * 4 + 2, fl = 1 + Math.floor(R() * Math.min(floors, 7));
        const px = ax + (bx - ax) * (t / (len + 2 * (b.R || 0) + 2)), pz = az + (bz - az) * (t / (len + 2 * (b.R || 0) + 2)), py = b.y0 + fl * 3.5 + 0.35;
        const L0 = R() < 0.82 ? ac : dish; if (!b.ghost && b.acSkip !== side) L0.push([px + nx * 0.24, py, pz + nz * 0.24, ry]);
      }
    }
  }
  // Klimagerät: Gehäuse mit Lamellen, Halterung
  const acTex = canvasTex(128, 96, g => { g.fillStyle = '#d9dcdf'; g.fillRect(0, 0, 128, 96); g.fillStyle = '#9aa0a6'; for (let y = 10; y < 86; y += 7) g.fillRect(8, y, 74, 3); g.fillStyle = '#5b6168'; g.beginPath(); g.arc(104, 48, 18, 0, 7); g.fill(); g.strokeStyle = '#3a3f45'; g.lineWidth = 2; for (let a = 0; a < 6; a++) { g.beginPath(); g.moveTo(104, 48); g.lineTo(104 + Math.cos(a) * 17, 48 + Math.sin(a) * 17); g.stroke(); } }, { repeat: false });
  const acGeo = new THREE.BoxGeometry(0.85, 0.55, 0.42);
  const acMats = [0, 1, 2, 3, 4, 5].map(i => new THREE.MeshStandardMaterial(i === 4 ? { map: acTex, roughness: 0.6 } : { color: '#c8ccd0', roughness: 0.6 }));
  const im = new THREE.InstancedMesh(acGeo, acMats, ac.length); im.castShadow = true; im.receiveShadow = true;
  ac.forEach(([x, y, z, ry], i) => im.setMatrixAt(i, M4(x, y, z, ry)));
  scene.add(im); WALL_DETAILS.push([im, ac]);
  // Satellitenschüssel
  const dg = new THREE.SphereGeometry(0.38, 14, 6, 0, Math.PI * 2, 0, 0.9); dg.rotateX(Math.PI / 2 + 0.5); dg.translate(0, 0.15, 0.18);
  const dm = new THREE.InstancedMesh(dg, new THREE.MeshStandardMaterial({ color: '#eceef0', roughness: 0.5, side: THREE.DoubleSide }), dish.length); dm.castShadow = true;
  dish.forEach(([x, y, z, ry], i) => dm.setMatrixAt(i, M4(x, y + 0.2, z, ry + (i % 3 - 1) * 0.4)));
  WALL_DETAILS.push([dm, dish]);
  scene.add(dm);
  // Feuertreppen an einigen Altbauten (Zickzack aus Podesten und Treppen)
  let fe = 0;
  for (const b of BUILDINGS) {
    if (fe >= 16 || b.x0 > 900 || b.h < 13 || b.fac !== 'facade0' && b.fac !== 'brick' || R() < 0.55) continue;
    const side = R() < 0.5 ? 'w' : 'e', x = side === 'w' ? b.x0 - 0.75 : b.x1 + 0.75, zc = (b.z0 + b.z1) / 2, w = Math.min(6, (b.z1 - b.z0) - 2 * (b.R || 0) - 2); if (w < 4) continue;
    fe++; genMute(!!b.ghost);
    for (let y = b.y0 + 3.6; y < b.h - 1; y += 3.5) {
      addGeo('metal', new THREE.BoxGeometry(1.4, 0.08, w), M4(x, y, zc), '#2b2d33');
      addGeo('metal', new THREE.BoxGeometry(0.04, 0.9, w), M4(x + (side === 'w' ? -0.68 : 0.68), y + 0.45, zc), '#2b2d33');
      for (let k = 0; k <= w; k += 0.5) addGeo('metal', new THREE.BoxGeometry(0.03, 0.9, 0.03), M4(x + (side === 'w' ? -0.68 : 0.68), y + 0.45, zc - w / 2 + k), '#2b2d33');
      if (y + 3.5 < b.h - 1) { const st = new THREE.BoxGeometry(0.6, 0.06, 4.0); st.rotateX(-Math.atan2(3.5, 3.6)); addGeo('metal', st, M4(x, y + 1.75, zc + (Math.round(y) % 2 ? 0.6 : -0.6)), '#2b2d33'); }
    }
    genMute(false);
  }
  // Straße: Flicken, Ölflecken, Gullydeckel am Bordstein (nur Optik)
  const stain = canvasTex(128, 128, g => { g.clearRect(0, 0, 128, 128); for (let k = 0; k < 9; k++) { const gr = g.createRadialGradient(64 + (R() - 0.5) * 40, 64 + (R() - 0.5) * 40, 2, 64, 64, 30 + R() * 24); gr.addColorStop(0, 'rgba(10,10,14,.5)'); gr.addColorStop(1, 'rgba(10,10,14,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); } }, { repeat: false });
  const patch = canvasTex(128, 128, g => { g.fillStyle = 'rgba(32,32,38,.75)'; g.fillRect(6, 6, 116, 116); for (let k = 0; k < 600; k++) { const v = 30 + R() * 40; g.fillStyle = `rgba(${v},${v},${v + 4},.5)`; g.fillRect(R() * 128, R() * 128, 2, 2); } g.strokeStyle = 'rgba(15,15,18,.8)'; g.lineWidth = 3; g.strokeRect(6, 6, 116, 116); }, { repeat: false });
  const decal = (tex, list, size) => { const geo = new THREE.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2); const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }), list.length); list.forEach(([x, z, s, r], i) => m.setMatrixAt(i, M4(x, 0.012, z, r, s * size[0], 1, s * size[1]))); m.receiveShadow = true; m.renderOrder = 1; scene.add(m); };
  const st = [], pa = [];
  for (const u of ROADS) for (let t = -138; t < 138; t += 3) {
    if (ROADS.some(v => Math.abs(v - t) < 7)) continue;
    const r = R();
    if (r < 0.05) st.push([u + (R() < 0.5 ? -2.6 : 2.6), t, 1 + R() * 1.4, R() * 6]); else if (r < 0.1) st.push([t, u + (R() < 0.5 ? -2.6 : 2.6), 1 + R() * 1.4, R() * 6]);
    else if (r < 0.125) pa.push([u + (R() - 0.5) * 6, t, 1, (R() < 0.5 ? 0 : Math.PI / 2)]); else if (r < 0.15) pa.push([t, u + (R() - 0.5) * 6, 1, 0]);
  }
  decal(stain, st, [2.2, 2.2]); decal(patch, pa, [2.4, 1.6]);
  // Blumenkübel an den Straßenecken (begehbar drumherum)
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
    const cx = blockC(i), cz = blockC(j); if (R() < 0.45) continue;
    for (const [sx, sz] of [[1, 1], [-1, -1]]) {
      const x = cx + sx * 19.6, z = cz + sz * 21.4;
      if (!isClear(x, z)) continue;
      addGeo('concrete', new THREE.CylinderGeometry(0.55, 0.45, 0.6, 14), M4(x, 0.45, z), '#d9d2c6');
      addGeo('cloth', new THREE.SphereGeometry(0.5, 10, 7), M4(x, 0.85, z, 0, 1, 0.6, 1), '#3f7a3a');
      for (let k = 0; k < 6; k++) addGeo('glow', new THREE.SphereGeometry(0.08, 6, 4), M4(x + Math.cos(k) * 0.32, 1.02, z + Math.sin(k) * 0.32), ['#ff4fa0', '#ffc93c', '#ff7a3d'][k % 3]);
      addBox(x - 0.55, 0.15, z - 0.55, x + 0.55, 0.75, z + 0.55, null, { visible: false });
    }
  }
}
