// ===================================================================
// RIFT CITY – Palmera Bay   (Teil A: Kern, Einstellungen, Eingabe, Texturen)
// ===================================================================
let THREE, ADD;
THREE = await import('./three.module.min.js');
ADD = await import('./three.addons.js');   // Lader, Nachbearbeitung, Umgebungsverdeckung (N8AO)
const { Vector3, Matrix4, Quaternion, Color } = THREE;

const $ = id => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
let rnd = mulberry32(20260616);
const pick = arr => arr[Math.floor(rnd() * arr.length)];
let WIPED = false;   // nach „Alles zurücksetzen“ bis zum Neuladen nichts mehr speichern
const store = {
  get(k, d) { try { const v = localStorage.getItem('riftcity.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { if (WIPED) return; try { localStorage.setItem('riftcity.' + k, JSON.stringify(v)); } catch (e) { } }
};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtMoney = n => '$' + String(Math.max(0, Math.floor(n))).padStart(8, '0');
const fmtTime = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

// ---------- Einstellungen & Tastenbelegung ----------
const ACTIONS = [
  ['forward', ['Forward', 'Vorwärts']], ['back', ['Back', 'Rückwärts']], ['left', ['Left', 'Links']], ['right', ['Right', 'Rechts']],
  ['jump', ['Jump', 'Springen']], ['crouch', ['Crouch', 'Ducken']], ['sprint', ['Sprint', 'Sprinten']], ['use', ['Use / pick up', 'Benutzen / Aufheben']],
  ['portalA', ['Cyan portal / throw', 'Portal Cyan / Werfen']], ['portalB', ['Pink portal', 'Portal Pink']], ['closePortals', ['Close portals', 'Portale schließen']], ['holster', ['Put launcher away / take it out', 'Launcher wegstecken / ziehen']],
  ['restart', ['Checkpoint (hold)', 'Kontrollpunkt (halten)']], ['view', ['First person / shoulder view', 'Ich-/Schulteransicht']], ['map', ['Map & players', 'Karte & Spieler']], ['chat', ['Chat', 'Chat']], ['radio', ['Radio on/off', 'Radio an/aus']], ['radioNext', ['Radio: next song', 'Radio: nächster Song']], ['wave', ['Wave', 'Winken']], ['cheer', ['Cheer', 'Jubeln']], ['photo', ['Photo mode', 'Fotomodus']], ['notes', ['Phone: take / put away', 'Handy nehmen / weglegen']],
  ['orbit', ['Look at your character (hold, shoulder view)', 'Figur umkreisen (halten, Schulteransicht)']], ['lookLeft', ['Look left', 'Blick links']], ['lookRight', ['Look right', 'Blick rechts']], ['lookUp', ['Look up', 'Blick hoch']], ['lookDown', ['Look down', 'Blick runter']]
];
const PRESETS = {
  standard: { forward: ['KeyW', ''], back: ['KeyS', ''], left: ['KeyA', ''], right: ['KeyD', ''], jump: ['Space', ''], crouch: ['ControlLeft', 'KeyC'], sprint: ['ShiftLeft', ''], use: ['KeyE', 'KeyF'], portalA: ['Mouse0', ''], portalB: ['Mouse2', ''], closePortals: ['KeyQ', ''], holster: ['KeyX', ''], restart: ['KeyR', ''], view: ['KeyV', ''], map: ['Tab', ''], chat: ['KeyT', 'Enter'], radio: ['KeyM', ''], radioNext: ['KeyN', ''], wave: ['KeyG', ''], cheer: ['KeyH', ''], photo: ['KeyP', ''], notes: ['KeyJ', ''], lookLeft: ['ArrowLeft', ''], lookRight: ['ArrowRight', ''], lookUp: ['ArrowUp', ''], lookDown: ['ArrowDown', ''], orbit: ['Mouse1', 'KeyB'] },
  lefty: { forward: ['KeyI', ''], back: ['KeyK', ''], left: ['KeyJ', ''], right: ['KeyL', ''], jump: ['Space', ''], crouch: ['KeyN', 'ControlRight'], sprint: ['ShiftRight', 'KeyH'], use: ['KeyU', ''], portalA: ['Mouse0', ''], portalB: ['Mouse2', ''], closePortals: ['KeyO', ''], holster: ['Minus', ''], restart: ['KeyP', ''], view: ['KeyM', ''], map: ['Tab', 'Quote'], chat: ['Enter', ''], radio: ['KeyB', ''], radioNext: ['Semicolon', ''], wave: ['Period', ''], cheer: ['Comma', ''], photo: ['Slash', ''], notes: ['KeyY', ''], lookLeft: ['Numpad4', ''], lookRight: ['Numpad6', ''], lookUp: ['Numpad8', ''], lookDown: ['Numpad2', ''], orbit: ['Mouse1', ''] },
  arrows: { forward: ['ArrowUp', ''], back: ['ArrowDown', ''], left: ['ArrowLeft', ''], right: ['ArrowRight', ''], jump: ['Space', ''], crouch: ['ControlRight', ''], sprint: ['ShiftRight', ''], use: ['Enter', 'End'], portalA: ['Mouse0', ''], portalB: ['Mouse2', ''], closePortals: ['Delete', ''], holster: ['Numpad0', ''], restart: ['Backspace', ''], view: ['Insert', ''], map: ['Tab', ''], chat: ['KeyT', ''], radio: ['KeyM', ''], radioNext: ['PageDown', ''], wave: ['Home', ''], cheer: ['PageUp', ''], photo: ['KeyP', ''], notes: ['KeyJ', ''], lookLeft: ['', ''], lookRight: ['', ''], lookUp: ['', ''], lookDown: ['', ''], orbit: ['Mouse1', ''] }
};
const settings = Object.assign({ third: false, camDist: 3.2, autoCam: true, sens: 1, invertY: false, fov: 80, quality: 'mittel', volume: 0.7, music: 0.45, voices: true, natVoices: true, notes: true, bob: true, name: 'Player', addr: '', lang: 'en' }, store.get('settings', {}));
// Sprache: Englisch ist Standard, Deutsch in den Einstellungen. L('english', 'deutsch'), tx(['english', 'deutsch'])
const L = (en, de) => settings.lang === 'de' ? de : en;
const tx = v => Array.isArray(v) ? (settings.lang === 'de' ? v[1] : v[0]) : v;
const LOCALE = () => settings.lang === 'de' ? 'de-DE' : 'en-US';
settings.binds = Object.assign(JSON.parse(JSON.stringify(PRESETS.standard)), settings.binds || {});
for (const [a] of ACTIONS) if (!Array.isArray(settings.binds[a]) || settings.binds[a].length !== 2) settings.binds[a] = PRESETS.standard[a].slice();
const saveSettings = () => store.set('settings', settings);
// 29.4: die bisherigen Figuren sind wieder Standard; wer die MakeHuman-Beta an hatte, bekommt sie einmal ausgeschaltet (in den Einstellungen wieder einschaltbar)
if (!settings.mhOff294) { if (settings.mhBeta) settings.mhBetaWas = true; settings.mhBeta = false; settings.mhOff294 = 1; saveSettings(); }

let layoutMap = null;
try { navigator.keyboard?.getLayoutMap?.().then(m => { layoutMap = m; }).catch(() => { }); } catch (e) { }
const KEYNAMES = {
  de: { Space: 'Leertaste', ShiftLeft: 'Shift links', ShiftRight: 'Shift rechts', ControlLeft: 'Strg links', ControlRight: 'Strg rechts', AltLeft: 'Alt', AltRight: 'Alt Gr', Enter: 'Enter', Tab: 'Tab', Backspace: 'Rücktaste', Delete: 'Entf', End: 'Ende', Home: 'Pos1', Insert: 'Einfg', PageUp: 'Bild ↑', PageDown: 'Bild ↓', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', CapsLock: 'Feststell', Escape: 'Esc', Mouse0: 'Linksklick', Mouse1: 'Mausrad', Mouse2: 'Rechtsklick', Mouse3: 'Maus 4', Mouse4: 'Maus 5', Quote: 'Ä', Semicolon: 'Ö', BracketLeft: 'Ü', Minus: 'ß', Backquote: '^', IntlBackslash: '<' },
  en: { Space: 'Space', ShiftLeft: 'Left Shift', ShiftRight: 'Right Shift', ControlLeft: 'Left Ctrl', ControlRight: 'Right Ctrl', AltLeft: 'Alt', AltRight: 'Alt Gr', Enter: 'Enter', Tab: 'Tab', Backspace: 'Backspace', Delete: 'Del', End: 'End', Home: 'Home', Insert: 'Ins', PageUp: 'Page ↑', PageDown: 'Page ↓', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', CapsLock: 'Caps Lock', Escape: 'Esc', Mouse0: 'Left click', Mouse1: 'Mouse wheel', Mouse2: 'Right click', Mouse3: 'Mouse 4', Mouse4: 'Mouse 5' }
};
function keyName(code) {
  if (!code) return '–';
  const kn = KEYNAMES[settings.lang === 'de' ? 'de' : 'en'];
  if (kn[code]) return kn[code];
  if (layoutMap && layoutMap.get(code)) return layoutMap.get(code).toUpperCase();
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  if (code.startsWith('Numpad')) return 'Num ' + code.slice(6);
  return code;
}
const bindLabel = a => keyName(settings.binds[a][0] || settings.binds[a][1]);

// ---------- Eingabe ----------
const keys = new Set();
const pressed = new Set();   // Aktionen, die in diesem Frame neu gedrückt wurden
let mouseDX = 0, mouseDY = 0;
const isDown = a => { const b = settings.binds[a]; return !!((b[0] && keys.has(b[0])) || (b[1] && keys.has(b[1]))); };   // immer true/false: ein leerer Platz ('') darf nicht als Wert durchrutschen
function codeDown(code) {
  if (keys.has(code)) return;
  keys.add(code);
  for (const [a] of ACTIONS) if (settings.binds[a].includes(code)) pressed.add(a);
}
const codeUp = code => keys.delete(code);
const isBound = code => ACTIONS.some(([a]) => settings.binds[a].includes(code));

// ---------- Renderer ----------
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
renderer.localClippingEnabled = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
const scene = new THREE.Scene();
const FOG = new Color('#dfae8e');
scene.fog = new THREE.Fog(FOG, 110, 520);
const camera = new THREE.PerspectiveCamera(settings.fov, innerWidth / innerHeight, 0.05, 1600);
camera.layers.enable(1);           // Layer 1: Arm mit Portal-Launcher (nur Hauptansicht), Layer 2: eigene Figur
scene.add(camera);
const QUALITY = {
  niedrig: { pr: 0.75, shadow: 0, portal: 0.5, samples: 0, post: 0, npc: 70 },
  mittel: { pr: 1.0, shadow: 2048, portal: 0.75, samples: 0, post: 1, npc: 110 },
  hoch: { pr: 1.5, shadow: 4096, portal: 1, samples: 4, post: 2, npc: 140 }
};
let Q = QUALITY[settings.quality] || QUALITY.mittel;
const MAX_ANISO = renderer.capabilities.getMaxAnisotropy();
// Skelette nur einmal pro Bild rechnen: three.js rechnet sie sonst bei jedem renderer.render() neu (Portal-Ansichten,
// Spiegel, Hauptbild) und lädt jedes Mal die Knochentextur hoch – mit vielen Leuten im Bild und zwei Portalen kostet das spürbar
let RENDER_TICK = 0, IN_RENDER = false;
const MOVE = { walk: 2.5, walkMax: 3.2, run: 7.4 };
// Kamera für Sichtbarkeit von Verkehr/Passanten/Tieren: zu Hause die Fensterblick-Kamera (sonst ist die Stadt draußen leer)
const CULL = { on: false, cam: null };
const cullCam = () => (CULL.on && CULL.cam ? CULL.cam : camera);   // m/s: zügig gehen, rennen (Tests können das alte Tempo setzen)   // nur innerhalb von render() (ein Bild) gilt die Sperre
{ const up = THREE.Skeleton.prototype.update; THREE.Skeleton.prototype.update = function () { if (IN_RENDER) { if (this._tick === RENDER_TICK) return; this._tick = RENDER_TICK; } up.call(this); }; }

// Unbewegliche Kinder einer Gruppe mit gleichem Material zu einem Netz zusammenfassen (weniger Zeichenaufrufe)
function mergeChildren(group) {
  const by = new Map();
  for (const o of [...group.children]) {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.children.length || Array.isArray(o.material)) continue;
    const a = o.geometry.attributes; if (!a.position || !a.normal) continue;
    const key = o.material.uuid + '|' + (a.uv ? 'uv' : '');
    if (!by.has(key)) by.set(key, []); by.get(key).push(o);
  }
  for (const list of by.values()) {
    if (list.length < 2) continue;
    const pos = [], nor = [], uv = [], idx = []; let base = 0, shadow = false, recv = false;
    const nm = new THREE.Matrix3(), v = new Vector3();
    for (const o of list) {
      o.updateMatrix(); const g = o.geometry, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv;
      nm.getNormalMatrix(o.matrix);
      for (let i = 0; i < P.count; i++) {
        v.fromBufferAttribute(P, i).applyMatrix4(o.matrix); pos.push(v.x, v.y, v.z);
        v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z);
        if (U) uv.push(U.getX(i), U.getY(i));
      }
      if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + base); else for (let i = 0; i < P.count; i++) idx.push(i + base);
      base += P.count; shadow = shadow || o.castShadow; recv = recv || o.receiveShadow;
      group.remove(o);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    if (uv.length) geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(base > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1));
    const m = new THREE.Mesh(geo, list[0].material); m.castShadow = shadow; m.receiveShadow = recv; group.add(m);
  }
}

// ---------- Prozedurale Texturen ----------
function canvasTex(w, h, draw, { repeat = true, srgb = true, aniso = true, scale = 1 } = {}) {
  const c = document.createElement('canvas'); c.width = w * scale; c.height = h * scale;
  const g = c.getContext('2d'); if (scale !== 1) g.scale(scale, scale); draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (aniso) t.anisotropy = Math.min(settings.quality === 'hoch' ? 16 : 8, MAX_ANISO);
  return t;
}
function noise(g, w, h, amt, alpha = 0.08, r = rnd) {
  for (let i = 0; i < amt; i++) {
    const v = Math.floor(r() * 255);
    g.fillStyle = `rgba(${v},${v},${v},${alpha})`;
    g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2);
  }
}
const TEX = {};
TEX.asphalt = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#4a4a50'; g.fillRect(0, 0, w, h); noise(g, w, h, 9000, 0.12);
  g.strokeStyle = 'rgba(20,20,25,.35)'; g.lineWidth = 1;
  for (let i = 0; i < 5; i++) { g.beginPath(); let x = rnd() * w, y = rnd() * h; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rnd() - .5) * 40; y += (rnd() - .5) * 40; g.lineTo(x, y); } g.stroke(); }
});
TEX.sidewalk = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#c9c1b4'; g.fillRect(0, 0, w, h); noise(g, w, h, 5000, 0.07);
  g.strokeStyle = 'rgba(90,80,70,.45)'; g.lineWidth = 3;
  for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); }
});
TEX.pavers = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#c98f6a'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { const o = (y % 2) * 32; g.fillStyle = `hsl(${18 + rnd() * 8},${42 + rnd() * 12}%,${52 + rnd() * 10}%)`; g.fillRect(x * 64 + o - 30, y * 32 + 2, 60, 28); g.fillRect(x * 64 + o + 34 - 64 + 64, y * 32 + 2, 0, 0); }
  noise(g, w, h, 3000, 0.06);
});
const FACADES = [];
const CURTAINS = ['#f2c6a0', '#e8a0a8', '#9fd3c7', '#f6e3b4', '#c9b6e4', '#ffffff'];
// Normalenkarte aus Höhenbild (Sobel)
function heightToNormal(hc, strength) {
  const S = hc.width, src = hc.getContext('2d').getImageData(0, 0, S, S).data, out = document.createElement('canvas'); out.width = out.height = S;
  const og = out.getContext('2d'), img = og.createImageData(S, S), d = img.data, H = (x, y) => src[(((y + S) % S) * S + ((x + S) % S)) * 4] / 255;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = (H(x + 1, y - 1) + 2 * H(x + 1, y) + H(x + 1, y + 1)) - (H(x - 1, y - 1) + 2 * H(x - 1, y) + H(x - 1, y + 1));
    const dy = (H(x - 1, y + 1) + 2 * H(x, y + 1) + H(x + 1, y + 1)) - (H(x - 1, y - 1) + 2 * H(x, y - 1) + H(x + 1, y - 1));
    let nx = -dx * strength, ny = dy * strength, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    const i = (y * S + x) * 4; d[i] = (nx * 0.5 + 0.5) * 255; d[i + 1] = (ny * 0.5 + 0.5) * 255; d[i + 2] = (nz * 0.5 + 0.5) * 255; d[i + 3] = 255;
  }
  og.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(out); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = Math.min(8, MAX_ANISO); return t;
}
const dataTex = c => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = Math.min(8, MAX_ANISO); return t; };
for (let f = 0; f < 3; f++) {
  const lit = [], S = 1024, C = 128;
  // Parallel zum Farbbild: Höhe (für Tiefe) und Rauheit (Glas glänzt)
  const hc = document.createElement('canvas'); hc.width = hc.height = S; const hg = hc.getContext('2d');
  const rc = document.createElement('canvas'); rc.width = rc.height = S; const rg = rc.getContext('2d');
  // Fenstermaske: weiß = Glas mit Raum dahinter (Innenraum-Shader), schwarz = Rahmen, Sprossen, Vorhänge, Jalousien
  const mc = document.createElement('canvas'); mc.width = mc.height = S; const mg = mc.getContext('2d'); mg.fillStyle = '#000'; mg.fillRect(0, 0, S, S);
  const MK = (x, y, w, h, v) => { mg.fillStyle = v ? '#fff' : '#000'; mg.fillRect(x, y, w, h); };
  const HR = (x, y, w, h, hv, rv) => {
    if (hv != null) { const v = Math.round(hv * 255); hg.fillStyle = `rgb(${v},${v},${v})`; hg.fillRect(x, y, w, h); }
    if (rv != null) { const v = Math.round(rv * 255); rg.fillStyle = `rgb(${v},${v},${v})`; rg.fillRect(x, y, w, h); }
  };
  HR(0, 0, S, S, 0.55, f === 2 ? 0.45 : 0.9);
  if (f !== 2) for (let i = 0; i < 9000; i++) { const v = 134 + rnd() * 14; hg.fillStyle = `rgba(${v},${v},${v},0.18)`; hg.fillRect(rnd() * S, rnd() * S, 3, 3); }   // Putzstruktur
  const tex = canvasTex(S, S, (g) => {
    g.fillStyle = f === 2 ? '#d7dde2' : '#f4f0ea'; g.fillRect(0, 0, S, S); noise(g, S, S, 26000, 0.035);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const x = c * C, y = r * C;
      if (f === 2) {                                   // Glasfassade
        const grd = g.createLinearGradient(x, y, x + C * 0.7, y + C);
        grd.addColorStop(0, '#8fb3cf'); grd.addColorStop(0.45, '#3d6484'); grd.addColorStop(1, '#27445e');
        g.fillStyle = grd; g.fillRect(x + 4, y + 4, C - 8, C - 26);
        g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.moveTo(x + 4, y + 4); g.lineTo(x + 50, y + 4); g.lineTo(x + 4, y + 60); g.fill();
        g.fillStyle = '#c9d3da'; g.fillRect(x, y, C, 4); g.fillRect(x, y, 4, C); g.fillRect(x + C / 2 - 2, y, 3, C - 22);
        g.fillStyle = '#56636e'; g.fillRect(x + 4, y + C - 22, C - 8, 18);
        HR(x + 4, y + 4, C - 8, C - 26, 0.35, 0.05); HR(x, y, C, 5, 0.85, 0.35); HR(x, y, 5, C, 0.85, 0.35); HR(x + C / 2 - 2, y, 3, C - 22, 0.7, 0.35); HR(x + 4, y + C - 22, C - 8, 18, 0.5, 0.55);
        MK(x + 4, y + 4, C - 8, C - 26, 1); MK(x + C / 2 - 2, y, 3, C - 22, 0);
        lit.push([x + 4, y + 4, C - 8, C - 26, rnd() < 0.25]); continue;
      }
      const wx = x + 30, wy = y + 30, ww = C - 60, wh = C - 56;
      if (f === 1) {                                   // Art déco: Pilaster + Blenden
        g.fillStyle = 'rgba(0,0,0,.05)'; g.fillRect(x, y, 10, C);
        g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x + 2, y, 3, C);
        HR(x, y, 10, C, 0.75, null);
      }
      g.fillStyle = 'rgba(70,55,45,.22)'; g.fillRect(wx - 9, wy - 9, ww + 18, wh + 20);
      g.fillStyle = '#fdfcf9'; g.fillRect(wx - 6, wy - 6, ww + 12, wh + 12);
      HR(wx - 9, wy - 9, ww + 18, wh + 20, 0.45, 0.8); HR(wx - 6, wy - 6, ww + 12, wh + 12, 0.38, 0.45);
      const grd = g.createLinearGradient(wx, wy, wx + ww * 0.5, wy + wh);
      grd.addColorStop(0, '#a9c2d6'); grd.addColorStop(0.5, '#506d88'); grd.addColorStop(1, '#2a3b52');
      g.fillStyle = grd; g.fillRect(wx, wy, ww, wh);
      HR(wx, wy, ww, wh, 0.18, 0.06); MK(wx, wy, ww, wh, 1);
      g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.moveTo(wx, wy); g.lineTo(wx + ww * 0.45, wy); g.lineTo(wx, wy + wh * 0.6); g.fill();
      const k = rnd();
      if (k < 0.28) { g.fillStyle = 'rgba(245,240,228,.92)'; const bh = wh * (0.25 + rnd() * 0.5); g.fillRect(wx, wy, ww, bh); MK(wx, wy, ww, bh, 0); g.fillStyle = 'rgba(0,0,0,.08)'; for (let t = wy + 4; t < wy + bh; t += 5) g.fillRect(wx, t, ww, 1); HR(wx, wy, ww, bh, null, 0.5); }
      else if (k < 0.45) { g.fillStyle = CURTAINS[Math.floor(rnd() * CURTAINS.length)]; g.globalAlpha = 0.9; g.fillRect(wx, wy, ww * 0.28, wh); g.fillRect(wx + ww * 0.72, wy, ww * 0.28, wh); g.globalAlpha = 1; MK(wx, wy, ww * 0.28, wh, 0); MK(wx + ww * 0.72, wy, ww * 0.28, wh, 0); }
      g.fillStyle = '#fdfcf9'; g.fillRect(wx + ww / 2 - 2, wy, 4, wh); g.fillRect(wx, wy + wh * 0.33, ww, 3);
      HR(wx + ww / 2 - 2, wy, 4, wh, 0.3, 0.45); HR(wx, wy + wh * 0.33, ww, 3, 0.3, 0.45); MK(wx + ww / 2 - 2, wy, 4, wh, 0); MK(wx, wy + wh * 0.33, ww, 3, 0);
      g.fillStyle = '#e4ded4'; g.fillRect(wx - 10, wy + wh + 6, ww + 20, 8); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(wx - 10, wy + wh + 14, ww + 20, 6);
      HR(wx - 10, wy + wh + 6, ww + 20, 8, 0.92, 0.7);
      if (f === 1) { g.fillStyle = '#ffffff'; g.fillRect(x + 14, wy - 22, C - 28, 7); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 14, wy - 15, C - 28, 9); HR(x + 14, wy - 22, C - 28, 7, 0.9, 0.7); }
      if (f === 0 && r % 3 === 1 && rnd() < 0.55) {   // Balkon
        g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(wx - 14, wy + wh - 8, ww + 28, 22);
        g.fillStyle = '#efe9df'; g.fillRect(wx - 14, wy + wh + 10, ww + 28, 6);
        g.fillStyle = 'rgba(40,40,46,.85)'; g.fillRect(wx - 14, wy + wh - 26, ww + 28, 3); for (let t = wx - 12; t < wx + ww + 14; t += 7) g.fillRect(t, wy + wh - 26, 2, 36);
        HR(wx - 14, wy + wh + 10, ww + 28, 6, 1, 0.7); HR(wx - 14, wy + wh - 26, ww + 28, 3, 0.95, 0.3); for (let t = wx - 12; t < wx + ww + 14; t += 7) { HR(t, wy + wh - 26, 2, 36, 0.95, 0.3); MK(t, wy + wh - 26, 2, 36, 0); } MK(wx - 14, wy + wh - 26, ww + 28, 3, 0);
      }
      lit.push([wx, wy, ww, wh, rnd() < 0.3]);
    }
  }, { scale: settings.quality === 'hoch' ? 2 : 1 });
  const emi = canvasTex(S, S, (g) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, S, S);
    for (const [x, y, w, h, on] of lit) if (on) { const gr = g.createLinearGradient(x, y, x, y + h); gr.addColorStop(0, '#ffd99a'); gr.addColorStop(1, '#ffb25e'); g.fillStyle = gr; g.globalAlpha = f === 2 ? 0.55 : 0.95; g.fillRect(x, y, w, h); g.globalAlpha = 1; }
  });
  FACADES.push({ tex, emi, nrm: heightToNormal(hc, 2.2), rgh: dataTex(rc), mask: dataTex(mc) });
}
TEX.portal = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#eef2f3'; g.fillRect(0, 0, w, h); noise(g, w, h, 2500, 0.035);
  g.strokeStyle = 'rgba(120,135,140,.55)'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, w - 3, h - 3);
  g.strokeStyle = 'rgba(150,160,165,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
  g.fillStyle = '#1fc8dd';
  for (const [x, y] of [[8, 8], [w - 8, 8], [8, h - 8], [w - 8, h - 8]]) { g.fillRect(x - 6, y - 1.5, 12, 3); g.fillRect(x - 1.5, y - 6, 3, 12); }
});
TEX.concrete = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#8d8a86'; g.fillRect(0, 0, w, h); noise(g, w, h, 9000, 0.09);
  g.fillStyle = 'rgba(60,55,50,.25)'; for (let i = 0; i < 12; i++) g.fillRect(rnd() * w, rnd() * h, 3, 3);
  g.strokeStyle = 'rgba(50,50,50,.3)'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2);
});
TEX.metal = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#3d4248'; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 16) { g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(x, 0, 6, h); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 12, 0, 3, h); }
  noise(g, w, h, 4000, 0.06);
});
TEX.brick = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#6d4436'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < 16; y++) for (let x = -1; x < 8; x++) { const o = (y % 2) * 16; g.fillStyle = `hsl(${10 + rnd() * 10},${40 + rnd() * 15}%,${36 + rnd() * 12}%)`; g.fillRect(x * 32 + o + 1, y * 16 + 1, 30, 14); }
  noise(g, w, h, 3000, 0.07);
});
TEX.wood = canvasTex(256, 256, (g, w, h) => {
  for (let i = 0; i < 8; i++) { g.fillStyle = `hsl(28,${30 + rnd() * 15}%,${30 + rnd() * 12}%)`; g.fillRect(0, i * 32, w, 31); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, i * 32 + 31, w, 1); }
  g.strokeStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 40; i++) { const y = rnd() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + 4, w * .6, y - 4, w, y + 2); g.stroke(); }
});
TEX.crate = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#b0773f'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 6; i++) { g.fillStyle = `hsl(30,45%,${40 + rnd() * 10}%)`; g.fillRect(0, i * 43, w, 41); }
  g.fillStyle = '#6b4321'; g.fillRect(0, 0, w, 22); g.fillRect(0, h - 22, w, 22); g.fillRect(0, 0, 22, h); g.fillRect(w - 22, 0, 22, h);
  g.save(); g.translate(w / 2, h / 2); g.rotate(Math.PI / 4); g.fillRect(-170, -11, 340, 22); g.restore();
  g.fillStyle = 'rgba(20,10,5,.75)'; g.font = 'bold 26px Impact, Arial Narrow, sans-serif'; g.textAlign = 'center'; g.fillText('PALMERA', w / 2, 92); g.fillText('FREIGHT', w / 2, 186);
}, { repeat: false });
TEX.fence = canvasTex(128, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.strokeStyle = '#c8ccd0'; g.lineWidth = 3;
  for (let i = -128; i < 256; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 128, 128); g.stroke(); g.beginPath(); g.moveTo(i + 128, 0); g.lineTo(i, 128); g.stroke(); }
  g.fillStyle = '#9ca2a8'; g.fillRect(0, 0, w, 6);
}, { srgb: true });
TEX.grass = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#4f8a3a'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { g.fillStyle = `hsl(${85 + rnd() * 30},${40 + rnd() * 20}%,${25 + rnd() * 25}%)`; g.fillRect(rnd() * w, rnd() * h, 1, 2 + rnd() * 3); }
});
TEX.sand = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#e8cf9c'; g.fillRect(0, 0, w, h); noise(g, w, h, 12000, 0.1); });
TEX.roof = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#7b7873'; g.fillRect(0, 0, w, h); noise(g, w, h, 14000, 0.14); });
TEX.stripes = canvasTex(128, 128, (g, w, h) => {
  g.fillStyle = '#f2c230'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b1b1b';
  for (let i = -128; i < 256; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 16, 0); g.lineTo(i + 16 + 128, 128); g.lineTo(i + 128, 128); g.fill(); }
});
TEX.frond = canvasTex(256, 64, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.strokeStyle = '#4e6d2a'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
  for (let x = 6; x < w - 4; x += 5) {
    const len = Math.sin(x / w * Math.PI) * (h / 2 - 2);
    g.strokeStyle = `hsl(${82 + rnd() * 24},${48 + rnd() * 18}%,${36 + rnd() * 16}%)`; g.lineWidth = 3;
    g.beginPath(); g.moveTo(x, h / 2); g.lineTo(x + 10, h / 2 - len); g.stroke();
    g.beginPath(); g.moveTo(x, h / 2); g.lineTo(x + 10, h / 2 + len); g.stroke();
  }
}, { repeat: false });
TEX.water = canvasTex(256, 256, (g, w, h) => {
  const img = g.createImageData(w, h); const hgt = new Float32Array(w * h);
  for (let k = 0; k < 6; k++) { const fx = 1 + Math.floor(rnd() * 4), fy = 1 + Math.floor(rnd() * 4), ph = rnd() * 6.28; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) hgt[y * w + x] += Math.sin((x * fx / w + y * fy / h) * 6.2832 + ph) / (k + 1); }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, dx = hgt[y * w + (x + 1) % w] - hgt[i], dy = hgt[((y + 1) % h) * w + x] - hgt[i];
    img.data[i * 4] = 128 + dx * 90; img.data[i * 4 + 1] = 128 + dy * 90; img.data[i * 4 + 2] = 255; img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
}, { srgb: false });
function textTex(text, { w = 512, h = 128, font = 'Anton, Impact, sans-serif', weight = '', color = '#ff4fa0', glow = color, bg = null, size = 90, stroke = null } = {}) {
  return canvasTex(w, h, (g) => {
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
    g.font = `${weight} ${size}px ${font}`.trim(); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = glow; g.shadowBlur = bg ? 0 : 18;
    if (stroke) { g.lineWidth = 8; g.strokeStyle = stroke; g.strokeText(text, w / 2, h / 2 + 4); }
    g.fillStyle = color; g.fillText(text, w / 2, h / 2 + 4); if (!bg) g.fillText(text, w / 2, h / 2 + 4);
  }, { repeat: false });
}
