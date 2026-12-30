
// ===================================================================
// Teil O: Freizeit am Strand – Strandbar „Sunset Shack“ mit Retro-
// Automat (SUN BREAKER), Portal-Korbwurf am Strand, Angeln an der Kaimauer.
// ===================================================================
const FUN = { ball: null, hoop: new Vector3(88, 3.4, 163.6), bb: { on: false, t: 0, pts: 0 }, fish: { on: false }, arc: null, lastBall: new Vector3(), portalT: 0 };
function funBox(html) { const b = $('funbox'); if (!html) { b.classList.add('hide'); return; } b.innerHTML = html; b.classList.remove('hide'); }
function buildFun() {
  // Strandbar
  const bx = 67, bz = 148.4;
  addGeo('wood', roundedBoxGeo(8.4, 0.2, 4.6, 0.05, 1), M4(bx, 0.25, bz), '#b98a5a'); addBox(bx - 4.2, 0.15, bz - 2.3, bx + 4.2, 0.35, bz + 2.3, null, { visible: false });
  for (const [dx, dz] of [[-4, -2.1], [4, -2.1], [-4, 2.1], [4, 2.1]]) addGeo('wood', new THREE.CylinderGeometry(0.09, 0.1, 3.2, 8), M4(bx + dx, 1.95, bz + dz), '#8a6544');
  const roof = new THREE.ConeGeometry(5.6, 1.6, 4, 1); roof.rotateY(Math.PI / 4); roof.scale(1.15, 1, 0.72);
  addGeo('cloth', roof, M4(bx, 4.2, bz), '#d9b56c');
  addGeo('wood', roundedBoxGeo(6, 1.1, 0.7, 0.04, 1), M4(bx, 0.9, bz + 1.4), '#f4f1ec'); addBox(bx - 3, 0.35, bz + 1.05, bx + 3, 1.45, bz + 1.75, null, { visible: false });
  addGeo('wood', roundedBoxGeo(6.3, 0.08, 0.9, 0.02, 1), M4(bx, 1.5, bz + 1.4), '#8a6544');
  for (let k = 0; k < 5; k++) { const x = bx - 2.4 + k * 1.2; addGeo('metal', new THREE.CylinderGeometry(0.04, 0.04, 0.75, 6), M4(x, 0.72, bz + 2.4), '#c8ccd2'); addGeo('cloth', new THREE.CylinderGeometry(0.22, 0.22, 0.08, 14), M4(x, 1.12, bz + 2.4), ['#ff7a6b', '#2fd6f0', '#ffc93c'][k % 3]); }
  addGeo('wood', roundedBoxGeo(5.6, 1.6, 0.3, 0.03, 1), M4(bx, 2.0, bz - 2.0), '#6b4a2f');
  for (let k = 0; k < 7; k++) addGeo('glass', new THREE.CylinderGeometry(0.06, 0.06, 0.25, 8), M4(bx - 2.2 + k * 0.7, 1.75, bz - 1.75), '#ffffff');
  neonSign(bx, 2.8, bz + 2.3, 0, 'SUNSET SHACK', '#ff7a3d');
  for (let k = 0; k < 6; k++) addGeo('glow', new THREE.SphereGeometry(0.08, 8, 6), M4(bx - 3.6 + k * 1.44, 3.25 + Math.sin(k) * 0.05, bz + 2.3), ['#ffc93c', '#ff4fa0', '#2fd6f0'][k % 3]);
  // Retro-Automat
  const ax = bx + 3.3, az = bz - 0.6;
  addGeo('plain', roundedBoxGeo(0.8, 1.9, 0.75, 0.05, 1), M4(ax, 1.3, az, -Math.PI / 2), '#16213e'); addBox(ax - 0.4, 0.35, az - 0.4, ax + 0.4, 2.25, az + 0.4, null, { visible: false });
  addSign(canvasTex(256, 200, g => { const gr = g.createLinearGradient(0, 0, 0, 200); gr.addColorStop(0, '#120a2a'); gr.addColorStop(1, '#2a1040'); g.fillStyle = gr; g.fillRect(0, 0, 256, 200); g.fillStyle = '#ffc93c'; g.font = '800 34px Montserrat, Arial'; g.textAlign = 'center'; g.fillText('SUN', 128, 70); g.fillText('BREAKER', 128, 108); g.fillStyle = '#2fd6f0'; g.font = '600 18px Arial'; g.fillText('INSERT COIN', 128, 160); for (let k = 0; k < 8; k++) { g.fillStyle = ['#ff4fa0', '#ffc93c', '#2fd6f0', '#7dff6a'][k % 4]; g.fillRect(20 + k * 28, 20, 24, 10); } }, { repeat: false }), ax - 0.39, 1.55, az, 0.62, 0.48, -Math.PI / 2, true);
  addGeo('plain', roundedBoxGeo(0.35, 0.08, 0.6, 0.02, 1), M4(ax - 0.5, 1.05, az, -Math.PI / 2), '#2b2d33');
  hotspot(new Vector3(ax - 0.6, 1.3, az), () => L('Play SUN BREAKER', 'SUN BREAKER spielen'), () => openArcade());
  // Portal-Korbwurf: Korb am Pfosten, Ballständer, Startpunkt
  const H = FUN.hoop;
  addGeo('metal', new THREE.CylinderGeometry(0.09, 0.11, H.y + 0.9, 10), M4(H.x, (H.y + 0.9) / 2, H.z + 1.5), '#2b2d33'); addBox(H.x - 0.12, 0, H.z + 1.38, H.x + 0.12, H.y + 1, H.z + 1.62, null, { visible: false });
  addGeo('plain', roundedBoxGeo(2.2, 1.4, 0.08, 0.03, 1), M4(H.x, H.y + 0.6, H.z + 1.05), '#f4f1ec'); addBox(H.x - 1.1, H.y - 0.1, H.z + 1.0, H.x + 1.1, H.y + 1.3, H.z + 1.1, null, { visible: false });
  addGeo('metal', new THREE.BoxGeometry(0.12, 0.08, 0.6), M4(H.x, H.y, H.z + 0.75), '#ff7a3d');
  addGeo('glow', new THREE.TorusGeometry(0.75, 0.035, 8, 32), M4(H.x, H.y, H.z, 0, 1, 1, 1, Math.PI / 2), '#ff7a3d');
  addSign(canvasTex(512, 200, g => { g.fillStyle = '#16213e'; g.fillRect(0, 0, 512, 200); sgLogo(g, 60, 70, 90, { word: false }); g.fillStyle = '#ffc93c'; g.font = '800 40px Montserrat, Arial'; g.fillText(L('PORTAL HOOPS', 'PORTAL-KORB'), 130, 80); g.fillStyle = '#fff'; g.font = '600 22px Arial'; g.fillText(L('2 points · 3 through a portal', '2 Punkte · 3 durchs Portal'), 130, 130); }, { repeat: false }), H.x, H.y + 0.85, H.z + 0.99, 1.6, 0.62, Math.PI, false);
  const ball = addCrate('hoopBall', H.x + 0.6, 0.15, H.z - 7, null);
  ball.mesh.geometry = new THREE.SphereGeometry(0.4, 20, 14);
  ball.mesh.material = new THREE.MeshStandardMaterial({ roughness: 0.7, map: canvasTex(256, 128, g => { g.fillStyle = '#e8742c'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#2a160a'; g.lineWidth = 4; for (const x of [64, 128, 192]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke(); } g.beginPath(); g.moveTo(0, 64); g.lineTo(256, 64); g.stroke(); }, { repeat: false }) });
  FUN.ball = ball; FUN.lastBall.copy(ball.body.pos);
  hotspot(new Vector3(H.x - 1.8, 1.3, H.z - 7), () => FUN.bb.on ? L('Stop the round', 'Runde beenden') : L('Start Portal Hoops (90 s)', 'Portal-Korb starten (90 s)'), () => { if (FUN.bb.on) endHoops(); else startHoops(); });
  addGeo('glow', new THREE.CircleGeometry(0.9, 24), M4(H.x - 1.8, 0.17, H.z - 7, 0, 1, 1, 1, -Math.PI / 2), '#ffc93c');
  // Angelplatz an der Kaimauer
  const fx = 40, fz = 165.6;
  addGeo('wood', roundedBoxGeo(1.6, 0.1, 0.45, 0.02, 1), M4(fx - 1.5, 0.6, fz - 0.6), '#8a6544'); for (const d of [-0.65, 0.65]) addGeo('metal', new THREE.BoxGeometry(0.06, 0.45, 0.4), M4(fx - 1.5 + d, 0.37, fz - 0.6), '#2b2d33');
  addGeo('plain', new THREE.CylinderGeometry(0.22, 0.18, 0.4, 12, 1, true), M4(fx + 0.8, 0.35, fz - 0.5), '#2f80ff');
  addGeo('wood', new THREE.CylinderGeometry(0.015, 0.025, 2.6, 6), M4(fx, 1.4, fz + 0.4, 0, 1, 1, 1, 0.75), '#8a6544');
  addSign(textTex(L('FISHING', 'ANGELN'), { w: 512, h: 128, size: 80, color: '#fff', glow: '#2fd6f0' }), fx - 1.5, 1.6, fz - 0.85, 1.6, 0.4, Math.PI);
  hotspot(new Vector3(fx, 1.1, fz + 0.3), () => FUN.fish.on ? L('Reel in', 'Einholen') : L('Go fishing', 'Angeln'), () => fishUse());
  buildBeachLife(); buildCarousel(); buildRescueBuoy();
}

// ---------- SUN BREAKER (Retro-Automat) ----------
function openArcade() {
  if (mode !== 'play') return;
  mode = 'arcade'; keys.clear(); if (document.pointerLockElement) document.exitPointerLock();
  const el = $('arcade'); el.classList.remove('hide');
  const cv = $('arcCv'), g = cv.getContext('2d'), W = cv.width, Hh = cv.height;
  const A = FUN.arc = { lives: 3, score: 0, level: 1, px: W / 2, ball: null, bricks: [], run: true, keys: {}, t: performance.now() };
  const cols = ['#ff4fa0', '#ff7a3d', '#ffc93c', '#7dff6a', '#2fd6f0', '#8f7bff'];
  const level = () => { A.bricks = []; for (let r = 0; r < 6; r++) for (let c = 0; c < 10; c++) A.bricks.push({ x: 14 + c * 45.2, y: 46 + r * 18, w: 41, h: 14, col: cols[r], hp: r === 0 && A.level > 1 ? 2 : 1 }); A.ball = null; };
  level();
  const hi = () => state.arcadeHi || 0;
  cv.onmousemove = e => { const r = cv.getBoundingClientRect(); A.px = (e.clientX - r.left) / r.width * W; };
  cv.onclick = () => { if (!A.ball) A.ball = { x: A.px, y: Hh - 40, vx: (Math.random() - 0.5) * 160, vy: -(300 + A.level * 30) }; };
  A.key = e => { if (e.code === 'Escape' || e.code === settings.binds.use[0]) { e.preventDefault(); closeArcade(); return; } A.keys[e.code] = e.type === 'keydown'; if (e.code === 'Space' && e.type === 'keydown') cv.onclick(); };
  addEventListener('keydown', A.key, true); addEventListener('keyup', A.key, true);
  const step = now => {
    if (!A.run) return;
    const dt = Math.min(0.033, (now - A.t) / 1000); A.t = now;
    if (A.keys.ArrowLeft || A.keys.KeyA) A.px -= 420 * dt; if (A.keys.ArrowRight || A.keys.KeyD) A.px += 420 * dt;
    A.px = clamp(A.px, 40, W - 40);
    const b = A.ball;
    if (b) {
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.x < 6 || b.x > W - 6) { b.vx *= -1; b.x = clamp(b.x, 6, W - 6); sfx.ui('select'); }
      if (b.y < 30) { b.vy = Math.abs(b.vy); sfx.ui('select'); }
      if (b.y > Hh - 30 && b.y < Hh - 18 && Math.abs(b.x - A.px) < 44 && b.vy > 0) { b.vy = -Math.abs(b.vy) * 1.02; b.vx = (b.x - A.px) * 7; sfx.ui('click'); }
      for (const k of A.bricks) if (k.hp > 0 && b.x > k.x - 5 && b.x < k.x + k.w + 5 && b.y > k.y - 5 && b.y < k.y + k.h + 5) { k.hp--; b.vy *= -1; A.score += 10 * A.level; sfx.ui(k.hp ? 'click' : 'confirm'); break; }
      if (b.y > Hh + 10) { A.lives--; A.ball = null; sfx.ui('error'); if (A.lives <= 0) { if (A.score > hi()) { state.arcadeHi = A.score; saveProgress(); toast(L(`New SUN BREAKER high score: ${A.score}!`, `Neuer SUN-BREAKER-Rekord: ${A.score}!`)); } A.lives = 3; A.score = 0; A.level = 1; level(); } }
      if (A.bricks.every(k => k.hp <= 0)) { A.level++; level(); sfx.passed(); }
    }
    // Zeichnen: Sonnenuntergang, Steine, Schläger, Ball
    const gr = g.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, '#1a0b33'); gr.addColorStop(0.7, '#5b1d4a'); gr.addColorStop(1, '#ff7a3d'); g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
    g.fillStyle = 'rgba(255,201,60,.35)'; g.beginPath(); g.arc(W / 2, Hh + 20, 120, Math.PI, 0); g.fill();
    for (const k of A.bricks) if (k.hp > 0) { g.fillStyle = k.col; g.globalAlpha = k.hp > 1 ? 1 : 0.85; g.fillRect(k.x, k.y, k.w, k.h); g.globalAlpha = 1; }
    g.fillStyle = '#f4f1ec'; g.fillRect(A.px - 40, Hh - 26, 80, 8);
    g.fillStyle = '#fff'; g.beginPath(); g.arc(b ? b.x : A.px, b ? b.y : Hh - 36, 6, 0, 7); g.fill();
    g.fillStyle = '#ffc93c'; g.font = '700 16px monospace'; g.fillText(`SCORE ${A.score}`, 12, 20); g.fillText(`HI ${Math.max(hi(), A.score)}`, W / 2 - 40, 20); g.fillText(`${'♥'.repeat(A.lives)}  L${A.level}`, W - 110, 20);
    if (!b) { g.fillStyle = '#fff'; g.font = '700 18px monospace'; g.textAlign = 'center'; g.fillText(L('CLICK OR SPACE TO SERVE', 'KLICK ODER LEERTASTE'), W / 2, Hh / 2 + 40); g.textAlign = 'left'; }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function closeArcade() {
  const A = FUN.arc; if (!A) return; A.run = false; FUN.arc = null;
  removeEventListener('keydown', A.key, true); removeEventListener('keyup', A.key, true);
  $('arcade').classList.add('hide'); mode = 'play'; lockPointer(); canvas.focus();
}

// ---------- Portal-Korbwurf ----------
// Wurfhilfe am Korb: Wer in Korbnähe (vor dem Brett, bis 14 m) ungefähr auf den Korb schaut, wirft im Bogen hinein.
// Je genauer man hinschaut, desto sicherer der Treffer. Liefert die Abwurfgeschwindigkeit oder null.
const _hs = new Vector3();
// Flugzeit: mit der Entfernung länger, aber immer so lang, dass der Ball von oben in den Korb fällt (aus der Nähe flog er sonst steigend
// durch den Ring und zählte nicht)
function hoopT(d, dy) { return Math.max(0.45 + d * 0.075, (2.5 + Math.sqrt(6.25 + 2 * GRAV * Math.max(0, dy))) / GRAV); }
function hoopShot(p0, jitter, free) {
  const H = FUN.hoop, dx = H.x - p0.x, dz = H.z - p0.z, d = Math.hypot(dx, dz);
  if (d < 1 || d > (free ? 24 : 18) || p0.z > H.z + 0.3) return null;
  let err = 0;
  if (!free) {
    const f = fwdVec(player.yaw, 0), ang = Math.acos(clamp((f.x * dx + f.z * dz) / d, -1, 1));
    if (ang > 0.9) return null;
    err = ang < 0.4 ? 0 : (ang - 0.4) * 0.5;   // erst bei sehr grobem Hinschauen bis 25 cm daneben – der Korb verzeiht das
  }
  const tx = H.x + (jitter ? (Math.random() - 0.5) * 2 * err : 0), tz = H.z + (jitter ? (Math.random() - 0.5) * 2 * err : 0);
  const t = hoopT(d, H.y + 0.05 - p0.y);
  return _hs.set((tx - p0.x) / t, (H.y + 0.05 - p0.y + 0.5 * GRAV * t * t) / t, (tz - p0.z) / t);
}
// gestrichelte Wurfbahn, solange man den Ball hält und die Wurfhilfe greift
const HOOP_ARC = (() => {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(26 * 3), 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffe08a', size: 0.09, transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false }));
  m.frustumCulled = false; m.visible = false; scene.add(m); return m;
})();
function updateHoopArc() {
  const b = FUN.ball, on = b && player.held === b;
  const v = on ? hoopShot(b.body.pos, false) : null;
  HOOP_ARC.visible = !!v; if (!v) return;
  const pa = HOOP_ARC.geometry.attributes.position, H = FUN.hoop, p0 = b.body.pos, d = Math.hypot(H.x - p0.x, H.z - p0.z), T = hoopT(d, H.y + 0.05 - p0.y);
  for (let i = 0; i < 26; i++) { const t = (i + 1) / 26 * T; pa.setXYZ(i, p0.x + v.x * t, p0.y + v.y * t - 0.5 * GRAV * t * t, p0.z + v.z * t); }
  pa.needsUpdate = true;
}
function startHoops() {
  if (mission) { toast(L('Finish your mission first.', 'Erst die Aufgabe zu Ende bringen.')); return; }
  FUN.bb = { on: true, t: 90, pts: 0 }; resetCrate(FUN.ball); sfx.stinger();
  showHelp(L(`Pick up the ball (${K('use')}), look at the basket and throw with ${K('portalA')}. Near the basket the throw aims by itself – the dotted arc shows where it goes. The ball comes back to you after every throw. Shots through a portal count 3.`,
    `Ball aufheben (${K('use')}), auf den Korb schauen und mit ${K('portalA')} werfen. In Korbnähe zielt der Wurf von selbst – die gepunktete Bahn zeigt, wohin er fliegt. Nach jedem Wurf kommt der Ball zu dir zurück. Würfe durch ein Portal zählen 3.`), 10);
}
function endHoops() {
  const B = FUN.bb; if (!B.on) return; B.on = false; funBox('');
  const best = state.hoopsHi || 0;
  if (B.pts > best) { state.hoopsHi = B.pts; saveProgress(); showBanner(L('NEW RECORD!', 'NEUER REKORD!'), L(`Portal Hoops: ${B.pts} points`, `Portal-Korb: ${B.pts} Punkte`), 4); sfx.passed(); }
  else showBanner(L('TIME UP', 'ZEIT UM'), L(`${B.pts} points · record ${best}`, `${B.pts} Punkte · Rekord ${best}`), 3.5);
}
// ---------- Angeln ----------
const FISHES = [[['Sardine', 'Sardine'], 30], [['Mackerel', 'Makrele'], 24], [['Sea bream', 'Dorade'], 16], [['Pufferfish', 'Kugelfisch'], 9], [['Old boot', 'Alter Stiefel'], 9], [['Golden bream', 'Goldbrasse'], 5], [['Lost Sungate cube', 'Verlorener Sungate-Würfel'], 3], [['Message in a bottle', 'Flaschenpost'], 4]];
function fishUse() {
  const F = FUN.fish;
  if (!F.on) { F.on = true; F.phase = 'wait'; F.t = 2 + Math.random() * 5; F.pos = player.body.pos.clone(); sfx.ui('select'); funBox(L('🎣 Waiting for a bite …', '🎣 Warte auf einen Biss …')); return; }
  if (F.phase === 'bite') {
    let r = Math.random() * FISHES.reduce((a, f) => a + f[1], 0), pick = FISHES[0]; for (const f of FISHES) { r -= f[1]; if (r <= 0) { pick = f; break; } }
    const name = tx(pick[0]), fish = state.fish || (state.fish = {}), fresh = !fish[pick[0][0]];
    fish[pick[0][0]] = (fish[pick[0][0]] || 0) + 1; if (fresh) addMoney(100); saveProgress(); sfx.cash();
    const kinds = Object.keys(fish).length;
    funBox(`🐟 <b>${esc(name)}</b>${fresh ? L(' – new! +$100', ' – neu! +100 $') : ''}<br><small>${L('Catch log', 'Fangbuch')}: ${kinds}/${FISHES.length}</small>`);
    F.on = false; setTimeout(() => { if (!FUN.fish.on) funBox(''); }, 3200); return;
  }
  F.on = false; funBox(L('Too early. The fish got away.', 'Zu früh. Der Fisch ist weg.')); setTimeout(() => { if (!FUN.fish.on) funBox(''); }, 2000);
}
// ---------- Karussell mitten im Park (Kreuzung der Wege): 3 $ pro Fahrt, gut 20 Sekunden, E oder Springen steigt ab ----------
const CAROUSEL = { x: -56, z: 56, r: 3.0, a: 0, w: 0.16, rot: null, ride: null, seats: [] };
// rote Rettungsboje (Torpedo) an der Rettungsschwimmer-Station neben Jo
function buildRescueBuoy() {
  const g = new THREE.Group(), red = new THREE.MeshStandardMaterial({ color: '#e3261f', roughness: 0.45 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.62, 6, 14), red); g.add(body);
  for (const y of [-0.22, 0.22]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.012, 6, 16), new THREE.MeshStandardMaterial({ color: '#f4f1ec' })); r.rotation.x = Math.PI / 2; r.position.y = y; g.add(r); }
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.012, 6, 24, Math.PI * 1.1), new THREE.MeshStandardMaterial({ color: '#ffc72c' })); strap.position.set(0.0, 0.42, 0); strap.rotation.z = -0.3; g.add(strap);
  g.position.set(124.9, 0.58, 150.3); g.rotation.z = 0.32; g.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(g);
}
function buildCarousel() {
  const C = CAROUSEL, X = C.x, Z = C.z, g = new THREE.Group(); g.position.set(X, 0, Z); scene.add(g); C.rot = g;
  const MC = new Map(), mat = (c, o = {}) => { const k = c + JSON.stringify(o); if (!MC.has(k)) MC.set(k, new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.5 }, o))); return MC.get(k); };   // gleiche Farbe = gleiches Material (lässt sich zusammenführen)
  const gold = mat('#d8b25a', { metalness: 0.7, roughness: 0.3 }), cream = mat('#f6ecd8'), red = mat('#d9262c');
  // fester Sockel mit Stufe, drehende Plattform, Mittelsäule, gestreiftes Dach
  addGeo('plain', new THREE.CylinderGeometry(C.r + 0.35, C.r + 0.45, 0.22, 40), M4(X, 0.26, Z), '#c9b9a0');
  addBox(X - 2.25, 0.15, Z - 2.25, X + 2.25, 0.5, Z + 2.25, null, { visible: false });
  const plat = new THREE.Mesh(new THREE.CylinderGeometry(C.r, C.r, 0.14, 40), cream); plat.position.y = 0.44; plat.receiveShadow = true; g.add(plat);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(C.r + 0.02, C.r + 0.02, 0.1, 40, 1, true), red); rim.position.y = 0.44; g.add(rim);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 3.3, 20), mat('#f4e2b8')); col.position.y = 2.1; g.add(col);
  for (let k = 0; k < 8; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 2.4), mat(k % 2 ? '#7fc7d9' : '#f39fb0', { side: THREE.DoubleSide })); const a = k / 8 * Math.PI * 2; m.position.set(Math.sin(a) * 0.43, 2.1, Math.cos(a) * 0.43); m.rotation.y = a; g.add(m); }
  addBox(X - 0.42, 0.15, Z - 0.42, X + 0.42, 3.8, Z + 0.42, null, { visible: false });
  { const geo = new THREE.ConeGeometry(C.r + 0.5, 1.3, 16, 1, false).toNonIndexed(), cols = [], pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i += 3) { const seg = Math.floor(i / 3) % 16, c = new Color(seg % 2 ? '#fff4dc' : '#d9262c'); for (let q = 0; q < 3; q++) cols.push(c.r, c.g, c.b); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); geo.computeVertexNormals();
    const roof = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 })); roof.position.y = 4.4; roof.castShadow = true; g.add(roof);
    const val = new THREE.Mesh(new THREE.CylinderGeometry(C.r + 0.5, C.r + 0.5, 0.32, 32, 1, true), mat('#ffc72c', { side: THREE.DoubleSide })); val.position.y = 3.6; g.add(val);
    const fl = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.5, 8), gold); fl.position.y = 5.3; g.add(fl);
    for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff1c4', toneMapped: false })); b.position.set(Math.sin(a) * (C.r + 0.52), 3.47, Math.cos(a) * (C.r + 0.52)); g.add(b); } }
  // acht Reittiere (eigene, einfache Pferdchen und Gondeln) an goldenen Stangen, die beim Fahren auf und ab gehen
  const horse = (c) => {
    const h = new THREE.Group(), m = mat(c, { roughness: 0.35 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.55, 6, 12), m); body.rotation.z = Math.PI / 2; h.add(body);
    const neck = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.3, 4, 8), m); neck.position.set(0.36, 0.22, 0); neck.rotation.z = -0.6; h.add(neck);
    const head = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.2, 4, 8), m); head.position.set(0.5, 0.36, 0); head.rotation.z = Math.PI / 2 - 0.3; h.add(head);
    const mane = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.04), gold); mane.position.set(0.32, 0.32, 0); mane.rotation.z = -0.6; h.add(mane);
    for (const [lx, lz, ra] of [[0.28, 0.1, 0.6], [0.28, -0.1, 0.3], [-0.3, 0.1, -0.4], [-0.3, -0.1, -0.7]]) { const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.3, 4, 6), m); l.position.set(lx + Math.sin(ra) * 0.12, -0.27, lz); l.rotation.z = ra; h.add(l); }
    const saddle = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 12), red); saddle.position.set(-0.02, 0.2, 0); h.add(saddle);
    h.traverse(o => { if (o.isMesh) o.castShadow = true; }); return h;
  };
  const cup = (c) => { const h = new THREE.Group(), m = mat(c, { roughness: 0.35, side: THREE.DoubleSide });
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.3, 0.42, 20, 1, true), m); h.add(b); const f = new THREE.Mesh(new THREE.CircleGeometry(0.3, 20), m); f.rotation.x = -Math.PI / 2; f.position.y = -0.2; h.add(f); return h; };
  const COLS = ['#ffffff', '#f2c8a0', '#9ad0e6', '#f4a6b8', '#ffffff', '#c7e6a4', '#f6d36b', '#c9b4f0'];
  for (let k = 0; k < 8; k++) {
    const a = k / 8 * Math.PI * 2, rr2 = C.r - 0.75, pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.1, 8), gold);
    pole.position.set(Math.sin(a) * rr2, 2.0, Math.cos(a) * rr2); g.add(pole);
    const t = k % 2 ? cup(COLS[k]) : horse(COLS[k]); t.position.set(Math.sin(a) * rr2, k % 2 ? 0.72 : 1.2, Math.cos(a) * rr2); t.rotation.y = a; g.add(t);
    C.seats.push({ a, obj: t, y0: t.position.y, cup: !!(k % 2) });
  }
  // Leistung: feste Teile und jedes Reittier je Material zu einem Netz zusammenfassen (vorher ~120 Einzelteile)
  { const bulb = g.children.find(o => o.isMesh && o.material && o.material.isMeshBasicMaterial); if (bulb) for (const o of g.children) if (o.isMesh && o.material && o.material.isMeshBasicMaterial) o.material = bulb.material; }
  bakeGroup(g, o => C.seats.some(S => S.obj === o));
  for (const S of C.seats) bakeGroup(S.obj);
  // Kasse: Schild und Knopf am Sockel (Südseite, zum Weg)
  C.home = new Vector3(X, 1.0, Z + C.r + 0.8); switches.push(C.spot = { enabled: true, pos: C.home.clone(), label: () => C.ride ? L('Get off (E)', 'Absteigen (E)') : L('Ride the carousel – $3 (E)', 'Karussell fahren – 3 $ (E)'), onUse: () => C.ride ? carouselStop(true) : carouselStart(), btnMat: { emissive: new Color() } });
}
function carouselStart() {
  const C = CAROUSEL; if (C.ride || player.ride || player.car || player.dead > 0) return;
  if ((state.money || 0) < 3) { sfx.ui('error'); toast(L('A ride costs $3 – you don\'t have enough money.', 'Eine Fahrt kostet 3 $ – du hast nicht genug Geld.')); return; }
  if (player.held) dropCrate();
  addMoney(-3); sfx.cash(); playSnd('j_start', { vol: 0.5 });
  const k = Math.floor(Math.random() * 8), S = C.seats[k];
  C.ride = { seat: S, t: 22 }; { const A = S.a + C.a; player.yaw = Math.atan2(-Math.cos(A), Math.sin(A)); } toast(L('Hold on tight! E or jump to get off.', 'Gut festhalten! E oder Springen zum Absteigen.'));
}
function carouselStop(early) {
  const C = CAROUSEL, R = C.ride; if (!R) return; C.ride = null; C.spot.pos.copy(C.home);
  const b = player.body, a = R.seat.a + C.a, out = C.r + 1.1;
  b.pos.set(C.x + Math.sin(a) * out, 0.15 + b.half.y + 0.02, C.z + Math.cos(a) * out); b.vel.set(0, 0, 0);
  if (!early) toast(L('Wheee! That was fun.', 'Hui! Das hat Spaß gemacht.'));
}
// nach dem Physikschritt: Spielfigur sitzt auf ihrem Platz und dreht sich mit
function carouselAfterStep(b) {
  const C = CAROUSEL, R = C.ride; if (!R) return;
  const S = R.seat, a = S.a + C.a, r = C.r - 0.75;
  b.pos.set(C.x + Math.sin(a) * r, S.obj.position.y + (S.cup ? 0.66 : 0.68), C.z + Math.cos(a) * r); b.vel.set(0, 0, 0); b.onGround = true;   // Sitzhöhe passend zur Sitz-Animation
}
function updateCarousel(dt) {
  const C = CAROUSEL; if (!C.rot) return;
  const near = Math.hypot(player.body.pos.x - C.x, player.body.pos.z - C.z) < 70;
  if (!near && !C.ride) return;
  C.a += C.w * Math.PI * 2 * dt; C.rot.rotation.y = C.a;
  const T = performance.now() / 1000;
  for (const S of C.seats) S.obj.position.y = S.y0 + (S.cup ? 0 : Math.sin(T * 2.2 + S.a * 3) * 0.18);
  if (C.ride) {
    const R = C.ride; R.t -= dt; player.yaw += C.w * Math.PI * 2 * dt; C.spot.pos.copy(player.body.pos);
    if (R.t <= 0) carouselStop(false);
  }
}
function updateFun(dt) {
  updateCarousel(dt); updateShore();
  // Angeln: Biss abwarten, kurzes Zeitfenster
  const F = FUN.fish;
  if (F.on) {
    if (player.body.pos.distanceTo(F.pos) > 1.2) { F.on = false; funBox(''); }
    else { F.t -= dt;
      if (F.phase === 'wait' && F.t <= 0) { F.phase = 'bite'; F.t = 0.9; sfx.ui('confirm'); funBox(`<b style="color:#ffc93c">${L('BITE! Press', 'BISS! Drück')} ${K('use')}!</b>`); }
      else if (F.phase === 'bite' && F.t <= 0) { F.on = false; funBox(L('Missed it. Try again.', 'Verpasst. Nochmal versuchen.')); setTimeout(() => { if (!FUN.fish.on) funBox(''); }, 2000); } }
  }
  // Korbwurf: Treffer zählen, Portal-Würfe erkennen
  const b = FUN.ball; if (!b) return;
  const p = b.body.pos, H = FUN.hoop;
  if (player.held !== b && p.distanceTo(FUN.lastBall) > 2.5) {
    FUN.portalT = performance.now();
    // durchs Portal geworfen: auch hier lenkt die Wurfhilfe den Ball zum Korb, wenn das Ausgangsportal vor dem Brett liegt (3 Punkte)
    if (FUN.bb.on && FUN.thrownT) { const v = hoopShot(p, false, true); if (v) { b.body.vel.copy(v); FUN.thrownAge = 0; } }
  }
  if (FUN.bb.on && FUN.lastBall.y > H.y && p.y <= H.y && Math.hypot(p.x - H.x, p.z - H.z) < 0.78) {
    const pts = performance.now() - FUN.portalT < 2500 ? 3 : 2; FUN.bb.pts += pts; FUN.scoredT = 1; sfx.ui('confirm'); burst(H.clone(), new Color('#ffc93c'), 18, 3, 0.5); toast(pts === 3 ? L('Through the portal: 3 points!', 'Durchs Portal: 3 Punkte!') : L('Basket: 2 points', 'Korb: 2 Punkte'));
  }
  FUN.lastBall.copy(p);
  updateHoopArc();
  // Ball nach dem Wurf zurück in die Hände (während einer Runde, in Korbnähe), sonst nach einer Weile zurück zum Ständer
  if (FUN.thrownT && player.held === b) FUN.thrownT = 0;
  if (FUN.bb.on && FUN.thrownT && player.held !== b) {
    const age = (FUN.thrownAge += dt), settled = b.body.onGround && b.body.vel.lengthSq() < 9;
    if ((settled && age > 0.8) || age > 2.2 || (FUN.scoredT && age > 1.1)) {
      FUN.scoredT = 0;
      FUN.thrownT = 0;
      if (!player.held && player.body.pos.distanceTo(H) < 18) { b.body.pos.copy(heldTarget(_hs)); b.body.vel.set(0, 0, 0); pickCrate(b); burst(b.body.pos, new Color('#ffc93c'), 8, 2, 0.3); }
      else resetCrate(b);
      FUN.lastBall.copy(b.body.pos); FUN.portalT = 0;
    }
  }
  if (FUN.bb.on) { FUN.bb.t -= dt; funBox(`🏀 <b>${FUN.bb.pts}</b> ${L('points', 'Punkte')} · ${fmtTime(FUN.bb.t)}`); if (FUN.bb.t <= 0) endHoops(); }
}

