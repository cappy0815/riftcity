// ===================================================================
// Teil G: Netzwerk, Menüs, Hauptschleife
// ===================================================================
// ---------- LAN-Mehrspieler ----------
const net = { ws: null, id: 0, connected: false, players: new Map(), sendT: 0, crateT: 0, color: 0 };
function mpStatus(html, err = false) { const e = $('mpstatus'); e.innerHTML = html; e.classList.toggle('err', err); }
function netConnect() {
  if (net.ws) netDisconnect();
  const raw = $('mAddr').value.trim();
  settings.name = ($('mName').value.trim() || L('Player', 'Spieler')).slice(0, 16); settings.addr = raw; saveSettings();
  let url;
  // LAN-Adressen (private IP, localhost, *.local) immer unverschlüsselt: Chrome erlaubt das auch von einer https-Seite (z. B. GitHub Pages) nach einer Freigabe-Abfrage
  const lanHost = h => /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[::1\]|[^:/]+\.local(:|$))/i.test(h);
  if (raw) { const h = raw.replace(/^(wss?|https?):\/\//, '').replace(/\/.*$/, ''); url = (location.protocol === 'https:' && !lanHost(h) ? 'wss://' : 'ws://') + h + '/ws'; }
  else if (location.protocol === 'http:') url = 'ws://' + location.host + '/ws';
  else { mpStatus(L('Please enter the address of the LAN server, e.g. 192.168.1.20:8080.', 'Bitte die Adresse des LAN-Servers eintragen, z. B. 192.168.1.20:8080.'), true); return; }
  mpStatus(L('Connecting to ', 'Verbinde mit ') + esc(url) + ' …');
  let ws;
  try { ws = new WebSocket(url); } catch (e) { mpStatus(L('Cannot connect. ', 'Verbindung nicht möglich. ') + mpHint(), true); return; }
  net.ws = ws;
  const fail = setTimeout(() => { if (!net.connected) { try { ws.close(); } catch (e) { } mpStatus(L('No answer from the server. Is the LAN server running, and is the address right? ', 'Keine Antwort vom Server. Läuft der LAN-Server, und ist die Adresse richtig? ') + mpHint(), true); } }, 5000);
  ws.onopen = () => { ws.send(JSON.stringify({ t: 'hello', name: settings.name, look: currentOutfit() })); };
  ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (er) { return; } onNet(m); if (m.t === 'welcome') clearTimeout(fail); };
  ws.onclose = () => { const was = net.connected; clearTimeout(fail); cleanupNet(); if (was) { toast(L('Disconnected from the server.', 'Verbindung zum Server getrennt.')); mpStatus(L('Disconnected.', 'Getrennt.')); } };
  ws.onerror = () => { if (!net.connected) mpStatus(L('Connection failed. ', 'Verbindung fehlgeschlagen. ') + mpHint(), true); };
}
// ---------- Starter „Rift City.exe“: liefert das Spiel lokal aus und enthält den LAN-Server ----------
let LAUNCHER = null;
if (location.protocol === 'http:' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
  fetch('/__info', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => {
    if (!j || j.app !== 'riftcity') return;
    LAUNCHER = j;
    setInterval(() => fetch('/__alive', { cache: 'no-store' }).catch(() => { }), 10000);   // Lebenszeichen: Starter beendet sich mit dem Spiel
    fetch('/__alive', { cache: 'no-store' }).catch(() => { });
  }).catch(() => { });
}
function mpSetupPanel() {
  const easy = !!LAUNCHER;
  $('mpEasy').classList.toggle('hide', !easy);
  for (const id of ['mpIntro', 'mpAddrRow', 'mConnect']) $(id).classList.toggle('hide', easy);
  if (easy) $('mJoinIp').value = settings.joinIp || '';
}
function mpHostShow() {
  const ips = (LAUNCHER && LAUNCHER.ips || []).map(ip => LAUNCHER.port === 47800 ? ip : ip + ':' + LAUNCHER.port);
  $('mpHostBox').innerHTML = ips.length
    ? L('You are the server. The others choose “I\'m joining” and type in:', 'Du bist der Server. Die anderen wählen „Ich spiele mit“ und tippen ein:') + ips.map(ip => `<span class="ip">${esc(ip)}</span>`).join('') +
      L('Windows may ask whether Rift City may use the network: allow it for private networks.', 'Fragt Windows, ob Rift City das Netzwerk benutzen darf: für private Netzwerke erlauben.')
    : L('No network address found. Is this computer connected to the home network?', 'Keine Netzwerk-Adresse gefunden. Ist der Rechner mit dem Heimnetz verbunden?');
  $('mpHostBox').classList.remove('hide'); $('mpJoinBox').classList.add('hide');
}
$('mHost').onclick = () => { $('mAddr').value = location.host; mpHostShow(); netConnect(); };
$('mJoinShow').onclick = () => { $('mpJoinBox').classList.remove('hide'); $('mpHostBox').classList.add('hide'); $('mJoinIp').focus(); };
$('mJoin').onclick = () => {
  let ip = $('mJoinIp').value.trim().replace(/^(wss?|https?):\/\//, '').replace(/\/.*$/, '');
  if (!ip) { mpStatus(L('Please type in the address the server shows.', 'Bitte die Adresse eintippen, die beim Server angezeigt wird.'), true); return; }
  settings.joinIp = ip; saveSettings();
  $('mAddr').value = /:\d+$/.test(ip) ? ip : ip + ':47800'; netConnect();
};
// Heimnetz durchsuchen: der eigene Starter (EXE) bzw. LAN-Server ruft per UDP-Rundruf nach anderen Rift-City-Rechnern
$('mFind').onclick = async () => {
  const box = $('mpFound');
  if (location.protocol !== 'http:' || !/^(localhost|127\.|\d+\.\d+\.\d+\.\d+|[\w-]+)(:\d+)?$/.test(location.host)) { box.innerHTML = `<p>${esc(L('The search only works in the Rift City program (Rift City.exe) or when the game was opened through the LAN server.', 'Die Suche klappt nur im Rift-City-Programm (Rift City.exe) oder wenn das Spiel über den LAN-Server geöffnet wurde.'))}</p>`; return; }
  box.innerHTML = `<p>${esc(L('Searching …', 'Suche läuft …'))}</p>`; sfx.ui('select');
  let list = null;
  try { const r = await fetch('/__lan', { cache: 'no-store' }); if (r.ok) list = (await r.json()).servers; } catch (e) { }
  if (!list) { box.innerHTML = `<p>${esc(L('Search not possible here (old program version?).', 'Suche hier nicht möglich (alte Programmversion?).'))}</p>`; return; }
  if (!list.length) { box.innerHTML = `<p>${esc(L('No Rift City found in the home network. Is the game running on the other computer, and did Windows allow network access there?', 'Kein Rift City im Heimnetz gefunden. Läuft das Spiel auf dem anderen Rechner, und hat Windows dort den Netzwerkzugriff erlaubt?'))}</p>`; return; }
  box.innerHTML = list.map((v, i) => `<button data-i="${i}">${esc(v.name || v.host)}${v.self ? ' · ' + esc(L('this computer', 'dieser Rechner')) : ''}<small>${esc(v.host)}:${v.port} · ${v.players} ${esc(v.players === 1 ? L('player', 'Spieler') : L('players', 'Spieler'))}</small></button>`).join('');
  box.querySelectorAll('button').forEach(b => b.onclick = () => {
    const v = list[+b.dataset.i], addr = v.host + ':' + v.port;
    if (LAUNCHER) { $('mJoinIp').value = v.port === 47800 ? v.host : addr; settings.joinIp = $('mJoinIp').value; saveSettings(); }
    $('mAddr').value = v.self && LAUNCHER ? location.host : addr; netConnect();
  });
};
function mpHint() {
  if (LAUNCHER) return L('Is “Rift City.exe” running on the server computer, and is the address right? Windows may have to allow network access there.', 'Läuft „Rift City.exe“ auf dem Server-Rechner, und stimmt die Adresse? Dort muss Windows eventuell den Netzwerkzugriff erlauben.');
  return location.protocol === 'https:'
    ? L('If your browser blocks the connection (or you did not allow access to the local network), open the server address directly instead: http://server-ip:8080.', 'Falls der Browser die Verbindung blockiert (oder du den Zugriff aufs lokale Netzwerk nicht erlaubt hast), öffne stattdessen direkt die Server-Adresse: http://IP-des-Servers:8080.')
    : L('Multiplayer only works if you open the game through the LAN server (http://server-ip:8080).', 'Mehrspieler klappt nur, wenn du das Spiel über den LAN-Server öffnest (http://IP-des-Servers:8080).');
}
function netDisconnect() { if (net.ws) { try { net.ws.close(); } catch (e) { } } cleanupNet(); mpStatus(L('Disconnected.', 'Getrennt.')); }
function cleanupNet() {
  for (const r of net.players.values()) removeRemote(r);
  net.players.clear(); net.connected = false; net.ws = null; net.id = 0; sharedOffset = 0; setMyPalette(0);
  for (const c of crates) { c.owner = 0; c.remote = null; c.remoteHeld = false; }
}
const send = o => { if (net.connected && net.ws && net.ws.readyState === 1) net.ws.send(JSON.stringify(o)); };
const r3 = v => Math.round(v * 1000) / 1000;
function portalData(p) { return p.placed ? [p.pos.x, p.pos.y, p.pos.z, p.n.x, p.n.y, p.n.z, p.up.x, p.up.y, p.up.z].map(r3) : null; }
function netPortals() { net.sendT = 0; }
function netClaim(c) { send({ t: 'claim', c: c.id }); }
function netCrate(c, reset) { if (reset) send({ t: 'reset', crates: [c.id] }); else send({ t: 'crate', c: c.id, p: c.body.pos.toArray().map(r3), v: c.body.vel.toArray().map(r3), h: c.held }); }
function netProgress() { send({ t: 'prog', money: state.money, done: state.done }); }
function netEvent(text) { send({ t: 'evt', text }); }
// Ereignisse anderer Spieler in der eigenen Sprache anzeigen ('done|missionsId|Zeit')
function evtText(m) {
  const [k, id, time] = String(m.text || '').split('|');
  if (k === 'done') { const ms = MISSIONS.find(x => x.id === id); const n = ms ? tx(ms.title) : id; return L(`${m.name} completed “${n}” (${time}).`, `${m.name} hat „${n}“ geschafft (${time}).`); }
  return `${m.name} ${m.text}`;
}
function addRemote(info) {
  const pal = PALETTES[info.color % PALETTES.length];
  const r = { id: info.id, name: info.name, color: info.color, prog: info.prog || null, avatar: makeAvatar(info.look, info.name, pal[0]), look: info.look || null, body: makeBody(new Vector3(0, -50, 0), new Vector3(0.3, 0.9, 0.3), 'remote'), target: new Vector3(0, -50, 0), yaw: 0, pitch: 0, tyaw: 0, crouch: false, speed: 0, seen: false };
  r.portals = [new Portal(r.id, 0, pal[0]), new Portal(r.id, 1, pal[1])]; r.portals[0].partner = r.portals[1]; r.portals[1].partner = r.portals[0];
  net.players.set(r.id, r); if (info.s) applyRemoteState(r, info.s); return r;
}
function netLook() { send({ t: 'look', look: currentOutfit() }); }
function removeRemote(r) {
  disposeAvatar(r.avatar); if (r.scooter) scene.remove(r.scooter);
  for (const p of r.portals) { scene.remove(p.group); p.rt?.dispose(); const i = portals.indexOf(p); if (i >= 0) portals.splice(i, 1); }
  for (const c of crates) if (c.owner === r.id) { c.owner = 0; c.remote = null; c.remoteHeld = false; }
}
function applyRemoteState(r, s) {
  if (!s || !s.p) return;
  r.target.fromArray(s.p); r.tyaw = s.y || 0; r.pitch = s.pi || 0; r.crouch = !!s.c; r.holster = !!s.h; r.emote = s.e || null; r.sc = typeof s.sc === 'number' ? s.sc : null; r.sofa = Array.isArray(s.sf) && typeof s.sf[0] === 'number' ? { yaw: s.sf[0], kind: s.sf[1] === 2 ? 'sofaM' : 'sofaF' } : null; r.speed = s.v && r.sc == null ? Math.hypot(s.v[0], s.v[2]) : 0;
  r.body.half.y = r.crouch ? 0.55 : 0.9;
  if (!r.seen) { r.body.pos.copy(r.target); r.yaw = r.tyaw; r.seen = true; }
  (s.po || []).forEach((d, i) => {
    const p = r.portals[i]; if (!p) return;
    if (!d) { if (p.placed) p.close(); return; }
    const pos = new Vector3(d[0], d[1], d[2]), n = new Vector3(d[3], d[4], d[5]), up = new Vector3(d[6], d[7], d[8]);
    if (!p.placed || p.pos.distanceToSquared(pos) > 1e-4 || p.n.dot(n) < 0.999 || p.up.dot(up) < 0.999) { p.set(pos, n, up); burst(pos, p.color, 12, 3, 0.4); r.avatar.userData.aim = 0.6; r.avatar.userData.glowMat.color.copy(p.color); }
  });
}
function onNet(m) {
  switch (m.t) {
    case 'welcome':
      net.connected = true; net.id = m.id; net.color = m.color; setMyPalette(m.color);
      sharedOffset = m.time - performance.now() / 1000;
      for (const p of m.players) addRemote(p);
      for (const [id, s] of Object.entries(m.crates || {})) { const c = crates.find(x => x.id === id); if (c && s.p) { c.owner = s.o || 0; c.body.pos.fromArray(s.p); c.remote = { p: new Vector3().fromArray(s.p), v: new Vector3().fromArray(s.v || [0, 0, 0]) }; } }
      mpStatus(L(`Connected as <b>${esc(settings.name)}</b>. `, `Verbunden als <b>${esc(settings.name)}</b>. `) + (m.players.length ? L('Already here: ', 'Schon da: ') + m.players.map(p => esc(p.name)).join(', ') : L('Nobody else online yet.', 'Noch niemand sonst online.')));
      toast(L('Connected to the LAN server.', 'Mit dem LAN-Server verbunden.')); netProgress(); break;
    case 'look': { const r = net.players.get(m.id); if (r) { disposeAvatar(r.avatar); r.look = m.look; r.avatar = makeAvatar(m.look, r.name, PALETTES[r.color % PALETTES.length][0]); } break; }
    case 'join': addRemote(m); toast(L(`${m.name} has arrived in Palmera Bay.`, `${m.name} ist in Palmera Bay angekommen.`)); break;
    case 'leave': { const r = net.players.get(m.id); if (r) { toast(L(`${r.name} has left the game.`, `${r.name} hat das Spiel verlassen.`)); removeRemote(r); net.players.delete(m.id); } break; }
    case 'state': { const r = net.players.get(m.id); if (r) applyRemoteState(r, m.s); break; }
    case 'crate': { const c = crates.find(x => x.id === m.c); if (!c) break; if (player.held === c) { dropCrate(); } c.owner = m.id; c.remoteHeld = !!m.h; c.held = false; c.remote = { p: new Vector3().fromArray(m.p), v: new Vector3().fromArray(m.v) }; break; }
    case 'claim': { const c = crates.find(x => x.id === m.c); if (!c) break; if (player.held === c) { dropCrate(); toast(L(`${net.players.get(m.id)?.name || 'Someone'} took the crate from you.`, `${net.players.get(m.id)?.name || 'Jemand'} hat dir die Kiste abgenommen.`)); } c.owner = m.id; c.remoteHeld = true; if (!c.remote) c.remote = { p: c.body.pos.clone(), v: new Vector3() }; break; }
    case 'reset': for (const id of m.crates || []) { const c = crates.find(x => x.id === id); if (c) { resetCrate(c); c.remote = null; } } break;
    case 'chat': chatLine(m.name, m.text); break;
    case 'prog': { const r = net.players.get(m.id); if (r) r.prog = m.prog || { money: m.money, done: m.done || [] }; break; }
    case 'evt': toast(evtText(m)); break;
  }
}
function netTick(dt) {
  if (!net.connected) return;
  net.sendT -= dt;
  if (net.sendT <= 0) {
    net.sendT = 0.05;
    const b = player.body;
    send({ t: 'state', s: { p: b.pos.toArray().map(r3), y: r3(player.yaw), pi: r3(player.pitch), c: player.crouch, h: player.holster ? 1 : 0, e: player.emote ? player.emote.anim : 0, sc: player.ride ? r3(player.ride.yaw) : null, sf: SOFA.on ? [r3(SOFA.on.yaw), sofaPoseKind() === 'sofaM' ? 2 : 1] : 0, v: b.vel.toArray().map(v => Math.round(v * 10) / 10), po: myPortals.map(portalData) } });
  }
  net.crateT -= dt;
  if (net.crateT <= 0) {
    net.crateT = 1 / 15;
    for (const c of crates) {
      if (c.owner && c.owner !== net.id) continue;
      const moving = c.held || c.body.vel.lengthSq() > 0.01 || !c.body.onGround;
      if (moving || c.sentMoving) { if (!c.owner) { c.owner = net.id; } netCrate(c); c.sentMoving = moving; }
    }
  }
  for (const r of net.players.values()) {
    r.body.pos.lerp(r.target, Math.min(1, dt * 14));
    let dy = r.tyaw - r.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); r.yaw += dy * Math.min(1, dt * 14);
    const rr = r.sc != null && r.scooter ? { body: r.scooter.userData.body, lean: 0 } : null;
    if (r.sofa) animateAvatar(r.avatar, r.body.pos, r.sofa.yaw, 0, 0, false, dt, { anim: 'sit', relaxed: true, mpose: r.sofa.kind });   // Mitspieler sitzt auf dem Sofa
    else animateAvatar(r.avatar, r.sc != null ? _rp.copy(r.body.pos).setY(r.body.pos.y + 0.14) : r.body.pos, rr ? r.sc : r.yaw, r.pitch, r.speed, r.crouch, dt, { anim: r.emote || undefined, holster: !!r.holster, ride: rr });
  }
}
function chatLine(name, text) {
  const d = document.createElement('div'); d.innerHTML = `<b>${esc(name)}:</b> ${esc(text)}`; $('chatlog').appendChild(d);
  setTimeout(() => d.remove(), 12000); while ($('chatlog').children.length > 7) $('chatlog').firstChild.remove();
}
let chatOpen = false;
function openChat() {
  if (!net.connected) { toast(L('Chat is only available in multiplayer.', 'Chat gibt es nur im Mehrspieler.')); return; }
  chatOpen = true; const i = $('chatin'); i.classList.remove('hide'); i.value = ''; setTimeout(() => i.focus(), 0); keys.clear();
}
function closeChat(sendIt) {
  const i = $('chatin'); const txt = i.value.trim();
  if (sendIt && txt) { send({ t: 'chat', text: txt }); }
  i.classList.add('hide'); i.blur(); chatOpen = false; canvas.focus();
}

