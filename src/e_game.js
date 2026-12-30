// ===================================================================
// Teil E: Spieler, Spiellogik der Objekte, Aufgaben
// ===================================================================
const player = {
  body: makeBody(new Vector3(0, 1.05, 12), new Vector3(0.3, 0.9, 0.3), 'player'),
  yaw: 0, pitch: 0, crouch: false, eye: 0.7, held: null, ride: null, car: null, holster: false, hol: 0, shotT: -1e9, dead: 0, coyote: 0, jumpBuf: 0, bob: 0, landKick: 0, recoil: 0,
  checkpoint: { pos: new Vector3(0, 0.15, 12), yaw: 0 }, restartHold: 0, inJammer: false, lastFall: 0, stepT: 0
};
const HAD_SAVE = store.get('progress', null) !== null;   // Spielstand beim Laden vorhanden (Weiterspielen beginnt in der Wohnung)
const state = Object.assign({ money: 0, done: [], cash: [], best: {}, items: [], char: 'f', outfits: {}, outfitChosen: false }, store.get('progress', {}));
const saveProgress = () => store.set('progress', state);
let mission = null, mstate = {}, mtimer = 0;
const K = a => `<kbd>${esc(bindLabel(a))}</kbd>`;

const fwdVec = (yaw, pitch, out = new Vector3()) => out.set(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
const eyePos = (out = new Vector3()) => out.copy(player.body.pos).setY(player.body.pos.y + player.eye + (player.ride ? 0.14 : 0));

function setCrouch(want) {
  const b = player.body; want = !!want;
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
  if (SOFA.on) { sofaStep(b, input, dt); return; }
  const riding = !!player.ride, driving = !!player.car, hs0 = Math.hypot(b.vel.x, b.vel.z);
  if (riding) scooterDrive(dt, input);
  else if (driving) carDrive(dt, input);
  else {
  setCrouch(input.crouch);
  _f.set(-Math.sin(player.yaw), 0, -Math.cos(player.yaw)); _r.set(Math.cos(player.yaw), 0, -Math.sin(player.yaw));
  _w.set(0, 0, 0).addScaledVector(_f, input.fwd).addScaledVector(_r, input.side);
  if (_w.lengthSq() > 1) _w.normalize();
  const sprint = input.sprint && canSprint();
  // Gehen = zügiges Gehen, wer länger geht, wird allmählich flotter (bleibt aber Gehen); Umschalt = Rennen
  player.walkT = (input.fwd || input.side) && !sprint && !player.crouch ? Math.min(4, (player.walkT || 0) + dt) : 0;
  const speed = player.crouch ? 1.7 : sprint ? MOVE.run : MOVE.walk + (MOVE.walkMax - MOVE.walk) * clamp((player.walkT - 1.2) / 2.5, 0, 1);
  if (b.onGround && _w.lengthSq() > 0.01) usePower(dt * (sprint ? 0.7 : 0.05));   // Kraft-Pegel: Sprinten kostet, Gehen kaum
  const vh = new Vector3(b.vel.x, 0, b.vel.z);
  if (b.onGround) {
    const tgt = _w.clone().multiplyScalar(speed), diff = tgt.sub(vh);
    const acc = (_w.lengthSq() > 0 ? 55 : 42) * dt, l = diff.length();
    if (l > acc) diff.multiplyScalar(acc / l);
    b.vel.x += diff.x; b.vel.z += diff.z;
    player.coyote = 0.12; if (player.flingT > 0 && player.flingT < 2.1) player.flingT = 0;
  } else {
    player.coyote -= dt;
    if (player.flingT > 0) player.flingT -= dt;   // Katapultflug: keine Luftsteuerung, die Bahn soll ins Ziel führen
    else if (_w.lengthSq() > 0) {
      const cur = vh.dot(_w), add = speed - cur;
      if (add > 0) { const a = Math.min(add, 30 * dt); b.vel.x += _w.x * a; b.vel.z += _w.z * a; }
    }
  }
  if (input.jump) player.jumpBuf = 0.14; else player.jumpBuf -= dt;
  if (player.jumpBuf > 0 && player.coyote > 0) { if (!canJump()) { player.jumpBuf = 0; noJump(); } else { b.vel.y = 7.6; player.jumpBuf = 0; player.coyote = 0; b.onGround = false; sfx.jump(); usePower(2.5); } }
  }
  b.vel.y = Math.max(b.vel.y - GRAV * dt, -60);
  portalFunnel(b, dt);
  const before = b.vel.y, wasG = b.onGround;
  const tele = stepBody(b, dt);
  if (b.onGround && !wasG && before < -9) { player.landKick = Math.min(0.25, -before / 80); sfx.land(Math.min(1, -before / 30)); }
  if (tele) onPlayerTeleport(tele);
  if (riding && player.ride) scooterAfterStep(hs0, wasG);
  if (driving && player.car) carAfterStep(hs0);
  if (CAROUSEL.ride) { if (input.jump) carouselStop(true); else carouselAfterStep(b); }
  // Fahrende Autos schubsen
  for (const c of traffic) {
    if (!overlap(b.pos, b.half, c.box)) continue;
    if (player.car) { carBump(c); continue; }
    const f = new Vector3(Math.cos(c.yaw), 0, -Math.sin(c.yaw)), side = new Vector3(-f.z, 0, f.x);
    const rel = b.pos.clone().sub(c.mesh.position); const s = Math.sign(rel.dot(side)) || 1;
    b.vel.copy(f.multiplyScalar(c.speed * 1.1)).addScaledVector(side, s * 6); b.vel.y = 6;
    b.pos.addScaledVector(side, s * 0.3); b.onGround = false;
    if (player.ride) dismountScooter('thrown');
    if (c.honk <= 0) { sfx.honk(c.mesh.position); c.honk = 2; toast(L('Honk! Watch out for the cars.', 'Hup! Pass auf die Autos auf.')); }
  }
}
function onPlayerTeleport(t) {
  countStat('tele');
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
  if (throwIt) {
    c.body.vel.copy(fwdVec(player.yaw, player.pitch)).multiplyScalar(11).add(player.body.vel); sfx.throw();
    if (c === FUN.ball) { const v = hoopShot(c.body.pos, true); if (v) c.body.vel.copy(v); FUN.thrownT = 1; FUN.thrownAge = 0; }
  }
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
  if (SOFA.on) { sofaStand(); return; }
  if (player.ride) { dismountScooter(); return; }
  if (player.car) { if (player.car.own) { exitOwnCar(); return; } toast(L('No getting out now – the police are after you!', 'Jetzt nicht aussteigen – die Polizei ist hinter dir her!')); return; }
  if (FUN.fish.on) { fishUse(); return; }
  if (player.held) { dropCrate(); return; }
  const t = lookTarget(); if (!t) { if (petDog()) return; const tc = nearTrafficCar(); if (tc && !npcTalkTarget) { stealCar(tc); return; } talkToNPC(); return; }
  if (t.kind === 'crate') pickCrate(t.obj);
  else if (t.kind === 'switch') { t.obj.onUse(); t.obj.btnMat.emissive.set('#40ff60'); setTimeout(() => t.obj.btnMat.emissive.set('#ffb000'), 600); }
}

// Launcher wegstecken / ziehen. Auf dem Scooter steckt er automatisch weg (beide Hände am Lenker).
const launcherAway = () => player.holster || !!player.ride || !!player.car;
function toggleHolster(want = !player.holster, quiet = false) {
  if (player.ride || want === player.holster) return;
  player.holster = want; playSnd('cloth', { vol: 0.4, rev: 0.05 }); playSnd('switch', { vol: 0.12, rate: 1.5, at: 0.12 });
  if (!quiet) toast(want ? L('Launcher put away.', 'Launcher weggesteckt.') : L('Launcher ready.', 'Launcher gezogen.'));
  if (net.connected) net.sendT = 0;
}
// Portal schießen
function firePortal(slot) {
  if (player.dead > 0) return;
  if (player.held) { if (slot === 0) dropCrate(true); return; }
  if (player.car) return;
  if (player.ride) { if (!player.rideShotHint) { player.rideShotHint = true; toast(L('Get off first – on the scooter both hands stay on the handlebar.', 'Erst absteigen – auf dem Scooter bleiben beide Hände am Lenker.')); } return; }
  if (player.holster) { player.holster = false; player.hol = Math.min(player.hol, 0.35); }   // Klick: Launcher kommt von selbst wieder
  if (launcherEco() && performance.now() - (player.shotT || 0) < 1200) return;   // Sparmodus: höchstens ein Schuss pro 1,2 s
  player.shotT = performance.now(); launcherDrain();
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
    countStat('portals'); showTracer(tip, res.point, p.color); burst(res.point.clone().addScaledVector(res.normal, 0.1), p.color, 22, 5, 0.5); sfx.portal(slot, res.point); netPortals(); npcSeePortal(res.point); sunnyEvent('hello');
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
    if (l.cond) l.active = l.cond();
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
  // Durch den Boden gerutscht (z. B. direkt nach einem Portal)? Wo darüber fester Boden ist, ist das kein Wasser: wieder draufstellen
  if (player.dead <= 0 && b.pos.y < WATER_Y - 0.6 && b.pos.y > -30 && !player.car && !player.ride) {
    const gh = raycast(_fall.set(b.pos.x, 1.2, b.pos.z), _fallD, 3.2), vy = VAL.h && inValley({ x: b.pos.x, z: b.pos.z }) ? valleyY(b.pos.x, b.pos.z) : null;
    const top = gh && gh.point.y > WATER_Y + 0.3 ? gh.point.y : vy != null && vy > WATER_Y + 0.3 ? vy : null;
    if (top != null) { b.pos.y = top + 0.95; b.vel.set(0, 0, 0); console.warn('Durch den Boden gefallen – zurückgesetzt bei', b.pos.x.toFixed(1), b.pos.z.toFixed(1)); }
  }
  if (player.dead <= 0 && (b.pos.y < WATER_Y - 0.6 || b.pos.y < -30)) { sfx.splash(); const lemo = b.pos.x > 1200; killPlayer(lemo ? L('LEMONADE BATH!', 'LIMONADENBAD!') : b.pos.y > -10 ? L('SPLASH!', 'AB INS WASSER') : ''); if (lemo && !TC.bathSaid) { TC.bathSaid = true; setTimeout(() => sunnySay(SUNNY_TEST.bath[0], { force: true }), 1600); } }
  for (const c of crates) if (c.body.pos.y < WATER_Y - 1 && (!c.owner || c.owner === net.id)) { resetCrate(c); netCrate(c, true); }
}
const _fall = new Vector3(), _fallD = new Vector3(0, -1, 0);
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
  setTimeout(() => { showHelp(L(`New in your wardrobe: <b>${esc(itemName(item))}</b>. Try it on at the boutique opposite the plaza or in the pause menu.`, `Neu im Kleiderschrank: <b>${esc(itemName(item))}</b>. Anprobieren in der Boutique gegenüber vom Platz oder im Pause-Menü.`), 8); toast(L('Unlocked: ', 'Freigeschaltet: ') + (itemName(item))); }, delay);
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
// Raster für die Nachbarsuche (16-m-Zellen)
const _tg = new Map(), _tq = [0, 0, 0], _nb = [];
const tgCell = v => Math.floor((v + 512) / 16);
function nearCars(c, R, out) {
  out.length = 0; const r = Math.ceil(R / 16), cx = tgCell(c.x), cz = tgCell(c.z);
  for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const l = _tg.get(((cx + a) << 7) | (cz + b)); if (l) for (const o of l) if (o !== c && (o.x - c.x) ** 2 + (o.z - c.z) ** 2 < R * R) out.push(o); }
  return out;
}
// Punkt auf dem eigenen Weg in „dist“ Metern: 0 = Zufahrt, 1 = in der Kreuzung, 2 = dahinter
function rearPoint(c, dist, out) {   // Punkt hinter dem Auto; vor dem Wegstück geradeaus zurückverlängert (Übergänge sind gerade)
  const seg = c.conn || c.lane, s = c.s - dist;
  if (s >= 0) return segAt(seg, s, out);
  segAt(seg, 0, out); out[0] += Math.cos(out[2]) * s; out[1] -= Math.sin(out[2]) * s; return out;
}
function pathPoint(c, dist, out) {
  let s = c.s + dist;
  if (c.conn) { if (s < c.conn.L) { segAt(c.conn, s, out); return 1; } segAt(c.conn.outLane, s - c.conn.L, out); return 2; }
  if (s < c.lane.L || !c.next) { segAt(c.lane, s, out); return 0; }
  s -= c.lane.L; if (s < c.next.L) { segAt(c.next, s, out); return 1; }
  segAt(c.next.outLane, s - c.next.L, out); return 2;
}
function hitCar(o, px, pz) {
  const fx = o.fx === undefined ? Math.cos(o.yaw) : o.fx, fz = o.fz === undefined ? -Math.sin(o.yaw) : o.fz, dx = px - o.x, dz = pz - o.z;
  return Math.abs(dx * fx + dz * fz) < o.len + 0.25 && Math.abs(dz * fx - dx * fz) < o.wid + 0.72;
}
// Vorfahrt in der Kreuzung: wer zuerst drin war, fährt zuerst
function yieldTo(c, o, part) {
  if (c.ghost > 0) return false;
  if (!c.conn) return part === 0 ? true : 'line';
  if (o.conn) return o.conn.node !== c.conn.node || o.connT < c.connT;
  return part === 2;   // Wartende vor der Kreuzung haben keine Vorfahrt
}
function exitRoom(c, C) {
  const out = C.outLane; let minRear = 1e9, slow = false;
  for (const o of out.cars) { const r = o.s - o.len; if (r < minRear) { minRear = r; slow = o.v < 3.5; } }
  let inBox = 0; for (const K of CONN_AT[C.node]) if (K.outLane === out) for (const o of K.cars) if (o !== c) inBox += o.len * 2 + 2.2;
  const space = Math.min(minRear, 80) - inBox;
  return space >= c.len * 2 + 2.6 || (!slow && space > 1.5);
}
function rightOnRedClear(c, C, T) {
  for (const K of CONN_AT[C.node]) if (K.outLane === C.outLane) for (const o of K.cars) if (o !== c) return false;
  const ln = LANE_IN[C.node + '_' + C.d2]; if (!ln) return true;
  if (lightState(axOf(C.d2), T, ln.ti, ln.tj) === 'r') return true;
  for (const o of ln.cars) { const dl = ln.L - o.s - o.len; if (dl < 42 && (o.v > 1 || dl < 6)) return false; }
  return true;
}
// Nebenstraße an einer Vorfahrtkreuzung: erst fahren, wenn auf der Hauptstraße eine Lücke ist
function minorClear(c, C, T) {
  const node = C.node, pr = NODE_CTRL[node];
  for (const K of CONN_AT[node]) if (axOf(K.d) === pr || K.outLane === C.outLane) for (const o of K.cars) if (o.s < K.L - 2) return false;
  const dirs = C.kind === 'r' ? [C.d2] : pr === 'x' ? [0, 2] : [1, 3];
  for (const d of dirs) {
    const ln = LANE_IN[node + '_' + d]; if (!ln) continue;
    const gap = c.redStop > 18 ? 1.3 : C.kind === 'r' ? 2.4 : 2.9;   // wer lange wartet, wird irgendwann reingelassen
    for (const o of ln.cars) { const dlo = ln.L - o.s - o.len; if ((o.v > 0.8 && dlo < o.v * gap + 4) || (dlo < 2.5 && o.next && o.next.kind !== 'r')) return false; }
  }
  return true;
}
function mayEnter(c, T, dl) {
  const C = c.next, ln = c.lane, st = lightState(axOf(ln.d), T, ln.ti, ln.tj);
  if (c.commit) return true;
  let go = st === 'g' || st === 'f' || (st === 'y' && dl < c.v * c.v / (2 * 3.6)), onRed = false;
  if (!go && C.kind === 'r' && c.redStop > 1.1 && dl < 2.5 && rightOnRedClear(c, C, T)) { go = true; onRed = true; }
  if (st === 'fr') { go = c.redStop > 0.5 && dl < 2.5 && minorClear(c, C, T); onRed = go; if (!go) { c.whyL2 = 'yieldsign'; return false; } }
  if (!go) { c.whyL2 = 'light ' + st; return false; }
  if (!onRed) for (const K of CONN_AT[C.node]) if ((K.d % 2) !== (ln.d % 2)) for (const o of K.cars) if (o.s < K.L - 2.5) { c.whyL2 = 'boxcross ' + o.id; return false; }   // Querverkehr noch in der Kreuzung
  if (!exitRoom(c, C)) { c.whyL2 = 'exitroom'; return false; }
  if (C.kind === 'l') for (const o of C.cars) if (o.s < C.waitS + 1.5) { c.whyL2 = 'leftq ' + o.id; return false; }   // nur einer wartet zum Linksabbiegen
  if (dl < Math.max(3, c.v * c.v / (2 * 3.6) + 1)) c.commit = true;   // ab hier wird nicht mehr umentschieden
  return true;
}
function leftMustWait(c, T) {
  const C = c.conn, od = (C.d + 2) % 4;
  for (const K of CONN_IN[C.node + '_' + od] || []) if (K.kind !== 'l') for (const o of K.cars) if (o.s < K.L - 3.5) return true;
  const ln = LANE_IN[C.node + '_' + od];
  if (ln && lightState(axOf(od), T, ln.ti, ln.tj) !== 'r') for (const o of ln.cars) { const dl = ln.L - o.s - o.len; if (o.next && o.next.kind !== 'l' && dl < Math.max(8, o.v * 3.4) && (o.v > 0.8 || dl < 1.5)) return true; }
  for (const o of C.outLane.cars) if (o.s - o.len < c.len * 2 + 2 && o.v < 3) return true;
  return false;
}
const IDM_B = 3.2;
function idm(c, v0, gap, vl, s0) {
  if (gap <= 0.05) return -99;
  const v = c.v, ss = s0 + Math.max(0, v * c.hw + v * (v - vl) / (2 * Math.sqrt(c.acc * IDM_B)));
  return c.acc * (1 - Math.pow(v / Math.max(v0, 0.1), 4) - (ss / gap) * (ss / gap));
}
function trafficAccel(c, T, peds, honk, dt) {
  // Wunschtempo: Spur oder Abbiegeweg, vor Kurven rechtzeitig langsamer
  let v0 = c.vmax;
  if (c.conn) v0 = Math.min(v0, c.conn.vmax);
  else if (c.next) v0 = Math.min(v0, Math.sqrt(c.next.vmax * c.next.vmax + 2 * 2.3 * Math.max(0, c.lane.L - c.s - 1.5)));
  let acc = c.acc * (1 - Math.pow(c.v / Math.max(v0, 0.1), 4)), lineBlock = false; c.why = 'free';
  // Autos und Fußgänger auf dem eigenen Weg
  const look = Math.min(40, 10 + c.v * 2.6);
  const nb = nearCars(c, look + 5, _nb);
  // nur Autos vor oder neben dem eigenen Wagen können auf dem Weg liegen (der Weg biegt höchstens zur Seite ab)
  { const fx = Math.cos(c.yaw), fz = -Math.sin(c.yaw); let w = 0; for (let i = 0; i < nb.length; i++) { const o = nb[i]; if ((o.x - c.x) * fx + (o.z - c.z) * fz > -(o.len + 1.5)) nb[w++] = o; } nb.length = w; }
  let near = nb.length > 0;
  if (!near) for (const p of peds) if ((p.x - c.x) ** 2 + (p.z - c.z) ** 2 < (look + 4) ** 2) { near = true; break; }
  if (near) {
    scan: for (let d = c.len + 0.4; d <= look; d += d < 12 ? 1.1 : 1.8) {   // weiter vorn reicht ein gröberes Raster (Autos sind > 3 m groß)
      const part = pathPoint(c, d, _tq), px = _tq[0], pz = _tq[1];
      for (const o of nb) {
        if (!hitCar(o, px, pz)) continue;
        const cs = Math.cos(o.yaw - _tq[2]);
        if (cs > 0.64) { const q = idm(c, v0, d - c.len, Math.max(0, o.v * cs), 2.0); if (q < acc) { acc = q; c.why = 'follow ' + o.id; } break scan; }   // hinterherfahren
        const y = yieldTo(c, o, part);
        if (y === 'line') { lineBlock = true; c.whyL = 'cross ' + o.id; break scan; }
        if (y) { const q = idm(c, v0, d - c.len, 0, 1.2); if (q < acc) { acc = q; c.why = 'yield ' + o.id; } break scan; }
      }
      for (const p of peds) if (p.y < 3 && (p.x - px) ** 2 + (p.z - pz) ** 2 < 2.0) {
        acc = Math.min(acc, idm(c, v0, Math.max(0.01, d - c.len - 0.8), 0, 1.5));
        if (honk && c.honk <= 0 && d < 12 && p.y > 0.5) { sfx.honk(c.mesh.position); c.honk = 3.5; }
        break scan;
      }
    }
  }
  // Haltelinie: Ampel, Platz hinter der Kreuzung, Querverkehr
  c.atLine = false;
  if (!c.conn && c.next) {
    const dl = c.lane.L - c.s - c.len - 0.3;
    if (dl < 60 && (lineBlock || !mayEnter(c, T, dl))) {
      const q = idm(c, v0, Math.max(0.01, dl + 0.5), 0, 0.5); if (q < acc) { acc = q; c.why = 'line ' + (lineBlock ? c.whyL : c.whyL2); }
      c.atLine = dl < 2.5;
    }
  }
  c.redStop = c.atLine && c.v < 0.3 ? c.redStop + dt : 0;
  // Linksabbieger warten in der Kreuzung auf eine Lücke im Gegenverkehr
  if (c.conn && c.conn.kind === 'l' && c.s < c.conn.waitS && c.ghost <= 0 && leftMustWait(c, T))
  { const q = idm(c, v0, Math.max(0.01, c.conn.waitS - c.s + 0.3), 0, 0.3); if (q < acc) { acc = q; c.why = 'leftwait'; } }
  return Math.max(-9, Math.min(c.acc, acc));
}
function respawnCar(c, peds) {
  for (let tries = 0; tries < 30; tries++) {
    const ln = LANES[Math.floor(trnd() * LANES.length)], m = segAt(ln, ln.L / 2, _tq);
    if (ln.cars.length > 3 || ln.cars.some(o => o.s < 16)) continue;
    if (peds.some(p => (p.x - m[0]) ** 2 + (p.z - m[1]) ** 2 < 90 * 90)) continue;
    c.lane = ln; c.conn = null; c.s = 3 + c.len; c.v = 4; c.next = chooseMove(ln); c.commit = false; c.stopT = 0; c.ghost = 0;
    ln.cars.push(c); return true;
  }
  return false;
}
let _tHalf = 0;
function stepTraffic(dt, T, peds, honk) {
  _tg.clear();
  for (const c of traffic) { const k = (tgCell(c.x) << 7) | tgCell(c.z); let l = _tg.get(k); if (!l) _tg.set(k, l = []); l.push(c); }
  for (const l of LANES) l.cars.length = 0;
  for (const C of CONNS) C.cars.length = 0;
  for (const c of traffic) (c.conn ? c.conn.cars : c.lane.cars).push(c);
  // Beschleunigung abwechselnd für die halbe Flotte neu bestimmen (jedes Auto alle 2 Bilder); beim Vorlauf alle
  const all = dt > 0.05 || !!(window.RIFT && window.RIFT.trafficFull); _tHalf ^= 1;
  for (const c of traffic) if (all || (c.id & 1) === _tHalf) c.a = trafficAccel(c, T, peds, honk, all ? dt : dt * 2);
  for (const c of traffic) {
    c.v = c.a < -50 ? 0 : Math.max(0, c.v + c.a * dt);
    c.s += c.v * dt;
    for (let g = 0; g < 3; g++) {
      if (c.conn) { if (c.s < c.conn.L) break; c.s -= c.conn.L; c.lane = c.conn.outLane; c.conn = null; c.next = chooseMove(c.lane); c.commit = false; }
      else { if (c.s < c.lane.L) break; if (!c.next) { c.s = c.lane.L - 0.01; c.v = 0; break; } c.s -= c.lane.L; c.conn = c.next; c.connT = T + c.id * 1e-6; }
    }
    // festgefahren (sollte selten sein): außer Sicht neu einsetzen, sonst kurz durchlassen
    c.stopT = c.v < 0.2 && !(c.atLine && !c.commit) ? c.stopT + dt : 0;
    if (c.stopT > 30) { if (!respawnCar(c, peds) && c.stopT > 50) { c.ghost = 4; c.stopT = 0; } }
    c.ghost -= dt;
    // Lage, Lenkung, Bremslicht, Blinker
    // wie ein echtes Auto: Vorder- und Hinterachse liegen auf der Spur, die Hinterräder schneiden die Kurve etwas,
    // die Drehung ist dadurch stufenlos (vorher sprang sie an jedem Knick des Weges), der Lenkeinschlag folgt der Spur vorn
    const S = VEH[c.kind] || VEH.sedan, wf = S.wx[0], wr = -S.wx[1], y0 = c.yaw;
    pathPoint(c, wf + 0.7, _tq); const ax = _tq[0], az = _tq[1]; pathPoint(c, wf - 0.7, _tq); const fty = Math.atan2(-(az - _tq[1]), ax - _tq[0]);
    pathPoint(c, wf, _tq); const fxp = _tq[0], fzp = _tq[1]; rearPoint(c, wr, _tq);
    let dx = fxp - _tq[0], dz = fzp - _tq[1]; const dl = Math.hypot(dx, dz) || 1; dx /= dl; dz /= dl;
    c.yaw = Math.atan2(-dz, dx); c.x = _tq[0] + dx * wr; c.z = _tq[1] + dz * wr; c.fx = dx; c.fz = dz;
    let d = fty - c.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
    c.steer = lerp(c.steer, clamp(d, -0.6, 0.6), Math.min(1, dt * 12));
    { let dy = c.yaw - y0; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); carTilt(c, dt, Math.max(-7, c.a), dt > 0 && Math.abs(dy) < 0.3 ? c.v * dy / dt : 0); }
    c.speed = c.v; c.spin -= c.v * dt / (VEH[c.kind] || VEH.sedan).R;
    c.brake = c.a < -0.9 || c.v < 0.3 ? 1 : 0;
    const turn = c.conn ? c.conn.kind : (c.next && c.lane.L - c.s < 32 ? c.next.kind : 's');
    c.blink = turn === 'r' ? 1 : turn === 'l' ? -1 : 0;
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
  for (const G of Object.values(TRAFFIC_GFX)) for (const im of [...G.body, ...G.bodyLo, ...G.wheels, ...G.wheelsLo]) im.visible = !off;
  if (off) { for (const c of traffic) { c.mesh.visible = false; c.box.min.set(0, -200, 0); c.box.max.set(0.1, -199, 0.1); } return; }
  if (!trafficWarm) { trafficWarm = true; for (let k = 0; k < 240; k++) stepTraffic(0.12, T - 29 + k * 0.12, [], false); }
  const peds = [player.body.pos]; for (const r of net.players.values()) if (r.body) peds.push(r.body.pos);
  for (const n of npcs) if (n.onRoad) peds.push(n.g.position);
  const n = dt > 0.04 ? 2 : 1;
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
      if (c.body.pos.y > 4.5 && player.held !== c && b.pos.y > 4.4 && b.pos.x < -63.5) return { text: L('You are on the platform: pick up the <em>crate</em> and jump down with it.', 'Du bist auf der Plattform: Heb die <em>Kiste</em> auf und spring mit ihr runter.'), goal: c.body.pos };
      if (c.body.pos.y > 4.5 && player.held !== c) return { text: L('The <em>crate</em> is up on the concrete platform. Climb the <em>yellow stairs</em> onto the container: from up there, put a portal on the <em>bright wall on the platform</em>, the other one down on the <em>container wall</em> – and walk through.', 'Die <em>Kiste</em> steht oben auf der Betonplattform. Steig die <em>gelbe Treppe</em> auf den Container: Von dort ein Portal auf die <em>helle Wand auf der Plattform</em>, das andere unten auf die <em>Containerwand</em> – und durchgehen.'), goal: b.pos.y > 4.4 ? new Vector3(-71.4, 6.5, -13) : new Vector3(-43, 5.45, -5.3) };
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
      AREA.laser.active = true; AREA.loot.taken = false; AREA.loot.mesh.visible = true; mstate.alarm = false; if (!player.car) carHome();
    },
    update(dt) {
      const loot = AREA.loot;
      if (mstate.alarm) {
        const h = heistUpdate(dt);
        if (h && (h.fail || h.done)) return h;
        if (HEIST.state === 'chase') { if (h && !mstate.offAlarm && player.body.pos.distanceTo(AREA.getaway) > 40) { mstate.offAlarm = true; alarmOn(false); } return h; }
        mtimer -= dt;
        if (mtimer <= 0) return { fail: L('The police were faster.', 'Die Polizei war schneller.') };
        return { text: L(`<em>Alarm!</em> Get to the <em>getaway car</em> in front of the bank and get in (${K('use')})!`, `<em>Alarm!</em> Ab zum <em>Fluchtwagen</em> vor der Bank und einsteigen (${K('use')})!`), goal: AREA.getaway, timer: mtimer };
      }
      if (!AREA.laser.active && player.body.pos.distanceTo(loot.pos) < 1.6) {
        loot.taken = true; loot.mesh.visible = false; mstate.alarm = true; mtimer = 60; sfx.cash(); alarmOn(true); heistAlarm(); showBanner('ALARM!', L('Get to the getaway car', 'Ab zum Fluchtwagen'), 2, true);
      }
      if (AREA.vaultDoor.open < 0.9 && !(player.body.pos.z < -64.5)) {
        const n = (AREA.btnA.pressed ? 1 : 0) + (AREA.btnB.pressed ? 1 : 0);
        return { text: L(`Bring both crates into the anteroom via portals and put them on the switches (${n}/2). Crates can't pass the <em>jammer field</em>, and it closes your portals.`, `Bring beide Kisten über Portale in den Vorraum und stell sie auf die Schalter (${n}/2). Kisten kommen nicht durchs <em>Störfeld</em>, und es schließt deine Portale.`), goal: player.body.pos.z > -52 ? AREA.bankCrateA.body.pos : AREA.btnA.pos };
      }
      if (AREA.laser.active) return { text: L('The vault is open. Turn off the <em>lasers</em> at the switch box on the gallery.', 'Der Tresor ist offen. Schalte die <em>Laser</em> über den Schaltkasten auf der Empore ab.'), goal: AREA.laserSwitch.pos };
      return { text: L('Lasers off! Grab the <em>loot</em>.', 'Laser aus! Schnapp dir die <em>Beute</em>.'), goal: loot.pos };
    },
    cleanup() { alarmOn(false); heistReset(mstate.won); },
    finish() { mstate.won = true; }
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
  if (m.repeat) return !(state.repRest && state.repRest[m.id]);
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
  if (success) m.finish?.();
  m.cleanup?.(); mission = null; goalMarker.visible = false; $('timer').classList.add('hide');
  if (m.job) {   // Auftrag aus der Auftragsbörse: volle Bezahlung, keine Aufgabenliste, kein Zurücksetzen
    if (success) { state.jobsDone = (state.jobsDone || 0) + 1; state.jobsEarned = (state.jobsEarned || 0) + m.reward; addMoney(m.reward); sfx.passed(); showBanner(L('JOB DONE!', 'AUFTRAG ERLEDIGT!'), `+$${m.reward.toLocaleString(LOCALE())}   ·   ${L('Time', 'Zeit')} ${fmtTime((performance.now() - mstate.t0) / 1000)}`, 4); }
    else { sfx.failed(); showBanner(L('JOB FAILED', 'AUFTRAG GESCHEITERT'), reason || '', 3.5, true); }
    player.restartPoint = null; return;
  }
  if (success) {
    const first = !state.done.includes(m.id);
    const pay = first ? m.reward : Math.round(m.reward / 4);
    if (first) state.done.push(m.id);
    if (m.repeat && !m.side) (state.repRest = state.repRest || {})[m.id] = true;   // wiederholbare Jobs ruhen bis zum nächsten Morgen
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
      if (inside && MISSIONS[i].coop && !MISSIONS[i].soloOk && !(net.connected && net.players.size > 0)) {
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