// Strandleben: Rettungsturm bei Jo, Surfbretter an der Strandbar, Sandburg, Strandtücher mit Ball, Dusche, Muscheln und Seesterne
// Strand läuft flach ins Meer aus (statt Betonkante): nasser Sand, Schaumlinie mit Wellenschlag, Strandgras an der Promenade
const SHORE = { x0: 60, x1: 147, z0: 167, slope: 0.135, foam: null };
function buildShore() {
  const S = SHORE, nx = Math.round((S.x1 - S.x0) / 1.5) + 1, nz = 21, pos = [], col = [], uv = [], idx = [], dry = new Color('#e9d3a6'), wet = new Color('#b69a6f'), deep = new Color('#7f8f7a'), c = new Color();
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = S.x0 + i * (S.x1 - S.x0) / (nx - 1), z = S.z0 + j * 0.55, y = 0.15 - (z - S.z0) * S.slope;
    pos.push(x, y, z); uv.push(x / 6, z / 6);
    c.copy(dry).lerp(wet, smooth01((0.05 - y) / 0.6)).lerp(deep, smooth01((-0.7 - y) / 0.4)); col.push(c.r, c.g, c.b);
  }
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, cc = a + nx, d = cc + 1; idx.push(a, cc, b, b, cc, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: MATERIALS.sand.map, vertexColors: true, roughness: 0.9 })); m.receiveShadow = true; scene.add(m);
  // begehbar bis kurz vor die Wasserlinie (Stufen von je 0,1 m), dann eine unsichtbare Wand
  const zW = S.z0 + (0.15 + 0.62) / S.slope;
  for (let z = S.z0; z < zW - 0.01; z += 0.75) { const top = 0.15 - (Math.min(z + 0.75, zW) - S.z0) * S.slope; addBox(S.x0, -3, z, S.x1, top + 0.03, Math.min(z + 0.75, zW), null, { visible: false, top: 'sand', mat: 'sand' }); }
  addBox(S.x0, -1, zW, S.x1, 3, zW + 0.3, null, { visible: false, shoot: true });
  // Schaumlinie
  const ft = canvasTex(512, 64, (q) => { q.clearRect(0, 0, 512, 64); for (let k = 0; k < 900; k++) { const x = Math.random() * 512, y = 22 + (Math.random() - 0.5) * 30 * Math.random(); q.fillStyle = `rgba(255,255,255,${0.25 + Math.random() * 0.5})`; q.beginPath(); q.arc(x, y, 1 + Math.random() * 3.5, 0, 6.28); q.fill(); } const gr = q.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.8)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, 512, 64); }, { repeat: true });
  ft.wrapS = THREE.RepeatWrapping; ft.repeat.set(9, 1);
  const fm = new THREE.Mesh(new THREE.PlaneGeometry(S.x1 - S.x0, 2.2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: ft, transparent: true, depthWrite: false, opacity: 0.85 }));
  fm.position.set((S.x0 + S.x1) / 2, WATER_Y + 0.03, S.z0 + (0.15 - WATER_Y) / S.slope); fm.renderOrder = 2; scene.add(fm); S.foam = fm; S.fz = fm.position.z;
  // Strandgras an der Promenadenseite
  const rng = mulberry32(777), L = [];
  for (let n = 0; n < 220; n++) { const x = S.x0 + 1 + rng() * (S.x1 - S.x0 - 2), z = 145.4 + rng() * 2.2; if (x > 90 && x < 110) continue; L.push([x, z, 0.6 + rng() * 0.6, rng() * 6.28]); }
  const gm = new THREE.MeshStandardMaterial({ map: GRASS_TEX(), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.95, color: '#e8dca0' });
  const im = new THREE.InstancedMesh(tuftGeo(0.9, 0.7), gm, L.length); L.forEach(([x, z, sc, r], i) => im.setMatrixAt(i, M4(x, 0.12, z, r, sc, sc, sc))); im.userData.chunk = true; im.userData.chunkD = 80; scene.add(im);
}
function updateShore() {
  const S = SHORE; if (!S.foam) return;
  const t = performance.now() / 1000, w = Math.sin(t * 0.7) * 0.5 + Math.sin(t * 1.9) * 0.15;   // Wellen laufen auf und zurück
  S.foam.position.z = S.fz - w * 0.9; S.foam.material.opacity = 0.55 + 0.35 * (0.5 + 0.5 * Math.sin(t * 0.7 + 1.2)); S.foam.material.map.offset.x = t * 0.004;
}
function buildBeachLife() {
  buildShore(); buildLitterBin();
  // Rettungsturm
  { const x = 127, z = 153.2, h = 2.2;
    for (const [dx, dz] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) { addGeo('wood', new THREE.BoxGeometry(0.14, h, 0.14), M4(x + dx, 0.15 + h / 2, z + dz, 0, 1, 1, 1, dz * 0.06, -dx * 0.06), '#e9e4da'); addBox(x + dx - 0.08, 0.15, z + dz - 0.08, x + dx + 0.08, 0.15 + h, z + dz + 0.08, null, { visible: false }); }
    addBox(x - 1, h + 0.1, z - 1, x + 1, h + 0.25, z + 1, 'wood', { col: '#c9a072' });
    addGeo('plain', roundedBoxGeo(1.6, 1.3, 1.4, 0.06, 2), M4(x, h + 0.92, z + 0.15), '#e8373c'); addBox(x - 0.8, h + 0.25, z - 0.55, x + 0.8, h + 1.57, z + 0.85, null, { visible: false });
    for (let k = 0; k < 3; k++) addGeo('plain', new THREE.BoxGeometry(1.62, 0.12, 1.42), M4(x, h + 0.55 + k * 0.35, z + 0.15), '#f6f4ef');
    addGeo('plain', new THREE.BoxGeometry(1.0, 0.7, 0.02), M4(x, h + 1.0, z - 0.56), '#1a2b3a');
    addGeo('wood', new THREE.ConeGeometry(1.35, 0.55, 4), M4(x, h + 1.85, z + 0.15, Math.PI / 4), '#c9a072');
    addGeo('metal', new THREE.CylinderGeometry(0.025, 0.025, 1.6, 6), M4(x + 0.7, h + 2.4, z + 0.7), '#c8ccd2');
    addGeo('cloth', new THREE.PlaneGeometry(0.6, 0.38), M4(x + 1.0, h + 2.95, z + 0.7), '#e8373c'); addGeo('cloth', new THREE.PlaneGeometry(0.6, 0.12), M4(x + 1.0, h + 2.95, z + 0.701), '#f2b632');
    for (let k = 0; k < 6; k++) addGeo('wood', new THREE.BoxGeometry(0.7, 0.05, 0.12), M4(x, 0.4 + k * 0.33, z - 1.25 - k * 0.12, 0, 1, 1, 1, -0.35), '#c9a072');   // Leiter
    addGeo('plain', new THREE.TorusGeometry(0.22, 0.06, 8, 18), M4(x - 0.9, h - 0.2, z + 0.2, Math.PI / 2), '#ff7a3d'); }
  // Surfbretter im Sand an der Strandbar
  for (let k = 0; k < 4; k++) { const x = 60.8 + k * 0.75, z = 152.2 + (k % 2) * 0.25; addGeo('plain', new THREE.SphereGeometry(1, 16, 10), M4(x, 1.05, z, 0.2 * (k - 1.5), 0.26, 1.0, 0.05, 0, 0.1 * (k % 2 ? 1 : -1)), ['#2fd6f0', '#ff7a3d', '#f2f2f2', '#ff4fa0'][k]);
    addGeo('plain', new THREE.BoxGeometry(0.03, 1.6, 0.06), M4(x, 1.05, z + 0.045, 0.2 * (k - 1.5), 1, 1, 1, 0, 0.1 * (k % 2 ? 1 : -1)), '#1d2b3a'); }
  addBox(60.3, 0.15, 151.9, 63.4, 2.1, 152.8, null, { visible: false });
  // Sandburg (bei Emma)
  { const x = 122.4, z = 164.1;
    addGeo('sand', new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M4(x, 0.15, z, 0, 0.75, 0.22, 0.75), '#e2c48e');
    for (const [dx, dz, hh] of [[-0.42, -0.42, 0.5], [0.42, -0.42, 0.45], [-0.42, 0.42, 0.42], [0.42, 0.42, 0.5], [0, 0, 0.72]]) {
      addGeo('sand', new THREE.CylinderGeometry(0.12, 0.15, hh, 10), M4(x + dx, 0.15 + hh / 2 + 0.1, z + dz), '#dcbd86');
      for (let q = 0; q < 4; q++) addGeo('sand', new THREE.BoxGeometry(0.05, 0.06, 0.05), M4(x + dx + Math.cos(q * 1.57) * 0.1, 0.15 + hh + 0.13, z + dz + Math.sin(q * 1.57) * 0.1), '#dcbd86'); }
    addGeo('metal', new THREE.CylinderGeometry(0.008, 0.008, 0.3, 4), M4(x, 1.12, z), '#8a8a8a'); addGeo('cloth', new THREE.PlaneGeometry(0.16, 0.1), M4(x + 0.08, 1.22, z), '#e8373c');
    addGeo('plain', new THREE.CylinderGeometry(0.1, 0.075, 0.15, 12), M4(x + 0.9, 0.23, z - 0.5), '#2fa8e0'); addGeo('plain', new THREE.BoxGeometry(0.06, 0.02, 0.3), M4(x + 1.05, 0.17, z - 0.2, 0.7), '#f2b632'); }
  // Strandtücher und ein Wasserball bei den Kindern
  for (const [x, z, ry, c1, c2] of [[113.2, 158.4, 0.3, '#ff4fa0', '#ffffff'], [120.4, 159.6, -0.2, '#2fd6f0', '#f2b632'], [88.6, 161.8, 0.1, '#7ad151', '#ffffff']]) {
    for (let k = 0; k < 5; k++) addGeo('cloth', new THREE.PlaneGeometry(0.9, 0.36), M4(x + Math.cos(ry) * 0, 0.162, z - 0.72 + k * 0.36, ry, 1, 1, 1, -Math.PI / 2), k % 2 ? c2 : c1); }
  { const tx = canvasTex(128, 64, g => { const cs = ['#e8373c', '#ffffff', '#2f7fd6', '#ffffff', '#f2b632', '#ffffff']; for (let k = 0; k < 6; k++) { g.fillStyle = cs[k]; g.fillRect(k * 128 / 6, 0, 128 / 6 + 1, 64); } });
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 14), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.5 })); b.position.set(114.4, 0.37, 159.3); b.castShadow = true; scene.add(b); }
  // Strandusche an der Promenade
  { const x = 90.6, z = 150.4; addGeo('metal', new THREE.CylinderGeometry(0.05, 0.05, 2.3, 8), M4(x, 1.3, z), '#c8ccd2'); addGeo('metal', new THREE.BoxGeometry(0.45, 0.04, 0.04), M4(x + 0.2, 2.4, z), '#c8ccd2');
    addGeo('metal', new THREE.CylinderGeometry(0.1, 0.06, 0.08, 10), M4(x + 0.4, 2.34, z), '#c8ccd2'); addGeo('wood', new THREE.BoxGeometry(1.0, 0.05, 1.0), M4(x + 0.4, 0.17, z), '#a8794e');
    addBox(x - 0.07, 0.15, z - 0.07, x + 0.07, 2.4, z + 0.07, null, { visible: false }); }
  // Muscheln und Seesterne am Wassersaum
  const R = mulberry32(77);
  for (let k = 0; k < 28; k++) { const x = 66 + R() * 78, z = 165.4 + R() * 1.6; if (Math.hypot(x - 130, z - 160) < 3.5) continue;
    if (k % 4 === 0) { for (let a = 0; a < 5; a++) addGeo('plain', new THREE.ConeGeometry(0.025, 0.09, 4), M4(x + Math.cos(a * 1.257) * 0.04, 0.162, z + Math.sin(a * 1.257) * 0.04, -a * 1.257 + Math.PI / 2, 1, 1, 0.4, Math.PI / 2), '#ff8a5c'); }
    else addGeo('plain', new THREE.SphereGeometry(0.035, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), M4(x, 0.155, z, R() * 6, 1, 0.5, 1.3), ['#f6efe2', '#f2d7c9', '#e9e3d6'][k % 3]); }
}