// ---------- Menüs ----------
let mode = 'title', menuBack = 'pTitle', fallbackLook = false, started = false, pauseT = 0;
const PANELS = ['pTitle', 'pPause', 'pKeys', 'pSet', 'pMP', 'pHelp', 'pAlbum'];
function verLine() { $('pVer').textContent = $('sVer').textContent = 'Rift City · Version ' + VERSION + (LAUNCHER && LAUNCHER.version ? ' · EXE ' + LAUNCHER.version : '') + ' · F9 = ' + L('debug values', 'Messwerte'); }
function showPanel(id) { for (const p of PANELS) $(p).classList.toggle('hide', p !== id); verLine(); $('menu').classList.remove('hide'); if (id === 'pKeys') buildBinds(); if (id === 'pHelp') buildHelp(); if (id === 'pSet') loadSetUI(); if (id === 'pAlbum') buildAlbum(); if (id === 'pMP') { mpSetupPanel(); $('mName').value = settings.name; $('mAddr').value = settings.addr || (location.protocol === 'http:' ? location.host : ''); if (!net.connected && !$('mpstatus').textContent) mpStatus(LAUNCHER ? L('Choose: are you the server, or are you joining someone?', 'Wähle: Bist du der Server, oder spielst du bei jemandem mit?') : location.protocol === 'http:' ? L('Ready. The server address is already filled in.', 'Bereit. Server-Adresse ist schon eingetragen.') : location.protocol === 'https:' ? L('Enter the address of the LAN server (e.g. 192.168.1.20:8080). Chrome then asks once whether this page may access your local network: allow it.', 'Trag die Adresse des LAN-Servers ein (z. B. 192.168.1.20:8080). Chrome fragt dann einmal, ob die Seite auf dein lokales Netzwerk zugreifen darf: Erlauben.') : L('Note: this page was not opened through the LAN server. Start the server and open its address in the browser.', 'Hinweis: Diese Seite wurde nicht über den LAN-Server geöffnet. Starte den Server und öffne dessen Adresse im Browser.')); } }
function hideMenu() { $('menu').classList.add('hide'); }
// Fehlschläge zählen: Nach Esc lässt der Browser die Maus erst nach einem Klick wieder einfangen – das ist kein Grund
// für die Ersatzsteuerung. Erst wenn es auch nach Klicks mehrmals scheitert, wird umgeschaltet.
let lockFails = 0;
let lockFailT = 0;
function lockFailed() { const t = performance.now(); if (t - lockFailT < 400) return; lockFailT = t; if (++lockFails >= 3) enableFallback(); else toast(L('Click into the picture to turn mouse look back on.', 'Klick ins Bild, um die Maussteuerung wieder einzuschalten.')); }
function lockPointer() {
  if (fallbackLook) return;
  if (!canvas.requestPointerLock) { enableFallback(); return; }
  try {
    const r = canvas.requestPointerLock({ unadjustedMovement: false });
    if (r && r.catch) r.catch(() => lockFailed());
  } catch (e) { lockFailed(); }
}
function enableFallback() {
  if (fallbackLook) return; fallbackLook = true;
  toast(L('The mouse cannot be captured here: look around by moving the mouse or with the arrow keys. Esc = pause.', 'Maus kann hier nicht eingefangen werden: Blick per Mausbewegung oder Pfeiltasten. Esc = Pause.'));
  if (mode === 'pause') resume();
}
// Ladebildschirm nach dem ersten „Spielen“: bleibt, bis keine neuen Shader mehr kompiliert werden und die meisten Figuren geladen sind
// (höchstens 12 s). Dahinter läuft schon der Umzug nach Hause, so sieht man die Plaza beim Weiterspielen nicht.
function bootCover() {
  if (window.RIFT && window.RIFT.paused) return;   // Testlauf ohne eigene Bildschleife
  const el = $('boot2'), bar = $('boot2Bar'); el.classList.remove('hide');
  $('boot2Txt').textContent = L('Palmera Bay is loading …', 'Palmera Bay lädt …');
  try { renderer.compileAsync(scene, camera).catch(() => {}); } catch (e) {}
  warmPortalShaders();
  const t0 = performance.now(); let prev = t0, last = -1, stable = 0;
  const step = () => {
    const now = performance.now(), t = (now - t0) / 1000, dt = (now - prev) / 1000; prev = now;
    const pn = renderer.info.programs.length; if (pn !== last) { last = pn; stable = 0; } else stable += dt;
    const ready = npcs.length ? npcs.filter(n => n.ready).length / npcs.length : 1;
    bar.style.width = Math.round(Math.min(1, Math.max(t / 12, ready * 0.7 + Math.min(1, stable / 1.5) * 0.3)) * 100) + '%';
    if ((t > 1.5 && stable > 1.5 && ready > 0.85) || t > 12) { bar.style.width = '100%'; setTimeout(() => el.classList.add('hide'), 250); return; }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function play() {
  initAudio(); preloadVoices(); hideMenu(); $('hud').classList.remove('hide');
  if (!started) {
    bootCover();
    started = true; respawn(AREA.spawn); player.checkpoint = { pos: AREA.spawn.pos.clone(), yaw: 0 };
    if (HAD_SAVE && state.welcomed && state.outfitChosen && !net.connected) setTimeout(() => { if (mode === 'play' && !mission && !HOME.in) enterHome(state.villa ? 'villa' : state.pent ? 'pent' : 'apt'); }, 60);   // Weiterspiel: wer das Penthouse hat, startet dorten beginnt in der Wohnung
  }
  setTimeout(warmPortalShaders, 1500);
  mode = 'play';
  if (!state.outfitChosen) { openWardrobe(true); return; }
  if (!state.welcomed) { state.welcomed = true; saveProgress(); showHelp(L(`Welcome to Palmera Bay, <b>${esc(charName(state.char))}</b>! Walk with ${K('forward')}${K('left')}${K('back')}${K('right')} to the yellow marker <b>1</b> (map bottom left). ${K('view')} switches to the over-the-shoulder view, ${K('map')} opens the big map.`, `Willkommen in Palmera Bay, <b>${esc(charName(state.char))}</b>! Lauf mit ${K('forward')}${K('left')}${K('back')}${K('right')} zur gelben Markierung <b>1</b> (Karte unten links). ${K('view')} wechselt zur Schulteransicht, ${K('map')} zeigt die große Karte.`), 12); }
  lockPointer(); canvas.focus();
}
function resume() { hideMenu(); mode = 'play'; lockPointer(); canvas.focus(); }
function pause() { if (mode !== 'play') return; pauseT = performance.now(); photoMode(false); mode = 'pause'; keys.clear(); if (document.pointerLockElement) document.exitPointerLock(); showPanel('pPause'); menuBack = 'pPause'; }
document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && mode === 'play' && !fallbackLook && !PHONE.hand) { if (chatOpen) closeChat(false); pause(); } });
document.addEventListener('pointerlockerror', () => lockFailed());
document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement) lockFails = 0; });

