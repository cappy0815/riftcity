// ===================================================================
// Teil U: Portal-Netz – Sungate-Relais auf vielen Dächern, damit man
// mit Portalen durch die Stadt „springen“ kann.
// Jede Station: Dachaufbau mit erhöhter Platte zur Straße (von der anderen
// Straßenseite und von Nachbardächern aus zu treffen), eine Bodenplatte auf
// dem Dach zum Weiterspringen, unten an der Fassade eine Platte, und ein
// türkises Leuchtsignal oben drauf. Dazu die Aufgabe „Dach-Rallye“.
// ===================================================================
const PNET = [], PNET_REJ = [0, 0, 0, 0, 0, 0];
function buildPortalNet() {
  const special = new Set(['2,2', '2,1', '1,2', '3,1', '1,3', '3,3', '3,2']), R = mulberry32(5150), used = new Map();
  const cand = GEN_BLD.filter(b => b.h >= 6 && b.h <= 40).map(b => ({ b, i: Math.round(b.cx / 56 + 2), j: Math.round(b.cz / 56 + 2) })).filter(c => !special.has(c.i + ',' + c.j));
  cand.sort(() => R() - 0.5);
  const free = (x0, y0, z0, x1, y1, z1) => !queryBoxes(Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)).some(o => o.solid && !o.off && o.max.y > y0 && o.min.y < y1 && o.max.x > Math.min(x0, x1) && o.min.x < Math.max(x0, x1) && o.max.z > Math.min(z0, z1) && o.min.z < Math.max(z0, z1));
  const beaconGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.5, 12);
  for (const { b, i, j } of cand) {
    if (b.ghost) continue;   // freigehaltenes Grundstück (kein Haus)
    if (PNET.length >= 40 || (used.get(i + ',' + j) || 0) >= 3) continue;
    const cx = b.cx, cz = b.cz;
    const opts = b.sides.map(sd => [sd, R()]).sort((a, c) => a[1] - c[1]).map(o => o[0]);
    let ok = false;
    for (const side of opts.flatMap(sd => [sd, sd, sd, sd, sd])) {   // je Seite mehrere Versuche mit anderem Versatz
      const w = side === 'n' || side === 's' ? b.x1 - b.x0 - 2 * b.R : b.z1 - b.z0 - 2 * b.R, depth = side === 'n' || side === 's' ? b.z1 - b.z0 : b.x1 - b.x0;
      if (w < 7.5 || depth < 12) continue;
      const H = b.h, nx = side === 'e' ? 1 : side === 'w' ? -1 : 0, nz = side === 's' ? 1 : side === 'n' ? -1 : 0;
      const fx = side === 'e' ? b.x1 : side === 'w' ? b.x0 : (b.x0 + b.x1) / 2, fz = side === 's' ? b.z1 : side === 'n' ? b.z0 : (b.z0 + b.z1) / 2;
      const off = (R() - 0.5) * (w - 8), tx = nz ? off : 0, tz = nx ? off : 0;
      const sx = nx ? 2.4 : 3.4, sz = nz ? 2.4 : 3.4, hx = fx - nx * (2.8 + sx / 2) + tx, hz = fz - nz * (2.8 + sz / 2) + tz;
      const px0 = hx + nx * (sx / 2 + 0.31), pz0 = hz + nz * (sz / 2 + 0.31);
      const gx = fx + tx * 0.4 + (nz ? -3.4 : 0), gz = fz + tz * 0.4 + (nx ? -3.4 : 0);   // Fassadenplatte (andere Seite als bei den Geheimplatten)
      let dx = hx - nx * (sx / 2 + 3.2), dz = hz - nz * (sz / 2 + 3.2);                 // Bodenplatte hinter dem Aufbau, sonst daneben
      if (!free(dx - 1.6, H + 0.1, dz - 1.6, dx + 1.6, H + 2.4, dz + 1.6)) for (const sgn of [1, -1]) {
        const ex = hx + (nz ? sgn * (sx / 2 + 2.6) : -nx * 0.6), ez = hz + (nx ? sgn * (sz / 2 + 2.6) : -nz * 0.6);
        if (free(ex - 1.6, H + 0.1, ez - 1.6, ex + 1.6, H + 2.4, ez + 1.6) && Math.abs(ex - fx) > 1.8 * Math.abs(nx) + 0.01 && Math.abs(ez - fz) > 1.8 * Math.abs(nz) + 0.01) { dx = ex; dz = ez; break; }
      }
      const sees = (ox, oy, oz) => { const o = new Vector3(ox, oy, oz), t = new Vector3(px0, H + 2.9, pz0), d = t.clone().sub(o), L0 = d.length(); d.normalize(); const h = raycast(o, d, L0, { shot: true }); return !h || h.t > L0 - 0.4; };
      if (!free(hx - sx / 2 - 0.2, H + 0.2, hz - sz / 2 - 0.2, hx + sx / 2 + 0.2, H + 4.2, hz + sz / 2 + 0.2)) { PNET_REJ[0]++; continue; }
      if (nx ? !free(px0, H + 0.2, hz - 1.3, fx - nx * 0.35, H + 2.6, hz + 1.3) : !free(hx - 1.3, H + 0.2, pz0, hx + 1.3, H + 2.6, fz - nz * 0.35)) { PNET_REJ[1]++; continue; }
      if (!free(dx - 1.6, H + 0.1, dz - 1.6, dx + 1.6, H + 2.4, dz + 1.6)) { PNET_REJ[2]++; continue; }
      // Weg um den Aufbau herum zur Bodenplatte
      if (nx ? !free(hx - sx / 2 - 1, H + 0.2, hz + sz / 2 + 0.1, hx + sx / 2 + 1, H + 2.2, hz + sz / 2 + 1.4) && !free(hx - sx / 2 - 1, H + 0.2, hz - sz / 2 - 1.4, hx + sx / 2 + 1, H + 2.2, hz - sz / 2 - 0.1)
        : !free(hx + sx / 2 + 0.1, H + 0.2, hz - sz / 2 - 1, hx + sx / 2 + 1.4, H + 2.2, hz + sz / 2 + 1) && !free(hx - sx / 2 - 1.4, H + 0.2, hz - sz / 2 - 1, hx - sx / 2 - 0.1, H + 2.2, hz + sz / 2 + 1)) continue;
      if (![16, 22, 30].some(d => sees(gx + nx * d, 1.7, gz + nz * d))) { PNET_REJ[3]++; continue; }
      if (!free(gx - (nz ? 1.0 : 0), 0.35, gz - (nx ? 1.0 : 0), gx + nx * 2.4 + (nz ? 1.0 : 0), 2.2, gz + nz * 2.4 + (nx ? 1.0 : 0))) { PNET_REJ[4]++; continue; }
      if (b.shop === side && Math.abs(nx ? gz - (b.z0 + b.z1) / 2 : gx - (b.x0 + b.x1) / 2) < 6) continue;
      // bauen
      addBox(hx - sx / 2, H, hz - sz / 2, hx + sx / 2, H + 4.2, hz + sz / 2, 'plain', { col: '#eef2f4' });
      addBox(hx - sx / 2 - 0.08, H + 4.2, hz - sz / 2 - 0.08, hx + sx / 2 + 0.08, H + 4.42, hz + sz / 2 + 0.08, 'plain', { col: '#20c9c0', solid: false });
      addGeo('glow', beaconGeo, M4(hx, H + 4.67, hz), '#7ff7ee');
      // Fanggitter an der Dachkante vor der Platte (durchschießbar), damit niemand mit Schwung vom Dach fliegt
      { const [ax0, az0, ax1, az1] = nx ? [Math.min(fx - nx * 0.35, fx - nx * 0.5), hz - 3.5, Math.max(fx - nx * 0.35, fx - nx * 0.5), hz + 3.5] : [hx - 3.5, Math.min(fz - nz * 0.35, fz - nz * 0.5), hx + 3.5, Math.max(fz - nz * 0.35, fz - nz * 0.5)];
        addBox(ax0, H, az0, ax1, H + 2.5, az1, 'fence', { shoot: true });
        addBox(ax0 - 0.03, H + 2.5, az0 - 0.03, ax1 + 0.03, H + 2.58, az1 + 0.03, 'metal', { col: '#20c9c0', solid: false }); }
      const px = hx + nx * (sx / 2), pz = hz + nz * (sz / 2);
      const P1 = nx ? panel(Math.min(px, px + nx * 0.3), H + 1.6, hz - 1.4, Math.max(px, px + nx * 0.3), H + 4.05, hz + 1.4) : panel(hx - 1.4, H + 1.6, Math.min(pz, pz + nz * 0.3), hx + 1.4, H + 4.05, Math.max(pz, pz + nz * 0.3));
      const P2 = nx ? panel(Math.min(gx, gx + nx * 0.3), 0.15, gz - 0.95, Math.max(gx, gx + nx * 0.3), 2.75, gz + 0.95) : panel(gx - 0.95, 0.15, Math.min(gz, gz + nz * 0.3), gx + 0.95, 2.75, Math.max(gz, gz + nz * 0.3));
      const P3 = panel(dx - 1.45, H - 0.3, dz - 1.45, dx + 1.45, H + 0.08, dz + 1.45);
      PNET.push({ P1, P2, P3, h: H, side, n: new Vector3(nx, 0, nz), land: new Vector3(px + nx * 1.6, H, pz + nz * 1.6), street: new Vector3(gx + nx * 2.2, 0.15, gz + nz * 2.2), b });
      used.set(i + ',' + j, (used.get(i + ',' + j) || 0) + 1);
      ok = true; break;
    }
    if (ok) continue;
  }
  // Route der Dach-Rallye: vom Platz aus von Dach zu Dach, je 25–80 m weiter
  const ctr = B => B.min.clone().add(B.max).multiplyScalar(0.5);
  const visible = (a, b) => {   // vom Rand der Bodenplatte von a aus die Vorderseite der Relais-Platte von b treffen?
    const t = ctr(b.P1).addScaledVector(b.n, 0.2);
    for (const [ox, oz] of [[2.1, 0], [-2.1, 0], [0, 2.1], [0, -2.1]]) {
      const o = ctr(a.P3).add(new Vector3(ox, 1.75, oz)), d = t.clone().sub(o), L0 = d.length(); d.normalize();
      if (d.dot(b.n) > -0.15) continue;
      const h = raycast(o, d, L0 + 0.5, { shot: true });
      if (!h || h.t > L0 - 0.3) return true;
    }
    return false;
  };
  const chain = first => { const left = PNET.filter(s => s !== first), out = [first]; let cur = first;
    while (out.length < 7) { const nxt = left.filter(s => { const d = s.land.distanceTo(cur.land); return d > 18 && d < 110 && visible(cur, s); }).sort((a, c) => a.land.distanceTo(cur.land) - c.land.distanceTo(cur.land))[0]; if (!nxt) break; out.push(nxt); left.splice(left.indexOf(nxt), 1); cur = nxt; }
    return out; };
  let route = [];
  for (const s of PNET.slice().sort((a, c) => a.land.length() - c.land.length())) { const r = chain(s); if (r.length > route.length) route = r; if (route.length >= 7) break; }
  PNET.route = route;
  // Paket für den Dachkurier: auf dem Dach des zweiten Relais, Ziel drei Relais weiter
  if (route.length >= 5) {
    const S1 = route[1], S2 = route[4], c = ctr(S1.P3), side = new Vector3(-S1.n.z, 0, S1.n.x);
    let pos = null;
    for (const k of [2.6, -2.6, 3.4, -3.4]) { const q = c.clone().addScaledVector(side, k); if (free(q.x - 0.5, S1.h + 0.1, q.z - 0.5, q.x + 0.5, S1.h + 1.2, q.z + 0.5)) { pos = q; break; } }
    if (!pos) pos = S1.land.clone();
    const cr = addCrate('pnetCrate', pos.x, S1.h + 0.02, pos.z, 'pnet');
    dynamics.push(cr.box); cr.box.min.copy(cr.body.pos).sub(cr.body.half); cr.box.max.copy(cr.body.pos).add(cr.body.half);
    PNET.courier = { from: S1, to: S2, crate: cr };
    COURIER_MISSION.start = S1.street.clone(); COURIER_MISSION.cp = { pos: S1.street.clone(), yaw: 0 }; courierMarker.position.copy(COURIER_MISSION.start);
  }
  RALLY_MISSION.start = route.length ? route[0].street.clone() : new Vector3(0, 0.15, 30);
  RALLY_MISSION.cp = { pos: RALLY_MISSION.start.clone(), yaw: 0 };
  rallyMarker.position.copy(RALLY_MISSION.start);
}
// ---------- Aufgabe „Dach-Rallye“ (allein, beliebig oft) ----------
// Leuchtrahmen um die Platten, auf die im aktuellen Schritt die Portale gehören (in den Farben der eigenen Portale)
const RALLY_FRAMES = [0, 1].map(() => {
  const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.9, depthWrite: false, toneMapped: false });
  for (let k = 0; k < 12; k++) g.add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mat));
  g.userData.mat = mat; g.visible = false; scene.add(g); return g;
});
function rallyFrame(i, box) {
  const F = RALLY_FRAMES[i];
  if (!box) { F.visible = false; return; }
  const p = 0.12, t = 0.09, mn = box.min.clone().subScalar(p), mx = box.max.clone().addScalar(p), c = mn.clone().add(mx).multiplyScalar(0.5), d = mx.clone().sub(mn);
  let k = 0;
  for (const ax of [0, 1, 2]) for (const u of [-1, 1]) for (const v of [-1, 1]) {   // 12 Kanten der Box als dünne Balken
    const m = F.children[k++], o = [0, 1, 2].filter(q => q !== ax), pos = c.clone(), sc = new Vector3(t, t, t);
    pos.setComponent(o[0], c.getComponent(o[0]) + u * d.getComponent(o[0]) / 2); pos.setComponent(o[1], c.getComponent(o[1]) + v * d.getComponent(o[1]) / 2);
    sc.setComponent(ax, d.getComponent(ax) + t); m.position.copy(pos); m.scale.copy(sc);
  }
  F.userData.mat.color.copy(myPortals[i].color); F.userData.mat.opacity = 0.55 + 0.4 * Math.sin(performance.now() / 180) ** 2;
  F.visible = true;
}
const boxCtr = B => B.min.clone().add(B.max).multiplyScalar(0.5);
const RALLY_MISSION = {
  id: 'rally', repeat: true, label: 'R', color: '#20c9c0', title: ['Rooftop Rally', 'Dach-Rallye'], sub: ['Portal from roof to roof', 'Mit Portalen von Dach zu Dach'], reward: 6000,
  start: new Vector3(0, 0.15, 30), cp: { pos: new Vector3(0, 0.15, 30), yaw: 0 },
  setup() {
    mstate.k = 0;
    showHelp(L(`Rooftop rally: jump with portals from roof to roof, relay by relay (turquoise light on the roof). <em>Glowing frames</em> always show where your two portals go: frame colour = portal colour (${K('portalA')} / ${K('portalB')}). The text at the top tells you the next step.`,
      `Dach-Rallye: Mit Portalen von Dach zu Dach, Relais für Relais (türkises Licht auf dem Dach). <em>Leuchtende Rahmen</em> zeigen dir immer, wohin deine zwei Portale gehören: Rahmenfarbe = Portalfarbe (${K('portalA')} / ${K('portalB')}). Oben steht jeweils der nächste Schritt.`), 14);
  },
  cleanup() { rallyFrame(0, null); rallyFrame(1, null); },
  update() {
    const r = PNET.route, me = player.body.pos;
    if (!r || !r.length) return { fail: L('No relays found.', 'Keine Relais gefunden.') };
    const s = r[mstate.k];
    if (Math.hypot(me.x - s.land.x, me.z - s.land.z) < 3.6 && me.y > s.h + 0.5) {
      mstate.k++; sfx.coin?.(); player.checkpoint = { pos: s.land.clone().setY(s.h + 0.2), yaw: player.yaw };
      if (mstate.k >= r.length) return { done: true };
      toast(L(`Relay ${mstate.k} of ${r.length}!`, `Relais ${mstate.k} von ${r.length}!`));
    }
    const t = r[mstate.k], prev = mstate.k > 0 ? r[mstate.k - 1] : null, secs = (performance.now() - mstate.t0) / 1000;
    const head = L(`Relay <em>${mstate.k + 1}</em>/${r.length} · ${fmtTime(secs)} · `, `Relais <em>${mstate.k + 1}</em>/${r.length} · ${fmtTime(secs)} · `);
    // Steht man auf dem Dach des letzten Relais? Dann geht es von dort weiter, sonst von der Straße aus.
    const onRoof = prev && me.y > prev.h - 0.6 && Math.hypot(me.x - prev.land.x, me.z - prev.land.z) < 14;
    let A, B, text, goal;
    if (onRoof) {
      A = prev.P3; B = t.P1;
      if (!onPanel(A)) { text = L(`Shoot a portal (${K('portalA')}) onto the <em>floor panel</em> here on the roof, behind the relay box.`, `Ein Portal (${K('portalA')}) auf die <em>Bodenplatte</em> hier auf dem Dach, hinter dem Relais-Kasten.`); goal = boxCtr(A); }
      else if (!onPanel(B)) { text = L(`Now the other portal (${K('portalB')}) onto the <em>raised panel of the next relay</em> (glowing frame, turquoise light). Stand at the edge of the floor panel, from there you can see it.`, `Jetzt das andere Portal (${K('portalB')}) auf die <em>erhöhte Platte am nächsten Relais</em> (Leuchtrahmen, türkises Licht). Stell dich an den Rand der Bodenplatte, von dort siehst du sie.`); goal = boxCtr(B); }
      else { text = L('Both portals are set: <em>jump into the floor portal</em>. You come out on the next roof.', 'Beide Portale stehen: <em>Spring ins Bodenportal</em>. Du kommst auf dem nächsten Dach raus.'); goal = boxCtr(A); }
    } else {
      A = t.P2; B = t.P1;
      if (!onPanel(A)) { text = L(`Go to the house under the relay (arrow). Shoot a portal (${K('portalA')}) onto the <em>bright panel down on the facade</em>.`, `Geh zum Haus unter dem Relais (Pfeil). Ein Portal (${K('portalA')}) auf die <em>helle Platte unten an der Fassade</em>.`); goal = t.street.clone(); }
      else if (!onPanel(B)) { text = L(`Now step back across the street and shoot the other portal (${K('portalB')}) <em>up onto the raised panel</em> next to the turquoise light on the roof.`, `Jetzt ein paar Schritte zurück auf die andere Straßenseite und das andere Portal (${K('portalB')}) <em>hoch auf die erhöhte Platte</em> neben dem türkisen Licht auf dem Dach.`); goal = boxCtr(B); }
      else { text = L('Both portals are set: <em>walk into the portal on the facade</em>. You come out up on the roof.', 'Beide Portale stehen: <em>Lauf ins Portal an der Fassade</em>. Du kommst oben auf dem Dach raus.'); goal = t.street.clone(); }
    }
    rallyFrame(0, A); rallyFrame(1, B);
    return { text: head + text, goal };
  }
};
MISSIONS.push(RALLY_MISSION);
const rallyMarker = makeMarker(RALLY_MISSION.color, RALLY_MISSION.label); startMarkers[MISSIONS.length - 1] = rallyMarker;

