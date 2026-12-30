// ===================================================================
// Teil Q2: Immobilien – Wohnung verkaufen oder zum Büro umbauen, Villa im Palmera Valley
// mit Ausbauten (Pool, Solaranlage, Wallbox, E-Auto). Alles kostet Geld; die Immobilien-App
// im Handy zeigt Preise, Stand und die Knöpfe. Firmen- und Automarken sind erfunden.
// ===================================================================
const ESTATE = {
  villa: 240000,                                   // Villa „Casa Palmera“
  office: 20000, officeRent: 450,                  // Umbau der Wohnung zum Büro, Miete je Morgen
  officeSale: 12000,                               // Aufschlag beim Verkauf, wenn die Wohnung schon Büro ist
  up: {                                            // Ausbauten der Villa
    pool: 38000, solar: 24000, wallbox: 2800, car: 52000
  },
  solarDay: 90,                                    // Einspeisung je Morgen
  gridPct: 1                                       // Netzstrom: 1 $ je Prozent Akku
};
const VILLA = { q: null, P: null, groups: {}, cols: {}, car: null, door: null, spot: null, charge: 0, gridDebt: 0, hud: null, lastPos: null };
const estateOwnsHome = () => !!(state.pent || state.villa);
const fmt$ = v => '$' + Math.round(v).toLocaleString(LOCALE());