$('bPlay').onclick = () => { menuBack = 'pPause'; play(); };
$('bResume').onclick = resume;
$('bWard').onclick = () => openWardrobe();
$('bRestart').onclick = () => { resume(); restartAtCheckpoint(); };
$('bHome').onclick = () => { if (mission) endMission(false, L('Cancelled.', 'Abgebrochen.')); resume(); fadeTo(() => { player.checkpoint = { pos: AREA.spawn.pos.clone(), yaw: 0 }; respawn(); }); };
for (const [b, p] of [['bMP', 'pMP'], ['bMP2', 'pMP'], ['bKeys', 'pKeys'], ['bKeys2', 'pKeys'], ['bSet', 'pSet'], ['bSet2', 'pSet'], ['bHelp', 'pHelp'], ['bHelp2', 'pHelp'], ['bAlbum', 'pAlbum']]) $(b).onclick = () => { menuBack = mode === 'title' ? 'pTitle' : 'pPause'; showPanel(p); };
document.querySelectorAll('.back').forEach(b => b.onclick = () => { bindWait = null; showPanel(menuBack); });
$('mConnect').onclick = netConnect; $('mDisc').onclick = netDisconnect;

// Tastenbelegung
let bindWait = null;
function buildBinds() {
  const el = $('binds'), head = L('<b>Action</b><b>Key 1</b><b>Key 2</b><span></span>', '<b>Aktion</b><b>Taste 1</b><b>Taste 2</b><span></span>');
  // zwei Spalten nebeneinander, damit alles ohne Scrollen auf den Bildschirm passt
  const row = ([a, label]) => `<span>${esc(tx(label))}</span>` + [0, 1].map(i => `<button class="k${bindWait && bindWait[0] === a && bindWait[1] === i ? ' wait' : ''}" data-a="${a}" data-i="${i}">${bindWait && bindWait[0] === a && bindWait[1] === i ? L('Press a key …', 'Taste drücken …') : esc(keyName(settings.binds[a][i]))}</button>`).join('') + `<button class="x" data-clear="${a}" title="${L('Clear', 'Leeren')}" aria-label="${esc(tx(label))} ${L('clear', 'leeren')}">✕</button>`;
  const half = Math.ceil(ACTIONS.length / 2);
  el.className = 'bindcols';
  el.innerHTML = [ACTIONS.slice(0, half), ACTIONS.slice(half)].map(part => `<div class="binds">${head}${part.map(row).join('')}</div>`).join('');
  el.querySelectorAll('.k').forEach(b => b.onclick = e => { e.stopPropagation(); if (performance.now() - lastAssign < 400) return; bindWait = [b.dataset.a, +b.dataset.i]; buildBinds(); });
  el.querySelectorAll('.x').forEach(b => b.onclick = () => { settings.binds[b.dataset.clear] = ['', '']; saveSettings(); buildBinds(); });
}
function assignBind(code) {
  const [a, i] = bindWait; bindWait = null;
  let moved = '';
  for (const [o, label] of ACTIONS) for (let k = 0; k < 2; k++) if (settings.binds[o][k] === code && !(o === a && k === i)) { settings.binds[o][k] = ''; moved = tx(label); }
  settings.binds[a][i] = code; saveSettings(); buildBinds();
  $('bindmsg').textContent = moved ? L(`“${keyName(code)}” was assigned to “${moved}” before and has been removed there.`, `„${keyName(code)}“ war vorher „${moved}“ zugeordnet und wurde dort entfernt.`) : '';
}
document.querySelectorAll('[data-preset]').forEach(b => b.onclick = () => { settings.binds = JSON.parse(JSON.stringify(PRESETS[b.dataset.preset])); saveSettings(); buildBinds(); $('bindmsg').textContent = L('Preset applied.', 'Vorlage übernommen.'); });
function buildHelp() {
  const rows = [['portalA', L('Portal 1 (cyan); holding a crate: throw', 'Portal 1 (Cyan); mit Kiste in der Hand: werfen')], ['portalB', L('Portal 2 (pink)', 'Portal 2 (Pink)')], ['use', L('Pick up/put down crates, press switches, talk to people', 'Kiste aufheben/ablegen, Schalter drücken, Leute ansprechen')], ['jump', L('Jump', 'Springen')], ['crouch', L('Crouch', 'Ducken')], ['sprint', L('Run (normal speed is a brisk walk)', 'Rennen (normal geht die Figur zügig)')], ['closePortals', L('Close your portals', 'Eigene Portale schließen')], ['holster', L('Put the launcher away / take it out (clicking takes it out automatically)', 'Launcher wegstecken / ziehen (beim Klicken kommt er von selbst wieder)')], ['restart', L('Hold: back to the checkpoint', 'Gedrückt halten: zurück zum Kontrollpunkt')], ['view', L(`First person / over-the-shoulder view (hold the mouse wheel button or ${bindLabel('orbit')} and move the mouse to look at your character from all sides)`, `Ich-Ansicht / Schulteransicht (Mausrad-Taste oder ${bindLabel('orbit')} halten und Maus bewegen: Figur von allen Seiten ansehen)`)], ['map', L('Map & player list', 'Karte & Spielerliste')], ['radio', 'Radio RIFT FM'], ['radioNext', L('Radio: next song', 'Radio: nächster Song')], ['wave', L('Wave (people wave back)', 'Winken (Leute winken zurück)')], ['cheer', L('Cheer', 'Jubeln')], ['photo', L('Photo mode: click = photo, mouse wheel = zoom', 'Fotomodus: Klick = Foto, Mausrad = Zoom')], ['notes', L('Phone in your hand: tap apps (notes, navigation, radio, camera), scroll with the mouse wheel; press again to put it away', 'Handy in die Hand: Apps antippen (Notizen, Navi, Radio, Kamera), mit dem Mausrad scrollen; nochmal drücken legt es weg')], ['chat', L('Chat (multiplayer)', 'Chat (Mehrspieler)')]];
  $('helpkeys').innerHTML = `<b>${esc(bindLabel('forward'))} ${esc(bindLabel('left'))} ${esc(bindLabel('back'))} ${esc(bindLabel('right'))}</b><span>${L('Walk, mouse = look around', 'Laufen, Maus = Umsehen')}</span>` + rows.map(([a, t]) => `<b>${esc(bindLabel(a))}</b><span>${t}</span>`).join('');
  $('helplinks').innerHTML = L('Always the latest version online: ', 'Immer die neueste Version online: ') + '<a href="https://cappy0815.github.io/riftcity/" target="_blank" rel="noopener">cappy0815.github.io/riftcity</a> · ' + L('More projects: ', 'Weitere Projekte: ') + '<a href="https://cappy0815.github.io/" target="_blank" rel="noopener">cappy0815.github.io</a>';
}
// Einstellungen
// Augenhöhe über der Körpermitte (Füße + 0,9): alte Figuren 0,7 (Kamera 1,60 m). Neue Figuren (MakeHuman) sind je nach Person und Absatz
// 1,25–1,68 m bis zum Hals groß: Kamera wie bei den alten Figuren 14,5 cm über dem Hals, gemessen einmal im Stehen, höchstens 1,78 m.
function eyeStand() {
  const U = myAvatar && myAvatar.userData;
  if (!U || !U.mh || !U.ready || !U.bones || !U.bones.Bip01_Neck) return 0.7;
  if (U.eyeH == null) {
    const b = player.body;
    if (player.crouch || SOFA.on || player.ride || player.car || !b.onGround || Math.hypot(b.vel.x, b.vel.z) > 0.3) return player.eye > 0.4 && !player.crouch ? player.eye : 0.7;
    myAvatar.updateMatrixWorld(true); U.eyeH = clamp(U.bones.Bip01_Neck.getWorldPosition(_eyeV).y - myAvatar.position.y + 0.145, 1.35, 1.78);
  }
  return U.eyeH - 0.9;
}
const _eyeV = new Vector3();
function loadSetUI() { $('sMhBeta').checked = !!settings.mhBeta; $('sAutoCam').checked = settings.autoCam !== false; $('sLang').value = settings.lang === 'de' ? 'de' : 'en'; $('sSens').value = settings.sens; $('sInv').checked = settings.invertY; $('sFov').value = settings.fov; $('sBob').checked = settings.bob; $('sQ').value = settings.quality; $('sVol').value = settings.volume; $('sMus').value = settings.music; $('sVoice').checked = settings.voices !== false; $('sNat').checked = settings.natVoices !== false; $('sPower').checked = settings.power !== false; $('sInvZoom').checked = !!settings.invZoom; natInfo(); }
// Sprache umschalten (Schilder in der Stadt wechseln beim nächsten Start)
function applyLang() {
  const de = settings.lang === 'de';
  document.documentElement.classList.toggle('de', de); document.documentElement.lang = de ? 'de' : 'en';
  $('mAddr').placeholder = L('e.g. 192.168.1.20:8080', 'z. B. 192.168.1.20:8080');
  document.title = 'Rift City – Palmera Bay';
}
applyLang();
$('sLang').onchange = e => {
  settings.lang = e.target.value === 'de' ? 'de' : 'en'; saveSettings(); applyLang(); stopSpeech(); if (audio.ctx) preloadVoices();
  buildHelp(); if (!$('ward').classList.contains('hide')) buildWardUI();
  toast(L('Language: English. Street signs switch at the next start.', 'Sprache: Deutsch. Die Schilder in der Stadt wechseln beim nächsten Start.'));
};
// Kiosk-Modus (RiftCity-Start.cmd): Knopf zum Beenden
const KIOSK = /[?&]kiosk=1/.test(location.search);
function exitGame() {
  saveProgress(); saveSettings(); stopSpeech();
  $('byebye').classList.remove('hide');
  // 1. Startskript über den lokalen Server bitten, das Fenster zu schließen  2. Fenster selbst schließen
  try { fetch('/__quit', { cache: 'no-store', keepalive: true }).catch(() => { }); } catch (e) { }
  setTimeout(() => { try { window.close(); } catch (e) { } }, 250);
  setTimeout(() => { $('byebye').classList.add('hide'); toast(L('If the window stays open: press Alt+F4.', 'Falls das Fenster offen bleibt: Alt+F4 drücken.')); }, 3500);
}
if (KIOSK) for (const id of ['bExit', 'bExit2', 'kExit']) { $(id).classList.remove('hide'); $(id).onclick = exitGame; }
$('sMhBeta').onchange = e => { settings.mhBeta = e.target.checked; saveSettings(); rebuildMyAvatar(); netLook(); };
$('sAutoCam').onchange = e => { settings.autoCam = e.target.checked; saveSettings(); if (!settings.autoCam) CAM.auto = null; };
$('sVoice').onchange = e => { settings.voices = e.target.checked; saveSettings(); if (!settings.voices) stopSpeech(); };
$('sNat').onchange = e => { settings.natVoices = e.target.checked; saveSettings(); stopSpeech(); natInfo(); };
$('sPower').onchange = e => { settings.power = e.target.checked; saveSettings(); };
$('sInvZoom').onchange = e => { settings.invZoom = e.target.checked; saveSettings(); };
$('sSens').oninput = e => { settings.sens = +e.target.value; saveSettings(); };
$('sInv').onchange = e => { settings.invertY = e.target.checked; saveSettings(); };
$('sFov').oninput = e => { settings.fov = +e.target.value; saveSettings(); };
$('sBob').onchange = e => { settings.bob = e.target.checked; saveSettings(); };
$('sQ').onchange = e => { settings.quality = e.target.value; saveSettings(); applyQuality(); };
$('sVol').oninput = e => { settings.volume = +e.target.value; saveSettings(); if (audio.sfx) audio.sfx.gain.value = settings.volume; };
$('sMus').oninput = e => { settings.music = +e.target.value; saveSettings(); if (audio.music) audio.music.gain.value = settings.music; };
// Alles zurücksetzen: alle gespeicherten Daten dieses Spiels im Browser löschen und neu laden (zwei Klicks)
$('sWipe').onclick = () => {
  const b = $('sWipe');
  if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = L('Delete everything? Click again', 'Wirklich alles löschen? Nochmal klicken'); setTimeout(() => { if (b.dataset.sure) { delete b.dataset.sure; b.textContent = L('Reset everything', 'Alles zurücksetzen'); } }, 5000); return; }
  WIPED = true;
  try { for (const k of Object.keys(localStorage)) if (k.startsWith('riftcity.')) localStorage.removeItem(k); } catch (e) { }
  try { sessionStorage.clear(); } catch (e) { }
  b.textContent = L('Deleted, restarting …', 'Gelöscht, Neustart …');
  setTimeout(() => location.reload(), 400);
};
$('sReset').onclick = () => { const b = $('sReset'); if (b.dataset.sure) { state.money = 0; state.done = []; state.cash = []; state.best = {}; saveProgress(); for (const p of pickups) { p.taken = false; p.mesh.visible = true; } b.textContent = L('Reset done', 'Zurückgesetzt'); delete b.dataset.sure; netProgress(); } else { b.dataset.sure = 1; b.textContent = L('Sure? Click again', 'Wirklich? Nochmal klicken'); } };
function applyQuality() {
  Q = QUALITY[settings.quality] || QUALITY.mittel;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, Q.pr));
  renderer.setSize(innerWidth, innerHeight, false);
  sun.castShadow = Q.shadow > 0;
  if (Q.shadow) { sun.shadow.mapSize.set(Q.shadow, Q.shadow); sun.shadow.map?.dispose(); sun.shadow.map = null; }
  for (const p of portals) if (p.rt) { p.rt.dispose(); p.rt = null; }
  scene.traverse(o => { if (o.material && o.material.needsUpdate !== undefined && o.isMesh) o.material.needsUpdate = true; });
  buildPost();
}

