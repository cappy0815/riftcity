// ===================================================================
// Teil E: Spieler, Spiellogik der Objekte, Aufgaben
// ===================================================================
const player = {
  body: makeBody(new Vector3(0, 1.05, 12), new Vector3(0.3, 0.9, 0.3), 'player'),
  yaw: 0, pitch: 0, crouch: false, eye: 0.7, held: null, ride: null, dead: 0, coyote: 0, jumpBuf: 0, bob: 0, landKick: 0, recoil: 0,
  checkpoint: { pos: new Vector3(0, 0.15, 12), yaw: 0 }, restartHold: 0, inJammer: false, lastFall: 0, stepT: 0
};
const state = Object.assign({ money: 0, done: [], cash: [], best: {}, items: [], char: 'f', outfits: {}, outfitChosen: false }, store.get('progress', {}));
const saveProgress = () => store.set('progress', state);
let mission = null, mstate = {}, mtimer = 0;
const K = a => `<kbd>${esc(bindLabel(a))}</kbd>`;

const fwdVec = (yaw, pitch, out = new Vector3()) => out.set(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
const eyePos = (out = new Vector3()) => out.copy(player.body.pos).setY(player.body.pos.y + player.eye + (player.ride ? 0.14 : 0));

function setCrouch(want) {
  const b = player.body;
  if (want === player.crouch) return;
  const list = queryBoxes(b.pos.x - 1, b.pos.z - 1, b.pos.x + 1, b.pos.z + 1);
  if (want) { player.crouch = true; b.half.y = 0.55; b.pos.y += b.onGround ? -0.35 : 0.35; }
  else {
    const ny = b.pos.y + (b.onGround ? 0.35 : -0.35);
    b.half.y = 0.9;
    if (freeAt(b, b.pos.x, ny, b.pos.z, list)) { b.pos.y = ny; player.crouch = false; }
    else b.half.y = 0.55;
  }
}

const _w = new Vector3(), _f = new Vector3(), _r = new Vector3();
function playerStep(dt, input) {
  const b = player.body;
  if (player.dead > 0) { b.vel.set(0, 0, 0); return; }
  const riding = !!player.ride, hs0 = Math.hypot(b.vel.x, b.vel.z);
  if (riding) scooterDrive(dt, input);
  else {
  setCrouch(input.crouch);
  _f.set(-Math.sin(player.yaw), 0, -Math.cos(player.yaw)); _r.set(Math.cos(player.yaw), 0, -Math.sin(player.yaw));
  _w.set(0, 0, 0).addScaledVector(_f, input.fwd).addScaledVector(_r, input.side);
  if (_w.lengthSq() > 1) _w.normalize();
  const speed = player.crouch ? 2.7 : input.sprint ? 8.4 : 5.3;
  const vh = new Vector3(b.vel.x, 0, b.vel.z);
  if (b.onGround) {
    const tgt = _w.clone().multiplyScalar(speed), diff = tgt.sub(vh);
    const acc = (_w.lengthSq() > 0 ? 55 : 42) * dt, l = diff.length();
    if (l > acc) diff.multiplyScalar(acc / l);
    b.vel.x += diff.x; b.vel.z += diff.z;
    player.coyote = 0.12;
  } else {
    player.coyote -= dt;
    if (_w.lengthSq() > 0) {
      const cur = vh.dot(_w), add = speed - cur;
      if (add > 0) { const a = Math.min(add, 30 * dt); b.vel.x += _w.x * a; b.vel.z += _w.z * a; }
    }
  }
  if (input.jump) player.jumpBuf = 0.14; else player.jumpBuf -= dt;
  if (player.jumpBuf > 0 && player.coyote > 0) { b.vel.y = 7.6; player.jumpBuf = 0; player.coyote = 0; b.onGround = false; sfx.jump(); }
  }
  b.vel.y = Math.max(b.vel.y - GRAV * dt, -60);
  portalFunnel(b, dt);
  const before = b.vel.y, wasG = b.onGround;
  const tele = stepBody(b, dt);
  if (b.onGround && !wasG && before < -9) { player.landKick = Math.min(0.25, -before / 80); sfx.land(Math.min(1, -before / 30)); }
  if (tele) onPlayerTeleport(tele);
  if (riding && player.ride) scooterAfterStep(hs0, wasG);
  // Fahrende Autos schubsen
  for (const c of traffic) {
    if (!overlap(b.pos, b.half, c.box)) continue;
    const f = new Vector3(Math.cos(c.yaw), 0, -Math.sin(c.yaw)), side = new Vector3(-f.z, 0, f.x);
    const rel = b.pos.clone().sub(c.mesh.position); const s = Math.sign(rel.dot(side)) || 1;
    b.vel.copy(f.multiplyScalar(c.speed * 1.1)).addScaledVector(side, s * 6); b.vel.y = 6;
    b.pos.addScaledVector(side, s * 0.3); b.onGround = false;
    if (player.ride) dismountScooter('thrown');
    if (c.honk <= 0) { sfx.honk(c.mesh.position); c.honk = 2; toast(L('Honk! Watch out for the cars.', 'Hup! Pass auf die Autos auf.')); }
  }
}
function onPlayerTeleport(t) {
  const q = t.q;
  const f = fwdVec(player.yaw, player.pitch).applyQuaternion(q);
  const r = new Vector3(Math.cos(player.yaw), 0, -Math.sin(player.yaw)).applyQuaternion(q);
  player.pitch = clamp(Math.asin(clamp(f.y, -1, 1)), -1.5, t.to.n.y > 0.7 ? 0.5 : 1.5);
  player.yaw = Math.abs(r.y) < 0.9 ? Math.atan2(-r.z, r.x) : Math.atan2(-f.x, -f.z);
  scooterTeleport(q);
  sfx.whoosh(); burst(player.body.pos, t.to.color, 10, 3, 0.4); npcSeeTeleport(player.body.pos.clone(), player.body.vel.length());
  const h = player.held;
  if (h) {
    if (h.through && h.through.to === t.to) h.through = null;
    else { teleportBody(h.body, t.from, t.to); h.through = null; }
  }
}

// Kisten tragen
const _tgt = new Vector3();
function heldTarget(out) { eyePos(out).addScaledVector(fwdVec(player.yaw, player.pitch, _f), 1.75); out.y -= 0.15; return out; }
function updateHeld(dt) {
  const c = player.held; if (!c) return;
  heldTarget(_tgt);
  if (c.through) { c.through.t -= dt; if (c.through.t <= 0) { dropCrate(); return; } _tgt.applyMatrix4(portalMatrix(c.through.from, c.through.to, _pm2)); }
  const d = _tgt.clone().sub(c.body.pos);
  if (d.length() > 3.2) { c.farT = (c.farT || 0) + dt; if (c.farT > 0.4 || d.length() > 8) { dropCrate(); return; } } else c.farT = 0;
  c.body.vel.copy(d.multiplyScalar(14)); if (c.body.vel.length() > 22) c.body.vel.setLength(22);
  const tele = stepBody(c.body, dt);
  if (tele) c.through = { from: tele.from, to: tele.to, t: 0.7 };
}
const _pm2 = new Matrix4();
function pickCrate(c) {
  if (c.remoteHeld && c.owner && c.owner !== net.id) { toast(L('Someone else is carrying that crate.', 'Die Kiste trägt gerade jemand anderes.')); return; }
  player.held = c; c.held = true; c.through = null; c.owner = net.id || 0; c.remoteHeld = false; sfx.pick(); netClaim(c);
}
function dropCrate(throwIt = false) {
  const c = player.held; if (!c) return;
  c.held = false; player.held = null; c.through = null;
  c.body.vel.multiplyScalar(0.4);
  if (throwIt) { c.body.vel.copy(fwdVec(player.yaw, player.pitch)).multiplyScalar(11).add(player.body.vel); sfx.throw(); }
  c.settled = 0;
}
function resetCrate(c, fx = true) {
  if (player.held === c) dropCrate();
  if (fx) burst(c.body.pos, '#6aa6ff', 14, 3, 0.5);
  c.body.pos.copy(c.spawn); c.body.vel.set(0, 0, 0); c.held = false; c.owner = 0; c.remoteHeld = false; c.settled = 0;
  if (fx) burst(c.body.pos, '#ffffff', 10, 2, 0.4);
}

// Was liegt unterm Fadenkreuz?
function lookTarget() {
  const o = eyePos(), d = fwdVec(player.yaw, player.pitch);
  let best = null;
  for (const c of crates) {
    if (c.held) continue;
    const r = rayBox(o, d, { min: c.body.pos.clone().sub(c.body.half), max: c.body.pos.clone().add(c.body.half) }, 2.8);
    if (r && (!best || r.t < best.t)) best = { t: r.t, kind: 'crate', obj: c };
  }
  for (const s of switches) {
    if (!s.enabled || (player.ride && s.scooter)) continue;
    const v = s.pos.clone().sub(o), t = v.dot(d);
    if (t > 0 && t < 2.8 && v.addScaledVector(d, -t).length() < 0.6 && (!best || t < best.t)) best = { t, kind: 'switch', obj: s };
  }
  if (best) { const w = raycast(o, d, best.t, { skip: b => b.crate || b.tag === 'car' || b.tag === 'switch' || b.tag === 'home' }); if (w && w.t < best.t - 0.05) best = null; }
  return best;
}
function useAction() {
  if (player.ride) { dismountScooter(); return; }
  if (FUN.fish.on) { fishUse(); return; }
  if (player.held) { dropCrate(); return; }
  const t = lookTarget(); if (!t) { talkToNPC(); return; }
  if (t.kind === 'crate') pickCrate(t.obj);
  else if (t.kind === 'switch') { t.obj.onUse(); t.obj.btnMat.emissive.set('#40ff60'); setTimeout(() => t.obj.btnMat.emissive.set('#ffb000'), 600); }
}

// Portal schießen
function firePortal(slot) {
  if (player.dead > 0) return;
  if (player.held) { if (slot === 0) dropCrate(true); return; }
  const o = eyePos(); let d = fwdVec(player.yaw, player.pitch);
  if (settings.third) {
    const cd = new Vector3(); camera.getWorldDirection(cd);
    const h = raycast(camera.position, cd, 300, { shot: true, skip: b => b.crate });
    const aim = h ? h.point : camera.position.clone().addScaledVector(cd, 300);
    d = aim.sub(o).normalize();
  }
  const p = myPortals[slot];
  const res = placePortal(p, o, d);
  player.recoil = 1; viewGlow(slot);
  if (viewHand) viewHand.rotation.x = 0.12;
  const tip = viewTip();
  if (res.ok) {
    showTracer(tip, res.point, p.color); burst(res.point.clone().addScaledVector(res.normal, 0.1), p.color, 22, 5, 0.5); sfx.portal(slot, res.point); netPortals(); npcSeePortal(res.point); sunnyEvent('hello');
  } else {
    sfx.fizzle();
    if (res.point) { showTracer(tip, res.point, p.color); burst(res.point.clone().addScaledVector(res.normal, 0.05), p.color, 10, 2.5, 0.35, 0.25); }
    if (res.why === 'fläche' && !state.warnedSurface) { state.warnedSurface = true; toast(L('Portals only stick to the bright portal panels.', 'Portale halten nur auf den hellen Portal-Platten.')); }
  }
}
function closeMyPortals(msg) {
  if (!myPortals[0].placed && !myPortals[1].placed) return;
  for (const p of myPortals) if (p.placed) { burst(p.pos, p.color, 16, 3, 0.4); p.close(); }
  sfx.fizzle(); netPortals(); if (msg) toast(msg);
}

// Tod & Wiederbelebung
function killPlayer(msg) {
  if (player.dead > 0) return;
  player.dead = 1.0; dropCrate(); sfx.hurt(); $('fade').style.opacity = 1; $('hurt').style.boxShadow = 'inset 0 0 160px 60px rgba(255,30,30,.7)';
  if (msg) showBanner(msg, '', 1.4, true);
}
function respawn(cp = player.checkpoint) {
  const b = player.body; b.pos.copy(cp.pos).setY(cp.pos.y + 0.9 + 0.01); b.vel.set(0, 0, 0); b.half.y = 0.9; player.crouch = false;
  player.yaw = cp.yaw; player.pitch = 0;
}

// ---------- Objekte aktualisieren ----------
function bodiesForButtons() {
  const list = [player.body];
  for (const c of crates) list.push(c.body);
  for (const r of net.players.values()) if (r.body) list.push(r.body);
  return list;
}
const _bb = { min: new Vector3(), max: new Vector3() };
function updateEntities(dt, T) {
  const bodies = bodiesForButtons();
  for (const bt of buttons) {
    _bb.min.set(bt.pos.x - 0.8, bt.pos.y, bt.pos.z - 0.8); _bb.max.set(bt.pos.x + 0.8, bt.pos.y + 0.7, bt.pos.z + 0.8);
    bt.pressed = bodies.some(b => overlap(b.pos, b.half, _bb));
    if (bt.pressed !== bt.was) {
      bt.was = bt.pressed; bt.plate.position.y = bt.pressed ? 0.12 : 0.18;
      bt.plateMat.color.set(bt.pressed ? '#2fd14f' : '#d9312f'); bt.plateMat.emissive.set(bt.pressed ? '#20ff40' : '#ff2a1f');
      if (player.body.pos.distanceTo(bt.pos) < 40) sfx.button(bt.pressed, bt.pos);
    }
  }
  for (const d of doors) {
    if (d.timer > 0) d.timer -= dt;
    const want = (d.cond ? d.cond() : false) || d.timer > 0 || d.forceOpen ? 1 : 0;
    let next = d.open + clamp(want - d.open, -d.speed * dt, d.speed * dt);
    const nb = doorBox(d, next);
    if (next < d.open && bodies.some(b => overlap(b.pos, b.half, nb))) next = d.open;
    if (next !== d.open && player.body.pos.distanceTo(d.mesh.position) < 35) { d.sndT -= dt; if (d.sndT <= 0) { sfx.door(d.mesh.position); d.sndT = 2.6; } }
    else if (next === d.open) d.sndT = 0;
    d.open = next; const fb = doorBox(d, d.open); d.box.min.copy(fb.min); d.box.max.copy(fb.max);
    if (d.fizzle && d.open < 0.7) for (const p of myPortals) if (p.placed && p.host === d.fizzle) { burst(p.pos, p.color, 16, 3, 0.4); p.close(); sfx.fizzle(); netPortals(); toast(L('The shutter closed your portal.', 'Das Schott hat dein Portal geschlossen.')); }
    d.box.off = d.box.max.y - d.box.min.y < 0.02;
    const s = d.box.max.clone().sub(d.box.min);
    d.mesh.position.copy(d.box.min).add(s.clone().multiplyScalar(0.5));
    d.mesh.scale.set(1, Math.max(0.001, s.y / d.size.y), 1);
  }
  for (const l of lasers) {
    l.group.visible = l.active;
    if (!l.active || player.dead > 0) continue;
    const b = player.body, mn = b.pos.clone().sub(b.half), mx = b.pos.clone().add(b.half);
    for (const [A, B] of l.segs) { const d = B.clone().sub(A), len = d.length(); d.divideScalar(len); const r = rayBox(A, d, { min: mn, max: mx }, len); const inside = A.x > mn.x && A.x < mx.x && A.y > mn.y && A.y < mx.y && A.z > mn.z && A.z < mx.z; if (r || inside) { killPlayer(L('ZAPPED', 'GEGRILLT')); break; } }
  }
  for (const j of jammers) {
    j.mesh.material.uniforms.t.value = T;
    const inside = overlap(player.body.pos, player.body.half, j.box);
    if (inside && !j.inside) { closeMyPortals(L('Jammer field: your portals were closed.', 'Störfeld: Deine Portale wurden geschlossen.')); sfx.zap(); }
    j.inside = inside;
    for (const c of crates) if ((!c.owner || c.owner === net.id) && overlap(c.body.pos, c.body.half, j.box)) { resetCrate(c); sfx.zap(); toast(L('The jammer field destroyed the crate. It is back at the start.', 'Das Störfeld hat die Kiste zerlegt. Sie ist zurück am Start.')); netCrate(c, true); }
  }
  for (const p of packages) {
    if (p.taken) continue;
    p.mesh.rotation.y += dt * 1.5; p.mesh.position.y = p.pos.y + Math.sin(T * 2 + p.pos.z) * 0.1;
    if (player.dead <= 0 && player.body.pos.distanceTo(p.pos) < 1.5) { p.taken = true; p.mesh.visible = false; burst(p.pos, '#ff4fd8', 24, 4, 0.7); sfx.cash(); unlockItem(p.item); }
  }
  for (const p of pickups) {
    if (p.taken) continue;
    p.mesh.rotation.y += dt * 2; p.mesh.position.y = p.pos.y + Math.sin(T * 2.5 + p.pos.x) * 0.12;
    if (player.dead <= 0 && player.body.pos.distanceTo(p.pos) < 1.4) collectCash(p);
  }
  for (const m of markerMats) m.uniforms.t.value = T;
  // Wasser & Absturz
  const b = player.body;
  if (player.dead <= 0 && (b.pos.y < WATER_Y - 0.6 || b.pos.y < -30)) { sfx.splash(); const lemo = b.pos.x > 1200; killPlayer(lemo ? L('LEMONADE BATH!', 'LIMONADENBAD!') : b.pos.y > -10 ? L('SPLASH!', 'AB INS WASSER') : ''); if (lemo && !TC.bathSaid) { TC.bathSaid = true; setTimeout(() => sunnySay(SUNNY_TEST.bath[0], { force: true }), 1600); } }
  for (const c of crates) if (c.body.pos.y < WATER_Y - 1 && (!c.owner || c.owner === net.id)) { resetCrate(c); netCrate(c, true); }
}
function doorBox(d, open) {
  const min = d.cmin.clone(), max = d.cmax.clone();
  if (d.slide) { min.addScaledVector(d.slide, open); max.addScaledVector(d.slide, open); }
  else min.y = d.cmin.y + d.travel * open;
  return { min, max };
}
function unlockItem(item, delay = 0) {
  if (state.items.includes(item)) return;
  state.items.push(item); saveProgress();
  setTimeout(() => sfx.item(), delay);
  setTimeout(() => { showHelp(L(`New in your wardrobe: <b>${esc(itemName(item))}</b>. Try it on at the boutique on the plaza or in the pause menu.`, `Neu im Kleiderschrank: <b>${esc(itemName(item))}</b>. Anprobieren in der Boutique am Platz oder im Pause-Menü.`), 8); toast(L('Unlocked: ', 'Freigeschaltet: ') + (itemName(item))); }, delay);
}
function collectCash(p) {
  p.taken = true; p.mesh.visible = false; burst(p.pos, '#7dff6a', 20, 4, 0.6); sfx.cash();
  if (!state.cash.includes(p.id)) { state.cash.push(p.id); addMoney(p.value); if (state.cash.length >= 12) unlockItem('launcher:carbon', 1500); toast(L(`Cash bundle ${state.cash.length}/${pickups.filter(x => x.id.startsWith('cash')).length} found`, `Geldbündel ${state.cash.length}/${pickups.filter(x => x.id.startsWith('cash')).length} gefunden`)); saveProgress(); }
}
let moneyShown = state.money;
function addMoney(v) { state.money += v; saveProgress(); netProgress(); }

// Kisten-Physik
function updateCrates(dt) {
  for (const c of crates) {
    c.box.min.copy(c.body.pos).sub(c.body.half); c.box.max.copy(c.body.pos).add(c.body.half);
    if (c.held) continue;
    if (c.owner && c.owner !== net.id && c.remote) {          // von anderem Spieler gesteuert
      c.body.pos.lerp(c.remote.p, Math.min(1, dt * 12)); c.body.vel.copy(c.remote.v); continue;
    }
    if (c.body.onGround && c.body.vel.lengthSq() < 0.01) { c.settled += dt; if (c.settled > 0.5) { c.body.vel.set(0, 0, 0); continue; } }
    else c.settled = 0;
    c.body.vel.y = Math.max(c.body.vel.y - GRAV * dt, -60);
    if (c.body.onGround) { c.body.vel.x *= Math.max(0, 1 - 8 * dt); c.body.vel.z *= Math.max(0, 1 - 8 * dt); }
    portalFunnel(c.body, dt);
    const was = c.body.vel.y;
    const t = stepBody(c.body, dt);
    if (t) { burst(c.body.pos, t.to.color, 8, 2, 0.3); sfx.whoosh(0.5); }
    if (c.body.onGround && was < -5) sfx.thud(c.body.pos, Math.min(1, -was / 18));
  }
}
function syncCrateMeshes() {
  for (const c of crates) { c.mesh.position.copy(c.body.pos); }
}

// Verkehr
let sharedOffset = 0;
const sharedTime = () => performance.now() / 1000 + sharedOffset;
// Fahrzeuge folgen ihrer Runde: Abstand zum Vordermann, Kurventempo, rote Ampeln, Fußgänger auf der Fahrbahn
function stepTraffic(dt, T, peds, honk) {
  for (const c of traffic) {
    const fx = Math.cos(c.yaw), fz = -Math.sin(c.yaw);
    let dStop = 1e9, blockedByCar = false;
    for (const o of traffic) {
      if (o === c) continue;
      const dx = o.x - c.x, dz = o.z - c.z; if (dx * dx + dz * dz > 900) continue;
      const ahead = dx * fx + dz * fz; if (ahead <= 0.5) continue;
      if (Math.abs(dx * fz - dz * fx) > 1.7) continue;
      if (c.wait > 5 && Math.cos(o.yaw - c.yaw) < 0.5) continue;   // Querverkehr: nicht ewig blockieren
      const g = ahead - (c.len + o.len) - 1.8; if (g < dStop) { dStop = g; blockedByCar = true; }
    }
    for (const p of peds) {
      const dx = p.x - c.x, dz = p.z - c.z, ahead = dx * fx + dz * fz;
      if (ahead < 0 || ahead > 16 || Math.abs(dx * fz - dz * fx) > 1.6 || p.y > 3) continue;
      dStop = Math.min(dStop, ahead - c.len * 0.5 - 1.6);
      if (honk && c.honk <= 0 && ahead < 11) { sfx.honk(c.mesh.position); c.honk = 3.5; }
    }
    // Ampel vor dem Wagen
    for (const st of c.path.stops) {
      let ds = st.s - c.s; ds = ((ds % c.path.L) + c.path.L) % c.path.L;
      if (ds > 45) continue;
      const l = lightState(st.ax, T);
      if (l === 'r' || (l === 'y' && ds > c.v * c.v / 8 + 1)) dStop = Math.min(dStop, ds - c.len + 1);
      break;
    }
    // Kurventempo aus der Richtungsänderung voraus
    const yA = samplePath(c.path, c.s + 6)[2], yB = samplePath(c.path, c.s)[2]; let dy = Math.abs(Math.atan2(Math.sin(yA - yB), Math.cos(yA - yB)));
    const vCurve = dy > 0.05 ? Math.sqrt(3.2 / (dy / 6)) : 99;
    const vT = Math.min(c.vmax, vCurve, Math.sqrt(2 * 4.5 * Math.max(0, dStop)));
    c.v = c.v < vT ? Math.min(vT, c.v + 2.6 * dt) : Math.max(vT, c.v - 8 * dt);
    if (dStop < 0.2) c.v = 0;
    c.wait = c.v < 0.3 ? (blockedByCar ? c.wait + dt : 0) : 0;
    c.s = (c.s + c.v * dt) % c.path.L;
    const [x, z, yaw] = samplePath(c.path, c.s), yawA = samplePath(c.path, c.s + 2.6)[2];
    let d = yawA - yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
    c.steer = lerp(c.steer, clamp(d * 1.6, -0.55, 0.55), Math.min(1, dt * 8));
    c.x = x; c.z = z; c.yaw = yaw; c.speed = c.v; c.spin -= c.v * dt / (VEH[c.kind] || VEH.sedan).R;
    c.honk -= dt;
  }
}
function placeTrafficBoxes() {
  for (const c of traffic) {
    c.mesh.position.set(c.x, 0, c.z);
    const S = VEH[c.kind] || VEH.sedan, cs = Math.abs(Math.cos(c.yaw)), sn = Math.abs(Math.sin(c.yaw)), hx = S.L * cs + S.W * sn, hz = S.L * sn + S.W * cs;
    c.box.min.set(c.x - hx, 0, c.z - hz); c.box.max.set(c.x + hx, prof(S.top, 0) * 0.92, c.z + hz);
  }
}
let trafficWarm = false;
function updateTraffic(dt) {
  const T = sharedTime();
  updateSignals(T);
  const off = !!(window.RIFT && window.RIFT.noTraffic);
  for (const G of Object.values(TRAFFIC_GFX)) for (const im of [...G.body, ...G.wheels, ...G.wheelsLo]) im.visible = !off;
  if (off) { for (const c of traffic) { c.mesh.visible = false; c.box.min.set(0, -200, 0); c.box.max.set(0.1, -199, 0.1); } return; }
  if (!trafficWarm) { trafficWarm = true; for (let k = 0; k < 300; k++) stepTraffic(0.1, T - 30 + k * 0.1, [], false); }
  const peds = [player.body.pos]; for (const r of net.players.values()) if (r.body) peds.push(r.body.pos);
  const n = Math.min(4, Math.ceil(dt / 0.034));
  for (let k = 0; k < n; k++) stepTraffic(Math.min(dt, 0.1) / n, T, peds, k === 0);
  placeTrafficBoxes();
}

// ---------- Aufgaben ----------
function onPanel(panelBox) { return myPortals.some(p => p.placed && p.host === panelBox); }
const MISSIONS = [
  {
    id: 'hotel', item: 'head:cap', title: ['First Rift', 'Erster Riss'], sub: ['Hotel Palmera', 'Hotel Palmera'], reward: 2000,
    start: new Vector3(-21.5, 0.15, -36), cp: { pos: new Vector3(-21.5, 0.15, -35), yaw: Math.PI / 2 },
    goal: new Vector3(-4, 12, -51),
    setup() { },
    update() {
      const b = player.body;
      if (b.pos.y > 11 && b.pos.z < -47) return { text: L('Perfect! Grab the <em>suitcase</em> on the roof.', 'Perfekt! Schnapp dir den <em>Koffer</em> auf dem Dach.'), goal: this.goal, reach: this.goal };
      const a = onPanel(AREA.hotelDoorPanel), r = onPanel(AREA.hotelRoofPanel);
      if (a && r) return { text: L('Both portals are open. Walk through the portal at the hotel entrance!', 'Beide Portale stehen. Lauf durch das Portal am Hoteleingang!'), goal: this.goal };
      return { text: L(`Shoot one portal onto the <em>bright panel</em> next to the hotel entrance (${K('portalA')} or ${K('portalB')}), the other onto the panel on the <em>penthouse up on the roof</em>.`, `Ein Portal auf die <em>helle Platte</em> neben dem Hoteleingang (${K('portalA')} oder ${K('portalB')}), das andere auf die Platte am <em>Penthouse oben auf dem Dach</em>.`), goal: AREA.hotelDoorPanel.max.clone().setX(9) };
    }
  },
  {
    id: 'express', item: 'look:sport', title: ['Express Delivery', 'Express-Lieferung'], sub: ['A crate for the hotel roof', 'Kiste aufs Hoteldach'], reward: 3000, time: 130,
    start: new Vector3(35.5, 0.15, -14), cp: { pos: new Vector3(35.5, 0.15, -13), yaw: Math.PI / 2 },
    setup() { resetCrate(AREA.expressCrate, false); netCrate(AREA.expressCrate, true); },
    update() {
      const c = AREA.expressCrate, btn = AREA.expressBtn;
      _bb.min.set(btn.pos.x - 0.8, btn.pos.y, btn.pos.z - 0.8); _bb.max.set(btn.pos.x + 0.8, btn.pos.y + 0.7, btn.pos.z + 0.8);
      if (overlap(c.body.pos, c.body.half, _bb)) return { done: true };
      if (c.body.pos.y > 11) return { text: L(`Almost there! Put the crate on the <em>switch</em> on the roof. (${K('use')} pick up/put down)`, `Fast da! Stell die Kiste auf den <em>Schalter</em> auf dem Dach. (${K('use')} aufheben/ablegen)`), goal: btn.pos };
      if (player.held === c) return { text: L('Carry the crate up through your portal at the hotel. The crate can go first!', 'Trag die Kiste durch dein Portal am Hotel nach oben. Die Kiste darf voraus!'), goal: AREA.hotelDoorPanel.max.clone().setX(9) };
      return { text: L(`Pick up the <em>crate</em> next to the fountain with ${K('use')} and take it to the switch on the hotel roof.`, `Heb die <em>Kiste</em> neben dem Brunnen mit ${K('use')} auf und bring sie aufs Hoteldach auf den Schalter.`), goal: c.body.pos };
    }
  },
  {
    id: 'site', item: 'look:bau', title: ['The Construction Site', 'Die Baustelle'], sub: ['Grab the payroll', 'Lohnkasse holen'], reward: 5000,
    start: new Vector3(-31, 0.15, -3.5), cp: { pos: new Vector3(-34.6, 0.15, -1), yaw: Math.PI / 2 },
    goal: new Vector3(-50, 0.15, 15),
    setup() { resetCrate(AREA.siteCrate, false); netCrate(AREA.siteCrate, true); AREA.siteGate.timer = 0; },
    update() {
      const b = player.body, c = AREA.siteCrate;
      const inside = b.pos.x < -36 && b.pos.x > -76 && Math.abs(b.pos.z) < 20;
      if (AREA.siteButton.pressed && AREA.siteDoor.open > 0.5) return { text: L('The roller door is open: grab the <em>payroll box</em> from the garage!', 'Das Rolltor ist offen: Hol dir die <em>Lohnkasse</em> aus der Garage!'), goal: this.goal, reach: this.goal };
      if (!inside && player.held !== c) return { text: L('Get onto the site: one portal on the bright panel by the <em>site sign</em>, the other through the fence onto the <em>site container</em>. You can shoot through wire fences.', 'Komm auf die Baustelle: ein Portal auf die helle Platte am <em>Bauschild</em>, das andere durch den Zaun auf den <em>Baucontainer</em>. Durch Gitter kannst du schießen.'), goal: new Vector3(-34, 0.15, 10) };
      if (c.body.pos.y > 4.5 && player.held !== c) return { text: L('The <em>crate</em> is up on the concrete platform. Put a portal on the bright wall up there.', 'Die <em>Kiste</em> steht oben auf der Betonplattform. Setz ein Portal auf die helle Wand dort oben.'), goal: c.body.pos };
      return { text: L('Put the crate on the <em>red switch</em> in front of the garage.', 'Stell die Kiste auf den <em>roten Schalter</em> vor der Garage.'), goal: AREA.siteButton.pos };
    }
  },
  {
    id: 'harbor', item: 'look:pilot', title: ['Harbor Jump', 'Hafensprung'], sub: ['Fly to the pier', 'Ab auf den Pier'], reward: 7500,
    start: new Vector3(-16, 0.15, 146.6), cp: { pos: new Vector3(-14, 0.15, 147.2), yaw: Math.PI },
    goal: new Vector3(2, 1.0, 188),
    setup() { },
    update() {
      const b = player.body;
      if (b.pos.z > 174 && b.pos.y > 0.8) return { text: L('Landed! Run to the <em>container yard</em>.', 'Gelandet! Lauf zum <em>Containerlager</em>.'), goal: this.goal, reach: this.goal };
      if (!onPanel(AREA.harborWallPanel)) return { text: L('Go to the waterfront and shoot a portal <em>high up</em> onto the bright quay wall of the harbor office.', 'Geh ans Ufer und schieß ein Portal <em>hoch oben</em> auf die helle Kaimauer des Hafenbüros.'), goal: new Vector3(0, 0.15, 164) };
      if (!onPanel(AREA.harborFloorPanel)) return { text: L('Climb the yellow scaffold and put the other portal on the <em>floor panel</em> below the diving board.', 'Steig auf das gelbe Gerüst und setz das andere Portal auf die <em>Bodenplatte</em> unter dem Sprungbrett.'), goal: AREA.scaffoldTop };
      return { text: L('Jump off the <em>diving board</em> into the floor portal. Height turns into speed!', 'Spring vom <em>Sprungbrett</em> ins Bodenportal. Fallhöhe wird zu Tempo!'), goal: AREA.scaffoldTop };
    },
    after() { mstate.pierHint = false; setTimeout(() => showHelp(L(`Now find your own way back: zoom with the mouse wheel and look for a portal panel on the waterfront. There is one on the pier, too.`, `Jetzt finde selbst zurück: Zoom mit dem Mausrad und such eine Portalplatte am Ufer. Auf dem Pier gibt es auch eine.`), 10), 4500); }
  },
  {
    id: 'bank', item: 'look:business', title: ['The Vault', 'Der Tresor'], sub: ['Bank of Palmera', 'Bank of Palmera'], reward: 15000,
    start: new Vector3(56, 0.15, -34.6), cp: { pos: new Vector3(56, 0.16, -41), yaw: 0 },
    setup() {
      resetCrate(AREA.bankCrateA, false); resetCrate(AREA.bankCrateB, false); netCrate(AREA.bankCrateA, true); netCrate(AREA.bankCrateB, true);
      AREA.laser.active = true; AREA.loot.taken = false; AREA.loot.mesh.visible = true; mstate.alarm = false;
    },
    update(dt) {
      const loot = AREA.loot;
      if (mstate.alarm) {
        mtimer -= dt;
        if (mtimer <= 0) return { fail: L('The police were faster.', 'Die Polizei war schneller.') };
        if (player.body.pos.distanceTo(AREA.getaway) < 2.2) return { done: true };
        return { text: L('<em>Alarm!</em> Get to the <em>getaway car</em> in front of the bank!', '<em>Alarm!</em> Ab zum <em>Fluchtwagen</em> vor der Bank!'), goal: AREA.getaway, timer: mtimer };
      }
      if (!AREA.laser.active && player.body.pos.distanceTo(loot.pos) < 1.6) {
        loot.taken = true; loot.mesh.visible = false; mstate.alarm = true; mtimer = 60; sfx.cash(); alarmOn(true); showBanner('ALARM!', L('Get to the getaway car', 'Ab zum Fluchtwagen'), 2, true);
      }
      if (AREA.vaultDoor.open < 0.9 && !(player.body.pos.z < -64.5)) {
        const n = (AREA.btnA.pressed ? 1 : 0) + (AREA.btnB.pressed ? 1 : 0);
        return { text: L(`Bring both crates into the anteroom via portals and put them on the switches (${n}/2). Crates can't pass the <em>jammer field</em>, and it closes your portals.`, `Bring beide Kisten über Portale in den Vorraum und stell sie auf die Schalter (${n}/2). Kisten kommen nicht durchs <em>Störfeld</em>, und es schließt deine Portale.`), goal: player.body.pos.z > -52 ? AREA.bankCrateA.body.pos : AREA.btnA.pos };
      }
      if (AREA.laser.active) return { text: L('The vault is open. Turn off the <em>lasers</em> at the switch box on the gallery.', 'Der Tresor ist offen. Schalte die <em>Laser</em> über den Schaltkasten auf der Empore ab.'), goal: AREA.laserSwitch.pos };
      return { text: L('Lasers off! Grab the <em>loot</em>.', 'Laser aus! Schnapp dir die <em>Beute</em>.'), goal: loot.pos };
    },
    cleanup() { alarmOn(false); }
  },
  {
    id: 'coop', item: 'head:phones', coop: true, label: L('C', 'K'), color: '#ff4fd8', title: ['Off Air', 'Sendeschluss'], sub: ['Co-op: take over RIFT FM', 'Koop: RIFT FM übernehmen'], reward: 10000,
    start: new Vector3(35.2, 0.15, 10), cp: { pos: new Vector3(35.2, 0.15, 12.5), yaw: -Math.PI / 2 },
    setup() { mstate.hold = 0; AREA.onAir.material.opacity = 0.18; showHelp(L('Co-op mission: your teammate should also start it at the marker to get the reward too.', 'Koop-Aufgabe: Dein Mitspieler sollte die Aufgabe ebenfalls an der Markierung starten, damit er auch die Belohnung bekommt.'), 9); },
    update(dt) {
      if (!net.connected || net.players.size === 0) return { fail: L('Your teammate is gone.', 'Dein Mitspieler ist nicht mehr da.') };
      const me = player.body.pos, others = [...net.players.values()].map(r => r.body.pos);
      const onDeck = p => p.x > 66 && p.x < 76.5 && Math.abs(p.z) < 8 && p.y > 5.4;
      const meDeck = onDeck(me), otherDeck = others.some(onDeck);
      if (AREA.K4.pressed && AREA.K5.pressed) {
        mstate.hold += dt;
        if (mstate.hold >= 3) return { done: true };
        return { text: L(`Hold the switches! Broadcast starts in <em>${Math.ceil(3 - mstate.hold)}</em> …`, `Haltet die Schalter! Sendung startet in <em>${Math.ceil(3 - mstate.hold)}</em> …`), goal: AREA.K5.pos };
      }
      mstate.hold = 0;
      if (meDeck && otherDeck) return { text: L('You are both up top! Stand on the two switches on the platform <em>at the same time</em> and hold for three seconds.', 'Ihr seid beide oben! Stellt euch <em>gleichzeitig</em> auf die zwei Schalter auf der Plattform und haltet drei Sekunden.'), goal: AREA.K4.pressed ? AREA.K5.pos : AREA.K4.pos };
      if (meDeck) return { text: L('You are up top. Stand on one of the <em>switches on the platform</em>: that opens the shutter, and your teammate can follow with their own portals.', 'Du bist oben. Stell dich auf einen der <em>Schalter auf der Plattform</em>: Dann öffnet sich das Schott, und dein Mitspieler kommt mit eigenen Portalen nach.'), goal: AREA.K4.pos };
      if (me.x > 52.5 && me.x < 76.5 && Math.abs(me.z) < 19.5) {
        if (otherDeck) return { text: L('Your teammate is holding the shutter open up top. Put your portals on the panel on the <em>south wall</em> and the panel behind the <em>shutter</em>, then go up!', 'Dein Mitspieler hält oben das Schott offen. Setz deine Portale auf die Platte an der <em>Südwand</em> und die Platte hinter dem <em>Schott</em>, dann ab nach oben!'), goal: new Vector3(60, 0.15, 19) };
        return { text: L('The red <em>shutter</em> at the studio only stays open while someone stands on the <em>switch in the corner</em>. One holds it, the other puts portals on the panel on the south wall and the panel behind the shutter.', 'Das rote <em>Schott</em> am Studio bleibt nur offen, solange jemand auf dem <em>Schalter in der Ecke</em> steht. Einer drückt, der andere setzt Portale auf die Platte an der Südwand und die Platte hinter dem Schott.'), goal: AREA.K3.pos };
      }
      return { text: L('Co-op! One of you stands on the <em>switch</em> in the yard, the other runs through the roller door and opens it from inside with a switch for the first one.', 'Koop! Einer stellt sich im Hof auf den <em>Schalter</em>, der andere läuft durchs Rolltor und öffnet es von drinnen per Schalter für den Ersten.'), goal: me.x < 37.5 ? new Vector3(37.25, 0.15, 0) : AREA.K1.pos };
    },
    after() { AREA.onAir.material.opacity = 1; if (!radio.on) radioToggle(); }
  }
];
const SOLO = MISSIONS.filter(m => !m.coop);
const soloDone = () => SOLO.filter(m => state.done.includes(m.id)).length;
// Erledigte Aufgaben verschwinden (Koop bleibt sichtbar, solange ein Mitspieler sie noch braucht)
function missionAvailable(i) {
  const m = MISSIONS[i];
  if (state.done.includes(m.id)) return !!m.coop && net.connected && [...net.players.values()].some(p => !(p.prog?.done || []).includes(m.id));
  if (m.coop) return true;
  return SOLO.indexOf(m) <= soloDone();
}
const startMarkers = MISSIONS.map((m, i) => { const g = makeMarker(m.color || '#ffcf3a', m.label || String(i + 1)); g.position.copy(m.start); return g; });
const goalMarker = makeMarker('#ffcf3a');

function startMission(m) {
  mission = m; mstate = {}; mtimer = m.time || 0;
  player.checkpoint = { pos: m.cp.pos.clone(), yaw: m.cp.yaw };
  m.setup(); sfx.stinger();
  showBanner(tx(m.title).toUpperCase(), tx(m.sub), 3);
  mstate.t0 = performance.now();
}
function endMission(success, reason) {
  const m = mission; if (!m) return;
  m.cleanup?.(); mission = null; goalMarker.visible = false; $('timer').classList.add('hide');
  if (success) {
    const first = !state.done.includes(m.id);
    const pay = first ? m.reward : Math.round(m.reward / 4);
    if (first) state.done.push(m.id);
    const secs = (performance.now() - mstate.t0) / 1000;
    const best = state.best[m.id]; if (!best || secs < best) state.best[m.id] = secs;
    addMoney(pay); sfx.passed();
    if (m.item) unlockItem(m.item, 4600);
    saveProgress();
    showBanner(L('MISSION PASSED!', 'AUFGABE ERFÜLLT!'), `+$${pay.toLocaleString(LOCALE())}   ·   ${L('Time', 'Zeit')} ${fmtTime(secs)}`, 4);
    netEvent(`done|${m.id}|${fmtTime(secs)}`);
    if (m.side) sideDone(m);
    if (!m.side && !m.test) { sunnyEvent('done'); updateTestCenter(); }
    if (first && !m.coop && !m.side && !m.test && soloDone() < SOLO.length) setTimeout(() => toast(L('New mission unlocked on the map.', 'Neue Aufgabe auf der Karte freigeschaltet.')), 4200);
    if (first && !m.coop && !m.side && !m.test && soloDone() === SOLO.length) setTimeout(() => showBanner(L('PALMERA BAY IS YOURS', 'PALMERA BAY GEHÖRT DIR'), L('All missions done. Explore the city and find all the extras!', 'Alle Aufgaben erfüllt. Erkunde die Stadt und finde alle Extras!'), 5), 4600);
    m.after?.();
  } else {
    sfx.failed(); showBanner(L('MISSION FAILED', 'AUFGABE GESCHEITERT'), reason || '', 3.5, true);
    player.checkpoint = { pos: m.cp.pos.clone(), yaw: m.cp.yaw };
    setTimeout(() => fadeTo(() => respawn()), 1800);
  }
  player.restartPoint = null;
}
function restartAtCheckpoint() {
  fadeTo(() => {
    respawn();
    if (mission) { const m = mission; m.cleanup?.(); mstate = {}; mtimer = m.time || 0; mstate.t0 = performance.now(); m.setup(); toast(L('Restarted at the checkpoint.', 'Neustart am Kontrollpunkt.')); }
  });
}
function updateMissions(dt) {
  startMarkers.forEach((g, i) => {
    const avail = missionAvailable(i) && !mission;
    g.visible = avail; g.userData.arrow.rotation.y += dt * 2; g.userData.arrow.position.y = 3.4 + Math.sin(performance.now() / 300) * 0.15;
    if (avail && player.dead <= 0) {
      const d = player.body.pos.clone().sub(MISSIONS[i].start); d.y = 0;
      const inside = d.length() < 1.3 && Math.abs(player.body.pos.y - MISSIONS[i].start.y - 0.9) < 1.5;
      if (inside && MISSIONS[i].coop && !(net.connected && net.players.size > 0)) {
        if (!g.userData.hinted) { g.userData.hinted = true; showHelp(L(`Co-op mission “${tx(MISSIONS[i].title)}”: you need a teammate for this one. Connect with someone under “Multiplayer (LAN)” in the pause menu.`, `Koop-Aufgabe „${tx(MISSIONS[i].title)}“: Die geht nur zu zweit. Verbinde dich im Pause-Menü unter „Mehrspieler (LAN)“ mit einem Mitspieler.`), 9); }
      } else if (inside) startMission(MISSIONS[i]);
      if (!inside) g.userData.hinted = false;
    }
  });
  if (!mission) {
    setObjective('');
    const b = player.body;
    if (b.pos.z > 174 && b.pos.x < 140 && b.pos.y > 0.5 && !mstate.pierHint && !mission) { mstate.pierHint = true; showHelp(L(`Stuck on the pier? Zoom with the mouse wheel and look for a portal panel on the waterfront. Or hold ${K('restart')}.`, `Auf dem Pier gestrandet? Zoom mit dem Mausrad und such eine Portalplatte am Ufer. Oder ${K('restart')} gedrückt halten.`), 10); }
    if (b.pos.z < 170) mstate.pierHint = false;
    return;
  }
  if (mission.time && !mstate.alarm) { mtimer -= dt; if (mtimer <= 0) { endMission(false, L('Time is up.', 'Die Zeit ist abgelaufen.')); return; } }
  const r = mission.update(dt) || {};
  if (r.fail) { endMission(false, r.fail); return; }
  if (r.done) { endMission(true); return; }
  if (r.reach && player.body.pos.distanceTo(r.reach) < 1.8) { endMission(true); return; }
  setObjective(r.text || '');
  mstate.goal = r.goal || null;
  if (r.reach) { goalMarker.visible = true; goalMarker.position.copy(r.reach); } else goalMarker.visible = false;
  goalMarker.userData.arrow.rotation.y += dt * 2;
  const tt = r.timer ?? (mission.time ? mtimer : null);
  const te = $('timer');
  if (tt != null) { te.classList.remove('hide'); te.textContent = fmtTime(tt); te.classList.toggle('warn', tt < 15); } else te.classList.add('hide');
}

// Objekte, die von Aufgaben gebraucht werden
function buildMissionObjects() {
  AREA.expressCrate = addCrate('expressCrate', 9.5, 0.15, -10, 'express');
  AREA.expressBtn = addButton('expressBtn', 8, 12, -51);
  AREA.bankCrateA = crates.find(c => c.id === 'bankCrateA'); AREA.bankCrateB = crates.find(c => c.id === 'bankCrateB'); AREA.siteCrate = crates.find(c => c.id === 'siteCrate');
  const bag = new THREE.Group();
  const bm = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.6, 4, 10), new THREE.MeshStandardMaterial({ color: '#2b3a2a', roughness: 0.8 })); bm.rotation.z = Math.PI / 2; bag.add(bm);
  const dollar = new THREE.Sprite(new THREE.SpriteMaterial({ map: textTex('$', { w: 128, h: 128, size: 110, color: '#7dff6a', glow: '#2a7a2e' }), depthWrite: false })); dollar.position.y = 0.7; dollar.scale.set(0.6, 0.6, 1); bag.add(dollar);
  bag.position.set(69, 1.45, -70.5); scene.add(bag);
  AREA.loot = { pos: new Vector3(69, 1.1, -70.5), mesh: bag, taken: false };
  const cashSpots = [[-12, 12.6, -51], [-67, 5.6, -11], [-30.5, 18.2, 154.5], [-17.5, 1.6, 198], [41.5, 5.6, -67], [-140, 0.6, -141], [141, 0.6, 60], [-56, 0.8, 56], [100, 0.7, 160], [-18, 0.7, -40], [-50, 0.8, 17.5], [-28, 0.6, 100]];
  cashSpots.forEach(([x, y, z], i) => { const p = addCash('cash' + i, x, y, z, 500); if (state.cash.includes(p.id)) { p.taken = true; p.mesh.visible = false; } });
  const pk = [[12, 12.6, -57, 'glasses:pilot'], [-70, 5.6, -16, 'look:party'], [-33, 7.7, 151, 'look:feuer'], [10, 1.6, 178, 'glasses:retro'], [43.5, 5.6, -66, 'look:medizin'], [74, 5.6, -7, 'look:service']];
  pk.forEach(([x, y, z, item], i) => { const p = addPackage('pkg' + i, x, y, z, item); if (state.items.includes(item)) { p.taken = true; p.mesh.visible = false; } });
  for (const c of crates) { dynamics.push(c.box); c.box.min.copy(c.body.pos).sub(c.body.half); c.box.max.copy(c.body.pos).add(c.body.half); }
  for (const c of traffic) dynamics.push(c.box);
}
