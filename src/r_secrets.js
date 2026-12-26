
// ===================================================================
// Teil R: Versteckte Portalplatten und Sonnenmünzen auf den Dächern.
// Auf acht Häusern steht ein Dachaufbau mit einer Platte zur Straße hin
// (von der anderen Straßenseite aus zu sehen, mit Zoom leichter), unten an
// der Fassade eine zweite. Oben wartet je eine goldene Sonnenmünze.
// ===================================================================
const SECRETS = { coins: [], spots: [] };
let COIN_GOAL = 8;
function buildSecrets() {
  const special = new Set(['2,2', '2,1', '1,2', '3,1', '1,3', '3,3', '3,2']), R = mulberry32(9133), used = new Map();
  const cand = BUILDINGS.filter(b => b.x0 > -150 && b.x1 < 150 && b.z0 > -150 && b.z1 < 140 && b.h >= 10 && b.h <= 25 && b.y0 < 0.5)
    .map(b => ({ b, i: Math.round((b.x0 + b.x1) / 2 / 56 + 2), j: Math.round((b.z0 + b.z1) / 2 / 56 + 2) }))
    .filter(c => !special.has(c.i + ',' + c.j));
  cand.sort(() => R() - 0.5);
  for (const { b, i, j } of cand) {
    if (b.ghost) continue;   // freigehaltenes Grundstück (kein Haus)
    if (SECRETS.spots.length >= 8 || (used.get(i + ',' + j) || 0) >= 2) continue;
    const cx = blockC(i), cz = blockC(j);
    // Fassade zur Straße: die Seite, die am nächsten am Blockrand liegt
    const opts = [['n', b.z0 - (cz - 20)], ['s', (cz + 20) - b.z1], ['w', b.x0 - (cx - 20)], ['e', (cx + 20) - b.x1]].sort((a, c) => a[1] - c[1]);
    const [side, gap] = opts[0]; if (gap > 3.5) continue;
    const w = side === 'n' || side === 's' ? b.x1 - b.x0 : b.z1 - b.z0 - 2 * (b.R || 0); if (w < 8) continue;
    const H = b.h, nx = side === 'e' ? 1 : side === 'w' ? -1 : 0, nz = side === 's' ? 1 : side === 'n' ? -1 : 0;
    const fx = side === 'e' ? b.x1 : side === 'w' ? b.x0 : (b.x0 + b.x1) / 2, fz = side === 's' ? b.z1 : side === 'n' ? b.z0 : (b.z0 + b.z1) / 2;
    const off = (R() - 0.5) * (w - 7);   // Versatz entlang der Fassade
    const tx = nz ? off : 0, tz = nx ? off : 0;
    // Dachaufbau, 2,6 m hinter der Kante, Platte hoch oben zur Straße (von der anderen Straßenseite sichtbar)
    const sx = nx ? 3.2 : 3.4, sz = nz ? 3.2 : 3.4, hx = fx - nx * (2.6 + sx / 2) + tx, hz = fz - nz * (2.6 + sz / 2) + tz;
    // vorher prüfen: Platte von der Straße aus sichtbar, Weg zur Bodenplatte frei, Dachfläche vor dem Aufbau frei
    { const px0 = hx + nx * (sx / 2 + 0.31), pz0 = hz + nz * (sz / 2 + 0.31), gx0 = fx + tx * 0.4 + (nz ? 3.2 : 0), gz0 = fz + tz * 0.4 + (nx ? 3.2 : 0);
      const free = (x0, y0, z0, x1, y1, z1) => !queryBoxes(Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)).some(o => o.solid && !o.off && o.max.y > y0 && o.min.y < y1 && o.max.x > Math.min(x0, x1) && o.min.x < Math.max(x0, x1) && o.max.z > Math.min(z0, z1) && o.min.z < Math.max(z0, z1));
      const sees = (ox, oz) => { const o = new Vector3(ox, 1.7, oz), t = new Vector3(px0, H + 3.7, pz0), d = t.clone().sub(o), L0 = d.length(); d.normalize(); const h = raycast(o, d, L0, { shot: true }); return !h || h.t > L0 - 0.4; };
      if (!free(hx - sx / 2 - 0.2, H + 0.2, hz - sz / 2 - 0.2, hx + sx / 2 + 0.2, H + 4.8, hz + sz / 2 + 0.2)) continue;
      if (nx ? !free(px0, H + 0.2, hz - 1.2, fx - nx * 0.35, H + 2.6, hz + 1.2) : !free(hx - 1.2, H + 0.2, pz0, hx + 1.2, H + 2.6, fz - nz * 0.35)) continue;
      if (![15, 20, 26].some(d => sees(gx0 + nx * d, gz0 + nz * d))) continue;
      if (!free(gx0 - (nz ? 0.9 : 0), 0.35, gz0 - (nx ? 0.9 : 0), gx0 + nx * 2.4 + (nz ? 0.9 : 0), 2.2, gz0 + nz * 2.4 + (nx ? 0.9 : 0))) continue;
      { const o = new Vector3(gx0 + nx * 6, 1.6, gz0 + nz * 6), d = new Vector3(-nx, -0.04, -nz).normalize(), h = raycast(o, d, 6); if (h && h.t < 5.6) continue; } }
    used.set(i + ',' + j, (used.get(i + ',' + j) || 0) + 1);
    addBox(hx - sx / 2, H, hz - sz / 2, hx + sx / 2, H + 4.7, hz + sz / 2, 'concrete', { col: '#d9d4cc' });
    addGeo('metal', new THREE.BoxGeometry(sx + 0.2, 0.15, sz + 0.2), M4(hx, H + 4.77, hz), '#8d9298');
    // unsichtbare Brüstung an der Kante davor, damit man nach dem Portal nicht vom Dach fällt
    if (nx) addBox(Math.min(fx, fx - nx * 0.3), H, hz - 3, Math.max(fx, fx - nx * 0.3), H + 1.1, hz + 3, null, { visible: false }); else addBox(hx - 3, H, Math.min(fz, fz - nz * 0.3), hx + 3, H + 1.1, Math.max(fz, fz - nz * 0.3), null, { visible: false });
    const px = hx + nx * (sx / 2), pz = hz + nz * (sz / 2);
    const P1 = nx ? panel(Math.min(px, px + nx * 0.3), H + 1.5, hz - 1.4, Math.max(px, px + nx * 0.3), H + 4.25, hz + 1.4) : panel(hx - 1.4, H + 1.5, Math.min(pz, pz + nz * 0.3), hx + 1.4, H + 4.25, Math.max(pz, pz + nz * 0.3));
    // Platte unten an der Fassade (unter dem Vordach-Niveau)
    const gx = fx + tx * 0.4 + (nz ? 3.2 : 0), gz = fz + tz * 0.4 + (nx ? 3.2 : 0);
    const P2 = nx ? panel(Math.min(gx, gx + nx * 0.3), 0.15, gz - 0.9, Math.max(gx, gx + nx * 0.3), 2.75, gz + 0.9) : panel(gx - 0.9, 0.15, Math.min(gz, gz + nz * 0.3), gx + 0.9, 2.75, Math.max(gz, gz + nz * 0.3));
    // Münze neben dem Aufbau
    const coin = { id: 'c' + SECRETS.spots.length, pos: new Vector3(hx - nx * (sx / 2 + 1.6), H + 1.1, hz - nz * (sz / 2 + 1.6)) };
    SECRETS.spots.push({ P1, P2, side, h: H }); SECRETS.coins.push(coin);
  }
  // Münzen: goldene Scheibe mit Sonne
  const tex = canvasTex(256, 256, g => { const gr = g.createRadialGradient(110, 100, 10, 128, 128, 128); gr.addColorStop(0, '#fff3b0'); gr.addColorStop(0.6, '#ffc93c'); gr.addColorStop(1, '#c98a1a'); g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.strokeStyle = '#a86c10'; g.lineWidth = 8; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.stroke(); sgLogo(g, 128, 120, 120, { word: false }); }, { repeat: false });
  const geo = new THREE.CylinderGeometry(0.42, 0.42, 0.07, 32); geo.rotateX(Math.PI / 2);
  const mats = [new THREE.MeshStandardMaterial({ color: '#e8b84a', metalness: 1, roughness: 0.25 }), new THREE.MeshStandardMaterial({ map: tex, metalness: 0.6, roughness: 0.3, emissive: '#ffb020', emissiveIntensity: 0.25 }), new THREE.MeshStandardMaterial({ map: tex, metalness: 0.6, roughness: 0.3, emissive: '#ffb020', emissiveIntensity: 0.25 })];
  for (const c of SECRETS.coins) { c.mesh = new THREE.Mesh(geo, mats); c.mesh.position.copy(c.pos); c.mesh.castShadow = true; scene.add(c.mesh); }
  COIN_GOAL = SECRETS.coins.length;
  syncCoins();
}
function syncCoins() { const got = state.coins || []; for (const c of SECRETS.coins) c.mesh.visible = !got.includes(c.id); }
function updateSecrets(dt) {
  const t = performance.now() / 1000, p = player.body.pos;
  for (const c of SECRETS.coins) {
    if (!c.mesh.visible) continue;
    c.mesh.rotation.y = t * 1.6; c.mesh.position.y = c.pos.y + Math.sin(t * 2 + c.pos.x) * 0.12;
    if (p.distanceTo(c.mesh.position) < 1.5) {
      const got = state.coins || (state.coins = []); got.push(c.id); c.mesh.visible = false; sfx.cash(); burst(c.mesh.position.clone(), new Color('#ffc93c'), 24, 3, 0.6);
      if (got.length >= COIN_GOAL) { addMoney(5000); showBanner(L('ALL SUN COINS!', 'ALLE SONNENMÜNZEN!'), L('+$5,000 and a new trophy at home.', '+5.000 $ und eine neue Trophäe zuhause.'), 4); sfx.passed(); }
      else toast(L(`Sun coin ${got.length}/${COIN_GOAL}. The others are on rooftops too. Tip: the binoculars on Palmera Tower show all of them.`, `Sonnenmünze ${got.length}/${COIN_GOAL}. Die anderen liegen auch auf Dächern. Tipp: Das Fernglas oben auf dem Palmera Tower zeigt dir alle.`));
      saveProgress();
    }
  }
}