// ---------- Fehlersuche: F9 zeigt Messwerte und die letzten Fehler ----------
const DBG = { on: false, errs: [], t: 0, frames: 0, fps: 0, steps: 0, ymin: 1e9, ymax: -1e9 };
addEventListener('error', e => { DBG.errs.unshift((e.message || String(e.error)).slice(0, 140) + (e.lineno ? ' @' + e.lineno : '')); DBG.errs.length = Math.min(DBG.errs.length, 4); });
addEventListener('unhandledrejection', e => { DBG.errs.unshift(('Promise: ' + (e.reason && e.reason.message || e.reason)).slice(0, 140)); DBG.errs.length = Math.min(DBG.errs.length, 4); });
function updateDebug(dt) {
  if (!DBG.on) return;
  DBG.frames++; DBG.t += dt; const b = player.body; DBG.ymin = Math.min(DBG.ymin, b.pos.y); DBG.ymax = Math.max(DBG.ymax, b.pos.y);
  if (DBG.t < 0.5) return;
  DBG.fps = Math.round(DBG.frames / DBG.t);
  const g = b.groundBox, ks = [...keys].join(' ') || '–';
  $('dbg').textContent = `Rift City ${VERSION} · ${DBG.fps} fps · ${navigator.userAgent.match(/(Edg|Chrome|Firefox)\/[\d.]+/)?.[0] || ''}\n`
    + `pos ${b.pos.x.toFixed(2)} ${b.pos.y.toFixed(3)} ${b.pos.z.toFixed(2)} · y min/max ${DBG.ymin.toFixed(3)}/${DBG.ymax.toFixed(3)}\n`
    + `vel ${b.vel.x.toFixed(2)} ${b.vel.y.toFixed(2)} ${b.vel.z.toFixed(2)} · Boden ${b.onGround ? 'ja' : 'NEIN'} ${g ? (g.mat || g.tag || 'box') + ' ' + g.max.y.toFixed(2) : ''}\n`
    + `ducken ${player.crouch ? 'JA' : 'nein'} · Auge ${player.eye.toFixed(2)} · Ansicht ${settings.third ? 'Schulter' : 'Ich'} · Tasten: ${ks}\n`
    + `Figur ${state.char} ${JSON.stringify(currentOutfit()).slice(0, 120)}\n`
    + (DBG.errs.length ? 'Fehler:\n' + DBG.errs.join('\n') : 'keine Fehler');
  DBG.t = 0; DBG.frames = 0; DBG.ymin = 1e9; DBG.ymax = -1e9;
}
// ---------- Eingabe-Ereignisse ----------
addEventListener('keydown', e => {
  if (e.code === 'F9') { e.preventDefault(); DBG.on = !DBG.on; $('dbg').classList.toggle('hide', !DBG.on); return; }
  if (bindWait) { e.preventDefault(); if (e.code === 'Escape') { bindWait = null; buildBinds(); } else assignBind(e.code); return; }
  if (chatOpen) { if (e.code === 'Enter') { e.preventDefault(); closeChat(true); } else if (e.code === 'Escape') { e.preventDefault(); closeChat(false); } return; }
  // Esc in den Menüs: eine Ebene zurück, im Pausenmenü zurück ins Spiel
  if (e.code === 'Escape' && (mode === 'pause' || mode === 'title') && performance.now() - pauseT > 450) {
    e.preventDefault(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    const open = PANELS.find(p => !$(p).classList.contains('hide'));
    if (open && open !== 'pPause' && open !== 'pTitle') { bindWait = null; showPanel(menuBack); sfx.ui('click'); }
    else if (open === 'pPause') resume();
    return;
  }
  if (e.target && e.target.tagName === 'INPUT') return;
  if (mode === 'wardrobe' && e.code === 'Escape') { e.preventDefault(); closeWardrobe(true); return; }
  if (mode === 'jobs') { if (e.code === 'Escape' || settings.binds.use.includes(e.code)) { e.preventDefault(); jbClose(); } return; }
  if (mode === 'pose') {
    if (e.code === 'Escape' || settings.binds.use.includes(e.code)) { e.preventDefault(); endPose(); return; }
    if (settings.binds.photo.includes(e.code) || e.code === 'Space') { e.preventDefault(); if (!(POSE.selfie > 0)) POSE.selfie = 0.6; return; }   // Spiegel-Selfie: Handy hoch, dann Foto
    const k = +e.key; if (k >= 1 && k <= POSES().length) { POSE.anim = POSES()[k - 1][0]; buildPoseUI(); return; }
    codeDown(e.code); return;
  }
  if (mode === 'play') {
    // Handy: Taste nimmt es in die Hand / legt es weg (direkt hier, damit die Maus danach wieder eingefangen werden darf)
    if (!e.repeat && settings.binds.notes.includes(e.code)) { e.preventDefault(); phoneHand(!PHONE.hand); return; }
    if (PHONE.hand && e.code === 'Escape') { e.preventDefault(); phoneHand(false); return; }
    if (e.code === 'Escape' && fallbackLook) { pause(); return; }
    if (isBound(e.code) || e.code === 'Tab' || e.code === 'Space') e.preventDefault();
    codeDown(e.code);
  }
});
addEventListener('keyup', e => { codeUp(e.code); });
addEventListener('blur', () => keys.clear());
canvas.addEventListener('mousedown', e => {
  if (mode === 'wardrobe' || mode === 'pose') { ward.drag = true; return; }
  if (mode !== 'play') return;
  if (PHONE.hand) { phoneHand(false); return; }   // Klick ins Spiel legt das Handy weg
  if (!document.pointerLockElement && !fallbackLook) { lockPointer(); return; }
  e.preventDefault(); codeDown('Mouse' + e.button);
});
addEventListener('mouseup', e => { codeUp('Mouse' + e.button); ward.drag = false; });
let lastAssign = 0;
addEventListener('mousedown', e => {
  if (!bindWait) return;
  const k = e.target.closest ? e.target.closest('.k') : null;
  if (k && !(k.dataset.a === bindWait[0] && +k.dataset.i === bindWait[1])) return;
  if (!k && e.target.closest && e.target.closest('button')) return;
  e.preventDefault(); e.stopPropagation(); lastAssign = performance.now(); assignBind('Mouse' + e.button);
}, true);
addEventListener('contextmenu', e => { if (mode === 'play' || bindWait) e.preventDefault(); });
addEventListener('mousemove', e => { if (mode === 'wardrobe' && ward.drag) ward.spin += (e.movementX || 0) * 0.012; if (mode === 'pose' && ward.drag) POSE.spin += (e.movementX || 0) * 0.012; if (mode === 'play' && (document.pointerLockElement === canvas || (fallbackLook && e.buttons === 0))) { mouseDX += e.movementX || 0; mouseDY += e.movementY || 0; } });
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); buildPost(); });

