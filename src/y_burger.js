// ===================================================================
// Teil Y2: Imbisskette „Burger Bro's“ – vier Filialen zum Reingehen (Theke,
// leuchtende Menütafeln, Bestell-Terminals, Sitzplätze, Küche, Getränke),
// Lieferwagen im Verkehr und Bestell-Flyer, die in Gebäuden herumliegen.
// Kaufen kann man nichts – die Geräte haben nur Sprüche.
// ===================================================================
const BRO_SITES = [
  { id: 'park', x0: -47, z0: 60, x1: -35, z1: 76, front: 'e', name: "Burger Bro's Parkside", street: 'Neon Street' },        // am Park, Eingang zur Neon Street
  { id: 'north', x0: -109.5, z0: -73.5, x1: -93.5, z1: -61.5, front: 'n', name: "Burger Bro's Flamingo West", street: 'Flamingo Street' },  // Flamingo Street, Nordwesten (freigehaltenes Grundstück)
  { id: 'east', x0: 93.5, z0: -73.5, x1: 109.5, z1: -61.5, front: 'n', name: "Burger Bro's Flamingo East", street: 'Flamingo Street' },     // Flamingo Street, Nordosten (freigehaltenes Grundstück)
  { id: 'valley', x0: -58, z0: -178, x1: -46, z1: -162, front: 'e', name: "Burger Bro's Valley", street: 'Valley Road' },   // Palmera Valley, am Taleingang
  { id: 'beach', x0: 92, z0: 151, x1: 108, z1: 163, front: 'n', name: "Burger Bro's Beach", street: 'Bayfront Avenue', plaza: [90.5, 145, 109.5, 151] }   // Strand: 6 m Terrasse bis zur Fahrbahn (Bayfront Avenue endet bei z 145)
];
const BRO_SPOTS = [], BRO_FLYERS = [], BRO_LATE = [];
let broTex = null;
// ---------- Texturen ----------
function broTextures() {
  if (broTex) return broTex;
  const T = {};
  // Texturen mit Logo: neu zeichnen, sobald das Porträt geladen ist
  const ctex = (w, h, fn, o) => { const t = canvasTex(w, h, fn, o); if (!broFaceOK) broFaceWait.push(() => { const g = t.image.getContext('2d'); g.clearRect(0, 0, w, h); fn(g, w, h); t.needsUpdate = true; }); return t; };
  T.logo = ctex(512, 512, g => drawBroLogo(g, 512), { repeat: false });
  T.fascia = ctex(2048, 256, g => {
    g.fillStyle = BRO.red; g.fillRect(0, 0, 2048, 256);
    g.fillStyle = BRO.yellow; g.fillRect(0, 0, 2048, 14); g.fillRect(0, 242, 2048, 14);
    g.save(); g.translate(40, 8); drawBroLogo(g, 240, { text: false }); g.restore();
    g.fillStyle = BRO.yellow; g.font = '400 168px Anton, Impact, sans-serif'; g.textBaseline = 'middle';
    g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowOffsetY = 6; g.shadowBlur = 8; g.fillText("BURGER BRO'S", 330, 136);
    g.shadowColor = 'transparent'; g.fillStyle = BRO.cream; g.font = '700 46px Oswald, Arial, sans-serif'; g.fillText(L('BURGERS · FRIES · SHAKES', 'BURGER · POMMES · SHAKES'), 1500, 136);
  }, { repeat: false });
  // drei Menütafeln
  const board = (title, items, pic) => ctex(1024, 460, g => {
    g.fillStyle = '#17171b'; g.fillRect(0, 0, 1024, 460);
    g.fillStyle = BRO.red; g.fillRect(0, 0, 1024, 86); g.fillStyle = BRO.yellow; g.font = '400 64px Anton, Impact, sans-serif'; g.textBaseline = 'middle'; g.fillText(title, 30, 46);
    g.save(); g.translate(900, 44); g.scale(0.15, 0.15); g.translate(-256, -256); drawBroLogo(g, 512, { text: false }); g.restore();
    pic(g); g.font = '600 38px system-ui, Arial, sans-serif';
    items.forEach(([n, p], i) => { const y = 136 + i * 76; g.fillStyle = '#fff'; g.fillText(n, 360, y); g.fillStyle = BRO.yellow; g.textAlign = 'right'; g.fillText(p, 996, y); g.textAlign = 'left'; g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(360, y + 32, 636, 2); });
  }, { repeat: false });
  const burger = (g, x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = '#e79a3c'; g.beginPath(); g.ellipse(0, -30, 110, 70, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#fff3c8'; for (const [a, b] of [[-50, -62], [-10, -74], [30, -60], [62, -44], [-80, -40]]) { g.beginPath(); g.ellipse(a, b, 7, 4, 0.4, 0, 7); g.fill(); }
    g.fillStyle = '#4caf50'; g.fillRect(-118, -30, 236, 16); g.fillStyle = '#ffcc33'; g.beginPath(); g.moveTo(-112, -16); g.lineTo(112, -16); g.lineTo(80, 8); g.lineTo(40, -6); g.lineTo(0, 10); g.lineTo(-50, -6); g.closePath(); g.fill();
    g.fillStyle = '#6b3519'; g.fillRect(-112, -14, 224, 34); g.fillStyle = '#e79a3c'; g.beginPath(); g.ellipse(0, 26, 108, 26, 0, 0, Math.PI); g.fill(); g.fillRect(-108, 20, 216, 8); g.restore(); };
  const fries = (g, x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#ffd24a'; for (let k = -4; k <= 4; k++) g.fillRect(k * 14 - 6, -96 + Math.abs(k) * 8, 12, 90); g.fillStyle = BRO.red; g.beginPath(); g.moveTo(-70, -30); g.lineTo(70, -30); g.lineTo(52, 60); g.lineTo(-52, 60); g.closePath(); g.fill(); g.fillStyle = BRO.yellow; g.beginPath(); g.arc(0, 14, 18, 0, 7); g.fill(); g.restore(); };
  const cup = (g, x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-56, -70); g.lineTo(56, -70); g.lineTo(42, 80); g.lineTo(-42, 80); g.closePath(); g.fill(); g.fillStyle = BRO.red; g.fillRect(-52, -20, 102, 36); g.fillStyle = '#ddd'; g.fillRect(-62, -84, 124, 16); g.fillStyle = '#ff4f8b'; g.fillRect(14, -150, 10, 70); g.restore(); };
  T.menu = [
    board(L('BURGERS', 'BURGER'), [['Bro Classic', '$4.99'], ['Double Bro', '$6.49'], [L('Portal Burger (from both sides)', 'Portal-Burger (von beiden Seiten)'), '$7.77'], ['Cappy Cheese', '$5.49']], g => burger(g, 180, 270, 1.25)),
    board(L('MEALS', 'MENÜS'), [[L('Bro Meal (burger, fries, drink)', 'Bro-Menü (Burger, Pommes, Drink)'), '$8.99'], [L('Sunny Meal – extra sunshine', 'Sunny-Menü – mit extra Sonne'), '$9.49'], [L('Puck Nuggets (6 pcs.)', 'Puck-Nuggets (6 Stück)'), '$5.99'], [L('Hat trick (3 burgers)', 'Hattrick (3 Burger)'), '$13.99']], g => { burger(g, 150, 300, 0.8); fries(g, 270, 280, 1.0); }),
    board(L('DRINKS & DESSERTS', 'DRINKS & DESSERTS'), [['Rift Cola', '$2.49'], ['Palmera Shake', '$3.49'], [L('Laser lemonade', 'Laser-Limo'), '$2.99'], [L('Ice-cold "Penalty" sundae', 'Eisbecher „Strafbank“'), '$2.99']], g => cup(g, 180, 280, 1.3))
  ];
  T.kiosk = ctex(256, 512, g => {
    const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#2a2a30'); gr.addColorStop(1, '#121216'); g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
    g.save(); g.translate(128, 130); g.scale(0.36, 0.36); g.translate(-256, -256); drawBroLogo(g, 512); g.restore();
    g.fillStyle = '#fff'; g.font = '400 40px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.fillText(L('ORDER HERE', 'HIER BESTELLEN'), 128, 300);
    g.fillStyle = BRO.yellow; g.fillRect(34, 340, 188, 64); g.fillStyle = BRO.red; g.font = '400 34px Anton, Impact, sans-serif'; g.fillText('START', 128, 384);
    g.fillStyle = 'rgba(255,255,255,.55)'; g.font = '600 18px system-ui, Arial'; g.fillText(L('Touch the screen', 'Bildschirm berühren'), 128, 450);
  }, { repeat: false });
  T.drinks = ctex(256, 256, g => {
    g.fillStyle = '#d9262c'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff'; g.font = '400 54px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.fillText('RIFT', 128, 90); g.fillText('COLA', 128, 150);
    g.fillStyle = BRO.yellow; g.font = '700 22px Oswald, Arial'; g.fillText(L('FREE REFILL*', 'NACHFÜLLEN GRATIS*'), 128, 200); g.font = '500 13px system-ui'; g.fillStyle = '#ffd9d9'; g.fillText(L('*not in this universe', '*nicht in diesem Universum'), 128, 232);
  }, { repeat: false });
  T.flyer = ctex(512, 724, g => {
    g.fillStyle = BRO.cream; g.fillRect(0, 0, 512, 724);
    g.fillStyle = BRO.red; g.fillRect(0, 0, 512, 250); g.save(); g.translate(256, 128); g.scale(0.44, 0.44); g.translate(-256, -256); drawBroLogo(g, 512); g.restore();
    g.fillStyle = BRO.red; g.font = '400 58px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.fillText(L('ORDER NOW!', 'JETZT BESTELLEN!'), 256, 318);
    g.fillStyle = '#222'; g.font = '700 26px Oswald, Arial'; g.fillText(L('Delivery all over Palmera Bay', 'Lieferung in ganz Palmera Bay'), 256, 362);
    g.font = '500 22px system-ui, Arial'; g.fillStyle = '#555'; g.fillText(L('(mostly)', '(meistens)'), 256, 392);
    g.textAlign = 'left'; g.font = '600 25px system-ui, Arial'; g.fillStyle = '#222';
    [['Bro Classic', '$4.99'], ['Double Bro', '$6.49'], [L('Puck Nuggets', 'Puck-Nuggets'), '$5.99'], ['Palmera Shake', '$3.49']].forEach(([n, p], i) => { g.fillText('• ' + n, 50, 446 + i * 40); g.textAlign = 'right'; g.fillStyle = BRO.red; g.fillText(p, 462, 446 + i * 40); g.textAlign = 'left'; g.fillStyle = '#222'; });
    g.fillStyle = BRO.red; g.fillRect(0, 620, 512, 104); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '400 40px Anton, Impact, sans-serif'; g.fillText('☎ 0800 - BRO - BURGER', 256, 668);
    g.font = '600 17px system-ui, Arial'; g.fillStyle = BRO.yellow; g.fillText(L('Delivery time: between 10 minutes and never.', 'Lieferzeit: zwischen 10 Minuten und nie.'), 256, 702);
  }, { repeat: false });
  T.van = ctex(1024, 512, g => {   // oben: Seitenaufschrift, unten links: Heck
    g.clearRect(0, 0, 1024, 512);
    g.fillStyle = BRO.red; g.beginPath(); g.moveTo(0, 180); g.lineTo(1024, 120); g.lineTo(1024, 250); g.lineTo(0, 250); g.closePath(); g.fill();
    g.fillStyle = BRO.yellow; g.fillRect(0, 238, 1024, 12);
    g.save(); g.translate(60, 6); drawBroLogo(g, 226); g.restore();
    g.fillStyle = BRO.red; g.font = '400 108px Anton, Impact, sans-serif'; g.textBaseline = 'middle'; g.fillText("BURGER BRO'S", 310, 70);
    g.fillStyle = '#fff'; g.font = '700 40px Oswald, Arial'; g.fillText(L('DELIVERY · 0800-BRO-BURGER', 'LIEFERSERVICE · 0800-BRO-BURGER'), 316, 196);
    g.save(); g.translate(16, 268); drawBroLogo(g, 230); g.restore();
  }, { repeat: false });
  T.sign = ctex(512, 160, g => {   // Dachschild des Lieferflitzers
    g.fillStyle = BRO.yellow; g.fillRect(0, 0, 512, 160); g.fillStyle = BRO.red; g.fillRect(0, 0, 512, 14); g.fillRect(0, 146, 512, 14);
    g.font = '400 96px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText("BURGER BRO'S", 256, 84);
  }, { repeat: false });
  broTex = T; return T;
}
// eigenes Material für Innenräume: leuchtet etwas von selbst (das Dach wirft Schatten), Farbe kommt aus den Vertex-Farben
function broMaterials() {
  if (MATERIALS.brolit) return;
  const lit = (m, k) => { m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * ${k.toFixed(2)};`); }; m.customProgramCacheKey = () => 'brolit' + k; return m; };
  MATDEF.brolit = { rough: 0.6 }; MATERIALS.brolit = lit(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }), 0.42);
  const tile = canvasTex(256, 256, g => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#f3ede4' : '#b8312c'; g.fillRect(i * 64, j * 64, 64, 64); } g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 2; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * 64, 0); g.lineTo(k * 64, 256); g.moveTo(0, k * 64); g.lineTo(256, k * 64); g.stroke(); } });
  MATDEF.brotile = { map: tile, s: [2.4, 2.4], rough: 0.35 }; MATERIALS.brotile = lit(new THREE.MeshStandardMaterial({ map: tile, vertexColors: true, roughness: 0.35 }), 0.38);
}
// ---------- Filiale ----------
function broShop(site) {
  const T = broTextures(); broMaterials();
  const F = site.front === 'n' ? [0, -1] : site.front === 's' ? [0, 1] : site.front === 'e' ? [1, 0] : [-1, 0];
  const R = [-F[1], F[0]], cx = (site.x0 + site.x1) / 2, cz = (site.z0 + site.z1) / 2;
  const W = F[0] ? site.z1 - site.z0 : site.x1 - site.x0, D = F[0] ? site.x1 - site.x0 : site.z1 - site.z0;
  const fc = [cx + F[0] * D / 2, cz + F[1] * D / 2];   // Mitte der Vorderkante
  const ry = Math.atan2(-F[0], -F[1]);   // dreht lokales -z auf die Vorderseite
  const P = (u, v) => [fc[0] + R[0] * u - F[0] * v, fc[1] + R[1] * u - F[1] * v];
  { const [ex, ez] = P(0, -3.4); site.entry = new Vector3(ex, 0.15, ez); }   // vor dem Eingang (Ziel fürs Navi)
  const box = (u0, y0, v0, u1, y1, v1, mat, o = {}) => { const [ax, az] = P(u0, v0), [bx, bz] = P(u1, v1); return addBox(Math.min(ax, bx), y0, Math.min(az, bz), Math.max(ax, bx), y1, Math.max(az, bz), mat, o); };
  const geo = (mat, g, u, y, v, rot = 0, col = null, s = 1) => { const [x, z] = P(u, v); addGeo(mat, g, M4(x, y, z, ry + rot, s, s, s), col); };
  const sign = (tex, u, y, v, w, h, out = true, glow = true) => { const [x, z] = P(u, v); return addSign(tex, x, y, z, w, h, ry + (out ? Math.PI : 0), glow); };
  const H = 3.6, hw = W / 2, BR = { col: '#c45a48' }, RED = '#d9262c', CREAM = '#fff1dc';
  // Palmen und Büsche, die hier im Weg stünden, verschwinden
  const inside = (x, z, m = 1) => x > site.x0 - m && x < site.x1 + m && z > site.z0 - m && z < site.z1 + m;
  for (let i = palmList.length - 1; i >= 0; i--) { const [x, , z] = palmList[i]; if (inside(x, z)) { palmList.splice(i, 1); for (const b of queryBoxes(x - 0.3, z - 0.3, x + 0.3, z + 0.3)) if (Math.abs(b.min.x - (x - 0.25)) < 1e-3 && Math.abs(b.min.z - (z - 0.25)) < 1e-3) b.off = true; } }
  for (let i = bushList.length - 1; i >= 0; i--) if (inside(bushList[i][0], bushList[i][2])) bushList.splice(i, 1);
  // Boden, Wände, Glasfront mit Eingang, Dach
  box(-hw, 0.15, 0, hw, 0.19, D, 'brotile', { solid: false });
  box(-hw, 0.12, 0, hw, 0.19, D, null, { visible: false });
  box(-hw, 0.15, D - 0.25, hw, H, D, 'brick', BR);
  for (const s of [-1, 1]) box(s * hw, 0.15, 0, s * (hw - 0.25), H, D - 0.25, 'brick', BR);
  for (const [a, b] of [[-hw, -1.3], [1.3, hw]]) { box(a, 0.15, 0, b, 0.6, 0.25, 'brick', BR); box(a + (a < 0 ? 0.25 : 0), 0.6, 0.08, b - (b > 0 ? 0.25 : 0), 2.9, 0.17, 'glass'); }
  box(-1.3, 2.6, 0.08, 1.3, 2.9, 0.17, 'glass');
  for (const u of [-hw + 0.125, -hw / 2, -1.42, 1.42, hw / 2, hw - 0.125]) box(u - 0.12, 0.15, 0, u + 0.12, 2.9, 0.25, 'plain', { col: '#2a2b30' });
  box(-hw - 0.2, 2.9, -0.1, hw + 0.2, H + 0.05, 0.25, 'plain', { col: RED });
  box(-hw - 0.2, H, -0.1, hw + 0.2, H + 0.45, D + 0.2, 'concrete', { col: '#d8d0c6', top: 'roof' });
  box(-hw - 0.2, H + 0.45, -0.1, hw + 0.2, H + 0.95, 0.15, 'plain', { col: BRO.yellow });
  sign(T.fascia, 0, H + 0.3, -0.13, Math.min(W - 1, 12), 1.5);
  // Vordach über dem Eingang
  box(-2.2, 2.9, -1.4, 2.2, 3.05, 0.0, 'plain', { col: RED, solid: false });
  // Innen: Wandverkleidung (unten rot, oben hell), Decke mit Leuchtfeldern
  const iw = hw - 0.25;
  for (const s of [-1, 1]) { box(s * iw, 0.19, 0.25, s * (iw - 0.04), 1.1, D - 0.25, 'brolit', { col: '#c8312c', solid: false }); box(s * iw, 1.1, 0.25, s * (iw - 0.04), H - 0.05, D - 0.25, 'brolit', { col: CREAM, solid: false }); }
  box(-iw, 0.19, D - 0.29, iw, H - 0.05, D - 0.25, 'brolit', { col: '#2a2a2f', solid: false });
  box(-iw, H - 0.1, 0.25, iw, H - 0.05, D - 0.25, 'brolit', { col: '#fff7ea', solid: false });
  for (const v of [2.2, 5.0, 8.6]) for (const u of [-W * 0.28, 0, W * 0.28]) box(u - 0.7, H - 0.13, v - 0.3, u + 0.7, H - 0.1, v + 0.3, 'glow', { col: '#fff4dc', solid: false });
  // Theke mit Kassen, dahinter die Küche
  const cv = D - 4.3;   // Vorderkante der Theke
  box(-hw * 0.62, 0.19, cv, hw * 0.62, 1.05, cv + 0.9, 'plain', { col: RED });
  box(-hw * 0.62 - 0.05, 1.05, cv - 0.05, hw * 0.62 + 0.05, 1.1, cv + 0.95, 'marble', { col: '#f5f2ec', solid: false });
  box(-hw * 0.62, 0.3, cv - 0.02, hw * 0.62, 0.36, cv, 'glow', { col: BRO.yellow, solid: false });
  for (const u of [-2.6, 0, 2.6]) { geo('plain', roundedBoxGeo(0.42, 0.12, 0.32, 0.03, 2), u, 1.16, cv + 0.45, 0, '#1d1d22'); geo('glow', new THREE.BoxGeometry(0.34, 0.22, 0.02), u, 1.33, cv + 0.42, 0, '#7fd8ff'); }
  for (let k = 0; k < 5; k++) geo('plain', new THREE.BoxGeometry(0.46, 0.02, 0.34), hw * 0.62 - 0.4, 1.12 + k * 0.025, cv + 0.45, 0, RED);   // Tabletts
  box(-iw, 0.19, D - 0.95, iw, 0.95, D - 0.29, 'metal', { col: '#c9ced4' });   // Küchenzeile hinten
  box(-iw, 0.95, D - 0.95, iw, 0.99, D - 0.29, 'metal', { col: '#e8ebee', solid: false });
  for (const u of [-4.5, -3.3]) { box(u - 0.5, 0.99, D - 0.9, u + 0.5, 1.25, D - 0.4, 'metal', { col: '#8f969e', solid: false }); box(u - 0.4, 1.2, D - 0.85, u + 0.4, 1.22, D - 0.45, 'glow', { col: '#ffb347', solid: false }); }   // Fritteusen
  box(1.6, 0.99, D - 0.9, 4.2, 1.06, D - 0.4, 'metal', { col: '#3b3e44', solid: false }); box(1.7, 1.06, D - 0.88, 4.1, 1.07, D - 0.42, 'glow', { col: '#ff6a3d', solid: false });   // Grillplatte
  box(-2.4, 1.45, D - 2.15, 2.4, 1.5, D - 1.75, 'metal', { col: '#c9ced4', solid: false }); box(-2.4, 1.85, D - 2.15, 2.4, 1.88, D - 1.75, 'glow', { col: '#ffbe6a', solid: false });   // Wärmebrücke
  for (let k = 0; k < 6; k++) { geo('plain', new THREE.CylinderGeometry(0.09, 0.1, 0.09, 12), -2 + k * 0.8, 1.55, D - 1.95, 0, '#e8a33c'); geo('plain', new THREE.BoxGeometry(0.12, 0.14, 0.08), -1.6 + k * 0.8, 1.57, D - 1.95, 0, BRO.red); }
  // Menütafeln über der Küche
  T.menu.forEach((t, i) => sign(t, (1 - i) * 4.3, 2.55, D - 0.32, 4.0, 1.8, true));   // von innen gesehen: Burger links
  // Bestell-Terminals am Eingang, Getränkeautomat neben der Theke
  for (const s of [-1, 1]) {
    const u = s * 2.6, v = 1.2;
    box(u - 0.35, 0.19, v - 0.12, u + 0.35, 1.9, v + 0.12, 'plain', { col: '#f4f4f6' });
    const [kx, kz] = P(u, v - 0.13); addSign(T.kiosk, kx, 1.15, kz, 0.56, 1.12, ry + Math.PI);
    broSpot(P(u, v - 0.4), 1.3, L('Order (E)', 'Bestellen (E)'), 'kiosk');
  }
  { const u = hw * 0.62 + 1.1, v = cv + 0.2; box(u - 0.5, 0.19, v - 0.35, u + 0.5, 1.75, v + 0.35, 'plain', { col: '#2a2b30' }); const [dx, dz] = P(u, v - 0.36); addSign(T.drinks, dx, 1.2, dz, 0.8, 0.8, ry + Math.PI); broSpot(P(u, v - 0.7), 1.2, L('Get a drink (E)', 'Getränk zapfen (E)'), 'drink'); }
  // Sitzplätze: Tische mit Stühlen, an den Fenstern Bänke
  const tables = [];
  for (const v of [2.6, 5.2]) for (const u of [-W * 0.34, -W * 0.18, W * 0.18, W * 0.34]) tables.push([u, v]);
  tables.forEach(([u, v], i) => {
    geo('plain', roundedBoxGeo(0.86, 0.05, 0.86, 0.02, 2), u, 0.77, v, 0, '#f7f4ee'); geo('metal', new THREE.CylinderGeometry(0.05, 0.05, 0.6, 10), u, 0.47, v, 0, '#2a2b30'); geo('metal', new THREE.CylinderGeometry(0.28, 0.3, 0.03, 16), u, 0.2, v, 0, '#2a2b30');
    box(u - 0.42, 0.19, v - 0.42, u + 0.42, 0.8, v + 0.42, null, { visible: false });
    for (const s of [-1, 1]) { const c = (i + (s > 0 ? 1 : 0)) % 2 ? BRO.yellow : RED; geo('plain', roundedBoxGeo(0.46, 0.06, 0.44, 0.03, 2), u, 0.48, v + s * 0.62, 0, c); geo('plain', roundedBoxGeo(0.46, 0.5, 0.06, 0.03, 2), u, 0.75, v + s * 0.84, 0, c); geo('metal', new THREE.CylinderGeometry(0.025, 0.025, 0.3, 8), u, 0.33, v + s * 0.62, 0, '#2a2b30'); }
    if ((i + site.id.length) % 3 === 0) { const sg = (i % 2) ? 1 : -1, [gx, gz] = P(u, v + sg * 0.62); NPC_SPOTS.still.push([gx, gz, Math.atan2(-sg * F[0], -sg * F[1]), 'sit']); }   // Gäste am Tisch
    if (i % 3 === 0) broFlyer(...P(u + 0.12, v - 0.1), 0.8, ry + 0.4 + i);
    if (i % 3 === 1) { geo('plain', new THREE.BoxGeometry(0.4, 0.015, 0.3), u - 0.1, 0.81, v + 0.05, 0.3, RED); geo('plain', new THREE.CylinderGeometry(0.04, 0.035, 0.16, 10), u + 0.15, 0.88, v - 0.1, 0, '#ffffff'); }
  });
  broFlyer(...P(-1.6, cv + 0.3), 1.115, ry + 0.2);
  // Mülleimer mit Klappe, Pflanze, Bild an der Wand
  geo('plain', roundedBoxGeo(0.55, 1.0, 0.45, 0.05, 2), -hw + 0.6, 0.69, 0.75, 0, '#3a3b40'); geo('glow', new THREE.BoxGeometry(0.3, 0.12, 0.02), -hw + 0.6, 0.98, 0.52, 0, BRO.yellow);
  { const [px, pz] = P(-iw + 0.03, D * 0.45); const m = addSign(T.logo, px, 2.25, pz, 1.4, 1.4, ry - Math.PI / 2, false); m.rotation.y = ry + Math.PI / 2 * (R[0] || R[1] ? 1 : 1); }
  // draußen: Leuchtmast mit Logo und zwei Tische mit Sonnenschirm
  // schmaler Gehweg vor der Front (Filiale am Park): Tische und Mast dicht an die Fassade, sonst stünden sie auf der Straße
  const bc = q => Math.round(q / 56) * 56, inCity = Math.abs(cx) < 140 && Math.abs(cz) < 140;
  const sd = !inCity ? 9 : site.front === 'e' ? bc(cx) + 23 - site.x1 : site.front === 'w' ? site.x0 - (bc(cx) - 23) : site.front === 'n' ? site.z0 - (bc(cz) - 23) : bc(cz) + 23 - site.z1;
  const tight = sd < 4, tv = tight ? -Math.max(0.95, sd / 2) : -2.0, ur = tight ? 0.95 : 1.25;
  { const u = hw + 1.6, v = tight ? tv : -2.6; const [x, z] = P(u, v); addBox(x - 0.15, 0.15, z - 0.15, x + 0.15, 7.6, z + 0.15, 'metal', { col: '#2a2b30' });
    for (const k of [0, Math.PI]) addSign(T.logo, x + F[0] * (k ? -0.04 : 0.04), 8.3, z + F[1] * (k ? -0.04 : 0.04), 2.8, 2.8, ry + Math.PI + k); }
  for (const u of tight ? [-3.4, 3.4] : [-hw + 2.2, hw - 2.2]) { const v = tv;
    geo('plain', new THREE.CylinderGeometry(0.45, 0.45, 0.04, 18), u, 0.74, v, 0, '#f7f4ee'); geo('metal', new THREE.CylinderGeometry(0.035, 0.035, 2.3, 8), u, 1.3, v, 0, '#d0d0d0');
    geo('cloth', new THREE.ConeGeometry(ur, 0.45, 12, 1, true), u, 2.45, v, 0, RED);
    box(u - 0.45, 0.15, v - 0.45, u + 0.45, 0.76, v + 0.45, null, { visible: false });
  }
  // Außen an Seiten und Rückseite: bisher nur glatte Klinkerwände. Jetzt läuft das rote Band und die gelbe Dachkante
  // ringsum, an den Seiten sitzen Fenster und das Logo, hinten Personaltür, Lüftung und auf dem Dach ein Klimagerät
  // (alles nur vorgesetzt, ohne Kollision)
  { const V = { solid: false }, c = col => Object.assign({ col }, V);
    for (const s of [-1, 1]) {
      box(s * hw, 2.9, 0.25, s * (hw + 0.06), 3.25, D, 'plain', c(RED));
      box(s * (hw + 0.2), H + 0.45, -0.1, s * (hw + 0.06), H + 0.72, D + 0.2, 'plain', c(BRO.yellow));
      for (const vc of [D * 0.2, D * 0.42]) {
        box(s * hw, 0.95, vc - 1.05, s * (hw + 0.07), 2.55, vc + 1.05, 'plain', c('#2a2b30'));
        box(s * hw, 1.05, vc - 0.95, s * (hw + 0.09), 2.45, vc + 0.95, 'plain', c('#1f262e'));
        box(s * hw, 1.05, vc - 0.95, s * (hw + 0.1), 2.45, vc + 0.95, 'glass', c('#c4ccd4'));
        box(s * hw, 1.05, vc - 0.04, s * (hw + 0.11), 2.45, vc + 0.04, 'plain', c('#2a2b30'));
      }
      const [lx, lz] = P(s * (hw + 0.075), D * 0.72), d = [R[0] * s, R[1] * s];
      addSign(T.logo, lx, 1.85, lz, 2.0, 2.0, Math.atan2(d[0], d[1]), false);
    }
    box(-hw, 2.9, D, hw, 3.25, D + 0.06, 'plain', c(RED));
    box(-hw - 0.2, H + 0.45, D + 0.06, hw + 0.2, H + 0.72, D + 0.2, 'plain', c(BRO.yellow));
    const du = hw * 0.45;
    box(du - 0.6, 0.15, D, du + 0.6, 2.25, D + 0.05, 'metal', c('#6d737b'));                 // Personaltür
    box(du - 0.68, 2.25, D, du + 0.68, 2.33, D + 0.06, 'plain', c('#2a2b30'));
    box(du - 0.9, 2.5, D, du + 0.9, 2.6, D + 0.85, 'plain', c('#2a2b30'));                    // Vordach
    box(du - 0.15, 2.38, D + 0.04, du + 0.15, 2.48, D + 0.12, 'glow', c('#fff1c8'));         // Lampe
    box(-hw * 0.55 - 0.7, 1.9, D, -hw * 0.55 + 0.7, 2.7, D + 0.4, 'metal', c('#9aa1a9'));     // Lüftung
    for (let k = 0; k < 4; k++) box(-hw * 0.55 - 0.6, 2.0 + k * 0.17, D + 0.4, -hw * 0.55 + 0.6, 2.06 + k * 0.17, D + 0.42, 'plain', c('#5d636b'));
    box(-1.4, H + 0.45, D - 3.2, 0.6, H + 1.35, D - 1.6, 'metal', c('#b4bac1'));               // Klimagerät auf dem Dach
    geo('metal', new THREE.CylinderGeometry(0.28, 0.28, 1.2, 12), hw * 0.5, H + 1.05, D - 2.2, 0, '#9aa1a9');   // Abluftrohr der Küche
  }
  // Mitarbeiter hinter der Theke
  { const [x, z] = P(0.6, cv + 1.45); NPC_SPOTS.still.push([x, z, ry + Math.PI, 'idle', null, null, 'bro']); }
}
// Stelle zum Benutzen (E) in einer Filiale
function broSpot([x, z], y, label, kind) {
  const s = { enabled: true, pos: new Vector3(x, y, z), label: () => label, onUse: () => broUse(kind), btnMat: { emissive: new Color() } };
  switches.push(s); BRO_SPOTS.push(s); return s;
}
const BRO_JOKES = {
  kiosk: [['The order system is on its lunch break. Back in 5 minutes. Since 2019.', 'Das Bestellsystem macht Mittagspause. Bin in 5 Minuten zurück. Seit 2019.'], ['Error 404: Burger not found.', 'Fehler 404: Burger nicht gefunden.'], ['Please insert real money. Pixel dollars are not accepted.', 'Bitte echtes Geld einwerfen. Pixel-Dollar werden nicht angenommen.'], ['Your order: 1x nothing. Ready in 0 seconds!', 'Deine Bestellung: 1x nichts. Fertig in 0 Sekunden!'], ['Upsell: Would you like extra air with that?', 'Darf es noch etwas extra Luft dazu sein?']],
  drink: [['Glug glug … only flavored air came out.', 'Blubb … leider nur Luft mit Geschmack.'], ['Rift Cola tastes a bit like a portal. Fizzy.', 'Rift-Cola schmeckt ein bisschen nach Portal. Prickelt.'], ['Free refill! Of nothing.', 'Gratis nachfüllen! Und zwar nichts.']]
};
const BRO_MEAL_LINES = [['You look exhausted! Here, a Bro meal – on the house.', 'Du siehst ja völlig fertig aus! Hier, ein Bro-Menü – geht aufs Haus.'], ['Hungry? Here are a few Puck Nuggets, that gives you power.', 'Hunger? Hier, ein paar Puck-Nuggets, das gibt Kraft.']];
const BRO_STAFF_LINES = [['Welcome to Burger Bro\'s! The fryer is on vacation today, sorry.', 'Willkommen bei Burger Bro\'s! Die Fritteuse hat heute leider Urlaub.'], ['Our boss always wears his red cap. Even in the shower, they say.', 'Der Chef trägt immer seine rote Cap. Sogar unter der Dusche, sagt man.'], ['Puck Nuggets are sold out. The hockey team was here.', 'Puck-Nuggets sind aus. Die Eishockey-Mannschaft war da.'], ['You can find our flyers everywhere. Really everywhere.', 'Unsere Flyer findest du überall. Wirklich überall.'], ['Delivery? Our drivers are somewhere out there. Somewhere.', 'Lieferung? Unsere Fahrer sind da draußen irgendwo unterwegs. Irgendwo.']];
let broJokeK = 0;
function broUse(kind) {
  if (powerOn() && powerVal() < 95) {   // Essen und Trinken kosten Geld (Kraft voll gibt es auch umsonst: zu Hause schlafen)
    const price = kind === 'drink' ? 3 : 9;
    if (state.money < price) { sfx.ui('error'); toast(L(`That's $${price} – you don't have enough money. Sleeping at home fills your power for free.`, `Das macht ${price} $ – du hast nicht genug Geld. Zu Hause schlafen füllt die Kraft umsonst auf.`)); return; }
    state.money -= price; saveProgress(); netProgress(); sfx.ui('confirm');
    refillPower(kind === 'drink' ? L(`Rift Cola ($${price}): fizzy and full of sugar.`, `Rift-Cola (${price} $): prickelt und ist voller Zucker.`) : L(`Order: 1x Bro meal ($${price}).`, `Bestellung: 1x Bro-Menü (${price} $).`));
    if (kind === 'drink') playSnd('splash', { vol: 0.25, rate: 1.6 }); return;
  }
  const J = BRO_JOKES[kind]; sfx.ui(kind === 'kiosk' ? 'click' : 'select'); toast(tx(J[(broJokeK++) % J.length])); if (kind === 'drink') playSnd('splash', { vol: 0.25, rate: 1.6 }); }
// ---------- Bestell-Flyer ----------
let broFlyerMat = null;
function broFlyer(x, z, y, yaw) {
  const T = broTextures();
  if (!broFlyerMat) broFlyerMat = new THREE.MeshStandardMaterial({ map: T.flyer, roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -2 });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.297), broFlyerMat); m.rotation.set(-Math.PI / 2, 0, yaw, 'YXZ'); m.rotation.order = 'YXZ'; m.rotation.set(-Math.PI / 2, yaw, 0);
  m.position.set(x, y + 0.004, z); m.receiveShadow = true; scene.add(m); BRO_FLYERS.push(m);
  const s = { enabled: true, pos: new Vector3(x, y + 0.05, z), label: () => L('Read the flyer (E)', 'Flyer lesen (E)'), onUse: () => showFlyer(), btnMat: { emissive: new Color() } };
  switches.push(s); return m;
}
function showFlyer() {
  const el = $('flyer'); if (!el) return;
  if (!el.firstChild) { const c = broTextures().flyer.image; const img = document.createElement('canvas'); img.width = c.width; img.height = c.height; img.getContext('2d').drawImage(c, 0, 0); el.appendChild(img); }
  el.classList.add('on'); sfx.ui('select'); clearTimeout(showFlyer.t); showFlyer.t = setTimeout(() => el.classList.remove('on'), 6500);
  if (!state.flyerRead) { state.flyerRead = true; saveProgress(); }
}
// ---------- Lieferwagen im Verkehr: Kastenwagen mit Logo ----------
// Lieferflitzer: kleiner Zweitürer wie bei Pizza-Lieferdiensten (ca. 3,2 m), Beklebung und Dachschild
VEH.brovan = { L: 1.58, W: 0.82, wx: [1.02, -1.04], R: 0.3, pf: 4, pr: 5, tumble: 0.45, bro: true,
  top: [[1.58, .52], [1.56, .66], [1.48, .76], [1.2, .83], [.9, .88], [.62, .92], [.25, 1.28], [.02, 1.46], [-1.18, 1.47], [-1.42, 1.4], [-1.54, 1.2], [-1.57, 1.0], [-1.58, .64]],
  belt: [[1.58, .93], [.62, .93], [-1.4, 1.0], [-1.58, 1.0]], bot: [[1.58, .33], [1.4, .24], [1.1, .18], [-1.1, .18], [-1.42, .25], [-1.58, .38]],
  ws: [.62, .02], rw: [-1.38, -1.56], side: [[.55, -.5], [-.58, -1.25]], doors: [.66, -.6], grille: 'slim', head: 'round', tail: 'split', rim: 'mesh' };
function broVans(list) {
  let n = 0;
  for (const c of list) { if (n >= 6) break; if (c.kind === 'van' || (c.id % 23 === 5 && c.kind !== 'taxi')) { c.kind = 'brovan'; const S = VEH.brovan; c.len = S.L; c.wid = S.W; c.color = new Color('#f6f6f4'); c.col = '#f6f6f4'; n++; } }
}
function broVanDecal() {
  const S = VEH.brovan, pos = [], uv = [], nrm = [], idx = [];
  const quad = (pts, n, uvs) => { const b = pos.length / 3; for (let i = 0; i < 4; i++) { pos.push(...pts[i]); nrm.push(...n); uv.push(...uvs[i]); } idx.push(b, b + 1, b + 2, b, b + 2, b + 3); };
  const x0 = -0.72, x1 = 0.6, y0 = 0.5, y1 = 0.87, zS = S.W + 0.012;   // Tür unter der Fensterlinie, frei vom Radlauf
  quad([[x0, y0, zS], [x1, y0, zS], [x1, y1, zS], [x0, y1, zS]], [0, 0, 1], [[0, 0.5], [1, 0.5], [1, 1], [0, 1]]);
  quad([[x1, y0, -zS], [x0, y0, -zS], [x0, y1, -zS], [x1, y1, -zS]], [0, 0, -1], [[0, 0.5], [1, 0.5], [1, 1], [0, 1]]);
  const xr = -S.L - 0.012; quad([[xr, 0.46, 0.23], [xr, 0.46, -0.23], [xr, 0.92, -0.23], [xr, 0.92, 0.23]], [-1, 0, 0], [[0, 0], [0.25, 0], [0.25, 0.5], [0, 0.5]]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return g;
}
function broVanGfx(G, count) {
  const m = new THREE.MeshStandardMaterial({ map: broTextures().van, transparent: true, roughness: 0.45, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const geo = broVanDecal();
  for (const list of [G.body, G.bodyLo]) { const im = new THREE.InstancedMesh(geo, m, count); im.frustumCulled = false; im.receiveShadow = true; scene.add(im); list.push(im); }
  // Dachschild: schmale Tafel längs auf dem Dach, Schrift auf beiden Seiten, Stirnseiten und Deckel einfarbig gelb
  const sg = new THREE.BoxGeometry(0.92, 0.3, 0.07), uvA = sg.attributes.uv;
  for (let f = 0; f < 4; f++) for (let i = 0; i < 4; i++) uvA.setXY(f * 4 + i, 0.01, 0.4);
  sg.translate(-0.55, 1.47 + 0.19, 0);
  const foot = new THREE.BoxGeometry(0.7, 0.04, 0.22); foot.translate(-0.55, 1.49, 0); for (let i = 0; i < foot.attributes.uv.count; i++) foot.attributes.uv.setXY(i, 0.5, 0.05);
  const sm = new THREE.MeshStandardMaterial({ map: broTextures().sign, roughness: 0.5 });
  for (const geo2 of [sg, foot]) for (const list of [G.body, G.bodyLo]) { const im = new THREE.InstancedMesh(geo2, sm, count); im.frustumCulled = false; im.castShadow = true; im.receiveShadow = true; scene.add(im); list.push(im); }
}
// ---------- Aufbau ----------
// ---------- Burger-Truck an der Hafenpromenade (West): Lieferwagen mit Klappe, Markise, Theke, Holzdeck, zwei Tischen und Gästen ----------
const BRO_TRUCK = { x: -112, z: 155 };   // Hafenpromenade West, Klappe zum Meer (Park und Taleingang haben schon einen Burger Bro's)
function buildBroTruck() {
  const T = broTextures(), X = BRO_TRUCK.x, Z = BRO_TRUCK.z, zf = Z + VEH.van.W;   // Klappe zeigt nach +z (zum Weg)
  addBox(X - 7.2, -0.4, Z - 2.3, X + 7.2, 0.15, Z + 3.6, 'wood', { col: '#b98a5a' });   // Holzdeck (gleiche Höhe wie die Gehwege)
  const van = carMesh('van', '#f6f6f4'); van.position.set(X, 0.15, Z); van.rotation.y = Math.PI; scene.add(van);
  const dec = new THREE.Mesh(broVanDecal(), new THREE.MeshStandardMaterial({ map: T.van, transparent: true, roughness: 0.45, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  dec.position.copy(van.position); dec.rotation.y = Math.PI; scene.add(dec);
  addBox(X - VEH.van.L, 0.15, Z - VEH.van.W, X + VEH.van.L, 2.55, Z + VEH.van.W, null, { visible: false });
  // offene Klappe: warm beleuchteter Innenraum mit Menütafel, Theke, gelbe Markise
  const inMat = new THREE.MeshStandardMaterial({ color: '#2a1d16', emissive: '#ffb066', emissiveIntensity: 0.35, roughness: 0.9 });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.85), inMat); win.position.set(X - 0.6, 1.62, zf + 0.03); scene.add(win);
  addSign(T.menu[0] || T.logo, X - 0.1, 1.68, zf + 0.04, 0.9, 0.62, 0, true);
  addGeo('metal', roundedBoxGeo(2.7, 0.06, 0.42, 0.02, 1), M4(X - 0.6, 1.18, zf + 0.2), '#c9ccd2');
  addBox(X - 1.95, 0.15, zf, X + 0.75, 1.15, zf + 0.42, null, { visible: false });
  addGeo('plain', roundedBoxGeo(2.9, 0.05, 0.95, 0.02, 1), M4(X - 0.6, 2.28, zf + 0.42, 0, 1, 1, 1, 0.38), BRO.yellow);
  for (const dx of [-1.95, 0.75]) addGeo('metal', new THREE.CylinderGeometry(0.02, 0.02, 0.62, 6), M4(X + dx, 1.95, zf + 0.78, 0, 1, 1, 1, -0.55), '#c9ccd2');
  addSign(T.logo, X - 0.6, 2.95, Z, 1.0, 1.0, 0, true);   // Logo-Schild auf dem Dach
  broSpot([X - 0.6, zf + 0.95], 1.3, L('Order at the Bro\'s Truck (E)', 'Am Bro\'s Truck bestellen (E)'), 'kiosk');
  // zwei Tische mit je zwei Stühlen neben dem Wagen, auf einem sitzt jemand
  for (const [tx, tz, guest] of [[X - 4.6, Z + 1.3, 1], [X + 4.6, Z + 1.3, -1]]) {
    addGeo('plain', roundedBoxGeo(0.86, 0.05, 0.86, 0.02, 2), M4(tx, 0.77, tz), '#f7f4ee'); addGeo('metal', new THREE.CylinderGeometry(0.05, 0.05, 0.6, 10), M4(tx, 0.47, tz), '#2a2b30');
    addGeo('metal', new THREE.CylinderGeometry(0.28, 0.3, 0.03, 16), M4(tx, 0.17, tz), '#2a2b30'); addBox(tx - 0.42, 0.15, tz - 0.42, tx + 0.42, 0.8, tz + 0.42, null, { visible: false });
    for (const sx of [-1, 1]) { const cx = tx + sx * 0.62, c = sx > 0 ? BRO.yellow : BRO.red;
      addGeo('plain', roundedBoxGeo(0.44, 0.06, 0.46, 0.03, 2), M4(cx, 0.48, tz), c); addGeo('plain', roundedBoxGeo(0.06, 0.5, 0.46, 0.03, 2), M4(cx + sx * 0.2, 0.75, tz), c);
      for (const [lx, lz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) addGeo('metal', new THREE.CylinderGeometry(0.015, 0.015, 0.32, 5), M4(cx + lx, 0.31, tz + lz), '#2a2b30');
      if (sx === guest) NPC_SPOTS.still.push([cx, tz, Math.atan2(sx, 0), 'sit']); }
  }
  // Schlange vor der Klappe
  NPC_SPOTS.still.push([X - 0.9, zf + 1.35, 0, 'wait'], [X + 0.1, zf + 2.25, -0.3, 'phone']);
  BRO_TRUCK.entry = new Vector3(X - 0.6, 0.15, zf + 1.4);
}
function buildBurgers() {
  for (const s of BRO_SITES) { if (s.plaza) { const [a, b, c, d] = s.plaza; addBox(a, -0.6, b, c, 0.16, d, 'pavers'); } broShop(s); }   // gepflasterter Vorplatz (Strandfiliale)
  buildBroTruck(); BLIP_HOOKS.push(L0 => L0.push({ p: BRO_TRUCK.entry, kind: 'bro', col: BRO.yellow }));
  BLIP_HOOKS.push(L0 => { for (const s of BRO_SITES) L0.push({ p: s.entry, kind: 'bro', col: BRO.yellow }); });
  for (const f of BRO_LATE.splice(0)) f();
}