// ---------- Aufgabe „Dachkurier“ (allein, beliebig oft, mit Zeitlimit) ----------
// Ziel auf dem Dach: grüner Ring mit Lichtsäule, von weitem zu sehen
const COURIER_GOAL = (() => {
  const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: '#3dff7a', transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false, toneMapped: false });
  const ring = new THREE.Mesh(new THREE.RingGeometry(3.4, 4.0, 48), mat); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.12; g.add(ring);
  const beamMat = new THREE.MeshBasicMaterial({ color: '#3dff7a', transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(3.7, 3.7, 40, 32, 1, true), beamMat); beam.position.y = 20; g.add(beam);
  g.visible = false; scene.add(g); return g;
})();
const COURIER_MISSION = {
  id: 'courier', repeat: true, label: 'P', color: '#ff9a3d', title: ['Rooftop Courier', 'Dachkurier'], sub: ['A parcel across the roofs', 'Ein Paket über die Dächer'], reward: 5000, time: 150,
  start: new Vector3(0, 0.15, 40), cp: { pos: new Vector3(0, 0.15, 40), yaw: 0 },
  setup() {
    const C = PNET.courier; if (C) { resetCrate(C.crate, false); netCrate(C.crate, true); COURIER_GOAL.position.copy(C.to.land).setY(C.to.h); COURIER_GOAL.visible = true; }
    mstate.roof = -1;
    showHelp(L(`Rooftop courier: the parcel waits up on the roof next to the turquoise relay. Bring it to the <em>green ring with the light beam</em> three relays further on, hopping from roof to roof with portals – you can carry the parcel through portals (${K('use')} picks it up). <em>Glowing frames</em> show where your two portals go.`,
      `Dachkurier: Das Paket wartet oben auf dem Dach neben dem türkisen Relais. Bring es zum <em>grünen Ring mit der Lichtsäule</em> drei Relais weiter, mit Portalen von Dach zu Dach – das Paket kannst du durch Portale tragen (${K('use')} hebt es auf). <em>Leuchtrahmen</em> zeigen dir, wohin deine zwei Portale gehören.`), 14);
  },
  cleanup() { COURIER_GOAL.visible = false; rallyFrame(0, null); rallyFrame(1, null); },
  update() {
    const C = PNET.courier, r = PNET.route; if (!C || !r) return { fail: L('No parcel found.', 'Kein Paket gefunden.') };
    const p = C.crate.body.pos, T = C.to, me = player.body.pos, i0 = r.indexOf(C.from), i1 = r.indexOf(C.to);
    COURIER_GOAL.children[0].material.opacity = 0.6 + 0.3 * Math.sin(performance.now() / 200) ** 2;
    if (Math.hypot(p.x - T.land.x, p.z - T.land.z) < 4.2 && p.y > T.h) return { done: true };
    // Auf welchem Relais-Dach der Strecke steht man gerade, und wo liegt das Paket?
    const roofOf = (q, dy) => { for (let k = i0; k <= i1; k++) { const s = r[k]; if (q.y > s.h - dy && q.y < s.h + 3 && Math.hypot(q.x - s.land.x, q.z - s.land.z) < 14) return k; } return -1; };
    const roof = roofOf(me, 0.6), held = player.held === C.crate, near = !held && ((me.distanceTo(p) < 7 && Math.abs(me.y - p.y) < 2) || (roof >= 0 && roofOf(p, 1.2) === roof));
    const nr = k => `${L('relay', 'Relais')} ${k - i0 + 1}/${i1 - i0 + 1}`;
    const putDown = L(`Put the parcel down for a moment (${K('use')}) – with your hands full you can't shoot portals. `, `Stell das Paket kurz ab (${K('use')}) – mit vollen Händen gehen keine Portale. `);
    let A = null, B = null, text, goal;
    // ein Sprung: Portal A auf a, Portal B auf b; dann mit dem Paket hinein
    const hop = (a, b, aTxt, bTxt, goTxt, goPos) => {
      A = a; B = b;
      if (onPanel(a) && onPanel(b)) return held ? [goTxt, goPos] : [L(`Pick up the parcel (${K('use')}) and `, `Heb das Paket auf (${K('use')}) und `) + goTxt.charAt(0).toLowerCase() + goTxt.slice(1), p.clone()];
      const pre = held ? putDown : '';
      if (!onPanel(a)) return [pre + aTxt, boxCtr(a)];
      return [pre + bTxt, boxCtr(b)];
    };
    const roofHop = k => hop(r[k].P3, r[k + 1].P1,
      L(`Portal (${K('portalA')}) onto the <em>floor panel</em> on this roof.`, `Portal (${K('portalA')}) auf die <em>Bodenplatte</em> auf diesem Dach.`),
      L(`Other portal (${K('portalB')}) onto the <em>raised panel of the next relay</em> (glowing frame).`, `Das andere Portal (${K('portalB')}) auf die <em>erhöhte Platte am nächsten Relais</em> (Leuchtrahmen).`),
      L('Jump into the floor portal with the parcel.', 'Spring mit dem Paket ins Bodenportal.'), boxCtr(r[k].P3));
    const streetHop = t => hop(t.P2, t.P1,
      L(`Portal (${K('portalA')}) onto the <em>bright panel down on the facade</em> (arrow).`, `Portal (${K('portalA')}) auf die <em>helle Platte unten an der Fassade</em> (Pfeil).`),
      L(`Step back across the street, other portal (${K('portalB')}) <em>up onto the raised panel</em> next to the turquoise light.`, `Ein paar Schritte zurück auf die andere Straßenseite, das andere Portal (${K('portalB')}) <em>hoch auf die erhöhte Platte</em> neben dem türkisen Licht.`),
      L('Walk into the portal on the facade with the parcel.', 'Lauf mit dem Paket ins Portal an der Fassade.'), t.street.clone());
    const head = L(`To the <em>green light beam</em> · `, `Zur <em>grünen Lichtsäule</em> · `);
    if (held || near) {
      if (roof === i1) { text = held ? L(`Put the parcel down inside the <em>green ring</em> (${K('use')}).`, `Stell das Paket im <em>grünen Ring</em> ab (${K('use')}).`) : L(`Pick up the parcel (${K('use')}) and put it down in the <em>green ring</em>.`, `Heb das Paket auf (${K('use')}) und stell es im <em>grünen Ring</em> ab.`); goal = T.land.clone().setY(T.h + 0.2); }
      else if (roof >= i0) { [text, goal] = roofHop(roof); text = head + nr(roof + 1) + ' · ' + text; }
      else { const k = Math.max(i0, Math.min(i1, mstate.roof >= i0 ? mstate.roof + 1 : i0)); [text, goal] = streetHop(r[k]); text = L('Back up onto the roof: ', 'Wieder rauf aufs Dach: ') + text; }
    } else {
      const k = roofOf(p, 1.2);   // Paket auf einem Dach der Strecke?
      if (k >= 0 && roof !== k) { [text, goal] = streetHop(r[k]); text = L('The parcel is up on the roof (arrow). ', 'Das Paket steht oben auf dem Dach (Pfeil). ') + text; if (!(onPanel(A) && onPanel(B))) { } else text = L('The parcel is up on the roof. Walk into the portal on the facade.', 'Das Paket steht oben auf dem Dach. Lauf ins Portal an der Fassade.'); }
      else { text = L('Go to the <em>parcel</em> (arrow).', 'Geh zum <em>Paket</em> (Pfeil).'); goal = p.clone(); }
    }
    if (roof >= 0) mstate.roof = roof;
    rallyFrame(0, A); rallyFrame(1, B);
    return { text, goal };
  }
};
MISSIONS.push(COURIER_MISSION);
const courierMarker = makeMarker(COURIER_MISSION.color, COURIER_MISSION.label); startMarkers[MISSIONS.length - 1] = courierMarker;
// ---------- Möwen über Hafen und Strand ----------
const GULLS = [];
function buildGulls() {
  const mat = new THREE.MeshStandardMaterial({ color: '#f4f4f2', roughness: 0.8, side: THREE.DoubleSide });
  const wing = new THREE.BufferGeometry(); wing.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.12, 0, 0, 0.12, 0.62, 0.03, 0], 3)); wing.computeVertexNormals();
  const body = new THREE.CapsuleGeometry(0.07, 0.3, 3, 6); body.rotateX(Math.PI / 2);
  const R = mulberry32(31);
  for (let i = 0; i < 14; i++) {
    const g = new THREE.Group(), b = new THREE.Mesh(body, mat), wl = new THREE.Mesh(wing, mat), wr = new THREE.Mesh(wing, mat);
    wr.scale.x = -1; g.add(b, wl, wr); scene.add(g);
    const harbor = i < 9;
    GULLS.push({ g, wl, wr, cx: harbor ? 10 + R() * 40 : 40 + R() * 60, cz: harbor ? 160 + R() * 30 : 130 + R() * 25, r: 8 + R() * 18, h: 9 + R() * 14, sp: (0.25 + R() * 0.25) * (R() < 0.5 ? -1 : 1), a: R() * 6.28, f: R() * 6 });
  }
}
function updateGulls(dt) {
  for (const q of GULLS) {
    q.a += q.sp * dt; q.f += dt * (q.sp > 0 ? 7 : 7.5);
    const x = q.cx + Math.cos(q.a) * q.r, z = q.cz + Math.sin(q.a) * q.r, y = q.h + Math.sin(q.a * 2) * 1.5;
    q.g.position.set(x, y, z); q.g.rotation.y = -q.a + (q.sp > 0 ? 0 : Math.PI); q.g.rotation.z = Math.sin(q.a) * 0.15 * Math.sign(q.sp);
    const flap = Math.sin(q.f) * 0.55 * (0.5 + 0.5 * Math.sin(q.f * 0.13) ** 2);
    q.wl.rotation.z = flap; q.wr.rotation.z = -flap;
  }
}