// ---------- Hauptschleife ----------
const STEP = 1 / 120;
let acc = 0, T = 0, last = performance.now(), stepSound = 0, moneyAnim = state.money;
function gatherInput() {
  return { fwd: (isDown('forward') ? 1 : 0) - (isDown('back') ? 1 : 0), side: (isDown('right') ? 1 : 0) - (isDown('left') ? 1 : 0), jump: pressed.has('jump') || isDown('jump') && false, jumpHeld: isDown('jump'), crouch: isDown('crouch'), sprint: isDown('sprint') };
}
// Untergrund für Schrittgeräusche
function surfaceOf(g, p) {
  if (!g) return 'stone';
  if (g.terrain && p) {   // Valley: Platz am Taleingang und Straßen/Zufahrten = Stein, sonst Wiese
    if (p.x > VSQ.x0 && p.x < VSQ.x1 && p.z > VSQ.z0 && p.z < VSQ.z1) return 'stone';
    if (VAL.roads.some(R => roadProj(R, p.x, p.z).d < (R === VAL.road ? 4.6 : 2.9))) return 'stone';
    return 'grass';
  }
  const m = g.top || g.mat;
  if (m === 'grass' || m === 'sand' || m === 'hedge' || m === 'dirt') return 'grass';
  if (m === 'metal' || m === 'container' || m === 'fence' || m === 'grate') return 'metal';
  if (m === 'wood' || m === 'deck' || m === 'parquet' || m === 'floor') return 'wood';
  return 'stone';
}
function tick(dt) {
  T += dt;
  if (mode === 'play' && !chatOpen) {
    const s = 0.0022 * settings.sens * (photo.on ? photo.fov / settings.fov : 1 / ZOOM.level);
    // Außenansicht + Umkreisen-Taste (Mausrad-Klick oder B) gedrückt: Maus dreht die Kamera um die Figur (von allen Seiten ansehen), die Figur selbst bleibt stehen
    const orbit = (settings.third && !player.car && !photo.on && isDown('orbit')) || (photo.on && photo.orb);
    if (orbit) {
      CAM.fy = (CAM.fy || 0) - mouseDX * s; CAM.fp = clamp((CAM.fp || 0) - mouseDY * s * (settings.invertY ? -1 : 1), -1.1 - player.pitch, 1.2 - player.pitch);
      if (Math.abs(mouseDX) + Math.abs(mouseDY) > 3) CAM.freeUsed = true;   // erst bei echter Mausbewegung: dann nicht mehr ducken
    } else {
      player.yaw -= mouseDX * s; player.pitch -= mouseDY * s * (settings.invertY ? -1 : 1);
      CAM.freeUsed = false;
      if (CAM.fy || CAM.fp) { CAM.fy = Math.atan2(Math.sin(CAM.fy || 0), Math.cos(CAM.fy || 0)); const k = Math.min(1, dt * 5); CAM.fy -= CAM.fy * k; CAM.fp = (CAM.fp || 0) * (1 - k); if (Math.abs(CAM.fy) < 0.003 && Math.abs(CAM.fp) < 0.003) CAM.fy = CAM.fp = 0; }
    }
    const ks = 2.2 * dt; player.yaw += ((isDown('lookLeft') ? 1 : 0) - (isDown('lookRight') ? 1 : 0)) * ks; player.pitch += ((isDown('lookUp') ? 1 : 0) - (isDown('lookDown') ? 1 : 0)) * ks;
    player.pitch = clamp(player.pitch, -1.55, 1.55);
  }
  if (mode === 'play' && !chatOpen && photo.on) {
    if (pressed.has('portalA') || pressed.has('use')) photo.capture = true;
    if (pressed.has('photo') || pressed.has('portalB')) photoMode(false);
    else if (pressed.has('orbit') && !player.car) photoOrbit();
  } else if (mode === 'play' && !chatOpen) {
    if (pressed.has('photo')) photoMode(true);
    if (pressed.has('portalA')) firePortal(0);
    if (pressed.has('portalB')) firePortal(1);
    if (pressed.has('use')) useAction();
    if (pressed.has('closePortals')) closeMyPortals(L('Portals closed.', 'Portale geschlossen.'));
    if (pressed.has('holster')) toggleHolster();
    if (pressed.has('radio')) radioToggle();
    if (pressed.has('radioNext')) radioNext();
    for (const k of ['wave', 'cheer']) if (pressed.has(k) && !player.held && player.dead <= 0) { player.emote = { anim: k, t: k === 'wave' ? 2.2 : 2.6 }; npcSeeEmote(k); if (!settings.third) toast(k === 'wave' ? 'Du winkst.' : 'Du jubelst!'); }
    if (pressed.has('chat')) openChat();
    if (pressed.has('view')) { CAM.auto = null; setThird(!(settings.third && !CAM.toFP), false); }
    if (isDown('restart') && player.dead <= 0) { player.restartHold += dt; if (player.restartHold > 0.8) { player.restartHold = -10; restartAtCheckpoint(); } }
    else if (!isDown('restart')) player.restartHold = 0;
    $('hold').style.opacity = player.restartHold > 0.05 ? 1 : 0; $('holdbar').style.width = clamp(player.restartHold / 0.8, 0, 1) * 100 + '%';
    $('board').classList.toggle('hide', !isDown('map')); if (isDown('map')) drawBigMap();
  }
  mouseDX = mouseDY = 0;
  const input = mode === 'play' && !chatOpen && !photo.on ? gatherInput() : { fwd: 0, side: 0, jump: false, crouch: false, sprint: false };
  pressed.clear();
  if (mode === 'play') {
    acc = Math.min(acc + dt, 0.1);
    let first = true;
    while (acc >= STEP) { playerStep(STEP, Object.assign({}, input, { jump: first && input.jump })); updateHeld(STEP); updateCrates(STEP); acc -= STEP; first = false; }
    if (player.dead > 0) {
      player.dead -= dt;
      if (player.dead < 0.55 && !player.respawned) { player.respawned = true; respawn(); }
      if (player.dead <= 0) { player.respawned = false; $('fade').style.opacity = 0; $('hurt').style.boxShadow = 'inset 0 0 160px 40px rgba(255,30,30,0)'; }
    }

    updateMissions(dt); updateHarbor2(dt); updateBroScoots(dt); updateNote(dt); flashTick(dt); updatePower(dt); updateWatch(dt); updateTower(dt); updateValley(dt); updateEstate(dt); updateBoutique(dt); updateDealer(dt); updateShower(dt); updateMhTest(dt); updateJobs(dt); updateCars(dt); updateDebug(dt); updateTime(dt); updateIndoorCam(); updateSky(dt); updateDogs(dt); updateBirds(dt); updateSungate(dt); updateHome(dt); updateFun(dt); updateDistrict(dt); updateSecrets(dt); updateScooters(dt);
    const b = player.body, hs = Math.hypot(b.vel.x, b.vel.z);
    const bd = Math.hypot(b.pos.x - AREA.boutique.x, b.pos.z - AREA.boutique.z);
    if (bd < 1.2 && !ward.inside && player.dead <= 0 && Math.abs(b.pos.y - 1.05) < 0.6) { ward.inside = true; openWardrobe(); }
    if (bd > 2) ward.inside = false;
    if (b.onGround && hs > 1 && !player.ride && !player.car) { stepSound -= dt * hs; if (stepSound <= 0) { countStat('steps', 2); stepSound = player.crouch ? 0.8 : hs > 5 ? 1.95 : hs > 3.5 ? 1.2 : 0.95; sfx.step(surfaceOf(b.groundBox, b.pos), player.crouch ? 0.18 : hs > 7 ? 0.5 : 0.36); } }
  }
  syncCrateMeshes();
  updateTraffic(dt);
  updateNPCs(dt);
  updateAudio(dt);
  updateEntities(dt, T);
  updateParticles(dt);
  netTick(dt);
  for (const p of portals) {
    p.uni.t.value = T;
    if (p.placed) { p.openT = Math.min(1, p.openT + dt * 4); p.uni.open.value = 1 - (1 - p.openT) ** 3; }
    else if (p.closing > 0) { p.closing -= dt * 4; p.uni.open.value = Math.max(0.001, p.closing); if (p.closing <= 0) p.group.visible = false; }
    p.cup.visible = p.placed && camera.position.distanceTo(p.pos) < 2.5;
    p.light.material.opacity = 0.3 * p.uni.open.value;
  }
  if (tracerT > 0) { tracerT -= dt; tracer.material.opacity = Math.max(0, tracerT / 0.12); if (tracerT <= 0) tracer.visible = false; }
  boutiqueMarker.userData.arrow.rotation.y += dt * 2; boutiqueMarker.visible = mode !== 'wardrobe';
  TEX.water.offset.x += dt * 0.006; TEX.water.offset.y += dt * 0.004;
  updateCamera(dt);
  updateHUD(dt);
  if (KIOSK) { const on = !$('menu').classList.contains('hide'); if (on !== kExitOn) { kExitOn = on; $('kExit').style.display = on ? 'flex' : 'none'; } }
}
let kExitOn = null;
let camDist = 3.2;
const _rp = new Vector3();
const _cp = new Vector3(), _cd = new Vector3();
function updateCamera(dt) {
  const b = player.body;
  if (settings.third || mode === 'wardrobe' || mode === 'pose' || SHOWER.on || SLEEP.on) camera.layers.enable(2); else camera.layers.disable(2);
  if (viewHand) viewHand.rotation.x = lerp(viewHand.rotation.x, 0, Math.min(1, dt * 10));
  const inAir = !player.body.onGround && Math.abs(player.body.vel.y) > 2;
  if (mode === 'title') {
    const a = T * 0.04;
    camera.position.set(Math.sin(a) * 70, 34 + Math.sin(T * 0.1) * 4, Math.cos(a) * 70 + 10);
    camera.lookAt(0, 6, -20); viewModel.visible = false; if (fpBody) fpBody.visible = false;
  } else if (mode === 'pose') {   // vor dem Spiegel: Kamera hinter der Figur, Blick in den Spiegel
    viewModel.visible = false; myAvatar.visible = true; if (fpBody) fpBody.visible = false;
    const M = POSE.M, n = POSE.n, side = _cd.set(n.z, 0, -n.x);
    POSE.spin += ((isDown('left') ? 1 : 0) - (isDown('right') ? 1 : 0)) * dt * 2.2;
    const mp = POSE.anim.startsWith('m_') ? POSE.anim.slice(2) : null, selfie = POSE.selfie > 0;
    if (selfie) POSE.selfie -= dt;
    // Spiegel-Selfie: Figur schaut in den Spiegel und hält das Handy vors Gesicht; das Foto entsteht aus Sicht des Handys
    animateAvatar(myAvatar, b.pos, selfie ? POSE.face : POSE.face + POSE.spin + (mp === 'shoulder' ? 2.4 : 0), 0, 0, false, dt, { relaxed: true, anim: selfie || mp || POSE.anim === 'idle' ? undefined : POSE.anim, mpose: selfie ? 'selfie' : mp });
    const ph = posePhone(); ph.visible = selfie;
    const feet = b.pos.y - 0.9;
    if (selfie && myAvatar.userData.bones?.Bip01_R_Hand) {
      const toM = _cd2.set(-n.x, 0, -n.z); myAvatar.userData.bones.Bip01_R_Hand.getWorldPosition(ph.position);
      ph.position.addScaledVector(toM, 0.05).y += 0.04; ph.lookAt(_cd3.copy(ph.position).add(toM));
      if (POSE.selfie <= 0) { camera.position.copy(ph.position).addScaledVector(toM, 0.03); camera.lookAt(_cd3.copy(camera.position).addScaledVector(toM, 2).setY(camera.position.y - 0.12)); POSE.shot = true; photo.capture = true; }
      else { camera.position.set(b.pos.x + n.x * 1.15 + side.x * 0.42, feet + 1.62, b.pos.z + n.z * 1.15 + side.z * 0.42); camera.lookAt(M.x - side.x * 0.1, 1.3, M.z - side.z * 0.1); }
    } else {
      camera.position.set(b.pos.x + n.x * 1.15 + side.x * 0.42, feet + 1.62, b.pos.z + n.z * 1.15 + side.z * 0.42);
      camera.lookAt(M.x - side.x * 0.1, 1.3, M.z - side.z * 0.1);
    }
  } else if (mode === 'wardrobe') {
    viewModel.visible = false; myAvatar.visible = true;
    if (fpBody) fpBody.visible = false;   // Körper der Ich-Ansicht ausblenden (sonst stehen seine Greif-Arme im Kleiderschrank mit im Bild)
    if (!ward.drag) ward.spin += dt * 0.2;
    animateAvatar(myAvatar, b.pos, ward.yaw + ward.spin, 0, 0, player.crouch, dt, { relaxed: !ward.showL });
    const feet = b.pos.y - (player.crouch ? 0.55 : 0.9);
    _cp.set(b.pos.x, feet + 0.93, b.pos.z);
    camera.position.copy(_cp).addScaledVector(_cd.set(-Math.sin(ward.yaw), 0, -Math.cos(ward.yaw)), ward.dist || 2.6); camera.position.y += 0.12;
    camera.lookAt(_cp);
    if (innerWidth > 760) camera.setViewOffset(innerWidth, innerHeight, -innerWidth * 0.17, 0, innerWidth, innerHeight); else camera.clearViewOffset();
  } else {
    const eyeB = eyeStand();
    player.eye = lerp(player.eye, player.crouch ? eyeB - 0.35 : eyeB, Math.min(1, dt * 14));
    const hs = player.ride || player.car ? 0 : Math.hypot(b.vel.x, b.vel.z), up = player.ride ? 0.14 : player.car ? 0.25 : 0;
    if (b.onGround && hs > 0.5) player.bob += dt * hs * 1.35;
    const bob = settings.bob && b.onGround ? Math.sin(player.bob * 2) * 0.035 * Math.min(1, hs / 5) : 0;
    player.landKick = Math.max(0, player.landKick - dt * 1.2);
    camera.position.set(b.pos.x, b.pos.y + player.eye + up + bob - player.landKick * 0.4, b.pos.z);
    camera.rotation.set(player.pitch, player.yaw, 0, 'YXZ');
    const fpView = player.dead <= 0 && !settings.third && !photo.on;
    player.hol = clamp(player.hol + (launcherAway() ? dt : -dt) * 4.5, 0, 1);
    viewModel.visible = fpView && player.hol < 0.97 && !player.car && !TOWER.scopeOn;
    // Scooter und Winken/Jubeln: automatisch Schulteransicht (wie in vielen Ich-Spielen bei Fahrzeugen und Emotes)
    autoCam(player.ride || player.car ? 'ride' : player.emote && hs < 0.5 ? 'emote' : null);
    if (player.car && !photo.on) {   // im Auto: Blick zieht langsam in Fahrtrichtung nach (wie in Fahrspielen)
      const want = player.car.yaw - Math.PI / 2; let dy = want - player.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      player.yaw += dy * Math.min(1, dt * (Math.abs(player.car.speed) > 2 ? 2.2 : 0.6)); player.pitch = lerp(player.pitch, -0.2, Math.min(1, dt * 1.5));
    }
    if (settings.third) {
      // Winken/Jubeln: Kamera schwenkt nach vorn, damit man die eigene Figur sieht
      const emo = !!player.emote && hs < 0.5, orb = emo ? 2.5 : 0;
      CAM.orb = lerp(CAM.orb || 0, orb, Math.min(1, dt * 3));
      const D = player.car ? 6.4 : settings.camDist * (emo ? 0.85 : 1) * (player.ride ? 1.15 : 1), sh = player.car ? 0 : clamp((D - 1) / 2.2, 0.25, 1);
      const cy = player.yaw + CAM.orb + (CAM.fy || 0), free = Math.abs(CAM.fy || 0) > 0.02 || Math.abs(CAM.fp || 0) > 0.02;
      const f = fwdVec(cy, emo ? -0.15 : clamp(player.pitch + (CAM.fp || 0), -1.2, 1.2), _cd);
      const want = camera.position.clone().addScaledVector(f, -D).add(new Vector3(Math.cos(cy) * 0.55 * sh, 0.3 * sh, -Math.sin(cy) * 0.55 * sh));
      const dir = want.sub(camera.position), len = dir.length(); dir.normalize();
      const h = raycast(camera.position, dir, len, { skip: bb => bb.crate || bb.tag === 'switch' || bb.tag === 'car' });
      const tgt = CAM.toFP ? 0 : h ? Math.max(0.35, h.t - 0.3) : len;
      camDist = tgt < camDist ? (CAM.toFP ? lerp(camDist, 0, Math.min(1, dt * 7)) : tgt) : lerp(camDist, tgt, Math.min(1, dt * 4));
      camera.position.addScaledVector(dir, camDist);
      if (CAM.orb > 0.02 || free) camera.lookAt(b.pos.x, b.pos.y + player.eye - 0.15, b.pos.z);
      myAvatar.visible = camDist > 0.8 && !player.car;
      if (CAM.toFP && camDist < 0.3) { CAM.toFP = false; settings.third = false; CAM.orb = 0; }
    } else myAvatar.visible = true;
    player.recoil = Math.max(0, player.recoil - dt * 6);
    const held = player.held ? 1 : 0;
    const hol = player.hol * player.hol * (3 - 2 * player.hol);
    viewModel.position.set(0.13 + Math.sin(player.bob) * 0.008 * (settings.bob ? 1 : 0) + hol * 0.06, -0.17 - held * 0.06 + Math.abs(Math.cos(player.bob)) * 0.006 - hol * 0.42, -0.38 + player.recoil * 0.06 + hol * 0.1);
    viewModel.rotation.set(0.025 + player.recoil * 0.1 - hol * 0.95, 0.035 + hol * 0.5, 0); viewModel.scale.setScalar(0.8);
    if (player.emote) { player.emote.t -= dt; if (player.emote.t <= 0 || hs > 1.5) player.emote = null; }
    const RD = player.ride ? { body: player.ride.mesh.userData.body, lean: player.ride.lean } : null, away = player.hol > 0.5;
    if (SOFA.on) animateAvatar(myAvatar, b.pos, SOFA.on.yaw, 0, 0, false, dt, { anim: 'sit', relaxed: true, mpose: sofaPoseKind() });
    else if (SLEEP.on) animateAvatar(myAvatar, b.pos, player.yaw, 0, 0, false, dt, { anim: 'idle', relaxed: true });   // schlafend: Arme locker, Launcher weg   // auf dem Sofa: fester Platz, Launcher weg
    else animateAvatar(myAvatar, up ? _rp.copy(b.pos).setY(b.pos.y + up) : b.pos, RD ? player.ride.yaw : player.yaw, player.pitch, hs, player.crouch, dt, { air: inAir && !RD && !CAROUSEL.ride, anim: player.emote ? player.emote.anim : CAROUSEL.ride ? 'sit' : undefined, holster: away, flash: FLASH.on, ride: RD, vel: b.vel, aiming: ZOOM.level > 1 || !!player.held });
    if (SLEEP.on) { myAvatar.position.copy(SLEEP.pos); myAvatar.quaternion.copy(SLEEP.q); }   // schläft: liegt auf Bett oder Liege
    // Ich-Ansicht: echter Körper hinter der Kamera, Hände an den Griffen
    const fpOn = fpView && fpBody && fpBody.userData.ready && !player.car && !SHOWER.on && !SOFA.on && !SLEEP.on;   // unter der Dusche: nur die Figur für die Außenansicht
    if (fpBody) fpBody.visible = !!fpOn;
    if (viewHand) for (const c of viewHand.children) if (c.userData.fpArm) c.visible = !fpOn;
    if (fpOn) {
      camera.updateMatrixWorld(); viewModel.updateMatrixWorld(true);
      // beim Runterschauen den Körper nach hinten schieben: Kamera vor der Brust, Beine und Füße sichtbar statt Blick in den Körper
      const dn = clamp((-player.pitch - 0.2) / 0.85, 0, 1), back = dn * dn * (3 - 2 * dn) * 0.36 - 0.02;
      _cp.set(b.pos.x + Math.sin(player.yaw) * back, b.pos.y + player.eye + up - eyeB + bob - player.landKick * 0.4 - dn * 0.04, b.pos.z + Math.cos(player.yaw) * back);
      if (RD) animateAvatar(fpBody, _rp.copy(b.pos).setY(b.pos.y + up), player.ride.yaw, 0, 0, false, dt, { fp: true, ride: RD });   // Fahren: Hände am Lenker
      else if (away) animateAvatar(fpBody, _cp, player.yaw, player.pitch, hs, player.crouch, dt, { air: inAir, fp: true, relaxed: true, flash: FLASH.on });   // weggesteckt: Arme frei (mit Taschenlampe: Handy vor der Brust)
      else animateAvatar(fpBody, _cp, player.yaw - 0.55, player.pitch, hs, player.crouch, dt, { air: inAir && !player.ride, fpL: viewHand });
    }
  }
  const speed = b.vel.length();
  const fov = photo.on ? photo.fov : mode === 'pose' && POSE.shot ? 66 : mode === 'wardrobe' ? clamp(2 * Math.atan(1.12 / (ward.dist || 3)) * 180 / Math.PI, 30, 80) : (mode === 'play' && ZOOM.level > 1 ? settings.fov / ZOOM.level : settings.fov + (mode === 'play' ? clamp((speed - 9) * 0.6, 0, 14) : 0));
  if (Math.abs(camera.fov - fov) > 0.05) { camera.fov = lerp(camera.fov, fov, Math.min(1, dt * 5)); camera.updateProjectionMatrix(); }
  // Sonne folgt dem Spieler (für scharfe Schatten in der Nähe)
  const c = mode === 'play' ? b.pos : new Vector3(0, 0, -10);
  const tex = 140 / (Q.shadow || 1024);
  sun.target.position.set(Math.round(c.x / tex) * tex, 0, Math.round(c.z / tex) * tex);
  sun.position.copy(sun.target.position).addScaledVector(SUN_CUR, 150);
  sun.target.updateMatrixWorld();
}
let lastMoneyText = '';
function updateHUD(dt) {
  if (mode !== 'play') return;
  moneyAnim += (state.money - moneyAnim) * Math.min(1, dt * 4); if (Math.abs(state.money - moneyAnim) < 1) moneyAnim = state.money;
  const mt = fmtMoney(moneyAnim); if (mt !== lastMoneyText) { $('money').textContent = mt; lastMoneyText = mt; }
  const mins = Math.floor(TOD.min);
  $('clock').textContent = `${String(Math.floor(mins / 60) % 24).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
  $('ga').classList.toggle('on', myPortals[0].placed); $('gb').classList.toggle('on', myPortals[1].placed);
  $('ca').classList.toggle('on', myPortals[0].placed); $('cb').classList.toggle('on', myPortals[1].placed);
  if (bannerT > 0) { bannerT -= dt; if (bannerT <= 0) $('banner').classList.remove('on'); }
  if (helpT > 0) { helpT -= dt; if (helpT <= 0) $('help').classList.remove('on'); }
  const lt = player.dead > 0 ? null : lookTarget();
  const u = $('use');
  if (player.held) { u.innerHTML = `${K('use')} ablegen · ${K('portalA')} werfen`; u.classList.add('on'); }
  else if (lt) { u.innerHTML = lt.kind === 'crate' ? `${K('use')} ${L('Pick up crate', 'Kiste aufheben')}` : `${K('use')} ${esc(tx(typeof lt.obj.label === 'function' ? lt.obj.label() : lt.obj.label))}`; u.classList.add('on'); }
  else if (dogTarget) { u.innerHTML = `${K('use')} ${L('Pet', 'Streicheln:')} ${esc(dogTarget.d.name)}`; u.classList.add('on'); }
  else if (!npcTalkTarget && nearTrafficCar()) { u.innerHTML = `${K('use')} ${L('Take this car', 'Auto übernehmen')}`; u.classList.add('on'); }
  else if (player.car && player.car.own) { u.innerHTML = `${K('use')} ${L('Get out', 'Aussteigen')}`; u.classList.add('on'); }
  else if (npcTalkTarget) { const n = npcTalkTarget; u.innerHTML = `${K('use')} ${n.giver && sideJobOpen(n.giver) ? '<b style="color:#ffcf3a">!</b> ' : ''}${L('Talk to', 'Ansprechen:')} ${esc(npcName(n))}`; u.classList.add('on'); }
  else u.classList.remove('on');
  if (mstate.alarmFx) $('hurt').style.boxShadow = `inset 0 0 160px 30px rgba(${Math.sin(T * 8) > 0 ? '255,30,30' : '40,80,255'},.35)`;
  else if (player.dead <= 0 && $('hurt').style.boxShadow.includes('.35')) $('hurt').style.boxShadow = 'inset 0 0 160px 40px rgba(255,30,30,0)';
  if ((_mmTick = (_mmTick + 1) % 2) === 0) drawMinimap();   // jedes zweite Bild reicht
}
// ---------- Nachbearbeitung: Umgebungsverdeckung, Glühen, Farbstimmung, Kantenglättung ----------
const GradeShader = {
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, res: { value: new THREE.Vector2(1, 1) }, vig: { value: 0.5 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time, vig; uniform vec2 res; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = mix(vec3(l), c, 1.14);                                          // Sättigung
      c = mix(c, c * c * (3.0 - 2.0 * c), 0.32);                          // Kontrast (S-Kurve, Lichter laufen weich aus)
      c += vec3(0.03, 0.014, -0.022) * smoothstep(0.45, 1.0, l);          // warme Lichter
      c += vec3(-0.016, 0.006, 0.02) * (1.0 - smoothstep(0.0, 0.35, l));  // leicht türkise Schatten
      vec2 d = vUv - 0.5; d.x *= res.x / res.y;
      c *= 1.0 - vig * smoothstep(0.35, 1.05, length(d));                 // Vignette
      c += (h(vUv * res + fract(time) * 91.7) - 0.5) * 0.016;             // feines Filmkorn
      gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
    }`
};
const SafeShader = {
  uniforms: { tDiffuse: { value: null } },
  vertexShader: GradeShader.vertexShader,
  fragmentShader: `uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); if (any(isnan(c.rgb)) || any(isinf(c.rgb))) c.rgb = vec3(0.0); gl_FragColor = vec4(clamp(c.rgb, 0.0, 24.0), 1.0); }`
};
const POST = { comp: null, grade: null, ao: null, bloom: null, rp: null };
function buildPost() {
  if (POST.comp) { for (const ps of POST.comp.passes) ps.dispose && ps.dispose(); POST.comp.renderTarget1.dispose(); POST.comp.renderTarget2.dispose(); POST.comp = null; }
  POST.ao = POST.bloom = POST.grade = POST.rp = null;
  if (!Q.post) return;
  const w = innerWidth, h = innerHeight, pr = renderer.getPixelRatio();
  const rt = new THREE.WebGLRenderTarget(w * pr, h * pr, { type: THREE.HalfFloatType, samples: Q.samples });
  const comp = new ADD.EffectComposer(renderer, rt);
  comp.setPixelRatio(pr); comp.setSize(w, h);
  // Der AO-Pass zeichnet die Szene selbst. Schaltet die Leistungsautomatik AO ab, übernimmt dieser einfache
  // Szenen-Pass – sonst bliebe das Bild schwarz oder weiß (Fehler bis 2026-12-28.4)
  const rp = new ADD.RenderPass(scene, camera); rp.enabled = false; comp.addPass(rp); POST.rp = rp;
  const ao = new ADD.N8AOPass(scene, camera, w, h);
  Object.assign(ao.configuration, { aoRadius: 1.4, distanceFalloff: 0.8, intensity: 2.6, aoSamples: Q.post > 1 ? 16 : 8, denoiseSamples: Q.post > 1 ? 8 : 4, denoiseRadius: 10, halfRes: Q.post < 2, gammaCorrection: false, color: new THREE.Color('#1a1020') });
  comp.addPass(ao);
  comp.addPass(new ADD.ShaderPass(SafeShader));   // HDR-Ausreißer (Sonne, Glanzlichter) begrenzen, sonst läuft der Glüheffekt über
  const bloom = new ADD.UnrealBloomPass(new THREE.Vector2(w, h), HOME.night ? 0.55 : 0.28, 0.5, 0.92); comp.addPass(bloom); POST.bloom = bloom;
  comp.addPass(new ADD.OutputPass());
  const grade = new ADD.ShaderPass(GradeShader); comp.addPass(grade);
  if (!Q.samples) comp.addPass(new ADD.SMAAPass(w * pr, h * pr));
  POST.comp = comp; POST.grade = grade; POST.ao = ao;
  try { if (DYN.lvl) dynApply(); } catch (e) {}   // DYN kann beim ersten Aufbau noch nicht existieren
}
let _mmTick = 0, _instList = null; const _instHid = [];
const _cd2 = new Vector3(), _cd3 = new Vector3();
// Handy für das Spiegel-Selfie: nur im Spiegel zu sehen (Ebene 3), die Kamera sitzt ja direkt davor
let _posePhone = null;
function posePhone() {
  if (_posePhone) return _posePhone;
  const g = new THREE.Group(), body = new THREE.Mesh(roundedBoxGeo(0.072, 0.15, 0.009, 0.006, 2), new THREE.MeshStandardMaterial({ color: '#1c1d22', roughness: 0.35, metalness: 0.4 }));
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.004, 12), new THREE.MeshStandardMaterial({ color: '#08090b', roughness: 0.1 })); lens.rotation.x = Math.PI / 2; lens.position.set(-0.018, 0.055, 0.006);
  g.add(body, lens); g.traverse(o => o.layers.set(3)); g.visible = false; scene.add(g); return (_posePhone = g);
}
function render() {
  RENDER_TICK++; IN_RENDER = true;
  { const wf = Math.min(1600, scene.fog.far + 60); if (Math.abs(camera.far - wf) > 1) { camera.far = wf; camera.updateProjectionMatrix(); } }   // hinter dem Nebel nichts mehr zeichnen
  cullChunks(camera);
  if (Q.shadow) renderer.shadowMap.needsUpdate = true;
  if (window.RIFT && RIFT.camOverride) { const o = RIFT.camOverride; camera.position.copy(o.pos); camera.lookAt(o.look); if (o.fov && camera.fov !== o.fov) { camera.fov = o.fov; camera.updateProjectionMatrix(); } viewModel.visible = false; myAvatar.visible = o.avatar !== false; }   // Kamerafahrten (Trailer)
  camera.updateMatrixWorld();
  drawTraffic();
  // Instanz-Netze ohne Instanzen kosten trotzdem je einen Zeichenaufruf (auch im Schattendurchgang): für dieses Bild ausblenden
  if (!_instList) { _instList = []; scene.traverse(o => { if (o.isInstancedMesh) _instList.push(o); }); }
  _instHid.length = 0; for (const im of _instList) if (im.visible && im.count === 0) { im.visible = false; _instHid.push(im); }
  updateMirrors(); updateWindowView();
  if (mode !== 'title') renderPortalViews();
  if (POST.comp) {
    POST.grade.uniforms.time.value = performance.now() / 1000; POST.grade.uniforms.res.value.set(innerWidth, innerHeight);
    POST.comp.render();
  } else renderer.render(scene, camera);
  for (const im of _instHid) im.visible = true;
  IN_RENDER = false;
  if (photo.capture) { photo.capture = false; capturePhoto(); }
}
// Leistung: automatische Stufen statt sofort weniger Pixel (das wirkte pixelig). Bleibt das Bild zäh (Median > 22 ms, also
// unter ~45 Bildern/s), geht zuerst die Umgebungsverdeckung (AO) aus, dann der Glüheffekt, erst danach sinkt die Auflösung –
// höchstens auf 85 %. Läuft es wieder flüssig, kommt alles in umgekehrter Reihenfolge zurück.
// Stufe -1: Auf hochauflösenden Bildschirmen (Windows-Skalierung 125/150 %) rechnet „mittel“ sonst mit weniger Pixeln als
// der Bildschirm hat, das Bild wird hochgezogen und wirkt unscharf. Hält die Grafikkarte länger locker mit, wird einmal die
// volle Bildschirmauflösung (bis 1,5) probiert; klappt das nicht flüssig, geht es zurück und wird nicht wieder versucht.
// Abschaltbar über RIFT.dynRes = false.
const DYN = { lvl: 0, buf: [], t: 0, good: 0, need: 3, noBoost: false };
const dynCanBoost = () => !DYN.noBoost && Q === QUALITY.mittel && (devicePixelRatio || 1) > Q.pr + 0.05;
function dynApply() {
  const L = DYN.lvl, base = L < 0 ? Math.min(devicePixelRatio || 1, 1.5) : Math.min(devicePixelRatio || 1, Q.pr), pr = base * (L >= 4 ? 0.85 : L >= 3 ? 0.92 : 1);
  if (POST.ao) { POST.ao.enabled = L < 1; if (POST.rp) POST.rp.enabled = !POST.ao.enabled; }
  if (POST.bloom) POST.bloom.enabled = L < 2;
  if (Math.abs(renderer.getPixelRatio() - pr) > 1e-3) { renderer.setPixelRatio(pr); renderer.setSize(innerWidth, innerHeight, false); if (POST.comp) { POST.comp.setPixelRatio(pr); POST.comp.setSize(innerWidth, innerHeight); } }
}
function dynResTick(ms) {
  if (window.RIFT && window.RIFT.dynRes === false) return;
  if (document.hidden || mode !== 'play' || ms > 250) { DYN.buf.length = 0; DYN.t = 0; return; }   // Ladepausen nicht mitzählen
  DYN.buf.push(ms); DYN.t += ms; if (DYN.t < 1500) return;
  const a = DYN.buf.slice().sort((x, y) => x - y), med = a[a.length >> 1], p90 = a[Math.floor(a.length * 0.9)]; DYN.buf.length = 0; DYN.t = 0;
  let L = DYN.lvl;
  if (med > 22 && L < 4) { if (L < 0) DYN.noBoost = true; L++; DYN.good = 0; DYN.need = Math.min(16, DYN.need * 2); }
  else if (med < 18) {
    if (L > 0) { if (++DYN.good >= DYN.need) { L--; DYN.good = 0; } }
    else if (L === 0 && dynCanBoost()) { if (p90 < 18 && ++DYN.good >= Math.max(6, DYN.need)) { L = -1; DYN.good = 0; } }
  } else DYN.good = 0;
  if (L !== DYN.lvl) { DYN.lvl = L; dynApply(); }
}
function frame(now) {
  requestAnimationFrame(frame);
  dynResTick(now - last);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (window.RIFT && window.RIFT.paused) return;
  tick(dt); render();
}

