#!/usr/bin/env node
// RIFT CITY – LAN-Server
// Liefert das Spiel aus und verteilt die Spielerdaten per WebSocket.
// Keine npm-Pakete nötig: einfach  `node server.js`  (Node 18 oder neuer).
// Port ändern:  node server.js 9000   oder   PORT=9000 node server.js

'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const dgram = require('dgram');

const PORT = Number(process.argv.slice(2).find(a => /^\d+$/.test(a)) || process.env.PORT || 8080);
const LOCAL = process.argv.includes('--local');   // nur dieser Rechner (Kiosk-Start, keine Firewall-Abfrage)
const qi = process.argv.indexOf('--quit-file'), QUIT_FILE = LOCAL && qi > 0 ? process.argv[qi + 1] : '';   // Kiosk-Start: Signal zum Beenden
const ROOT = __dirname;
const MAX_PLAYERS = 8;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.png': 'image/png',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.md': 'text/plain; charset=utf-8',
  '.glb': 'model/gltf-binary', '.hdr': 'application/octet-stream', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.txt': 'text/plain; charset=utf-8',
  '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg'
};

// ---------- HTTP: statische Dateien ----------
const server = http.createServer((req, res) => {
  let url = decodeURIComponent((req.url || '/').split('?')[0]);
  if (url === '/') url = '/index.html';
  if (url === '/__quit') {   // Knopf „Spiel beenden“ im Kiosk-Start: Startskript schließt dann das Browserfenster
    if (!QUIT_FILE) { res.writeHead(404); return res.end('Not found / Nicht gefunden'); }
    try { fs.writeFileSync(QUIT_FILE, 'quit'); } catch (e) { }
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
    return res.end('ok');
  }
  if (url === '/__lan') {   // Mitspieler-Suche: andere Rift-City-Server im Heimnetz per UDP-Rundruf finden
    if (LOCAL) { res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); return res.end('{"servers":[]}'); }
    return lanSearch(list => { res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify({ servers: list })); });
  }
  if (url === '/__info' || url === '/__alive') {   // Spiel fragt nach dem Starter: hier gibt es das einfache Mehrspieler-Menü nur im LAN-Modus
    if (url === '/__alive') { res.writeHead(204); return res.end(); }
    const ips = [];
    for (const list of Object.values(os.networkInterfaces())) for (const a of list || []) if (a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254.')) ips.push(a.address);
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    return res.end(JSON.stringify(LOCAL ? { app: 'riftcity-local' } : { app: 'riftcity', version: 'node', port: PORT, ips }));
  }
  const file = path.normalize(path.join(ROOT, url));
  if (!file.startsWith(ROOT) || !TYPES[path.extname(file)]) { res.writeHead(404); return res.end('Not found / Nicht gefunden'); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found / Nicht gefunden'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)], 'Cache-Control': 'no-cache' });
    res.end(data);
  });
});

// ---------- WebSocket (RFC 6455, minimal) ----------
const clients = new Map(); // id -> client
let nextId = 1;
const crateState = new Map(); // Kisten-ID -> letzter Zustand (für Nachzügler)
const startTime = Date.now();
const now = () => (Date.now() - startTime) / 1000;

