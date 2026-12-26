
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
  hotspot(new Vector3(H.x - 1.8, 1.3, H.z - 7), () => FUN.bb.on ? L('Stop the round', 'Runde beenden') : L('Start Portal Hoops (60 s)', 'Portal-Korb starten (60 s)'), () => { if (FUN.bb.on) endHoops(); else startHoops(); });
  addGeo('glow', new THREE.CircleGeometry(0.9, 24), M4(H.x - 1.8, 0.17, H.z - 7, 0, 1, 1, 1, -Math.PI / 2), '#ffc93c');
  // Angelplatz an der Kaimauer
  const fx = 40, fz = 165.6;
  addGeo('wood', roundedBoxGeo(1.6, 0.1, 0.45, 0.02, 1), M4(fx - 1.5, 0.6, fz - 0.6), '#8a6544'); for (const d of [-0.65, 0.65]) addGeo('metal', new THREE.BoxGeometry(0.06, 0.45, 0.4), M4(fx - 1.5 + d, 0.37, fz - 0.6), '#2b2d33');
  addGeo('plain', new THREE.CylinderGeometry(0.22, 0.18, 0.4, 12, 1, true), M4(fx + 0.8, 0.35, fz - 0.5), '#2f80ff');
  addGeo('wood', new THREE.CylinderGeometry(0.015, 0.025, 2.6, 6), M4(fx, 1.4, fz + 0.4, 0, 1, 1, 1, 0.75), '#8a6544');
  addSign(textTex(L('FISHING', 'ANGELN'), { w: 512, h: 128, size: 80, color: '#fff', glow: '#2fd6f0' }), fx - 1.5, 1.6, fz - 0.85, 1.6, 0.4, Math.PI);
  hotspot(new Vector3(fx, 1.1, fz + 0.3), () => FUN.fish.on ? L('Reel in', 'Einholen') : L('Go fishing', 'Angeln'), () => fishUse());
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
function hoopShot(p0, jitter) {
  const H = FUN.hoop, dx = H.x - p0.x, dz = H.z - p0.z, d = Math.hypot(dx, dz);
  if (d < 1.2 || d > 14 || p0.z > H.z + 0.3) return null;
  const f = fwdVec(player.yaw, 0), ang = Math.acos(clamp((f.x * dx + f.z * dz) / d, -1, 1));
  if (ang > 0.6) return null;
  const err = ang < 0.22 ? 0 : (ang - 0.22) * 1.4;   // bis gut 0,5 m daneben, wenn man nur grob hinschaut
  const tx = H.x + (jitter ? (Math.random() - 0.5) * 2 * err : 0), tz = H.z + (jitter ? (Math.random() - 0.5) * 2 * err : 0);
  const t = 0.45 + d * 0.075;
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
  const pa = HOOP_ARC.geometry.attributes.position, H = FUN.hoop, p0 = b.body.pos, d = Math.hypot(H.x - p0.x, H.z - p0.z), T = 0.45 + d * 0.075;
  for (let i = 0; i < 26; i++) { const t = (i + 1) / 26 * T; pa.setXYZ(i, p0.x + v.x * t, p0.y + v.y * t - 0.5 * GRAV * t * t, p0.z + v.z * t); }
  pa.needsUpdate = true;
}
function startHoops() {
  if (mission) { toast(L('Finish your mission first.', 'Erst die Aufgabe zu Ende bringen.')); return; }
  FUN.bb = { on: true, t: 60, pts: 0 }; resetCrate(FUN.ball); sfx.stinger();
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
function updateFun(dt) {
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
  if (player.held !== b && p.distanceTo(FUN.lastBall) > 2.5) FUN.portalT = performance.now();
  if (FUN.bb.on && FUN.lastBall.y > H.y && p.y <= H.y && Math.hypot(p.x - H.x, p.z - H.z) < 0.7) {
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
