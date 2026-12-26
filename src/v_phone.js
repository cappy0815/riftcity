// ===================================================================
// Teil V: Handy mit Apps. Feste Größe; die Taste für das Handy schaltet
// Notizen → Navi → aus. Notizen laufen bei langen Listen langsam durch.
// Das Navi zeigt die Karte in Fahrtrichtung, führt über die Straßen zum
// aktuellen Ziel (oder zur nächsten offenen Aufgabe) und sagt die nächste
// Abbiegung mit Straßennamen an.
// ===================================================================
const PHONE = { scroll: 0, pause: 3, end: false, route: null, routeT: 0, goalKey: '', nav: null };
function phoneMode() { return settings.phone || (settings.notes === false ? 'off' : 'notes'); }
function cyclePhone() {
  const m = phoneMode(); settings.phone = m === 'notes' ? 'navi' : m === 'navi' ? 'off' : 'notes'; settings.notes = settings.phone !== 'off';
  saveSettings(); noteT = 0; PHONE.routeT = 0;
}
function phoneScroll(dt) {
  const box = $('noteIn'), inner = box.firstElementChild; if (!inner) return;
  // Höhe nur zweimal pro Sekunde messen: jedes Auslesen nach dem Verschieben erzwingt ein neues Layout der Seite
  if (inner !== PHONE.mInner || (PHONE.mT -= dt) <= 0) { PHONE.mInner = inner; PHONE.mT = 0.5; PHONE.over = inner.scrollHeight - box.clientHeight; }
  const over = PHONE.over;
  if (over <= 2) { if (PHONE.scroll) { PHONE.scroll = 0; inner.style.transform = ''; } return; }
  if ((PHONE.pause -= dt) > 0) return;
  if (PHONE.end) { PHONE.end = false; PHONE.scroll = 0; PHONE.pause = 3; }
  else { PHONE.scroll += 20 * dt; if (PHONE.scroll >= over) { PHONE.scroll = over; PHONE.end = true; PHONE.pause = 3; } }
  inner.style.transform = `translateY(${-PHONE.scroll.toFixed(1)}px)`;
}
// ---------- Straßennetz: kürzeste Wege zwischen den Kreuzungen ----------
const NAV = (() => {
  const n = ROADS.length, N = n * n, D = Array.from({ length: N }, () => new Array(N).fill(1e9)), NX = Array.from({ length: N }, () => new Array(N).fill(-1));
  const id = (i, j) => i * n + j, P = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) P[id(i, j)] = new Vector3(ROADS[i], 0, ROADS[j]);
  for (let a = 0; a < N; a++) { D[a][a] = 0; NX[a][a] = a; }
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (const [di, dj] of [[1, 0], [0, 1]]) {
    const i2 = i + di, j2 = j + dj; if (i2 >= n || j2 >= n) continue;
    const a = id(i, j), b = id(i2, j2), L0 = P[a].distanceTo(P[b]); D[a][b] = D[b][a] = L0; NX[a][b] = b; NX[b][a] = a;
  }
  for (let k = 0; k < N; k++) for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) if (D[a][k] + D[k][b] < D[a][b]) { D[a][b] = D[a][k] + D[k][b]; NX[a][b] = NX[a][k]; }
  return { n, N, D, NX, P, id };
})();
function navRoute(from, to) {
  const near = q => NAV.P.map((p, k) => [k, Math.hypot(p.x - q.x, p.z - q.z)]).sort((a, b) => a[1] - b[1]).slice(0, 4);
  const direct = Math.hypot(to.x - from.x, to.z - from.z);
  let best = null;
  for (const [s, ds] of near(from)) for (const [e, de] of near(to)) { const c = ds + NAV.D[s][e] + de; if (!best || c < best.c) best = { s, e, c }; }
  const pts = [new Vector3(from.x, 0, from.z)];
  if (best && direct > 45 && best.c < direct * 2.2) { let k = best.s; pts.push(NAV.P[k]); while (k !== best.e) { k = NAV.NX[k][best.e]; pts.push(NAV.P[k]); } }
  pts.push(new Vector3(to.x, 0, to.z));
  // fast doppelte Punkte am Anfang weglassen (wenn man schon auf der Kreuzung steht)
  if (pts.length > 2 && pts[0].distanceTo(pts[1]) < 4) pts.splice(1, 1);
  return pts;
}
function streetAt(x, z, hx, hz) {
  if (Math.abs(x) > 147 || Math.abs(z) > 147) return '';
  const rx = ROADS.reduce((a, b) => Math.abs(b - x) < Math.abs(a - x) ? b : a), rz = ROADS.reduce((a, b) => Math.abs(b - z) < Math.abs(a - z) ? b : a);
  const onNS = Math.abs(x - rx) < 6.5, onEW = Math.abs(z - rz) < 6.5;
  if (onNS && onEW) return Math.abs(hx) > Math.abs(hz) ? STREET_EW[ROADS.indexOf(rz)] : STREET_NS[ROADS.indexOf(rx)];
  return onNS ? STREET_NS[ROADS.indexOf(rx)] : onEW ? STREET_EW[ROADS.indexOf(rz)] : '';
}
function navGoal() {
  if (mission && mstate.goal) return { pos: mstate.goal, label: tx(mission.title) };
  const me = player.body.pos; let best = null;
  startMarkers.forEach((g, i) => { if (!g || !g.visible || !missionAvailable(i)) return; const d = g.position.distanceTo(me); if (!best || d < best.d) best = { d, pos: g.position, label: tx(MISSIONS[i].title) }; });
  return best;
}
function navUpdate() {
  const me = player.body.pos, g = navGoal();
  if (!g) { PHONE.route = null; PHONE.nav = null; return; }
  PHONE.route = navRoute(me, g.pos); PHONE.goal = g;
  const R = PHONE.route; let dist = 0, turn = null;
  for (let k = 1; k < R.length; k++) {
    const segL = R[k - 1].distanceTo(R[k]); dist += segL;
    if (k < R.length - 1) {
      const a = R[k].clone().sub(R[k - 1]).normalize(), b = R[k + 1].clone().sub(R[k]).normalize();
      if (a.dot(b) < 0.8) {
        const cr = a.x * b.z - a.z * b.x, i = ROADS.indexOf(R[k].x), j = ROADS.indexOf(R[k].z);
        const name = Math.abs(b.x) > Math.abs(b.z) ? (j >= 0 ? STREET_EW[j] : '') : (i >= 0 ? STREET_NS[i] : '');
        turn = { dist, dir: a.dot(b) < -0.7 ? 'u' : cr > 0 ? 'r' : 'l', name }; break;
      }
    }
  }
  let total = 0; for (let k = 1; k < R.length; k++) total += R[k - 1].distanceTo(R[k]);
  const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw);
  PHONE.nav = { turn, total, street: streetAt(me.x, me.z, fx, fz), label: g.label, high: g.pos.y - me.y };
}
function drawNavi(dt) {
  const cv = $('navi'), ctx = cv.getContext('2d');
  if ((PHONE.szT -= dt) <= 0 || !PHONE.sz) { PHONE.szT = 0.5; PHONE.sz = [Math.round(cv.clientWidth * 2), Math.round(cv.clientHeight * 2)]; }   // Größe selten messen (Layout)
  const [w, h] = PHONE.sz; if (!w || !h) { PHONE.sz = null; return; }
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  if ((PHONE.routeT -= dt) <= 0) { PHONE.routeT = 0.4; navUpdate(); }
  const me = player.body.pos, yaw = player.yaw, sp = Math.hypot(player.body.vel.x, player.body.vel.z);
  const zoom = lerp(2.2, 1.1, clamp((sp - 4) / 8, 0, 1)), cx = w / 2, cy = h * 0.6;
  ctx.fillStyle = '#20232b'; ctx.fillRect(0, 0, w, h);
  ctx.save(); ctx.translate(cx, cy); ctx.scale(zoom, zoom); ctx.rotate(yaw); ctx.translate(-(me.x - MAP_X0) * MAP_S, -(me.z - MAP_Z0) * MAP_S);
  ctx.drawImage(mapImg, 0, 0);
  ctx.fillStyle = 'rgba(18,22,34,0.38)'; ctx.fillRect(0, 0, mapImg.width, mapImg.height);
  const R = PHONE.route;
  if (R) {
    ctx.lineJoin = ctx.lineCap = 'round';
    const path = () => { ctx.beginPath(); R.forEach((p, k) => { const x = (p.x - MAP_X0) * MAP_S, y = (p.z - MAP_Z0) * MAP_S; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); };
    path(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 16 / zoom * 1.2; ctx.stroke();
    path(); ctx.strokeStyle = '#2f8cff'; ctx.lineWidth = 11 / zoom * 1.2; ctx.stroke();
    const G = R[R.length - 1], gx = (G.x - MAP_X0) * MAP_S, gy = (G.z - MAP_Z0) * MAP_S;
    ctx.fillStyle = '#ff3b6b'; ctx.beginPath(); ctx.arc(gx, gy, 13 / zoom, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4 / zoom; ctx.stroke();
  }
  for (const r of net.players.values()) if (r.body) { ctx.fillStyle = r.color || '#7dff6a'; ctx.beginPath(); ctx.arc((r.body.pos.x - MAP_X0) * MAP_S, (r.body.pos.z - MAP_Z0) * MAP_S, 9 / zoom, 0, 7); ctx.fill(); }
  ctx.restore();
  // eigene Position: Pfeil nach oben
  ctx.save(); ctx.translate(cx, cy); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#2f8cff'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(17, 18); ctx.lineTo(0, 8); ctx.lineTo(-17, 18); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  // Norden
  ctx.save(); ctx.translate(w - 40, 150); ctx.rotate(yaw); ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.beginPath(); ctx.arc(0, 0, 24, 0, 7); ctx.fill();
  ctx.fillStyle = '#ff5a5a'; ctx.font = '700 24px Oswald, Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('N', 0, -1); ctx.restore();
  // Anweisung oben
  const N = PHONE.nav, fmtD = d => d >= 1000 ? (d / 1000).toFixed(1).replace('.', LOCALE() === 'de-DE' ? ',' : '.') + ' km' : (Math.round(d / 10) * 10) + ' m';
  ctx.fillStyle = 'rgba(16,96,70,0.95)'; roundRect(ctx, 14, 12, w - 28, 116, 22); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  if (!N) { ctx.font = '600 30px system-ui, Arial'; ctx.fillText(L('No destination', 'Kein Ziel'), 34, 82); }
  else {
    const t = N.turn, near = !t || N.total < 25;
    drawManeuver(ctx, 70, 70, near ? 'goal' : t.dir);
    ctx.font = '800 40px system-ui, Arial'; ctx.fillText(near ? fmtD(N.total) : fmtD(t.dist), 128, 64);
    ctx.font = '500 25px system-ui, Arial';
    const line = near ? (N.high > 3 ? L('Destination – up high', 'Ziel – weiter oben') : L('Destination', 'Ziel')) : (t.dir === 'u' ? L('Turn around', 'Wenden') : (t.dir === 'r' ? L('Turn right', 'Rechts abbiegen') : L('Turn left', 'Links abbiegen')) + (t.name ? ' · ' + t.name : ''));
    fitText(ctx, line, 128, 102, w - 160);
  }
  // unten: Straße und Ziel
  ctx.fillStyle = 'rgba(0,0,0,0.62)'; roundRect(ctx, 14, h - 112, w - 28, 98, 20); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '700 27px system-ui, Arial'; fitText(ctx, N && N.street ? N.street : 'Palmera Bay', 32, h - 70, w - 64);
  ctx.fillStyle = '#9fd6ff'; ctx.font = '500 22px system-ui, Arial';
  if (N) fitText(ctx, `${N.label} · ${fmtD(N.total)} · ${Math.max(1, Math.round(N.total / 4.5 / 60))} min`, 32, h - 36, w - 64);
}
function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function fitText(ctx, t, x, y, maxW) { let s = t; while (s.length > 3 && ctx.measureText(s).width > maxW) s = s.slice(0, -2); ctx.fillText(s === t ? t : s.trimEnd() + '…', x, y); }
function drawManeuver(ctx, x, y, dir) {
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = '#fff'; ctx.fillStyle = '#fff'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (dir === 'goal') { ctx.beginPath(); ctx.arc(0, -8, 16, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-12, 4); ctx.lineTo(0, 30); ctx.lineTo(12, 4); ctx.stroke(); ctx.restore(); return; }
  const s = dir === 'l' ? -1 : 1;
  ctx.beginPath();
  if (dir === 'u') { ctx.moveTo(10, 32); ctx.lineTo(10, -8); ctx.arc(-6, -8, 16, 0, Math.PI, true); ctx.lineTo(-22, 14); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-34, 4); ctx.lineTo(-22, 20); ctx.lineTo(-10, 4); ctx.stroke(); }
  else { ctx.moveTo(-6 * s, 32); ctx.lineTo(-6 * s, -2); ctx.quadraticCurveTo(-6 * s, -14, 6 * s, -14); ctx.lineTo(20 * s, -14); ctx.stroke(); ctx.beginPath(); ctx.moveTo(10 * s, -28); ctx.lineTo(26 * s, -14); ctx.lineTo(10 * s, 0); ctx.stroke(); }
  ctx.restore();
}