// ---------- Start ----------
buildCity();
buildMissionObjects();
buildSungate();
buildHome();
buildTestCenter();
buildFun();
buildDistrict();
buildValley(); buildEstate(); buildDealer(); buildJobPCs(); buildMhTest(); buildPortalJobs(); buildHarbor2();
buildDetails();
buildSecrets();
buildScooters(); buildGetaway(); buildBurgers(); buildTower();
buildDuoLab(); buildPortalNet();   // Möwen: jetzt in buildBirds (mit Flügelschlag, Rufen, am Strand stehend)
buildStreetSigns(); buildGraffiti();
buildTraffic(); buildSignals(); buildParking();
for (const c of traffic) dynamics.push(c.box);
buildPalms(); buildLamps(); buildBushes(); buildSky(); buildDogs(); buildBirds(); lbatHUD(); buildOuter(); buildCityWalls(); valleyEdgeSlopes(); dressBlankWalls(); framePortalPanels(); chunkStatic();
initNPCs();
for (const [k, B] of Object.entries(BATCH)) {
  if (!B.n) continue;
  const m = new THREE.Mesh(bufToGeo(B), MATERIALS[k]);
  m.receiveShadow = !['glow', 'glass'].includes(k); m.castShadow = !['paint', 'glow', 'glass', 'asphalt', 'sidewalk', 'pavers', 'sand', 'grass'].includes(k);
  if (k === 'glass') m.renderOrder = 2;
  scene.add(m);
}
buildMapImage();
const boutiqueMarker = makeMarker('#ff4fd8', ''); boutiqueMarker.position.copy(AREA.boutique); boutiqueMarker.visible = true;
applyQuality(); setMyPalette(0);
camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
showPanel('pTitle'); showNews();
{ const bt = $('boot'); if (bt) { bt.classList.add('gone'); setTimeout(() => bt.remove(), 600); } }   // Ladebild weg, Menü erst jetzt sichtbar
requestAnimationFrame(frame);