// ---------- Villa außen ----------
function pickVillaPad() { return VAL.pads.find(q => q.mine) || VAL.pads[0]; }   // in buildValleyHeights ausgesucht und größer eingeebnet
function buildMyVilla(q) {
  VILLA.q = q;
  const dx = q.road.x - q.x, dz = q.road.z - q.z, F = Math.abs(dx) > Math.abs(dz) ? [Math.sign(dx), 0] : [0, Math.sign(dz)], R = [-F[1], F[0]], y = q.y;
  const P = (u, v) => [q.x + R[0] * u + F[0] * v, q.z + R[1] * u + F[1] * v];
  VILLA.P = P; VILLA.F = F; VILLA.R = R; VILLA.y = y;
  const box = (u0, y0, v0, u1, y1, v1, mat, o = {}) => { const [ax, az] = P(u0, v0), [bx, bz] = P(u1, v1); return addBox(Math.min(ax, bx), y0, Math.min(az, bz), Math.max(ax, bx), y1, Math.max(az, bz), mat, o); };
  // Haus: zwei Geschosse, viel Glas, Natursteinsockel – größer als die Nachbarvillen
  box(-7.5, y, -4.5, 7.0, y + 3.5, 4.5, 'plain', { col: '#f3efe6' });
  box(-7.1, y + 0.3, 4.5, 6.6, y + 3.1, 4.56, 'glass', { solid: false });
  box(-7.7, y, -4.7, 7.2, y + 0.45, 4.7, 'concrete', { col: '#b9ab94', solid: false });
  box(-5, y + 3.5, -4, 7.0, y + 6.8, 4.0, 'plain', { col: '#6e5a48' });
  box(-4.6, y + 3.8, 4.0, 6.6, y + 6.5, 4.06, 'glass', { solid: false });
  box(-5.4, y + 6.8, -4.4, 7.4, y + 7.15, 4.4, 'plain', { col: '#3a3f45', top: 'roof' });
  box(-7.8, y + 3.5, -4.8, -5, y + 3.75, 5.2, 'plain', { col: '#3a3f45', solid: false });
  box(-7.5, y + 0.02, 4.5, 7.0, y + 0.12, 10.5, 'wood');   // Terrasse (begehbar: man steht auf den Dielen, nicht 12 cm darin)
  // Carport am Stellplatz (Zufahrt endet bei u = 9.5, v = 2)
  for (const [u, v] of [[7.8, -1.2], [11.6, -1.2], [7.8, 5.2], [11.6, 5.2]]) box(u - 0.08, y, v - 0.08, u + 0.08, y + 2.6, v + 0.08, 'metal', { col: '#2b2d33' });
  box(7.4, y + 2.6, -1.6, 12.0, y + 2.75, 5.6, 'metal', { col: '#3a3f45', solid: false });
  box(7.6, y + 0.01, -1.0, 11.8, y + 0.05, 5.0, 'concrete', { col: '#a9a59e', solid: false });
  // Schild „Casa Palmera“ an der Zufahrt
  const sg = P(12.6, 7.2); VILLA.signPos = new Vector3(sg[0], y, sg[1]);
  box(12.5, y, 7.1, 12.7, y + 1.5, 7.3, 'wood', { col: '#6b4a32' });
  { const tex = canvasTex(512, 160, g => { g.fillStyle = '#f4efe6'; g.fillRect(0, 0, 512, 160); g.fillStyle = '#2b3440'; g.font = '700 64px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.fillText('CASA PALMERA', 256, 92); g.font = '28px sans-serif'; g.fillText('Palmera Valley', 256, 136); }, { repeat: false });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.5), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }));
    m.position.set(sg[0] + F[0] * 0.12, y + 1.2, sg[1] + F[1] * 0.12); m.rotation.y = Math.atan2(F[0], F[1]); scene.add(m);
    VILLA.saleSign = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.34), new THREE.MeshBasicMaterial({ map: canvasTex(512, 110, g => { g.fillStyle = '#d4352b'; g.fillRect(0, 0, 512, 110); g.fillStyle = '#fff'; g.font = '700 54px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.fillText(L('FOR SALE', 'ZU VERKAUFEN'), 256, 74); }, { repeat: false }) }));
    VILLA.saleSign.position.set(sg[0] + F[0] * 0.13, y + 0.75, sg[1] + F[1] * 0.13); VILLA.saleSign.rotation.y = m.rotation.y; scene.add(VILLA.saleSign); }
  const door = P(0, 5.4); VILLA.door = new Vector3(door[0], y, door[1]);
  const yawOut = Math.atan2(-F[0], -F[1]) + Math.PI;   // aus der Tür heraus Richtung Straße schauen
  VILLA.out = { pos: new Vector3(door[0], y + 0.1, door[1]), yaw: Math.atan2(F[0], F[1]) };
  void yawOut;
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.6 }, o));
  const at = (g, u, yy, v, w, h, d, m, ry = 0) => { const [x, z] = P(u, v), b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, yy, z); b.rotation.y = Math.atan2(-R[1], R[0]) + ry; /* Breite entlang R (u), Tiefe entlang F (v) */ b.castShadow = b.receiveShadow = true; g.add(b); return b; };
  // Pool (Ausbau): Rand, Wasser, Liegen; Ränder sind fest, solange der Pool steht
  { const g = new THREE.Group(); scene.add(g); VILLA.groups.pool = g; const white = mat('#ffffff'), water = new THREE.MeshStandardMaterial({ color: '#2fb4e4', roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.9 });
    VILLA.cols.pool = [];
    for (const [a, b, c, d] of [[-6.6, 6.7, 2.6, 7.0], [-6.6, 9.8, 2.6, 10.1], [-6.6, 7.0, -6.3, 9.8], [2.3, 7.0, 2.6, 9.8]]) {
      at(g, (a + c) / 2, y + 0.275, (b + d) / 2, Math.abs(c - a), 0.55, Math.abs(d - b), white);
      const col = box(a, y, b, c, y + 0.55, d, null, { visible: false }); col.off = true; VILLA.cols.pool.push(col);
    }
    at(g, -1.85, y + 0.42, 8.4, 8.6, 0.02, 2.8, water);
    for (const u of [4.2, 5.9]) { at(g, u, y + 0.27, 7.9, 0.8, 0.3, 2.0, white); at(g, u, y + 0.6, 7.0, 0.8, 0.4, 0.3, white, 0); }
    const sp = P(-1.85, 6.4); VILLA.swim = new Vector3(sp[0], y + 1.0, sp[1]); }
  // Solaranlage (Ausbau): 14 Module auf dem Flachdach, leicht nach Süden geneigt
  { const g = new THREE.Group(); scene.add(g); VILLA.groups.solar = g;
    const cell = new THREE.MeshStandardMaterial({ color: '#16233f', roughness: 0.25, metalness: 0.6 }), frame = mat('#c8ccd2', { metalness: 0.8, roughness: 0.3 });
    for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) {
      const u = -4.2 + i * 1.62, v = -2.6 + j * 3.4, [x, z] = P(u, v);
      const pnl = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.04, 1.0), cell); pnl.position.set(x, y + 7.45, z); pnl.rotation.set(0.18, 0, 0); pnl.castShadow = true; g.add(pnl);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.28, 0.06), frame); leg.position.set(x, y + 7.28, z - 0.42); g.add(leg);
    } }
  // Wallbox (Ausbau): an der Hauswand neben dem Carport, mit Leuchte
  { const g = new THREE.Group(); scene.add(g); VILLA.groups.wallbox = g;
    at(g, 7.08, y + 1.25, 2.0, 0.16, 0.55, 0.42, mat('#f2f2ef', { roughness: 0.35 }));
    VILLA.wbLed = at(g, 7.17, y + 1.42, 2.0, 0.02, 0.05, 0.12, new THREE.MeshBasicMaterial({ color: '#3ddc84', toneMapped: false }));
    at(g, 7.12, y + 0.9, 2.0, 0.05, 0.7, 0.05, mat('#1c1c21')); }
  // Parkplatz des E-Autos und Ladepunkt
  const pk = P(9.6, 2.0); VILLA.park = new Vector3(pk[0], y, pk[1]); VILLA.parkYaw = Math.atan2(-F[1], F[0]);
  const wb = P(8.0, 2.0); VILLA.wbPos = new Vector3(wb[0], y + 1.2, wb[1]);
  VAL.villas.push({ x: q.x, z: q.z, y, door: VILLA.door.clone(), name: 'Casa Palmera' });
}
// ---------- Innenräume: Villa und Büro ----------
function buildVillaRoom(O) {
  const H = hb(), def = { W: 14, D: 9, Ht: 3.4, wall: '#f5f0e6', floor: '#caa77c', win: [12, 0.05, 3.3], door: 5.0, side: { z: -1.0, w: 1.0 }, lights: [[-4, -2], [0, -2], [4, -2], [-4, 2], [0, 2], [4, 2]] };
  const S = homeShell(H, O, def), X = O.x, Z = O.z;
  fSofa(H, X - 0.6, Z - 1.9, 0, '#d9cbb3', 3.2); fSofa(H, X - 3.0, Z - 1.3, Math.PI / 2, '#d9cbb3', 2.2);
  fRug(H, X - 1.0, Z - 0.9, 4.4, 3.0, '#7a5a3c'); fTable(H, X - 0.8, Z - 0.1, 1.4, 0.8, 0.38, '#3a2a20');
  fKitchen(H, X + 6.6, Z + 1.6, -Math.PI / 2, 3.0, '#efe9df', '#5e6b58');
  fTable(H, X + 3.2, Z - 2.4, 2.0, 1.0, 0.75, '#8a6544'); broFlyer(X + 3.6, Z - 2.3, 0.775, 0.6);
  fBed(H, X - 5.4, Z + 2.4, Math.PI / 2, '#8fc3e6'); fRug(H, X - 4.8, Z + 2.4, 2.6, 3.0, '#efe6da');
  fWardrobe(H, X - 2.9, Z + 4.17, Math.PI);
  makeMirror(X - 1.1, 1.4, Z + 4.435, Math.PI, 1.2, 2.0);
  H.add('wood', rb(1.32, 2.12, 0.06, 0.02), M4(X - 1.1, 1.4, Z + 4.47), '#c9a24a');
  fPlant(H, X - 6.4, Z - 3.9, 1.3); fPlant(H, X + 6.3, Z - 3.9, 1.1); fPlant(H, X + 2.0, Z + 3.9, 0.9); fFloorLamp(H, X + 1.2, Z - 1.0);
  fShelf(H, X + 6.7, Z - 1.6, -Math.PI / 2, 2.6, 3);
  const bath = buildBath(H, X - 7, Z - 1.0);
  H.add('plain', rb(3.0, 0.5, 0.45, 0.04), M4(X + 2.4, 0.25, Z + 4.27), '#3a3f45'); solid(X + 2.4, Z + 4.27, 3.0, 0.45, 0.5);
  fRadio(H, X + 3.6, 0.775, Z - 2.6, 0);
  H.finish();
  return { O, S, def, kind: 'villa', name: 'Casa Palmera',
    frames: { x: X + 2.4, z: Z + 4.48, ry: Math.PI, cols: 4, rows: 2, w: 0.7, h: 0.5, y: 2.55 },
    trophies: { x: X + 6.7, z: Z - 0.9, ry: -Math.PI / 2, w: 2.6, rows: 3 },
    fridge: new Vector3(X + 6.4, 1.25, Z - 0.2), bed: new Vector3(X - 5.4, 0.9, Z + 2.4), ward: new Vector3(X - 2.9, 1.2, Z + 3.3), radio: new Vector3(X + 3.6, 0.95, Z - 2.6),
    shower: bath.shower, showerD: bath.showerD };
}
function buildOfficeRoom(O) {
  const H = hb(), def = { W: 9, D: 7, Ht: 3, wall: '#eef0f2', floor: '#9aa3ab', win: [5.2, 0.75, 2.55], door: 3.2, lights: [[-2, 0], [2, 0]] };
  const S = homeShell(H, O, def), X = O.x, Z = O.z;
  // Eingang (Tür Südwand bei x +3,2) und Gänge frei: Schreibtisch-Insel in der Mitte, Besprechungstisch vor dem Fernseher,
  // dein eigener Schreibtisch mit dem Auftrags-Rechner an der Westwand; überall mindestens 0,8 m Durchgang
  // Stuhl: ry = Blickrichtung der sitzenden Person (ry 0 = Blick nach +z), Lehne auf der Gegenseite
  const chair = (x, z, ry, col = '#2f8a4a') => { const b = M4(x, 0, z, ry); H.part('cloth', rb(0.5, 0.08, 0.5, 0.03), b, 0, 0.48, 0, col); H.part('cloth', rb(0.5, 0.5, 0.08, 0.03), b, 0, 0.76, -0.24, col);
    H.part('metal', new THREE.CylinderGeometry(0.03, 0.03, 0.42, 8), b, 0, 0.23, 0, '#2b2d33'); H.part('metal', new THREE.CylinderGeometry(0.26, 0.26, 0.03, 12), b, 0, 0.03, 0, '#2b2d33'); solid(x, z, 0.5, 0.5, 0.5); };
  const screen = (x, z, ry) => { H.add('plain', rb(0.62, 0.38, 0.03, 0.01), M4(x, 1.0, z, ry), '#1c1d22'); H.add('glow', new THREE.PlaneGeometry(0.56, 0.32), M4(x + Math.sin(ry) * 0.02, 1.0, z + Math.cos(ry) * 0.02, ry), '#bcd7f0');
    H.add('plain', rb(0.06, 0.24, 0.06, 0.01), M4(x, 0.86, z, ry), '#2b2d33'); };
  for (const [dx, row] of [[-2.35, -1], [-0.85, -1], [-2.35, 1], [-0.85, 1]]) {
    const dz = row < 0 ? -0.98 : -0.22;
    fTable(H, X + dx, Z + dz, 1.4, 0.75, 0.74, '#f1ece4', '#2b2d33');
    screen(X + dx, Z + dz - row * 0.2, row < 0 ? Math.PI : 0);
    chair(X + dx, Z + dz + row * 0.78, row < 0 ? 0 : Math.PI);
  }
  H.add('plain', rb(2.9, 0.32, 0.03, 0.01), M4(X - 1.6, 0.92, Z - 0.6), '#d6dbe0');   // Sichtschutz zwischen den Reihen
  fTable(H, X + 1.5, Z - 1.4, 1.6, 0.9, 0.74, '#8a6544');
  for (const [cx, cz, ry] of [[0.95, -2.2, 0], [2.05, -2.2, 0], [0.95, -0.6, Math.PI], [2.05, -0.6, Math.PI]]) chair(X + cx, Z + cz, ry, '#3a4a5a');
  // eigener Schreibtisch an der Westwand (Bildschirm zum Raum) mit dem Auftrags-Rechner
  fTable(H, X - 3.95, Z + 2.0, 0.7, 1.4, 0.74, '#2b3440', '#2b2d33');
  screen(X - 4.1, Z + 2.0, Math.PI / 2);
  H.add('plain', rb(0.42, 0.02, 0.15, 0.005), M4(X - 3.8, 0.76, Z + 2.0, Math.PI / 2), '#2a2b30');   // Tastatur
  chair(X - 3.2, Z + 2.0, -Math.PI / 2, '#c0392b');
  H.add('plain', rb(0.03, 1.2, 2.2, 0.01), M4(X - 4.46, 1.6, Z - 1.4), '#fbfbf8'); H.add('plain', rb(0.02, 1.3, 2.3, 0.01), M4(X - 4.48, 1.6, Z - 1.4), '#9aa3ab');   // Whiteboard (Westwand)
  fKitchen(H, X + 4.1, Z - 0.6, -Math.PI / 2, 1.8, '#e9e6e1', '#2b3440');
  fPlant(H, X - 4.0, Z - 3.0, 1.1); fPlant(H, X + 4.12, Z + 1.05, 0.85); fPlant(H, X - 4.1, Z + 3.12, 0.8);
  fShelf(H, X + 1.1, Z + 3.34, Math.PI, 2.2, 3, '#e5e7ea');
  H.finish();
  return { O, S, def, kind: 'office', name: L('Your office (rented out)', 'Dein Büro (vermietet)'),
    frames: { x: X - 1.9, z: Z + 3.49, ry: Math.PI, cols: 3, rows: 2, w: 0.66, h: 0.46, y: 1.45 },
    trophies: { x: X + 1.1, z: Z + 3.27, ry: Math.PI, w: 2.2, rows: 3 }, desk: new Vector3(X - 0.85, 1.1, Z - 0.6), pc: new Vector3(X - 3.75, 1.1, Z + 2.0) };
}
function buildEstate() {
  const q = VILLA.q; if (!q) return;
  const villa = buildVillaRoom(new Vector3(1000, 0, 240)), office = buildOfficeRoom(new Vector3(1000, 0, 160));
  villa.out = VILLA.out; office.out = HOME.rooms.apt.out;
  villa.viewFrom = { pos: new Vector3(q.x + VILLA.F[0] * 6, q.y + 4.5, q.z + VILLA.F[1] * 6), at: new Vector3(q.x + VILLA.F[0] * 80, q.y - 6, q.z + VILLA.F[1] * 80) };
  office.viewFrom = HOME.rooms.apt.viewFrom;
  HOME.rooms.villa = villa; HOME.rooms.office = office;
  homeExtras(villa, [[4.45, 1.25, 4.49]], [6.4, 0.91, 2.6], { x: 2.4, z: 4.1, ry: Math.PI, w: 2.0, h: 1.12, y0: 0.5 }, [-1.1, 3.9]);
  homeExtras(office, [[2.45, 1.25, 3.49]], [4.2, 0.91, 0.1], { x: 2.4, z: -3.0, ry: 0, w: 1.6, h: 0.9, stand: true }, null);
  for (const R of [villa, office]) hotspot(new Vector3(R.S.door.x, 1.3, R.S.z1 - 0.05), () => L('Go outside', 'Nach draußen'), () => leaveHome());
  hotspot(villa.ward.clone(), () => L('Wardrobe', 'Kleiderschrank'), () => openWardrobe());
  hotspot(villa.bed.clone(), bedLabel, () => sleepInBed(villa));
  hotspot(villa.radio.clone(), () => radio.on ? L('Radio off', 'Radio aus') : L('Radio on', 'Radio an'), () => radioToggle());
  hotspot(villa.fridge.clone(), fridgeLabel, fridgeUse);
  hotspot(villa.shower.clone(), () => L('Take a shower', 'Duschen'), () => showerRun(villa.showerD));
  hotspot(office.desk.clone(), () => L(`Rent: ${fmt$(ESTATE.officeRent)} every morning`, `Miete: ${fmt$(ESTATE.officeRent)} jeden Morgen`), () => toast(L(`The start-up "Coconut Collective" rents your office: ${fmt$(ESTATE.officeRent)} lands on your account every morning at 6.`, `Das Start-up „Kokos-Kollektiv“ mietet dein Büro: Jeden Morgen um 6 Uhr kommen ${fmt$(ESTATE.officeRent)} aufs Konto.`)));
  // außen: Tür (kaufen oder hinein), Schild, Pool, Ladepunkt
  const d = VILLA.door;
  VILLA.doorSpot = hotspot(new Vector3(d.x, d.y + 1.3, d.z), () => state.villa ? L('Enter Casa Palmera', 'Casa Palmera betreten') : L(`Buy the villa: ${fmt$(ESTATE.villa)}`, `Villa kaufen: ${fmt$(ESTATE.villa)}`), () => state.villa ? enterHome('villa') : buyEstate('villa'));
  VILLA.doorSpot.home = false;
  hotspot(VILLA.signPos.clone().setY(VILLA.signPos.y + 1.2), () => state.villa ? 'Casa Palmera' : L(`For sale: ${fmt$(ESTATE.villa)} – details in the real estate app`, `Zu verkaufen: ${fmt$(ESTATE.villa)} – Details in der Immobilien-App`), () => { phoneHand(true); phoneOpen('immo'); }).home = false;
  VILLA.swimSpot = hotspot(VILLA.swim.clone(), () => L('Go for a swim', 'Eine Runde schwimmen'), () => {
    refillPower(L('Refreshing swim!', 'Erfrischende Runde geschwommen!'), 14 + Math.floor(Math.random() * 6)); playSnd('splash', { vol: 0.5 }); burst(VILLA.swim.clone().setY(VILLA.y + 0.5), '#bfeaff', 26, 3, 0.7, 0.3);
  }); VILLA.swimSpot.home = false;
  VILLA.chargeSpot = hotspot(VILLA.wbPos.clone(), () => villaChargeLabel(), () => villaChargeInfo()); VILLA.chargeSpot.home = false;
  HOME.doors.push({ kind: 'villa', pos: VILLA.out.pos.clone() });
  // Ladestand-Anzeige beim Fahren mit dem E-Auto
  const h = document.createElement('div'); h.id = 'evHud'; h.style.cssText = 'position:fixed;left:50%;bottom:86px;transform:translateX(-50%);padding:5px 12px;border-radius:14px;background:rgba(10,14,22,.72);color:#e8f6ff;font:700 14px var(--ui,sans-serif);display:none;z-index:5;pointer-events:none';
  document.body.appendChild(h); VILLA.hud = h;
  estateApply();
}
// Sichtbarkeit und Kollisionen nach dem Spielstand
function estateApply() {
  if (!VILLA.q) return;
  const U = state.villaUp || {};
  VILLA.groups.pool.visible = !!U.pool; for (const c of VILLA.cols.pool) c.off = !U.pool;
  VILLA.groups.solar.visible = !!U.solar; VILLA.groups.wallbox.visible = !!U.wallbox;
  if (VILLA.saleSign) VILLA.saleSign.visible = !state.villa;
  if (VILLA.swimSpot) VILLA.swimSpot.enabled = !!U.pool;
  if (VILLA.chargeSpot) VILLA.chargeSpot.enabled = !!(state.villa && U.car);
  if (U.car && !VILLA.car) spawnVillaCar();
}
// ---------- E-Auto „Volta One“ ----------
function spawnVillaCar(at) {
  const mesh = carMesh('sport', '#eef2f5'); mesh.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(mesh);
  const p = at || VILLA.park;
  const c = { kind: 'sport', mesh, wheels: mesh.children.filter(o => !o.isMesh), spots: wheelSpots('sport'), pos: p.clone(), yaw: VILLA.parkYaw, speed: 0, steer: 0, spin: 0, own: true, ev: true,
    box: { min: new Vector3(), max: new Vector3(), solid: true, dyn: true, tag: 'car', off: false } };
  dynamics.push(c.box);
  c.spot = { enabled: true, pos: new Vector3(p.x, p.y + 1.1, p.z), label: () => L(`Get in (Volta One, battery ${Math.round(villaBat() * 100)} %)`, `Einsteigen (Volta One, Akku ${Math.round(villaBat() * 100)} %)`), onUse: () => { enterOwnCar(c); if (OWN.engine) { try { OWN.engine.stop(); } catch (e) { } OWN.engine = null; } }, btnMat: { emissive: new Color() } };
  switches.push(c.spot);
  VILLA.car = c; placeCarObj(c); carBoxSet(c);
  VILLA.lastPos = c.pos.clone();
}
const villaBat = () => typeof state.evBat === 'number' ? state.evBat : 0.8;
const villaCarHome = () => VILLA.car && !player.car && VILLA.car.pos.distanceTo(VILLA.park) < 3.5;
function villaChargeLabel() {
  const b = Math.round(villaBat() * 100), U = state.villaUp || {};
  if (!villaCarHome()) return L('Charging point (park the Volta One here)', 'Ladepunkt (Volta One hier abstellen)');
  return b >= 100 ? L('Battery full', 'Akku voll') : L(`Charging: ${b} %${U.wallbox ? ' (wallbox)' : ' (house socket, slow)'}`, `Lädt: ${b} %${U.wallbox ? ' (Wallbox)' : ' (Haussteckdose, langsam)'}`);
}
function villaChargeInfo() {
  const U = state.villaUp || {};
  toast(U.wallbox
    ? L(`Wallbox: a full charge takes about one hour of game time. ${U.solar ? 'In daylight the solar panels charge for free, otherwise grid power costs $1 per percent.' : 'Grid power costs $1 per percent – solar panels would make daytime charging free.'}`, `Wallbox: voll in etwa einer Spielstunde. ${U.solar ? 'Tagsüber lädt die Solaranlage gratis, sonst kostet Netzstrom 1 $ je Prozent.' : 'Netzstrom kostet 1 $ je Prozent – mit Solaranlage wäre Laden tagsüber gratis.'}`)
    : L('Without a wallbox the car charges slowly from the house socket (about six hours of game time). Grid power: $1 per percent.', 'Ohne Wallbox lädt das Auto langsam an der Haussteckdose (etwa sechs Spielstunden). Netzstrom: 1 $ je Prozent.'));
}
function updateEstate(dt) {
  const c = VILLA.car; if (!c) return;
  const U = state.villaUp || {};
  // fahren: Akku leert sich mit der Strecke (voll reicht etwa 3 km); leer nur noch Kriechgang
  if (player.car === c) {
    const d = VILLA.lastPos ? Math.hypot(c.pos.x - VILLA.lastPos.x, c.pos.z - VILLA.lastPos.z) : 0;
    if (d < 20) state.evBat = Math.max(0, villaBat() - d / 3000);
    if (villaBat() <= 0) { const b = player.body, v = Math.hypot(b.vel.x, b.vel.z); if (v > 3) { b.vel.x *= 3 / v; b.vel.z *= 3 / v; } }
    if (VILLA.hud) { VILLA.hud.style.display = 'block'; const p = Math.round(villaBat() * 100); VILLA.hud.textContent = `⚡ Volta One · ${p} %${p <= 0 ? L(' · empty, crawling', ' · leer, Kriechgang') : p < 15 ? L(' · charge soon', ' · bald laden') : ''}`; }
    if ((VILLA.batWarn || 1) > 0.15 && villaBat() <= 0.15) toast(L('Volta One: battery below 15 % – the charging point is at Casa Palmera.', 'Volta One: Akku unter 15 % – der Ladepunkt ist bei der Casa Palmera.'));
    VILLA.batWarn = villaBat();
  } else if (VILLA.hud) VILLA.hud.style.display = 'none';
  VILLA.lastPos = c.pos.clone();
  if (player.car !== c && villaCarHome() && villaBat() < 1) {
    // laden: Spielminuten (3 s echte Zeit je Minute); Wallbox 60 Min für 100 %, Steckdose 360 Min
    const gm = dt / 3, add = gm / (U.wallbox ? 60 : 360);
    const h = TOD.min / 60, sun = U.solar && h >= 7 && h < 19;
    const before = villaBat(); state.evBat = Math.min(1, before + add);
    if (!sun) { VILLA.gridDebt += (state.evBat - before) * 100 * ESTATE.gridPct; if (VILLA.gridDebt >= 5) { const p = Math.floor(VILLA.gridDebt); addMoney(-p); VILLA.gridDebt -= p; } }
    if (state.evBat >= 1 && before < 1) { saveProgress(); toast(L('Volta One fully charged.', 'Volta One voll geladen.')); }
    if (VILLA.wbLed) VILLA.wbLed.material.color.set(state.evBat >= 1 ? '#3ddc84' : (Math.floor(performance.now() / 500) % 2 ? '#3ddc84' : '#1a5a34'));
  }
}
// ---------- Kaufen, Verkaufen, Umbauen ----------
function estatePrice(what) { return what === 'pent' ? PENT_PRICE : what === 'villa' ? ESTATE.villa : what === 'office' ? ESTATE.office : ESTATE.up[what] || 0; }
function buyEstate(what) {
  const price = estatePrice(what), U = state.villaUp = state.villaUp || {};
  if (what === 'pent' && state.pent) return; if (what === 'villa' && state.villa) return;
  if (ESTATE.up[what] && (!state.villa || U[what])) return;
  if (what === 'office' && (!estateOwnsHome() || state.aptOffice || state.aptSold)) return;
  if (state.money < price) { sfx.fizzle(); toast(L(`That costs ${fmt$(price)}. You still need ${fmt$(price - state.money)}.`, `Das kostet ${fmt$(price)}. Dir fehlen noch ${fmt$(price - state.money)}.`)); return false; }
  addMoney(-price); sfx.cash();
  if (what === 'pent') { state.pent = true; showBanner(L('PENTHOUSE BOUGHT!', 'PENTHOUSE GEKAUFT!'), L('Sea view, kitchen island and a lot of glass.', 'Meerblick, Kochinsel und viel Glas.'), 4); }
  else if (what === 'villa') { state.villa = true; showBanner(L('VILLA BOUGHT!', 'VILLA GEKAUFT!'), L('Casa Palmera in the valley is yours. Pool, solar panels, wallbox and an e-car can be added in the real estate app.', 'Die Casa Palmera im Valley gehört dir. Pool, Solaranlage, Wallbox und E-Auto gibt es in der Immobilien-App.'), 5); }
  else if (what === 'office') { state.aptOffice = true; showBanner(L('OFFICE READY!', 'BÜRO FERTIG!'), L(`Desks instead of a bed: a start-up moves in and pays ${fmt$(ESTATE.officeRent)} every morning.`, `Schreibtische statt Bett: Ein Start-up zieht ein und zahlt jeden Morgen ${fmt$(ESTATE.officeRent)} Miete.`), 5); }
  else {
    U[what] = true;
    const T = { pool: [L('POOL BUILT!', 'POOL GEBAUT!'), L('Cool water in front of the terrace. Swimming gives power.', 'Kühles Wasser vor der Terrasse. Schwimmen gibt Kraft.')],
      solar: [L('SOLAR PANELS INSTALLED!', 'SOLARANLAGE INSTALLIERT!'), L(`Free charging in daylight and ${fmt$(ESTATE.solarDay)} feed-in every morning.`, `Tagsüber gratis laden und jeden Morgen ${fmt$(ESTATE.solarDay)} Einspeisevergütung.`)],
      wallbox: [L('WALLBOX INSTALLED!', 'WALLBOX INSTALLIERT!'), L('The car charges about six times faster.', 'Das Auto lädt etwa sechsmal schneller.')],
      car: [L('VOLTA ONE DELIVERED!', 'VOLTA ONE GELIEFERT!'), L('Your e-car is parked under the carport at Casa Palmera.', 'Dein E-Auto steht unter dem Carport der Casa Palmera.')] }[what];
    if (what === 'car') state.evBat = 0.8;
    showBanner(T[0], T[1], 5);
  }
  saveProgress(); estateApply(); if (PHONE.view === 'immo') phoneAppView('immo');
  return true;
}
function sellApartment() {
  if (!estateOwnsHome() || state.aptSold) return;
  const v = APT_PRICE + (state.aptOffice ? ESTATE.officeSale : 0);
  state.aptSold = true; state.aptOffice = false; addMoney(v); saveProgress(); sfx.cash();
  showBanner(L('APARTMENT SOLD!', 'WOHNUNG VERKAUFT!'), L(`+${fmt$(v)}`, `+${fmt$(v)}`), 4);
  if (PHONE.view === 'immo') phoneAppView('immo');
}
// morgens um 6: Miete fürs Büro, Einspeisung der Solaranlage
function estateMorning() {
  let sum = 0; const parts = [];
  if (state.aptOffice && !state.aptSold) { sum += ESTATE.officeRent; parts.push(L('office rent', 'Büromiete')); }
  if (state.villa && (state.villaUp || {}).solar) { sum += ESTATE.solarDay; parts.push(L('solar feed-in', 'Solar-Einspeisung')); }
  if (sum) { addMoney(sum); setTimeout(() => toast(L(`Good morning! +${fmt$(sum)} (${parts.join(', ')}).`, `Guten Morgen! +${fmt$(sum)} (${parts.join(', ')}).`)), 2500); }
}
// ---------- Immobilien-App ----------
function immoView(el) {
  const U = state.villaUp || {}, m = state.money, can = p => m >= p;
  const btn = (act, label, price, ok = true) => `<button class="chip" data-immo="${act}"${ok ? '' : ' disabled style="opacity:.45"'}>${esc(label)}${price ? ` · ${fmt$(price)}` : ''}</button>`;
  const row = (title, sub, btns) => `<div class="immoRow"><b>${esc(title)}</b><span>${esc(sub)}</span>${btns ? `<div class="immoBtns">${btns}</div>` : ''}</div>`;
  const aptSub = state.aptSold ? L('Sold.', 'Verkauft.') : state.aptOffice ? L(`Office, rented out: +${fmt$(ESTATE.officeRent)} every morning.`, `Büro, vermietet: +${fmt$(ESTATE.officeRent)} jeden Morgen.`) : L('Your first home across from the plaza.', 'Dein erstes Zuhause gegenüber vom Platz.');
  const aptBtns = state.aptSold ? '' : !estateOwnsHome() ? `<small>${esc(L('Sell or convert once you own the penthouse or the villa.', 'Verkaufen oder umbauen geht, sobald dir Penthouse oder Villa gehören.'))}</small>`
    : btn('sell', L('Sell', 'Verkaufen') + ` +${fmt$(APT_PRICE + (state.aptOffice ? ESTATE.officeSale : 0))}`, 0) + (state.aptOffice ? '' : btn('office', L('Convert to office', 'Zum Büro umbauen'), ESTATE.office, can(ESTATE.office)));
  const ups = [['pool', L('Pool', 'Pool'), L('swimming gives power', 'Schwimmen gibt Kraft')], ['solar', L('Solar panels', 'Solaranlage'), L(`free charging by day, +${fmt$(ESTATE.solarDay)}/morning`, `tagsüber gratis laden, +${fmt$(ESTATE.solarDay)}/Morgen`)],
    ['wallbox', L('Wallbox', 'Wallbox'), L('charges 6× faster', 'lädt 6× schneller')], ['car', L('E-car Volta One', 'E-Auto Volta One'), L('about 3 km range', 'ca. 3 km Reichweite')]];
  el.innerHTML = `<b class="phTitle">${esc(L('Real estate', 'Immobilien'))} <small>${fmt$(m)}</small></b><div class="immo">`
    + row(L('Apartment', 'Wohnung'), aptSub, aptBtns)
    + row('Penthouse', state.pent ? L('Yours – sea view and roof terrace.', 'Gehört dir – Meerblick und Dachterrasse.') : L('40 m tower near the hotel, roof terrace with whirlpool.', '40-m-Turm beim Hotel, Dachterrasse mit Whirlpool.'), state.pent ? '' : btn('pent', L('Buy', 'Kaufen'), PENT_PRICE, can(PENT_PRICE)))
    + row('Casa Palmera', state.villa ? L('Your villa in Palmera Valley.', 'Deine Villa im Palmera Valley.') : L('Villa in Palmera Valley with terrace and carport.', 'Villa im Palmera Valley mit Terrasse und Carport.'),
      (state.villa ? '' : btn('villa', L('Buy', 'Kaufen'), ESTATE.villa, can(ESTATE.villa))) + btn('route', L('Route', 'Route'), 0))
    + (state.villa ? ups.map(([k, n, s]) => row(n, U[k] ? L('Installed – ', 'Installiert – ') + s : s, U[k] ? '' : btn('up:' + k, L('Buy', 'Kaufen'), ESTATE.up[k], can(ESTATE.up[k])))).join('') : '')
    + (U.car ? `<small class="phFoot">${esc(L(`Volta One battery: ${Math.round(villaBat() * 100)} %`, `Akku Volta One: ${Math.round(villaBat() * 100)} %`))}</small>` : '')
    + `</div>`;
}
function immoClick(v) {
  if (v === 'sell') sellApartment();
  else if (v === 'office') buyEstate('office');
  else if (v === 'pent') buyEstate('pent');
  else if (v === 'villa') buyEstate('villa');
  else if (v.startsWith('up:')) buyEstate(v.slice(3));
  else if (v === 'route' && VILLA.door) { PHONE.dest = { pos: VILLA.out.pos.clone(), label: 'Casa Palmera' }; phoneOpen('navi'); return; }
  phoneAppView('immo');
}