function encodeFrame(str) {
  const payload = Buffer.from(str, 'utf8');
  const len = payload.length;
  let header;
  if (len < 126) { header = Buffer.alloc(2); header[1] = len; }
  else if (len < 65536) { header = Buffer.alloc(4); header[1] = 126; header.writeUInt16BE(len, 2); }
  else { header = Buffer.alloc(10); header[1] = 127; header.writeBigUInt64BE(BigInt(len), 2); }
  header[0] = 0x81; // FIN + Text
  return Buffer.concat([header, payload]);
}
function controlFrame(opcode, payload = Buffer.alloc(0)) {
  return Buffer.concat([Buffer.from([0x80 | opcode, payload.length]), payload]);
}
function send(c, obj) {
  if (c.sock.destroyed) return;
  try { c.sock.write(encodeFrame(JSON.stringify(obj))); } catch (e) { /* ignorieren */ }
}
function broadcast(obj, exceptId) {
  const frame = encodeFrame(JSON.stringify(obj));
  for (const c of clients.values()) if (c.id !== exceptId && c.ready && !c.sock.destroyed) { try { c.sock.write(frame); } catch (e) {} }
}
function freeColor() {
  const used = new Set([...clients.values()].map(c => c.color));
  for (let i = 0; i < 8; i++) if (!used.has(i)) return i;
  return 0;
}
function cleanLook(o) {
  if (!o || typeof o !== 'object') return null;
  const r = {};
  for (const [k, v] of Object.entries(o).slice(0, 20)) if (/^[a-zA-Z]{1,12}$/.test(k) && (typeof v === 'number' || (typeof v === 'string' && v.length <= 16))) r[k] = v;
  return r;
}
function cleanName(s) { return String(s || 'Spieler').replace(/[<>&"]/g, '').trim().slice(0, 16) || 'Spieler'; }

server.on('upgrade', (req, sock) => {
  if ((req.url || '').split('?')[0] !== '/ws' || !req.headers['sec-websocket-key']) { sock.destroy(); return; }
  if (clients.size >= MAX_PLAYERS) { sock.end('HTTP/1.1 503 Service Unavailable\r\n\r\n'); return; }
  const accept = crypto.createHash('sha1').update(req.headers['sec-websocket-key'] + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + accept + '\r\n\r\n');
  sock.setNoDelay(true);

  const c = { id: nextId++, sock, buf: Buffer.alloc(0), frag: [], ready: false, name: 'Spieler', color: freeColor(), alive: true, prog: { money: 0, done: [] } };
  clients.set(c.id, c);

  sock.on('data', chunk => {
    c.buf = Buffer.concat([c.buf, chunk]);
    if (c.buf.length > 4 * 1024 * 1024) { sock.destroy(); return; }
    while (c.buf.length >= 2) {
      const b0 = c.buf[0], b1 = c.buf[1];
      const fin = (b0 & 0x80) !== 0, op = b0 & 0x0f, masked = (b1 & 0x80) !== 0;
      let len = b1 & 0x7f, off = 2;
      if (len === 126) { if (c.buf.length < 4) return; len = c.buf.readUInt16BE(2); off = 4; }
      else if (len === 127) { if (c.buf.length < 10) return; len = Number(c.buf.readBigUInt64BE(2)); off = 10; }
      if (len > 1024 * 1024) { sock.destroy(); return; }
      const maskOff = off; if (masked) off += 4;
      if (c.buf.length < off + len) return;
      const data = Buffer.from(c.buf.subarray(off, off + len));
      if (masked) for (let i = 0; i < len; i++) data[i] ^= c.buf[maskOff + (i & 3)];
      c.buf = c.buf.subarray(off + len);
      if (op === 0x8) { try { sock.write(controlFrame(0x8)); } catch (e) {} sock.end(); return; }
      if (op === 0x9) { try { sock.write(controlFrame(0xA, data.subarray(0, 125))); } catch (e) {} continue; }
      if (op === 0xA) { c.alive = true; continue; }
      if (op === 0x1 || op === 0x0) {
        c.frag.push(data);
        if (fin) { const text = Buffer.concat(c.frag).toString('utf8'); c.frag = []; handle(c, text); }
      }
    }
  });
  const bye = () => {
    if (!clients.has(c.id)) return;
    clients.delete(c.id);
    if (c.ready) { broadcast({ t: 'leave', id: c.id }); log(`${c.name} hat das Spiel verlassen (${clients.size} online)`); }
    for (const [k, v] of crateState) if (v.o === c.id) { v.o = 0; }
  };
  sock.on('close', bye); sock.on('end', bye); sock.on('error', bye);
});

function handle(c, text) {
  let m; try { m = JSON.parse(text); } catch (e) { return; }
  if (!m || typeof m.t !== 'string') return;
  if (!c.ready) {
    if (m.t !== 'hello') return;
    c.name = cleanName(m.name); c.look = cleanLook(m.look); c.ready = true;
    const players = [...clients.values()].filter(o => o.ready && o.id !== c.id).map(o => ({ id: o.id, name: o.name, color: o.color, prog: o.prog, look: o.look || null, s: o.state || null }));
    send(c, { t: 'welcome', id: c.id, color: c.color, time: now(), players, crates: Object.fromEntries(crateState) });
    broadcast({ t: 'join', id: c.id, name: c.name, color: c.color, look: c.look }, c.id);
    log(`${c.name} ist beigetreten (${clients.size} online)`);
    return;
  }
  switch (m.t) {
    case 'state': c.state = m.s; broadcast({ t: 'state', id: c.id, s: m.s }, c.id); break;
    case 'crate': if (typeof m.c === 'string') { crateState.set(m.c, { p: m.p, v: m.v, o: c.id }); broadcast({ t: 'crate', id: c.id, c: m.c, p: m.p, v: m.v, h: !!m.h }, c.id); } break;
    case 'claim': if (typeof m.c === 'string') { const s = crateState.get(m.c) || {}; s.o = c.id; crateState.set(m.c, s); broadcast({ t: 'claim', id: c.id, c: m.c }, c.id); } break;
    case 'reset': if (Array.isArray(m.crates)) { for (const k of m.crates) crateState.delete(String(k)); broadcast({ t: 'reset', id: c.id, crates: m.crates }, c.id); } break;
    case 'chat': { const txt = String(m.text || '').slice(0, 160); if (txt) broadcast({ t: 'chat', id: c.id, name: c.name, text: txt }); break; }
    case 'prog': c.prog = { money: Number(m.money) || 0, done: Array.isArray(m.done) ? m.done.slice(0, 20) : [] }; broadcast({ t: 'prog', id: c.id, prog: c.prog }, c.id); break;
    case 'evt': broadcast({ t: 'evt', id: c.id, name: c.name, text: String(m.text || '').slice(0, 120) }, c.id); break;
    case 'look': c.look = cleanLook(m.look); broadcast({ t: 'look', id: c.id, look: c.look }, c.id); break;
    case 'ping': send(c, { t: 'pong', time: now(), ct: m.ct }); break;
  }
}

// Verbindungen prüfen
setInterval(() => {
  for (const c of clients.values()) {
    if (!c.alive) { c.sock.destroy(); continue; }
    c.alive = false;
    try { c.sock.write(controlFrame(0x9)); } catch (e) {}
  }
}, 15000);

function log(s) { console.log(new Date().toLocaleTimeString('de-DE') + '  ' + s); }

server.on('error', e => {
  if (e.code === 'EADDRINUSE') console.error(`\nPort ${PORT} ist schon belegt. Starte mit einem anderen Port, z. B.:  node server.js 8081\n`);
  else console.error(e);
  process.exit(1);
});

// ---------- LAN-Suche: UDP-Port 47615, Frage „RIFTCITY?“, Antwort mit Name, Port und Spielerzahl ----------
const LAN_PORT = 47615;
function myIPv4() { const out = []; for (const list of Object.values(os.networkInterfaces())) for (const a of list || []) if (a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254.')) out.push(a); return out; }
function bcastAddrs() {   // 255.255.255.255 und die Rundruf-Adresse jedes Netzes
  const out = new Set(['255.255.255.255']);
  for (const a of myIPv4()) { const ip = a.address.split('.').map(Number), m = (a.netmask || '255.255.255.0').split('.').map(Number); out.add(ip.map((v, i) => (v | (~m[i] & 255))).join('.')); }
  return [...out];
}
if (!LOCAL) {
  const udp = dgram.createSocket({ type: 'udp4', reuseAddr: true });
  udp.on('message', (msg, r) => {
    if (msg.toString() !== 'RIFTCITY?') return;
    const ready = [...clients.values()].filter(c => c.ready).length;
    udp.send(JSON.stringify({ app: 'riftcity', port: PORT, name: os.hostname(), players: ready, max: MAX_PLAYERS }), r.port, r.address);
  });
  udp.on('error', e => console.log('  LAN search unavailable / LAN-Suche nicht verfügbar:', e.code || e.message));
  udp.bind(LAN_PORT);
}
function lanSearch(done) {
  const found = new Map(), mine = new Set(myIPv4().map(a => a.address)), s = dgram.createSocket('udp4');
  let fin = false; const end = () => { if (fin) return; fin = true; try { s.close(); } catch (e) { } done([...found.values()]); };
  s.on('error', end);
  s.on('message', (msg, r) => {
    try { const d = JSON.parse(msg.toString()); if (d.app === 'riftcity' && Number(d.port)) found.set(r.address + ':' + d.port, { host: r.address, port: Number(d.port), name: String(d.name || '').slice(0, 40), players: Number(d.players) || 0, self: mine.has(r.address) }); } catch (e) { }
  });
  s.bind(0, () => {
    s.setBroadcast(true);
    for (const a of bcastAddrs()) s.send('RIFTCITY?', LAN_PORT, a, () => { });
    setTimeout(() => { for (const a of bcastAddrs()) s.send('RIFTCITY?', LAN_PORT, a, () => { }); }, 350);
    setTimeout(end, 1300);
  });
}

server.listen(PORT, LOCAL ? '127.0.0.1' : '0.0.0.0', () => {
  const ips = [];
  for (const list of Object.values(os.networkInterfaces())) for (const a of list || []) if (a.family === 'IPv4' && !a.internal) ips.push(a.address);
  console.log('\n  RIFT CITY – LAN server running / LAN-Server läuft\n');
  console.log(`  This computer / Dieser Rechner:   http://localhost:${PORT}`);
  for (const ip of ips) console.log(`  LAN:                              http://${ip}:${PORT}`);
  console.log('\n  Everyone opens the LAN address in the browser and clicks "Multiplayer".');
  console.log('  Alle Mitspieler öffnen die LAN-Adresse im Browser und klicken auf "Mehrspieler".');
  console.log('  Stop with Ctrl+C / Beenden mit Strg+C.\n');
});