// Test-Schnittstelle (für automatische Tests)
window.RIFT = {
  DYN, dynResTick, dynApply, ESTATE, VILLA, buyEstate, sellApartment, estateApply, estateMorning, OWN, stealCar, nearTrafficCar, exitOwnCar, orderUnder, UNDER_DEST, FLASH, flashSet, tcWhere, HB, blipsList, navGoal, queryBoxes, PJ, VAL, valleyY, VALLEY_MISSIONS, TOWER, towerRide, towerScope, BRO_SITES, PHONE, phoneHand, phoneOpen, setThird, GEN_BLD_GHOST: () => GEN_BLD.filter(b => b.ghost).length, UPD, updateWatch,
  SKYFX, makeAvatar, animateAvatar, disposeAvatar, setAvatarLayer, npcs: () => npcs,
  THREE, scene, camera, renderer, TOD, TERR, setTime, terraceNap, sleepInBed, HOME, wheelMatrix, wheelSpots, VEH, photoOrbit, CAROUSEL, OWN_SC, carouselStart, PEOPLE, DOGS, BIRDS, petDog, get dogTarget() { return dogTarget; }, carMesh, HEIST, enterCar, showFlyer, drawTraffic, switches, colliders, raycast, freeSpot, navRoute, mapImg, GEN_BLD, DEALER, MYCAR, JOB, enterOwnCar, SHOWER, showerRun, HOME, MHTEST, mhPlay, MHFINN, ASK, akAnswer, askSend, MH_FILES, MH_HAIRS, MHC, TESTS, TC, enterTests, SOFA, sofaSit, sofaStand, useAction, JB, jbOpen, jbClose, jbAccept, jbMakeOffers, jbPhoto: () => mission && mission.onPhoto && mission.onPhoto(), dealerBuy, drvStart, drvStop, BOUT, carObjRemove, walkGrid, walkRoute, carRoute, WALK, SECRETS, ZOOM, CAM, camWheel, AREA, FUN, openArcade, closeArcade, startHoops, fishUse, firePortal, TC, TESTS, enterTests, leaveTests, updateTestCenter, startMission, HOME, enterHome, leaveHome, setNight: on => setTime(on ? 23 * 60 + 5 : 19 * 60 + 30), setTime, TOD, sleepInBed, sleepInBed, renderView, lookTarget, sunnySay, sunnyPick, sunny, SUNNY_LINES, drawTraffic, npcs, npcSeePortal, npcSeeTeleport, audio, photo, album, SIDE, FOTO_SPOTS, TAPES, RUN_RINGS, DRONE_POS, sideTalk, photoMode, voiceCatalog, rebuildMyAvatar, say, vHash, settings, vbank, clipBuffer, stopSpeech, endMission, sfx, radio, voice, say, get fpBody() { return fpBody; }, get viewHand() { return viewHand; }, traffic, TEX, MATERIALS, POST, buildPost, makeAvatar, animateAvatar, disposeAvatar, buildLauncher, viewModel, BATCH, player, state, AREA, crates, buttons, doors, myPortals, MISSIONS, portals, settings,
  get mission() { return mission ? mission.id : null; }, DUO, PNET, PNET_REJ, GEN_BLD, GULLS, PARKED, PARK_GFX, TRAFFIC_GFX, get myAvatar() { return myAvatar; }, state, warmPortalShaders, scooters, stations, mountScooter, dismountScooter, _test: { panel, scSync: () => { scLast = player.body.pos.clone(); }, stepTraffic, lightState }, get mstate() { return mstate; }, get mode() { return mode; }, paused: false,
  play() { play(); }, pause() { pause(); }, move: MOVE, sim(sec, inp = {}) { const n = Math.round(sec / (1 / 60)); for (let i = 0; i < n; i++) { for (const k of Object.keys(inp)) if (inp[k]) keys.add(settings.binds[k][0]); tick(1 / 60); for (const k of Object.keys(inp)) keys.delete(settings.binds[k][0]); } },
  press(a) { pressed.add(a); }, look(yaw, pitch) { player.yaw = yaw; player.pitch = pitch; },
  aimAt(x, y, z) { const e = eyePos(), d = new Vector3(x, y, z).sub(e).normalize(); player.yaw = Math.atan2(-d.x, -d.z); player.pitch = Math.asin(d.y); },
  setPos(x, y, z, yaw = player.yaw) { player.body.pos.set(x, y + 0.9, z); player.body.vel.set(0, 0, 0); player.yaw = yaw; },
  fire(slot) { firePortal(slot); return myPortals[slot].placed; }, use() { useAction(); },
  frame() { render(); }, render, tick, net, ward: { open: () => openWardrobe(), close: (p) => closeWardrobe(p), set: o => setOutfit(o), random: () => randomOutfit(), outfit: () => currentOutfit(), state: ward }, info() { return Object.assign({}, renderer.info.render); }, connect(name, addr = '') { $('mName').value = name; $('mAddr').value = addr; netConnect(); }, chat(t) { send({ t: 'chat', text: t }); }
};
